import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import child from 'node:child_process';
import http from 'node:http';
// Usage: node supabase/large-note-open.test.mjs [app-directory].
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
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'focus-dot-note-geometry-'));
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
 await send('Page.enable');await send('Network.enable');await send('Network.setBypassServiceWorker',{bypass:true});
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

 const benchmarkAsync=async(fn,arg)=>ev('('+fn.toString()+')('+JSON.stringify(arg)+')');
 const synth=async n=>{
   const {store}=await import('./src/store/db.js');
   const {idb}=await import('./src/store/idb.js');
   let tid=sessionStorage.getItem('large-note-synthetic');
   if(!tid){tid=store.addTopic('russian',{title:'Большой синтетический учебный конспект',module:'Подготовка',makeActive:true}).id;
     sessionStorage.setItem('large-note-synthetic',tid);}
   const img=Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a0uUAAAAASUVORK5CYII='),c=>c.charCodeAt(0));
   await idb.saveMedia('large-note-profile-media',new Blob([img],{type:'image/png'}));
   const words='Условный абзац: повторяем определения и типовые задания. Для подготовки важно сопоставить доказательства, проверить результат и отметить следующий шаг. ';
   const blocks=[{id:'large-title',type:'h1',html:'Учебный материал'}, {id:'image-start',type:'image',mediaId:'large-note-profile-media',caption:'Небольшой рисунок'}];
   const formula='\\frac{a+b}{c}+\\sqrt{x^{2}+1}';
   for(let i=0;i<n;i++){
     if(i%30===0) blocks.push({id:'heading-'+i,type:'h2',html:'Раздел '+i});
     else if(i%13===0) blocks.push({id:'formula-'+i,type:'formula',latex:formula});
     else if(i%42===0) blocks.push({id:'table-'+i,type:'table',hasHeader:true,rows:Array.from({length:6},(_,r)=>
       Array.from({length:4},(_,c)=>({html:'Тема &amp; смысл '+r+' '+c,tint:''})))});
     else if(i%68===0) blocks.push({id:'image-'+i,type:'image',mediaId:'large-note-profile-media',caption:'Условный рисунок '+i});
     else blocks.push({id:'paragraph-'+i,type:'p',html:words+'<strong>Важное понятие</strong> '+words+(i%11===0?' &amp; [[Вымышленная тема]]':'')+(i===503?' уникальный маркер дальнего абзаца':'')});
   }
   store.saveTopicNoteBlocks(tid,blocks,true);
   await store.commitToIndexedDb(2);
   return {id:tid,count:blocks.length,chars:JSON.stringify(blocks).length,formulas:blocks.filter(b=>b.type==='formula').length,tables:blocks.filter(b=>b.type==='table').length,images:blocks.filter(b=>b.type==='image').length};
 };

 const noteState=()=>call(()=>{
   const root=document.querySelector('#view-root'),canvas=root.querySelector('#editor-canvas'),bar=root.querySelector('.ios-topbar'),
     dock=document.querySelector('.ios-tabbar'),tools=root.querySelector('.editor-toolbar');
   const px=name=>Math.round(parseFloat(root.style.getPropertyValue(name)));
   return {blocks:canvas?.children.length,containsFirst:Boolean(canvas?.querySelector('[data-bid="paragraph-1"]')),
     hb:px('--notes-header'),db:px('--notes-dock'),vb:px('--notes-height'),top:bar.offsetHeight,dock:dock.offsetHeight,
     kbd:root.classList.contains('notes-keyboard'),cv:Math.round(canvas?.clientWidth),tools:Boolean(tools&&!tools.hidden),
     view:visualViewport?.height || innerHeight,hasKeyboardFocus:canvas?.contains(document.activeElement),
     y:Math.round(scrollY),mode:root.querySelector('[data-mode][aria-pressed=true]')?.dataset.mode};
 });
 const frame=()=>call(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))));
 const expectLayout=(state,count)=>{
   expect(state.blocks===count && state.containsFirst,'Note did not retain every row and first paragraph');
   expect(state.hb===state.top && state.db===state.dock && state.vb===Math.round(state.view),'Measured header/dock/viewport disagree with final geometry: '+JSON.stringify(state));
   expect(state.cv>100 && state.y<10 && state.tools && !state.kbd && !state.hasKeyboardFocus && state.mode==='write',
     'Notes opened with incorrect toolbar, scroll, or focus: '+JSON.stringify(state));
 };
 const openNote=async()=>{await click('#continue');await find('#editor-canvas');await frame()};
 const fixture=await benchmarkAsync(synth,600);
 await pageHome();
 const openSnapshots=[];
 for(const w of [375,1280]) {
   await width(w);
   await pageHome();
   await openNote();
   const state=await noteState();expectLayout(state,fixture.count);
   openSnapshots.push(state);
   await pageHome();
 }
 console.log('READY_STATES '+JSON.stringify(openSnapshots));
 await width(375);await openNote();
 await send('Emulation.setDeviceMetricsOverride',{width:390,height:719,deviceScaleFactor:1,mobile:false});
 await frame();
 expectLayout(await noteState(),fixture.count);
 await send('Emulation.setDeviceMetricsOverride',{width:375,height:812,deviceScaleFactor:1,mobile:false});
 await frame();
 const baseText=await ev('document.querySelector(\'[data-bid="paragraph-1"]\').textContent');
 await call(()=>{
   const block=document.querySelector('[data-bid="paragraph-1"]');
   block.focus();
   const range=document.createRange();range.selectNodeContents(block);range.collapse(false);
   const sel=getSelection();sel.removeAllRanges();sel.addRange(range);
 });
 await send('Input.insertText',{text:' Контрольный ввод'});
 const edited=await call(async()=>{
   const {store}=await import('./src/store/db.js');
   await store.commitToIndexedDb(2);
   return store.getTopicNote(sessionStorage.getItem('large-note-synthetic')).blocks.find(b=>b.id==='paragraph-1').html;
 });
 expect(baseText.length>20 && edited.endsWith(' Контрольный ввод'),'Trusted text input did not update the source paragraph');
 expect(await ev('document.activeElement.dataset.bid')==='paragraph-1','Typing moved the caret to a different block');
 await click('[data-mode=read]');
 const readPosition=await call(()=>{
  document.querySelector('[data-bid="paragraph-503"]').scrollIntoView({block:'center',behavior:'instant'});
  return scrollY;
 });
 expect(readPosition>1000,'Scrolling to a deep note block did not work.');
 const nativeSearch=await call(()=>{
   if(typeof window.find!=='function')return true;
   const hit=window.find('уникальный маркер дальнего абзаца',false,false,true);
   const node=getSelection()?.anchorNode;
   return hit && node?.parentElement?.closest('[data-bid]')?.dataset.bid==='paragraph-503';
 });
 expect(nativeSearch,'Browser find could not reach a deep paragraph.');
 await send('Input.dispatchMouseEvent',{type:'mouseWheel',x:170,y:480,deltaX:0,deltaY:450});
 await waitFor(()=>Object.keys(localStorage).some(k=>k.startsWith('focus.read-place.v1.') &&
   k.includes(sessionStorage.getItem('large-note-synthetic')) && !!localStorage.getItem(k)),'real scroll saves a reading place');
 await call(()=>{
  const id=sessionStorage.getItem('large-note-synthetic');
  localStorage.setItem('focus.position.personal.'+id,'paragraph-503');
 });
 await pageHome();await openNote();
 expect(await ev('Boolean(document.querySelector(\'[data-tool="resume"]\'))'),'Manual bookmark went missing');
 await click('[data-tool=resume]');await frame();
 const anchored=await call(()=>{
   const p=document.querySelector('[data-bid="paragraph-503"]');
   return p.getBoundingClientRect().top<innerHeight && p.getBoundingClientRect().bottom>0 && scrollY>1000;
 });
 expect(anchored,'Explicit manual bookmark failed to reveal a deep paragraph');
 await pageHome();await openNote();
 const savedPlace=await ev('document.querySelector(\'[data-tool="resume-read"]\') !== null');
 expect(savedPlace,'Automatic reading continuation should remain available on next open');
 await click('[data-tool=resume-read]');await frame();
 expect(await ev('scrollY > 1000'),'Explicit automatic reading continuation did not return to a deep block');
 console.log('PASS large-note viewport geometry, live resize, trusted input/caret, native find, deep scrolling, and manual/automatic resumption.');
 }catch(e){console.error(e.message);process.exitCode=1}
 finally{
 server.close();server.closeAllConnections();
 if(send&&sock?.readyState===1){try{sock.send(JSON.stringify({id:++seq,method:'Browser.close'}));await sleep(500)}catch{}sock.close()}
 if(chromeProc&&chromeProc.exitCode===null){chromeProc.kill();await sleep(350)}
 const safePrefix=path.resolve(os.tmpdir())+path.sep+'focus-dot-note-geometry-';if(path.resolve(profile).startsWith(safePrefix)&&path.dirname(profile)===os.tmpdir()){try{fs.rmSync(profile,{recursive:true,force:true,maxRetries:4,retryDelay:200})}catch{console.warn('Disposable profile could not be removed.')}}
 }
})();
