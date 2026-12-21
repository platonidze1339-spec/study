import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import child from 'node:child_process';
import http from 'node:http';
// Usage: node supabase/notes-local-edits.test.mjs [app-directory].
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
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'focus-dot-note-local-edit-functional-'));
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
 const pageHome=async()=>await ev("Boolean(document.querySelector('#editor-canvas')&&document.querySelector('#btn-back-home'))")?click('#btn-back-home'):click('.ios-tabbar [data-nav=home]');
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
     else if(i===51) blocks.push({id:'check-target',type:'check',checked:false,html:'Контрольный пункт'});
     else if(i===31) blocks.push({id:'paragraph-31',type:'p',html:words+'синтетический маяк внутри сложенного раздела'});
     else if(i===32) blocks.push({id:'marked-32',type:'p',html:'<span class="inline-marker-yellow">Отмеченный текст</span>'});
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


 const target='[data-toggle-check="check-target"]';
 const fold='#editor-canvas > [data-index="32"] [data-fold]';
 const para='[data-bid="paragraph-31"]';
 const marker='синтетический маяк внутри сложенного раздела';
 const validate=(fn,args)=>benchmarkAsync(fn,args);
 const frame=()=>call(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 const openNote=async()=>{await click('#continue');await find('#editor-canvas');await frame()};
 const focus=selector=>validate(s=>{
   const node=document.querySelector(s);
   node.scrollIntoView({block:'center',behavior:'instant'});node.focus({preventScroll:true});
 },selector);
 const activate=async key=>{
   const p={key:key==='Space'?' ':key,code:key,windowsVirtualKeyCode:key==='Space'?32:13};
   await send('Input.dispatchKeyEvent',{type:'keyDown',...(key==='Enter'?{text:'\r',unmodifiedText:'\r'}:{}),...p});
   await send('Input.dispatchKeyEvent',{type:'keyUp',...p});
   await frame();
 };
 const fixture=await validate(synth,600);
 await validate(({id})=>localStorage.setItem('focus.position.personal.'+id,'paragraph-31'),fixture);
 await pageHome();await openNote();
 const currentGeometry=()=>call(()=>{
   const root=document.querySelector('#view-root'), box=document.querySelector('#editor-canvas'), top=root.querySelector('.ios-topbar'),
       dock=document.querySelector('.ios-tabbar'), px=n=>Math.round(parseFloat(root.style.getPropertyValue(n)));
   return {count:box.children.length, width:box.clientWidth, v:Math.round(visualViewport?.height||innerHeight),
      vCss:px('--notes-height'), header:top?.offsetHeight||0, headerCss:px('--notes-header'),
      dock:dock?.offsetHeight||0, dockCss:px('--notes-dock')};
 });
 const geom=await currentGeometry();
 expect(geom.count===fixture.count && geom.width>100 && [geom.v===geom.vCss,geom.header===geom.headerCss,geom.dock===geom.dockCss].every(Boolean),
   'Wrong baseline viewport geometry in the actual page: '+JSON.stringify(geom));
 const captureFold=()=>validate(q=>{
   const canvas=document.querySelector('#editor-canvas'),b=document.querySelector(q);
   const p=Array.from(canvas.children).slice(33,62), rect=b.getBoundingClientRect();
   return {hidden:p.map(row=>row.hidden),count:canvas.children.length,expanded:b.getAttribute('aria-expanded'),icon:b.textContent,
     focus:document.activeElement===b,other:canvas.children[62]?.hidden,retained:canvas===window.savedCanvas&&canvas.children[2]===window.savedOutside,
     visible:rect.top>=0 && rect.bottom<innerHeight, height:document.documentElement.scrollHeight};
 },fold);
 for(const mode of ['write','read','review','brief']){
   if(mode!=='write')await click('[data-mode='+mode+']');
   await focus(fold);await frame();
   await call(()=>{
     window.savedCanvas=document.querySelector('#editor-canvas');window.savedOutside=window.savedCanvas.children[2];
   });
   const before=await captureFold();
   expect(before.expanded==='true' && before.visible && !before.other,'Incorrect initial fold/neighboring heading in '+mode);
   if(mode==='brief')expect(before.hidden.some(Boolean)&&before.hidden.some(x=>!x),'Brief must contain both eligible and excluded rows');
   await activate('Space');
   const closed=await captureFold();
   expect(closed.expanded==='false'&&closed.icon==='▸'&&closed.hidden.every(Boolean)&&closed.count===fixture.count&&closed.focus&&closed.retained&&closed.visible&&!closed.other,
     'Fold removed rows, focus or neighboring heading in '+mode+': '+JSON.stringify(closed));
   expect(closed.height<before.height,'Closing the section did not shrink the scrolling document in '+mode);
   await activate('Enter');
   const opened=await captureFold();
   expect(opened.expanded==='true'&&opened.icon==='▾'&&opened.focus&&opened.retained&&opened.visible&&!opened.other&&
     JSON.stringify(opened.hidden)===JSON.stringify(before.hidden),'Expand did not restore visibility/focus in '+mode+': '+JSON.stringify({before,closed,opened}));
 }
 await click('[data-mode=read]');
 await click(fold);
 expect(await validate(s=>document.querySelector(s).closest('section').hidden,para),'Bookmark/search target is not folded');
 await click('[data-tool="resume"]');await frame();
 expect(await validate(s=>{const p=document.querySelector(s),r=p.getBoundingClientRect();return !p.closest('section').hidden&&r.top<innerHeight&&r.bottom>0&&scrollY>0;},para),
   'Bookmark did not open and anchor the folded section');
 await click(fold);await click('[data-tool="search"]');
 await validate(needle=>{const input=document.querySelector('#note-query');input.value=needle;input.dispatchEvent(new Event('input',{bubbles:true}));},marker);
 await find('#note-matches .note-result mark');
 const searchHit=await call(()=>[...document.querySelectorAll('#note-matches .note-result')].find(x=>x.querySelector('mark'))?.textContent);
 expect(searchHit?.includes(marker),'Notes search omitted the folded paragraph');
 await click('#note-matches .note-result');await frame();
 expect(await validate(s=>{const p=document.querySelector(s),r=p.getBoundingClientRect();return p.closest('section').classList.contains('note-hit')&&r.top<innerHeight&&r.bottom>0;},para),
   'Notes search did not open and anchor its folded result');
 expect(await call(()=>{
   if(typeof window.find!=='function')return true;
   const hit=window.find('уникальный маркер дальнего абзаца',false,false,true);
   return hit&&getSelection()?.anchorNode?.parentElement?.closest('[data-bid]')?.dataset.bid==='paragraph-503';
 }),'Browser find-in-page lost a deep paragraph');
 await click('[data-mode=write]');
 await validate(s=>{
   const field=document.querySelector(s);
   field.focus();
   const r=document.createRange();r.selectNodeContents(field);r.collapse(false);
   getSelection().removeAllRanges();getSelection().addRange(r);
   window.unrelatedField=field;
 },para);
 await send('Input.insertText',{text:' Контрольный ввод (перед переключением)'});
 await validate(s=>document.querySelector(s).click(),target);
 expect(await validate(s=>document.activeElement===window.unrelatedField&&window.unrelatedField.contains(getSelection().anchorNode)&&document.querySelector(s).getAttribute('aria-pressed')==='true',target),
   'Checklist rebuilt the editor, dropped an active caret or lost accessible state');
 await send('Input.insertText',{text:' Снова ввод'});
 const updated=await call(async()=>{
   const {store}=await import('./src/store/db.js');
   return store.getTopicNote(sessionStorage.getItem('large-note-synthetic')).blocks.find(b=>b.id==='paragraph-31').html;
 });
 expect(updated.endsWith(' Снова ввод')&&updated.includes('Контрольный ввод'),'Trusted text did not reach the same paragraph after a checklist edit');
 await sleep(500);
 const beforeTime=await call(()=>document.querySelector('.reading-time').textContent);
 await focus(target);await activate('Enter');
 const checkState=()=>validate(s=>{
   const b=document.querySelector(s);
   return {checked:b.classList.contains('checked'),pressed:b.getAttribute('aria-pressed'),name:b.getAttribute('aria-label'),
     strike:b.closest('.checklist-row').classList.contains('is-checked'),icon:Boolean(b.querySelector('svg')),focus:document.activeElement===b};
 },target);
 const expectCheck=(s,checked,label)=>{
   expect(s.checked===checked&&s.pressed===String(checked)&&s.name==='Отметить пункт'&&s.strike===checked&&s.icon===checked,label+': '+JSON.stringify(s));
 };
 expectCheck(await checkState(),false,'Enter did not switch checkbox off');
 expect((await checkState()).focus,'Keyboard checkbox lost focus after Enter');
 await click('[data-tool=undo]');expectCheck(await checkState(),true,'Undo checkbox');
 await click('[data-tool=redo]');expectCheck(await checkState(),false,'Redo checkbox');
 await sleep(500);
 expect(await call(()=>document.querySelector('.reading-time').textContent)===beforeTime,'Checklist altered the reading time');
 await send('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
 expect(await call(()=>!navigator.onLine),'Chrome did not enter offline mode');
 await focus(target);await activate('Space');
 expectCheck(await checkState(),true,'Offline checkbox update');
 expect((await checkState()).focus,'Offline checkbox lost keyboard focus');
 const durable=await call(async()=>{
   const {store}=await import('./src/store/db.js');
   await store.commitToIndexedDb(2);
   return store.getTopicNote(sessionStorage.getItem('large-note-synthetic')).blocks.find(b=>b.id==='check-target').checked;
 });
 expect(durable===true,'Offline toggled state did not enter local store');
 await call(()=>{
   window.print=()=>{
     const copy=document.querySelector('#nb-print');
     const t=copy?.querySelector('[data-bid="check-target"]');
     window.printResult={count:copy?.children.length,check:t?.closest('.checklist-row').classList.contains('is-checked'),
       hidden:copy?.querySelector('[data-bid="paragraph-31"]')?.closest('section').hidden,
       isEditable:t?.isContentEditable,math:Boolean(copy?.querySelector('math')),table:Boolean(copy?.querySelector('table')),
       decoded:[...(copy?.querySelectorAll('img')||[])].every(img=>img.complete&&img.naturalWidth>0)};
   };
 });
 await click(fold);await click('[data-tool=print]');
 const printed=await waitFor(()=>window.printResult,'offline PDF clone');
 expect(printed.count===fixture.count&&printed.check&&printed.hidden&&!printed.isEditable&&printed.math&&printed.table&&printed.decoded,
   'Print clone lost visible structure, offline figures or checkbox state: '+JSON.stringify(printed));
 await send('Network.emulateNetworkConditions',{offline:false,latency:0,downloadThroughput:-1,uploadThroughput:-1});
 await send('Page.reload',{ignoreCache:true});await find('.study-hero');await openNote();
 expectCheck(await checkState(),true,'Checkbox state after reload from local storage');
 expect(JSON.stringify(await currentGeometry())===JSON.stringify(geom),'Local editing changed Notes geometry after reload');
 console.log('PASS 602-block Notes local folding in all four modes, retained keyboard and caret, bookmark and both searches, Undo/Redo, offline print and reload.');
 }catch(e){console.error(e.message);process.exitCode=1}
 finally{
 server.close();server.closeAllConnections();
 if(send&&sock?.readyState===1){try{sock.send(JSON.stringify({id:++seq,method:'Browser.close'}));await sleep(500)}catch{}sock.close()}
 if(chromeProc&&chromeProc.exitCode===null){chromeProc.kill();await sleep(350)}
 const safePrefix=path.resolve(os.tmpdir())+path.sep+'focus-dot-note-local-edit-functional-';if(path.resolve(profile).startsWith(safePrefix)&&path.dirname(profile)===os.tmpdir()){try{fs.rmSync(profile,{recursive:true,force:true,maxRetries:4,retryDelay:200})}catch{console.warn('Disposable profile could not be removed.')}}
 }
})();
