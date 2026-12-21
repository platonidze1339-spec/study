import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import child from 'node:child_process';
import http from 'node:http';
// Usage: node supabase/notes-responsive.test.mjs [app-directory] [--baseline|--v0050-baseline|--v0051-baseline].
// Isolated Chrome with a synthetic localhost account. Default gates the centered
// workspace. --v0050-baseline reproduces the previous off-center workspace;
// --baseline preserves the separate historic v0049 comparison.
const root=path.resolve(process.argv[2]||'pages-build');
const baseline=process.argv.includes('--baseline');
const v0050=process.argv.includes('--v0050-baseline');
const v0051=process.argv.includes('--v0051-baseline');
const adaptive=!baseline&&!v0050&&!v0051;
const release=baseline?'v0049':v0050?'v0050':v0051?'v0051':'v0054';
const pngDir=process.env.FOCUS_NOTES_SCREENSHOTS;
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
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'focus-dot-notes-responsive-'));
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
 const pageHome=async()=>click(await ev("Boolean(document.querySelector('#btn-back-home')?.checkVisibility())")?'#btn-back-home':'.ios-tabbar [data-nav=home]');
 const subjectNotes=async()=>{
   if(!await ev("Boolean(document.querySelector('[data-subtab=notes]'))"))await click('.ios-tabbar [data-nav=subject]');
   if(!await ev("Boolean(document.querySelector('[data-subtab=notes].active'))"))await click('[data-subtab=notes]');
   await settle();
 };
 const dock=()=>call(()=>{
   const bar=document.querySelector('.ios-tabbar');
   return {buttons:[...bar.querySelectorAll('.tab-item')].filter(e=>e.checkVisibility({visibilityProperty:true})).length,
     padding:parseFloat(getComputedStyle(document.querySelector('#app')).paddingBottom),
     syncY:Math.round(bar.querySelector('.sync-strip').getBoundingClientRect().height),
     home:Boolean(document.querySelector('#btn-back-home')?.checkVisibility()),
     homeLabel:Boolean(document.querySelector('#btn-back-home span:last-child')?.checkVisibility())};
 });
 const primaryAX=async()=>{
   const tree=await send('Accessibility.getFullAXTree');
   return tree.nodes.some(n=>!n.ignored&&n.role?.value==='navigation'&&n.name?.value==='Основная навигация');
 };
 const snapshot=async(label,atTop=true)=>{
   if(!pngDir)return;
   if(atTop)await ev("window.scrollTo(0,0)");await settle();
   const shot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});
   fs.writeFileSync(path.join(pngDir,'notes-center-author-'+release+'-'+label+'.png'),Buffer.from(shot.data,'base64'),{flag:'wx'});
 };
 const settle=()=>ev('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))');
 const key=async(name,code,c,text='')=>{
   await send('Input.dispatchKeyEvent',{type:'keyDown',key:name,code,windowsVirtualKeyCode:c,text,unmodifiedText:text});
   await send('Input.dispatchKeyEvent',{type:'keyUp',key:name,code,windowsVirtualKeyCode:c});
 };
 const setViewport=async(w,h=812,mobile=true)=>{
   await send('Emulation.setTouchEmulationEnabled',mobile?{enabled:true,maxTouchPoints:1}:{enabled:false});
   await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile});await settle();await sleep(75);
 };
 const tap=async selector=>{
   const selected=await ev('(()=>{const e=document.querySelector('+JSON.stringify(selector)+');e.scrollIntoView({block:"center"});const b=e.getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2};})()');
   await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[selected]});
   await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await settle();
 };
 const theme=async t=>{await ev("document.documentElement.dataset.theme='"+t+"'");await settle()};
 const fixtureSource=async activate=>{
   // Pass a generated 1×1 sample through the real file control without opening the Windows chooser.
   await call(()=>{
     const real=HTMLInputElement.prototype.click;
     window.restoreNoteFileChooser=()=>{HTMLInputElement.prototype.click=real;delete window.restoreNoteFileChooser;};
     HTMLInputElement.prototype.click=function(){
       if(this.type!=='file')return real.apply(this,arguments);
       const canvas=document.createElement('canvas');canvas.width=1;canvas.height=1;
       const bytes=Uint8Array.from(atob(canvas.toDataURL('image/png').split(',')[1]),c=>c.charCodeAt(0));
       const fixture=new DataTransfer();
       fixture.items.add(new File([bytes],'source-fixture.png',{type:'image/png'}));
       this.files=fixture.files;this.dispatchEvent(new Event('change'));
     };
   });
   try{await activate()}finally{await ev('window.restoreNoteFileChooser?.()')}
 };
 await setViewport(375);
 const initialDock=await dock();
 expect(initialDock.buttons===5&&await primaryAX(),'Precondition: Home navigation missing.');
 await subjectNotes();
 await find('.empty-state');
 const emptyDock=await dock();
 expect(emptyDock.buttons===(baseline?5:0)&&emptyDock.home&&(baseline||emptyDock.homeLabel),'Wrong navigation on empty Notes: '+JSON.stringify(emptyDock));
 await ev("document.getElementById('btn-back-home').focus()");await key('Enter','Enter',13,'\r');await find('.study-hero');
 expect((await dock()).buttons===5&&await primaryAX(),'Keyboard from empty Notes did not restore Home navigation.');
 console.log(JSON.stringify({name:'empty Notes dock',...emptyDock,homePadding:initialDock.padding}));
 await ev('window.adaptiveTableFixture='+adaptive);
 await call(async()=>{
   const {store}=await import('./src/store/db.js');
   const {id,title}=store.addTopic('russian',{title:'Учебный конспект для проверки панели',module:'Подготовка',makeActive:true});
   const table=(id,n)=>({id,type:'table',hasHeader:true,rows:Array.from({length:3},(_,r)=>
     Array.from({length:n},(_,c)=>({html:'Ячейка '+(r+1)+'×'+(c+1)})))});
   const headings=['Период','Место','Правитель','Основные реформы и события','Результат преобразований','Пример для аргумента','Источник и его тип','Номер задания'];
   const rows=[
     ['1550','Москва','Иван IV','Принят новый Судебник, введены новые нормы судебного разбирательства','Усиление государственного управления','Порядок судопроизводства был уточнён по сравнению с прежней системой','Законодательный акт','18'],
     ['1654','Смоленск','Алексей Михайлович','Регулярное войско на западной границе поддерживало наступление','Изменение западных границ государства','Сопоставить последовательность событий внешней политики этого периода','Карта и краткая хроника','12'],
     ['1864','Москва и губернские города','Александр II','Начало судебной реформы Александра Второго в Российской империи','Введение гласного суда с участием присяжных','Различать изменения в суде и других сферах государственной жизни','Судебные уставы','20']
   ];
   const fixtures=window.adaptiveTableFixture?[4,6,8].map(n=>({id:'historic-'+n,type:'table',hasHeader:true,
     rows:[headings,...rows].map(r=>r.slice(0,n).map(html=>({html})))})):[];
   const reformRows=[
       ['Период','Ключевые участники','Решение','Затронутые группы','Последствия','Исторический контекст','Общее и особенное','Как проверить по источнику'],
       ['Первая половина XIX века','Государственный совет и местные органы управления','Утверждение нового порядка управления','Городское и сельское население','Изменение сроков и порядка рассмотрения дел','Необходимость согласовать местную и центральную практику','Различия между условиями и последствиями реформ','Сопоставить свидетельства и назвать подтверждающий факт'],
       ['Вторая половина XIX века','Земские учреждения и губернские собрания','Расширение круга участников решения','Выборные представители нескольких сословий','Организация местных расходов и общественных работ','Преобразования затронули разные группы не одновременно','Сравнение требует единых признаков и общей хронологии','Определить цель документа и его ограничения']
   ];
   if(window.adaptiveTableFixture)fixtures.push(...[8,24].map(n=>({
     id:'historic-reform-'+n,type:'table',hasHeader:true,
     rows:reformRows.map(r=>Array.from({length:n},(_,i)=>({html:r[i%8]+(n===24?' №'+(i+1):'')})))
   })),{id:'unbroken',type:'table',hasHeader:false,rows:[[{html:'Код'},{html:'А'.repeat(160)}]]});
   const sampleText='Это длинная строка условного учебного текста, нужна только для проверки ширины. ';
   const blocks=[{id:'sample-toolbar-title',type:'h1',html:title},
     {id:'sample-first-paragraph',type:'p',html:sampleText.repeat(3)}, table('sample-small-table',2), table('sample-wide-table',window.adaptiveTableFixture?24:12),...fixtures,
     ...Array.from({length:18},(_,i)=>({id:'sample-toolbar-'+(i+1),type:i%7===0?'h2':'p',
       html:'Условный абзац '+(i+1)+' · '+(i%7===0?'Заголовок раздела':sampleText.repeat(2))}))];
   store.saveTopicNoteBlocks(id,blocks,true);
   store.sideNoteTools=false;
   sessionStorage.setItem('testTopic',id);
   document.querySelector('.ios-tabbar [data-nav=home]').click();
 });
 const measure=()=>call(()=>{
   const rect=e=>{const r=e?.getBoundingClientRect();return r&&{left:Math.round(r.left),right:Math.round(r.right),top:Math.round(r.top),
     width:Math.round(r.width),height:Math.round(r.height)}};
   const toolbar=document.querySelector('.editor-toolbar'), root=document.querySelector('#view-root .page-container');
   const rows=[...toolbar.querySelectorAll('.toolbar-row')].map(r=>{
     const outer=rect(r);
     const controls=[...r.querySelectorAll('button')].map(button=>({id:button.dataset.tool,size:rect(button)}));
     return {visible:r.checkVisibility(),width:outer.width,height:outer.height,scrollWidth:r.scrollWidth,
       fullyVisible:controls.filter(({size})=>size.width>0&&size.left>=outer.left-1&&size.right<=outer.right+1).map(c=>c.id),
       minTarget:Math.min(...controls.filter(c=>c.size.height>0).map(c=>Math.min(c.size.width,c.size.height)))};
   });
   const toggle=toolbar.querySelector('.switch-tools');
   return {viewport:innerWidth,clientWidth:document.documentElement.clientWidth,coarse:matchMedia('(pointer:coarse)').matches,viewportHeight:Math.round(visualViewport.height),theme:document.documentElement.dataset.theme,
     rail:Boolean(document.querySelector('.editor-side')),compact:Boolean(document.querySelector('.notes-compact')),
     outer:rect(root),outerMax:getComputedStyle(root).maxWidth,editor:rect(document.querySelector('.editor-shell')),
     work:rect(document.querySelector('.nb-work')),header:rect(document.querySelector('.ios-topbar-inner')),
     outline:rect(document.querySelector('.nb-outline')),source:rect(document.querySelector('.nb-source')),
     prose:rect(document.querySelector('[data-btype=p] .note-editable')),
     noteStart:rect(document.querySelector('.segmented-control')).left,
     context:rect(document.querySelector('.topic-context-bar')).left,
     subjectStart:rect(document.querySelector('#btn-back-home')).left,
     small:rect(document.querySelectorAll('.adv-table-card')[0]),
     wide:rect(document.querySelectorAll('.adv-table-card')[1]),
     wideScroll:document.querySelectorAll('.adv-table-scroll')[1].scrollWidth-document.querySelectorAll('.adv-table-scroll')[1].clientWidth,
     smallControlsFit:[...document.querySelectorAll('.adv-table-card')[0].querySelectorAll('button')].every(b=>{
       if(!b.checkVisibility())return true;
       const t=b.getBoundingClientRect(),r=b.closest('.adv-table-card').getBoundingClientRect();
       return t.left>=r.left-1&&t.right<=r.right+1;
     }),
     toolbar:rect(toolbar),rows,toggle:toggle?.checkVisibility()?toggle.textContent:null,
     overflow:document.documentElement.scrollWidth>document.documentElement.clientWidth};
 });
 const tableEvidence=()=>call(()=>[...document.querySelectorAll('.adv-table-scroll')].map(view=>{
   const tbl=view.querySelector('table'),last=tbl.rows[0].cells[tbl.rows[0].cells.length-1],r=view.getBoundingClientRect();
   const body=tbl.tBodies[0]?.rows[0]?.cells[0], cols=tbl.rows[0].cells.length;
   return {id:tbl.querySelector('.cell-editable').dataset.tbid,cols,available:view.clientWidth,excess:view.scrollWidth-view.clientWidth,
     lastClipped:last.getBoundingClientRect().right>r.right+1,tabStop:view.hasAttribute('tabindex'),
     size:parseFloat(getComputedStyle(body.querySelector('.cell-editable')).fontSize),
     pageOverflow:document.documentElement.scrollWidth-document.documentElement.clientWidth};
 }));
 const checkTables=async(label,desktop=true)=>{
   if(!adaptive)return;
   await settle();await sleep(35);
   const metrics=await tableEvidence();
   expect(metrics.length===8 && metrics.every(t=>!t.pageOverflow && t.tabStop===(t.excess>1)),label+': document or keyboard overflow '+JSON.stringify(metrics));
   const study=metrics.filter(t=>t.id.startsWith('historic-')&&t.cols<=8);
   expect(study.length===4&&study.every(t=>t.size>=14&&(!desktop||t.excess<=1&&!t.lastClipped)),label+': study table clipped or illegible '+JSON.stringify(metrics));
   const small=metrics.find(t=>t.id==='sample-small-table'), big=metrics.find(t=>t.id==='sample-wide-table'),
     dense=metrics.find(t=>t.id==='historic-reform-24'),token=metrics.find(t=>t.id==='unbroken');
   expect((!desktop||small.excess<=1&&token.excess<=1)&&big.excess>70&&dense.excess>70,label+': inappropriate compact or fallback size '+JSON.stringify(metrics));
   console.log(JSON.stringify({name:'adaptive tables',label,samples:metrics.map(t=>[t.id,t.available,t.excess,t.tabStop])}));
 };
 const checkNarrowTableWords=async label=>{
   await settle();
   const tables=await call(()=>[8,24].map(n=>{
     const view=document.querySelector('.adv-table-scroll .cell-editable[data-tbid=historic-reform-'+n+']').closest('.adv-table-scroll');
     const tbl=view.querySelector('table');
     const cells=[...tbl.querySelectorAll('th,td')], splitWords=[];
     for(const cell of cells){
       const text=cell.querySelector('.cell-editable').firstChild;
       for(const match of text.data.matchAll(/[А-Яа-яЁё]+/g)){
         const word=document.createRange();word.setStart(text,match.index);word.setEnd(text,match.index+match[0].length);
         if(word.getClientRects().length>1)splitWords.push(match[0]);
       }
     }
     return {cols:n,minWidth:Math.min(...cells.map(c=>c.getBoundingClientRect().width)),splitWords,
       local:view.scrollWidth-view.clientWidth,page:document.documentElement.scrollWidth-document.documentElement.clientWidth};
   }));
   expect(tables.every(t=>t.minWidth>=109&&!t.splitWords.length&&t.local>0&&!t.page),
     label+': narrow tables must keep readable words and local overflow '+JSON.stringify(tables));
   console.log(JSON.stringify({name:'readable narrow tables',label,tables}));
 };
 const visitNotes=async()=>{await subjectNotes();await find('#editor-canvas .note-editable');await settle()};
 const hasAll=(data,i,ids)=>ids.every(id=>data.rows[i].fullyVisible.includes(id));
 const margins=(data,part)=>({left:data[part].left,right:data.clientWidth-data[part].right});
 const balanced=(data,part)=>{const box=margins(data,part);return Math.abs(box.left-box.right)<=3};
 const centered=(data)=>['outer','work','header'].every(part=>balanced(data,part))&&
   Math.abs(data.work.left-data.noteStart)<=2&&Math.abs(data.subjectStart-data.noteStart)<=2&&
   Math.abs(data.context-data.noteStart)<=2;
 const inspectAside=(note,kind)=>({
   name:'desktop '+kind+' bounds',viewport:note.viewport,theme:note.theme,work:margins(note,'work'),
   frame:margins(note,'outer'),header:margins(note,'header'),editor:note.editor.width,prose:note.prose.width,
   outline:note.outline?.width,source:note.source?.width
 });
 await click('#continue');await find('#editor-canvas .note-editable');await settle();
 for(const w of [320,375,430]){
   await setViewport(w);
   for(const t of ['light','dark']){
     await theme(t);
     const data=await measure();
     expect(Math.abs(data.viewport-w)<=2&&data.coarse&&!data.overflow&&!data.toggle&&data.rows.every(r=>r.visible&&r.minTarget>=44)&&
       hasAll(data,0,['insert','undo','redo','assistant'])&&hasAll(data,1,['outline','search','collection']),
       'Mobile ordinary editing controls not fully accessible: '+JSON.stringify(data));
     const nav=await dock();
     expect(nav.buttons===(baseline?5:0)&&nav.home&&(baseline?nav.padding>=64:nav.padding<=24&&nav.homeLabel),
       'Only Notes should remove the physical dock and its idle gap: '+JSON.stringify(nav));
     if(w===375&&t==='light')await snapshot('mobile-light');
     console.log(JSON.stringify({name:'two direct mobile rows',viewport:w,theme:t,toolbarHeight:data.toolbar.height,
       rows:data.rows.map(r=>({width:r.width,minTarget:r.minTarget,visible:r.fullyVisible})),sharedToggle:false,nav}));
   }
 }
 await setViewport(320);await theme('light');
 await tap('.editor-toolbar [data-tool=search]');await find('#note-query');await click('#search-close');
 console.log('PASS trusted touch directly opens Search without changing panel mode.');
 // These are actual controls in the subject, not a programmatic click on a hidden global button.
 if(!baseline){
   expect(!await primaryAX(),'Global navigation is still exposed in the Notes accessibility tree.');
   await ev("document.querySelector('.ios-tabbar [data-nav=home]').focus()");
   expect(await ev("!document.activeElement?.matches('.ios-tabbar [data-nav]')"),'A hidden global button accepted focus.');
   for(const tab of ['plan','cards','tests']){
     await tap('[data-subtab='+tab+']');await find('[data-subtab='+tab+'].active');
     expect((await dock()).buttons===5&&await primaryAX(),'Plan/Cards/Tests did not restore navigation: '+tab);
     await tap('[data-subtab=notes]');await find('#editor-canvas');
     expect((await dock()).buttons===0,'Returning to Notes did not hide navigation: '+tab);
   }
   await click('[data-mode=read]');
   expect((await dock()).home&&(await dock()).buttons===0,'Ordinary reading lost top routes or exposed the dock.');
   await ev("document.querySelector('[data-tool=reader]').focus()");
   await key('Enter','Enter',13,'\r');await find('.reader-active');
   expect(await ev("document.querySelector('[data-tool=reader]').textContent.trim()==='Выйти'")&&(await dock()).buttons===0,
     'Fullscreen reader lost its explicit exit or displayed global navigation.');
   await key('Escape','Escape',27);await settle();
   expect(await ev("!document.querySelector('.reader-active')")&&(await dock()).home&&(await dock()).buttons===0,
     'Escape did not return to Notes with top navigation accessible.');
   await click('[data-mode=write]');await find('.editor-toolbar');
   // Present a real app status/update shape without needing an actual service-worker update.
   await call(()=>{
     const strip=document.querySelector('.ios-tabbar .sync-strip');
     const label=strip.querySelector('span'),button=strip.querySelector('button');
     strip.hidden=false;label.hidden=false;label.textContent='Условный статус';button.hidden=false;
   });await settle();
   const status=await dock();
   expect(status.buttons===0&&status.syncY>=20&&status.padding>=20&&!await primaryAX(),
     'A real status-only strip must retain its action without exposing global nav: '+JSON.stringify(status));
   await call(()=>{
     const strip=document.querySelector('.ios-tabbar .sync-strip');
     strip.hidden=true;strip.querySelector('span').textContent='';strip.querySelector('button').hidden=true;
   });
   await ev("document.getElementById('btn-back-home').focus()");await key('Enter','Enter',13,'\r');await find('.study-hero');
   expect((await dock()).buttons===5&&await primaryAX(),'Keyboard Home navigation did not restore global nav.');
   await visitNotes();
   console.log('PASS trusted touch Notes↔Plan/Cards/Tests; keyboard Home/fullscreen/Escape; hidden nav not focusable or in Chrome AX; independent status remains.');
 }
 // Very short viewport uses its compact affordance, representing height
 // constraints only. This is not a hardware/software keyboard emulation.
 await setViewport(375,300);
 await find('#view-root.notes-compact');
 let data=await measure();
 expect(data.compact&&data.toggle==='Ещё'&&data.rows[0].visible&&!data.rows[1].visible&&!data.overflow,'Wrong initial compact lane: '+JSON.stringify(data));
 if(!baseline)expect((await dock()).buttons===0,'Notes exposed dock in the compact viewport.');
 await theme('dark');
 expect((await measure()).compact&&await ev("document.getElementById('btn-back-home').checkVisibility()"),'Dark compact failed to retain local exit.');
 await theme('light');
 await ev("document.querySelector('.editor-toolbar .switch-tools').focus()");
 await key('Tab','Tab',9);
 expect(await ev("document.activeElement?.dataset.tool==='insert'"),'Hidden utilities or wrong key order in compact first lane.');
 await ev("document.querySelector('.editor-toolbar .switch-tools').focus()");
 await key('Enter','Enter',13,'\r');await settle();
 data=await measure();
 expect(data.toggle==='Назад'&&!data.rows[0].visible&&data.rows[1].visible,'Compact switch did not transfer to exact utility lane.');
 await key('Tab','Tab',9);
 expect(await ev("document.activeElement?.dataset.tool==='outline'"),'Hidden editing row accepted Tab after compact switch.');
 await setViewport(375);
 data=await measure();
 expect(!data.toggle&&data.rows.every(r=>r.visible),'Return to full mobile viewport retained hidden rows.');
 console.log('PASS 300px-height compact mode: genuine keyboard switch and only visible row reachable via Tab; restores both rows at full height.');
 if(!baseline){
   await call(()=>{
     const height=Math.round(innerHeight*.48);
     Object.defineProperty(visualViewport,'height',{value:height,configurable:true});
     document.querySelector('.note-editable[contenteditable=true]').focus({preventScroll:true});
     visualViewport.dispatchEvent(new Event('resize'));
   });await find('.notes-keyboard');
   const keyboard=await call(()=>{
     const view=document.querySelector('#view-root'),s=getComputedStyle(view);
     return {visible:Math.round(visualViewport.height),delta:innerHeight-Math.round(visualViewport.height),
       compensation:parseFloat(s.paddingBottom),dockHeight:parseFloat(s.getPropertyValue('--notes-dock'))};
   });
   expect(Math.abs(keyboard.compensation-keyboard.delta)<=4&&keyboard.dockHeight===0&&(await dock()).buttons===0,
     'Synthetic software keyboard lost space to the dock: '+JSON.stringify(keyboard));
   await call(()=>{
     delete visualViewport.height;
     document.activeElement?.blur();
     visualViewport.dispatchEvent(new Event('resize'));
   });await settle();
   console.log(JSON.stringify({name:'software-keyboard visualViewport simulation (not hardware)',...keyboard}));
 }
 // CSS pixel text stress explicitly targets control labels on actual 375px UI.
 await call(()=>{
   const s=document.createElement('style');s.id='synthetic-large-note-controls';
   s.textContent='.nb-work .editor-toolbar .tool-btn {font-size:26px !important;}';
   document.head.append(s);
 });
 await settle();
 const font=await ev("getComputedStyle(document.querySelector('.editor-toolbar [data-tool=insert]')).fontSize");
 data=await measure();
 if(font==='26px'){
   expect(!data.overflow&&data.rows.every(r=>r.visible&&r.scrollWidth>=r.width),'Large-text horizontal lanes are not reachable.');
   console.log('PASS synthetic 26px toolbar labels stay in horizontal strips without document overflow (not OS/iOS text zoom).');
 }else{
   console.log('SKIP large-text stress: browser did not report the injected 26px control size.');
 }
 await ev("document.getElementById('synthetic-large-note-controls').remove()");
 await call(async()=>{(await import('./src/store/db.js')).store.sideNoteTools=true;});await pageHome();await visitNotes();
 data=await measure();
 expect(data.rail&&!data.overflow&&data.rows.every(r=>r.visible&&r.minTarget>=44),
   'Explicit sidebar placement was changed or lost accessible targets.');
 await call(async()=>{(await import('./src/store/db.js')).store.sideNoteTools=false;});await pageHome();await visitNotes();
 if(!baseline){
   await setViewport(768,900,false);
   const tablet=await measure();expect(!tablet.overflow&&(await dock()).buttons===0,'Tablet Notes must still hide the dock and keep local flow.');
 }
 for(const w of [1280,1440,1918,1920]){
   await setViewport(w,812,false);
   for(const t of ['light','dark']){
     await theme(t);
     const note=await measure();
     await checkTables(w+' '+t+' write');
     const nav=await dock();
     expect(nav.buttons===(baseline?5:0)&&(baseline?nav.padding>=64:nav.padding<=24),
       'Desktop Notes dock wrong: '+JSON.stringify(nav));
     if(w===1440&&t==='light')await snapshot('1440-light');
     if(w===1920&&t==='dark')await snapshot('1920-dark');
     if(!baseline&&w===1440&&t==='light'){
       await click('[data-mode=read]');await settle();
       const read=await measure();await checkTables('1440 read');
       if(adaptive)expect(Math.abs(read.prose.width-918)<=1,'Desktop reading measure no longer matches v0053: '+read.prose.width);
       if(adaptive&&pngDir){
         await ev("document.querySelector('[data-tbid=historic-8]').closest('.adv-table-card').scrollIntoView({block:'center'})");await settle();
         await snapshot('1440-reading-eight-columns',false);
       }
       expect(read.small.width<read.prose.width*.6&&read.wideScroll>150&&!read.overflow,
         'Read-mode tables forced the content width: '+JSON.stringify(read));
       await click('[data-mode=write]');await settle();
       const table=await call(()=>{
         const e=document.querySelectorAll('.adv-table-scroll')[1];e.scrollIntoView({block:'center'});
         e.scrollLeft=0;const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};
       });
       await send('Input.dispatchMouseEvent',{type:'mouseWheel',...table,deltaX:420,deltaY:0});
       await sleep(120);
       const location=await call(()=>({local:document.querySelectorAll('.adv-table-scroll')[1].scrollLeft,page:window.scrollX}));
       expect(location.local>30&&location.page===0,'Wide table did not scroll locally under physical wheel: '+JSON.stringify(location));
       console.log(JSON.stringify({name:'desktop reading and trusted local wheel',readProse:read.prose.width,
         readSmallTable:read.small.width,...location}));
     }
     if(!baseline){
       await click('.editor-toolbar [data-tool=outline]');await find('.nb-work.with-outline');await settle();
       const outline=await measure();await checkTables(w+' '+t+' outline');
       expect(!outline.overflow&&outline.outline?.width>=140&&outline.prose.width>=780&&outline.wide.width<=outline.editor.width&&
         (v0050||centered(outline)),'Explicit outline did not preserve the main track and balanced combined workspace: '+JSON.stringify(outline));
       console.log(JSON.stringify(inspectAside(outline,'outline')));
       if(w===1920&&t==='dark'){
         await fixtureSource(()=>click('.nb-header [data-tool=source]'));
         await find('.nb-work.with-source.with-outline');await settle();
         const side=await measure();
         expect(!side.overflow&&side.source?.width>=240&&side.outline?.width>=140&&side.prose.width>=780&&
           (v0050||centered(side)),'Source + outline did not stay centered with usable content: '+JSON.stringify(side));
         console.log(JSON.stringify(inspectAside(side,'source + outline')));
         await click('.nb-source [data-tool=source]');await settle();
       }
       await click('.editor-toolbar [data-tool=outline]');await settle();
     }
     await pageHome();await settle();
     const dash=await call(()=>{
       const root=document.querySelector('.dashboard'),d=root.getBoundingClientRect(),g=root.querySelector('.dashboard-grid').getBoundingClientRect();
       return {left:Math.round(d.left),width:Math.round(d.width),grid:Math.round(g.width),viewport:innerWidth,
         overflow:document.documentElement.scrollWidth>document.documentElement.clientWidth};
     });
     const usefulHomeWidth=w<=1280?1090:w<=1440?1200:1270;
     const desktopLayout=baseline
       ? note.prose.width<750&&note.prose.left-note.editor.left>160&&note.small.width>note.prose.width+220
       : note.prose.width>=780&&note.prose.width<=940&&Math.abs(note.editor.left-note.noteStart)<=2&&
         Math.abs(note.context-note.noteStart)<=2&&Math.abs(note.subjectStart-note.noteStart)<=2&&
         note.prose.left-note.editor.left>=0&&note.prose.left-note.editor.left<=45&&Math.abs(note.small.left-note.prose.left)<=3&&
         note.small.width>=180&&note.small.width<note.prose.width*.6&&note.smallControlsFit&&note.wide.width<=note.editor.width&&note.wideScroll>150;
     const expectedCenter=baseline?true:v0050
       ? balanced(note,'outer')&&balanced(note,'header')&&margins(note,'work').right-margins(note,'work').left>=195
       : centered(note)&&balanced(note,'editor');
     expect(!dash.overflow&&dash.width>=usefulHomeWidth&&dash.width<w&&dash.grid>=dash.width-100&&desktopLayout&&expectedCenter&&!note.overflow,
       'Desktop group balance or useful widths failed: '+JSON.stringify({w,t,dash,note,workMargins:margins(note,'work')}));

     console.log(JSON.stringify({name:'desktop workspace',viewport:w,theme:t,home:dash.width,notesOuter:note.outer.width,nav,
       start:note.noteStart,workMargins:margins(note,'work'),frameMargins:margins(note,'outer'),headerMargins:margins(note,'header'),
       editor:note.editor,prose:note.prose,small:note.small,wide:note.wide,wideScroll:note.wideScroll}));
     await visitNotes();
   }
 }
 if(adaptive){
   await setViewport(1200,930,false);
   await click('.editor-toolbar [data-tool=outline]');await find('.nb-work.with-outline');
   for(const t of ['light','dark']){
     await theme(t);await checkTables('1200 '+t+' outline write');
     await click('[data-mode=read]');await find('.nb-read');await checkTables('1200 '+t+' outline read');
     await click('[data-mode=write]');await find('.nb-write');
   }
   await click('.nb-outline [data-tool=outline]');await settle();
   for(const w of [375,640]){
     await setViewport(w);await checkTables(w+' mobile',false);await checkNarrowTableWords(w+' write');
     await click('[data-mode=read]');await find('.nb-read');await checkNarrowTableWords(w+' read');
     await click('[data-mode=write]');await find('.nb-write');
   }
   // 1440 physical pixels at a 200% zoom equivalent. This checks CSS reflow, not an OS setting.
   await send('Emulation.setTouchEmulationEnabled',{enabled:false});
   await send('Emulation.setDeviceMetricsOverride',{width:720,height:450,deviceScaleFactor:2,mobile:false});
   await checkTables('720 CSS px double pixel ratio',false);await checkNarrowTableWords('720 CSS px double pixel ratio');
   await setViewport(1440,812,false);await click('[data-mode=read]');await find('.nb-read');await checkTables('1440 keyboard');
   const keyboard=await call(()=>{
     const view=document.querySelector('[data-tbid=sample-wide-table]').closest('.adv-table-card').querySelector('.adv-table-scroll');
     view.scrollIntoView({block:'center'});view.focus({preventScroll:true});view.scrollLeft=0;return document.activeElement===view;
   });
   await key('ArrowRight','ArrowRight',39);await sleep(300);
   const local=await ev("document.querySelector('[data-tbid=sample-wide-table]').closest('.adv-table-card').querySelector('.adv-table-scroll').scrollLeft");
   expect(keyboard&&local>0&&await ev('scrollX===0'),'Wide fallback must scroll by keyboard without moving the page.');
   await click('[data-mode=write]');await settle();
 }
 if(!baseline&&!v0050){
   // Capture each invocation but let the browser create and run its real Animation.
   await call(()=>{
     const actual=Element.prototype.animate;
     window.panelMotion=[];
     Element.prototype.animate=function(...args){
       const animation=actual.apply(this,args);window.panelMotion.push({target:this,animation});return animation;
     };
     window.restorePanelMotion=()=>{Element.prototype.animate=actual;delete window.restorePanelMotion;};
   });
   const motions=()=>call(()=>window.panelMotion.splice(0).filter(x=>x.animation.id==='notes-panel-enter').map(({target,animation})=>{
     const frames=animation.effect.getKeyframes();
     return {panel:target.className,duration:animation.effect.getTiming().duration,
       transform:frames[0].transform||null,opacity:frames[0].opacity,
       scope:!(target.closest('#editor-canvas,.editor-shell')||target.matches('#view-root,.page-container'))};
   }));
   const opening=async (panel,moves)=>{const a=await motions();expect(a.length===1&&a[0].panel===panel&&a[0].scope&&
     a[0].duration>=100&&a[0].duration<=180&&Number(a[0].opacity)>0&&Number(a[0].opacity)<1&&
     Boolean(a[0].transform)===moves,'Unexpected Notes panel animation: '+JSON.stringify(a));return a[0];};
   const media=async value=>{await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value}]});await settle()};
   const enter=async selector=>{
     await find(selector);await ev('document.querySelector('+JSON.stringify(selector)+').focus()');
     await key('Enter','Enter',13,'\r');
   };
   await setViewport(1440,812,false);await media('no-preference');
   const outlineBtn='.editor-toolbar [data-tool=outline]',sourceBtn='.nb-header [data-tool=source]';
   await enter(outlineBtn);await find('.nb-outline');
   const outlineMotion=await opening('nb-outline',true);
   await click('[data-mode=read]');await find('.nb-outline');
   expect((await motions()).length===0,'Open outline reanimated during an ordinary redraw.');
   await click('[data-mode=write]');await settle();
   expect((await motions()).length===0,'An ordinary mode change acquired panel motion.');
   await fixtureSource(()=>enter(sourceBtn));await find('.nb-source');
   const sourceMotion=await opening('nb-source',true);
   await click('.nb-source [data-tool=source]');await click(outlineBtn);
   expect((await motions()).length===0&&!await ev("Boolean(document.querySelector('.nb-source,.nb-outline'))"),
     'Closing Notes panels must remain immediate.');
   await media('reduce');
   await enter(outlineBtn);await find('.nb-outline');
   await fixtureSource(()=>enter(sourceBtn));await find('.nb-source');
   expect((await motions()).length===0,'Reduced motion did not disable desktop Notes panel effects.');
   await click('.nb-source [data-tool=source]');await click(outlineBtn);
   await setViewport(375);await media('no-preference');await theme('dark');
   const draftBtn='.nb-header [data-tool=scratch]',draftBox='.nb-scratch textarea';
   await tap(draftBtn);await find(draftBox);
   const draftMotion=await opening('nb-scratch',false);
   expect(await ev("document.activeElement?.matches('.nb-scratch textarea')"),
     'Opening Draft must focus the textarea immediately.');
   await send('Input.insertText',{text:'Проверка черновика'});
   expect(await ev("document.querySelector('.nb-scratch textarea').value==='Проверка черновика'"),
     'Opening Draft swallowed input.');
   await click('.nb-scratch [data-close]');
   await media('reduce');await tap(draftBtn);await find(draftBox);
   expect((await motions()).length===0&&await ev("document.activeElement?.matches('.nb-scratch textarea')&&document.activeElement.value==='Проверка черновика'"),
     'Reduced-motion Draft must still focus and keep the student text.');
   await click('.nb-scratch [data-close]');await media('no-preference');
   await ev('Element.prototype.animate=undefined');
   try{
     await tap(draftBtn);await find(draftBox);
     expect(await ev("document.activeElement?.matches('.nb-scratch textarea')"),'Without animation support Draft did not open and focus normally.');
   }finally{await ev('window.restorePanelMotion?.()')}
   console.log(JSON.stringify({name:'trusted Notes panel effects only with motion enabled',outlineMotion,sourceMotion,draftMotion,
     reducedMotion:0,replayAfterRedraw:0,closeImmediate:true,alreadyFocusedDraft:true,unsupportedOpens:true}));
 }
 expect(beforeTag===fs.readFileSync(path.join(root,'sw.js'),'utf8').match(/^const VERSION = '([^']+)'/m)?.[1],
   'Integration assets changed during test; rerun.');
 console.log('PASS '+(baseline?'v0049 comparison baseline':v0050?'v0050 comparison baseline: desktop asymmetry reproduced':'centered responsive Notes workspace and unaffected desktop Home')+' in actual Chrome on synthetic data.');
 }catch(e){console.error(e.message);process.exitCode=1}
 finally{
 server.close();server.closeAllConnections();
 if(send&&sock?.readyState===1){try{sock.send(JSON.stringify({id:++seq,method:'Browser.close'}));await sleep(500)}catch{}sock.close()}
 if(chromeProc&&chromeProc.exitCode===null){chromeProc.kill();await sleep(350)}
 const safePrefix=path.resolve(os.tmpdir())+path.sep+'focus-dot-notes-responsive-';if(path.resolve(profile).startsWith(safePrefix)&&path.dirname(profile)===os.tmpdir()){try{fs.rmSync(profile,{recursive:true,force:true,maxRetries:4,retryDelay:200})}catch{console.warn('Disposable profile could not be removed.')}}
 }
})();
