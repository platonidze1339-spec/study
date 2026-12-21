import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import child from 'node:child_process';
import http from 'node:http';
// Usage: node supabase/blitz-passage.test.mjs [app-directory] [--baseline-missing].
// The app runs on loopback with an isolated Chrome profile and synthetic account only.
const args=process.argv.slice(2);
const root=path.resolve(args.find(value=>!value.startsWith('--'))||'pages-build');
const expected=!args.includes('--baseline-missing');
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
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'focus-dot-blitz-'));
let chromeProc, sock; let commands=new Map();let seq=0,send;
function sleep(ms){return new Promise(r=>setTimeout(r,ms))}
(async()=>{
 try{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve)); const entry='http://127.0.0.1:'+server.address().port+'/index.html';
 chromeProc=child.spawn(chrome,['--headless=new','--remote-debugging-address=127.0.0.1','--remote-debugging-port=0','--no-default-browser-check','--no-first-run','--disable-sync','--disable-background-networking','--disable-component-update','--disable-extensions','--proxy-server=http://127.0.0.1:9','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:'ignore'});
 let portInfo;for(let i=0;i<100;i++){try{portInfo=fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split('\n');if(portInfo[1])break}catch{}await sleep(100)} if(!portInfo)throw Error('No isolated browser port');
 const [tab]=await (await fetch('http://127.0.0.1:'+portInfo[0]+'/json/list')).json();sock=new WebSocket(tab.webSocketDebuggerUrl);
 await new Promise((ok,bad)=>{sock.onopen=ok;sock.onerror=bad}); sock.onmessage=({data})=>{let m=JSON.parse(data),p=commands.get(m.id);if(!p)return;commands.delete(m.id);m.error?p[1](Error(m.error.message)):p[0](m.result)};
 send=(method,params={})=>new Promise((ok,bad)=>{let id=++seq;commands.set(id,[ok,bad]);sock.send(JSON.stringify({id,method,params}))});
 const ev=async expression=>{let r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description??r.exceptionDetails.text);return r.result.value};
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
 const invoke=async fn=>ev('('+fn.toString()+')()');
 const click=async selector=>{await find(selector);await ev('document.querySelector('+JSON.stringify(selector)+').click()')};
 const cards='[data-qcard-id]';
 await invoke(async()=>{
   const {store}=await import('./src/store/db.js');
   const topic=store.addTopic('russian',{title:'Сравнение двух документов',module:'Работа с источниками',makeActive:true});
   topic.completed=true;
   const body=(start,end)=>[start,...Array.from({length:14},(_,i)=>
     'Абзац '+(i+1)+'. Это дополнительная строка условного документа, добавленная для проверки чтения.'),end].join('\n\n');
   store.state.customTests=[{id:'sample-doc-test',title:'Тренировка с двумя документами',subjectId:'russian',topicId:topic.id,
     passages:[
       {id:'sample-a',text:body('МЕТКА ИСТОЧНИКА А. В долине наблюдали семь журавлей.','КОНЕЦ ИСТОЧНИКА А')},
       {id:'sample-b',forQuestions:[18],text:body('МЕТКА ИСТОЧНИКА Б. У реки наблюдали одиннадцать лебедей.','КОНЕЦ ИСТОЧНИКА Б')}
     ],
     questions:[
       {id:'alpha',type:'text',prompt:'Сколько журавлей указано в документе?',answer:'7',passageId:'sample-a',egeNumber:17},
       {id:'beta',type:'text',prompt:'Сколько лебедей указано в документе?',answer:'11',egeNumber:18}
     ]}];
   document.querySelector('.ios-tabbar [data-nav=home]').click();
 });
 const scan=()=>[...document.querySelectorAll('[data-qcard-id]')].map(card=>{
   const key=card.textContent.includes('журавлей указано')?'А':card.textContent.includes('лебедей указано')?'Б':null;
   const other=key==='А'?'Б':'А';
   const source=card.querySelector('.fipi-passage-body');
   if(!source)return {key,visible:false,correct:false,fit:null,reachedBottom:null};
   const details=source.closest('details');if(details)details.open=true;
   const box=source.getBoundingClientRect(), outer=card.getBoundingClientRect();
   const style=getComputedStyle(source);
   const fit=source.scrollWidth<=source.clientWidth+1&&box.left>=outer.left-1&&box.right<=outer.right+1&&document.documentElement.scrollWidth<=document.documentElement.clientWidth+1;
   source.scrollTop=source.scrollHeight;
   const end=document.createRange(), walker=document.createTreeWalker(source,NodeFilter.SHOW_TEXT);let last;
   while(walker.nextNode())if(walker.currentNode.textContent.trim())last=walker.currentNode;
   const tail=last.textContent.trimEnd().length;
   end.setStart(last,Math.max(0,tail-('КОНЕЦ ИСТОЧНИКА '+key).length));end.setEnd(last,tail);
   const endBox=end.getBoundingClientRect(), scrollable=source.scrollHeight>source.clientHeight+1;
   const reachedBottom=(!scrollable||source.scrollTop>0)&&endBox.top>=box.top-2&&endBox.bottom<=box.bottom+2;
   source.scrollTop=0;
   return {key,visible:source.checkVisibility(),correct:source.textContent.includes('МЕТКА ИСТОЧНИКА '+key)&&!source.textContent.includes('МЕТКА ИСТОЧНИКА '+other),
     fit,reachedBottom,scrollable,height:source.clientHeight,overflowY:style.overflowY};
 });
 async function inspect(name,want){
   await find(cards);if(await ev("document.querySelector('[data-layout]')?.textContent.includes('Все вопросы')"))await click('[data-layout]');
   for(const theme of ['light','dark']){
     await ev("document.documentElement.dataset.theme='"+theme+"';new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))");
     const rows=await invoke(scan);
     console.log(JSON.stringify({name,theme,viewport:375,rows}));
     expect(rows.length===2&&new Set(rows.map(r=>r.key)).size===2,'Two distinct document questions were not rendered.');
     if(want)expect(rows.every(r=>r.visible&&r.correct&&r.fit&&r.reachedBottom),'Document not readable or wrong mapping: '+name);
     else expect(rows.every(r=>!r.visible),'Baseline has context; check selected version: '+name);
   }
 }
 await click('#continue');
 await click('[data-run-test="sample-doc-test"][data-mode=practice]');
 await inspect('original practice control',true);
 await click('.ios-tabbar [data-nav=home]');
 await click('.home-review [data-nav=review]');
 await click('#review-blitz');
 await inspect('completed-topic blitz',expected);
 await invoke(()=>{
   for(const f of document.querySelectorAll('[data-q-text]')){
     f.value='99';
     f.dispatchEvent(new Event('input',{bubbles:true}));
   }
 });
 await click('#btn-finish-test');
 await find('#test-result');await find('[data-drill-status]');
 const saved=await invoke(async()=>{
   const {store}=await import('./src/store/db.js');
   return store.state.mistakes.map(m=>({key:m.key,origin:m.testId,context:Boolean(m.question.passage?.includes('МЕТКА ИСТОЧНИКА'))})).sort((a,b)=>a.key.localeCompare(b.key));
 });
 console.log(JSON.stringify({name:'persisted mistake payload',saved}));
 expect(saved.length===2&&saved.every(q=>q.origin==='sample-doc-test'&&q.context===expected),'Wrong mistakes context state.');
 let persisted=[];
 for(let i=0;i<60;i++){
   persisted=await invoke(async()=>{
     const {idb}=await import('./src/store/idb.js');
     const workspace=await idb.getWorkspace('personal');
     return (workspace?.mistakes||[]).map(m=>({key:m.key,origin:m.testId,context:Boolean(m.question.passage?.includes('МЕТКА ИСТОЧНИКА'))})).sort((a,b)=>a.key.localeCompare(b.key));
   });
   if(persisted.length===2)break;
   await sleep(50);
 }
 expect(JSON.stringify(persisted)===JSON.stringify(saved),'IndexedDB mistake payload differs from the in-memory bank.');
 console.log(JSON.stringify({name:'IndexedDB mistake payload',persisted}));
 const bankSnapshot=()=>invoke(async()=>JSON.stringify((await import('./src/store/db.js')).store.state.mistakes));
 const bankBefore=await bankSnapshot();
 await click('#btn-back-tests');await click('[data-drill]');
 await inspect('reopened bank mistake',expected);
 expect(await bankSnapshot()===bankBefore,'Opening mistakes should not change bank entries.');
 console.log(expected?'PASS correct context and mobile scroll in completed-topic blitz and reopened mistakes.'
   :'CONFIRMED v0038: original has both sources; blitz and stored/reopened mistakes lose them.');
 }catch(e){console.error(e.message);process.exitCode=1}
 finally{
 server.close();server.closeAllConnections();
 if(send&&sock?.readyState===1){try{sock.send(JSON.stringify({id:++seq,method:'Browser.close'}));await sleep(500)}catch{}sock.close()}
 if(chromeProc&&chromeProc.exitCode===null){chromeProc.kill();await sleep(350)}
 const safePrefix=path.resolve(os.tmpdir())+path.sep+'focus-dot-blitz-';if(path.resolve(profile).startsWith(safePrefix)&&path.dirname(profile)===os.tmpdir()){try{fs.rmSync(profile,{recursive:true,force:true,maxRetries:4,retryDelay:200})}catch{console.warn('Disposable profile could not be removed.')}}
 }
})();
