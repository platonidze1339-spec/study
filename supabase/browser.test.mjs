// Run against an isolated Chrome profile and a random loopback origin.
import {spawn} from 'node:child_process';
import {createServer} from 'node:http';
import {readFileSync, mkdtempSync, existsSync} from 'node:fs';
import {resolve, extname, sep} from 'node:path';
import {tmpdir} from 'node:os';
import {once} from 'node:events';

async function exercise(width) {
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const assert = (ok, message) => { if (!ok) throw Error(message); };
  try {
    const {store} = await import('./src/store/db.js');
    const {idb} = await import('./src/store/idb.js');
    const until = async selector => {
      for (let i=0;i<150 && !document.querySelector(selector);i++) await wait(30);
      assert(document.querySelector(selector), selector + ' missing: ' + document.body.innerText.slice(0,200));
      return document.querySelector(selector);
    };
    const originalFetch = window.fetch;
    window.WebSocket = undefined;
    const {requestStudyAI} = await import('./src/store/supabase.js');
    const switching = sessionStorage.getItem('switch-test');
    let revision = 0;
    let deviceResult = 'limit', browserKey, revoked = 0;
    const firstId='openai/gpt-6-luna', secondId='openai/gpt-5.6-sol';
    const oldKey='study.ai.model.https://ozqjetdcpgzoeprgsjvg.supabase.co.tester';
    localStorage.setItem(oldKey,'2|discarded');
    let models = [firstId,secondId];
    window.fetch = async (url, options) => {
      if (String(url).includes('/auth/v1/token?grant_type=password')) {
        const {email,password} = JSON.parse(options.body);
        return password === 'test-pass' && email === (switching ? 'second@example.com' : 'test@example.com') ?
          Response.json({user:{id:switching ? 'second' : 'tester',email},access_token:'browser-test',expires_at:9999999999}) :
          Response.json({msg:'Invalid login credentials'},{status:400});
      }
      if (String(url).endsWith('/rpc/focus_claim_device')) {
        const key = JSON.parse(options.body).device_key;
        assert(key && (!browserKey || browserKey === key),'stable device key');
        browserKey = key;
        return Response.json(deviceResult);
      }
      if (String(url).includes('/auth/v1/logout')) {
        revoked++;
        return new Response(null,{status:204});
      }
      if (String(url).includes('/rest/v1/study_backups')) {
        if (options.method === 'POST') revision++;
        return Response.json(revision ? [{revision}] : []);
      }
      if (String(url).endsWith('/rpc/study_patch')) return Response.json(++revision);
      if (!String(url).endsWith('/functions/v1/generate')) return originalFetch(url, options);
      assert(options.headers.Authorization === 'Bearer browser-test', 'AI authorization');
      const body = JSON.parse(options.body);
      return Response.json(body.action === 'models' ? {models,provider:'proxyapi',defaultModel:firstId} :
        {content:body.model});
    };
    const selector = () => document.querySelector('#study-model');
    const waitForModels = async () => {
      for (let i=0; i<100 && document.querySelector('#study-ai button').disabled; i++) await wait(20);
    };
    const login = await until('#study-login');
    if (switching) {
      deviceResult = 'ok';
      assert(!store.workspace.student?.name && !await idb.getMedia('img1'), 'old profile or media');
      assert(!localStorage.getItem('focus.notes.test') && !localStorage.getItem('focus_ios_study_pwa_v1_personal'), 'old drafts');
      assert(localStorage.getItem('unrelated')==='keep', 'unrelated storage');
      login.elements.email.value='second@example.com';
      login.elements.password.value='test-pass';
      login.requestSubmit();
      await until('#study-profile');
      assert(browserKey === switching && !store.workspace.student?.name && !store.workspace.oge, 'clean second account');
      await fetch('/result', {method:'POST', body:'PASS'});
      return;
    }
    if (window===window.top) {
      const installBox = await until('#install-focus[open]');
      const installAction = installBox.querySelector('[data-install-action]');
      const installLink = await until('[data-install-focus]');
      installBox.style.width='min(347px,calc(100% - 28px))';
      for (const theme of ['dark','light']) {
        document.documentElement.dataset.theme=theme;
        assert(installBox.scrollWidth===installBox.clientWidth,'install dialog fits '+theme);
      }
      if (installAction.textContent==='Как установить') {
        installAction.click();
        assert(!installBox.querySelector('ol').hidden && installBox.querySelectorAll('li').length>=2,'manual steps');
      }
      installBox.querySelector('[data-install-later]').click();
      for (let i=0;i<50 && !localStorage.getItem('focus.install.after');i++) await wait(20);
      assert(!installBox.open && Number(localStorage.getItem('focus.install.after'))>Date.now(),'snooze install');
      installLink.click();
      let prompted=0;
      const offer = Object.assign(new Event('beforeinstallprompt',{cancelable:true}),{
        prompt:async()=>{prompted++;},userChoice:Promise.resolve({outcome:'accepted'})
      });
      window.dispatchEvent(offer);
      assert(installBox.open && offer.defaultPrevented && installAction.textContent==='Установить','native install offer');
      installAction.click();
      await wait(20);
      assert(prompted===1 && !installBox.open && !installLink.offsetWidth,'hide after install');
    }
    const checkLayout = () => {
      const shell = document.querySelector('#app');
      shell.style.width='375px';
      for (const theme of ['dark','light']) {
        document.documentElement.dataset.theme=theme;
        assert(shell.scrollWidth<=375 && [...shell.querySelectorAll('label,input,button')].every(el=>
          el.scrollWidth<=el.clientWidth+1 && el.getBoundingClientRect().right<=shell.getBoundingClientRect().right+1),
          '375px layout '+theme+' '+shell.dataset.welcome);
      }
      shell.style.width='';
    };
    checkLayout();
    const loginHelp = document.getElementById(login.getAttribute('aria-describedby'));
    assert(loginHelp?.checkVisibility() && loginHelp.textContent.includes('существующий аккаунт'), 'existing-account help');
    const resetButton = document.querySelector('[data-clear-device]');
    const resetDetails = resetButton.closest('details');
    const resetSummary = resetDetails?.querySelector('summary');
    assert(resetSummary && !resetDetails.open && !resetButton.checkVisibility(), 'reset starts collapsed');
    resetSummary.click();
    assert(resetDetails.open && resetButton.checkVisibility(), 'reset reachable on demand');
    checkLayout();
    const previousConfirm = window.confirm;
    let cancelCount = 0;
    try {
      window.confirm = () => { cancelCount++; return false; };
      resetButton.click();
      assert(cancelCount === 1 && login.isConnected, 'cancel reset preserves login');
    } finally { window.confirm = previousConfirm; }
    resetSummary.click();
    assert(!resetDetails.open && !resetButton.checkVisibility(), 'reset closes again');
    assert(!document.querySelector('[data-nav]'),'login required');
    login.elements.email.value='test@example.com';
    login.elements.password.value='wrong';
    login.requestSubmit();
    await until('#study-login [role=alert]:not(:empty)');
    const previous = await idb.getWorkspace('personal');
    previous.subjects[2].topics.push({id:'preserved',title:'Тема'});
    previous.profile.studySubjectId = previous.profile.lastSubjectId = 'history';
    await idb.saveWorkspace('personal',previous);
    login.elements.password.value='test-pass';
    login.requestSubmit();
    await until('#study-login [role=alert]:not(:empty)');
    assert(login.innerText.includes('Лимит устройств') && !revision && revoked===1,'device limit before sync');
    deviceResult='ok';
    login.requestSubmit();
    const profile = await until('#study-profile');
    checkLayout();
    const checked = profile.querySelectorAll('[type=checkbox]:checked');
    assert(checked.length===4,'initial subjects');
    checked.forEach(box=>box.click());
    profile.querySelector('[data-next]').click();
    assert(profile.querySelector('[role=alert]').textContent,'subjects required');
    profile.querySelector('[value=oge]').click();
    assert(profile.innerText.includes('Математика'),'OGE subjects');
    for (const i of [0,1,4]) profile.querySelectorAll('[type=checkbox]')[i].click();
    profile.querySelector('[data-next]').click();
    profile.querySelector('[data-back]').click();
    profile.querySelector('[value=ege]').click();
    assert(!profile.querySelectorAll('[type=checkbox]:checked').length,'ЕГЭ unchecks survive ОГЭ selection');
    profile.querySelector('[value=oge]').click();
    assert(profile.querySelectorAll('[type=checkbox]:checked').length===3,'ОГЭ selection survives return');
    profile.querySelector('[value=ege]').click();
    for (const i of [0,1,4]) profile.querySelectorAll('[type=checkbox]')[i].click();
    profile.querySelector('[data-next]').click();
    checkLayout();
    profile.elements.studentName.value='Тест';
    profile.elements.school.value='Школа';
    profile.elements.grade.value='11Б';
    profile.requestSubmit();
    (await until('[data-nav=settings]')).click();
    assert(store.mode==='personal' && store.workspace.student.grade==='11Б' &&
      store.getSubjects().length===3 && store.getSubject('informatics'),'personal profile');
    assert(document.querySelector('#cloud'),'settings');
    await waitForModels();
    assert(selector().value === firstId && !selector().disabled, 'default model');
    assert(localStorage.getItem(oldKey) === null, 'previous preference removed');
    assert(selector().options[0].text === 'GPT-6 Luna', 'friendly name');
    assert(await requestStudyAI('test',new AbortController().signal) === firstId, 'explicit default ID');
    selector().value = secondId;
    selector().dispatchEvent(new Event('change'));
    document.querySelector('[data-nav=home]').click();
    document.querySelector('[data-nav=settings]').click();
    await waitForModels();
    assert(selector().value === secondId, 'saved model');
    assert(await requestStudyAI('test',new AbortController().signal) === secondId, 'generation model');
    models = [firstId];
    document.querySelector('#study-ai button').click();
    await waitForModels();
    assert(!selector().disabled && !selector().value, 'removed model must be reselected');
    selector().value = firstId;
    selector().dispatchEvent(new Event('change'));
    assert(await requestStudyAI('test',new AbortController().signal) === firstId, 'switch back');
    deviceResult='reset';
    document.querySelector('#cloud [value=sync]').click();
    const repeat = await until('#study-login');
    assert(revoked===2,'reset clears the session');
    deviceResult='ok';
    repeat.elements.email.value='test@example.com';
    repeat.elements.password.value='test-pass';
    repeat.requestSubmit();
    (await until('[data-nav=settings]')).click();
    assert(store.workspace.student.name==='Тест','repeat login');
    document.querySelector('#cloud [value=logout]').click();
    const again = await until('#study-login');
    window.confirm = () => false;
    document.querySelector('[data-clear-device]').click();
    assert(store.workspace.student.name==='Тест','cancel clearing');
    again.elements.email.value='test@example.com';
    again.elements.password.value='test-pass';
    again.requestSubmit();
    (await until('[data-nav=settings]')).click();
    assert(!store.getSubject('history') && !store.state.profile.studySubjectId &&
      store.state.profile.lastSubjectId==='russian','removed selection');
    document.querySelector('[data-restore-subject]').click();
    await idb.flush();
    assert(store.getSubject('history').topics[0].id==='preserved','restore hidden plan');
    const toggle = document.querySelector('#toggle-sync-strip');
    assert(!toggle.checked && document.querySelector('.sync-strip').hidden,'quiet status by default');
    toggle.click();
    assert(!document.querySelector('.sync-strip').hidden, 'status can be enabled');
    toggle.click();
    assert(document.querySelector('.sync-strip').hidden, 'status should hide');
    assert(await store.setAppMode('personal'), 'switch');
    assert(!store.idbFallbackActive, 'IndexedDB');
    assert(document.querySelector('.sync-strip').hidden, 'status after render');
    store.report('Test failure', true);
    assert(!document.querySelector('#save-warning').hidden, 'errors must remain visible');
    store.report('OK');
    document.querySelector('#toggle-sync-strip').click();
    assert(!document.querySelector('.sync-strip').hidden, 'status should return');
    const find = sel=>document.querySelector(sel);
    const click = sel=>{assert(find(sel),'missing '+sel);find(sel).click();};
    click('[data-exam="ОГЭ"]');
    assert(store.isOge && store.getSubject('math').name==='Математика','OGE workspace');
    click('[data-nav=subject]');
    click('#plan-ai');
    assert(find('#plan-text').value.includes('ОГЭ') && !find('#plan-text').value.includes('ЕГЭ'),'OGE plan');
    click('#active-modal-backdrop');
    click('[data-nav=mocks]');
    assert(find('[data-summary]').textContent.includes('38'),'OGE Russian max');
    click('[data-config]');
    assert(find('[data-setting=partScope]').options.length===4,'Russian has three parts');
    const selectSubject=find('[data-mock-subj]');
    selectSubject.value='math';
    selectSubject.dispatchEvent(new Event('change'));
    assert(find('[data-summary]').textContent.includes('31'),'OGE math max');
    click('[data-create-mock]');
    click('[data-create="1"]');
    const prompt=find('[data-preview] textarea').value;
    assert(prompt.includes('ОГЭ № 25') && !prompt.includes('ЕГЭ'),'OGE mock prompt');
    click('#active-modal-backdrop');
    store.state.mistakes.push({subjectId:'math',question:{ogeNumber:'7'}});
    click('[data-mocks-subtab=variants]');
    click('[data-trouble="7"]');
    assert(find('[data-number]').textContent.includes('№7'),'jump to problematic task');
    store.state.mistakes.pop();
    click('[data-mocks-subtab=drills]');
    click('[data-number]');
    assert(document.querySelectorAll('[data-pick-task-num]').length===25,'math drills');
    click('[data-close]');
    click('[data-mocks-subtab=stats]');
    click('#btn-add-mock');
    find('#mk-primary').value=22;
    find('#mk-primary').dispatchEvent(new Event('input'));
    find('#mk-component').value=2;
    click('#mk-save');
    assert(store.getMockExams('math')[0].secondaryScore===5,'OGE grade');
    assert(!find('.mock-results').textContent.includes('100'),'OGE graph');
    await idb.flush();
    const backup=await store.exportFullBackupJson();
    assert(JSON.parse(backup).workspace.oge.mockExams.length===1,'OGE export');
    click('[data-nav=home]');
    click('[data-nav=settings]');
    click('[data-exam="ЕГЭ"]');
    assert(!store.getMockExams().length && store.getSubject('math').maxPrimary===32,'separate EGE');
    await store.importFullBackupJson(backup);
    assert(store.isOge && store.getMockExams().length===1,'restore both exams');
    click('[data-exam="ЕГЭ"]');
    await idb.flush();
    const second = new idb.constructor();
    const stale = await second.getWorkspace('personal');
    store.state.profile.dailyGoalMinutes = 155;
    store.save(true, true);
    await idb.flush();
    let rejected = false;
    try { await second.saveWorkspace('personal', stale); }
    catch (error) { rejected = error.name === 'VersionError'; }
    assert(rejected, 'stale write was accepted');
    await idb.saveMedia('img1', new Blob(['xyz'], {type:'image/jpeg'}));
    store.state.notesByTopic.demo = {blocks:[{mediaId:'img1'}]};
    await store.commitToIndexedDb();
    const raw = await store.exportFullBackupJson();
    assert(JSON.parse(raw).media.img1.endsWith('eHl6'), 'image export');
    await store.resetCurrentWorkspace();
    assert(store.workspace.student.name==='Тест','course reset keeps student');
    await store.importFullBackupJson(raw);
    assert(store.state.profile.dailyGoalMinutes === 155, 'restore');
    const ids = [];
    for (let i=0; i<5; i++) ids.push(await store.createManualSnapshot());
    const snapshots = await store.listSnapshots();
    assert(snapshots.length === 2 && snapshots[0].id === ids[4] && snapshots[1].id === ids[3], 'rotation');
    assert(!await idb.getSnapshotPayload(ids[2]), 'old snapshot removed');
    for (let i=0; i<25; i++) {
      store.state.profile.dailyGoalMinutes++;
      await store.commitToIndexedDb();
    }
    await store.autoSnapshot();
    assert((await store.listSnapshots())[0].id === ids[4], 'rapid saves throttled');

    const historyIndex=store.getSubjects().findIndex(s=>s.id==='history');
    store.ensureTopicNote('preserved','Тема');
    const sample={subjectId:'history',topicId:'preserved',testId:'sample'};
    store.state.customTests.push({...sample,id:'sample',title:'Проверка',questions:[{id:'one',type:'text',prompt:'Год?',answer:'2000'}]});
    store.state.testAttempts.unshift({...sample,pct:60},{...sample,pct:100});
    assert(window===window.top || innerWidth===width,'viewport '+innerWidth);
    const fits=label=>assert(document.documentElement.scrollWidth<=innerWidth+1,label+' overflow at '+innerWidth);
    for(const palette of ['dark','light']){
      document.documentElement.dataset.theme=palette;
      click('[data-nav=home]');
      fits('home');
      click('[data-subject="'+historyIndex+'"]');
      assert(find('.topic-score')?.textContent.includes('80%'),'topic average');
      fits('plan');
      click('[data-subtab=notes]');
      fits('notes');
      if(innerWidth<=640){
        const visible=s=>Boolean(find(s)?.offsetWidth), insert='[data-tool=insert]', search='[data-tool=search]';
        if(find('.notes-compact')){
          assert(visible('.switch-tools')&&visible(insert)&&!visible(search),'compact initial tools');
          click('.switch-tools');
          assert(visible(search)&&!visible(insert),'compact secondary tools');
          click('.switch-tools');
          assert(visible(insert)&&!visible(search),'compact return to editing tools');
        }else{
          assert(!visible('.switch-tools')&&visible(insert)&&visible(search),'ordinary mobile tools in both strips');
          assert(visible('[data-tool=outline]')&&visible('[data-tool=collection]'),'ordinary mobile navigation tools');
        }
      }
      click('[data-subtab=cards]');
      fits('cards');
      click('#btn-back-home');
      click('#continue');
      assert(find('[data-subtab=cards].active'),'resume cards');
      click('[data-subtab=tests]');
      fits('tests');
      assert(find('.attempt-pair')?.textContent.match(/100%.*60%/s),'best and last');
      click('#topic-practice');
      assert(find('[data-quiz]').textContent.includes('1'),'topic quiz');
      click('[data-quiz]');
      assert(find('[data-answered]')?.textContent.includes('из 1'),'run topic quiz');
      fits('quiz');
      click('#btn-exit-test');
      click('#topic-practice');
      click('[data-deck]');
      assert(find('[data-create]'),'create missing cards');
      click('#active-modal-backdrop');
      click('#btn-back-home');
      click('[data-nav=review]');
      fits('review');
      click('[data-nav=home]');
      click('[data-nav=settings]');
      click('.settings-group:last-child summary');
      fits('settings');
    }
    store.state.customTests.pop();
    store.state.testAttempts.splice(0,2);

    // Simulate a keyboard covering the bottom of a long note. Check the live
    // editor and scroll position across both hardware and soft-keyboard input.
    const {renderTopicNotesEditor} = await import('./src/views/editor.js');
    // The production editor checks writes are for the existing active topic.
    const typingSubject = store.getSubject('russian') || store.getSubjects()[0];
    store.addTopic(typingSubject.id, {title:'Typing fixture', module:'QA', makeActive:true});
    const topic = store.getActiveTopic(typingSubject.id);
    const view = document.querySelector('#view-root');
    view.innerHTML = '<div id="note-mount"></div>';
    const blocks = Array.from({length:40}, (_,i) => ({id:'p'+i, type:'p', html:'Абзац'}));
    blocks[0] = {id:'colors',type:'table',hasHeader:true,firstColAccent:true,
      rows:[['yellow','green'],['blue','rose']].map(row=>row.map(tint=>({tint,html:tint})))};
    blocks[1].html = '<span class="note-gap">Ответ</span> <span class="inline-marker-yellow">Термин</span> <span class="inline-marker-blue">Дата</span>';
    localStorage.setItem('focus.notes.markers',JSON.stringify({blue:{color:'#112244'}}));
    blocks.at(-1).html = 'До<b>После</b>';
    store.state.notesByTopic[topic.id] = {blocks};
    store.sideNoteTools = true;
    const height = Math.floor(innerHeight * 0.55);
    Object.defineProperty(visualViewport,'height',{value:height, configurable:true});
    renderTopicNotesEditor(view.firstElementChild, typingSubject, topic, {});
    const canvas = view.querySelector('#editor-canvas');
    const field = canvas.lastElementChild.querySelector('.note-editable');
    const tick = () => new Promise(resolve => requestAnimationFrame(resolve));
    field.focus({preventScroll:true});
    getSelection().collapse(field,1);
    await tick();
    assert(view.classList.contains('notes-keyboard'), 'keyboard open');
    scrollBy(0, field.getBoundingClientRect().top - height + 96);
    const start = scrollY;
    const event = {bubbles:true, cancelable:true};
    field.dispatchEvent(new KeyboardEvent('keydown',{...event, key:'Enter'}));
    await tick();
    assert(canvas.isConnected && scrollY === start, 'visible line must not move the page');
    const next = document.activeElement;
    assert(field.innerHTML === 'До' && next.innerHTML === '<b>После</b>' && getSelection().anchorOffset === 0,
      'split preserves formatting and places caret at start');
    getSelection().collapse(next,1);
    next.dispatchEvent(new InputEvent('beforeinput',{...event, inputType:'insertParagraph'}));
    await tick();
    assert(canvas.children.length === 42 && store.getTopicNote(topic.id).blocks.length === 42, 'soft keyboard split saved once');
    assert(document.activeElement.getBoundingClientRect().bottom <= height && scrollY > start && scrollY <= start + 40,
      'only scroll enough to reveal the line above the keyboard');
    delete visualViewport.height;
    store.sideNoteTools = false;
    // Test the actual cascade, including header and first-column overrides.
    const luminance = rgb => {
      const [r,g,b] = rgb.match(/\d+/g).map(n=>n/255).map(v=>
        v<=0.04045 ? v/12.92 : ((v+0.055)/1.055)**2.4);
      return 0.2126*r + 0.7152*g + 0.0722*b;
    };
    const readable = (el, surface=el) => {
      const fg=getComputedStyle(el).color, bg=getComputedStyle(surface).backgroundColor;
      const [low,high]=[luminance(fg),luminance(bg)].sort((a,b)=>a-b);
      assert(!fg.startsWith('rgba') && !bg.startsWith('rgba') && (high+.05)/(low+.05)>=4.5,
        el.textContent+' contrast '+fg+' on '+bg);
    };
    const theme=document.documentElement.dataset.theme;
    for (const palette of ['dark','light']) {
      document.documentElement.dataset.theme=palette;
      click('[data-mode=write]');
      readable(view.querySelector('.note-gap'));
      for (const mode of ['write','read','review']) {
        click('[data-mode='+mode+']');
        const cells=view.querySelectorAll('.adv-table .cell-editable');
        assert(cells.length===4,'table cells');
        for(const cell of cells) readable(cell,cell.parentElement);
        readable(view.querySelector('.inline-marker-yellow'));
        readable(view.querySelector('.inline-marker-blue'));
      }
      const gap=view.querySelector('.note-gap');
      assert(getComputedStyle(gap).color==='rgba(0, 0, 0, 0)','answer initially hidden');
      gap.click();
      readable(gap);
      click('.adv-table-card .nb-chip');
      const hidden=view.querySelector('td .nb-conceal');
      hidden.click();
      readable(hidden);
    }
    document.documentElement.dataset.theme=theme;
    localStorage.removeItem('focus.notes.markers');
    document.querySelector('[data-nav=home]').click();

    await navigator.serviceWorker.ready;
    for (let i=0; i<50 && !navigator.serviceWorker.controller; i++) await wait(100);
    assert(navigator.serviceWorker.controller, 'service worker');
    await fetch('/offline', {method:'POST'});
    const frame = document.createElement('iframe');
    frame.src = './index.html';
    document.body.append(frame);
    for (let i=0; i<80 && !frame.contentDocument?.querySelector('[data-nav]'); i++) await wait(100);
    assert(frame.contentDocument?.querySelector('[data-nav]'), 'offline startup');
    await fetch('/online', {method:'POST'});
    click('[data-nav=settings]');
    localStorage.setItem('focus.notes.test','private');
    localStorage.setItem('focus_ios_study_pwa_v1_personal','private');
    localStorage.setItem('unrelated','keep');
    sessionStorage.setItem('switch-test',browserKey);
    window.confirm = () => true;
    click('#cloud [value=clear]');
  } catch (error) {
    await fetch('/result', {method:'POST', body:String(error.stack || error)});
  }
}

