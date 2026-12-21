import { ogeBlueprint } from '../utils/oge.js';
import { blockText } from '../utils/noteBlocks.js';
import { trainersFor } from '../utils/trainerCatalog.js';
import { trainerWarmups } from '../utils/trainerWarmups.js';
import { openNoteSearch } from './noteSearch.js';
import { cardKeyboardActivation } from './review.js';
import { lastMaterial, reviewMinutes, reviewCards, weakTopics, draftTest, studyDay, planMinutes, focusWeek, shortMistakeBatch, shortMistakeMinutes, shortMistakeTitle, plannedCardMinutes, plannedCardBatch } from '../utils/practice.js';
import { store } from '../store/db.js';
import {
  ICONS,
  escapeHtml,
  formatRussianDate,
  getGreeting,
  getTodayWeekdayIndex,
  openModal,
  parseTimeMinutes,
  showToast
} from '../utils/helpers.js';

const SUBJECT_PALETTE = [
  { color: '#5856D6', label: 'Индиго' },
  { color: '#007AFF', label: 'Синий' },
  { color: '#D97706', label: 'Янтарь' },
  { color: '#10B981', label: 'Изумруд' },
  { color: '#FF2D55', label: 'Малиновый' },
  { color: '#0D9488', label: 'Бирюза' },
  { color: '#1D1D1F', label: 'Графит' }
];

const SUBJECT_ICONS = ['pen', 'math', 'landmark', 'scale', 'book', 'spark'];

function horizonArt() {
  return `<svg class="horizon" viewBox="0 0 450 250" aria-hidden="true">
    <g fill="none" stroke="var(--rings,#dedbff)" opacity=".23">
      <circle cx="331" cy="122" r="118"/><circle cx="331" cy="122" r="96"/><circle cx="331" cy="122" r="75"/>
    </g>
    <circle cx="331" cy="122" r="53" fill="var(--sun,#ffe2b7)"/>
    <path d="M40 232 210 119 250 137 289 99 356 155 450 72V250H40" fill="var(--peaks,#ab9af3)"/>
    <path d="m233 151 56-52 45 38-42-21-9 12-10-2z" fill="#fff"/>
    <path d="M34 242 185 178 215 189 312 144 343 160 450 111V250H34" fill="var(--hills,#7465d7)"/>
    <path d="M0 250Q105 185 240 203T450 138V250" fill="var(--valley,#413782)"/>
    <path d="M122 250Q183 228 253 224T322 173Q330 207 227 210T98 250" fill="var(--trail,#b9a2ff)"/>
    <path d="M289 99V66" stroke="var(--pole,#fff)" stroke-width="2"/><path d="M290 66l27 7-27 8" fill="var(--flag,#ffb797)"/>
    <path d="M197 52v14m-7-7h14m197 8v10m-5-5h10M250 21v8m-4-4h8" stroke="#fff" opacity=".8" stroke-linecap="round"/>
  </svg>`;
}

const homeMaterialLabels = {
  notes: {name:'Конспект', open:'Открыть конспект', resume:'Вернуться к конспекту', empty:'Конспект ещё пуст.'},
  cards: {name:'Карточки', open:'Открыть карточки', resume:'Вернуться к карточкам', empty:'В этой теме ещё нет карточек.'},
  tests: {name:'Тесты', open:'Открыть тесты', resume:'Вернуться к тестам', empty:'В этом модуле ещё нет тестов.'}
};

function homeHasNotes(subject,topic) {
  return store.topicNotebooks(subject.id,topic.id).some(({note})=>note.blocks.some(block=>{
    if (block.mediaId || block.nodes?.length) return true;
    const value=blockText(block).trim();
    if (block.type==='h1' && value===topic.title.trim()) return false;
    return /[^\s|]/u.test(value);
  }));
}

