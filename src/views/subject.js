import {promptGuidance} from '../utils/promptGuidance.js';
import { examContext } from '../utils/oge.js';
import { blockText } from '../utils/noteBlocks.js';
import { cardKeyboardActivation, focusCardKeyboardControl, renderCardSession } from './review.js';
import { addStudyButton, copyStudyPrompt, promptWithWishes } from '../utils/generate.js';
import { buildPlanPrompt, parseStudyPlan } from '../utils/studyPlan.js';
import { store } from '../store/db.js';
import { ICONS, escapeHtml, openModal, showToast } from '../utils/helpers.js';
import { isTopicDueForReview } from '../utils/egeScale.js';
import { renderRichTextWithMath } from '../utils/math.js';
import {
  parseAiJsonLenient,
  salvageObjectsFromBrokenArray
} from '../utils/aiJsonParser.js';
import { renderTopicNotesEditor } from './editor.js';
import {
  renderTopicTestsView, warmupTest, renderActiveTestRunner, buildModuleFinal, moduleFinalId,
  buildModulePrompt, checkModuleSet, moduleFinalFromSet
} from './tests.js';
import { dropDrafts, topicScores, lastMaterial } from '../utils/practice.js';
import { openStudySet, studySetNotes } from './studySets.js';
import { openPlanOrder } from './planOrder.js';
import { trainersFor } from '../utils/trainerCatalog.js';
import { openNoteSearch } from './noteSearch.js';
import { revealNoteLine } from './noteViewport.js';
import { renderTopicNoteChooser, topicNoteEditorActionMarkup, topicNoteStickyBackMarkup } from './noteChooser.js';

const planMountScopes = new WeakMap();
const topicLevels={difficulty:['Сложность','Лёгкая','Средняя','Сложная'],priority:['Приоритет','Низкий','Обычный','Высокий']};
function topicLevelFields(topic={}) {
  return '<div class="topic-levels">'+Object.entries(topicLevels).map(([field,labels])=>
    `<label class="form-label">${labels[0]}<select class="ege-input" name="${field}">
      <option value="">Не задано</option>
      ${labels.slice(1).map((label,i)=>`<option value="${i+1}" ${topic[field]===i+1?'selected':''}>${label}</option>`).join('')}
    </select></label>`).join('')+'</div>';
}
function readTopicLevels(form) {
  return Object.fromEntries(Object.keys(topicLevels).map(field=>[field,+form.querySelector('[name="'+field+'"]').value]));
}

function offerModuleFinal(subject,module,nav) {
  const topics=subject.topics.filter(t=>t.module===module);
  if(!topics.length || topics.some(t=>!t.completed))return;
  const id=moduleFinalId(subject,module);
  const draft=store.state.testDrafts?.find(d=>d.testId===id);
  const start=finalTest=>nav.openSubject(subject.id,'plan',{finalTest,module});
  const context=(module || 'Основной план')+' · тем и подтем — '+topics.length;
  openStudySet({
    subject,setId:id,label:'Итоговая контрольная',
    description:context+'. В контрольную войдут все темы. Прогресс сохраняется автоматически.'+
      (draft?' Выполнено '+draft.answered+' из '+draft.total+'.':''),
    existing:{resume:Boolean(draft),start:()=>start(draft?.session || buildModuleFinal(subject,module))},
    configure:()=>({
      prompt:buildModulePrompt(subject,module),context,note:studySetNotes(topics),
      minCount:topics.length,defaultCount:20
    }),
    validate:(data,count)=>checkModuleSet(subject,module,data,count),
    run(set) {
      if(draft?.session?.variantId===set.id)return start(draft.session);
      if(draft) {
        if(!confirm('Начать другой вариант? Ответы в незавершённой контрольной будут удалены.'))return false;
        dropDrafts(store.state,d=>d.id===draft.id);
        store.save(true,true);
      }
      start(moduleFinalFromSet(subject,module,set));
    }
  });
}

