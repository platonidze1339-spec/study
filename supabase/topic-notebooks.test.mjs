// Synthetic store/assistant integration. No network, accounts, browser profile or learner data.
import test from 'node:test';
import assert from 'node:assert/strict';
import {store,validateStudyData} from '../src/store/db.js';
import {idb,referencedImages} from '../src/store/idb.js';
import {PERSONAL_EMPTY_DATA} from '../src/store/seed.js';
import {mergeStudy,studyChanges} from '../src/store/merge.js';
import {openNoteAssistant} from '../src/views/noteAssistant.js';

const sid='item:history', tid='topic/01';
const p=(id,html)=>({id,type:'p',html});
const fixture=()=>({...structuredClone(PERSONAL_EMPTY_DATA),subjects:[
  {id:sid,name:'История',topics:[{id:tid,title:'Учебный пример'},{id:'empty',title:'Пустая'}]},
  {id:'other',name:'Другой предмет',topics:[{id:'otherTopic',title:'Другая тема'}]}
],notesByTopic:{[tid]:{updatedAt:'2020-01-02T03:04:05.000Z',blocks:[p('saved_id','<b>Исходный</b> текст')],untouched:true}}});
function local(t,key,value) {
  const descriptor=Object.getOwnPropertyDescriptor(globalThis,key);
  Object.defineProperty(globalThis,key,{configurable:true,value});
  t.after(()=>descriptor?Object.defineProperty(globalThis,key,descriptor):delete globalThis[key]);
}
function setup(t) {
  const state={...store};
  t.after(()=>Object.assign(store,state));
  Object.assign(store,{workspace:fixture(),mode:'personal',dirty:false,busy:false,idbFallbackActive:false});
  t.mock.method(store,'save',()=>{});
  local(t,'fetch',()=>{throw Error('Network disabled for synthetic test');});
  return store.workspace;
}
test('legacy ID/bytes remain untouched; new notes survive rehydration, independent edit, delete and invalid IDs',t=>{
  const ws=setup(t), serialized=JSON.stringify(ws.notesByTopic[tid]);
  assert.equal(store.addTopicNotebook(sid,'missing'),null);
  assert.equal(store.addTopicNotebook(sid,'empty'),null);
  assert.equal(store.addTopicNotebook('other',tid),null);
  assert.deepEqual(store.topicNotebooks(sid,tid).map(row=>row.id),[tid]);
  const a=store.addTopicNotebook(sid,tid), b=store.addTopicNotebook(sid,tid);
  assert.notEqual(a,b);assert.ok(a && b);
  assert.deepEqual(new Set(store.topicNotebooks(sid,tid).map(row=>row.id)),new Set([tid,a,b]));
  store.saveTopicNoteBlocks(a,[p('a','Одинаковое название')]);
  store.saveTopicNoteBlocks(b,[p('b','Одинаковое название')]);
  assert.equal(JSON.stringify(ws.notesByTopic[tid]),serialized);
  store.workspace=store.mergeWithDefaults(PERSONAL_EMPTY_DATA,JSON.parse(JSON.stringify(ws)));
  assert.deepEqual(store.getTopicNote(a).blocks,[p('a','Одинаковое название')]);
  assert.deepEqual(store.getTopicNote(b).blocks,[p('b','Одинаковое название')]);
  assert.deepEqual(store.topicNotebooks('other','otherTopic'),[]);
  store.clearTopicNote(a);
  assert.deepEqual(store.topicNotebooks(sid,tid).map(r=>r.id),[tid,b]);
  store.clearTopicNote(tid);
  assert.deepEqual(store.topicNotebooks(sid,tid).map(r=>r.id),[b]);
  store.workspace.subjects[1].topics.push({id:b,title:'Legacy imported key collision'});
  assert.deepEqual(store.topicNotebooks(sid,tid),[]);
  assert.deepEqual(store.topicNotebooks('other',b).map(r=>r.id),[b]);
  assert.equal(store.getTopicNote('constructor'),null);
  store.workspace=fixture();
  const duplicate=store.addTopicNotebook(sid,tid), malformed=duplicate.slice(0,-1)+'!';
  store.workspace=structuredClone(store.workspace);
  store.workspace.notesByTopic[malformed]={blocks:[]};
  store.workspace.notesByTopic[duplicate]={notBlocks:true};
  assert.deepEqual(store.topicNotebooks(sid,tid).map(r=>r.id),[tid]);
  assert.throws(()=>validateStudyData(store.workspace));
});
test('both exam scopes, backup preview/real replace, independent concurrent add/edit and guarded diff',async t=>{
  const base=setup(t), original=JSON.stringify(base.notesByTopic[tid]);
  const localA=structuredClone(base), remoteB=structuredClone(base);
  store.workspace=localA;const a=store.addTopicNotebook(sid,tid);
  store.saveTopicNoteBlocks(a,[p('a','А')]);
  store.workspace=remoteB;const b=store.addTopicNotebook(sid,tid);
  store.saveTopicNoteBlocks(b,[p('b','Б')]);
  const merged=mergeStudy(base,localA,remoteB);
  assert.deepEqual(new Set(Object.keys(merged.notesByTopic)),new Set([a,b,tid]));
  assert.deepEqual(studyChanges(localA,merged).map(c=>c.path),[['notesByTopic',b]]);
  assert.equal(JSON.stringify(merged.notesByTopic[tid]),original);
  const x=structuredClone(merged),y=structuredClone(merged);
  x.notesByTopic[a].blocks[0].html='Левая запись';y.notesByTopic[b].blocks[0].html='Правая запись';
  const next=mergeStudy(merged,x,y);
  assert.equal(next.notesByTopic[a].blocks[0].html,'Левая запись');assert.equal(next.notesByTopic[b].blocks[0].html,'Правая запись');
  const deletion=structuredClone(merged);delete deletion.notesByTopic[a];
  assert.throws(()=>mergeStudy(merged,deletion,x),/Конфликт/);
  store.workspace=next;
  next.oge=store.createOgeWorkspace(next.subjects);
  next.oge.subjects[0].topics=[{id:tid,title:'Другая программа'}];
  next.oge.notesByTopic[tid]={blocks:[p('oge','ОГЭ')]};
  next.activeExam='oge';
  const c=store.addTopicNotebook(sid,tid);
  assert.deepEqual(store.topicNotebooks(sid,tid).map(r=>r.id),[tid,c]);
  store.saveTopicNoteBlocks(c,[{id:'offline-media',type:'image',mediaId:'synthetic-image'}]);
  assert.deepEqual([...referencedImages(next)],['synthetic-image']);
  next.activeExam='ege';
  assert.ok(!store.topicNotebooks(sid,tid).some(r=>r.id===c));
  const shell={inert:false};local(t,'document',{getElementById:()=>shell});
  t.mock.method(store,'getImage',async()=>null);
  const json=JSON.parse(await store.exportFullBackupJson());
  assert.deepEqual(json.missing,['synthetic-image']);
  json.media={'synthetic-image':'data:image/png;base64,iVBORw0KGgo='};
  json.missing=[];const raw=JSON.stringify(json);
  const preview=await store.previewFullBackupJson(raw);
  assert.deepEqual(preview.exams.map(x=>x.notes),[3,2]);
  assert.equal(preview.images.inFile,1);
  let snapshot=0,write;
  t.mock.method(idb,'updateSnapshots',async()=>{snapshot++;return 'snap_personal_fixture';});
  t.mock.method(idb,'saveWorkspace',async (mode,data,media)=>{write=[mode,structuredClone(data),media];});
  store.workspace=fixture();await store.importFullBackupJson(raw);
  assert.equal(snapshot,1);assert.equal(write[0],'personal');assert.equal(write[2]['synthetic-image'].type,'image/png');
  assert.equal(store.getTopicNote(a).blocks[0].html,'Левая запись');assert.equal(store.getTopicNote(b).blocks[0].html,'Правая запись');
  assert.equal(JSON.stringify(store.getTopicNote(tid)),original);
  assert.equal(store.workspace.oge.notesByTopic[c].blocks[0].mediaId,'synthetic-image');
  assert.equal(shell.inert,false);
});

