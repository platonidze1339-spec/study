import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import child from 'node:child_process';
import http from 'node:http';
// Usage: node supabase/short-mistakes.test.mjs [app-directory].
// Isolated Chrome, localhost-only application and synthetic study data.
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
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'focus-dot-short-errors-'));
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
 const call=async fn=>ev('('+fn.toString()+')()');
 const click=async selector=>{await find(selector);await ev('document.querySelector('+JSON.stringify(selector)+').click()')};
 const pageHome=()=>click('.ios-tabbar [data-nav=home]');
 const dataSnapshot=()=>call(async()=>JSON.stringify((await import('./src/store/db.js')).store.state.mistakes));
 const drills=()=>call(async()=>{
   const {store}=await import('./src/store/db.js');
   return store.state.testDrafts.filter(d=>d.session?.isMistakeDrill).map(d=>({
     testId:d.testId,total:d.total,answered:d.answered,subject:d.subjectId,keys:d.session.questions.map(q=>q._mistakeKey)
   })).sort((a,b)=>a.testId.localeCompare(b.testId));
 });
 await call(async()=>{
   const {store}=await import('./src/store/db.js');
   const history={id:'fixture-hidden-history',name:'Скрытый предмет',topics:[],icon:'book',color:'#385A9C',softBg:'#D5E1FF'};
   store.state.hiddenSubjects=[history];
   const error=(subject,n)=>({key:subject+'::'+n,subjectId:subject,topicId:null,testId:'fixture-'+subject,streak:0,
     addedAt:new Date(2026,0,n).toISOString(),
     question:{id:'question-'+n,type:'text',prompt:subject==='russian'?'Пример из банка ошибок № '+n:'НЕВИДИМАЯ МЕТКА СКРЫТОГО ПРЕДМЕТА',
     passage:'Условный общий текст для упражнения.',answer:'7',points:1}});
   store.state.mistakes=[...Array.from({length:24},(_,i)=>error('russian',i+1)),error(history.id,1)];
   document.querySelector('.ios-tabbar [data-nav=home]').click();
 });
 const learnerBank=await dataSnapshot();
 async function openToday(n){await click('#day-plan');await find('.session-plan');await click('[data-length="'+n+'"]')}
 const currentSchedule=()=>call(()=>{
   const sheet=document.querySelector('.session-plan');
   return {budget:sheet.parentElement.querySelector('[aria-pressed=true]').textContent.trim(),copy:sheet.parentElement.querySelector('p').textContent,
     rows:[...sheet.querySelectorAll('[data-action]')].map(e=>e.textContent.trim().replace(/\s+/g,' '))};
 });
 const runnerState=()=>call(()=>{
   const header=document.querySelector('.runner-header');
   const match=header.querySelector('[data-answered]').textContent.match(/(\d+)\s+из\s+(\d+)/);
   return {title:header.querySelector('h3').textContent,count:+match[2],answered:+match[1],menuVisible:Boolean(document.querySelector('#review-scope')),
     timerStarted:Boolean(document.querySelector('#focus-island-root')?.textContent.trim()),
     hiddenShown:document.querySelector('#view-root').textContent.includes('НЕВИДИМАЯ МЕТКА'),
     questionLinks:header.querySelectorAll('#test-q-nav button').length};
 });
 const allVisible=async()=>{if(await ev("document.querySelector('[data-layout]')?.textContent.includes('Все вопросы')"))await click('[data-layout]')};
 const questionsInOrder=()=>call(()=>Array.from(document.querySelectorAll('[data-qcard-id]'),card=>({
    label:card.textContent.match(/Пример из банка ошибок №\s*(\d+)/)?.[1],
    value:card.querySelector('[data-q-text]')?.value
   })));
 const answer=async value=>ev("(()=>{const f=document.querySelector('[data-q-text]');f.value="+JSON.stringify(value)+";f.dispatchEvent(new Event('input',{bubbles:true}))})()");
 const continueLabel=async()=>ev("document.querySelector('[data-short-drill]')?.textContent.trim()");
 await openToday(15);
 const plan=await currentSchedule();
 expect(plan.rows.some(r=>r.includes('5 ошибок')&&r.includes('Русский язык')&&r.includes('15 мин'))&&plan.copy.includes('таймер не запускается'),'Today did not label useful short route: '+JSON.stringify(plan));
 expect(await dataSnapshot()===learnerBank,'Opening Today mutated the bank.');
 await click('.session-plan [data-action]');await find('[data-answered]');
 let rs=await runnerState();
 expect(rs.count===5&&!rs.menuVisible&&!rs.timerStarted&&!rs.hiddenShown&&rs.title.includes('Короткая отработка'),
   'Today did not open five visible questions directly: '+JSON.stringify(rs));
 await allVisible();await answer('7');
 const snapshot=await questionsInOrder();
 expect(snapshot.length===5&&snapshot[0].value==='7'&&snapshot.every(q=>q.label),'Short draft capture incomplete.');
 console.log('PASS 15-minute Today direct to five questions, no intermediate page/timer, normal fixture bank untouched.');
 await click('#btn-exit-test');await find('[data-short-drill]');
 await pageHome();await openToday(15);
 const pending=await currentSchedule();
 const resumedRows=pending.rows.filter(r=>r.includes('Короткая отработка')&&r.includes('Русский язык')&&r.includes('1 из 5'));
 expect(resumedRows.length===1&&resumedRows[0].includes('Продолжить')&&!resumedRows[0].includes('15 мин')&&
   !(await ev("Boolean(document.querySelector('[data-plan-short]'))")),'Pending short should appear once in Today as continuation rather than a new 15-min session: '+JSON.stringify(pending));
 const shortIndex=pending.rows.indexOf(resumedRows[0]);
 await click('.session-plan [data-action="'+shortIndex+'"]');await find('[data-answered]');await allVisible();
 expect(JSON.stringify(await questionsInOrder())===JSON.stringify(snapshot),'Today continuing short changed saved response/deck.');
 await click('#btn-exit-test');await find('[data-short-drill]');
 console.log('PASS Today continues the same short draft once, with progress rather than a new estimate.');
 for(const theme of ['light','dark']){
   await ev("document.documentElement.dataset.theme='"+theme+"';new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))");
   const row=await call(()=>{
     const short=document.querySelector('[data-short-drill]'),full=document.querySelector('[data-drill]');
     function details(el){const b=el.getBoundingClientRect();return {text:el.textContent.trim().replace(/\s+/g,' '),height:b.height,width:b.width,clipped:el.scrollWidth>el.clientWidth+1,b:[b.left,b.right,b.top,b.bottom]}}
     const a=details(short),b=details(full),overlap=a.b[0]<b.b[1]&&a.b[1]>b.b[0]&&a.b[2]<b.b[3]&&a.b[3]>b.b[2];
     return {short:a,full:b,overlap,pageClipped:document.documentElement.scrollWidth>document.documentElement.clientWidth};
   });
   console.log(JSON.stringify({name:'375px independent Review controls',theme,...row}));
   expect(row.short.text.includes('Продолжить')&&row.short.text.includes('1 из 5')&&row.full.text.includes('24')&&
     [row.short,row.full].every(b=>b.height>=44&&b.width>=44&&!b.clipped)&&!row.overlap&&!row.pageClipped,
     'Short/full Review controls do not fit or distinguish attempts.');
 }
 await click('[data-drill]');await find('[data-answered]');rs=await runnerState();
 expect(rs.count===24&&rs.answered===0&&!rs.hiddenShown,'Full bank not distinct from short draft: '+JSON.stringify(rs));
 await answer('99');
 await click('#btn-exit-test');await find('[data-short-drill]');
 expect((await continueLabel()).includes('1 из 5'),'Existing short draft not shown after saving full.');
 expect(await ev("document.querySelector('[data-drill]').textContent.includes('Продолжить полную')"),'Full continuation not identified separately.');
 await click('[data-short-drill]');await find('[data-answered]');
 await allVisible();
 expect(JSON.stringify(await questionsInOrder())===JSON.stringify(snapshot),'Short repeat changed order, question set or saved response.');
 const attempts=await drills();
 expect(attempts.length===2&&attempts.some(d=>d.testId==='short_mistakes_russian'&&d.total===5&&d.answered===1)&&
   attempts.some(d=>d.testId==='mistakes_russian'&&d.total===24&&d.answered===1)&&
   attempts.every(d=>d.subject==='russian'&&d.keys.every(k=>k.startsWith('russian::'))),'Short/full draft separation or hidden scope regression: '+JSON.stringify(attempts));
 expect(await dataSnapshot()===learnerBank,'Opening/resuming an incomplete drill mutated bank content.');
 console.log('PASS independently preserved full-bank and short drafts, retained exact question order and answer.');
 await click('#btn-exit-test');await pageHome();
 await call(async()=>{
   const {store}=await import('./src/store/db.js');
   // Remove only synthetic drafts so the stale row tested below is the short action, not an earlier draft.
   store.state.testDrafts=[];
   store.state.subjects.push({id:'fixture-empty',name:'Прикладные задачи',topics:[],icon:'book',color:'#385A9C',softBg:'#D5E1FF'});
   store.state.profile.studySubjectId='fixture-empty';
   document.querySelector('.ios-tabbar [data-nav=home]').click();
 });
 await openToday(90);
 const staleIndex=(await currentSchedule()).rows.findIndex(r=>r.includes('короткая отработка')&&r.includes('Русский язык'));
 expect(staleIndex>=0,'Today did not fall back from the empty preferred subject to a visible Russian short action.');
 await call(async()=>{
   const {store}=await import('./src/store/db.js');
   store.hideSubject('russian');
 });
 await click('.session-plan [data-action="'+staleIndex+'"]');
 expect(!(await ev("Boolean(document.querySelector('[data-answered]'))")),'A stale action opened a hidden-subject attempt.');
 if(await ev("!document.querySelector('#review-scope')"))await click('.home-review [data-nav=review]');
 await find('#review-scope');
 expect(!(await ev("Boolean(document.querySelector('[data-short-drill],[data-drill]'))")),'Hidden-only bank exposed a short/full action.');
 expect(!(await ev("document.querySelector('#view-root').textContent.includes('НЕВИДИМАЯ МЕТКА')")),'A hidden source prompt was rendered.');
 expect(await dataSnapshot()===learnerBank,'Hiding subject or reading empty Review changed existing bank entries.');
 console.log('PASS stale Today selection cannot start hidden subject, no short/full actions for hidden-only errors.');
 console.log('PASS v0041 direct short mistakes practice, distinct full bank and saved short continuation at 375px (synthetic only).');
 }catch(e){console.error(e.message);process.exitCode=1}
 finally{
 server.close();server.closeAllConnections();
 if(send&&sock?.readyState===1){try{sock.send(JSON.stringify({id:++seq,method:'Browser.close'}));await sleep(500)}catch{}sock.close()}
 if(chromeProc&&chromeProc.exitCode===null){chromeProc.kill();await sleep(350)}
 const safePrefix=path.resolve(os.tmpdir())+path.sep+'focus-dot-short-errors-';if(path.resolve(profile).startsWith(safePrefix)&&path.dirname(profile)===os.tmpdir()){try{fs.rmSync(profile,{recursive:true,force:true,maxRetries:4,retryDelay:200})}catch{console.warn('Disposable profile could not be removed.')}}
 }
})();