export function renderSubjectView(container, nav, viewState) {
  const { subjectId, subTab = 'plan', options = {} } = viewState;
  const subject = store.getSubject(subjectId);

  if (!subject) {
    nav.navigate('home');
    return;
  }

  const trainerCount=trainersFor(subject).length;
  if (options.finalTest) {
    container.innerHTML='<div class="page-container"></div>';
    renderActiveTestRunner(container.firstElementChild,subject,null,options.finalTest,'exam',{
      exitLabel:'К плану',backResultsLabel:'К плану',
      onExit:()=>nav.openSubject(subject.id,'plan',{expanded:new Map([[options.module,true]])}),
      onDrillMistakes:()=>nav.navigate('review',{subjectId:subject.id,drill:true})
    });
    return;
  }
  const activeTopic = store.getActiveTopic(subject.id);
  if (activeTopic && ['cards','tests'].includes(subTab)) {
    lastMaterial.set(store.state,{subjectId,topicId:activeTopic.id,tab:subTab});
  }
  const totalTopics = subject.topics.length;
  const doneTopics = subject.topics.filter((t) => t.completed).length;
  const activeIdx = activeTopic ? subject.topics.findIndex((t) => t.id === activeTopic.id) : -1;

  const notebooks = activeTopic ? store.topicNotebooks(subject.id, activeTopic.id) : [];
  const noteExists = notebooks.length !== 0;
  let beforeNotesLeave = () => true;
  const moduleTests = activeTopic ? store.getTestsForModule(subject.id, activeTopic.id) : [];
  const topicCards = activeTopic ? store.getFlashcards(activeTopic.id) : [];

  container.innerHTML = `
    <div class="ios-topbar">
      <div class="ios-topbar-inner">
        <button class="btn btn-soft btn-sm" id="btn-back-home" aria-label="Главная" style="padding:6px var(--subject-home-inline,11px);">
          <span style="width:16px;height:16px;display:inline-flex;">${ICONS.chevronLeft}</span>
          <span>Главная</span>
        </button>

        <div data-subject-top-label style="display:flex; align-items:center; gap:8px; min-width:0;">
          <span style="width:10px;height:10px;border-radius:50%;background:${subject.color};flex-shrink:0;"></span>
          <span style="font-weight:650; font-size:16px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
            <span class="subject-long">${escapeHtml(subject.name)}</span><span class="subject-short">${escapeHtml(subject.shortName || subject.name)}</span>
          </span>
        </div>

        <div data-subject-top-actions style="display:flex; align-items:center; gap:var(--subject-action-gap,6px);">
          <button class="icon-btn" id="btn-subj-timer" title="Фокус по предмету">
            <span style="width:17px;height:17px;display:inline-flex;">${ICONS.timer}</span>
          </button>
          <button class="icon-btn" id="btn-add-topic" title="Добавить тему в план">
            <span style="width:18px;height:18px;display:inline-flex;">${ICONS.plus}</span>
          </button>
        </div>
      </div>
    </div>

    <div class="page-container" style="padding-top:14px;">
      <div class="segmented-control" role="tablist">
        <button class="segment-btn ${subTab === 'plan' ? 'active' : ''}" data-subtab="plan">
          План <span class="tabular" style="opacity:0.65;">${doneTopics}/${totalTopics}</span>
        </button>
        <button class="segment-btn ${subTab === 'notes' ? 'active' : ''}" data-subtab="notes">
          Конспект ${noteExists ? '•' : ''}
        </button>
        <button class="segment-btn ${subTab === 'cards' ? 'active' : ''}" data-subtab="cards">
          Карточки <span class="tabular" style="opacity:0.65;">${topicCards.length}</span>
        </button>
        <button class="segment-btn ${subTab === 'tests' ? 'active' : ''}" data-subtab="tests">
          Тесты <span class="tabular" style="opacity:0.65;">${moduleTests.length}</span>
        </button>
      </div>

      ${
        activeTopic && subTab!=='plan'
          ? `
        <div class="topic-context-bar">
          <div class="topic-context-info">
            <div class="topic-motion-copy">
            <div class="topic-context-label">
              <span style="width:7px;height:7px;border-radius:50%;background:${subject.color};display:inline-block;"></span>
              <span>${activeTopic.parentId ? 'Подтема' : 'Тема'} ${activeIdx + 1} из ${totalTopics}${activeTopic.completed ? ' · Закрыта' : ''}</span>
            </div>
            <div class="topic-context-name">${escapeHtml(activeTopic.title)}</div>
            </div>
            <button class="section-link topic-practice" id="topic-practice">Закрепить тему →</button>
          </div>
          <div style="display:flex; align-items:center; gap:5px; flex-shrink:0;">
            <button class="icon-btn" id="btn-prev-topic" ${activeIdx <= 0 ? 'disabled style="opacity:0.35;"' : ''} title="Предыдущая тема">
              <span style="width:16px;height:16px;display:inline-flex;">${ICONS.chevronLeft}</span>
            </button>
            <button class="icon-btn" id="btn-next-topic" ${activeIdx >= totalTopics - 1 ? 'disabled style="opacity:0.35;"' : ''} title="Следующая тема">
              <span style="width:16px;height:16px;display:inline-flex;">${ICONS.chevronRight}</span>
            </button>
          </div>
        </div>
      `
          : ''
      }

      ${trainerCount && ['plan','tests'].includes(subTab)?`<button class="history-entry" id="history-lab">
        <span class="module-icon">${ICONS.layers}</span>
        <span>Тренажёры<small>Доступно · ${trainerCount}</small></span>${ICONS.chevronRight}</button>`:''}
      <div id="subject-tab-mount"></div>
    </div>
  `;

  container.querySelector('#btn-back-home').onclick = () => { if (beforeNotesLeave()) nav.navigate('home'); };
  container.querySelector('#btn-subj-timer').onclick = () => nav.startFocusTimer(25, subject.id);
  container.querySelector('#btn-add-topic').onclick = () => openAddTopicModal(subject);

  container.querySelectorAll('[data-subtab]').forEach((btn) => {
    btn.onclick = () => {
      if (beforeNotesLeave()) nav.openSubject(subject.id, btn.getAttribute('data-subtab'));
    };
  });

  const stepTopic=(event,direction)=>{
    const target=activeIdx>=0 && subject.topics[activeIdx+direction];
    if(!target || !container.isConnected || !event.currentTarget.isConnected || !beforeNotesLeave()) return;
    nav.changeSubjectTopic(subject.id,target.id,direction,cardKeyboardActivation(event));
  };
  container.querySelector('#btn-prev-topic')?.addEventListener('click',event=>stepTopic(event,-1));
  container.querySelector('#btn-next-topic')?.addEventListener('click',event=>stepTopic(event,1));

  const mount = container.querySelector('#subject-tab-mount');
  container.querySelector('#topic-practice')?.addEventListener('click',()=>{
    if (!beforeNotesLeave()) return;
    const errors=store.state.mistakes.filter(m=>m.subjectId===subjectId && m.topicId===activeTopic.id);
    const tests=moduleTests.filter(t=>t.topicId===activeTopic.id);
    const quiz=warmupTest(subject,tests);
    const back=()=>nav.openSubject(subjectId,subTab);
    const create=(tab,anchor)=>{
      nav.openSubject(subjectId,tab);
      document.querySelector(`[data-create-for="${anchor}"]`)?.click();
    };
    const run=test=>renderActiveTestRunner(container.querySelector('.page-container'),subject,activeTopic,test,'practice',{
      exitLabel:'К теме',backResultsLabel:'К теме',onExit:back,
      onDrillMistakes:()=>nav.navigate('review',{subjectId,drill:true})
    });
    openModal((sheet,close)=>{
      sheet.innerHTML=`<div class="flow-row"><h3>Закрепить тему</h3><button class="btn btn-soft btn-sm" data-close>Закрыть</button></div>
        <p class="study-muted">${escapeHtml(activeTopic.title)}</p>
        <div class="action-list">
          ${errors.length?`<button class="btn btn-primary" data-errors>Ошибки · ${errors.length}</button>`:''}
          <button class="btn btn-soft-blue" data-quiz>${quiz?'Блиц · '+quiz.questions.length:'Добавить тест'}</button>
          <button class="btn btn-soft" data-deck>${topicCards.length?'Карточки · '+topicCards.length:'Добавить карточки'}</button>
        </div>`;
      sheet.querySelector('[data-close]').onclick=close;
      sheet.querySelector('[data-errors]')?.addEventListener('click',()=>{
        close();
        run({id:'mistakes_topic_'+JSON.stringify([subjectId,activeTopic.id]),subjectId,isMistakeDrill:true,
          title:'Ошибки · '+activeTopic.title,questions:errors.map(m=>({...m.question,_mistakeKey:m.key}))});
      });
      sheet.querySelector('[data-quiz]').onclick=()=>{
        close();
        if (quiz) run({...quiz,title:'Закрепление · '+activeTopic.title});
        else create('tests','btn-copy-ai-prompt');
      };
      sheet.querySelector('[data-deck]').onclick=event=>{
        const keyboard=cardKeyboardActivation(event);
        close();
        if (topicCards.length) renderCardSession(container.querySelector('.page-container'),
          topicCards.map(card=>({subject,topic:activeTopic,card})),returnToTopic=>{
            back();
            if (returnToTopic) focusCardKeyboardControl(
              container.isConnected ? container : document.getElementById('view-root'),'#topic-practice');
          },keyboard);
        else create('cards','btn-fc-ai-prompt');
      };
    });
  });
  container.querySelector('#history-lab')?.addEventListener('click',()=>nav.navigate('trainers',{subjectId:subject.id,fromTab:subTab}));

  // Позволяем запустить блиц даже если в предмете не выбрана открытая тема
  if (subTab === 'tests' && (options.runBlitz || options.runMistakes)) {
    viewState.options = {};
    renderTopicTestsView(mount, subject, activeTopic, options);
    return;
  }

  if (!activeTopic && subTab !== 'plan') {
    mount.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon" style="background:${subject.softBg}; color:${subject.color};">${ICONS.layers}</div>
        <div style="font-weight:650;">В плане предмета пока нет тем</div>
        <p style="margin:0; font-size:14px; color:var(--text-secondary);">Добавьте первую тему в план, чтобы вести по ней конспекты, тесты и карточки.</p>
        <button class="btn btn-primary btn-sm" id="btn-empty-create-topic" style="margin-top:6px;">+ Добавить первую тему</button>
        ${subTab === 'notes' ? '<button class="btn btn-soft-blue btn-sm" id="empty-search">Поиск в конспектах</button>' : ''}
      </div>
    `;
    mount.querySelector('#btn-empty-create-topic').onclick = () => openAddTopicModal(subject);
    mount.querySelector('#empty-search')?.addEventListener('click', () => openNoteSearch(nav));
    return;
  }

  if (subTab === 'plan') {
    renderPlanSubTab(mount, subject, activeTopic, nav, options);
  } else if (subTab === 'notes') {
    const topicId = activeTopic.id;
    const requested = typeof options.noteId === 'string';
    const linked = requested && options.noteTopicId === topicId
      ? notebooks.find(n => n.id === options.noteId) : undefined;
    const hasIndex = Number.isInteger(options.noteIndex) && options.noteIndex >= 0;
    const wantsBlock = typeof options.noteBlockId === 'string' && options.noteBlockId.length>0;
    const scopedBlock = wantsBlock && options.noteTopicId === topicId;
    const legacy = !requested && (wantsBlock ? scopedBlock
      : hasIndex && (options.noteTopicId == null || options.noteTopicId === topicId))
      ? notebooks.find(n => n.id === topicId) : undefined;
    const invalidLink = (requested && !linked) || ((wantsBlock || hasIndex) && !linked && !legacy);
    const keepPicker = options.notePickerTopicId === topicId || invalidLink;
    const chosen = linked || legacy || (!keepPicker && notebooks.length === 1 ? notebooks[0] : undefined);
    // Stable search results never fall back to a positional index if they become stale.
    const searchTarget = scopedBlock && (linked || legacy)
      ? {blockId:options.noteBlockId,keyboard:options.noteJumpKeyboard===true} : undefined;
    const index = !wantsBlock && hasIndex && (linked || legacy) ? options.noteIndex : undefined;
    const selected = chosen?.id;
    const hasList = notebooks.length > 1;
    const record = selected ? { noteId: selected, noteTopicId: topicId } : {};
    lastMaterial.set(store.state, { subjectId, topicId, tab: subTab, ...record });

    const open = (id, noteFocus) => nav.openSubject(subjectId, 'notes', { noteId: id, noteTopicId: topicId, noteFocus });
    const add = () => {
      if (!mount.isConnected || !beforeNotesLeave()) return;
      const id = store.addTopicNotebook(subjectId, topicId);
      if (id) open(id, 'new');
      else showToast('Не удалось создать конспект. Откройте тему заново.');
    };
    if (!chosen && notebooks.length) {
      viewState.options = keepPicker ? { notePickerTopicId: topicId } : {};
      renderTopicNoteChooser(mount, notebooks, {
        onOpen: (id, event) => {
          if (mount.isConnected && notebooks.some(n => n.id === id)) {
            open(id, cardKeyboardActivation(event) ? 'back' : undefined);
          }
        },
        onAdd: add,
        focusId: options.noteListFocus
      });
      return;
    }
    viewState.options = record;
    const topActions = container.querySelector('[data-subject-top-actions]');
    if (selected && hasList) topActions.insertAdjacentHTML('beforeend', topicNoteStickyBackMarkup());
    const back = topActions.querySelector('[data-notes-back]');
    renderTopicNotesEditor(mount, subject, activeTopic, nav, index, {
      noteId: selected || topicId,
      searchTarget,
      controlsHtml: back ? '' : topicNoteEditorActionMarkup(),
      onControls(editor, beforeLeave, isComposing) {
        beforeNotesLeave = typeof beforeLeave === 'function' ? beforeLeave : () => true;
        editor.querySelector('[data-notes-add]')?.addEventListener('click', add);
        if (!back) return;
        // The sticky control lives outside the editor's delegated IME guard.
        const preventCompositionBlur = event => {
          if (isComposing?.()) event.preventDefault();
        };
        back.onpointerdown = preventCompositionBlur;
        back.onmousedown = preventCompositionBlur;
        back.onclick = () => {
          if (editor.isConnected && beforeNotesLeave()) nav.openSubject(subjectId, 'notes', { noteListFocus: selected });
        };
      }
    });
    if (linked && options.noteFocus === 'back') {
      (back || mount.querySelector('[data-notes-add]'))?.focus({ preventScroll: true });
    } else if (linked && options.noteFocus === 'new') {
      const field = mount.querySelector('#editor-canvas [data-btype="p"] .note-editable[contenteditable="true"]');
      if (field) {
        // Keep the keyboard in the user's trusted add gesture; only reveal the line after route scroll.
        field.focus({ preventScroll: true });
        queueMicrotask(() => {
          if (field.isConnected && document.activeElement === field) revealNoteLine(field);
        });
      }
    }
  } else if (subTab === 'tests') {
    renderTopicTestsView(mount, subject, activeTopic, {...options,offerFinal:module=>offerModuleFinal(subject,module,nav)});
  } else if (subTab === 'cards') {
    viewState.options={};
    renderFlashcardsSubTab(mount, subject, activeTopic, options.cardIndex);
  }
}

function renderPlanSubTab(mount, subject, activeTopic, nav, options) {
  const undoScope=options.planDeletionScope ??= {};
  planMountScopes.set(mount,undoScope);
  const undo=store.getPlanDeletionUndo(subject.id,undoScope);
  const liveMount=()=>{
    if(mount.isConnected) return mount;
    const candidate=document.querySelector('#view-root #subject-tab-mount');
    return planMountScopes.get(candidate)===undoScope ? candidate : null;
  };
  const deleteFromPlan=action=>{
    if(!liveMount()) return;
    options.focusPlanUndo=true;
    if(!action()) options.focusPlanUndo=false;
  };
  const materialWarning='Если есть конспекты, карточки и тесты, они станут недоступны из плана. Связанные незавершённые попытки будут удалены.';
  const total = subject.topics.length;
  const done = subject.topics.filter((t) => t.completed).length;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  const {counts,canBlitz} = store.getTopicPlanTestSummary(subject.id);

  const groups = [];
  for (let i = 0; i < subject.topics.length; i++) {
    const t = subject.topics[i];
    let g = groups.find((x) => x.module === t.module);
    if (!g) {
      g = { module: t.module, items: [] };
      groups.push(g);
    }
    g.items.push({ topic: t, index: i });
  }

  const activeIndex = subject.topics.indexOf(activeTopic);
  const allowClose=activeIndex>0 && subject.topics.slice(0,activeIndex).some(t=>!t.completed);
  const expanded=options.expanded ??= new Map();
  const resources=new Map(subject.topics.map(t=>[t.id,{
    note:store.topicNotebooks(subject.id,t.id).length>0,cards:store.getFlashcards(t.id).length,
    tests:counts.get(t.id) || 0
  }]));
  const status=topic=>topic.completed?'done':
    topic===activeTopic || Object.values(resources.get(topic.id)).some(Boolean)?'active':'new';
  mount.innerHTML=`
    <section class="card plan-intro">
      <div class="flow-row"><h2 class="section-title">План подготовки</h2><strong>${done} / ${total} · ${pct}%</strong></div>
      <div class="progress-track"><div class="progress-fill" style="width:${pct}%;background:${subject.color}"></div></div>
      <div class="study-actions">
        <button class="btn btn-primary btn-sm" id="plan-ai">План ${store.examLabel} с ИИ</button>
        <button class="btn btn-soft btn-sm" id="plan-search" title="Поиск по материалам">Поиск</button>
        ${total>1?'<button class="btn btn-soft btn-sm" id="plan-order">⠿ Порядок</button>':''}
        ${canBlitz?'<button class="btn btn-soft-blue btn-sm" id="btn-plan-blitz">Блиц</button>':''}

      </div>
    </section>
    ${undo?`
    <section class="card flow-row" data-plan-delete-notice aria-label="Последнее удаление">
      <p class="study-muted" data-plan-delete-status role="status">${undo.kind==='module'?'Модуль удалён из плана':'Тема удалена из плана'}: «${escapeHtml(undo.label)}». Отмена доступна, пока открыт этот план.</p>
      <button type="button" class="btn btn-soft-blue" data-plan-undo>Отменить удаление</button>
    </section>`:''}
    ${total?`<div class="plan-filters">
      <input type="search" class="ege-input" aria-label="Поиск по плану" placeholder="Тема или модуль" value="${escapeHtml(options.query || '')}">
      <select class="ege-input" aria-label="Фильтр тем">
        <option value="">Все темы</option><option value="active">Изучаю</option>
        <option value="new">Не начато</option><option value="due">Повторить</option>
        <option value="done">Завершено</option><option value="starred">Избранное</option>
        ${Object.entries(topicLevels).map(([field,labels])=>`<optgroup label="${labels[0]}">
          ${labels.slice(1).map((text,i)=>`<option value="${field}-${i+1}">${text} ${field==='priority'?'приоритет':'сложность'}</option>`).join('')}
        </optgroup>`).join('')}
      </select>
    </div><div class="module-stack"></div>`:`<div class="empty-state">
      <strong>С чего начнём?</strong>
      <p class="study-muted">Составьте план с ИИ или добавьте первую тему вручную.</p>
      <button class="btn btn-soft-blue" id="btn-empty-plan-add">+ Добавить тему</button>
    </div>`}`;
  const get=sel=>mount.querySelector(sel);
  get('#plan-search').onclick=()=>openNoteSearch(nav,subject);
  const undoButton=get('[data-plan-undo]');
  if(options.focusPlanUndo) {
    options.focusPlanUndo=false;
    undoButton?.focus();
  }
  if(undoButton) undoButton.onclick=async()=>{
    if(liveMount()?.querySelector('[data-plan-undo]')!==undoButton) return;
    undoButton.disabled=true;
    const result=await store.undoPlanDeletion(subject.id,undoScope,()=>Boolean(liveMount()),undo);
    const currentMount=liveMount();
    const newerOffer=store.getPlanDeletionUndo(subject.id,undoScope);
    if(!currentMount || (newerOffer && newerOffer!==undo)) return;
    const fallback=currentMount.querySelector('#plan-search');
    if(result==='restored') {
      const current=store.getSubject(subject.id);
      if(!current) return;
      const index=undo.kind==='module'
        ? [...new Set(current.topics.map(t=>t.module))].indexOf(undo.targetId)
        : current.topics.findIndex(t=>t.id===undo.targetId);
      const attr=undo.kind==='module'?'data-module-menu':'data-more';
      const restored=index>=0 && currentMount.querySelector('['+attr+'="'+index+'"]');
      const group=restored && restored.closest('details');
      if(group) group.open=true;
      (restored || fallback)?.focus();
      return;
    }
    const status=currentMount.querySelector('[data-plan-delete-status]');
    const button=currentMount.querySelector('[data-plan-undo]');
    if(!button || !status) return;
    if(result==='stale') {
      status.textContent='Не удалось отменить: план или черновики уже изменились.';
      button.remove();
      fallback?.focus();
    } else {
      status.textContent=result==='storage'
        ? 'Не удалось проверить сохранение на устройстве. После проверки можно повторить попытку.'
        : 'Приложение сохраняет данные. Попробуйте ещё раз.';
      button.disabled=false;
      button.focus();
    }
  };
  get('#plan-order')?.addEventListener('click',()=>openPlanOrder(subject));
  get('#plan-ai').onclick=()=>openStudyPlanModal(subject);
  get('#btn-plan-blitz')?.addEventListener('click',()=>nav.openSubject(subject.id,'tests',{runBlitz:true}));
  get('#btn-empty-plan-add')?.addEventListener('click',()=>openAddTopicModal(subject));
  if (!total) return;

  const openTopic=(topic,tab)=>{
    store.setActiveTopic(subject.id,topic.id,true);
    nav.openSubject(subject.id,tab);
  };
  const more=topic=>openModal((sheet,close)=>{
    sheet.innerHTML=`<div class="flow-row"><h3>${escapeHtml(topic.title)}</h3>
      <button class="btn btn-soft btn-sm" data-cancel>Закрыть</button></div>
      <div class="action-list">
        <button data-tests>Тесты модуля</button>
        <button data-cards>Карточки темы</button>
        <button data-review>${topic.reviewRequested?'Снять отметку о повторении':'Добавить в повторение'}</button>
        ${topic.reviewRequested || isTopicDueForReview(topic)?'<button data-reviewed>Уже повторил</button>':''}
        <button data-star>${topic.starred?'Убрать из избранного':'В избранное'}</button>
        <button data-edit>Название, сложность и приоритет</button>
        ${topic.parentId?'':'<button data-sub>Добавить подтему</button>'}
        ${topic!==activeTopic?'<button data-select>Сделать текущей</button>':''}
        ${allowClose && topic===activeTopic?'<button data-before>Завершить все предыдущие темы</button>':''}
        <button class="danger-link" data-delete>Удалить тему</button>
      </div>`;
    const bind=(sel,fn)=>sheet.querySelector(sel)?.addEventListener('click',()=>{close();fn();});
    bind('[data-cancel]',()=>{});
    bind('[data-tests]',()=>openTopic(topic,'tests'));
    bind('[data-cards]',()=>openTopic(topic,'cards'));
    bind('[data-review]',()=>store.setReviewRequested(subject.id,[topic.id],!topic.reviewRequested));
    bind('[data-star]',()=>{topic.starred=!topic.starred;store.save(false,true);});
    bind('[data-select]',()=>store.setActiveTopic(subject.id,topic.id));
    bind('[data-sub]',()=>openAddTopicModal(subject,topic.module,topic));
    bind('[data-reviewed]',()=>store.markTopicReviewed(subject.id,topic.id));
    bind('[data-before]',()=>{
      if(confirm('Завершить все темы до текущей?')) store.closePreviousAndFocusTopic(subject.id,topic.id);
    });
    bind('[data-edit]',()=>openModal((form,done)=>{
      form.innerHTML=`<form class="action-list"><label>Название темы
        <input required class="ege-input" value="${escapeHtml(topic.title)}"></label>
        ${topicLevelFields(topic)}
        <button class="btn btn-primary">Сохранить</button>
        <button class="btn btn-soft" type="button">Отмена</button></form>`;
      form.querySelector('[type=button]').onclick=done;
      form.querySelector('form').onsubmit=e=>{
        e.preventDefault();
        const title=form.querySelector('input').value.trim();
        if(!title) return;
        Object.assign(topic,{title},readTopicLevels(form));done();store.save(false,true);
      };
    }));
    bind('[data-delete]',()=>{
      if (!mount.isConnected) return;
      const children=subject.topics.some(t=>t.parentId===topic.id);
      const note=children?' Подтемы останутся самостоятельными.':'';
      if(confirm('Удалить тему «'+topic.title+'» из плана? '+materialWarning+note)) {
        deleteFromPlan(()=>store.deleteTopic(subject.id,topic.id,undoScope));
      }
    });
  });
  const moduleMenu=({module,items})=>openModal((sheet,close)=>{
    const name=module || 'Основной план';
    const ids=items.map(({topic})=>topic.id);
    const marked=items.filter(({topic})=>topic.reviewRequested).length;
    sheet.innerHTML=`<div class="flow-row"><h3>${escapeHtml(name)}</h3>
      <button class="btn btn-soft btn-sm" data-cancel>Закрыть</button></div>
      <p class="study-muted">Отмечено для повторения · ${marked} из ${ids.length}. Действия охватывают все темы и подтемы модуля, включая скрытые фильтром.</p>
      <div class="action-list">
        ${marked<ids.length?'<button data-request>Добавить весь модуль в повторение</button>':''}
        ${marked?'<button data-unmark>Снять отметки о повторении со всего модуля</button>':''}
        <button class="danger-link" data-remove>Удалить модуль</button>
      </div>`;
    sheet.querySelector('[data-cancel]').onclick=close;
    const mark=requested=>{
      close();
      store.setReviewRequested(subject.id,ids,requested);
      showToast(requested?'Модуль добавлен в «Повторение»':'Ручные отметки сняты');
    };
    sheet.querySelector('[data-request]')?.addEventListener('click',()=>mark(true));
    sheet.querySelector('[data-unmark]')?.addEventListener('click',()=>mark(false));
    sheet.querySelector('[data-remove]').onclick=()=>{
      if (!mount.isConnected) {close();return;}
      if (!confirm(`Удалить модуль «${name}» из плана? Тем и подтем — ${ids.length}. ${materialWarning}`)) return;
      close();
      deleteFromPlan(()=>store.deleteModule(subject.id,module,undoScope));
    };
  });
  const scores=new Map(topicScores(store,subject.id).map(row=>[row.topic.id,row]));
  const stack=get('.module-stack');
  function drawModules() {
    const term=(options.query || '').trim().toLowerCase().replaceAll('ё','е');
    const filter=options.filter;
    const [field,level]=(filter || '').split('-');
    stack.innerHTML=groups.map(({module,items},i)=>{
      const matches=items.filter(({topic})=>
        (!filter || (level?topic[field]===+level:
          filter==='starred'?topic.starred:filter==='due'?topic.reviewRequested || isTopicDueForReview(topic):filter===status(topic))) &&
        (!term || (module+' '+topic.title).toLowerCase().replaceAll('ё','е').includes(term)));
      if(!matches.length)return '';
      const open=term || filter || (expanded.get(module) ?? items.some(row=>row.topic===activeTopic));
      const count=items.filter(x=>x.topic.completed).length;
      const finalId=count===items.length && moduleFinalId(subject,module);
      const draft=finalId && store.state.testDrafts?.find(d=>d.testId===finalId);
      const best=finalId && store.getBestAttempt(finalId);
      const marked=items.filter(x=>x.topic.reviewRequested).length;
      const parents=new Set(matches.map(row=>row.topic.id));
      return `<details class="plan-module card" data-module="${i}" ${open?'open':''}>
        <summary>
          <span class="module-label">Модуль ${String(i+1).padStart(2,'0')}</span>
          <span class="module-name">${escapeHtml(module || 'Основной план')}
          ${marked?`<small>Повторить · ${marked} из ${items.length}</small>`:''}
          ${finalId?`<small class="final-status">${draft?'Продолжить контрольную':best?'Контрольная · '+best.pct+'%':'Доступна контрольная'}</small>`:''}</span>
          <span class="module-progress tabular ${count===items.length?'complete':''}">
            ${count===items.length?ICONS.check:''}${count} / ${items.length}
            <span class="progress-track"><span class="progress-fill" style="width:${100*count/items.length}%"></span></span>
          </span>${ICONS.chevronRight}</summary>
        <div class="module-actions">
          <button class="section-link" data-add="${i}">+ Тема</button>
          <button class="section-link" data-module-menu="${i}">Действия с модулем ⋯</button>
        </div>
        ${finalId?`<button class="module-final" data-final="${i}"><span>Итоговая контрольная
          <small>${draft?'Продолжить · '+draft.answered+' из '+draft.total:best?'Лучший результат · '+best.pct+'% · Пройти снова':'Все темы модуля пройдены'}</small></span>${ICONS.chevronRight}</button>`:''}
        ${matches.map(({topic,index},j)=>{
          const current=topic===activeTopic;
          const {note,cards,tests}=resources.get(topic.id);
          const parent=topic.parentId && !parents.has(topic.parentId) && subject.topics.find(t=>t.id===topic.parentId);
          const nested=topic.parentId && !parent;
          const score=scores.get(topic.id);
          const hints=[
            score?`<span class="topic-score" title="Средний результат последних попыток (${score.count})">По тестам · ${score.pct}%</span>`:'<span>Без оценки</span>',
            current?'<span class="topic-status">Текущая</span>':'',
            topic.reviewRequested?'<span class="topic-due">На повторении</span>':
              isTopicDueForReview(topic)?'<span class="topic-due">Пора повторить</span>':'',
            topic.starred?'<span class="topic-star">★ Избранное</span>':'',
            topicLevels.difficulty[topic.difficulty] && topic.difficulty?`<span>${topicLevels.difficulty[topic.difficulty]}</span>`:'',
            topicLevels.priority[topic.priority] && topic.priority?`<span class="${topic.priority===3?'topic-star':''}">${topicLevels.priority[topic.priority]} приоритет</span>`:'',
            note?`<span>${ICONS.book}Конспект</span>`:'',
            tests?`<span>${ICONS.pen}Тесты · ${tests}</span>`:'',
            cards?`<span>${ICONS.layers}Карточки · ${cards}</span>`:''
          ].join('');
          return `<div class="topic-line ${current?'current':''} ${topic.completed?'finished':''} ${nested?'indent':''} ${nested && matches[j+1]?.topic.parentId!==topic.parentId?'last-child':''}">
            <button data-complete="${index}" aria-pressed="${!!topic.completed}" aria-label="${topic.completed?'Вернуть в работу':'Завершить тему'} «${escapeHtml(topic.title)}»">
              <span>${topic.completed?ICONS.check:''}</span></button>
            <button class="flow-title" data-open="${index}" ${current?'aria-current="step"':''}>
              ${parent?`<small>${escapeHtml(parent.title)}</small>`:''}${escapeHtml(topic.title)}
              ${hints?`<small class="topic-hints">${hints}</small>`:''}</button>
            <button class="topic-more" data-more="${index}" aria-label="Действия с темой «${escapeHtml(topic.title)}»">⋯</button>
          </div>`;
        }).join('')}
      </details>`;
    }).join('') || '<p class="study-muted">По этому запросу тем нет. Измените поиск или фильтр.</p>';
    stack.querySelectorAll('details').forEach(el=>el.ontoggle=()=>{
      if (!term && !filter && el.isConnected) expanded.set(groups[el.dataset.module].module,el.open);
    });
  }
  stack.onclick=e=>{
    const btn=e.target.closest('button');
    if(!btn)return;
    const {open,more:menu,complete,add,moduleMenu:group}=btn.dataset;
    if(group!=null) moduleMenu(groups[group]);
    if(btn.dataset.final!=null) offerModuleFinal(subject,groups[btn.dataset.final].module,nav);
    if(open!=null) openTopic(subject.topics[open],'notes');
    if(menu!=null) more(subject.topics[menu]);
    if(complete!=null) {
      const current=subject.topics[complete];
      if (!current.completed && current===activeTopic) {
        const next=subject.topics.slice(Number(complete)+1).find(t=>!t.completed);
        if(next)expanded.set(next.module,true);
      }
      store.toggleTopicCompleted(subject.id,current.id);
      if(current.completed) offerModuleFinal(subject,current.module,nav);
    }
    if(add!=null) openAddTopicModal(subject,groups[add].module);
  };
  get('.plan-filters select').value=options.filter || '';
  get('.plan-filters select').onchange=e=>{options.filter=e.target.value;drawModules();};
  get('.plan-filters input').oninput=e=>{options.query=e.target.value;drawModules();};
  drawModules();
}

function openStudyPlanModal(subject) {
  openModal((sheet, close) => {
    sheet.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px">
        <h3 style="margin:0;font-size:18px">План ${store.examLabel} · ${escapeHtml(subject.name)}</h3>
        <button class="btn btn-soft btn-sm" id="plan-close">Закрыть</button>
      </div>
      <div style="display:grid;grid-template-columns:minmax(0,1fr);gap:12px;margin-top:16px;font-size:14px">
        <label style="display:flex;align-items:center;gap:8px">
          <input type="checkbox" id="plan-children" style="width:20px;height:20px">
          Добавить по 2–3 подтемы к каждой теме
        </label>
        <label for="plan-wishes">Дополнительные пожелания</label>
        <textarea class="ege-input" id="plan-wishes" rows="2" placeholder="Например, только история России, без всеобщей истории"></textarea>
        <details><summary>Посмотреть промпт</summary>
          <textarea class="ege-input" aria-label="Промпт ИИ" readonly rows="6" id="plan-text"></textarea>
        </details>
        <button class="btn btn-soft-blue" id="plan-copy">Скопировать промпт</button>
        <label for="plan-response">Отправьте промпт в чат с ИИ и вставьте сюда ответ в формате JSON.</label>
        <textarea class="ege-input" id="plan-response" rows="5" placeholder="Ответ ИИ"></textarea>
        <div style="color:var(--text-secondary)" id="plan-info"></div>
        <div aria-live="polite" id="plan-preview" style="overflow-wrap:anywhere"></div>
        <button class="btn btn-primary" id="plan-submit">Проверить план</button>
      </div>`;
    const find = selector => sheet.querySelector(selector);
    const toggle = find('#plan-children');
    const prompt = find('#plan-text');
    const response = find('#plan-response');
    const preview = find('#plan-preview');
    const submit = find('#plan-submit');
    const preference = 'focus.planSubtopics';
    try { toggle.checked = localStorage.getItem(preference) === 'true'; } catch {}
    let modules;
    function resetPreview() {
      modules = null;
      preview.textContent = '';
      submit.textContent = 'Проверить план';
      submit.disabled = !response.value.trim();
    }
    function updatePrompt() {
      prompt.value = promptWithWishes(buildPlanPrompt(subject, toggle.checked), find('#plan-wishes').value);
      find('#plan-info').textContent = 'Существующие темы и прогресс сохранятся. Совпадения внутри модуля пропускаются.' +
        (toggle.checked ? '' : ' Подтемы из ответа не добавятся.');
      resetPreview();
    }
    updatePrompt();
    toggle.onchange = () => {
      try { localStorage.setItem(preference, String(toggle.checked)); } catch {}
      updatePrompt();
    };
    find('#plan-close').onclick = close;
    find('#plan-wishes').oninput = updatePrompt;
    find('#plan-copy').onclick = () => copyStudyPrompt(prompt);
    response.oninput = resetPreview;
    submit.onclick = () => {
      try {
        if (modules) {
          const added = store.importStudyPlan(subject.id, modules);
          close();
          showToast(added ? `Добавлено пунктов плана — ${added}` : 'Все пункты уже есть в плане');
          return;
        }
        modules = parseStudyPlan(response.value, subject.id, toggle.checked);
        preview.innerHTML = modules.map(m => `<details style="margin-bottom:8px">
          <summary><b>${escapeHtml(m.title)}</b> · тем — ${m.topics.length}</summary>
          <ol>${m.topics.map(t => `<li>${escapeHtml(t.title)}
            ${t.subtopics.length ? `<ul>${t.subtopics.map(s => `<li>${escapeHtml(s)}</li>`).join('')}</ul>` : ''}
          </li>`).join('')}</ol></details>`).join('');
        submit.textContent = 'Добавить в план';
      } catch (error) {
        resetPreview();
        preview.textContent = error.message;
      }
    };
  });
}

