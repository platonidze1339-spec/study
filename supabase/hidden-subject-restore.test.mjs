// Isolated Chrome keyboard/reload regression for Settings subject visibility.
// Run from the project root.
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {createServer}=require('node:http'), fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{spawn}=require('node:child_process'),{once}=require('node:events');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const dir=process.cwd();
const css=['tokens','layout','components','notebook','study'];
const html='<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'+css.map(n=>'<link rel="stylesheet" href="/styles/'+n+'.css">').join('')+'<body><main id="app"></main><div id="modal-root"></div><div id="toast-root" aria-hidden="true"></div><div id="toast-status" role="status"></div><script type="module">import {renderSettingsView} from "/src/views/settings.js";import {store} from "/src/store/db.js";import {idb} from "/src/store/idb.js";import {renderHomeView} from "/src/views/home.js";import {saveTestDraft,draftTest} from "/src/utils/practice.js";window.auditStore=store;window.auditIdb=idb;window.auditDraftTest=draftTest;window.auditHomeText=()=>{const node=document.createElement("div");renderHomeView(node,{});return node.textContent;};await store.init();await store.setAppMode("personal");const runId=crypto.randomUUID();window.auditRunId=runId;if(!sessionStorage.getItem("focus-hide-fixture")){const [kept,target]=store.workspace.subjects;store.workspace.subjects=[kept,target];store.workspace.oge=store.createOgeWorkspace([kept,target]);const topic={id:"hide-fixture-topic",title:"Учебная тема",module:"Первый раздел",completed:false};target.topics=[topic];target.activeTopicId=topic.id;store.state.profile.studySubjectId=target.id;store.state.profile.lastSubjectId=target.id;store.saveTopicNoteBlocks(topic.id,[{id:"hide-fixture-note",type:"p",html:"Проверочная запись"}]);store.addFlashcard(topic.id,"Тестовая карточка","Ответ карточки");saveTestDraft(store,{id:"direct-fixture-test",topicId:topic.id,title:"Учебный черновик",isReviewBlitz:true,questions:[{type:"short",question:"Вопрос",answer:"1"},{type:"short",question:"Ещё вопрос",answer:"2"}]},target.id,"practice",{answers:{0:"1"},answered:1,total:2});saveTestDraft(store,{id:"mix-fixture-test",title:"Смешанный черновик",isMistakeDrill:true,questions:[{type:"short",_originSubjectId:target.id,question:"Вопрос",answer:"1"}]},kept.id,"practice",{answers:{0:"1"},answered:1,total:2});store.save(true);await store.commitToIndexedDb();sessionStorage.setItem("focus-hide-fixture",JSON.stringify({target:target.id,kept:kept.id,topic:topic.id}));}window.auditFixture=JSON.parse(sessionStorage.getItem("focus-hide-fixture"));const draw=()=>renderSettingsView(document.querySelector("#app"));store.subscribe(draw);draw();window.ready=true;</script></body></html>';
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png'};
const srv=createServer((q,s)=>{
  s.setHeader('Content-Security-Policy',"connect-src 'self'; worker-src 'none'; frame-src 'none'");
  if(q.url==='/'){s.setHeader('Content-Type','text/html; charset=utf-8');s.end(html);return;}
  const route=new URL(q.url,'http://127.0.0.1').pathname;
  const file=path.resolve(dir,'.'+route);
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
  let tabTarget;
  for(let i=0;i<100&&!tabTarget;i++){
    if(chromeError)throw chromeError;
    try{
      const [port]=fs.readFileSync(path.resolve(temp,'DevToolsActivePort'),'utf8').trim().split(/\r?\n/);
      const r=await fetch('http://127.0.0.1:'+port+'/json/list');
      tabTarget=(await r.json()).find(t=>t.type==='page'&&t.url.startsWith(origin));
    }catch{}
    if(!tabTarget)await wait(50);
  }
  assert(tabTarget,'local Chrome fixture tab missing');
  ws=new WebSocket(tabTarget.webSocketDebuggerUrl);await once(ws,'open');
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
    for(let i=0;i<100;i++){const value=await run(predicate);if(value)return value;await wait(35);}
    assert.fail(note);
  };
  const exec=async expression=>{
    const {result,exceptionDetails}=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
    assert(!exceptionDetails,result.description||expression);
    return result.value;
  };
  const button=which=>"document.querySelector('[data-hide-subject='+auditFixture."+which+"+']')";
  const target=button('target'), last=button('kept');
  const restore="[data-restore-subject]";
  const baseline=await run("(()=>{const s=auditStore,x=auditFixture;return {target:x.target,kept:x.kept,topic:x.topic,subjectName:s.getSubject(x.target).name,egeSubject:s.getSubject(x.target),oge:s.workspace.oge,drafts:s.state.testDrafts,card:s.getFlashcards(x.topic)[0],note:s.getTopicNote(x.topic).blocks[0]};})()");
  assert(await run('!!'+target),'visible subject has distinct hide action');
  assert.match(await run(target+".textContent.trim()"),/Скрыть/,'button says hide instead of ambiguous removal');
  assert((await run(target+".getAttribute('aria-label')"))?.includes(baseline.subjectName),'keyboard/screen-reader button identifies subject');
  await run(target+".focus()");
  await key('Enter',13);
  await waitFor("!auditStore.getSubject(auditFixture.target)",'keyboard hide did not remove subject from the active list');
  const afterHide=await run("(()=>{const s=auditStore,x=auditFixture;return {hidden:JSON.stringify(s.state.hiddenSubjects?.find(a=>a.id===x.target)),focused:document.activeElement?.outerHTML.slice(0,200),last:s.state.profile.lastSubjectId,selected:s.state.profile.studySubjectId,oge:s.workspace.oge,drafts:s.state.testDrafts,directResume:!!auditDraftTest(s,s.state.testDrafts?.find(d=>d.testId==='direct-fixture-test')),mixedResume:!!auditDraftTest(s,s.state.testDrafts?.find(d=>d.testId==='mix-fixture-test')),note:s.state.notesByTopic[x.topic].blocks[0],card:s.state.flashcardsByTopic[x.topic][0],activeHome:auditHomeText()};})()");
  assert(afterHide.hidden,'hidden section retains the subject');
  assert.deepEqual(afterHide.drafts,baseline.drafts,'direct and mixed drafts remain stored');
  assert.deepEqual(afterHide.card,baseline.card,'card retained while hidden');
  assert.deepEqual(afterHide.note,baseline.note,'note retained while hidden');
  assert.deepEqual(afterHide.oge,baseline.oge,'other exam untouched');
  assert.equal(afterHide.last,baseline.kept,'last subject points to a visible fallback');
  assert.notEqual(afterHide.selected,baseline.target,'selected study subject is no longer hidden');
  assert(!afterHide.directResume && !afterHide.mixedResume,'hidden direct and mixed-origin drafts do not reopen from active study');
  assert(!afterHide.activeHome.includes(baseline.subjectName),'hidden subject absent on real Home');
  assert(await run("document.activeElement===document.querySelector('details[data-hidden-subjects] > summary')"),'hide sends focus to hidden-subject disclosure');

  const remainBefore=await run("auditStore.getSubjects().length");
  assert.equal(remainBefore,1,'last active subject available');
  const lastDisabled=await run(last+".disabled || "+last+".getAttribute('aria-disabled')==='true'");
  assert(lastDisabled,'last active subject cannot be hidden and control announces disabled state');
  assert.equal(await run("auditStore.getSubjects().length"),1,'cannot hide the last active subject');
  assert(await exec("auditStore.commitToIndexedDb()"),'hidden course persisted before reload');
  const old=await run("auditRunId");
  await call('Page.reload',{ignoreCache:true});
  await waitFor("window.ready && window.auditRunId!=="+JSON.stringify(old),'independent reload did not boot');
  assert(await run("!auditStore.getSubject(auditFixture.target) && auditStore.state.hiddenSubjects?.some(s=>s.id===auditFixture.target)"),'hidden state survived reload');
  assert.deepEqual(await run("auditStore.state.testDrafts"),baseline.drafts,'drafts survived reload');
  const restoreSelector=JSON.stringify(restore);
  await run("document.querySelector("+restoreSelector+").closest('details').querySelector('summary').focus()");
  await key('Enter',13);
  assert(await run("document.querySelector("+restoreSelector+").checkVisibility()"),'keyboard opens hidden subjects and exposes restore');
  await run("document.querySelector("+restoreSelector+").focus()");
  await key('Enter',13);
  await waitFor("!!auditStore.getSubject(auditFixture.target)",'keyboard restore did not restore subject');
  const afterRestore=await run("(()=>{const s=auditStore,x=auditFixture;return {subject:s.getSubject(x.target),card:s.getFlashcards(x.topic)[0],note:s.getTopicNote(x.topic).blocks[0],activeTopic:s.getActiveTopic(x.target).id,oge:s.workspace.oge,drafts:s.state.testDrafts,directResume:!!auditDraftTest(s,s.state.testDrafts?.find(d=>d.testId==='direct-fixture-test')),mixedResume:!!auditDraftTest(s,s.state.testDrafts?.find(d=>d.testId==='mix-fixture-test')),focusIsBody:document.activeElement===document.body};})()");
  assert.deepEqual(afterRestore.subject,baseline.egeSubject,'restored subject has same identifier, topic/order and settings');
  assert.equal(afterRestore.activeTopic,baseline.topic,'restored subject retains selected topic');
  assert.deepEqual(afterRestore.card,baseline.card,'restored original card');
  assert.deepEqual(afterRestore.note,baseline.note,'restored original note');
  assert.deepEqual(afterRestore.drafts,baseline.drafts,'restored exact draft records, progress and identifiers');
  assert.deepEqual(afterRestore.oge,baseline.oge,'other exam still untouched after restore');
  assert(afterRestore.directResume && afterRestore.mixedResume,'original drafts are again resumable');
  assert(await run('document.activeElement==='+target),'restore returns focus to original subject action');
  assert(await exec("auditStore.commitToIndexedDb()"),'restored course persisted to fixture IndexedDB');
  const dbSubject=await exec("auditIdb.getWorkspace('personal').then(w=>w.subjects.find(s=>s.id===auditFixture.target))");
  assert.deepEqual(dbSubject,baseline.egeSubject,'same subject data verified in IndexedDB');
  return {viewport:375,keyboard:'Enter',lastSubjectGuard:lastDisabled?'disabled before activation':'prevented on Enter',hiddenDirectDraftAvailable:afterHide.directResume,hiddenMixedDraftAvailable:afterHide.mixedResume,restoredDrafts:2,restoredTopic:afterRestore.activeTopic,persisted:true};
}
})();
