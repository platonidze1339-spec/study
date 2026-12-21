// Isolated real Chrome regression: Plan → Complete all previous topics.
// Run from the project root: node supabase/plan-previous-topics-ui.test.mjs
// Optional FOCUS_PREVIOUS_TOPICS_BASELINE=1 exercises the pinned local v0039 StudyStore.
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {createServer}=require('node:http'), fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{spawn}=require('node:child_process'),{once}=require('node:events');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const dir=process.cwd();
const baseline=process.env.FOCUS_PREVIOUS_TOPICS_BASELINE==='1';
const css=['tokens','layout','components','notebook','study'];
const html='<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'+css.map(n=>'<link rel="stylesheet" href="/styles/'+n+'.css">').join('')+'<body><main id="app"></main><div id="modal-root"></div><div id="toast-root" aria-hidden="true"></div><div id="toast-status" role="status"></div><script type="module">import {store} from "/src/store/db.js";import {idb} from "/src/store/idb.js";import {renderSubjectView} from "/src/views/subject.js";import {renderReviewView} from "/src/views/review.js";window.auditStore=store;window.auditIdb=idb;await store.init();await store.setAppMode("personal");const subject=store.getSubject("math")||store.getSubjects()[0];const topic=(id,title,fields)=>({id,title,module:"Тестовый раздел",...fields});subject.topics=[topic("plan-earlier-open","Предыдущая незавершённая",{completed:false,starred:true,difficulty:2,reviewRequested:true}),topic("plan-earlier-done","Предыдущая завершённая",{completed:true,completedAt:"2001-01-01T10:00:00.000Z",reviewStage:1,nextReviewAt:"2001-02-01T10:00:00.000Z"}),topic("plan-current","Текущая завершённая",{completed:true,completedAt:"2001-03-01T10:00:00.000Z",reviewStage:2,lastReviewedAt:"2001-03-21T10:00:00.000Z",nextReviewAt:"2001-04-15T10:00:00.000Z",difficulty:3,priority:3,starred:true}),topic("plan-following","Следующая",{completed:false,difficulty:1,priority:2})];subject.activeTopicId="plan-earlier-open";store.state.profile.lastSubjectId=subject.id;store.workspace.oge=store.createOgeWorkspace([subject]);store.workspace.oge.profile.dailyGoalMinutes=65;store.save(true);await store.commitToIndexedDb();window.auditSubjectId=subject.id;const nav={navigate(){},openSubject(){}};window.auditReviewRow=()=>{const review=document.createElement("div");renderReviewView(review,nav,{subjectId:subject.id});return [...review.querySelectorAll("button[data-topic]")].some(row=>row.textContent.includes("Текущая завершённая"));};const route={subjectId:subject.id,subTab:"plan",options:{}};const draw=()=>renderSubjectView(document.querySelector("#app"),nav,route);store.subscribe(draw);draw();window.ready=true;</script></body></html>';
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png'};
const srv=createServer((q,s)=>{
  s.setHeader('Content-Security-Policy',"connect-src 'self'; worker-src 'none'; frame-src 'none'");
  if(q.url==='/'){s.setHeader('Content-Type','text/html; charset=utf-8');s.end(html);return;}
  const route=new URL(q.url,'http://127.0.0.1').pathname;
  const file=path.resolve(dir,'.'+(baseline && route==='/src/store/db.js' ? '/update/v0039/files'+route : route));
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
  let approve=false;
  const confirmations=[];
  ws.addEventListener('message',({data})=>{
    const msg=JSON.parse(data);
    if(msg.method==='Page.javascriptDialogOpening'){
      confirmations.push({action:approve?'accept':'cancel',text:msg.params.message});
      void call('Page.handleJavaScriptDialog',{accept:approve});
    }
  });
  const waitFor=async(predicate,note)=>{
    for(let i=0;i<80;i++){const value=await run(predicate);if(value)return value;await wait(35);}
    assert.fail(note);
  };
  const exec=async expression=>{
    const {result,exceptionDetails}=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
    assert(!exceptionDetails,result.description||expression);
    return result.value;
  };
  const capture=()=>run("(()=>{const s=auditStore,x=s.getSubject(auditSubjectId),q=i=>document.querySelector('[data-complete=\"'+i+'\"]')?.getAttribute('aria-pressed');return {topics:x.topics,active:x.activeTopicId,planChecks:[0,1,2,3].map(q),review:s.getDueReviewTopics(auditSubjectId).map(r=>r.topic.id),oge:s.workspace.oge,currentReviewRow:auditReviewRow(),workspaceMode:s.mode,exam:s.examLabel,width:innerWidth};})()");
  const act=async()=>{
    await run("document.querySelector('[data-more=\"2\"]').focus()");
    await key('Enter',13);
    const title=await waitFor("document.querySelector('[data-before]')?.textContent.trim()", 'plan action missing');
    assert.equal(title,'Завершить все предыдущие темы','actual Plan action promises only previous topics');
    await run("document.querySelector('[data-before]').focus()");
    await key('Enter',13);
    return title;
  };
  // Exercise the real “Make current” action on an already completed topic.
  await run("document.querySelector('[data-more=\"2\"]').focus()");
  await key('Enter',13);
  assert.equal(await waitFor("document.querySelector('[data-select]')?.textContent.trim()", 'make-current action missing'),
    'Сделать текущей','completed topic can be intentionally selected as current');
  await run("document.querySelector('[data-select]').focus()");
  await key('Enter',13);
  await waitFor("auditStore.getSubject(auditSubjectId).activeTopicId==='plan-current'",'completed topic not selected');
  const before=await capture();
  assert.equal(before.width,375,'mobile-width fixture');
  assert.equal(before.exam,'ЕГЭ','current exam fixture');
  assert.equal(before.active,'plan-current','fixture starts with chosen completed current topic');
  assert(before.topics[2].completed && before.review.includes('plan-current') && before.currentReviewRow,'current topic was complete and shown in Review');
  const label=await act();
  await waitFor("!document.querySelector('[data-before]')",'cancel left modal open');
  assert.equal(confirmations.length,1,'ordinary operation shows a native confirmation');
  assert.deepEqual(await capture(),before,'cancelling never changes the plan');
  approve=true;
  await act();
  await waitFor("auditStore.getSubject(auditSubjectId).topics[0].completed",'previous unfinished topic not completed');
  const after=await capture();
  assert.equal(confirmations.length,2,'two native prompts for cancel/accept');
  assert.deepEqual(after.topics[1],before.topics[1],'already completed previous topic retains metadata');
  assert.deepEqual(after.topics[3],before.topics[3],'following topic unchanged');
  assert.deepEqual(after.oge,before.oge,'other exam unchanged');
  assert.equal(after.active,before.active,'current selection unchanged');
  assert(after.topics[0].completedAt && after.topics[0].nextReviewAt && after.topics[0].reviewStage===0,'newly completed previous topic is scheduled for review');
  assert.equal(after.topics[0].starred,before.topics[0].starred,'new completion retains previous topic preferences');
  const facts={mode:baseline?'baseline':'candidate',label,confirmations,
    before:{completed:before.topics[2].completed,currentDue:before.review.includes('plan-current'),status:before.planChecks[2],reviewRow:before.currentReviewRow},
    after:{completed:after.topics[2].completed,currentDue:after.review.includes('plan-current'),status:after.planChecks[2],reviewRow:after.currentReviewRow,
      completedAt:after.topics[2].completedAt,reviewStage:after.topics[2].reviewStage,lastReviewedAt:after.topics[2].lastReviewedAt,
      nextReviewAt:after.topics[2].nextReviewAt},completedTopicChosenViaPlan:true,confirmedPreviousTopicCompleted:true,nextTopicPreserved:true,otherExamPreserved:true};
  if(baseline) {
    assert(!after.topics[2].completed && !after.review.includes('plan-current') && !after.currentReviewRow && after.planChecks[2]==='false','baseline regression reproduced');
  } else {
    assert.deepEqual(after.topics[2],before.topics[2],'completed current topic and all its metadata must stay unchanged');
    assert(after.review.includes('plan-current') && after.currentReviewRow && after.planChecks[2]==='true','current due review and completed row survive');
    assert(await exec('auditStore.commitToIndexedDb()'),'fixture IndexedDB commit succeeds');
    const persisted=await exec("auditIdb.getWorkspace('personal').then(w=>w.subjects.find(s=>s.id===auditSubjectId).topics)");
    assert.deepEqual(persisted,after.topics,'IndexedDB round trip persisted exact plan topics');
    facts.persisted=true;
  }
  return facts;
}
})();