export function renderFlashcardsSubTab(mount, subject, activeTopic, cardIndex = 0) {
  let cards = store.getFlashcards(activeTopic.id);
  let idx = cardIndex;
  let flipped = false;

  const makeCardsPrompt = () => `Подготовка к ${examContext(subject)} Создай набор карточек активного припоминания (термины, даты, формулы, исключения) по предмету «${subject.name}» на тему «${activeTopic.title}».
${promptGuidance(subject,'cards')}
Верни ТОЛЬКО валидный JSON-массив строго такого формата (формулы можно писать в LaTeX внутри $...$):

[
  { "front": "Термин / Дата / Формула", "back": "Точный краткий ответ" }
]`;
  const openPasteCardsModal = () => {
    openModal((sheet, close) => {
      sheet.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
          <h3 style="margin:0; font-size:19px;">Вставить карточки кодом (JSON)</h3>
          <button class="btn btn-soft btn-sm" id="pfc-cancel">Отмена</button>
        </div>
        <textarea class="ege-input" id="pfc-area" rows="8" style="font-family:var(--font-mono); font-size:13px;"
          placeholder='[\n  { "front": "988 год", "back": "Крещение Руси" }\n]'></textarea>
        <button class="btn btn-primary" id="pfc-save" style="width:100%; margin-top:12px;">Импортировать в тему</button>
      `;
      sheet.querySelector('#pfc-cancel').onclick = close;
      sheet.querySelector('#pfc-save').onclick = () => {
        const raw = sheet.querySelector('#pfc-area').value.trim();
        try {
          const { data } = parseAiJsonLenient(raw);
          const arr = Array.isArray(data) ? data : data?.cards;
          const count = store.importFlashcardsFromAi(activeTopic.id, arr);
          close();
          draw();
          showToast(`Добавлено карточек: ${count}`);
        } catch (err) {
          const salvaged = salvageObjectsFromBrokenArray(raw);
          if (salvaged.length > 0) {
            const count = store.importFlashcardsFromAi(activeTopic.id, salvaged);
            close();
            draw();
            showToast(`Восстановлено и добавлено карточек: ${count}`);
          } else {
            showToast(`Ошибка JSON: ${err.message}`);
          }
        }
      };
    });
  };

  const draw = () => {
    cards = store.getFlashcards(activeTopic.id);
    if (idx >= cards.length) idx = Math.max(0, cards.length - 1);

    mount.innerHTML = `
      <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:14px; flex-wrap:wrap;">
        <div>
          <div style="font-size:16px; font-weight:650;">Карточки темы</div>
          <div style="font-size:13px; color:var(--text-secondary);">Откройте тренировку, чтобы запланировать повторения.</div>
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button class="btn btn-soft btn-sm" id="btn-fc-ai-prompt">Промпт ИИ</button>
          <button class="btn btn-soft-blue btn-sm" id="btn-fc-ai-paste">+ Код ИИ</button>
        </div>
      </div>

      ${
        cards.length === 0
          ? `
        <div class="empty-state">
          <div class="empty-icon">${ICONS.layers}</div>
          <div style="font-weight:650;">По этой теме пока нет карточек</div>
          <p style="margin:0; font-size:14px; color:var(--text-secondary); max-width:410px;">
            Тема «${escapeHtml(activeTopic.title)}» пуста. Сгенерируйте колоду карточек через ИИ или добавьте вручную.
          </p>
        </div>
      `
          : `
        <button class="btn btn-primary session-answer" id="practice-cards">Тренировка · ${cards.length}</button>
        <button class="flashcard-stage" type="button" id="flashcard-box">
          <span class="micro-tag" style="margin-bottom:12px;">
            ${flipped ? 'Ответ / Оборот' : 'Вопрос / Термин'} · ${idx + 1} из ${cards.length}
          </span>
          <div style="font-size:${flipped ? '18px' : '22px'}; font-weight:${flipped ? '550' : '700'}; line-height:1.45; max-width:520px;">
            ${renderRichTextWithMath(flipped ? cards[idx].back : cards[idx].front)}
          </div>
          <div style="font-size:12.5px; color:var(--text-tertiary); margin-top:18px;">
            Нажмите на карточку, чтобы перевернуть
          </div>
        </button>

        <div style="display:flex; align-items:center; justify-content:space-between; margin-top:14px; gap:10px;">
          <button class="btn btn-soft btn-sm" id="fc-prev" ${idx === 0 ? 'disabled style="opacity:0.4;"' : ''}>← Назад</button>
          <button class="btn btn-soft btn-sm" id="fc-next" ${idx >= cards.length - 1 ? 'disabled style="opacity:0.4;"' : ''}>Дальше →</button>
        </div>
        <div class="study-actions" style="margin-top:8px;justify-content:center;">
          <button type="button" class="btn btn-soft-blue btn-sm" id="fc-edit">Редактировать</button>
          <button class="btn btn-soft btn-sm" id="fc-del" style="color:var(--ios-red);">Удалить</button>
        </div>
      `
      }
    `;

    const openCardModal = () => {
      openModal((sheet, close) => {
        sheet.innerHTML = `
          <h3 style="margin:0 0 14px; font-size:19px;">Новая карточка темы</h3>
          <div class="form-group">
            <label class="form-label">Лицевая сторона (можно формулу в $...$)</label>
            <input class="ege-input" id="fc-front-in" placeholder="Например: Полюдье или $\\sin 2x$" />
          </div>
          <div class="form-group">
            <label class="form-label">Оборот (определение, правило, ответ)</label>
            <textarea class="ege-input" id="fc-back-in" rows="3" placeholder="Краткий точный ответ..."></textarea>
          </div>
          <div style="display:flex; gap:10px;">
            <button class="btn btn-soft" id="fc-cancel" style="flex:1;">Отмена</button>
            <button class="btn btn-primary" id="fc-save" style="flex:1;">Сохранить</button>
          </div>
        `;
        sheet.querySelector('#fc-cancel').onclick = close;
        sheet.querySelector('#fc-save').onclick = () => {
          const f = sheet.querySelector('#fc-front-in').value.trim();
          const b = sheet.querySelector('#fc-back-in').value.trim();
          if (!f || !b) {
            showToast('Заполните обе стороны карточки');
            return;
          }
          store.addFlashcard(activeTopic.id, f, b);
          close();
          draw();
        };
      });
    };

    mount.querySelector('#fc-edit')?.addEventListener('click',()=>{
      if (!mount.isConnected) return;
      const edit=store.beginFlashcardTextEdit(subject.id,activeTopic.id,cards[idx]);
      if (!edit) return showToast('Карточка недоступна. Откройте тему заново.');
      openModal((sheet,close)=>{
        sheet.innerHTML=`<h3>Редактировать карточку</h3>
          <p class="study-muted">Изменится только текст: график повторения и избранное сохранятся.</p>
          <form data-card-edit>
            <div class="form-group">
              <label class="form-label" for="fc-edit-front">Лицевая сторона</label>
              <textarea class="ege-input" id="fc-edit-front" rows="2" aria-required="true" aria-describedby="fc-edit-error"></textarea>
            </div>
            <div class="form-group">
              <label class="form-label" for="fc-edit-back">Оборот</label>
              <textarea class="ege-input" id="fc-edit-back" rows="3" aria-required="true" aria-describedby="fc-edit-error"></textarea>
            </div>
            <p class="study-muted" id="fc-edit-error" role="alert" hidden></p>
            <div class="study-actions">
              <button type="button" class="btn btn-soft" id="fc-edit-cancel">Отмена</button>
              <button type="submit" class="btn btn-primary" id="fc-edit-save">Сохранить</button>
            </div>
          </form>`;
        const front=sheet.querySelector('#fc-edit-front');
        const back=sheet.querySelector('#fc-edit-back');
        const error=sheet.querySelector('#fc-edit-error');
        const save=sheet.querySelector('#fc-edit-save');
        const setError=message=>{ error.textContent=message;error.hidden=!message; };
        front.value=edit.front ?? '';
        back.value=edit.back ?? '';
        for (const field of [front,back]) field.oninput=()=>{
          field.removeAttribute('aria-invalid');
          if (!save.disabled) setError('');
        };
        sheet.querySelector('#fc-edit-cancel').onclick=close;
        sheet.querySelector('[data-card-edit]').onsubmit=event=>{
          event.preventDefault();
          if (save.disabled) return;
          const result=store.updateFlashcardText(edit,front.value,back.value);
          if (result==='blank') {
            const empty=[front,back].filter(field=>!field.value.trim());
            empty.forEach(field=>field.setAttribute('aria-invalid','true'));
            setError('Заполните обе стороны карточки.');
            empty[0]?.focus({preventScroll:true});
          } else if (result==='stale') {
            save.disabled=true;
            setError('Карточка изменилась или недоступна. Скопируйте свой текст, закройте окно и откройте карточку заново.');
          } else if (result==='busy') {
            setError('Дождитесь сохранения текущих данных и попробуйте ещё раз.');
          } else if (result==='unchanged') {
            close();
          } else if (result==='saved') {
            if (mount.isConnected) {
              idx=store.getFlashcards(activeTopic.id).indexOf(edit.card);
              draw();
            }
            close();
            if (mount.isConnected) mount.querySelector('#fc-edit')?.focus({preventScroll:true});
            else store.notify();
          }
        };
        front.focus({preventScroll:true});
      });
    });

    addStudyButton(mount.querySelector('#btn-fc-ai-prompt'), 'Создать карточки', () => ({
      cards: true, prompt: makeCardsPrompt(), context: activeTopic.title,
      note:store.getTopicNote(activeTopic.id)?.blocks.map(blockText).join('\n').trim(),
      save(list) {
        const added = store.importFlashcardsFromAi(activeTopic.id,list);
        draw();
        showToast('Добавлено карточек — ' + added);
      }
    }), {paste:mount.querySelector('#btn-fc-ai-paste'),manual:openCardModal});
    mount.querySelector('#btn-fc-ai-paste')?.addEventListener('click', openPasteCardsModal);

    mount.querySelector('#practice-cards')?.addEventListener('click',event=>{
      renderCardSession(mount,cards.map(card=>({subject,topic:activeTopic,card})),keyboard=>{
        draw();
        if (keyboard) focusCardKeyboardControl(mount,'#practice-cards');
      },cardKeyboardActivation(event));
    });
    mount.querySelector('#flashcard-box')?.addEventListener('click', event => {
      const keyboard=cardKeyboardActivation(event);
      flipped = !flipped;
      draw();
      if (keyboard) focusCardKeyboardControl(mount,'#flashcard-box');
    });
    const stage=mount.querySelector('#flashcard-box');
    if(stage) {
      let start;
      stage.ontouchstart=e=>{
        const finger=e.touches[0];
        start=e.touches.length===1 ? [finger.clientX,finger.clientY] : null;
      };
      stage.addEventListener('touchend',e=>{
        if(!start)return;
        const finger=e.changedTouches[0];
        const dx=finger.clientX-start[0], dy=finger.clientY-start[1];
        start=null;
        if(Math.abs(dx)<55 || Math.abs(dy)>Math.abs(dx)/2)return;
        if(e.cancelable)e.preventDefault();
        mount.querySelector(dx<0?'#fc-next':'#fc-prev').click();
      },{passive:false});
    }
    const stepCard=(event,step,selector)=>{
      const next=idx+step;
      if (next<0 || next>=cards.length) return;
      const keyboard=cardKeyboardActivation(event);
      idx=next;
      flipped=false;
      draw();
      if (keyboard) focusCardKeyboardControl(mount,selector,'#flashcard-box');
    };
    mount.querySelector('#fc-prev')?.addEventListener('click',event=>stepCard(event,-1,'#fc-prev'));
    mount.querySelector('#fc-next')?.addEventListener('click',event=>stepCard(event,1,'#fc-next'));
    mount.querySelector('#fc-del')?.addEventListener('click', () => {
      if (!confirm('Удалить карточку?')) return;
      store.deleteFlashcard(activeTopic.id, cards[idx].id);
      flipped = false;
      draw();
    });
  };

  draw();
}

function openAddTopicModal(subject, selectedModule, parent) {
  const existingModules = [...new Set(subject.topics.map(t => t.module))];
  const defaultModule = selectedModule || existingModules.at(-1) || 'Блок 1 · Основной';

  openModal((sheet, close) => {
    sheet.innerHTML = `
      <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:14px;">
        <h3 style="margin:0; font-size:19px;">${parent ? 'Добавить подтему' : 'Добавить тему в план'}</h3>
        <button class="btn btn-soft btn-sm" id="top-cancel">Отмена</button>
      </div>

      <div class="form-group">
        <label class="form-label">Блок / Модуль</label>
        <input class="ege-input" id="top-mod-in" value="${escapeHtml(defaultModule)}" list="existing-mods" ${parent ? 'readonly' : ''} />
        ${parent ? `<p class="study-muted">Тема · ${escapeHtml(parent.title)}</p>` : ''}
        <datalist id="existing-mods">
          ${existingModules.map((m) => `<option value="${escapeHtml(m)}"></option>`).join('')}
        </datalist>
      </div>

      <div class="form-group">
        <label class="form-label">Название ${parent ? 'подтемы' : 'темы'}</label>
        <input class="ege-input" id="top-title-in" placeholder="Например: Задание 12 — личные окончания глаголов" autofocus />
      </div>

      ${topicLevelFields()}
      <label style="display:flex; align-items:center; gap:9px; font-size:14px; margin-bottom:16px; cursor:pointer;">
        <input type="checkbox" id="top-make-active" checked />
        <span>Сразу сделать текущей активной темой</span>
      </label>

      <button class="btn btn-primary" id="top-save" style="width:100%;">Добавить в маршрут</button>
    `;

    sheet.querySelector('#top-cancel').onclick = close;
    sheet.querySelector('#top-save').onclick = () => {
      const title = sheet.querySelector('#top-title-in').value.trim();
      const module = sheet.querySelector('#top-mod-in').value.trim();
      const makeActive = sheet.querySelector('#top-make-active').checked;
      if (!title) {
        showToast('Введите название темы');
        return;
      }
      store.addTopic(subject.id, { title, module, makeActive, parentId:parent?.id, ...readTopicLevels(sheet) });
      close();
      showToast(parent ? 'Подтема добавлена' : 'Тема добавлена в план');
    };
  });
}