const width = Number(process.env.FOCUS_WIDTH || 1280);
const root = resolve(process.argv[2] || 'pages-build');
const types = {'.js':'text/javascript','.html':'text/html','.css':'text/css','.svg':'image/svg+xml',
  '.png':'image/png','.webmanifest':'application/manifest+json'};
const report = Promise.withResolvers();
let offline = false;
const server = createServer((req,res) => {
  if (req.url === '/viewport') {
    res.setHeader('content-type','text/html');
    res.end(`<body style="margin:0"><iframe style="border:none" width="${width}" height="800" src="/test"></iframe></body>`);
    return;
  }
  if (req.url === '/result') {
    let result = '';
    req.on('data', chunk => { result += chunk; });
    req.on('end', () => { res.end(); report.resolve(result); });
    return;
  }
  if (req.url === '/online') { offline = false; res.end(); return; }
  if (req.url === '/offline') { offline = true; res.end(); return; }
  const file = resolve(root, req.url === '/test' ? 'index.html' : req.url.slice(1));
  if (offline || !file.startsWith(root + sep) || !existsSync(file)) {
    res.writeHead(503);
    res.end();
    return;
  }
  let body = readFileSync(file);
  if (req.url === '/test') {
    body = body.toString().replace('</body>', '<script type="module">(' + exercise.toString() + ')('+width+')</script></body>');
  }
  res.setHeader('Content-Security-Policy',"connect-src 'self'");
  res.setHeader('content-type', types[extname(file)] || 'application/octet-stream');
  res.end(body);
});
server.listen(0,'127.0.0.1');
await once(server,'listening');
const chrome = spawn(process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', [
  '--headless','--window-size='+(width+40)+',900','--disable-gpu','--no-first-run','--no-default-browser-check',
  '--user-data-dir=' + mkdtempSync(resolve(tmpdir(),'focus-test-')),
  'http://127.0.0.1:' + server.address().port + (process.env.FOCUS_WIDTH?'/viewport':'/test')
], {windowsHide:true,stdio:'ignore'});
chrome.once('error', report.reject);
chrome.once('exit', code => report.reject(new Error('Chrome exited: ' + code)));
const timer = setTimeout(() => report.reject(new Error('Browser test timed out')),45000);
try {
  const result = await report.promise;
  if (result !== 'PASS') throw new Error(result);
  console.log('PASS: Chrome, IndexedDB, concurrent writes, media, snapshots, offline startup, account switch');
} finally {
  clearTimeout(timer);
  chrome.kill();
  server.close();
  server.closeAllConnections();
}
