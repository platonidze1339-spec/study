import { trainerByKey, trainersFor, trainerCourse } from '../utils/trainerCatalog.js';
import { trainerWarmups } from '../utils/trainerWarmups.js';
import { historyScopes, historyGroups, buildHistoryPrompt, checkHistorySet, historyRound, historyAnswer, checkHistoryTask, trainerInput } from '../utils/historyTasks.js';
import { escapeHtml, ICONS, openModal, showToast } from '../utils/helpers.js';
import { store } from '../store/db.js';
import { openStudySet, studySetNotes } from './studySets.js';
import { openAddSubjectModal } from './home.js';

function historyMap({label,points,hint}) {
  const route=label==='Поход';
  const track=route?points:[points];
  // Fit both dimensions of arbitrary routes and keep distant places on screen.
  const west=Math.min(...track.map(p=>p[0]));
  const east=Math.max(...track.map(p=>p[0]));
  const south=Math.min(...track.map(p=>p[1]));
  const north=Math.max(...track.map(p=>p[1]));
  const center=route?[(west+east)/2,(south+north)/2]:[37.5,54.1];
  const aspect=1/Math.max(.25,Math.cos(center[1]*Math.PI/180));
  const scale=route?Math.min(32,290/(east-west),240/(north-south)/aspect):
    Math.min(12,150/Math.abs(west-center[0]),120/Math.abs(south-center[1])/aspect);
  const project=([lon,lat])=>[190+(lon-center[0])*scale,154+(center[1]-lat)*scale*aspect];
  const coords=pts=>pts.map(p=>project(p).join(',')).join(' ');
  const rivers=[
    [[32.5,57.25],[35.9,56.86],[37.1,56.74],[38.83,58.05],[39.88,57.63],[40.93,57.76],[43.1,56.43],[44,56.33],[46.65,56.14],[48.9,55.8],[48.4,54.3],[49.1,53.5],[50.1,53.2],[48.4,53.1],[46,51.5],[44.5,48.7],[48,46.36]],
    [[36.1,52.8],[36.25,54.5],[37.4,54.9],[38.78,55.1],[39.75,54.63],[41.4,54.75],[42.05,55.58],[43,55.96],[44,56.33]],
    [[35.4,55.5],[36.9,55.75],[37.62,55.75],[38.78,55.1]],
    [[33.7,55.88],[32.05,54.78],[30.4,54.51],[30.3,53.9],[30.6,51.4],[30.52,50.45],[32.1,49.44],[35,48.46],[35.27,47.83],[33.4,46.8],[32,46.6]],
    [[38.3,54],[38.67,53.62],[39.1,52.7],[39.2,51.65],[40.6,49.95],[43,49.75],[43.5,48.7],[40,47.58],[39,47.1]],
    [[31.28,58.28],[31.28,58.52],[32.32,59.9]],[[31.1,59.95],[30.3,59.94]]
  ];
  const towns=[['Москва',37.62,55.75],['Киев',30.52,50.45],['Смоленск',32.05,54.78],
    ['Тверь',35.9,56.86],['Воронеж',39.2,51.65],['Самара',50.1,53.2],['Псков',28.34,57.82],
    ['Ярославль',39.88,57.63],['Рязань',39.75,54.63],['Казань',49.1,55.8],['Владимир',40.4,56.13]];
  const labels=[];
  function place(name,p,river=false) {
    const [x,y]=project(p);
    const left=x>285;
    const origin=left?x-6-name.length*7:x+6;
    if(x<8 || x>370 || y<16 || y>294 || labels.some(([a,b,c])=>Math.abs(y-c)<16 && origin<b && origin+name.length*7>a) ||
      track.some(point=>{const [cx,cy]=project(point);return Math.hypot(x-cx,y-cy)<16 ||
        (cx>origin-13 && cx<origin+7*name.length+10 && Math.abs(y-cy)<16);} ))return '';
    labels.push([origin,origin+name.length*7,y]);
    return `<g transform="translate(${x} ${y})" class="${river?'river':'town'}">
      ${river?'':'<circle r="3"/>'}<text text-anchor="${left?'end':'start'}" x="${left?-6:6}" y="4">${name}</text></g>`;
  }
  const [x,y]=project(track.at(-1));
  return `<svg class="hist-map" viewBox="0 0 380 308" role="img" aria-label="${label} · схема, север сверху">
    <defs><pattern id="grid-lines" width="38" height="38.5" patternUnits="userSpaceOnUse"><path d="M38 0H0V39" stroke="currentColor" opacity=".09" fill="none"/></pattern></defs>
    <rect width="380" height="308" fill="url(#grid-lines)"/>
    ${rivers.map(r=>`<polyline points="${coords(r)}" fill="none" stroke="#52a7db" stroke-width="2.4" stroke-linejoin="round"/>`).join('')}
    ${route?`<polyline points="${coords(track)}" fill="none" stroke="var(--ios-red)" stroke-width="3"/>
      ${track.slice(0,-1).map(p=>`<circle cx="${project(p)[0]}" cy="${project(p)[1]}" r="4" fill="var(--ios-red)"/>`).join('')}`:''}
    ${towns.map(([name,lon,lat])=>place(name,[lon,lat])).join('')}
    ${place('Волга',[46.65,56.14],true)}${place('Дон',[41,49.93],true)}${place('Днепр',[30.31,53.5],true)}
    <g transform="translate(${x} ${y})"><circle r="13" fill="var(--ios-red)" opacity=".22"/>
      <circle r="7" stroke="var(--bg-card)" stroke-width="2" fill="var(--ios-red)"/></g>
    <path d="M22 22l-5 14 5-3 5 3Z" fill="currentColor"/><text x="18" y="17">С</text>
  </svg>
  <div class="study-muted">Карта-схема · ${route?'крупная точка отмечает конец похода':'красная точка отмечает место'}</div>
  <details class="hist-hint"><summary>Подсказка</summary>${escapeHtml(hint)}</details>`;
}