function homeFirstLesson(preferred, preferredTests) {
  const testsByTopic = new Map(), materialsByTopic = new Map();
  const foundTests = subject => {
    if (!testsByTopic.has(subject.id)) {
      const entries=subject===preferred?preferredTests:store.getTestsForTopics(subject.id,new Set(subject.topics.map(t=>t.id)));
      testsByTopic.set(subject.id,new Set(entries.filter(t=>t.questions?.length).map(t=>t.topicId)));
    }
    return testsByTopic.get(subject.id);
  };
  const materials=(s,t)=>{
    if (!materialsByTopic.has(t)) materialsByTopic.set(t,{
      notes:homeHasNotes(s,t), cards:store.getFlashcards(t.id).some(c=>String(c?.front ?? '').trim() && String(c?.back ?? '').trim()),
      tests:foundTests(s).has(t.id)
    });
    return materialsByTopic.get(t);
  };
  const detail = (s,t,tab,recent) => {
    const tests=foundTests(s);
    const hasModuleTests=tests.has(t.id) || (!!t.module && s.topics.some(other=>other.module===t.module && tests.has(other.id)));
    const available=materials(s,t);
    const hasContent=name=>name==='tests'?hasModuleTests:available[name];
    const readyTab=hasContent(tab)?tab:Object.keys(homeMaterialLabels).find(hasContent);
    return {subject:s,topic:t,tab,recent,hasContent:hasContent(tab),hasModuleTests,readyTab};
  };
  // Respect an intentional visit to a tab on a real lesson, even if that tab
  // is empty. A deleted topic or a wholly blank lesson is not a resume target.
  const recent = lastMaterial.get(store.state);
  const recentSubject = recent && store.getSubject(recent.subjectId);
  const recentTopic = recentSubject && store.getActiveTopic(recentSubject.id);
  if (recentTopic && recentTopic.id===recent.topicId && Object.hasOwn(homeMaterialLabels,recent.tab)) {
    const result=detail(recentSubject,recentTopic,recent.tab,true);
    if(result.tab==='notes' && recent.noteTopicId===recentTopic.id && recent.noteId &&
       store.topicNotebooks(recentSubject.id,recentTopic.id).some(n=>n.id===recent.noteId)) result.noteId=recent.noteId;
    if (result.readyTab) return result;
  }

  if (!preferred) return null;
  const active=store.getActiveTopic(preferred.id);
  const rest=preferred.topics.filter(t=>t!==active);
  const order=[...(active && !active.completed?[active]:[]), ...rest.filter(t=>!t.completed),
    ...(active?.completed?[active]:[]), ...rest.filter(t=>t.completed)];
  for (const topic of order) {
    const available=materials(preferred,topic);
    const tab=Object.keys(homeMaterialLabels).find(key=>available[key]);
    if (tab) return detail(preferred,topic,tab,false);
  }
  return null;
}

function homeStarterTrainer(subject) {
  return trainersFor(subject).find(({key})=>{
    const bundled=trainerWarmups[key];
    return bundled?.length && bundled.every(task=>!task.photo && !task.map);
  });
}

