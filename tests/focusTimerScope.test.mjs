import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { store } from '../src/store/db.js';
import { idb } from '../src/store/idb.js';
import { PERSONAL_EMPTY_DATA } from '../src/store/seed.js';

// Exercise the real application class without starting authentication, PWA
// registration, or timers against the current browser profile.
const entry=new URL('../src/app.js',import.meta.url);
const source=await readFile(entry,'utf8');
const boot=source.lastIndexOf("if (document.readyState === 'loading') {");
assert.ok(boot>0,'Expected application entry point');
const code=source.slice(0,boot).replace(/from '(\.[^']+)'/g,(_match,rel)=>"from '"+new URL(rel,entry).href+"'")
  + '\nexport { FocusStudyApp };';
const { FocusStudyApp }=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));

function timerFixture(t) {
  const keys=['workspace','mode','busy','dirty','idbFallbackActive','change','channel','onLocalCommit','lastSavedAt'];
  const old=keys.map(k=>[k,Object.hasOwn(store,k),store[k]]);
  const originalDocument=Object.getOwnPropertyDescriptor(globalThis,'document');
  t.after(()=>{
    for(const [key,had,value] of old) if(had)store[key]=value;else delete store[key];
    if(originalDocument)Object.defineProperty(globalThis,'document',originalDocument);
    else delete globalThis.document;
  });
  const workspace=structuredClone(PERSONAL_EMPTY_DATA);
  Object.assign(store,{workspace,mode:'demo',busy:false,dirty:false,idbFallbackActive:false,change:0,channel:null,onLocalCommit:null});
  const saves=t.mock.method(store,'save',()=>{});
  const writeLog=t.mock.method(store,'logFocusSession',store.logFocusSession);
  const loaded=structuredClone(PERSONAL_EMPTY_DATA);
  t.mock.method(idb,'getWorkspace',async()=>loaded);
  t.mock.method(idb,'setMeta',async()=>{});
  Object.defineProperty(globalThis,'document',{configurable:true,value:{getElementById:()=>null,querySelector:()=>null}});
  let now=Date.parse('2026-12-21T18:00:00Z'), counter=0;
  const intervals=new Map(), stopped=[];
  t.mock.method(Date,'now',()=>now);
  t.mock.method(globalThis,'setInterval',fn=>{intervals.set(++counter,fn);return counter;});
  t.mock.method(globalThis,'clearInterval',id=>{stopped.push(id);intervals.delete(id);});
  t.mock.method(globalThis,'fetch',()=>{throw Error('Network disabled for synthetic timer tests');});
  let markup='',nodes=new Map();
  const island={
    get innerHTML(){return markup;},
    set innerHTML(html){
      markup=html;
      nodes=new Map();
      for(const key of ['#focus-clock','#focus-subject','#isl-pause','#isl-stop','.island-dot']) {
        const name=key.slice(1);
        if(html.includes(name))nodes.set(key,{textContent:'',classList:{toggle(){}}});
      }
    },
    querySelector:key=>nodes.get(key)
  };
  const app=Object.create(FocusStudyApp.prototype);
  Object.assign(app,{route:{subjectId:'russian'},timer:{active:false,intervalId:null},islandRoot:island});
  const start=(minutes=5)=>app.startFocusTimer(minutes,'russian');
  const advance=ms=>{now+=ms;};
  const action=id=>island.querySelector('#isl-'+id).onclick;
  const minutes=(w=store.workspace)=>w.focusSessions.map(s=>s.minutes);
  return {app,workspace,saves,writeLog,intervals,stopped,island,start,advance,action,minutes};
}

test('stop credits full minutes from the wall clock even if no interval fired',t=>{
  const {app,start,advance,action,minutes,saves,intervals}=timerFixture(t);
  start();advance(95000);
  const stop=action('stop');
  stop();stop();app.finishFocusTimer();
  assert.deepEqual(minutes(),[1]);
  assert.equal(saves.mock.calls.length,1);
  assert.equal(intervals.size,0);
});

test('pause/resume preserves subsecond time and excludes all time spent paused',t=>{
  const {app,start,advance,action,minutes,intervals}=timerFixture(t);
  start();advance(59900);action('pause')();
  assert.equal(app.timer.remainingMs,240100);
  assert.equal(app.timer.remainingSeconds,241);
  const tick=intervals.get(app.timer.intervalId);
  advance(7200000);tick();
  assert.equal(app.timer.remainingMs,240100);
  action('pause')();advance(100);action('stop')();
  assert.deepEqual(minutes(),[1]);
});