function historyPhoto(photo) {
  if(!photo.file)return `<p class="hist-hint">${escapeHtml(photo.hint)}</p>`;
  const file=encodeURIComponent(photo.file);
  return `<figure class="hist-image"><img hidden alt="Архитектура и скульптура России">
    <div role="status">Загружаем фотографию…</div>
    <figcaption hidden><a href="https://commons.wikimedia.org/wiki/File:${file}" target="_blank" rel="noopener noreferrer">Автор и лицензия · Wikimedia Commons</a></figcaption>
    <details class="hist-hint"><summary>Описание памятника</summary>${escapeHtml(photo.hint)}</details></figure>`;
}

// Keep optional remote images out of the installation manifest. Network failure
// must never prevent an offline launch or block the rest of the exercise.
async function loadHistoryPhoto(figure,photo) {
  const url='https://commons.wikimedia.org/wiki/Special:FilePath/'+encodeURIComponent(photo.file)+'?width=960';
  const img=figure.querySelector('img');
  const status=figure.querySelector('[role=status]');
  let cache,objectURL;
  try {
    try {cache=await caches.open('focus-monuments-v1');} catch {}
    const cached=await cache?.match(url);
    let response=cached;
    if(!response) {
      try {
        response=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(12000)});
      } catch(error) {
        // A Commons redirect can allow displaying an image but deny reading its bytes.
        if(!navigator.onLine || error.name!=='TypeError')throw error;
      }
    }
    if(response && !response.ok)throw Error();
    const blob=await response?.blob();
    if(blob)objectURL=URL.createObjectURL(blob);
    img.referrerPolicy='no-referrer';
    img.src=objectURL || url;
    await img.decode();
    if(blob && !cached && cache)cache.put(url,new Response(blob)).catch(()=>{});
    img.hidden=false;
    figure.querySelector('figcaption').hidden=false;
    status.hidden=true;
  } catch {
    status.textContent='Фото недоступно. Определите памятник по описанию.';
    figure.querySelector('details').open=true;
    const retry=document.createElement('button');
    retry.className='section-link';
    retry.textContent='Загрузить ещё раз';
    retry.onclick=()=>{status.textContent='Загружаем фотографию…';loadHistoryPhoto(figure,photo);};
    status.append(' ',retry);
  } finally {
    if(objectURL) URL.revokeObjectURL(objectURL);
  }
}