function dialog(t) {
  const noop=()=>{}, el=()=>({value:'',classList:{add:noop,remove:noop},before:noop,scrollIntoView:noop,focus:noop,
    addEventListener:noop,hasAttribute:()=>false,getAttribute:()=>null,setAttribute:noop});
  const nodes=new Map();
  const q=s=>{if(!nodes.has(s))nodes.set(s,Object.assign(el(),{parentElement:el()}));return nodes.get(s);};
  const sheet=Object.assign(el(),{contains:()=>true,querySelector:q,querySelectorAll:()=>[]});
  const backdrop=Object.assign(el(),{firstElementChild:sheet});
  const layer=Object.assign(el(),{firstElementChild:backdrop,contains:()=>false,showModal(){this.open=true;},close(){this.open=false;},remove:noop});
  sheet.parentNode=backdrop;backdrop.parentNode=layer;
  const root={firstElementChild:layer,set innerHTML(_){}};layer.parentElement=root;
  local(t,'MutationObserver',class {observe(){}});
  local(t,'localStorage',{getItem:()=>null});
  local(t,'document',{getElementById:id=>id==='modal-root'?root:null,createElement:tag=>{
    if(tag!=='template')return el();let text='';
    return {get innerHTML(){return text;},set innerHTML(x){text=x;},content:{querySelectorAll:()=>[],get textContent(){return text;}}};
  }});
  return q;
}
test('assistant rejects a stale prepared note/cards/test result; valid cards still save to real topic',t=>{
  setup(t);const q=dialog(t),writes=[];
  const topics=store.state.subjects[0].topics, subject=store.state.subjects[0];
  const cards=t.mock.method(store,'importFlashcardsFromAi',(tid,cards)=>writes.push([tid,cards.length]));
  const tests=t.mock.method(store,'addCustomTestFromCode',()=>writes.push('test'));
  for(const [action,payload] of [['note',{blocks:[p('x','Текст')]}],
    ['cards',{cards:[{front:'Вопрос?',back:'Ответ'}]}],
    ['test',{title:'Синтетический тест',questions:[{type:'single',prompt:'Вопрос?',options:['А','Б','В','Г'],correctIndex:0,explanation:'Пример'}]}]]) {
    let current=true;
    openNoteAssistant({subject,topic:topics[0],source:'',isCurrent:()=>current,apply:()=>writes.push('note')});
    q('select').value=action;q('[data-count] input').value='1';
    q('[data-answer]').value=JSON.stringify(payload);q('[data-parse]').onclick();
    assert.match(q('[role=status]').textContent,/Проверьте результат/,action);
    current=false;q('[data-insert]').onclick();
    assert.match(q('[role=status]').textContent,/Откройте нужный конспект/,action);
    assert.deepEqual(writes,[]);
    if(action==='cards') {current=true;q('[data-insert]').onclick();assert.deepEqual(writes.splice(0),[[tid,1]]);}
  }
  assert.equal(cards.mock.callCount(),1);assert.equal(tests.mock.callCount(),0);
});
