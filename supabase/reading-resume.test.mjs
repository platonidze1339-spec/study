import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import child from 'node:child_process';
import http from 'node:http';
// Usage: node supabase/reading-resume.test.mjs [app-directory].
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
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'focus-dot-read-place-'));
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
 const waitFor=async(fn,label)=>{
   for(let i=0;i<140;i++){const value=await call(fn);if(value)return value;await sleep(50);}
   throw Error('Timed out: '+label);
 };
 await call(async()=>{
   const {store}=await import('./src/store/db.js');
   const {activeStudyAccountId}=await import('./src/store/supabase.js');
   const {id,title}=store.addTopic('russian',{title:'Чтение длинного учебного конспекта',module:'Подготовка',makeActive:true});
   const blocks=[{id:'sample-reading-title',type:'h1',html:title},...Array.from({length:42},(_,i)=>({
     id:'sample-reading-'+(i+1),type:i%7===0?'h2':'p',
     html:'Условный абзац '+(i+1)+' · '+(i%7===0?'Заголовок раздела':'Это длинная строка условного учебного текста, нужна только для проверки прокрутки. '.repeat(3))
   }))];
   store.saveTopicNoteBlocks(id,blocks,true);
   const owner=activeStudyAccountId();
   if(!owner)throw Error('Synthetic auth did not become ready.');
   const prefix='focus.read-place.v1.';
   const readingKey=prefix+JSON.stringify([owner,'personal','ege','russian',id]);
   const oldBookmark='focus.position.personal.'+id;
   sessionStorage.setItem('testTopic',id);
   sessionStorage.setItem('testReadKey',readingKey);
   sessionStorage.setItem('testManualKey',oldBookmark);
   // Valid-looking block IDs in incorrect namespaces cannot authorize resume.
   localStorage.setItem(prefix+JSON.stringify(['another-fixture-user','personal','ege','russian',id]),'sample-reading-4');
   localStorage.setItem(prefix+JSON.stringify([owner,'personal','oge','russian',id]),'sample-reading-5');
   localStorage.setItem(prefix+JSON.stringify([owner,'demo','ege','russian',id]),'sample-reading-6');
   localStorage.setItem(oldBookmark,'sample-reading-9');
   document.querySelector('.ios-tabbar [data-nav=home]').click();
 });
 const deviceState=()=>call(()=>{
   const value=localStorage.getItem(sessionStorage.getItem('testReadKey'));
   return {present:typeof value==='string',onlyBlockId:typeof value==='string'&&/^sample-reading-\d+$/.test(value),
     manualUnchanged:localStorage.getItem(sessionStorage.getItem('testManualKey'))==='sample-reading-9',
     ownValue:value};
 });
 const noteData=()=>call(async()=>JSON.stringify((await import('./src/store/db.js')).store.getTopicNote(sessionStorage.getItem('testTopic'))));
 const pageState=()=>call(()=>{
   const root=document.querySelector('#view-root'),body=root?.querySelector('#editor-canvas');
   return {y:Math.round(scrollY),mode:root?.querySelector('[data-mode][aria-pressed=true]')?.dataset.mode,
     editorFocus:Boolean(body?.contains(document.activeElement)),
     haveResume:Boolean(root?.querySelector('[data-tool=resume-read]')),
     haveManual:Boolean(root?.querySelector('[data-tool=resume]')),
     fits:document.documentElement.scrollWidth<=document.documentElement.clientWidth+1};
 });
 const open=async()=>{await click('#continue');await find('#editor-canvas')};
 const initial=await noteData();
 await open();
 let state=await pageState();
 expect(state.y<100&&state.mode==='write'&&!state.haveResume&&state.haveManual&&!state.editorFocus&&!(await deviceState()).present,
   'Default open used another exam/mode/account position or altered focus.');
 await click('[data-mode=read]');
 await ev("document.querySelector('[data-bid=sample-reading-27]').scrollIntoView({block:'center',behavior:'instant'})");
 await sleep(500);
 expect((await pageState()).y>1000&&!(await deviceState()).present,'Programmatic scroll created a reading place.');
 await send('Input.dispatchMouseEvent',{type:'mouseWheel',x:170,y:480,deltaX:0,deltaY:545});
 await waitFor(()=>Boolean(localStorage.getItem(sessionStorage.getItem('testReadKey'))),'trusted user scroll checkpoint');
 const saved=await deviceState();
 expect(saved.onlyBlockId&&saved.manualUnchanged,'Checkpoint leaked more than block ID or changed manual bookmark.');
 expect((await pageState()).y>1000,'Genuine scroll never reached a deep paragraph.');
 console.log('PASS trusted Read wheel writes exactly one scoped block ID; programmatic scroll and other namespaces do not.');
 await pageHome();await open();await find('[data-tool=resume-read]');
 state=await pageState();
 expect(state.y<100&&state.mode==='write'&&!state.editorFocus&&state.haveManual&&state.fits,
   'Opening with a saved position should not jump or focus automatically.');
 const title=await ev("document.getElementById('note-resume-device').textContent.trim()");
 expect(title.includes('на этом устройстве')||title.includes('На этом устройстве'),'Device-only explanation is missing.');
 async function confirmRestored(){
   await click('[data-tool=resume-read]');
   await waitFor(()=>{
     const item=document.querySelector('[data-bid="'+localStorage.getItem(sessionStorage.getItem('testReadKey'))+'"]');
     const bounds=item?.getBoundingClientRect();
     return scrollY>1000&&bounds?.top>=0&&bounds.bottom>bounds.top&&bounds.top<innerHeight-60;
   },'explicit resume to anchored paragraph');
   const p=await pageState(),current=await deviceState();
   expect(p.mode==='read'&&!p.editorFocus&&current.ownValue===saved.ownValue&&current.manualUnchanged,
     'Restore used wrong mode/focus or changed manual/automatic marker.');
   expect(await noteData()===initial,'Reading or resuming rewrote note content or block IDs.');
 }
 await confirmRestored();
 await pageHome();
 await waitFor(async()=>{
   const {store}=await import('./src/store/db.js');
   return !store.dirty&&!store.busy&&!store.saveDebounceTimer&&Boolean(navigator.serviceWorker.controller);
 },'clean persisted local data plus ready service worker');
 await send('Network.enable');
 await send('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
 await send('Page.reload',{ignoreCache:false});
 await find('.study-hero');
 expect(!(await ev('navigator.onLine')),'Reload was not offline.');
 const approved=await call(async()=>Boolean((await import('./src/store/supabase.js')).activeStudyAccountId()));
 expect(approved,'Cached verified synthetic account was not available offline.');
 await open();await find('[data-tool=resume-read]');
 expect((await pageState()).y<100&&!(await pageState()).editorFocus,'Offline reload auto-jumped or stole focus.');
 await confirmRestored();
 console.log('PASS true offline reload retains explicit reading resume and manual bookmark; stored note remains byte-identical.');
 await send('Network.emulateNetworkConditions',{offline:false,latency:0,downloadThroughput:-1,uploadThroughput:-1});
 await pageHome();
 const supplied=await call(()=>{
   const key=sessionStorage.getItem('testReadKey');const original=localStorage.getItem(key);
   localStorage.setItem(key,'deleted-fixture-block');return typeof original==='string';
 });
 expect(supplied,'Stale checkpoint fixture was not set.');
 await open();
 expect(!(await pageState()).haveResume&&(await pageState()).haveManual,'Deleted anchor offered resume or removed manual bookmark.');
 await call(async()=>{await (await import('./src/store/supabase.js')).signOutStudy();});
 await find('#study-login');
 expect(await call(async()=>!(await import('./src/store/supabase.js')).activeStudyAccountId()),'Signed out session still authorized a device reading cursor.');
 console.log('PASS deleted anchor ignored and signed-out scope disabled; no credentials, note text or account IDs in log.');
 expect(beforeTag===fs.readFileSync(path.join(root,'sw.js'),'utf8').match(/^const VERSION = '([^']+)'/m)?.[1],
   'Integration assets changed during test; rerun.');
 console.log('PASS v0047 device-only reading continuation at 375px in isolated Chrome.');
 }catch(e){console.error(e.message);process.exitCode=1}
 finally{
 server.close();server.closeAllConnections();
 if(send&&sock?.readyState===1){try{sock.send(JSON.stringify({id:++seq,method:'Browser.close'}));await sleep(500)}catch{}sock.close()}
 if(chromeProc&&chromeProc.exitCode===null){chromeProc.kill();await sleep(350)}
 const safePrefix=path.resolve(os.tmpdir())+path.sep+'focus-dot-read-place-';if(path.resolve(profile).startsWith(safePrefix)&&path.dirname(profile)===os.tmpdir()){try{fs.rmSync(profile,{recursive:true,force:true,maxRetries:4,retryDelay:200})}catch{console.warn('Disposable profile could not be removed.')}}
 }
})();