test('both manual and deferred automatic completion cap at configured duration',t=>{
  const {app,start,advance,action,minutes,intervals,writeLog}=timerFixture(t);
  start();advance(360000);action('stop')();
  assert.deepEqual(minutes(),[5]);
  start();
  const tick=intervals.get(app.timer.intervalId);
  advance(360000);store.busy=true;tick();action('stop')();
  assert.equal(app.timer.active,true);
  assert.equal(app.timer.remainingSeconds,0);
  assert.deepEqual(minutes(),[5]);
  store.busy=false;tick();tick();
  assert.deepEqual(minutes(),[5,5]);
  assert.equal(writeLog.mock.calls.length,2);
  assert.equal(intervals.size,0);
});

test('a backward wall-clock adjustment cannot regain spent time',t=>{
  const {app,start,advance,action,minutes,intervals}=timerFixture(t);
  start();const tick=intervals.get(app.timer.intervalId);
  advance(120000);tick();assert.equal(app.timer.remainingSeconds,180);
  advance(-300000);tick();assert.equal(app.timer.remainingSeconds,180);
  advance(60000);action('stop')();assert.deepEqual(minutes(),[3]);
});

test('switching demo/personal or replacing the workspace never writes time into another dataset',async t=>{
  const {app,workspace,start,advance,action,minutes,intervals,writeLog,stopped}=timerFixture(t);
  start();advance(120000);
  const previous=app.timer.intervalId, tick=intervals.get(previous), stop=action('stop');
  assert.equal(await store.setAppMode('personal'),true);
  stop();tick();
  assert.equal(app.timer.active,false);
  assert.ok(stopped.includes(previous));
  assert.deepEqual(minutes(),[]);
  assert.deepEqual(minutes(workspace),[]);
  assert.equal(writeLog.mock.calls.length,0);

  start();advance(120000);
  const stale=intervals.get(app.timer.intervalId);
  store.workspace=structuredClone(store.workspace); // active mode is unchanged
  app.renderFocusIsland();stale();
  assert.equal(app.timer.active,false);
  assert.equal(intervals.size,0);
  assert.deepEqual(minutes(),[]);
  assert.equal(writeLog.mock.calls.length,0);
});

test('a school exam switch alone keeps time and label tied to the originating course',t=>{
  const {app,workspace,start,advance,action,minutes,writeLog}=timerFixture(t);
  workspace.subjects=[{id:'russian',name:'Русский ЕГЭ',topics:[]}];
  workspace.oge=store.createOgeWorkspace([{id:'russian',name:'Русский ОГЭ',topics:[]}]);
  start();store.setExam(true);app.renderFocusIsland();
  assert.equal(app.timer.active,true);
  assert.equal(app.timer.subjectName,'Русский ЕГЭ');
  advance(61000);action('stop')();
  assert.deepEqual(minutes(workspace),[1]);
  assert.deepEqual(minutes(workspace.oge),[]);
  start();store.setExam(false);advance(121000);action('stop')();
  assert.deepEqual(minutes(workspace),[1]);
  assert.deepEqual(minutes(workspace.oge),[2]);
  assert.deepEqual(writeLog.mock.calls.map(call=>call.arguments[2]),[false,true]);
});

test('detached buttons and an old interval cannot change a newly started timer',t=>{
  const {app,start,advance,action,minutes,intervals,stopped}=timerFixture(t);
  const original=Object.getOwnPropertyDescriptor(globalThis,'confirm');
  t.after(()=>original?Object.defineProperty(globalThis,'confirm',original):delete globalThis.confirm);
  Object.defineProperty(globalThis,'confirm',{configurable:true,value:()=>true});
  start();advance(60000);
  const old=app.timer.intervalId, oldTick=intervals.get(old), oldStop=action('stop'), oldPause=action('pause');
  start();
  const next=app.timer.intervalId;
  assert.ok(stopped.includes(old));
  assert.notEqual(old,next);
  advance(61000);oldTick();oldStop();oldPause();
  assert.equal(app.timer.intervalId,next);
  assert.equal(app.timer.paused,false);
  assert.equal(app.timer.remainingSeconds,300);
  assert.deepEqual(minutes(),[1]);
  action('stop')();assert.deepEqual(minutes(),[1,1]);
  assert.equal(intervals.size,0);
});
