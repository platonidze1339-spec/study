import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import child from 'node:child_process';
import http from 'node:http';
// Usage: node supabase/today-cards-budget.test.mjs [app-directory].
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
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'focus-dot-cards-budget-'));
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
 const activate=async selector=>{
   await find(selector);
   await ev('document.querySelector('+JSON.stringify(selector)+').focus()');
   await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,text:'\r',unmodifiedText:'\r'});
   await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
 };
 await call(async()=>{
   const {store}=await import('./src/store/db.js');
   const subject=store.getSubject('russian');
   const math={id:'math',name:'Математика',shortName:'Математика',topics:[],icon:'math',color:'#385A9C',softBg:'#D5E1FF'};
   store.workspace.subjects=[subject,math];
   store.workspace.oge=store.createOgeWorkspace([subject,math]);
   for(const exam of ['ege','oge']){
     store.workspace.activeExam=exam;
     const t=store.addTopic('russian',{title:'Учебные карточки · '+(exam==='ege'?'ЕГЭ':'ОГЭ'),module:'Повторение',makeActive:true});
     const mathTopic=store.addTopic('math',{title:'Карточки математики',module:'Повторение',makeActive:true});
     const day=n=>new Date(Date.UTC(2025,0,n+1)).toISOString();
     const card=i=>({id:exam+'-card-'+(i+1),front:(exam==='ege'?'ЕГЭ':'ОГЭ')+' · Карточка '+(i+1),
       back:'Оборот учебной карточки',nextReviewAt:i<83?day(i):'2099-01-01T00:00:00.000Z'});
     store.state.flashcardsByTopic={
       [t.id]:Array.from({length:60},(_,i)=>card(i)),
       [mathTopic.id]:Array.from({length:26},(_,i)=>card(i+60))
     };
     store.state.profile.studySubjectId='russian';store.state.profile.lastSubjectId='russian';
   }
   store.workspace.activeExam='ege';
   document.querySelector('.ios-tabbar [data-nav=home]').click();
 });
 const current=()=>call(()=>{
   const root=document.querySelector('[data-review-session]');
   return {progress:root.querySelector('strong.tabular')?.textContent.trim(),front:root.querySelector('[data-card-stage] span')?.textContent.trim(),
     focused:document.activeElement?.hasAttribute('data-card-stage'),timer:Boolean(document.querySelector('#focus-island-root')?.textContent.trim())};
 });
 const agendaState=(theme=null)=>ev('('+((theme)=>{
   if(theme) document.documentElement.dataset.theme=theme;
   const list=document.querySelector('.session-plan'),sheet=list.parentElement;
   const row=list.querySelector('[data-plan-cards]');
   if(!row)return {row:false,labels:[...list.querySelectorAll('button')].map(e=>e.textContent.trim().replace(/\s+/g,' '))};
   const title=row.querySelector('.flow-title'),detail=title.querySelector('small'),estimate=row.querySelector('b');
   const norm=x=>x?.trim().replace(/\s+/g,' ');
   const outer=sheet.getBoundingClientRect(),box=row.getBoundingClientRect(),t=title.getBoundingClientRect(),b=estimate.getBoundingClientRect();
   const textFits=[title,detail,estimate].filter(Boolean).every(control=>{
     const range=document.createRange(),border=control.getBoundingClientRect();
     range.selectNodeContents(control);
     return control.scrollWidth<=control.clientWidth+1&&[...range.getClientRects()].filter(r=>r.width>0).every(r=>r.left>=border.left-1&&r.right<=border.right+1);
   });
   return {row:true,title:norm([...title.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('')),
     detail:norm(detail?.textContent),estimate:norm(estimate.textContent),height:Math.round(box.height),width:Math.round(box.width),
     selected:+sheet.querySelector('[data-length][aria-pressed=true]').dataset.length,
     fits:textFits&&box.left>=outer.left-1&&box.right<=outer.right+1&&t.right<=b.left+1&&
       sheet.scrollWidth<=sheet.clientWidth+1&&document.documentElement.scrollWidth<=document.documentElement.clientWidth+1};
 }).toString()+')('+JSON.stringify(theme)+')');
 const decks=()=>call(async()=>{const {store}=await import('./src/store/db.js');return JSON.stringify(
   [store.workspace.flashcardsByTopic,store.workspace.oge.flashcardsByTopic]);});
 const choose=minutes=>activate('[data-length="'+minutes+'"]');
 const open=()=>activate('#day-plan');
 const closePlan=()=>activate('#active-modal-sheet [data-cancel]');
 const assertRow=async(minutes,count,time,theme)=>{
   const row=await agendaState(theme);
   expect(row.row&&row.selected===minutes&&row.title==='Повторить карточки · '+count&&row.estimate.includes(time+' мин')&&
     row.detail?.toLowerCase().includes('оценки сохраняются')&&row.detail.includes('заново')&&row.fits&&row.height>=44&&row.width>=44,
     'Agenda count/minutes/wrapping mismatch: '+JSON.stringify(row));return row;
 };
 const before=await decks();
 for(const exam of ['ЕГЭ','ОГЭ']){
   if(exam==='ОГЭ'){
     await click('.dash-heading [data-nav=settings]');await activate('[data-exam="ОГЭ"]');await pageHome();
   }
   await open();await find('.session-plan');
   for(const theme of ['light','dark']){
     for(const [minutes,count,time] of [[15,30,15],[30,40,20],[60,40,20],[90,40,20]]){
       await choose(minutes);
       const row=await assertRow(minutes,count,time,theme);
       console.log(JSON.stringify({name:'375px bounded agenda control',exam,theme,minutes,count,...row}));
     }
   }
   await choose(15);await activate('[data-plan-cards]');await find('[data-review-session]');
   let session=await current();
   expect(session.progress==='1 / 30'&&session.front.startsWith(exam)&&session.focused&&!session.timer,'Trusted Today key did not open bounded queue with stage focus: '+JSON.stringify(session));
   await call(()=>{for(let i=0;i<30;i++)document.querySelector('[data-skip]')?.click()});
   await find('.session-end');
   expect(await ev("document.querySelector('.session-end').textContent.includes('0 из 30')"),'Session did not end after exactly 30 skips.');
   await activate('[data-exit]');await find('#review-scope');
   expect(await ev("document.activeElement.id==='review-scope'"),'Trusted close did not return focus to Review.');
   await activate('.review-page [data-queue=due]');await find('[data-review-session]');
   const due=await current();expect(due.progress==='1 / 83'&&due.front.startsWith(exam),'Full due Review was unintentionally capped.');
   await activate('[data-exit]');await activate('.review-page [data-queue=all]');await find('[data-review-session]');
   const all=await current();expect(all.progress==='1 / 86'&&all.front.startsWith(exam),'All-card Review changed.');
   await pageHome();await activate('[data-quick="1"]');await find('[data-review-session]');
   const quick=await current();expect(quick.progress==='1 / 10'&&quick.front.startsWith(exam),'Home subject quick changed.');
   await pageHome();
   await open();await choose(90);await activate('[data-plan-cards]');await find('[data-review-session]');
   session=await current();
   expect(session.progress==='1 / 40'&&session.front.startsWith(exam)&&session.focused,'Longer agenda did not preserve 20-min/40-card cap.');
   await pageHome();
   await call(async()=>{
     const {store}=await import('./src/store/db.js');
     store.state.testDrafts=[{id:'fixture-agenda-draft',testId:'fixture-agenda-test',subjectId:'russian',
       title:'Учебный незавершённый тест',mode:'practice',answered:0,total:6,session:{id:'fixture-agenda-test',questions:[]}}];
     document.querySelector('.ios-tabbar [data-nav=home]').click();
   });
   await open();await choose(15);await assertRow(15,6,3);
   await activate('[data-plan-cards]');await find('[data-review-session]');
   session=await current();
   expect(session.progress==='1 / 6'&&session.front.startsWith(exam),'Earlier draft budget did not decrease the card count.');
   await pageHome();
   await call(async()=>{
     const {store}=await import('./src/store/db.js');
     store.state.testDrafts=[];document.querySelector('.ios-tabbar [data-nav=home]').click();
   });
   console.log(JSON.stringify({name:'real queues and trusted controls',exam,bounded:[30,40,6],due:due.progress,all:all.progress,quick:quick.progress}));
 }
 expect(await decks()===before,'Preview, skip, or opening planned review unexpectedly changed card data.');
 expect(beforeTag===fs.readFileSync(path.join(root,'sw.js'),'utf8').match(/^const VERSION = '([^']+)'/m)?.[1],
   'Integration assets changed during test; rerun.');
 console.log('PASS v0048: both exams, 375px light/dark baseline text, agenda bounded without changing full/quick or saving skipped cards.');
 }catch(e){console.error(e.message);process.exitCode=1}
 finally{
 server.close();server.closeAllConnections();
 if(send&&sock?.readyState===1){try{sock.send(JSON.stringify({id:++seq,method:'Browser.close'}));await sleep(500)}catch{}sock.close()}
 if(chromeProc&&chromeProc.exitCode===null){chromeProc.kill();await sleep(350)}
 const safePrefix=path.resolve(os.tmpdir())+path.sep+'focus-dot-cards-budget-';if(path.resolve(profile).startsWith(safePrefix)&&path.dirname(profile)===os.tmpdir()){try{fs.rmSync(profile,{recursive:true,force:true,maxRetries:4,retryDelay:200})}catch{console.warn('Disposable profile could not be removed.')}}
 }
})();
