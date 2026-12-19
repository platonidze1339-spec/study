import test from 'node:test';
import assert from 'node:assert/strict';
import {studyGeneration} from '../src/utils/generate.js';
import {renderActiveTestRunner} from '../src/views/tests.js';
import {store} from '../src/store/db.js';

const question = n => ({prompt:'Вопрос '+n,type:'text',acceptedAnswers:['да'],egeNumber:n});
const reply = (...ids) => JSON.stringify({title:'Тест',questions:ids.map(question)});

test('publish validated batches, retry duplicates without losing previous answers or task order',async()=>{
  const replies = [reply(1),reply(2,3,4,5,6),reply(7)];
  const bad = JSON.parse(replies[1]);
  bad.questions[0].prompt = question(1).prompt;
  replies.splice(1,0,JSON.stringify(bad));
  const tasks = Array.from({length:7},(_,i)=>({num:i+1,points:i+2}));
  const job = studyGeneration({count:7,tasks,prompt:'',signal:new AbortController().signal,request:async()=>replies.shift()});
  const updates = [];
  job.update = ()=>updates.push(job.items.length);
  await job.run();
  assert.match(job.error,/повторил/);
  assert.equal(job.items.length,1);
  const first = job.items[0];
  await job.run();
  assert.deepEqual(updates,[0,1,1,1,6,7]);
  assert.equal(job.result.questions[0],first);
  assert.deepEqual(job.items.map(q=>q.id),tasks.map(t=>'q'+t.num));
  assert.deepEqual(job.items.map(q=>q.points),tasks.map(t=>t.points));
});

test('cancellation discards in-flight cards',async()=>{
  const controller = new AbortController();
  let calls = 0;
  const job = studyGeneration({count:2,cards:true,prompt:'',signal:controller.signal,request:async()=>{
    if (++calls===2) controller.abort();
    return JSON.stringify([{front:String(calls),back:'ответ'}]);
  }});
  await job.run();
  assert.equal(job.items.length,1);
  assert.equal(job.done,false);
});

test('live runner appends questions, retains the first input and saves only the finished test',async t=>{
  const controller = new AbortController();
  let resolveLast;
  const last = new Promise(resolve=>resolveLast=resolve);
  let calls = 0;
  const job = studyGeneration({count:2,signal:controller.signal,prompt:'',request:async()=>++calls===1?reply(1):last});
  const elements = {};
  const appended = [];
  const input = {value:'да',getAttribute:()=> 'q1',addEventListener(_,fn){this.typeAnswer=fn;}};
  const node = () => ({
    style:{},setAttribute(){},isConnected:true,addEventListener(){},scrollIntoView(){},querySelectorAll:()=>[],
    replaceChildren(){},append(){},insertAdjacentHTML(_,html){appended.push(html);this.lastElementChild=node();}
  });
  const mount = node();
  mount.querySelector = s => elements[s] ||= node();
  mount.querySelectorAll = s => s==='[data-q-text]'?[input]:[];
  globalThis.document = {body:{},createElement:node};
  globalThis.MutationObserver = class {observe(){} disconnect(){}};
  t.after(()=>{delete globalThis.document;delete globalThis.MutationObserver;});
  const save = t.mock.method(store,'addCustomTestFromCode',()=>{});
  job.update = ()=>{
    if(job.items.length) renderActiveTestRunner(mount,{id:'history'},{id:'t'},job.result,'practice',{job,controller});
  };
  const pending = job.run();
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(elements['#btn-finish-test'].disabled,true);
  assert.equal(save.mock.callCount(),0);
  input.typeAnswer();
  resolveLast(reply(2));
  await pending;
  assert.equal(job.error,'');
  assert.equal(appended.length,1);
  assert.match(appended[0],/data-qcard-id="q2"/);
  assert.match(elements['#test-q-nav'].innerHTML,/answered.*data-jump-q="q1"/);
  assert.equal(elements['#btn-finish-test'].disabled,false);
  assert.equal(save.mock.callCount(),1);
  assert.equal(save.mock.calls[0].arguments[0].questions.length,2);
});