export function renderHomeView(container, nav) {
  const subjects=store.getSubjects();
  const {profile}=store.state;
  const mistakes=store.getVisibleMistakes();
  const subject=store.getSubject(profile.studySubjectId) || store.getSubject(profile.lastSubjectId) || subjects[0];
  const topic=subject && store.getActiveTopic(subject.id);
  const now=new Date();
  const days=Math.round((Date.parse(profile.examDate)-Date.parse(studyDay(now)))/86400000);
  const today=store.getTodayFocusMinutes();
  const goal=Math.max(1,profile.dailyGoalMinutes || 120);
  const drafts=(store.state.testDrafts || []).filter(d=>draftTest(store,d));
  const pending=drafts[0];
  const cards=reviewCards(store);
  const due=cards.filter(e=>e.due);
  const deck=cards.filter(e=>e.subject===subject);
  const dueCount=deck.filter(e=>e.due).length;
  const errors=mistakes.filter(m=>m.subjectId===subject?.id).length;
  const tests=subject?store.getTestsForTopics(subject.id,new Set(subject.topics.map(t=>t.id))):[];
  const questions=Math.min(5,tests.reduce((n,t)=>n+(t.questions?.length || 0),0));
  const quick=options=>nav.navigate('review',{subjectId:subject.id,...options});
  const warmup=[
    {title:'Блиц',icon:'pen',info:questions?'Вопросов · '+questions:'Создать тест',
      run:()=>questions?quick({warmup:true}):nav.openSubject(subject.id,'tests')},
    {title:'Карточки',icon:'layers',info:deck.length?(dueCount?'Повторить · ':'Из всех · ')+Math.min(10,dueCount || deck.length):'Добавить',
      run:()=>deck.length?quick({quickCards:true}):nav.openSubject(subject.id,'cards')}
  ];
  if (errors) warmup.push({title:'Ошибки',icon:'refresh',info:'Разобрать · '+errors,run:()=>quick({drill:true})});
  const reviews=store.getDueReviewTopics();
  const weak=weakTopics(store)[0];
  const weekDay=getTodayWeekdayIndex(now);
  const lessons=store.getDaySchedule(weekDay>5?0:weekDay);
  const next=lessons.find(l=>weekDay>5 || parseTimeMinutes(l.end)>=now.getHours()*60+now.getMinutes());
  const tasks=[];
  let short;
  for (const candidate of new Set([subject,...subjects].filter(Boolean))) {
    short=shortMistakeBatch(store,candidate.id);
    if (short) break;
  }
  if (short?.draft && short.draft.id!==pending?.id) {
    tasks.push({title:short.draft.title || 'Короткая отработка',
      detail:`${short.subject.name} · Ответов: ${short.answered} из ${short.total}`,
      minutes:Math.max(shortMistakeMinutes,(short.total-short.answered)*shortMistakeMinutes), actionLabel:'Продолжить',
      valid:()=>shortMistakeBatch(store,short.subject.id)?.draft?.id===short.draft.id,
      run:()=>nav.navigate('review',{subjectId:short.subject.id,draft:short.draft.id})});
  } else if (short && !short.draft) {
    tasks.push({title:shortMistakeTitle(short.total),detail:short.subject.name+' · короткая отработка',
      minutes:short.total*shortMistakeMinutes,unitMinutes:shortMistakeMinutes, mistakeBatch:short,
      valid:step=>{
        const current=shortMistakeBatch(store,short.subject.id,step.minutes);
        const wanted=short.rows.slice(0,step.minutes/shortMistakeMinutes);
        return current?.rows?.length===wanted.length && current.rows.every((row,i)=>row.key===wanted[i].key);
      },
      run:step=>nav.navigate('review',{subjectId:short.subject.id,shortDrill:step.minutes})});
  }
  if (reviews.length) tasks.push({title:'Повторить темы',minutes:Math.min(20,reviews.length*5),
    run:()=>nav.navigate('review')});
  if (weak) tasks.push({title:weak.topic.title,minutes:20,
    valid:()=>store.getSubject(weak.subject.id)?.topics.some(t=>t.id===weak.topic.id),run:()=>{
    store.setActiveTopic(weak.subject.id,weak.topic.id,true);
    nav.openSubject(weak.subject.id,'tests');
  }});
  const focus=mins=>subject?nav.startFocusTimer(mins,subject.id):openAddSubjectModal();
  const openSubjectPlan=s=>s?nav.openSubject(s.id,'plan'):openAddSubjectModal();
  const resume=d=>nav.navigate('review',{draft:d.id});
  const plan=()=>{
    const steps=tasks.slice();
    const mode=store.mode, oge=store.isOge, workspace=store.workspace, state=store.state;
    const planDue=reviewCards(store).filter(row=>row.due);
    if (planDue.length) {
      steps.unshift({title:'Повторить карточки',minutes:plannedCardMinutes(planDue.length), cardPlan:true,
        detail:'Оценки сохраняются, очередь составляется заново',
        run:(step,keyboard)=>nav.navigate('review',{plannedCards:{workspace,state,mode,oge,batch:step.cardBatch,keyboard}})});
    } else if (questions && !steps.length) {
      steps.push({title:'Блиц · '+subject.name,minutes:questions*2,
        valid:()=>!!store.getSubject(subject.id),run:warmup[0].run});
    }
    if (pending) steps.unshift({title:draftJourney.title,detail:draftJourney.detail,actionLabel:'Продолжить',
      minutes:Math.max(3,Math.min(35,(pending.total-pending.answered)*2)),
      valid:()=>store.state.testDrafts?.some(d=>d.id===pending.id && draftTest(store,d)),run:draftJourney.run});
    const {lesson, subject:studySubject, journey:next, openLessonTab}=resolveStudy();
    if (lesson) {
      const tab=lesson.readyTab;
      const testsAlreadyListed=weak?.subject.id===studySubject.id && weak.topic.id===lesson.topic.id;
      const topicStillExists=()=>store.getSubject(studySubject.id)?.topics.some(t=>t.id===lesson.topic.id);
      if (tab!=='tests' || !testsAlreadyListed) {
        steps.push({title:lesson.topic.title,detail:studySubject.name+' · '+homeMaterialLabels[tab].name,minutes:30,
          valid:topicStillExists,run:tab===lesson.tab?next.run:()=>openLessonTab(tab)});
      }
      if (tab!=='tests' && lesson.hasModuleTests && !testsAlreadyListed) {
        steps.push({title:'Тесты модуля',detail:studySubject.name,minutes:20,valid:topicStillExists,run:()=>openLessonTab('tests')});
      }
    } else {
      const warmup=next.kind==='warmup';
      steps.push({title:warmup?next.title:next.action,
        detail:warmup?studySubject.name+' · Офлайн-разминка':studySubject?.name,minutes:warmup?5:10,
        valid:()=>!studySubject || !!store.getSubject(studySubject.id),run:next.run});
    }
    const week=focusWeek(store.state.focusSessions || []);
    openModal((sheet,close)=>{
      sheet.innerHTML=`<div class="flow-row"><h3>План на сегодня</h3>
        <button class="btn btn-soft btn-sm" data-cancel>Закрыть</button></div>
        <p class="study-muted">Выберите свободное время. Сначала незавершённый тест и повторение, затем занятие. Минуты ориентировочные, таймер не запускается.</p>
        <div class="study-actions">${[15,30,60,90].map(minutes=>`<button class="btn btn-sm" data-length="${minutes}">${minutes} мин</button>`).join('')}</div>
        <div class="flow-list session-plan"></div>
        <h4>Фокус за неделю · ${week.reduce((sum,d)=>sum+d.minutes,0)} мин</h4>
        <div class="week-chart">${week.map(({date,minutes})=>`<div>
          <b>${minutes}</b><span style="height:${Math.max(3,Math.round(52*minutes/Math.max(1,...week.map(d=>d.minutes))))}px"></span>
          ${date.toLocaleDateString('ru-RU',{weekday:'short'})}</div>`).join('')}</div>`;
      const draw=budget=>{
        const agenda=planMinutes(steps,budget).map(step=>step.cardPlan
          ? {...step,cardBatch:plannedCardBatch(planDue,step.minutes)} : step);
        sheet.querySelectorAll('[data-length]').forEach(btn=>{
          const active=+btn.dataset.length===budget;
          btn.setAttribute('aria-pressed',String(active));
          btn.className='btn btn-sm '+(active?'btn-primary':'btn-soft');
          btn.onclick=()=>draw(+btn.dataset.length);
        });
        sheet.querySelector('.session-plan').innerHTML=agenda.map(({title,minutes,detail,actionLabel,mistakeBatch,cardBatch},i)=>
          `<button class="flow-row flow-link" data-action="${i}"${mistakeBatch?' data-plan-short':''}${cardBatch?' data-plan-cards':''}><span class="flow-title">${escapeHtml(
            mistakeBatch?shortMistakeTitle(minutes/shortMistakeMinutes):cardBatch?title+' · '+cardBatch.length:title)}${detail?`<small>${escapeHtml(detail)}</small>`:''}</span>
          <b>${actionLabel || minutes+' мин'}</b>${ICONS.chevronRight}</button>`).join('');
        sheet.querySelectorAll('[data-action]').forEach(btn=>btn.onclick=event=>{
          const step=agenda[btn.dataset.action];
          const keyboard=step.cardPlan && cardKeyboardActivation(event);
          const onHome=container.isConnected || !!document.getElementById('view-root')?.querySelector('.dashboard');
          if (step.cardPlan && !btn.isConnected) return;
          close();
          if (!onHome || store.mode!==mode || store.isOge!==oge ||
              ((step.mistakeBatch || step.cardPlan) && store.workspace!==workspace) ||
              (step.cardPlan && store.state!==state) || (step.valid && !step.valid(step))) {
            showToast('План обновился. Откройте его заново.');
            return;
          }
          step.run(step,keyboard);
        });
      };
      sheet.querySelector('[data-cancel]').onclick=close;
      draw([90,60,30,15].find(n=>n<=goal-today) || 15);
    });
  };
  const duration=reviewMinutes(due.length,mistakes.length,reviews.length);
  const draftJourney=pending?{
    kind:'draft', label:pending.mode==='exam'?'Экзамен':'Тренировка', title:pending.title || 'Незавершённый тест',
    detail:'Ответов · '+pending.answered+' из '+pending.total, action:'Продолжить тест',
    run:()=>resume(pending)
  }:null;
  let study;
  function resolveStudy() {
    if (study) return study;
    const lesson=homeFirstLesson(subject,tests);
    const starter=!lesson && subject ? homeStarterTrainer(subject) : null;
    const studySubject=lesson?.subject || subject;
    const openPlan=()=>openSubjectPlan(studySubject);
    const openLessonTab=tab=>{
      const {subject:s,topic:t}=lesson;
      if (store.getActiveTopic(s.id)?.id!==t.id) store.setActiveTopic(s.id,t.id,true);
      if(tab==='notes' && lesson.noteId) nav.openSubject(s.id,tab,{noteId:lesson.noteId,noteTopicId:t.id});
      else nav.openSubject(s.id,tab);
    };
    const material=lesson && homeMaterialLabels[lesson.tab];
    const journey=lesson?{
      kind:'material', label:material.name, title:lesson.topic.title,
      detail:lesson.hasContent?[lesson.topic.module, (lesson.subject.topics.indexOf(lesson.topic)+1)+' / '+lesson.subject.topics.length].filter(Boolean).join(' · ')
        :material.empty,
      action:lesson.recent?(lesson.hasContent?'Продолжить занятие':material.resume):material.open,
      run:()=>openLessonTab(lesson.tab)
    }:starter?{
      kind:'warmup', label:'Разминка · Офлайн', title:starter.title,
      detail:'2 задания · не нужны интернет и ИИ',
      action:'Начать разминку',
      run:()=>nav.navigate('trainers',{subjectId:studySubject.id,homeWarmup:starter.key})
    }:{
      kind:subject?'plan':'subject', label:'План подготовки',
      title:subject?'Составьте план по предмету':'Добавьте первый предмет',
      detail:topic?'Добавьте к теме конспект, карточки или тест, чтобы начать занятие.'
        :subject?'Готовой разминки пока нет. Добавьте первую тему вручную.':'Выберите предмет для подготовки.',
      action:topic?'Открыть план':subject?'Составить план':'Добавить предмет', run:openPlan
    };
    return study={lesson,subject:studySubject,journey,openLessonTab,openPlan};
  }
  const preview=pending?null:resolveStudy();
  const mainSubj=pending?store.getSubject(pending.subjectId):preview.subject;
  const journey=draftJourney || preview.journey;
  const secondary=preview?.lesson?.hasModuleTests && preview.lesson.tab!=='tests'?'tests':
    (preview?.lesson || preview?.journey.kind==='warmup')?'plan':null;
  container.innerHTML=`<div class="page-container dashboard">
    <header class="flow-row dash-heading">
      <div><div class="eyebrow-date">${escapeHtml(formatRussianDate(now))} · ${store.examLabel}</div>
        <h1 class="large-title">${getGreeting(now)}</h1></div>
      <div class="study-actions">
        ${store.mode==='demo'?'<button data-nav="settings" class="demo-link">Демо</button>':''}
        <button class="icon-btn" id="find-notes" aria-label="Поиск по материалам">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/></svg>
        </button>
        <button class="icon-btn" data-nav="settings" aria-label="Настройки">${ICONS.sliders}</button>
      </div>
    </header>
    <section class="study-hero" data-home-step="${journey.kind}">
      ${horizonArt()}
      <div class="hero-copy">
        <div class="hero-label">${escapeHtml(mainSubj?.name || 'Фокус')} · ${journey.label}</div>
        <h2>${escapeHtml(journey.title)}</h2>
        <p class="hero-step-detail">${escapeHtml(journey.detail)}</p>
        <div class="study-actions"><button class="btn" id="continue" type="button">${journey.action}${ICONS.chevronRight}</button>
        ${secondary==='tests'?'<button class="hero-tests" id="hero-tests" type="button">Тесты</button>':
          secondary==='plan'?'<button class="hero-tests" id="hero-plan" type="button">План предмета</button>':''}</div>
      </div>
    </section>
    ${drafts.length>1?`<details class="other-drafts card"><summary>Ещё незавершённых попыток · ${drafts.length-1}</summary>
      ${drafts.slice(1).map((d,i)=>`<button class="flow-row flow-link" data-draft="${i+1}"><span>${escapeHtml(d.title)} · ${d.mode==='exam'?'Экзамен':'Тренировка'}</span><b>${d.answered}/${d.total}</b></button>`).join('')}</details>`:''}
    <div class="card flow-list home-review">
      <button class="flow-link flow-row" data-nav="review">
        <span class="tile-icon">${ICONS.refresh}</span>
        <span class="flow-title">Повторение${duration?` · ≈ ${duration} мин`:''}<small class="tabular"><span>Карточки · ${due.length}</span>
          <span>Темы · ${reviews.length}</span><span>Ошибки · ${mistakes.length}</span></small></span>
        ${ICONS.chevronRight}
      </button>
    </div>
    <div class="dashboard-grid">
      <section>
        <div class="section-header"><h2 class="section-title">Разминка</h2>
          <button class="section-link" id="day-plan">Распределить время</button>
        </div>
        <div class="card warmup">
          ${subject?`<select id="today-subject" class="ege-input" aria-label="Предмет для разминки и таймера">
            ${subjects.map(s=>`<option value="${escapeHtml(s.id)}" ${subject===s?'selected':''}>${escapeHtml(s.name)}</option>`).join('')}
          </select>`:''}
          ${topic?`<div class="warmup-grid">${warmup.map((task,i)=>`
            <button data-quick="${i}">${ICONS[task.icon]}<strong>${task.title}</strong><small>${task.info}</small></button>`).join('')}</div>`:
            `<button class="flow-link flow-row" id="start-plan"><span class="tile-icon">${ICONS.book}</span>
              <span class="flow-title">${subject?'Составить план':'Добавить предмет'}<small>Добавьте первую тему для тренировки</small></span>${ICONS.chevronRight}</button>`}
          <div class="focus-box">
            <div class="flow-row">
              <div><strong>Фокус</strong><span class="tabular">${today} / ${goal} мин</span></div>
              ${subject?`<button class="btn btn-soft-blue btn-sm" data-min="25" title="Запустить таймер на 25 минут">${ICONS.timer}25 мин</button>
              <button class="btn btn-soft btn-sm" data-min="50" title="Запустить таймер на 50 минут">50 мин</button>`:''}
            </div>
            <div class="progress-track"><div class="progress-fill" style="width:${Math.min(100,today/goal*100)}%"></div></div>
          </div>
        </div>
      </section>
      <section>
        <div class="section-header"><h2 class="section-title">Мои предметы</h2>
          <button class="section-link" id="btn-add-subject">+ Предмет</button></div>
        <div class="flow-list card">
          ${subjects.map((s,i)=>{
            const done=s.topics.filter(t=>t.completed).length;
            const total=s.topics.length;
            return `<button class="flow-link flow-row" data-subject="${i}">
              <span class="tile-icon" style="color:${s.color};background:${s.softBg}">${ICONS[s.icon] || ICONS.book}</span>
              <span class="flow-title">${escapeHtml(s.name)}
                ${total?`<span class="progress-track"><span class="progress-fill" style="width:${done/total*100}%;background:${s.color}"></span></span>`:'<small>Составить план</small>'}
              </span><span class="study-muted tabular">${total?done+' / '+total:''}</span>${ICONS.chevronRight}</button>`;
          }).join('') || '<p class="study-muted">Начните с кнопки «+ Предмет»</p>'}
        </div>
      </section>
    </div>
    <div class="card flow-list school-summary">
      ${days>=0 || store.isOge?`<button class="flow-link flow-row" data-nav="settings"><span class="tile-icon">${ICONS.chart}</span>
        <span class="flow-title">${days>=0?`До ${store.examLabel} · ${days} дн.`:`Указать дату ${store.examLabel}`}</span>${ICONS.chevronRight}</button>`:''}
      <button class="flow-link flow-row" data-nav="schedule"><span class="tile-icon">${ICONS.calendar}</span>
        <span class="flow-title">Школа${weekDay>5?' · Понедельник':''}
          <small>${next?escapeHtml(next.start+' · '+next.title):lessons.length?'Уроки на сегодня закончились':'Заполнить расписание'}</small>
        </span>${ICONS.chevronRight}</button>
    </div>
  </div>`;
  const get=sel=>container.querySelector(sel);
  get('#day-plan').onclick=plan;
  get('#continue').onclick=journey.run;
  get('#hero-tests')?.addEventListener('click',()=>preview.openLessonTab('tests'));
  get('#hero-plan')?.addEventListener('click',()=>preview.openPlan());
  get('#today-subject')?.addEventListener('change',e=>store.selectStudySubject(e.target.value));
  get('#start-plan')?.addEventListener('click',()=>openSubjectPlan(subject));
  get('#find-notes').onclick=()=>openNoteSearch(nav);
  get('#btn-add-subject').onclick=openAddSubjectModal;
  container.querySelectorAll('[data-draft]').forEach(btn=>btn.onclick=()=>resume(drafts[btn.dataset.draft]));
  container.querySelectorAll('[data-min]').forEach(btn=>btn.onclick=()=>focus(+btn.dataset.min));
  container.querySelectorAll('[data-quick]').forEach(btn=>btn.onclick=warmup[btn.dataset.quick].run);
  container.querySelectorAll('[data-subject]').forEach(btn=>btn.onclick=()=>nav.openSubject(subjects[btn.dataset.subject].id,'plan'));
}

