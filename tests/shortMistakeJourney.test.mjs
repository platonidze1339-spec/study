import test from 'node:test';
import assert from 'node:assert/strict';
import { renderHomeView } from '../src/views/home.js';
import { renderReviewView } from '../src/views/review.js';
import { store } from '../src/store/db.js';
import { PERSONAL_EMPTY_DATA } from '../src/store/seed.js';
import { draftId, planMinutes, saveTestDraft, shortMistakeBatch, shortMistakeTest } from '../src/utils/practice.js';

function elements(markup) {
  return [...markup.matchAll(/<([a-z][a-z0-9-]*)\b([^>]*)>/gi)].map(([,tag,attributes])=>{
    const a=Object.fromEntries([...attributes.matchAll(/([\w-]+)(?:="([^"]*)")?/g)].map(([,name,value])=>[name,value ?? '']));
    return {tagName:tag.toUpperCase(),a,style:{},textContent:'title',offsetLeft:0,parentElement:{offsetLeft:0},
      classList:{add(){},toggle(){}},dataset:Object.fromEntries(Object.entries(a).filter(([k])=>k.startsWith('data-')).map(([k,v])=>[k.slice(5).replace(/-([a-z])/g,(_m,c)=>c.toUpperCase()),v])),
      getAttribute:k=>a[k],hasAttribute:k=>Object.hasOwn(a,k),setAttribute(k,v){a[k]=v;},removeAttribute(k){delete a[k];},
      addEventListener(type,fn){this['on'+type]=fn;},querySelectorAll(){return [];},scrollIntoView(){},focus(){}
    };
  });
}
function screen({agenda=false,runner=false}={}) {
  let markup='',nodes=[],child=null;
  return {isConnected:true,hasAttribute:()=>false,getAttribute:()=>null,setAttribute(){},addEventListener(){},
    contains:()=>false,focus(){},scrollIntoView(){},style:{},
    get innerHTML(){return markup;},
    set innerHTML(html){
      markup=html;
      nodes=elements(html);
      if(agenda) {
        const node=nodes.find(x=>x.a.class?.includes('session-plan'));
        if(node) child=screen();
      }
      if(runner && html==='<div class="page-container"></div>') child=screen();
    },
    get firstElementChild(){return child;},
    querySelector(selector){return this.querySelectorAll(selector)[0] || null;},
    querySelectorAll(selector){
      let matches=nodes.filter(({tagName,a})=>selector.split(',').map(s=>s.trim()).some(s=>{
        if(s[0]==='#')return a.id===s.slice(1);
        if(s[0]==='.')return (a.class||'').split(/\s+/).includes(s.slice(1));
        if(s[0]==='['){
          const [k,v]=s.slice(1,-1).split('=');
          return Object.hasOwn(a,k) && (v===undefined || a[k]===v.replace(/^"|"$/g,''));
        }
        return tagName===s.toUpperCase();
      }));
      if(agenda && child) {
        if(selector==='.session-plan') return [child];
        matches.push(...child.querySelectorAll(selector));
      }
      return matches;
    }
  };
}

function mistake(subject,n,streak=0) {
  return {key:subject.id+'::'+n,subjectId:subject.id,topicId:'topic-'+subject.id,streak,addedAt:'2026-12-19T10:00:00Z',
    question:{id:'q'+n,type:'text',prompt:'Синтетическое задание '+n,acceptedAnswers:['да'],
      _originSubjectId:subject.id,_originTestId:'source-'+subject.id,_originQuestionId:'src'+n}};
}

function fixture(t) {
  const prior={workspace:store.workspace,mode:store.mode};
  t.after(()=>Object.assign(store,prior));
  const workspace=structuredClone(PERSONAL_EMPTY_DATA);
  const ru={id:'ru-daily',name:'Русский язык',topics:[]}, hi={id:'hist-daily',name:'История',topics:[]},
    hidden={id:'bio-hidden',name:'Биология',topics:[]};
  workspace.subjects=[ru,hi];workspace.profile.dailyGoalMinutes=15;workspace.profile.lastSubjectId=ru.id;
  workspace.hiddenSubjects=[hidden];
  for(const [subject,count] of [[ru,24],[hi,8],[hidden,40]]) {
    for(let i=0;i<count;i++)workspace.mistakes.push(mistake(subject,i,i%3===0?1:0));
  }
  Object.assign(store,{workspace,mode:'personal'});
  const save=t.mock.method(store,'save',()=>{});
  const sheet=screen({agenda:true});
  const dialog={firstElementChild:{firstElementChild:sheet,addEventListener(){}},contains:()=>false,attributes:new Map(),
    addEventListener(){},showModal(){this.open=true;},close(){this.open=false;},
    hasAttribute(k){return this.attributes.has(k);},setAttribute(k,v){this.attributes.set(k,v);},remove(){this.parentElement.firstElementChild=null;}
  };
  const modal={firstElementChild:null,set innerHTML(_){this.firstElementChild=dialog;dialog.parentElement=this;}};
  for(const [key,value] of Object.entries({document:{activeElement:null,getElementById:id=>id==='modal-root'?modal:null},
    innerWidth:375,fetch:()=>{throw Error('Network disabled for synthetic study tests');}})) {
    const old=Object.getOwnPropertyDescriptor(globalThis,key);
    Object.defineProperty(globalThis,key,{configurable:true,value});
    t.after(()=>old?Object.defineProperty(globalThis,key,old):delete globalThis[key]);
  }
  const events=[];
  const home=screen(), review=screen({runner:true});
  const nav={navigate:(route,options)=>{
    events.push({route,options:options||null});
    if(route==='review')renderReviewView(review,nav,options);
  },openSubject(){}};
  const paintHome=()=>renderHomeView(home,nav);
  const paintReview=(options)=>renderReviewView(review,nav,options);
  const openToday=()=>{paintHome();home.querySelector('#day-plan').onclick();return sheet.querySelector('.session-plan').innerHTML;};
  const selectFirstAnswer=()=>{
    const input=review.firstElementChild.querySelector('[data-q-text]');
    input.value='да';input.oninput();
  };
  const shortId='short_mistakes_'+ru.id, fullId='mistakes_'+ru.id;
  const full=(subject=ru)=>({id:'mistakes_'+subject.id,subjectId:subject.id,isMistakeDrill:true,title:'Полная отработка',
    questions:workspace.mistakes.filter(row=>row.subjectId===subject.id).map(m=>({...m.question,_mistakeKey:m.key}))});
  function putDraft(test,subject=ru,answers={}) {
    saveTestDraft(store,test,subject.id,'practice',{answers,page:0,answered:Object.keys(answers).length,total:test.questions.length});
    return store.state.testDrafts.find(d=>d.testId===test.id);
  }
  return {workspace,ru,hi,hidden,home,review,sheet,events,save,paintHome,paintReview,openToday,selectFirstAnswer,
    full,shortId,fullId,putDraft,runner:()=>review.firstElementChild.innerHTML};
}

test('real Today 15-minute action goes straight from planning to five visible subject mistakes',t=>{
  const {workspace,sheet,events,save,openToday,runner,ru,paintReview,review}=fixture(t);
  const before=structuredClone(workspace);
  assert.match(openToday(),/Разобрать 5 ошибок.*Русский язык · короткая отработка[\s\S]*15 мин/);
  assert.deepEqual(store.workspace,before);
  assert.equal(save.mock.calls.length,0);
  sheet.querySelector('[data-plan-short]').onclick();
  assert.deepEqual(events.pop(),{route:'review',options:{subjectId:ru.id,shortDrill:15}});
  assert.match(runner(),/Короткая отработка · Русский язык/);
  assert.match(runner(),/data-answered>0 из 5/);
  assert.equal(save.mock.calls.length,0);
  paintReview();
  assert.match(review.innerHTML,/Банк ошибок · 32/);
  review.querySelector('[data-drill]').onclick();
  assert.match(runner(),/data-answered>0 из 24/);
});

test('plan budgets reserve only whole questions and do not inflate the five-question cap',t=>{
  const {ru}=fixture(t);
  const step={minutes:15,unitMinutes:3,title:'Короткая отработка'};
  assert.deepEqual(planMinutes([{minutes:6},step],15).map(s=>s.minutes),[6,9]);
  assert.deepEqual(planMinutes([{minutes:13},step,{minutes:10}],15).map(s=>s.minutes),[13,2]);
  assert.equal(shortMistakeBatch(store,ru.id,9).total,3);
  assert.equal(shortMistakeBatch(store,ru.id,120).total,5);
  assert.equal(shortMistakeBatch(store,ru.id,2),null);
});

test('fresh plan can choose a named visible fallback but a stale or hidden launch cannot retarget',t=>{
  const {workspace,ru,hi,hidden,review,sheet,events,openToday,paintReview,save}=fixture(t);
  workspace.mistakes=workspace.mistakes.filter(row=>row.subjectId!==ru.id);
  assert.match(openToday(),/История · короткая отработка/);
  workspace.subjects=[ru];workspace.hiddenSubjects.push(hi);
  sheet.querySelector('[data-plan-short]').onclick();
  assert.deepEqual(events,[]);
  assert.equal(shortMistakeBatch(store,hidden.id),null);
  paintReview({subjectId:hi.id,shortDrill:15});
  assert.equal(review.querySelector('[data-short-drill]'),null);
  assert.match(review.innerHTML,/Пока нет ошибок по доступным предметам/);
  assert.equal(save.mock.calls.length,0);
});

test('bounded queue orders nearly mastered errors stably, filters malformed/cross-scope duplicates, retains origins',t=>{
  const {workspace,ru,hidden}=fixture(t);
  workspace.mistakes.unshift(
    {key:'no-question',subjectId:ru.id,streak:1},
    {key:'hidden-origin',subjectId:ru.id,streak:1,question:{prompt:'Чужая задача',_originSubjectId:hidden.id}},
    structuredClone(workspace.mistakes[0]));
  const batch=shortMistakeBatch(store,ru.id,15);
  assert.deepEqual(batch.rows.map(row=>row.key),[0,3,6,9,12].map(i=>ru.id+'::'+i));
  const items=shortMistakeTest(batch).questions;
  assert.deepEqual(items.map(q=>q._originQuestionId),['src0','src3','src6','src9','src12']);
  assert.ok(items.every(q=>q._originSubjectId===ru.id && q._mistakeKey));
  assert.equal(workspace.mistakes[2].question._mistakeKey,undefined);
});

test('answering and reopening a short run keeps the separate full draft and its answers byte-exact',t=>{
  const {ru,review,paintReview,runner,selectFirstAnswer,full,putDraft,fullId,shortId}=fixture(t);
  const fullDraft=putDraft(full(),ru,{q0:'мой ответ'});
  const fullBytes=JSON.stringify(fullDraft);
  paintReview();
  review.querySelector('[data-short-drill]').onclick();
  selectFirstAnswer();
  assert.equal(store.state.testDrafts.length,2);
  assert.equal(JSON.stringify(store.state.testDrafts.find(d=>d.testId===fullId)),fullBytes);
  assert.equal(store.state.testDrafts.find(d=>d.testId===shortId).answered,1);
  paintReview();
  assert.match(review.innerHTML,/Продолжить · 1 из 5/);
  assert.match(review.innerHTML,/Продолжить полную/);
  review.querySelector('[data-drill]').onclick();
  assert.match(runner(),/data-answered>1 из 24/);
  assert.equal(JSON.stringify(store.state.testDrafts.find(d=>d.testId===fullId)),fullBytes);
});

test('a saved short set resumes unchanged after new mistakes or a smaller budget and has no false duration',t=>{
  const {workspace,ru,paintReview,runner,sheet,openToday,putDraft,shortId}=fixture(t);
  const prepared=shortMistakeTest(shortMistakeBatch(store,ru.id,15));
  const draft=putDraft(prepared,ru,{q0:'да'});
  const old=structuredClone(draft);
  workspace.mistakes.unshift(mistake(ru,99,1));
  assert.match(openToday(),/Короткая отработка · Русский язык[\s\S]*Ответов · 1 из 5[\s\S]*Продолжить/);
  assert.equal(sheet.querySelector('[data-plan-short]'),null);
  assert.doesNotMatch(sheet.querySelector('.session-plan').innerHTML.split('</button>')[0],/<b>\d+ мин<\/b>/);
  paintReview({subjectId:ru.id,shortDrill:3});
  assert.match(runner(),/data-answered>1 из 5/);
  assert.deepEqual(store.state.testDrafts.find(row=>row.testId===shortId),old);
});

test('real runner applies two correct attempts to only the selected keys and keeps original bank rules',t=>{
  const {workspace,ru,hi,paintReview,review,selectFirstAnswer,runner}=fixture(t);
  workspace.mistakes=[mistake(ru,0),mistake(hi,1)];
  for(let n=0;n<2;n++){
    paintReview({subjectId:ru.id,shortDrill:3});
    assert.match(runner(),/data-answered>0 из 1/);
    selectFirstAnswer();
    review.firstElementChild.querySelector('#btn-finish-test').onclick();
    assert.match(runner(),/id="test-result"/);
    if(n===0) assert.equal(workspace.mistakes.find(m=>m.subjectId===ru.id).streak,1);
  }
  assert.deepEqual(workspace.mistakes.map(m=>m.subjectId),[hi.id]);
});

test('intentional visible-bank clearing removes both related drafts and leaves hidden drafts intact',t=>{
  const {ru,hidden,full,putDraft,shortId,fullId}=fixture(t);
  putDraft(full(),ru,{q0:'мой ответ'});
  putDraft(shortMistakeTest(shortMistakeBatch(store,ru.id,15)),ru,{q0:'да'});
  const hiddenDraft=putDraft(full(hidden),hidden,{q0:'да'});
  assert.equal(shortMistakeBatch(store,hidden.id),null);
  assert.equal(store.state.testDrafts.length,3);
  store.clearMistakes(ru.id,false,true);
  assert.ok(!store.state.testDrafts.some(d=>d.id===draftId(ru.id,shortId,'practice') || d.id===draftId(ru.id,fullId,'practice')));
  assert.equal(store.state.testDrafts[0],hiddenDraft);
  assert.equal(store.getVisibleMistakes(ru.id).length,0);
});