export function renderTrainersView(container,nav,state) {
  const get=sel=>container.querySelector(sel);
  const all=sel=>container.querySelectorAll(sel);
  const subjects=store.getSubjects();
  const homeMode=state.homeWarmup, homeSubject=state.subjectId;
  delete state.homeWarmup; // Navigation intent, not session data; consume it once.
  const subject=[state.subjectId,store.state.profile.studySubjectId,store.state.profile.lastSubjectId]
    .map(id=>subjects.find(s=>s.id===id)).find(Boolean) || subjects[0];
  if(!subject) {
    container.innerHTML=`<div class="page-container"><h1 class="large-title">Тренажёры</h1>
      <div class="card empty-state"><p>Добавьте предмет, чтобы посмотреть доступные тренажёры.</p>
        <button class="btn btn-primary" data-add>+ Добавить предмет</button></div></div>`;
    get('[data-add]').onclick=openAddSubjectModal;
    return;
  }
  if(state.subjectId!==subject.id) {
    state.subjectId=subject.id;
    state.mode=state.library=null;
  }
  const modes=trainersFor(subject);
  const course=trainerCourse(subject);
  // Preserve the original storage keys for history, including custom subjects.
  const scoreId=key=>(trainerByKey.get(key).subject==='history'?'history_':'trainer_')+subject.id+'_'+key;
  const saved=key=>(store.state.customTests || []).filter(t=>t.subjectId===subject.id && t.studySetId===scoreId(key));
  const icon=({icon})=>`<span class="module-icon" aria-hidden="true">${ICONS[icon]}</span>`;
  function show(body,label,back) {
    container.innerHTML=`<div class="page-container history-lab">
      <header class="flow-row"><button class="btn btn-soft btn-sm" data-back>${ICONS.chevronLeft}${label}</button>
      <span class="study-muted">${escapeHtml(subject.name)}</span></header>${body}</div>`;
    get('[data-back]').onclick=back;
  }
  function menu() {
    state.mode=state.library=null;
    state.warmupFromHome=false;
    const entries=modes.flatMap(({key})=>saved(key).map(set=>({set,key})));
    const mine=Boolean(state.mine && modes.length);
    const groups=new Map();
    for(const mode of modes) {
      if(!groups.has(mode.group))groups.set(mode.group,[]);
      groups.get(mode.group).push(mode);
    }
    function row(mode) {
      const best=store.getBestAttempt(scoreId(mode.key));
      const count=saved(mode.key).length;
      return `<button class="trainer-row" data-history="${mode.key}">
        ${icon(mode)}
        <span class="flow-title">${mode.title}<small>${mode.description}</small>
          ${best || count?`<small class="trainer-stats">${[count && 'Вариантов · '+count,best && 'Рекорд · '+best.pct+'%'].filter(Boolean).join('　')}</small>`:''}
        </span>${ICONS.chevronRight}</button>`;
    }
    const catalogue=[...groups].map(([label,items])=>`<section class="trainer-block">
      ${label?`<h2>${label}</h2>`:''}<div class="card trainer-list">${items.map(row).join('')}</div>
    </section>`).join('');
    container.innerHTML=`<div class="page-container history-lab">
      ${state.fromTab?`<button class="btn btn-soft btn-sm" data-subject-back>${ICONS.chevronLeft}К предмету</button>`:''}
      <header class="mock-heading"><h1 class="large-title">Тренажёры</h1>
        <label class="mock-subject">
          <span class="mock-dot" style="background:${/^#[a-f0-9]{6}$/i.test(subject.color)?subject.color:'var(--blue-detail)'}"></span>
          <span class="subject-long">${escapeHtml(subject.name)}</span>
          <span class="subject-short">${escapeHtml(subject.shortName || subject.name)}</span>${ICONS.chevronRight}
          <select aria-label="Предмет" data-subject>
            ${subjects.map(s=>`<option value="${escapeHtml(s.id)}" ${s===subject?'selected':''}>${escapeHtml(s.name)}</option>`).join('')}
          </select>
        </label>
      </header>
      ${modes.length?`<div class="segmented-control mock-tabs" role="group" aria-label="Раздел тренажёров">
        ${['Все','Мои варианты'].map((name,i)=>`<button class="segment-btn ${!!mine===!!i?'active':''}" aria-pressed="${!!mine===!!i}" data-tab="${i}">${name}<span class="tabular">${i?entries.length:modes.length}</span></button>`).join('')}
      </div>
      ${mine?variantList(entries) || `<div class="card empty-state"><strong>Пока нет вариантов</strong>
        <span class="study-muted">Выберите тренажёр и создайте свой вариант по теме или модулю.</span>
        <button class="btn btn-primary" data-tab="0">К тренажёрам</button></div>`:
        `<div class="trainer-catalogue">${catalogue}</div>`}`:
        `<div class="card empty-state"><span class="tile-icon">${ICONS.layers}</span>
          <strong>По этому предмету пока нет тренажёров</strong>
          ${subjects.length>1?'<span class="study-muted">Выберите другой предмет в списке выше.</span>':''}
        </div>`}</div>`;
    get('[data-subject-back]')?.addEventListener('click',()=>nav.openSubject(subject.id,state.fromTab));
    get('[data-subject]').onchange=e=>{
      state.subjectId=e.target.value;
      state.fromTab=null;
      state.mine=false;
      store.selectStudySubject(state.subjectId);
    };
    all('[data-tab]').forEach(btn=>btn.onclick=()=>{
      const nextMine=btn.dataset.tab==='1';
      const changed=mine!==nextMine;
      state.mine=nextMine;
      menu();
      if(changed) {
        const panel=get('.trainer-catalogue,.hist-group,.history-lab > .empty-state');
        if(panel) panel.dataset.enterMotion='panel';
      }
    });
    all('[data-history]').forEach(btn=>btn.onclick=()=>{
      library(btn.dataset.history);
      const panel=get('.trainer-start');
      if(panel) panel.dataset.enterMotion='panel';
      window.scrollTo(0,0);
    });
    if(mine)bindVariants(entries);
  }
  function variantList(entries) {
    const indices=new Map(entries.map(({set},i)=>[set,i]));
    return historyGroups(subject.topics,entries.map(e=>e.set),course).map(group=>`<section class="hist-group card">
      <div class="flow-row"><h3>${escapeHtml(group.label)}</h3><span class="study-muted">${group.items.length}</span></div>
      ${group.items.map(({set,topic})=>{
        const i=indices.get(set);
        const info=[state.mine && trainerByKey.get(entries[i].key).title,topic,'Заданий · '+(set.questions?.length || 0),
          set.createdAt && new Date(set.createdAt).toLocaleDateString('ru-RU')].filter(Boolean).join(' · ');
        return `<div class="saved-study-set">
          <button data-run="${i}"><span class="flow-title">${escapeHtml(set.title)}<small>${escapeHtml(info)}</small></span>${ICONS.chevronRight}</button>
          <button class="icon-btn" data-more="${i}" aria-label="Действия с вариантом «${escapeHtml(set.title)}»">•••</button>
        </div>`;
      }).join('')}
    </section>`).join('');
  }
  function bindVariants(entries) {
    all('[data-run]').forEach(btn=>btn.onclick=()=>{
      const {key,set}=entries[btn.dataset.run];
      try { start(key,historyRound(checkHistorySet(key,set).questions)); }
      catch(error) { showToast(error.message); }
    });
    all('[data-more]').forEach(btn=>btn.onclick=()=>{
      const {key,set}=entries[btn.dataset.more];
      editVariant(key,set);
    });
  }
  function returnToList(key) {
    if(state.mine)menu();else library(key);
  }
  function library(mode) {
    state.mode=null;
    state.library=mode;
    state.warmupFromHome=false;
    const descriptor=trainerByKey.get(mode);
    const entries=saved(mode).map(set=>({key:mode,set}));
    const best=store.getBestAttempt(scoreId(mode));
    show(`<section class="card trainer-start">
      ${icon(descriptor)}
      <h1 class="large-title">${descriptor.title}</h1>
      <p class="study-muted">${descriptor.description}${best?' Лучший результат · '+best.pct+'%':''}</p>
      <div class="trainer-actions">
        <button class="btn btn-primary" data-warm>Разминка · 2 задания</button>
        <button class="btn btn-soft" data-new>${ICONS.plus}Создать вариант</button>
      </div>
    </section>
    ${variantList(entries) || '<p class="study-muted trainer-note">Разминка доступна офлайн. Свой вариант можно создать с ИИ или импортировать по промпту.</p>'}`,
      'Тренажёры',()=>{menu();window.scrollTo(0,0);});
    get('[data-new]').onclick=()=>create(mode);
    get('[data-warm]').onclick=()=>startBuiltInWarmup(mode);
    bindVariants(entries);
  }
  function startBuiltInWarmup(mode, fromHome=false) {
    const set=checkHistorySet(mode,{mode,questions:trainerWarmups[mode]});
    start(mode,historyRound(set.questions),false,true,fromHome);
  }
  function editVariant(mode,set) {
    const scopes=historyScopes(subject.topics,course).filter(s=>!s.studyScope.topicId);
    openModal((sheet,close)=>{
      sheet.innerHTML=`<div class="flow-row"><h3>${escapeHtml(set.title)}</h3>
        <button class="btn btn-soft btn-sm" data-close>Закрыть</button></div>
        <div class="action-list">
          <label class="form-label">Перенести вариант
            <select class="ege-input"><option value="">Выберите модуль</option>
              ${scopes.map((s,i)=>`<option value="${i}">${escapeHtml(s.label)}</option>`).join('')}
            </select>
          </label>
          <button class="btn btn-primary" disabled data-move>Перенести</button>
          <button class="danger-link" data-delete>Удалить вариант</button>
        </div>`;
      const select=sheet.querySelector('select'),move=sheet.querySelector('[data-move]');
      sheet.querySelector('[data-close]').onclick=close;
      select.onchange=()=>{move.disabled=!select.value;};
      move.onclick=()=>{
        set.studyScope=scopes[select.value].studyScope;
        set.updatedAt=new Date().toISOString();
        store.save(true,true);
        close();returnToList(mode);
      };
      sheet.querySelector('[data-delete]').onclick=()=>{
        if(!confirm('Удалить вариант «'+set.title+'»? Результаты сохранятся.'))return;
        store.deleteCustomTest(set.id,true);
        close();returnToList(mode);
      };
    });
  }
  function create(mode) {
    const {title:label,description}=trainerByKey.get(mode);
    const scopes=historyScopes(subject.topics,course);
    openStudySet({
      subject,setId:scoreId(mode),label,description,scopes,
      configure(scope) {
        const material=scope.studyScope.topicId?[scope.studyScope.module,scope.label].join(' · '):
          scope.topics.length?scope.label+' — '+scope.topics.map(t=>t.title).join(', '):scope.label;
        return {
          context:scope.label,defaultCount:5,note:studySetNotes(scope.topics),
          prompt:buildHistoryPrompt(mode,scope.studyScope.module?subject.name+' · '+material:material,subject),
          preview:q=>[q.root && 'Родитель — '+q.root+' · ребёнок — '+q.sibling,q.map?.hint,q.photo?.hint,
            ...(q.options || []),'Ответ — '+historyAnswer(q)].filter(Boolean).join('\n')
        };
      },
      validate:(data,count)=>checkHistorySet(mode,data,count),
      run:set=>start(mode,historyRound(set.questions))
    });
  }
  function start(mode,tasks,retry=false,warm=false,warmupFromHome=false) {
    Object.assign(state,{mode,tasks,retry,warm,warmupFromHome,index:0,answers:[],checked:false,errors:[],finished:false});
    draw();
    window.scrollTo(0,0);
  }
  function back() {
    if(state.finished || (!state.index && !state.answers.length) || confirm('Выйти из занятия? Ответы не сохранятся.')) {
      if (state.warmupFromHome) return nav.navigate('home');
      returnToList(state.mode);window.scrollTo(0,0);
    }
  }
  function draw() {
    const {mode,tasks,index,answers,checked,errors,finished,warm}=state;
    const {title}=trainerByKey.get(mode);
    const head=`<h2>${title}</h2>`;
    const backLabel=state.warmupFromHome?'Главная':state.mine?'Мои варианты':'К тренажёру';
    if(finished) {
      show(`<section class="card hist-end">${head}<p class="study-muted">${state.retry?'Повторение ошибок':warm?'Разминка завершена':'Занятие завершено'}</p>
        <strong class="large-title">${tasks.length-errors.length} из ${tasks.length}</strong>
        <p>${errors.length?'Можно ещё раз решить задания с ошибками.':'Все задания решены верно!'}</p>
        <div class="trainer-actions">${errors.length?'<button class="btn btn-primary" data-retry>Повторить ошибки</button>':''}
        ${warm?'<button class="btn btn-primary" data-new>Создать вариант</button>':'<button class="btn btn-soft" data-again>Пройти ещё раз</button>'}
        <button class="btn btn-soft" data-all>Все тренажёры</button></div></section>`,backLabel,back);
      get('[data-retry]')?.addEventListener('click',()=>start(mode,errors,true,warm,state.warmupFromHome));
      get('[data-again]')?.addEventListener('click',()=>start(mode,historyRound(tasks),state.retry));
      get('[data-new]')?.addEventListener('click',()=>create(mode));
      get('[data-all]').onclick=()=>{state.mine=false;menu();window.scrollTo(0,0);};
      return;
    }
    const task=tasks[index];
    const {kind,options}=task;
    const order=kind==='sequence',multi=kind==='peers'||kind==='multi';
    const ready=()=>task.answers.every((_,i)=>Boolean(answers[i]?.trim()));
    const slot=(i,label)=>`<button class="trainer-slot" type="button" data-slot="${i}" aria-haspopup="dialog">
      <small>${escapeHtml(label)}</small><span></span>${ICONS.chevronRight}</button>`;
    let body;
    if(kind==='reigns') body=`<p class="study-muted">Годы правления до 1918 года указывайте по старому стилю.</p>
      <div class="topic-levels">${['Начало','Конец'].map((label,i)=>`<label>${label}<input class="ege-input" data-value="${i}" value="${escapeHtml(answers[i])}" inputmode="numeric" autocomplete="off" maxlength="4" placeholder="Год"></label>`).join('')}</div>`;
    else if(kind==='number' || kind==='word') body=`<label class="form-label">${kind==='number'?'Число без единиц измерения':'Одно слово'}
      <span class="trainer-input"><input class="ege-input" data-value="0" value="${escapeHtml(answers[0])}" ${kind==='number'?'inputmode="decimal"':''} autocapitalize="off" autocomplete="off" spellcheck="false" autocorrect="off" placeholder="Ваш ответ">
      ${kind==='number'?'<button type="button" class="btn btn-soft" aria-label="Изменить знак" data-sign>±</button>':''}</span></label>`;
    else if(kind==='pairs') body=`<div class="trainer-pairs">${task.labels.map((label,i)=>slot(i,label)).join('')}</div>`;
    else if(kind==='tree') body=`<div class="hist-tree"><b>${escapeHtml(task.root)}</b><div>${[0,1].map(side=>`<div>${side===task.branch?
      slot(0,'Ребёнок')+'<span>↓</span>'+slot(1,'Внук или внучка'):'<b>'+escapeHtml(task.sibling)+'</b>'}</div>`).join('')}</div></div>`;
    else body=`${task.map?historyMap(task.map):task.photo?historyPhoto(task.photo):''}
      ${order || multi?`<div class="flow-row study-muted"><span>${order?'Нажимайте по порядку':'Выберите два ответа'} · <span data-picked></span></span><button type="button" class="section-link" data-clear>Сбросить</button></div>`:''}
      <div class="hist-options">${options.map((o,i)=>`<button type="button" data-choice="${i}"><span></span>${escapeHtml(o)}</button>`).join('')}</div>`;
    show(`<section class="card hist-task">
      <div class="flow-row study-muted"><span>${state.retry?'Ошибки':warm?'Разминка':'Задание'} · ${index+1} из ${tasks.length}</span><span data-correct>Верно · ${index-errors.length}</span></div>
      <div class="progress-track"><div class="progress-fill" style="width:${100*index/tasks.length}%"></div></div>
      <div class="trainer-caption">${title}</div>
      <h3 data-trainer-heading tabindex="-1" class="${mode==='algorithm'?'trainer-code':task.prompt.length>110?'trainer-reading':''}">${escapeHtml(task.prompt)}</h3>
      <form><fieldset ${checked?'disabled':''}>${body}</fieldset>
      <div aria-live="polite" class="hist-result" hidden></div>
      <div class="trainer-submit"><button class="btn btn-primary" data-submit>Проверить</button></div>
      </form></section>`,backLabel,back);
    if(task.photo?.file)loadHistoryPhoto(get('.hist-image'),task.photo);
    const submit=get('[data-submit]');
    function refresh() {
      submit.disabled=!state.checked && !ready();
      if(order || multi)get('[data-picked]').textContent=answers.length+' / '+task.answers.length;
      all('[data-choice]').forEach(btn=>{
        const i=answers.indexOf(options[+btn.dataset.choice]);
        btn.setAttribute('aria-pressed',String(i!==-1));
        btn.querySelector('span').textContent=i===-1?'':order?i+1:'✓';
        btn.disabled=multi && answers.length>=2 && i===-1;
      });
      all('[data-slot]').forEach(btn=>{
        const value=answers[btn.dataset.slot];
        btn.classList.toggle('filled',!!value);
        btn.querySelector('span').textContent=value || 'Выбрать';
      });
    }
    all('[data-slot]').forEach(btn=>btn.onclick=()=>{
      const i=+btn.dataset.slot;
      openModal((sheet,close)=>{
        sheet.setAttribute('role','dialog');
        sheet.setAttribute('aria-label',btn.querySelector('small').textContent);
        sheet.innerHTML=`<header class="flow-row"><h3>${escapeHtml(btn.querySelector('small').textContent)}</h3>
          <button class="btn btn-soft btn-sm" data-cancel>Отмена</button></header>
          <div class="action-list trainer-choices">${options.map((o,j)=>{
            const used=answers.indexOf(o);
            return `<button data-pick="${j}" aria-pressed="${used===i}">${escapeHtml(o)}${used===i?' ✓':used>=0?'<small>Уже выбрано · заменить</small>':''}</button>`;
          }).join('')}</div>`;
        function dismiss() { close();btn.focus({preventScroll:true}); }
        sheet.querySelector('[data-cancel]').onclick=dismiss;
        sheet.onkeydown=e=>{if(e.key==='Escape')dismiss();};
        sheet.querySelectorAll('[data-pick]').forEach(pick=>pick.onclick=()=>{
          const value=options[pick.dataset.pick];
          const used=answers.indexOf(value);
          if(used>=0)answers[used]=answers[i];
          answers[i]=value;
          refresh();dismiss();
        });
        sheet.querySelector('[data-cancel]').focus({preventScroll:true});
      });
    });
    all('[data-value]').forEach(field=>field.oninput=()=>{
      if(kind==='reigns')field.value=field.value.replace(/\D/g,'');
      answers[field.dataset.value]=field.value;
      refresh();
    });
    get('[data-sign]')?.addEventListener('click',()=>{
      const field=get('[data-value]');
      field.value=/^[-−]/.test(field.value)?field.value.slice(1):'-'+field.value.replace(/^\+/,'');
      field.oninput();field.focus();
    });
    all('[data-choice]').forEach(btn=>btn.onclick=()=>{
      const option=options[+btn.dataset.choice];
      if(!order && !multi)answers.splice(0,answers.length,option);
      else if(answers.includes(option))answers.splice(answers.indexOf(option),1);
      else answers.push(option);
      refresh();
    });
    const clear=get('[data-clear]');
    if(clear)clear.onclick=()=>{answers.length=0;refresh();};
    function feedback(ok) {
      const result=get('.hist-result');
      result.hidden=false;
      result.classList.toggle('incorrect',!ok);
      result.innerHTML=`<b>${ok?'Верно!':'Есть ошибка'}</b><div></div>`;
      result.querySelector('div').textContent=[!ok && historyAnswer(task),task.explanation].filter(Boolean).join('\n');
      get('fieldset').disabled=true;
      get('[data-correct]').textContent='Верно · '+(index-errors.length+Number(ok));
      get('.progress-fill').style.width=100*(index+1)/tasks.length+'%';
      all('[data-slot],[data-choice]').forEach(btn=>{
        const choice=options[btn.dataset.choice],slot=btn.dataset.slot;
        const right=slot!=null?answers[slot]===task.answers[slot]:order?
          answers.indexOf(choice)===task.answers.indexOf(choice):task.answers.includes(choice);
        if(right || answers.includes(choice) || slot!=null)btn.classList.add(right?'right':'wrong');
      });
      submit.textContent=index+1===tasks.length?'К результатам':'Дальше';
    }
    get('form').onsubmit=e=>{
      e.preventDefault();
      if(!ready())return;
      if(!state.checked) {
        if((kind==='number' || kind==='word') && !trainerInput(kind,answers[0])) {
          showToast(kind==='word'?'Введите одно слово':'Введите целое число или десятичную дробь');return;
        }
        state.checked=true;
        feedback(checkHistoryTask(task,answers));
        const result=get('.hist-result');
        result.dataset.enterMotion='panel';
        const target=result.offsetHeight>window.innerHeight/2?result:submit;
        target.scrollIntoView({block:target===result?'start':'nearest'});
        return;
      }
      if(!checkHistoryTask(task,answers))errors.push(task);
      state.index++;
      state.answers=[];state.checked=false;
      if(state.index===tasks.length){
        state.finished=true;
        if(!state.retry && !warm)store.recordTestAttempt({testId:scoreId(mode),subjectId:subject.id,
          topicId:null,earned:tasks.length-errors.length,maxPoints:tasks.length});
      }
      draw();
      const result=state.finished && get('.hist-end > h2');
      if(result) result.dataset.enterMotion='panel';
      window.scrollTo(0,0);
    };
    refresh();
    if(checked)feedback(checkHistoryTask(task,answers));
  }
  if (subject.id===homeSubject && modes.some(m=>m.key===homeMode)
      && trainerWarmups[homeMode]?.length && trainerWarmups[homeMode].every(task=>!task.photo && !task.map)) {
    startBuiltInWarmup(homeMode,true);
    get('[data-trainer-heading]')?.focus({preventScroll:true});
  } else if(modes.some(m=>m.key===state.mode))draw();
  else if(modes.some(m=>m.key===state.library))library(state.library);
  else menu();
}