export function openAddSubjectModal() {
  let chosenColor = SUBJECT_PALETTE[0].color;
  let chosenIcon = 'book';

  openModal((sheet, close) => {
    const draw = () => {
      const fields = [...sheet.querySelectorAll('input,select')].map(input=>[input.id,input.value]);
      sheet.innerHTML = `
        <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:16px;">
          <h3 style="margin:0; font-size:20px; font-weight:700;">Новый предмет</h3>
          <button class="btn btn-soft btn-sm" id="modal-cancel">Отмена</button>
        </div>

        <div class="form-group">
          <label class="form-label">Название предмета</label>
          <input class="ege-input" id="subj-name-in" placeholder="Например: Английский язык или Физика" autofocus />
        </div>

        ${store.isOge?`<div class="form-group">
          <label for="subj-goal-in" class="form-label">Целевая отметка ОГЭ</label>
          <select class="ege-input" id="subj-goal-in"><option>5</option><option>4</option><option>3</option></select>
          <p class="study-muted" data-oge-info></p>
        </div>`:`<div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
          <div class="form-group">
            <label class="form-label">Целевой балл (из 100)</label>
            <input class="ege-input" id="subj-goal-in" type="number" min="1" max="100" value="90" />
          </div>
          <div class="form-group">
            <label class="form-label">Макс. первичный балл</label>
            <input class="ege-input" id="subj-maxp-in" type="number" min="5" max="100" value="50" />
          </div>
        </div>`}

        <div class="form-group">
          <label class="form-label">Акцентный цвет</label>
          <div class="color-swatches">
            ${SUBJECT_PALETTE.map(
              (sw) => `
              <button type="button" class="color-swatch ${sw.color === chosenColor ? 'selected' : ''}"
                style="background:${sw.color};" data-pick-color="${sw.color}" title="${sw.label}"></button>
            `
            ).join('')}
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Иконка</label>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            ${SUBJECT_ICONS.map(
              (ic) => `
              <button type="button" class="icon-btn" data-pick-icon="${ic}"
                style="width:40px;height:40px; border:${ic === chosenIcon ? '2px solid var(--text-primary)' : '1px solid var(--border-hairline)'};">
                <span style="width:19px;height:19px;display:inline-flex;">${ICONS[ic]}</span>
              </button>
            `
            ).join('')}
          </div>
        </div>

        <button class="btn btn-primary" id="modal-create-subj" style="width:100%; margin-top:8px;">Добавить предмет</button>
      `;

      for (const [id,value] of fields) sheet.querySelector('#'+id).value=value;
      if (store.isOge) {
        const input=sheet.querySelector('#subj-name-in');
        input.oninput=()=>{
          const plan=ogeBlueprint({name:input.value});
          sheet.querySelector('[data-oge-info]').textContent=plan
            ? `ОГЭ · ${plan.totalTasks} зад. · до ${plan.maxPrimary} баллов`
            : 'Если для предмета нет структуры ОГЭ, будут доступны план и тренировки по темам.';
        };
        input.oninput();
      }
      sheet.querySelector('#modal-cancel').onclick = close;
      sheet.querySelectorAll('[data-pick-color]').forEach((b) => {
        b.onclick = () => {
          chosenColor = b.getAttribute('data-pick-color');
          draw();
        };
      });
      sheet.querySelectorAll('[data-pick-icon]').forEach((b) => {
        b.onclick = () => {
          chosenIcon = b.getAttribute('data-pick-icon');
          draw();
        };
      });
      sheet.querySelector('#modal-create-subj').onclick = () => {
        const name = sheet.querySelector('#subj-name-in').value.trim();
        const targetScore = sheet.querySelector('#subj-goal-in').value;
        const maxPrimary = sheet.querySelector('#subj-maxp-in')?.value;
        if (!name) {
          showToast('Введите название предмета');
          return;
        }
        try {
          store.addSubject({name, color:chosenColor, icon:chosenIcon, targetScore, maxPrimary});
        } catch (error) {
          showToast(error.message);
          return;
        }
        close();
        showToast(`Предмет «${name}» добавлен`);
      };
    };
    draw();
  });
}
