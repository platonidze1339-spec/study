// Run from the project root: node supabase/onboarding-status.test.mjs
// FOCUS_ONBOARDING_BASELINE=1 records the unmodified journey for comparison.
import {spawn} from 'node:child_process';
import {createServer} from 'node:http';
import {mkdtempSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {resolve,extname,sep} from 'node:path';
import {once} from 'node:events';

async function exercise(baseline) {
  const wait = ms => new Promise(resolve => setTimeout(resolve,ms));
  const assert = (ok,note) => {if (!ok) throw Error(note);};
  const get = selector => document.querySelector(selector);
  const until = async selector => {
    for(let i=0;i<150 && !get(selector);i++) await wait(30);
    assert(get(selector),selector+' missing');
    return get(selector);
  };
  const observations={};
  const originalFetch=window.fetch;
  window.WebSocket=undefined;
  const stats={signIns:0,deviceChecks:0};
  let revision=0;
  window.fetch=async (url,options={})=>{
    const route=new URL(url,location.href);
    if(route.origin===location.origin) return originalFetch(url,options);
    if(route.pathname==='/auth/v1/token' && route.searchParams.get('grant_type')==='password'){
      stats.signIns++;
      const {email,password}=JSON.parse(options.body);
      if(email!=='learner@example.test' || password!=='not-a-real-password')return Response.json({}, {status:400});
      return Response.json({user:{id:'local-fresh-learner',email},access_token:'local-fixture',expires_at:9999999999});
    }
    if(route.pathname==='/rest/v1/rpc/focus_claim_device'){
      stats.deviceChecks++;
      return Response.json('ok');
    }
    if(route.pathname==='/rest/v1/study_backups'){
      if(options.method==='POST') revision++;
      return Response.json(revision ? [{revision}] : []);
    }
    if(route.pathname==='/rest/v1/rpc/study_patch') return Response.json(++revision);
    return Response.json([], {status:404});
  };
  async function report(payload){
    await originalFetch('/result',{method:'POST',body:JSON.stringify(payload)});
  }
  try {
    const {store}=await import('/src/store/db.js');
    const {idb}=await import('/src/store/idb.js');
    const login=await until('#study-login');
    assert(!get('[data-nav]'),'fresh visit requires existing account');
    observations.loginRequired=true;
    login.elements.email.value='learner@example.test';
    login.elements.password.value='not-a-real-password';
    login.requestSubmit();
    const profile=await until('#study-profile');
    const next=get('[data-next]'), back=get('[data-back]'), details=get('[data-details]');
    const course=get('[data-course]');
    assert(!store.workspace.student?.name,'fixture starts with a genuinely blank profile');
    assert(profile.querySelectorAll('input[type=checkbox]:checked').length===0,'fresh subjects are not silently preselected');
    assert(innerWidth===375,'fixture is mobile width');
    const fields=['studentName','school','grade'].map(name=>profile.elements[name]);
    observations.hiddenProfileFieldsDisabled=fields.every(field=>field.disabled);
    if(!baseline) assert(observations.hiddenProfileFieldsDisabled,'hidden required fields do not validate in step one');
    next.click();
    assert(details.hidden && get('#study-profile [role=alert]').textContent,'one subject is required');
    profile.querySelector('[name=exam][value=oge]').click();
    course.querySelector('input[type=checkbox]').click();
    next.focus();
    next.click();
    assert(!details.hidden,'exactly one subject permits step two');
    observations.profileHeadingFocused=details.querySelector('h1')===document.activeElement;
    observations.selectionSummary=get('[data-course-summary]')?.textContent.trim() || null;
    if(!baseline) {
      assert(observations.profileHeadingFocused,'forward focus moves to the heading');
      assert(/ОГЭ/.test(observations.selectionSummary) && /1/.test(observations.selectionSummary),'chosen exam and subject count are visible');
    }
    observations.requiredFields=fields.filter(field=>field.required).map(field=>field.name);
    assert(observations.requiredFields.length===3,'profile requirement is unchanged');
    profile.requestSubmit();
    assert(!get('[data-nav]') && fields[0].validity.valueMissing,'blank profile cannot leave onboarding');
    fields[0].value='  ';
    fields[1].value='Школа-тест';
    fields[2].value='9А';
    profile.requestSubmit();
    assert(!get('[data-nav]') && get('#study-profile [role=alert]').textContent,'spaces are not a valid name');
    if(!baseline) assert(document.activeElement===fields[0],'invalid trimmed field receives focus');
    fields[0].value='Саша-тест';
    back.click();
    assert(details.hidden && course.querySelectorAll('input[type=checkbox]:checked').length===1,'Back keeps subjects');
    if(!baseline) assert(course.querySelector('h1')===document.activeElement,'Back focuses study selection heading');
    next.click();
    assert(fields[0].value==='Саша-тест' && fields[1].value==='Школа-тест' && fields[2].value==='9А','Back keeps all profile inputs');
    profile.requestSubmit();
    await until('[data-nav=home]');
    assert(store.workspace.student?.name==='Саша-тест' && store.workspace.student.grade==='9А','required profile saved');
    assert((await idb.getWorkspace('personal')).student.name==='Саша-тест','profile persisted to fixture IndexedDB');
    assert(store.isOge && store.getSubjects().length===1,'one OGE subject saved in the selected workspace');
    assert(stats.signIns===1 && stats.deviceChecks>0,'synthetic sign-in and device gate exercised');
    observations.profileCompleted=true;
    const cta=get('#continue') || get('#start-plan');
    assert(cta && cta.textContent.trim(),'first CTA after fresh profile');
    observations.firstAction=cta.textContent.trim();
    const planAction=get('#hero-plan') || cta;
    assert(/план/i.test(planAction.textContent),'the plan remains reachable after fresh profile');
    observations.planAction=planAction.textContent.trim();
    planAction.click();
    await until('#btn-empty-plan-add');
    observations.firstPlanReached=true;

    const {showToast,openModal}=await import('/src/utils/helpers.js');
    const visual=get('#toast-root');
    const main=get('#toast-status');
    observations.mainStatusPresent=!!main;
    observations.visualHiddenFromAT=visual.getAttribute('aria-hidden')==='true';
    if(!baseline) {
      assert(main?.getAttribute('role')==='status' && main.getAttribute('aria-atomic')==='false' &&
        main.getAttribute('aria-relevant')==='additions','persistent polite root only announces additions');
      assert(observations.visualHiddenFromAT,'visual toast hidden from AT duplicate route');
      const observed=[];
      const observer=new MutationObserver(records=>records.forEach(record=>
        record.addedNodes.forEach(node=>observed.push(node.textContent))));
      observer.observe(main,{childList:true});
      showToast('Сохранено');showToast('Сохранено');
      await wait(50);
      observer.disconnect();
      assert(observed.join('|')==='Сохранено|Сохранено','identical consecutive feedback uses two addition events');
      assert(visual.children.length===main.children.length && main.children.length===2,'two visuals and one live announcement each');
      let close;
      openModal((sheet,end)=>{close=end;sheet.innerHTML='<h3>Локальный тест</h3><button>Продолжить</button>';});
      const local=get('#modal-root dialog[open] [data-toast-status]');
      assert(local?.getAttribute('role')==='status' && local.childElementCount===0,'per-dialog status already exists');
      showToast('В открытом окне');
      assert(local.textContent==='В открытом окне' && !main.textContent.includes('В открытом окне'),'dialog feedback routed once inside the modal');
      close();
      assert(!local.isConnected && main.isConnected,'closing dialog leaves main announcer intact');
      showToast('После диалога');
      assert(main.textContent.includes('После диалога'),'routing returns to main after close');
      await wait(2800);
      assert(visual.childElementCount===0 && main.childElementCount===0,'visual and spoken toast nodes expire');
      observations.toastLifecycleVerified=true;
    }
    await report({ok:true,observations});
  } catch(error) {
    await report({ok:false,error:error.message,observations});
  }
}

const root=process.cwd();
const baseline=process.env.FOCUS_ONBOARDING_BASELINE==='1';
let finish;
const report=new Promise(resolveReport=>finish=resolveReport);
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.png':'image/png'};
const server=createServer((req,res)=>{
  res.setHeader('Content-Security-Policy',"connect-src 'self'; worker-src 'none'; frame-src 'self'");
  if(req.url==='/result'){
    let body='';
    req.on('data',part=>body+=part);
    req.on('end',()=>{res.end('ok');finish(JSON.parse(body));});
    return;
  }
  if(req.url==='/'){
    res.setHeader('Content-Type','text/html');
    res.end('<body style="margin:0"><iframe width="375" height="800" style="border:0" src="/fixture"></iframe>');
    return;
  }
  const route=new URL(req.url,'http://127.0.0.1').pathname;
  const file=resolve(root,'.'+(route==='/fixture'?'/index.html':route));
  if(!file.startsWith(root+sep) || !/^\/(?:fixture$|manifest\.webmanifest$|(?:src|styles|assets|content)\/)/.test(route)){
    res.writeHead(404).end();
    return;
  }
  try{
    let data=readFileSync(file);
    if(route==='/fixture') data=data.toString().replace('</body>','<script type="module">('+exercise.toString()+')('+baseline+')</script></body>');
    res.setHeader('Content-Type',(mime[extname(file)] || 'application/octet-stream')+'; charset=utf-8');
    res.end(data);
  }catch{res.writeHead(404).end();}
});

server.listen(0,'127.0.0.1');
await once(server,'listening');
const chrome=spawn(process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',[
  '--headless','--disable-gpu','--disable-background-networking','--no-first-run','--no-default-browser-check',
  '--user-data-dir='+mkdtempSync(resolve(tmpdir(),'focus-onboarding-test-')),
  'http://127.0.0.1:'+server.address().port
],{windowsHide:true,stdio:'ignore'});
chrome.once('error',error=>finish({ok:false,error:error.message}));
const timer=setTimeout(()=>finish({ok:false,error:'Chrome test timed out'}),30000);
try{
  const result=await report;
  console.log(JSON.stringify({baseline,...result}));
  if(!result.ok) process.exitCode=1;
}finally{
  clearTimeout(timer);
  chrome.kill();
  server.close();
  server.closeAllConnections();
}
