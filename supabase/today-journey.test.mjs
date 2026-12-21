import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import child from 'node:child_process';
import http from 'node:http';
// Usage: node supabase/today-journey.test.mjs [app-directory]; defaults to pages-build.
// Real PWA navigation on loopback; all account and study data here are synthetic.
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
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'focus-dot-plan-'));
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
 const waitFor=async expression=>{for(let i=0;i<100;i++){if(await ev(expression))return;await sleep(50)}throw Error('Missing: '+expression)};
 const invoke=async fn=>ev('('+fn.toString()+')()');
 const open=async()=>{await ev("document.querySelector('#day-plan').click()");await find('.session-plan')};
 const choose=async n=>ev("document.querySelector('.session-plan').parentElement.querySelector('[data-length=\""+n+"\"]').click()");
 const close=()=>ev("document.querySelector('.session-plan').parentElement.querySelector('[data-cancel]').click()");
 const start=()=>ev("document.querySelector('.session-plan [data-action]').click()");
 const home=async()=>{await ev("document.querySelector('.ios-tabbar [data-nav=home]').click()");await find('.study-hero')};
 const capture=async()=>invoke(()=>{
   const sheet=document.querySelector('.session-plan').parentElement, hero=document.querySelector('[data-home-step]');
   return {hero:hero.dataset.homeStep,selected:+sheet.querySelector('[data-length][aria-pressed=true]').dataset.length,
    overflow:sheet.scrollWidth>sheet.clientWidth+1,rows:[...sheet.querySelectorAll('[data-action]')].map(e=>e.textContent.trim().replace(/\s+/g,' ')),
    copy:sheet.querySelector('p').textContent};
 });
 const workspace=()=>invoke(async()=>JSON.stringify((await import('./src/store/db.js')).store.workspace));
 const initial=await workspace();
 await open();
 for(const px of [320,375,768])for(const theme of ['light','dark']){
   await width(px);await ev("document.documentElement.dataset.theme='"+theme+"'");
   for(const mins of [15,30,90]){
     await choose(mins);
     const state=await capture();
     expect(state.hero==='warmup'&&state.selected===mins&&!state.overflow&&state.rows.length===1&&
       state.rows[0].includes('Ударения')&&state.rows[0].includes('Офлайн-разминка')&&state.rows[0].includes('5 мин')&&
       state.copy.includes('таймер не запускается'),'Warmup budget/layout '+JSON.stringify({px,theme,...state}));
   }
 }
 expect(initial===await workspace(),'Opening agenda or selecting budgets unexpectedly mutated learner data.');
 await width(375);await start();await find('[data-trainer-heading]');
 expect(await ev("document.activeElement?.hasAttribute('data-trainer-heading')"),'Real first warmup heading did not take focus.');
 console.log('PASS warmup, 18 width/theme/budget combinations, no learner writes by preview.');
 await home();
 await invoke(async()=>{
   const {store}=await import('./src/store/db.js');
   const subject=store.getSubject('russian');
   const t=store.addTopic(subject.id,{title:'Правописание безударных гласных: только карточки',module:'Орфография',makeActive:true});
   store.addFlashcard(t.id,'Тестовый вопрос','Тестовый ответ');
   store.getFlashcards(t.id)[0].nextReviewAt='2099-01-01T00:00:00.000Z';
   sessionStorage.setItem('testTopic',t.id);
   document.querySelector('.ios-tabbar [data-nav=home]').click();
 });
 await find('[data-home-step=material]');
 await open();await choose(15);
 let row=await capture();
 expect(row.rows.length===1&&row.rows[0].includes('Карточки'),'Usable card row was not labeled.');
 await start();await find('[data-subtab=cards].active');
 await ev("document.querySelector('[data-subtab=notes]').click()");
 await find('[data-subtab=notes].active');await home();
 expect(await ev("document.querySelector('#continue').textContent.includes('Вернуться к конспекту')"),'Home did not preserve deliberate Notes visit.');
 await open();await choose(15);
 const benign=await invoke(async()=>{
   const {store}=await import('./src/store/db.js');const old=document.getElementById('view-root');
   store.save(false,true);return old.isConnected;
 });
 expect(!benign,'Fixture did not trigger a benign redraw.');
 await start();await find('[data-subtab=cards].active');
 console.log('PASS card-only destination, explicit empty-note Home resume, valid Today click after harmless redraw.');
 await home();
 await invoke(async()=>{
   const {store}=await import('./src/store/db.js');const id=sessionStorage.getItem('testTopic');
   store.getFlashcards(id)[0].nextReviewAt='2000-01-01T00:00:00.000Z';
   store.state.customTests=[{id:'fixture-test',subjectId:'russian',topicId:id,title:'Тест для проверки порядка',questions:[{type:'text',prompt:'Вопрос?',answer:'Ответ'}]}];
   store.state.testDrafts=[{id:'fixture-draft',testId:'fixture-test',topicId:id,subjectId:'russian',title:'Незавершённая попытка',mode:'practice',answered:1,total:2}];
   document.querySelector('.ios-tabbar [data-nav=home]').click();
 });
 await find('[data-home-step=draft]');
 await open();await choose(90);
 row=await capture();
 expect(row.rows.length>=3&&row.rows[0].includes('Незавершённая попытка')&&row.rows[1].includes('Повторить карточки')&&
   row.rows.slice(2).some(x=>x.includes('Карточки'))&&row.rows.filter(x=>x.includes('Незавершённая попытка')).length===1,
   'Draft/review precedence was lost or draft duplicated: '+JSON.stringify(row));await close();
 console.log('PASS draft first, due review next, real lesson still present.');
 await invoke(async()=>{
   const {store}=await import('./src/store/db.js');const id=sessionStorage.getItem('testTopic');
   store.state.testDrafts=[];store.state.customTests=[];
   store.getFlashcards(id)[0].nextReviewAt='2099-01-01T00:00:00.000Z';
   document.querySelector('.ios-tabbar [data-nav=home]').click();
 });
 await find('[data-home-step=material]');await open();await choose(15);
 await invoke(async()=>{
   const {store}=await import('./src/store/db.js');
   store.deleteTopic('russian',sessionStorage.getItem('testTopic'));
 });
 await start();
 await waitFor("document.querySelector('#toast-root')?.textContent.includes('План обновился')");
 expect(await ev("Boolean(document.getElementById('view-root').querySelector('.dashboard'))"),'Deleted topic navigation should be blocked.');
 console.log('PASS deleted target blocked; user remains Home.');
 await invoke(async()=>{
   const {store}=await import('./src/store/db.js');
   store.state.subjects=[{id:'fixture-unknown',name:'Рисование',topics:[],icon:'pen',color:'#385A9C',softBg:'#D5E1FF'}];
   store.state.profile.studySubjectId='fixture-unknown';store.state.profile.lastSubjectId='fixture-unknown';
   document.querySelector('.ios-tabbar [data-nav=home]').click();
 });
 await find('[data-home-step=plan]');await open();await choose(15);row=await capture();
 expect(row.rows.length===1&&row.rows[0].includes('Составить план')&&row.rows[0].includes('Рисование'),'No-material fallback mislabeled.');
 await start();await find('[data-subtab=plan].active');
 console.log('PASS unsupported course falls back to actual Plan.');
 console.log('PASS v0037 Today route suite: isolated Chrome, synthetic account, no external traffic.');
 }catch(e){console.error(e.message);process.exitCode=1}
 finally{
 server.close();server.closeAllConnections();
 if(send&&sock?.readyState===1){try{sock.send(JSON.stringify({id:++seq,method:'Browser.close'}));await sleep(500)}catch{}sock.close()}
 if(chromeProc&&chromeProc.exitCode===null){chromeProc.kill();await sleep(350)}
 const safePrefix=path.resolve(os.tmpdir())+path.sep+'focus-dot-plan-';if(path.resolve(profile).startsWith(safePrefix)&&path.dirname(profile)===os.tmpdir()){try{fs.rmSync(profile,{recursive:true,force:true,maxRetries:4,retryDelay:200})}catch{console.warn('Disposable profile could not be removed.')}}
 }
})();
