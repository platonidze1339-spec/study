import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import child from 'node:child_process';
import http from 'node:http';
// Usage: node supabase/manual-note-start.test.mjs [app-directory].
// Actual PWA UI at 375px in isolated Chrome with a synthetic localhost account.
const root=path.resolve(process.argv[2]||'pages-build');
const chrome=process.env.CHROME_PATH||'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const mime={'.html':'text/html;charset=utf-8','.css':'text/css;charset=utf-8','.js':'text/javascript;charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/manifest+json'};
const server=http.createServer((req,res)=>{
 let name=new URL(req.url,'http://127.0.0.1').pathname;
 if(name==='/')name='/index.html';
 const file=path.resolve(root,'.'+name);
 if(!file.startsWith(root+path.sep)||!/^\/(?:index\.html$|manifest\.webmanifest$|sw\.js$|assets\/|styles\/|src\/|content\/)/.test(name)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return}
 res.setHeader('content-type',mime[path.extname(name)]??'application/octet-stream');
 res.setHeader('content-security-policy',"connect-src 'self';base-uri 'none'");
 res.end(fs.readFileSync(file));
});
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'focus-dot-note-start-'));
let chromeProc, sock; let commands=new Map();let seq=0,send;
function sleep(ms){return new Promise(r=>setTimeout(r,ms))}
(async()=>{
 try{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve)); const entry='http://127.0.0.1:'+server.address().port+'/index.html';
 chromeProc=child.spawn(chrome,['--headless=new','--remote-debugging-address=127.0.0.1','--remote-debugging-port=0','--no-default-browser-check','--no-first-run','--disable-sync','--disable-background-networking','--disable-component-update','--disable-extensions','--proxy-server=http://127.0.0.1:9','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:'ignore'});
 let portInfo;for(let i=0;i<100;i++){try{portInfo=fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split('\n');if(portInfo[1])break}catch{}await sleep(100)} if(!portInfo)throw Error('No isolated browser port');
 const [tab]=await (await fetch('http://127.0.0.1:'+portInfo[0]+'/json/list')).json();sock=new WebSocket(tab.webSocketDebuggerUrl);
 await new Promise((ok,bad)=>{sock.onopen=ok;sock.onerror=bad}); sock.onmessage=({data})=>{let m=JSON.parse(data),p=commands.get(m.id);if(!p)return;commands.delete(m.id);m.error?p[1](Error(m.error.message)):p[0](m.result)};
 send=(method,params={})=>new Promise((ok,bad)=>{
   const id=++seq, timeout=setTimeout(()=>{commands.delete(id);bad(Error('Browser command timed out: '+method))},12000);
   commands.set(id,[value=>{clearTimeout(timeout);ok(value)},error=>{clearTimeout(timeout);bad(error)}]);
   sock.send(JSON.stringify({id,method,params}));
 });
 const ev=async expression=>{let r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description??r.exceptionDetails.text);return r.result.value};
 const beforeTag=fs.readFileSync(path.join(root,'sw.js'),'utf8').match(/^const VERSION = '([^']+)'/m)?.[1];
 console.log('Served SW cache tag: '+beforeTag);
 await send('Page.enable');
 const mock=()=>{
   let revision=0;
   localStorage.setItem('focus.install.after',String(Date.now()+86400000));
   window.WebSocket=undefined;
   const real=window.fetch;
   window.fetch=async (url,options={})=>{
     const u=new URL(String(url),location.href);
     if(u.origin===location.origin)return real(url,options);
     if(u.pathname==='/auth/v1/token'&&u.searchParams.get('grant_type')==='password'){
       const {email,password}=JSON.parse(options.body);if(email!=='fixture@example.com'||password!=='synthetic-only')throw Error('Use fixture credentials');
       return Response.json({user:{id:'fixture',email},access_token:'local-fixture',expires_at:9999999999});
     }
     if(u.pathname.endsWith('/rpc/focus_claim_device'))return Response.json('ok');
     if(u.pathname.endsWith('/study_backups')){if(options.method==='POST')revision++;return Response.json(revision?[{revision}]:[])}
     if(u.pathname.endsWith('/rpc/study_patch'))return Response.json(++revision);
     if(u.pathname.includes('/auth/v1/logout'))return new Response(null,{status:204});
     throw new Error('External call blocked by local fixture');
   };
 };
 await send('Page.addScriptToEvaluateOnNewDocument',{source:'('+mock.toString()+')()'});
 await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
 async function width(w){await send('Emulation.setDeviceMetricsOverride',{width:w,height:812,deviceScaleFactor:1,mobile:false});}
 await width(375);const navigation=await send('Page.navigate',{url:entry});if(navigation.errorText)throw Error('Local navigation failed: '+navigation.errorText);
 async function find(selector){for(let i=0;i<100;i++){if(await ev('Boolean(document.querySelector('+JSON.stringify(selector)+'))'))return true;await sleep(50)}throw Error('Not found: '+selector+' / '+(await ev("document.body?.innerText.slice(0,180)")))}
 await find('#study-login input');
 await ev("(()=>{const f=document.querySelector('#study-login');f.elements.email.value='fixture@example.com';f.elements.password.value='synthetic-only';f.requestSubmit()})()");
 await find('#study-profile [data-next]');
 await ev("(()=>{const f=document.querySelector('#study-profile');const boxes=[...f.querySelectorAll('input[type=checkbox]')];for(const b of boxes)b.checked=false;boxes[0].click();f.querySelector('[data-next]').click();f.elements.studentName.value='Тест';f.elements.school.value='Школа';f.elements.grade.value='11';f.requestSubmit()})()");
 await find('.study-hero');
 const expect=(value,message)=>{if(!value)throw Error(message)};
 const call=async fn=>ev('('+fn.toString()+')()');
 const click=async selector=>{await find(selector);await ev('document.querySelector('+JSON.stringify(selector)+').click()')};
 const pageHome=()=>click('.ios-tabbar [data-nav=home]');
 const openTopic=async title=>{
   await click('#hero-plan');
   await find('[data-open]');
   const clicked=await ev('(()=>{const b=[...document.querySelectorAll("[data-open]")].find(x=>x.textContent.includes('+JSON.stringify(title)+'));b?.click();return Boolean(b)})()');
   expect(clicked,'Topic did not appear in active plan: '+title);
 };
 const makeTopic=async theme=>{
   const title='Условная тема · '+theme;
   const result=await ev("(async()=>{const {store}=await import('./src/store/db.js');const t=store.addTopic('russian',{title:"+JSON.stringify(title)+",module:'Подготовка',makeActive:true});return {id:t.id,title:t.title};})()");
   await pageHome();await openTopic(title);await find('#btn-init-note');
   return result;
 };
 const getStoreNote=id=>ev("(async()=>{const {store}=await import('./src/store/db.js');return store.getTopicNote("+JSON.stringify(id)+");})()");
 const getLocalNote=id=>ev("(async()=>{const {idb}=await import('./src/store/idb.js');return (await idb.getWorkspace('personal'))?.notesByTopic?.["+JSON.stringify(id)+"];})()");
 const awaitLocal=async(id,phrase)=>{
   for(let i=0;i<80;i++){const note=await getLocalNote(id);if(note?.blocks?.[1]?.html.includes(phrase))return note;await sleep(50);}
   throw Error('First typed paragraph did not persist to IndexedDB.');
 };
 const layout=()=>call(()=>{
   const root=document.querySelector('#subject-tab-mount .empty-state');
   const bounds=root.getBoundingClientRect();
   const buttons=[...root.querySelectorAll('button')].map(e=>{
     const b=e.getBoundingClientRect();
     return {id:e.id,text:e.textContent.trim(),height:Math.round(b.height),width:Math.round(b.width),
       fits:b.left>=bounds.left-1&&b.right<=bounds.right+1&&e.scrollWidth<=e.clientWidth+1};
   });
   return {buttons,documentFits:document.documentElement.scrollWidth<=document.documentElement.clientWidth+1};
 });
 const caret=()=>call(()=>{
   const paragraph=document.querySelector('#editor-canvas [data-btype="p"] .note-editable'),selection=getSelection();
   return {focused:paragraph===document.activeElement,editable:paragraph?.isContentEditable,
     atStart:selection?.anchorNode===paragraph&&selection.anchorOffset===0&&selection.isCollapsed};
 });
 const activateMain=async method=>{
   if(method==='pointer'){
     const p=await call(()=>{
       const e=document.querySelector('#btn-init-note');e.scrollIntoView({block:'center'});
       const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};
     });
     await send('Input.dispatchMouseEvent',{type:'mousePressed',x:p.x,y:p.y,button:'left',clickCount:1});
     await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:p.x,y:p.y,button:'left',clickCount:1});
   }else{
     await ev("document.querySelector('#btn-init-note').focus()");
     expect(await ev("document.activeElement.id==='btn-init-note'"),'Keyboard fixture could not focus direct write action.');
     await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,text:'\r',unmodifiedText:'\r'});
     await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
   }
 };
 const notes=[];
 for(const theme of ['light','dark']){
   const {id,title}=await makeTopic(theme);
   await ev("document.documentElement.dataset.theme='"+theme+"';new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))");
   const controls=await layout();
   expect(controls.buttons.length===3&&controls.documentFits&&controls.buttons.every(b=>b.height>=44&&b.width>=44&&b.fits),
     'Empty-note actions clip/overflow or too small: '+JSON.stringify(controls));
   expect(!(await getStoreNote(id)),'Merely visiting the empty note created a note.');
   await click('#empty-note-materials');await find('#active-modal-sheet [data-create]');
   const choices=await call(()=>[...document.querySelectorAll('#active-modal-sheet [data-create]')].map(e=>e.textContent.trim()));
   expect(JSON.stringify(choices)===JSON.stringify(['Встроенный ИИ','Промпт для ИИ','Импортировать ответ']),'Alternate methods unavailable.');
   await click('#active-modal-sheet [data-cancel]');
   await click('#empty-note-search');await find('#note-query');await click('#search-close');
   expect(!(await getStoreNote(id)),'Opening/canceling secondary controls changed note state.');
   const method=theme==='light'?'pointer':'keyboard';
   await activateMain(method);await find('#editor-canvas [data-btype="p"] .note-editable');
   const focused=await caret();
   expect(focused.focused&&focused.editable&&focused.atStart,'No caret in first paragraph after one '+method+' activation: '+JSON.stringify(focused));
   expect(!(await ev("Boolean(document.querySelector('#active-modal-sheet'))")),'Direct writing unexpectedly launched material menu.');
   let skeleton=await getStoreNote(id);
   expect(skeleton.blocks.length===2&&skeleton.blocks[0].type==='h1'&&skeleton.blocks[0].html===title&&
     skeleton.blocks[1].type==='p'&&skeleton.blocks[1].html==='','Default manual note structure changed.');
   const ids=skeleton.blocks.map(b=>b.id), phrase='Первая строка · '+theme;
   await send('Input.insertText',{text:phrase});
   const saved=await awaitLocal(id,phrase);
   expect(JSON.stringify(saved.blocks.map(b=>b.id))===JSON.stringify(ids),'Entering first text recreated blocks.');
   notes.push({id,title,phrase,ids});
   console.log(JSON.stringify({name:'one-action manual note',theme,method,viewport:375,controls,focused,persistedToIndexedDB:true}));
   await pageHome();await openTopic(title);await find('#editor-canvas');
   expect(!(await caret()).focused,'Ordinary revisit stole paragraph focus.');
   expect(await ev("document.querySelector('#editor-canvas').textContent.includes("+JSON.stringify(phrase)+")"),'Text did not survive returning to Notes.');
 }
 let localIdle=false;
 for(let i=0;i<100;i++){
   localIdle=await call(async()=>{
     const {store}=await import('./src/store/db.js');return !store.dirty&&!store.busy&&!store.saveDebounceTimer;
   });
   if(localIdle)break;await sleep(50);
 }
 expect(localIdle,'Synthetic workspace did not settle before reloading.');
 await send('Page.reload',{ignoreCache:true});await find('.study-hero');
 for(const {id,title,phrase,ids} of notes){
   await openTopic(title);await find('#editor-canvas [data-btype="p"] .note-editable');
   const stored=await getStoreNote(id);
   expect(stored.blocks[1].html.includes(phrase)&&JSON.stringify(stored.blocks.map(b=>b.id))===JSON.stringify(ids),
     'Actual reload did not preserve text or original block identities.');
   expect(!(await caret()).focused,'Ordinary reload stole paragraph focus.');
   await pageHome();
 }
 expect(beforeTag===fs.readFileSync(path.join(root,'sw.js'),'utf8').match(/^const VERSION = '([^']+)'/m)?.[1],
   'Integration assets changed during test; rerun.');
 console.log('PASS v0043: direct mouse/keyboard note creation, focus, real first typing and reload at 375px; secondary AI/import/search do not initialize notes.');
 }catch(e){console.error(e.message);process.exitCode=1}
 finally{
 server.close();server.closeAllConnections();
 if(send&&sock?.readyState===1){try{sock.send(JSON.stringify({id:++seq,method:'Browser.close'}));await sleep(500)}catch{}sock.close()}
 if(chromeProc&&chromeProc.exitCode===null){chromeProc.kill();await sleep(350)}
 const safePrefix=path.resolve(os.tmpdir())+path.sep+'focus-dot-note-start-';if(path.resolve(profile).startsWith(safePrefix)&&path.dirname(profile)===os.tmpdir()){try{fs.rmSync(profile,{recursive:true,force:true,maxRetries:4,retryDelay:200})}catch{console.warn('Disposable profile could not be removed.')}}
 }
})();
