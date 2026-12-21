// Isolated Chrome keyboard/reload regression for editing a graded flashcard.
// Run from the project root: node supabase/flashcard-edit-ui.test.mjs
// Optional FOCUS_FLASHCARD_EDIT_BASELINE=1 exercises the pinned local pre-v0042 UI + StudyStore.
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {createServer}=require('node:http'), fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{spawn}=require('node:child_process'),{once}=require('node:events');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const dir=process.cwd();
const baseline=process.env.FOCUS_FLASHCARD_EDIT_BASELINE==='1';
const css=['tokens','layout','components','notebook','study'];
const html='<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'+css.map(n=>'<link rel="stylesheet" href="/styles/'+n+'.css">').join('')+'<body><main id="app"></main><div id="modal-root"></div><div id="toast-root" aria-hidden="true"></div><div id="toast-status" role="status"></div><script type="module">import {store} from "/src/store/db.js";import {idb} from "/src/store/idb.js";import {renderSubjectView} from "/src/views/subject.js";import {gradeCard} from "/src/utils/practice.js";window.auditStore=store;window.auditIdb=idb;window.auditRunId=crypto.randomUUID();await store.init();await store.setAppMode("personal");const subject=store.getSubject("math")||store.getSubjects()[0];if(!sessionStorage.getItem("focus-card-edit-fixture")){const topic={id:"card-edit-fixture",title:"Формулы",module:"Первый раздел",completed:false};subject.topics=[topic];subject.activeTopicId=topic.id;store.addFlashcard(topic.id,"Производна синуса","Косинус");store.addFlashcard(topic.id,"Вторая карточка","Не изменять");const card=store.getFlashcards(topic.id)[0];gradeCard(card,3,new Date("2024-01-02T10:00:00.000Z"));card.favorite=true;store.workspace.oge=store.createOgeWorkspace([subject]);store.workspace.oge.profile.dailyGoalMinutes=67;store.save(true);await store.commitToIndexedDb();sessionStorage.setItem("focus-card-edit-fixture",topic.id);}window.auditTopicId=sessionStorage.getItem("focus-card-edit-fixture");window.auditSubjectId=subject.id;const nav={navigate(){},openSubject(){}};const route={subjectId:subject.id,subTab:"cards",options:{}};const draw=()=>renderSubjectView(document.querySelector("#app"),nav,route);store.subscribe(draw);draw();window.ready=true;</script></body></html>';
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png'};
const srv=createServer((q,s)=>{
  s.setHeader('Content-Security-Policy',"connect-src 'self'; worker-src 'none'; frame-src 'none'");
  if(q.url==='/'){s.setHeader('Content-Type','text/html; charset=utf-8');s.end(html);return;}
  const route=new URL(q.url,'http://127.0.0.1').pathname;
  const legacy=baseline && {'/src/views/subject.js':'/update/v0029/files','/src/store/db.js':'/update/v0040/files'}[route];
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
  const activate=async selector=>{
    await run("document.querySelector("+JSON.stringify(selector)+").focus()");
    await key('Enter',13);
  };
  if(baseline) {
  let confirmText;
  ws.addEventListener('message',({data})=>{
    const msg=JSON.parse(data);
    if(msg.method==='Page.javascriptDialogOpening') {
      confirmText=msg.params.message;
      void call('Page.handleJavaScriptDialog',{accept:true});
    }
  });
  const before=await run("({cards:auditStore.getFlashcards(auditTopicId),oge:auditStore.workspace.oge,viewport:innerWidth,controls:[...document.querySelectorAll('#subject-tab-mount button')].filter(e=>e.checkVisibility()).map(e=>e.textContent.trim().replace(/\\s+/g,' '))})");
  assert.equal(before.viewport,375);
  assert(before.cards[0].grade===3 && before.cards[0].reviews===1 && before.cards[0].favorite,'graded synthetic flashcard fixture');
  assert(!before.controls.some(text=>/Редактировать|Изменить/.test(text)),'no edit action is present in the actual topic Cards view');
  await activate('#flashcard-box');
  const flip=await run("({showedAnswer:document.querySelector('#flashcard-box').textContent.includes('Косинус'),focusIsBody:document.activeElement===document.body})");
  assert(flip.showedAnswer,'real keyboard flip displayed answer');
  await activate('#fc-del');
  await waitFor("auditStore.getFlashcards(auditTopicId).length===1",'synthetic card did not delete');
  assert.equal(confirmText,'Удалить карточку?');
  await activate('[data-create-for=btn-fc-ai-prompt]');
  const choices=await run("[...document.querySelectorAll('[data-create]')].map(e=>e.textContent.trim())");
  const manual=choices.indexOf('Вручную');
  assert(manual>=0,'manual authoring is nested behind Create cards');
  await activate('[data-create="'+manual+'"]');
  await waitFor("!!document.querySelector('#fc-front-in')",'manual form missing');
  const labels=await run("[...document.querySelectorAll('#fc-front-in,#fc-back-in')].map(el=>el.labels?.length||0)");
  await run("document.querySelector('#fc-front-in').focus()");
  await call('Input.insertText',{text:'Производная синуса'});
  await run("document.querySelector('#fc-back-in').focus()");
  await call('Input.insertText',{text:'Косинус'});
  await activate('#fc-save');
  await waitFor("auditStore.getFlashcards(auditTopicId).length===2",'replacement card did not save');
  assert(await exec('auditStore.commitToIndexedDb()'),'fixture persisted');
  const after=await exec("auditIdb.getWorkspace('personal').then(w=>({cards:w.flashcardsByTopic[auditTopicId],oge:w.oge}))");
  const replacement=after.cards.find(card=>card.front==='Производная синуса');
  assert(replacement && replacement.id!==before.cards[0].id,'workaround recreates card with a new identity');
  assert(!('grade' in replacement) && !('reviews' in replacement) && !('favorite' in replacement) && !('nextReviewAt' in replacement),'new card loses review history, favorite and next review');
  assert.deepEqual(after.cards[0],before.cards[1],'unrelated card unchanged; replacement was appended');
  assert.deepEqual(after.oge,before.oge,'other exam unchanged');
  return {viewport:before.viewport,controls:before.controls,flip,manualCreationMenu:choices,manualFormInputLabels:labels,
    original:{id:before.cards[0].id,grade:before.cards[0].grade,reviews:before.cards[0].reviews,favorite:before.cards[0].favorite,nextReviewAt:before.cards[0].nextReviewAt},
    replacement,positionChanged:after.cards[1].id===replacement.id,syntheticOnly:true};
  }
  const selectors={edit:'#fc-edit',front:'#fc-edit-front',back:'#fc-edit-back',save:'#fc-edit-save',cancel:'#fc-edit-cancel'};
  const quoted=keyName=>JSON.stringify(selectors[keyName]);
  const focusIs=keyName=>run("document.activeElement?.matches("+quoted(keyName)+")");
  const open=()=>run("!!document.querySelector("+quoted('front')+")");
  const current=()=>run("auditStore.getFlashcards(auditTopicId)");
  const loadWorkspace=()=>exec("auditIdb.getWorkspace('personal').then(w=>({cards:w.flashcardsByTopic[auditTopicId],oge:w.oge}))");
  const before=await loadWorkspace();
  assert.equal(await run('innerWidth'),375,'mobile-width fixture');
  assert(before.cards[0].grade===3 && before.cards[0].reviews===1 && before.cards[0].favorite,'graded synthetic flashcard fixture');
  await waitFor("document.querySelector("+quoted('edit')+")?.checkVisibility()",'existing card edit action is not available');
  const label=await run("document.querySelector("+quoted('edit')+").textContent.trim()");
  assert.match(label,/Изменить|Редактировать/,'action explicitly edits the currently shown card');
  const fieldValues=async()=>await run("["+quoted('front')+","+quoted('back')+"].map(sel=>document.querySelector(sel).value)");
  const input=async (keyName,value)=>{
    await run("(()=>{const el=document.querySelector("+quoted(keyName)+");el.focus();el.select();})()");
    if(value) await call('Input.insertText',{text:value});
    else await key('Backspace',8);
  };
  const showEdit=async()=>{
    await activate(selectors.edit);
    assert(await open(),'trusted Enter opens the existing-card editor');
    assert(await focusIs('front'),'front field gets initial focus');
  };
  const assertReturn=async()=>{
    await waitFor("!document.querySelector("+quoted('front')+")",'editor did not close');
    await waitFor("document.activeElement?.matches("+quoted('edit')+")",'editor did not return focus to new edit trigger after rendering');
  };
  await showEdit();
  assert.deepEqual(await fieldValues(),[before.cards[0].front,before.cards[0].back],'edit form pre-fills both sides');
  const dialogTitle=await run("(()=>{const dialog=document.querySelector('[data-card-edit]')?.closest('dialog');return dialog && (dialog.getAttribute('aria-label')||document.getElementById(dialog.getAttribute('aria-labelledby'))?.textContent.trim());})()");
  assert.match(dialogTitle,/Редактировать карточку/,'edit dialog has an accessible title');
  const names=await run("["+quoted('front')+","+quoted('back')+"].map(sel=>[...(document.querySelector(sel).labels||[])].map(label=>label.textContent.trim()).join(' '))");
  assert.match(names[0],/Лицевая|Вопрос|Термин/i,'front has an associated user-readable label');
  assert.match(names[1],/Оборот|Ответ|Определение/i,'back has an associated user-readable label');
  await input('front','   ');
  await activate(selectors.save);
  assert(await open() && await focusIs('front'),'blank after trim preserves dialog and focuses front');
  assert.deepEqual(await current(),before.cards,'invalid front does not partially change text or history');
  await input('front','Изменённый вопрос без сохранения');
  await input('back','');
  await activate(selectors.save);
  assert(await open() && await focusIs('back'),'blank back focuses back');
  assert.deepEqual(await current(),before.cards,'invalid back does not partially mutate');
  await key('Escape',27);
  await assertReturn();
  assert.deepEqual(await loadWorkspace(),before,'Escape never persists input or changes another course');

  const editAndCheck=async (front,back)=>{
    await showEdit();
    await input('front',front);
    await input('back',back);
    await activate(selectors.save);
    await assertReturn();
    const expected=[{...before.cards[0],front,back},before.cards[1]];
    assert.deepEqual(await current(),expected,'same identity, order, review fields, favorite and second card');
    const stage=await run('document.querySelector("#flashcard-box")?.textContent');
    assert(stage.includes(front.trim()) && /1 из 2/.test(stage),'edited original still appears first in its own deck');
    assert(await exec('auditStore.commitToIndexedDb()'),'fixture commit succeeds');
    assert.deepEqual(await loadWorkspace(),{cards:expected,oge:before.oge},'both course payloads persisted as expected');
    return expected;
  };
  const formattedFront='  Производная синуса ';
  await editAndCheck(formattedFront,'Косинус');
  const expected=await editAndCheck(formattedFront,'Косинус: правило дифференцирования\nВторая строка ответа');
  const old=await run('window.auditRunId');
  await call('Page.reload',{ignoreCache:true});
  await waitFor("window.ready && window.auditRunId!=="+JSON.stringify(old),'clean document reload failed');
  assert.deepEqual(await current(),expected,'clean reload retains final text with original study fields');
  assert.deepEqual(await loadWorkspace(),{cards:expected,oge:before.oge},'same persisted identity after reload');
  await showEdit();
  assert.deepEqual(await fieldValues(),[expected[0].front,expected[0].back],'reopened editor displays second saved correction');
  await activate(selectors.cancel);
  await assertReturn();

  // Simulate another same-card edit arriving in the live workspace while
  // the student still has an unsaved correction open. No clipboard or cloud.
  await showEdit();
  const localDraft='Мой несохранённый вариант';
  const newer='Более свежий текст той же карточки';
  await input('front',localDraft);
  await run("auditStore.getFlashcards(auditTopicId)[0].front="+JSON.stringify(newer));
  await activate(selectors.save);
  assert(await open(),'stale edit keeps form open instead of discarding draft');
  assert.equal((await fieldValues())[0],localDraft,'stale edit preserves the typed text');
  const conflict=await run("document.querySelector('#fc-edit-error')?.textContent.trim()");
  assert.match(conflict,/измени|переоткрой|открой|ещё раз/i,'stale edit explains how to recover');
  assert(await run("document.querySelector("+quoted('save')+").disabled"),'stale edit cannot overwrite newer text by resubmitting');
  assert.deepEqual(await current(),[{...expected[0],front:newer},expected[1]],'newer state and all metadata survive stale submission');
  await key('Escape',27);
  await assertReturn();
  return {viewport:375,label,dialogTitle,labels:names,invalidFields:[selectors.front,selectors.back],escapeUnchanged:true,
    focusedAfterSave:true,staleDraftPreserved:true,clipboardUsed:false,edits:2,cardCount:expected.length,originalCardId:expected[0].id,grade:expected[0].grade,
    reviews:expected[0].reviews,favorite:expected[0].favorite,nextReviewAt:expected[0].nextReviewAt,persistedAfterReload:true,otherExamPreserved:true};
}
})();
