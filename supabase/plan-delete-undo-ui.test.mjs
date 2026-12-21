// Isolated Chrome keyboard regression for one-slot topic/module Plan Undo.
// Run from the project root: node supabase/plan-delete-undo-ui.test.mjs
// Optional FOCUS_PLAN_DELETION_BASELINE=1 exercises the pinned previous local Plan and StudyStore.
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {createServer}=require('node:http'), fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{spawn}=require('node:child_process'),{once}=require('node:events');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const dir=process.cwd();
const baseline=process.env.FOCUS_PLAN_DELETION_BASELINE==='1';
const css=['tokens','layout','components','notebook','study'];
const html='<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'+css.map(n=>'<link rel="stylesheet" href="/styles/'+n+'.css">').join('')+'<body><div id="app"><main id="view-root"></main></div><div id="modal-root"></div><div id="toast-root" aria-hidden="true"></div><div id="toast-status" role="status"></div><script type="module">import {store} from "/src/store/db.js";import {idb} from "/src/store/idb.js";import {renderSubjectView} from "/src/views/subject.js";import {saveTestDraft,draftTest} from "/src/utils/practice.js";window.auditStore=store;window.auditIdb=idb;window.auditDraftTest=draftTest;await store.init();await store.setAppMode("personal");const subject=store.getSubject("math")||store.getSubjects()[0];const topic=(id,title,module,fields={})=>({id,title,module,completed:false,...fields});subject.topics=[topic("undo-prev","Вводная тема","Первый раздел"),topic("undo-parent","Целевая тема","Первый раздел",{completed:true,reviewStage:1,completedAt:"2001-01-02T10:00:00.000Z",nextReviewAt:"2001-01-10T10:00:00.000Z",starred:true}),topic("undo-child","Дочерняя тема","Первый раздел",{parentId:"undo-parent"}),topic("undo-other","Вторая тема","Второй раздел"),topic("undo-other-child","Дочерняя второго раздела","Второй раздел",{parentId:"undo-other"})];subject.activeTopicId="undo-parent";store.state.profile.lastSubjectId=subject.id;store.workspace.oge=store.createOgeWorkspace([subject]);store.workspace.oge.profile.dailyGoalMinutes=67;store.saveTopicNoteBlocks("undo-parent",[{id:"undo-note",type:"p",html:"Проверочная запись"}]);store.addFlashcard("undo-parent","Вопрос карточки","Ответ карточки");store.state.customTests.push({id:"undo-own-test",subjectId:subject.id,topicId:"undo-parent",title:"Тест по целевой теме",questions:[{id:"q1",type:"text",prompt:"Вопрос",acceptedAnswers:["1"],points:1}]});const q=origin=>({type:"text",prompt:"Вопрос",acceptedAnswers:["1"],_originTopicId:origin});const draft=(id,origin,topicId)=>saveTestDraft(store,{id,topicId,title:id,isReviewBlitz:true,questions:[q(origin),q(topicId || "undo-prev")]},subject.id,"practice",{answers:{0:"1"},answered:1,total:2});draft("undo-draft-direct","undo-parent","undo-parent");draft("undo-draft-mixed","undo-parent",null);draft("undo-draft-other","undo-other","undo-other");draft("undo-draft-kept","undo-prev","undo-prev");store.save(true);await store.commitToIndexedDb();window.auditSubjectId=subject.id;let route={subjectId:subject.id,subTab:"plan",options:{}};const nav={navigate(){},openSubject(subjectId,subTab,options={}){route={subjectId,subTab,options};draw();}};const draw=()=>renderSubjectView(document.querySelector("#view-root"),nav,route);store.subscribe(draw);draw();window.ready=true;</script></body></html>';
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png'};
const srv=createServer((q,s)=>{
  s.setHeader('Content-Security-Policy',"connect-src 'self'; worker-src 'none'; frame-src 'none'");
  if(q.url==='/'){s.setHeader('Content-Type','text/html; charset=utf-8');s.end(html);return;}
  const route=new URL(q.url,'http://127.0.0.1').pathname;
  const legacy=baseline && {'/src/views/subject.js':'/update/v0045/files','/src/store/db.js':'/update/v0044/files'}[route];
  const file=path.resolve(dir,'.'+(legacy||'')+route);
  if(!file.startsWith(dir+path.sep)||!/^\/(?:src|styles|assets|content)\//.test(route)){s.writeHead(404).end();return;}
  try{s.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');s.end(fs.readFileSync(file))}
  catch{s.writeHead(404).end()}
});
const assert=require('node:assert/strict');
(async()=>{
srv.listen(0,'127.0.0.1');await once(srv,'listening');
const origin='http://127.0.0.1:'+srv.address().port,temp=fs.mkdtempSync(path.join(os.tmpdir(),'focus-backup-audit-'));
const chrome=spawn(process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless','--disable-gpu','--disable-background-networking','--no-first-run','--no-default-browser-check','--remote-debugging-port=0','--user-data-dir='+temp,origin],{windowsHide:true,stdio:'ignore'});
let ws,chromeError,timer;
chrome.on('error',e=>chromeError=e);
try{
  const result=await Promise.race([probe(),new Promise((_,no)=>timer=setTimeout(()=>no(Error('Backup probe timed out')),20000))]);
  console.log(JSON.stringify(result));
}catch(e){console.error(e.message);process.exitCode=1}
finally{clearTimeout(timer);ws?.close();chrome.kill();srv.close();srv.closeAllConnections();}

async function probe(){
  let target;
  for(let i=0;i<100&&!target;i++){
    if(chromeError)throw chromeError;
    try{
      const [port]=fs.readFileSync(path.resolve(temp,'DevToolsActivePort'),'utf8').trim().split(/\r?\n/);
      const r=await fetch('http://127.0.0.1:'+port+'/json/list');
      target=(await r.json()).find(t=>t.type==='page'&&t.url.startsWith(origin));
    }catch{}
    if(!target)await wait(50);
  }
  assert(target,'local Chrome fixture tab missing');
  ws=new WebSocket(target.webSocketDebuggerUrl);await once(ws,'open');
  let id=0;const commands=new Map();
  ws.addEventListener('message',({data})=>{const msg=JSON.parse(data);commands.get(msg.id)?.(msg);commands.delete(msg.id)});
  const call=(method,params={})=>new Promise((yes,no)=>{const n=++id;commands.set(n,msg=>msg.error?no(Error(msg.error.message)):yes(msg.result));ws.send(JSON.stringify({id:n,method,params}));});
  const run=async expression=>{const {result,exceptionDetails}=await call('Runtime.evaluate',{expression,returnByValue:true});assert(!exceptionDetails,result.description||expression);return result.value};
  const key=async(name,code)=>{for(const type of ['keyDown','keyUp']){const text=type==='keyDown'&&name==='Enter'?'\r':undefined;await call('Input.dispatchKeyEvent',{type,key:name,code:name,windowsVirtualKeyCode:code,nativeVirtualKeyCode:code,text,unmodifiedText:text});}};
  for(let i=0;i<100&&!await run('window.ready');i++)await wait(45);
  assert(await run('window.ready'),'settings fixture did not load');
  await call('Page.enable');
  await call('Emulation.setDeviceMetricsOverride',{width:375,height:800,deviceScaleFactor:1,mobile:false});
  const waitFor=async(predicate,note)=>{
    for(let i=0;i<80;i++){const value=await run(predicate);if(value)return value;await wait(35);}
    assert.fail(note);
  };
  const exec=async expression=>{
    const {result,exceptionDetails}=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
    assert(!exceptionDetails,result.description||expression);
    return result.value;
  };
  let approve=false;
  const confirmations=[];
  ws.addEventListener('message',({data})=>{
    const msg=JSON.parse(data);
    if(msg.method==='Page.javascriptDialogOpening') {
      confirmations.push({action:approve?'accept':'cancel',text:msg.params.message});
      void call('Page.handleJavaScriptDialog',{accept:approve});
    }
  });
  const a=async expression=>{
    await run(expression+'.focus()');
    await key('Enter',13);
  };
  const node=selector=>"document.querySelector("+JSON.stringify(selector)+")";
  const topicControl=title=>"[...document.querySelectorAll('[data-more]')].find(el=>el.getAttribute('aria-label')?.includes('«'+"+JSON.stringify(title)+"+'»'))";
  const moduleRow=title=>"[...document.querySelectorAll('details.plan-module')].find(el=>el.querySelector('.module-name')?.textContent.trim().startsWith("+JSON.stringify(title)+"))";
  const actTopic=async title=>{
    await a(topicControl(title));
    await waitFor("!!document.querySelector('[data-delete]')",'topic delete control missing');
    await a(node('[data-delete]'));
  };
  const actModule=async title=>{
    const row=moduleRow(title);
    if(!await run(row+".open"))await a(row+".querySelector('summary')");
    await a(row+".querySelector('[data-module-menu]')");
    await waitFor("!!document.querySelector('[data-remove]')",'module delete control missing');
    await a(node('[data-remove]'));
  };
  const capture=()=>run("(()=>{const s=auditStore,x=s.getSubject(auditSubjectId);return {topics:x.topics,active:x.activeTopicId,notes:s.state.notesByTopic,cards:s.state.flashcardsByTopic,tests:s.state.customTests,drafts:s.state.testDrafts,oge:s.workspace.oge};})()");
  const ids=x=>x.topics.map(topic=>topic.id);
  const draftIds=x=>x.drafts.map(draft=>draft.testId);
  const old=await capture();
  assert.equal(await run('innerWidth'),375);
  assert.equal(old.active,'undo-parent');
  assert.equal(old.drafts.length,4,'seed fixture direct, mixed, outer and unrelated drafts');
  assert(await run("!!"+topicControl('Целевая тема')),'target Plan row visible');
  if(baseline) {
  await actTopic('Целевая тема');
  assert.deepEqual(await capture(),old,'Cancel topic confirmation does not change anything');
  approve=true;
  await actTopic('Целевая тема');
  await waitFor("!auditStore.getSubject(auditSubjectId).topics.some(t=>t.id==='undo-parent')",'synthetic topic was not removed');
  const removed=await capture();
  assert(!await run("!!"+topicControl('Целевая тема')),'deleted topic no longer accessible from its Plan row');
  assert(!removed.topics.find(t=>t.id==='undo-child').parentId,'child remains standalone');
  assert.deepEqual(removed.notes,old.notes,'underlying note bytes present but linked Plan row gone');
  assert.deepEqual(removed.cards,old.cards,'underlying card bytes present but linked Plan row gone');
  assert.deepEqual(removed.tests,old.tests,'underlying test bytes are still present');
  assert.deepEqual(draftIds(removed),['undo-draft-kept','undo-draft-other'],'direct and mixed drafts were removed');
  assert(!await run("!!document.querySelector('[data-plan-undo]')"),'old UI has no Undo');
  approve=false;
  await actModule('Второй раздел');
  assert.deepEqual(await capture(),removed,'Cancel module confirmation does not change anything');
  if(await run("!!document.querySelector('[data-remove]')")) await key('Escape',27);
  approve=true;
  await actModule('Второй раздел');
  await waitFor("!auditStore.getSubject(auditSubjectId).topics.some(t=>t.id==='undo-other')",'synthetic module was not removed');
  const final=await capture();
  assert.deepEqual(ids(final),['undo-prev','undo-child']);
  assert.deepEqual(draftIds(final),['undo-draft-kept']);
  assert.deepEqual(final.oge,old.oge,'other exam unchanged');
  assert(await exec('auditStore.commitToIndexedDb()'),'fixture persisted');
  const persisted=await exec("auditIdb.getWorkspace('personal').then(w=>({ids:w.subjects.find(s=>s.id===auditSubjectId).topics.map(t=>t.id),drafts:w.testDrafts.map(d=>d.testId)}))");
  assert.deepEqual(persisted,{ids:ids(final),drafts:draftIds(final)});
  return {viewport:375,syntheticOnly:true,confirmations,before:{topics:ids(old),active:old.active,drafts:draftIds(old)},
    afterTopic:{topics:ids(removed),active:removed.active,drafts:draftIds(removed),noteAndCardBytesRemain:true,childStandalone:true,hasUndo:false},
    afterModule:persisted,otherExamPreserved:true};
  }
  const undo=node('[data-plan-undo]');
  const notice=node('[data-plan-delete-notice]');
  const drop=(key)=>waitFor("!auditStore.getSubject(auditSubjectId).topics.some(t=>t.id==="+JSON.stringify(key)+")",'confirmed deletion did not remove '+key);
  const closeMenuOnCancel=async selector=>{
    if(await run('!!'+node(selector))) await key('Escape',27);
  };
  const undoVisible=async()=>{
    await waitFor(undo+'?.checkVisibility()','Undo must appear in this Plan after confirmed deletion');
    assert(await run(undo+'.closest("[data-plan-delete-notice]")!==null'),'native Undo is visibly scoped to Plan notice');
    assert.match(await run(undo+'.textContent.trim()'),/Отменить/,'native button names reversal');
    assert(await run('document.activeElement==='+undo),'keyboard confirms deletion and focus moves straight to Undo');
    return await run(notice+'.textContent.trim().replace(/\\s+/g," ")');
  };
  const undoNow=async()=>{
    // Use real Enter without re-focusing to prove uninterrupted keyboard path.
    await key('Enter',13);
    await waitFor('!'+undo,'Undo should clear after one success');
  };
  await actTopic('Целевая тема');
  assert.deepEqual(await capture(),old,'Cancel topic confirmation does not change anything');
  assert(!await run('!!'+undo),'Cancel never creates an Undo record');
  await closeMenuOnCancel('[data-delete]');
  approve=true;
  await actTopic('Целевая тема');
  await drop('undo-parent');
  const removed=await capture();
  assert(!await run('!!'+topicControl('Целевая тема')),'deleted topic no longer accessible from its Plan row');
  assert(!removed.topics.find(t=>t.id==='undo-child').parentId,'child remains standalone while parent deleted');
  assert.deepEqual(removed.notes,old.notes,'underlying note bytes preserved while detached');
  assert.deepEqual(removed.cards,old.cards,'underlying card bytes preserved while detached');
  assert.deepEqual(draftIds(removed),['undo-draft-kept','undo-draft-other'],'direct and mixed drafts removed before undo');
  assert.match(confirmations.at(-1).text,/материал|конспект|чернов|попытк/i,'topic confirmation warns about material or draft scope');
  const topicNotice=await undoVisible();
  await undoNow();
  assert.deepEqual(await capture(),old,'topic Undo restores exact identity, order, metadata, child linkage, note/card/test and draft progress');
  await waitFor('document.activeElement==='+topicControl('Целевая тема'),'focus returns to restored original topic action');
  assert(await run("auditStore.state.testDrafts.filter(d=>['undo-draft-direct','undo-draft-mixed'].includes(d.testId)).every(d=>auditDraftTest(auditStore,d))"),'restored direct and mixed draft can reopen');

  approve=false;
  await actModule('Первый раздел');
  assert.deepEqual(await capture(),old,'Cancel module confirmation does not change anything');
  assert(!await run('!!'+undo),'Cancel module does not create Undo');
  await closeMenuOnCancel('[data-remove]');
  approve=true;
  await actModule('Первый раздел');
  await drop('undo-parent');
  const moduleRemoved=await capture();
  assert.deepEqual(ids(moduleRemoved),['undo-other','undo-other-child'],'confirmed module deletion removes only its original tasks and nested child');
  assert.deepEqual(draftIds(moduleRemoved),['undo-draft-other'],'unrelated draft remains');
  const moduleNotice=await undoVisible();
  await undoNow();
  assert.deepEqual(await capture(),old,'module Undo restores exact original plan and direct/mixed drafts');
  await waitFor('document.activeElement==='+moduleRow('Первый раздел')+".querySelector('[data-module-menu]')",'focus returns to restored module control');
  assert(await exec('auditStore.commitToIndexedDb()'),'fixture commit succeeds');
  const checked=await exec("auditIdb.getWorkspace('personal').then(w=>({topics:w.subjects.find(x=>x.id===auditSubjectId).topics,drafts:w.testDrafts,notes:w.notesByTopic,cards:w.flashcardsByTopic,tests:w.customTests,oge:w.oge}))");
  assert.deepEqual(checked,{topics:old.topics,drafts:old.drafts,notes:old.notes,cards:old.cards,tests:old.tests,oge:old.oge},'successful Undo persists exact originals in synthetic IndexedDB');

  await actTopic('Целевая тема');
  await drop('undo-parent');
  await undoVisible();
  const firstSlot=await capture();
  await run('window.auditOldUndo='+undo);
  approve=false;
  await actModule('Второй раздел');
  assert.deepEqual(await capture(),firstSlot,'Cancel a second deletion does not change the first Undo or data');
  assert(await run('!!'+undo),'previous Undo remains after cancelling new deletion');
  await closeMenuOnCancel('[data-remove]');
  approve=true;
  await actModule('Второй раздел');
  await drop('undo-other');
  await undoVisible();
  const latestSlot=await capture();
  assert(await run('window.auditOldUndo?.isConnected===false'),'original Undo node is detached after the newer deletion');
  await run('window.auditOldUndo.click()');
  await wait(140);
  assert.deepEqual(await capture(),latestSlot,'stale detached handler cannot spend the newer deletion');
  assert(await run('document.activeElement==='+undo+' && !document.activeElement.disabled'),'stale handler leaves current Undo focused and enabled');
  await undoNow();
  assert.deepEqual(await capture(),firstSlot,'only latest deletion restored; no stale second Undo');
  assert(!await run('!!'+undo),'earlier deletion cannot be restored by same-session button');

  await actTopic('Вводная тема');
  await drop('undo-prev');
  await undoVisible();
  const beforeNavigation=await capture();
  await a(node('[data-subtab="cards"]'));
  assert(!await run('!!'+undo),'leaving Plan hides session Undo');
  await a(node('[data-subtab="plan"]'));
  assert(!await run('!!'+undo),'return to Plan does not revive expired Undo');
  assert.deepEqual(await capture(),beforeNavigation,'leaving and returning does not apply or undo extra data changes');
  assert.deepEqual(beforeNavigation.oge,old.oge,'other exam unchanged throughout');
  return {viewport:375,syntheticOnly:true,mode:'candidate',confirmations,topicNotice,moduleNotice,topicUndoExact:true,moduleUndoExact:true,
    trustedKeyboardFocusRestored:true,cancelDataUntouched:true,latestDeletionOnly:true,detachedOldUndoIgnored:true,clearedOnLeave:true,
    restoredTopicIds:checked.topics.map(topic=>topic.id),restoredDraftIds:checked.drafts.map(draft=>draft.testId),
    persisted:true,otherExamPreserved:true};
}
})();
