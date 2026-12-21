// Isolated Windows Chrome backup UX regression. Run from the project root.
// node supabase/backup-review-ui.test.mjs
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {createServer}=require('node:http'), fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{spawn}=require('node:child_process'),{once}=require('node:events');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const dir=process.cwd();
const css=['tokens','layout','components','notebook','study'];
const html='<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'+css.map(n=>'<link rel="stylesheet" href="/styles/'+n+'.css">').join('')+'<body><main id="app"></main><div id="modal-root"></div><div id="toast-root" aria-hidden="true"></div><div id="toast-status" role="status"></div><script type="module">import {renderSettingsView} from "/src/views/settings.js";import {store} from "/src/store/db.js";import {idb} from "/src/store/idb.js";window.auditStore=store;window.auditIdb=idb;await store.init();await store.setAppMode("personal");store.setExam(true);store.workspace.profile.dailyGoalMinutes=37;store.workspace.oge.profile.dailyGoalMinutes=43;store.save(false,true);await store.commitToIndexedDb();const fixture=JSON.parse(await store.exportFullBackupJson());fixture.workspace.profile.dailyGoalMinutes=51;fixture.workspace.oge.profile.dailyGoalMinutes=59;window.fixtureBackup=JSON.stringify(fixture);renderSettingsView(document.querySelector("#app"));window.ready=true;</script></body></html>';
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
  let nativeConfirms=0;
  ws.addEventListener('message',({data})=>{
    const msg=JSON.parse(data);
    if(msg.method==='Page.javascriptDialogOpening'){
      nativeConfirms++;
      void call('Page.handleJavaScriptDialog',{accept:false});
    }
  });
  const until=async (expr,note)=>{
    for(let i=0;i<80;i++){const value=await run(expr);if(value) return value;await wait(35);}
    assert.fail(note);
  };
  const submitFile=(body,filename='fixture-personal.json')=>run(
    "(()=>{const i=document.querySelector('#inp-import-json'),d=new DataTransfer();d.items.add(new File(["+
    body+"],"+JSON.stringify(filename)+",{type:'application/json'}));i.files=d.files;i.dispatchEvent(new Event('change',{bubbles:true}));})()"
  );
  const preview=()=>until("document.querySelector('[data-backup-preview]')?.innerText",'backup preview missing');
  const cancel=async()=>{
    assert(await run("document.activeElement.matches('[data-backup-cancel]')"),'preview initially focuses Cancel, never the replacing action');
    await key('Escape',27);
    await until("!document.querySelector('[data-backup-preview]')",'Escape did not dismiss preview');
    assert(await run("document.activeElement.matches('#btn-choose-backup')"),'closing preview restores focus to file choice');
  };
  const evidence=await run("(()=>{const e=document.querySelector('#btn-export-json'),g=e.closest('details');window.auditBackupSection=g;return {group:g.querySelector('summary').textContent,collapsedInitially:!g.open,viewport:innerWidth,mode:auditStore.mode};})()");
  assert.equal(evidence.viewport,375,'mobile-width fixture');
  await run("auditBackupSection.querySelector('summary').focus()");
  await key('Enter',13);
  assert(await run('auditBackupSection.open'),'Enter opens data disclosure');
  await run("document.querySelector('#btn-export-json').focus()");
  await key('Tab',9);
  assert(await run("document.activeElement.matches('#btn-choose-backup')"),'Tab from Export reaches a real file-choice button, not Reset');
  await run("(()=>{const input=document.querySelector('#inp-import-json');window.invokedPicker=0;input.addEventListener('click',e=>{window.invokedPicker++;e.preventDefault();});input.showPicker=()=>window.invokedPicker++;window.beforeBackup=JSON.stringify(auditStore.workspace);})()");
  await key('Enter',13);
  assert(await run('window.invokedPicker===1'),'Enter invokes picker; the fixture avoids opening OS UI');
  await submitFile("'malformed'",'invalid-fixture.json');
  evidence.invalidPreview=await preview();
  assert(!await run("!!document.querySelector('[data-backup-apply]:not([disabled])')"),'invalid JSON cannot be applied');
  assert.equal(nativeConfirms,0,'malformed file does not prompt to replace data');
  assert(await run("JSON.stringify(auditStore.workspace)===beforeBackup"),'invalid file leaves data alone');
  await cancel();

  await submitFile("JSON.stringify({...JSON.parse(window.fixtureBackup),mode:'demo'})",'wrong-mode-fixture.json');
  evidence.wrongModePreview=await preview();
  assert(!await run("!!document.querySelector('[data-backup-apply]:not([disabled])')"),'a file for another mode cannot be applied');
  assert(await run("JSON.stringify(auditStore.workspace)===beforeBackup"),'incompatible file leaves data alone');
  await cancel();
 
  await submitFile('window.fixtureBackup');
  evidence.validPreview=await preview();
  assert(/ЕГЭ/.test(evidence.validPreview) && /ОГЭ/.test(evidence.validPreview),'compatible review explicitly identifies both exams');
  assert(/личн/i.test(evidence.validPreview) && /замени/i.test(evidence.validPreview) &&
    /синхрон|других.устройств/i.test(evidence.validPreview),'review says personal mode, replacement, and sync scope');
  assert(await run("!!document.querySelector('[data-backup-apply]:not([disabled])')"),'compatible file is restorable');
  assert(await run("JSON.stringify(auditStore.workspace)===beforeBackup"),'preview alone never changes data');
  await cancel();
  assert(await run("document.querySelector('#inp-import-json').files.length===0"),'cancelling leaves picker ready to select the same file');
  assert(await run("JSON.stringify(auditStore.workspace)===beforeBackup"),'cancel keeps current data');

  await submitFile('window.fixtureBackup');
  await preview();
  await run("document.querySelector('[data-backup-apply]').focus()");
  await key('Enter',13);
  await until("auditStore.workspace.profile.dailyGoalMinutes===51 && auditStore.workspace.oge.profile.dailyGoalMinutes===59",'apply did not restore both fixture exam workspaces');
  await until("!auditStore.busy && !document.querySelector('[data-backup-preview]')",'restore UI did not settle');
  const saved=await call('Runtime.evaluate',{expression:"auditIdb.getWorkspace('personal').then(w=>[w.profile.dailyGoalMinutes,w.oge.profile.dailyGoalMinutes])",awaitPromise:true,returnByValue:true});
  assert.deepEqual(saved.result.value,[51,59],'both new values persisted in private synthetic IndexedDB');
  const recovery=await call('Runtime.evaluate',{expression:"auditStore.listSnapshots().then(s=>s.find(x=>x.reason==='Перед импортом JSON')?.id)",awaitPromise:true,returnByValue:true});
  assert(recovery.result.value,'backup restore creates a rollback snapshot');
  const restored=await call('Runtime.evaluate',{expression:"auditStore.restoreSnapshot("+JSON.stringify(recovery.result.value)+").then(()=>[auditStore.workspace.profile.dailyGoalMinutes,auditStore.workspace.oge.profile.dailyGoalMinutes])",awaitPromise:true,returnByValue:true});
  assert.deepEqual(restored.result.value,[37,43],'restore point can roll back both fixture exams');
  assert.equal(nativeConfirms,0,'no native destructive prompt before or after validating file');
  evidence.restoreValues=saved.result.value;
  evidence.rollbackValues=restored.result.value;
  return evidence;
}
})();
