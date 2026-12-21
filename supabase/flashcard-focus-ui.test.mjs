// Isolated Chrome keyboard focus regression for browsing and grading flashcards.
// Run from the project root: node supabase/flashcard-focus-ui.test.mjs
// Optional FOCUS_CARD_FOCUS_BASELINE=1 exercises the pinned local pre-v0045 views.
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {createServer}=require('node:http'), fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{spawn}=require('node:child_process'),{once}=require('node:events');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const dir=process.cwd();
const baseline=process.env.FOCUS_CARD_FOCUS_BASELINE==='1';
const css=['tokens','layout','components','notebook','study'];
const html='<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'+css.map(n=>'<link rel="stylesheet" href="/styles/'+n+'.css">').join('')+'<body><main id="app"></main><div id="modal-root"></div><div id="toast-root" aria-hidden="true"></div><div id="toast-status" role="status"></div><script type="module">import {store} from "/src/store/db.js";import {idb} from "/src/store/idb.js";import {renderSubjectView} from "/src/views/subject.js";import {gradeCard} from "/src/utils/practice.js";window.auditStore=store;window.auditIdb=idb;await store.init();await store.setAppMode("personal");const subject=store.getSubject("math")||store.getSubjects()[0];const topic={id:"card-edit-fixture",title:"Формулы",module:"Первый раздел",completed:false};subject.topics=[topic];subject.activeTopicId=topic.id;store.addFlashcard(topic.id,"Производна синуса","Косинус");store.addFlashcard(topic.id,"Вторая карточка","Ответ второй");store.addFlashcard(topic.id,"Третья карточка","Ответ третьей");const card=store.getFlashcards(topic.id)[0];gradeCard(card,3,new Date("2024-01-02T10:00:00.000Z"));card.favorite=true;store.workspace.oge=store.createOgeWorkspace([subject]);store.save(true);await store.commitToIndexedDb();window.auditTopicId=topic.id;window.auditSubjectId=subject.id;const nav={navigate(){},openSubject(){}};const route={subjectId:subject.id,subTab:"cards",options:{}};const draw=()=>renderSubjectView(document.querySelector("#app"),nav,route);store.subscribe(draw);draw();window.ready=true;</script></body></html>';
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png'};
const srv=createServer((q,s)=>{
  s.setHeader('Content-Security-Policy',"connect-src 'self'; worker-src 'none'; frame-src 'none'");
  if(q.url==='/'){s.setHeader('Content-Type','text/html; charset=utf-8');s.end(html);return;}
  const route=new URL(q.url,'http://127.0.0.1').pathname;
  const legacy=baseline && {'/src/views/subject.js':'/update/v0044/files','/src/views/review.js':'/update/v0041/files'}[route];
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
  assert(await run('window.ready'),'Cards/StudyStore fixture did not load');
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
  const before=await run("({cards:auditStore.getFlashcards(auditTopicId),oge:auditStore.workspace.oge,width:innerWidth})");
  assert.equal(before.width,375,'mobile-width fixture');
  const log=[];
  const snapshot=()=>run("(()=>{const e=document.activeElement,stage=document.querySelector('#flashcard-box')||document.querySelector('.flashcard-stage');return {tag:e?.tagName,id:e?.id||null,isStage:e?.matches?.('[data-card-stage]')||false,control:e?.getAttributeNames?.().find(k=>/^data-/.test(k))||null,card:stage?.textContent.trim().replace(/\\s+/g,' ')||null,reviewCount:auditStore.getFlashcards(auditTopicId).map(c=>c.reviews||0),recordEnd:document.querySelector('.session-end')?.textContent.trim().replace(/\\s+/g,' ')||null};})()");
  const activate=async (label,selector,keyName='Enter',keyCode=13)=>{
    await run("document.querySelector("+JSON.stringify(selector)+").focus()");
    const old=await snapshot();
    await key(keyName,keyCode);
    const next=await snapshot();
    log.push({action:label,before:{tag:old.tag,id:old.id,control:old.control},after:next});
    return next;
  };
  const deck0=await activate('deck flip','#flashcard-box');
  assert.match(deck0.card,/Косинус/);
  await key('Tab',9);
  const tabAfterDeckFlip=await snapshot();
  const deck1=await activate('deck next middle','#fc-next');
  const deck2=await activate('deck next boundary','#fc-next');
  const deckBack=await activate('deck prev middle','#fc-prev');
  const deckFirst=await activate('deck prev boundary','#fc-prev');
  assert.match(deck1.card,/2 из 3.*Вторая карточка/);
  assert.match(deck2.card,/3 из 3.*Третья карточка/);
  assert.match(deckBack.card,/2 из 3.*Вторая карточка/);
  assert.match(deckFirst.card,/1 из 3.*Производна синуса/);
  const editOpen=await activate('editor open','#fc-edit');
  assert.equal(editOpen.id,'fc-edit-front','v0042 editor moves real focus to entry');
  await key('Escape',27);
  const editEscape=await snapshot();
  log.push({action:'editor escape',after:editEscape});
  assert.equal(editEscape.id,'fc-edit','v0042 editor Escape restores real focus');

  // Target the project's touch handlers deterministically. This is a DOM
  // simulation, not physical touch or a browser-native gesture claim.
  await run("(()=>{document.activeElement?.blur();const stage=document.querySelector('#flashcard-box'),touch=(clientX)=>new Touch({identifier:1,target:stage,clientX,clientY:100});stage.ontouchstart({touches:[touch(200)]});stage.dispatchEvent(new TouchEvent('touchend',{changedTouches:[touch(105)],bubbles:true,cancelable:true}));})()");
  const swipe=await snapshot();
  log.push({action:'deck DOM-simulated swipe',after:swipe});
  assert.match(swipe.card,/2 из 3.*Вторая карточка/,'existing synthetic swipe still moves forward and does not grade');
  await activate('deck prev after swipe','#fc-prev');

  // Mouse is a separate trusted activation path. It still flips the card
  // without artificially switching an otherwise pointer-only user to focus.
  await run("document.activeElement?.blur();document.querySelector('#flashcard-box').scrollIntoView({block:'center'})");
  const clickStage=async()=>{
    const point=await run("(()=>{const b=document.querySelector('#flashcard-box').getBoundingClientRect();return {x:Math.floor(b.left+b.width/2),y:Math.floor(b.top+b.height/2)};})()");
    for(const type of ['mousePressed','mouseReleased']){
      await call('Input.dispatchMouseEvent',{type,...point,button:'left',clickCount:1});
    }
    return snapshot();
  };
  const mouseAnswer=await clickStage();
  assert.match(mouseAnswer.card,/Косинус/,'trusted mouse reveals answer');
  assert.equal(mouseAnswer.tag,'BODY','pointer action does not forcibly focus the replacement');
  assert.match((await clickStage()).card,/Производна синуса/,'trusted mouse can return to front');
  assert.equal(swipe.tag,'BODY','simulated swipe does not forcibly focus replacement');
  const start=await activate('training start','#practice-cards');
  assert.match(start.card,/Производна синуса/);
  const flipA=await activate('training flip via visible answer CTA','.session-answer[data-flip]');
  assert.match(flipA.card,/Косинус/);
  await key('Tab',9);
  const tabAfterTrainingFlip=await snapshot();
  const gradeA=await activate('training grade first','[data-grade="3"]');
  assert.match(gradeA.card,/Вторая карточка/);
  const undo=await activate('training undo','[data-undo-grade]');
  assert.match(undo.card,/Косинус/);
  assert.equal(undo.control,'data-flip','intentional undo restores focus to card');
  assert.equal(undo.reviewCount[0],before.cards[0].reviews,'undo restores first prior review count');
  await activate('training regrade first','[data-grade="3"]');
  const flipB=await activate('training flip via stage','.flashcard-stage[data-flip]');
  assert.match(flipB.card,/Ответ второй/);
  const skip=await activate('training skip second','[data-skip]');
  assert.match(skip.card,/Третья карточка/);
  await activate('training flip last','.session-answer[data-flip]');
  const finalGrade=await activate('training grade last','[data-grade="2"]');
  assert.match(finalGrade.recordEnd,/Оценено карточек · 2 из 3/);
  const exit=await activate('training done','.session-end [data-exit]');
  assert.match(exit.card,/1 из 3/,'exit goes back to same deck');
  assert(await exec('auditStore.commitToIndexedDb()'),'fixture persisted');
  const after=await exec("auditIdb.getWorkspace('personal').then(w=>({cards:w.flashcardsByTopic[auditTopicId],oge:w.oge}))");
  assert.deepEqual(after.cards.map(c=>c.id),before.cards.map(c=>c.id),'training leaves original card order');
  assert.equal(after.cards[0].reviews,before.cards[0].reviews+1,'first card graded once after undo');
  assert.deepEqual(after.cards[1],before.cards[1],'ungraded skipped second unchanged');
  assert.equal(after.cards[2].reviews,1,'last graded once');
  assert.deepEqual(after.oge,before.oge,'other exam unchanged');
  const keyboard=log.filter(row=>row.action!=='deck DOM-simulated swipe');
  const missing=keyboard.filter(row=>row.after.tag==='BODY').map(row=>row.action);
  const controls=Object.fromEntries(keyboard.map(row=>[row.action,row.after.id||row.after.control]));
  if(baseline) {
    assert.equal(keyboard.length,18);
    assert.equal(missing.length,15,'original loses focus on 15/18 trusted keyboard actions');
    assert.equal(tabAfterDeckFlip.control,'data-create-for','legacy Tab unexpectedly returns to Create');
    assert.equal(tabAfterTrainingFlip.control,'data-exit','legacy Tab unexpectedly returns to Close');
  } else {
    assert.deepEqual(missing,[],'no loss across original trusted keyboard actions');
    const exact={
      'deck flip':'flashcard-box','deck next middle':'fc-next','deck next boundary':'flashcard-box',
      'deck prev middle':'fc-prev','deck prev boundary':'flashcard-box','deck prev after swipe':'flashcard-box',
      'editor open':'fc-edit-front','editor escape':'fc-edit','training start':'data-flip',
      'training flip via visible answer CTA':'data-flip','training grade first':'data-flip','training undo':'data-flip',
      'training regrade first':'data-flip','training flip via stage':'data-flip','training skip second':'data-flip',
      'training flip last':'data-flip','training grade last':'data-exit','training done':'practice-cards'
    };
    assert.deepEqual(controls,exact,'redraws restore the relevant live control, without overriding editor focus');
    for (const row of keyboard.filter(r=>r.action.startsWith('training') && exact[r.action]==='data-flip')){
      assert(row.after.isStage,'training focuses the native card stage, not an unrelated reveal button');
    }
    assert.equal(tabAfterDeckFlip.id,'fc-next','next Tab advances toward deck navigation');
    assert.equal(tabAfterTrainingFlip.control,'data-grade','next Tab reaches a grade control');
  }
  return {viewport:375,syntheticOnly:true,mode:baseline?'baseline':'candidate',
    keyboardActions:keyboard.length,keyboardBodyLosses:missing.length,actionsWithLostFocus:missing,
    deliberateFocusMoves:keyboard.filter(row=>row.after.tag!=='BODY').length,focusByAction:controls,
    tabAfterDeckFlip:{id:tabAfterDeckFlip.id,control:tabAfterDeckFlip.control},
    tabAfterTrainingFlip:{id:tabAfterTrainingFlip.id,control:tabAfterTrainingFlip.control},
    pointerDidNotStealFocus:true,simulatedSwipeMoved:true,
    grades:after.cards.map((c)=>({reviews:c.reviews||0,grade:c.grade??null})),cardOrderPreserved:true,otherExamPreserved:true};
}
})();
