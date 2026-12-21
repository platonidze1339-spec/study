// Isolated Chrome keyboard/mouse checks. Run from the project root:
// node supabase/dialog-accessibility.test.mjs
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createServer} from 'node:http';
import {mkdtempSync, readFileSync} from 'node:fs';
import {once} from 'node:events';
import {tmpdir} from 'node:os';
import {extname, resolve, sep} from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';

const root = process.cwd();
const css = ['tokens','layout','components','notebook','study'];
const fixture = '<!doctype html><html lang="ru"><meta charset="utf-8">' +
  '<meta name="viewport" content="width=device-width, initial-scale=1">' +
  css.map(name => '<link rel="stylesheet" href="/styles/'+name+'.css">').join('') +
  '<body><main id="app"></main><div id="modal-root"></div><div id="toast-root"></div>' +
  '<script type="module">' +
  "import {renderHomeView} from '/src/views/home.js';" +
  "import {openModal} from '/src/utils/helpers.js';" +
  "window.openTestModal = openModal; renderHomeView(document.querySelector('#app'), {}); window.ready = true;" +
  '</script></body></html>';
const mime = {'.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png'};
const server = createServer((req,res) => {
  res.setHeader('Content-Security-Policy',"connect-src 'self'; worker-src 'none'; frame-src 'none'");
  if (req.url === '/') {
    res.setHeader('Content-Type','text/html; charset=utf-8');
    res.end(fixture);
    return;
  }
  const route = new URL(req.url,'http://127.0.0.1').pathname;
  const file = resolve(root,'.'+route);
  if (!file.startsWith(root+sep) || !/^\/(?:src|styles|assets|content)\//.test(route)) {
    res.writeHead(404).end();
    return;
  }
  try {
    const data = readFileSync(file);
    res.setHeader('Content-Type',mime[extname(file)] || 'application/octet-stream');
    res.end(data);
  } catch { res.writeHead(404).end(); }
});

server.listen(0,'127.0.0.1');
await once(server,'listening');
const origin = 'http://127.0.0.1:' + server.address().port;
const temp = mkdtempSync(resolve(tmpdir(),'focus-dialog-test-'));
const chrome = spawn(process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',[
  '--headless','--disable-gpu','--disable-background-networking','--no-first-run','--no-default-browser-check',
  '--remote-debugging-port=0','--user-data-dir='+temp,origin
],{windowsHide:true,stdio:'ignore'});

let ws, chromeError, timer;
chrome.on('error',error => { chromeError=error; });
const timeout = new Promise((_,reject) => {
  timer=setTimeout(()=>reject(new Error('Dialog accessibility test timed out')),30000);
});
try {
  await Promise.race([timeout, verify()]);
  console.log('PASS: shared dialogs, native keyboard and mouse, focus return, and 375/1280px layout');
} finally {
  clearTimeout(timer);
  ws?.close();
  chrome.kill();
  server.close();
  server.closeAllConnections();
}

async function verify() {
  let target;
  for (let i=0;i<100 && !target;i++) {
    if (chromeError) throw chromeError;
    try {
      const [port] = readFileSync(resolve(temp,'DevToolsActivePort'),'utf8').trim().split(/\r?\n/);
      const response = await fetch('http://127.0.0.1:'+port+'/json/list');
      target = (await response.json()).find(t=>t.type==='page' && t.url.startsWith(origin));
    } catch { /* Chrome may still be starting. */ }
    if (!target) await delay(50);
  }
  assert(target,'local Chrome tab missing');
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await once(ws,'open');
  let id=0;
  const callbacks=new Map();
  ws.addEventListener('message',({data})=>{
    const msg=JSON.parse(data);
    callbacks.get(msg.id)?.(msg);
    callbacks.delete(msg.id);
  });
  const call=(method,params={})=>new Promise((yes,no)=>{
    const callId=++id;
    callbacks.set(callId,msg=>msg.error ? no(new Error(msg.error.message)) : yes(msg.result));
    ws.send(JSON.stringify({id:callId,method,params}));
  });
  const run=async expression=>{
    const {result,exceptionDetails}=await call('Runtime.evaluate',{expression,returnByValue:true});
    assert(!exceptionDetails, result.description || expression);
    return result.value;
  };
  const key=async (name,code,modifiers=0)=>{
    for (const type of ['keyDown','keyUp']) {
      const text = type==='keyDown' && name==='Enter' ? '\r' : undefined;
      await call('Input.dispatchKeyEvent',{type,key:name,code:name,windowsVirtualKeyCode:code,nativeVirtualKeyCode:code,modifiers,text,unmodifiedText:text});
    }
  };
  const mouse=async (x,y)=>{
    for (const type of ['mousePressed','mouseReleased']) {
      await call('Input.dispatchMouseEvent',{type,x,y,button:'left',clickCount:1});
    }
  };
  const matches=sel=>'document.activeElement.matches('+JSON.stringify(sel)+')';
  const open=()=>run("!!document.querySelector('#active-modal-sheet')");
  for (let i=0;i<100 && !await run('window.ready');i++) await delay(40);
  assert(await run('window.ready'),'home fixture did not load');

  await call('Emulation.setDeviceMetricsOverride',{width:375,height:800,deviceScaleFactor:1,mobile:false});
  await run("document.querySelector('#day-plan').focus()");
  await key('Enter',13);
  assert(await open(),'Enter opens the day plan');
  assert(await run(matches('#active-modal-sheet, #active-modal-sheet *')),'opening moves focus into the sheet');
  assert(await run("(() => {const d=document.querySelector('dialog[open]');return !!d && document.getElementById(d.getAttribute('aria-labelledby')).textContent.trim()==='План на сегодня';})()"),'real dialog is labelled by visible title');
  assert(await run("document.querySelector('#hero-tests, #continue').focus(); "+matches('#active-modal-sheet, #active-modal-sheet *')),'background is inert');
  assert(await run("document.querySelector('#active-modal-sheet').getBoundingClientRect().width <= 375"),'sheet fits 375px');
  await key('Tab',9);
  assert(await run(matches('[data-cancel]')),'Tab reaches first control');
  await key('Tab',9,8);
  assert(await run(matches('.session-plan button:last-child')),'Shift+Tab wraps from first to last');
  await key('Tab',9);
  assert(await run(matches('[data-cancel]')),'Tab wraps last to first');
  await key('Escape',27);
  assert(!await open() && await run(matches('#day-plan')),'Escape closes and returns focus');

  await run("document.querySelector('#find-notes').focus()");
  await key('Enter',13);
  assert(await run(matches('#note-query')),'existing search input focus is respected');
  await key('Escape',27);
  assert(!await open() && await run(matches('#find-notes')),'Escape returns to search trigger');

  await call('Emulation.setDeviceMetricsOverride',{width:1280,height:800,deviceScaleFactor:1,mobile:false});
  await run("document.querySelector('#day-plan').focus()");
  await key('Enter',13);
  await delay(300);
  assert(await run("document.querySelector('#active-modal-sheet').getBoundingClientRect().width <= 561"),'desktop width still constrained');
  await mouse(4,4);
  assert(!await open() && await run(matches('#day-plan')),'clicking the backdrop closes and returns focus');

  await run("openTestModal((sheet,close)=>{window.oldClose=close;sheet.setAttribute('role','dialog');sheet.setAttribute('aria-label','Выбор');sheet.innerHTML='<button autofocus>Другой</button>';sheet.onkeydown=e=>{if(e.key==='Escape'){window.cancelCount=(window.cancelCount||0)+1;close();}};});");
  assert(await run("document.querySelector('dialog[open]').getAttribute('aria-label')==='Выбор' && !document.querySelector('#active-modal-sheet').hasAttribute('role')"),'caller label preserved without nested dialog');
  assert(await run(matches('[autofocus]')),'initial autofocus honoured');
  await key('Escape',27);
  assert(!await open() && await run('window.cancelCount===1'),'caller Escape handles once');


  await run("openTestModal((sheet)=>{sheet.innerHTML='<h3>Параметры</h3><select aria-label=\"Режим\"><option>Первый</option><option>Второй</option></select><button data-destroy>Удалить</button>';sheet.querySelector('[data-destroy]').onclick=()=>{if(confirm('Удалить пример?'))window.destroyed=true;};sheet.querySelector('select').focus();});");
  await key('ArrowDown',40);
  assert(await run("document.querySelector('#active-modal-sheet select').selectedIndex===1"),'native select still uses arrow keys');
  await call('Page.enable');
  const confirmEvent = new Promise(done => {
    const listener = ({data}) => {
      const msg = JSON.parse(data);
      if (msg.method !== 'Page.javascriptDialogOpening') return;
      ws.removeEventListener('message',listener);
      done(msg.params);
    };
    ws.addEventListener('message',listener);
  });
  await run("setTimeout(()=>document.querySelector('[data-destroy]').click(),0); undefined");
  const prompt = await confirmEvent;
  assert.equal(prompt.type,'confirm','native confirmation still appears above dialog');
  await call('Page.handleJavaScriptDialog',{accept:false});
  assert(await open() && !await run('window.destroyed'),'cancelling native confirmation leaves modal and data intact');
  await key('Escape',27);
  assert(!await open(),'modal can close after confirmation cancellation');

  await run("openTestModal((sheet,close)=>{window.oldClose=close;sheet.innerHTML='<h3>Старое окно</h3>'});openTestModal((sheet)=>{sheet.innerHTML='<h3>Новое окно</h3>'});oldClose()");
  assert(await run("document.querySelector('dialog[open] h3').textContent==='Новое окно'"),'old close cannot remove replacement');
  await key('Escape',27);
  assert(!await open() && await run(matches('#day-plan')),'replaced dialog returns to original connected trigger');

  await run("openTestModal((sheet,close)=>{window.oldClose=close;});document.querySelector('#day-plan').remove();document.getElementById('modal-root').replaceChildren();oldClose();document.querySelector('#find-notes').focus();");
  assert(!await open() && await run(matches('#find-notes')),'route removal releases modality and stale close is harmless');
}
