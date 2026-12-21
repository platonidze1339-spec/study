import { ogeScale, ogeGrade, fullOgeMatch } from '../utils/oge.js';
import { openStudyGenerator, openStudyMenu, openStudyPrompt } from '../utils/generate.js';
import { store } from '../store/db.js';
import {
  convertPrimaryToSecondary,
  EGE_SCALES,
  getMaxPrimaryForSubject,
  historyMockScoring
} from '../utils/egeScale.js';
import {
  buildFipiSingleNumberPrompt,
  buildFipiVariantPrompt,
  getBlocksForTaskNumber,
  getFipiBlueprintForSubject,
  resolveVariantTasks
} from '../utils/fipiBlueprint.js';
import { ICONS, escapeHtml, openModal, showToast, uid } from '../utils/helpers.js';
import {
  bindClearMistakes,
  normalizeQuestionList,
  parseTestCodeInput,
  renderActiveTestRunner
} from './tests.js';

let selectedMockSubjectId = null;
let activeMocksSubTab = 'variants'; // 'variants' | 'drills' | 'stats'

// Состояние конструктора по каждому предмету (сохраняется на время сессии)
const builderStateBySubject = new WeakMap();

function getSubjectBuilderState(subject, blueprint) {
  if (!builderStateBySubject.has(subject)) {
    builderStateBySubject.set(subject,{
      selectedBlockIds: blueprint.blocks.map((b) => b.id),
      partScope: 'all', // 'all' | 'part1' | 'part2'
      variantDifficulty: 'standard',
      variantWishes: '',

      drillTaskNum: blueprint.tasks[0]?.num || 1,
      drillSubBlockIds: [], // пустой массив = все блоки/подтемы этого номера
      drillCount: 10,
      drillDifficulty: 'standard',
      drillWishes: '',
      drillListFilterNum: 'all'
    });
  }
  const st = builderStateBySubject.get(subject);
  const validBlockIds = new Set(blueprint.blocks.map((b) => b.id));
  st.selectedBlockIds = st.selectedBlockIds.filter((id) => validBlockIds.has(id));
  if (!st.selectedBlockIds.length) st.selectedBlockIds = [...validBlockIds];
  if (!blueprint.tasks.some((t) => t.num === Number(st.drillTaskNum))) {
    st.drillTaskNum = blueprint.tasks[0]?.num || 1;
  }
  return st;
}

const QUESTION_TYPE_LABELS = {
  text: 'Краткий ответ (бланк № 1)',
  multiple: 'Множественный выбор',
  matching: 'Соответствие',
  sequence: 'Последовательность',
  single: 'Выбор 1 ответа',
  self_check: 'Развёрнутый ответ'
};

export function renderMocksView(container) {
  const subjects = store.getSubjects().filter(s=>!store.isOge || getFipiBlueprintForSubject(s));
  if (!subjects.length) {
    container.innerHTML = `<div class="page-container"><div class="empty-state">${store.isOge?'Добавьте в настройках предмет ОГЭ, например математику или русский язык.':'Сначала добавьте хотя бы один предмет.'}</div></div>`;
    return;
  }
  const subject = subjects.find(s=>s.id===selectedMockSubjectId) || subjects.find(s =>
    store.getFipiTestsForSubject(s.id).length || store.getMockExams(s.id).length
  ) || subjects.find(s=>s.id===store.state.profile.lastSubjectId) || subjects[0];
  selectedMockSubjectId = subject.id;
  const blueprint = getFipiBlueprintForSubject(subject);
  const state = getSubjectBuilderState(subject, blueprint);
  const variants = store.getFipiTestsForSubject(subject.id, 'variants');
  const drills = store.getFipiTestsForSubject(subject.id, 'number_drill');
  const mocks = store.getMockExams(subject.id);
  const errors = () => (store.state.mistakes || []).filter(m=>m.subjectId===subject.id);
  const count = errors().length;
  const trouble = new Map();
  for (const {question:q} of errors()) {
    const num=Number(q?.egeNumber ?? q?.ogeNumber ?? q?.taskNumber);
    if (blueprint.tasks.some(t=>t.num===num)) trouble.set(num,(trouble.get(num)||0)+1);
  }
  const byNumber = activeMocksSubTab === 'drills';
  const tabs = [
    ['variants','Варианты',variants.length],
    ['drills','По номеру',drills.length],
    ['stats','Результаты',mocks.length]
  ];
  container.innerHTML = `
    <div class="page-container mocks-page">
      <header class="mock-heading">
        <h1 class="large-title">Пробники ${store.examLabel}</h1>
        <label class="mock-subject">
          <span class="mock-dot" style="background:${subject.color}"></span>
          <span class="subject-long">${escapeHtml(subject.name)}</span>
          <span class="subject-short">${escapeHtml(subject.shortName || subject.name)}</span>
          ${ICONS.chevronRight}
          <select aria-label="Предмет" data-mock-subj>
            ${subjects.map(s=>`<option value="${escapeHtml(s.id)}" ${s===subject?'selected':''}>${escapeHtml(s.name)}</option>`).join('')}
          </select>
        </label>
      </header>
      <div class="segmented-control mock-tabs" role="group" aria-label="Раздел пробников">
        ${tabs.map(([key,label,total])=>`
          <button class="segment-btn ${key===activeMocksSubTab?'active':''}" aria-pressed="${key===activeMocksSubTab}" data-mocks-subtab="${key}">
            ${label}<span class="tabular">${total}</span>
          </button>`).join('')}
      </div>
      ${trouble.size?`<section class="card problem-map">
        <h2 class="section-title">Проблемные номера</h2>
        <p class="study-muted">Незакрытые ошибки по номерам. Выберите номер для тренировки.</p>
        <div class="study-actions">${[...trouble].sort(([a],[b])=>a-b).map(([num,n])=>
          `<button class="btn btn-soft-blue btn-sm" data-trouble="${num}">№ ${num} · ${n} ош.</button>`).join('')}</div>
      </section>`:''}
      <div id="mocks-body-mount"></div>
    </div>`;
  const get = selector => container.querySelector(selector);
  const refresh = () => renderMocksView(container);
  const cuePanel=()=>{
    const panel=get('#mocks-body-mount');
    if (panel && !panel.contains(document.activeElement)) panel.dataset.enterMotion='panel';
  };
  get('[data-mock-subj]').onchange = e => {
    selectedMockSubjectId = e.target.value;
    refresh();
    get('[data-mock-subj]').focus({preventScroll:true});
    cuePanel();
  };
  container.querySelectorAll('[data-mocks-subtab]').forEach(btn => btn.onclick = () => {
    const changed=activeMocksSubTab!==btn.dataset.mocksSubtab;
    activeMocksSubTab = btn.dataset.mocksSubtab;
    refresh();
    if(changed) cuePanel();
    get(`[data-mocks-subtab="${activeMocksSubTab}"]`).focus({preventScroll:true});
  });

  container.querySelectorAll('[data-trouble]').forEach(btn=>btn.onclick=()=>{
    state.drillTaskNum=Number(btn.dataset.trouble);
    state.drillSubBlockIds=[];
    state.drillListFilterNum=btn.dataset.trouble;
    activeMocksSubTab='drills';
    refresh();
    get('[data-number]').focus();
  });
  const body = get('#mocks-body-mount');
  if (activeMocksSubTab==='stats') {
    renderMockStatsSection(body,subject,mocks);
    return;
  }

  body.innerHTML = `<div class="mock-workspace">
    <div class="mock-setup">
      <section class="card mock-builder" aria-label="Конструктор"></section>
      ${count?`<button class="mock-errors flow-row flow-link card" data-mistake-bank>
        ${ICONS.refresh}<span class="flow-title">Работа над ошибками</span>
        <span class="tabular">${count}</span>${ICONS.chevronRight}</button>`:''}
    </div>
    <section class="mock-library"></section>
  </div>`;

  function launch(test,mode) {
    renderActiveTestRunner(get('.page-container'),subject,null,test,mode,{
      exitLabel:'К пробникам',backResultsLabel:'К пробникам',
      onExit:refresh,onDrillMistakes:launchMistakes
    });
  }
  function launchMistakes() {
    const fresh = errors();
    if (!fresh.length) {
      showToast('Все ошибки по этому предмету закрыты!');
      refresh();
      return;
    }
    launch({
      id:`mistakes_${subject.id}`, subjectId:subject.id, isMistakeDrill:true,
      title:`Работа над ошибками · ${subject.shortName || subject.name}`,
      questions:fresh.map(m=>({...m.question,_mistakeKey:m.key}))
    },'practice');
  }
  get('[data-mistake-bank]')?.addEventListener('click',()=>openModal((sheet,close)=>{
    sheet.innerHTML = `${mockSheetHeader('Работа над ошибками')}
      <p class="study-muted">${escapeHtml(subject.name)} · Вопросов в банке — ${count}.
        Два верных ответа в разных попытках уберут вопрос из списка.</p>
      <div class="action-list">
        <button class="btn btn-primary" data-drill-mistakes>Отработать</button>
        <button class="danger-link" data-clear-mistakes>Очистить отработки</button>
      </div>`;
    sheet.querySelector('[data-close]').onclick = close;
    sheet.querySelector('[data-drill-mistakes]').onclick = ()=>{close();launchMistakes();};
    bindClearMistakes(sheet,subject,()=>{close();refresh();});
  }));
  function paste() {
    const full = state.selectedBlockIds.length===blueprint.blocks.length && state.partScope==='all';
    openPasteFipiCodeModal(subject,blueprint,state,byNumber?'number_drill':full?'full_mock':'block_mock');
  }
  renderMockBuilder(get('.mock-builder'),subject,blueprint,state,byNumber,paste);
  renderMockLibrary(get('.mock-library'),subject,byNumber?drills:variants,state,byNumber,paste,launch);
}

function mockSheetHeader(title) {
  return `<div class="flow-row mock-sheet-heading">
    <h3>${escapeHtml(title)}</h3><button class="btn btn-soft btn-sm" data-close>Закрыть</button>
  </div>`;
}

function mockTaskSummary(count,points) {
  const form = (n,one,few,many) => n%100>=11 && n%100<=14 ? many :
    n%10===1 ? one : n%10>=2 && n%10<=4 ? few : many;
  return `${count} ${form(count,'задание','задания','заданий')} · ${points} ${form(points,'первичный балл','первичных балла','первичных баллов')}`;
}

function mockSetting(label,key,value,options) {
  return `<label class="mock-setting">
    ${label}
    <select aria-label="${label}" data-setting="${key}">
      ${options.map(([id,text])=>`<option value="${id}" ${id===value?'selected':''}>${text}</option>`).join('')}
    </select>
    ${ICONS.chevronRight}
  </label>`;
}

// All blocks is a single choice. Tapping a specific one starts a subset.
function openMockBlocks(blocks,selected,apply) {
  openModal((sheet,close)=>{
    sheet.classList.add('mock-block-sheet');
    const chosen = new Set(selected.length===blocks.length ? [] : selected);
    sheet.innerHTML = `${mockSheetHeader('Блоки и подтемы')}
      <div class="mock-block-list">
        <button data-all><span>Все блоки</span>${ICONS.check}</button>
        ${blocks.map(block=>{
          const nums = block.taskNumbers || [...(block.part1Tasks || []),...(block.part2Tasks || [])];
          const info = [block.code,nums.length && '№ '+formatNumberRanges(nums)].filter(Boolean).join(' · ');
          return `<button data-block="${escapeHtml(block.id)}">
            <span>${info?`<small>${escapeHtml(info)}</small>`:''}${escapeHtml(block.title)}
            ${block.subtitle?`<small>${escapeHtml(block.subtitle)}</small>`:''}</span>${ICONS.check}
          </button>`;
        }).join('')}
      </div>
      <div class="mock-sheet-foot flow-row">
        <span class="study-muted" aria-live="polite"></span>
        <button class="btn btn-primary" data-apply>Готово</button>
      </div>`;
    const all = sheet.querySelector('[data-all]');
    const buttons = sheet.querySelectorAll('[data-block]');
    function update() {
      if (chosen.size===blocks.length) chosen.clear();
      all.setAttribute('aria-pressed',String(!chosen.size));
      buttons.forEach(btn=>btn.setAttribute('aria-pressed',String(chosen.has(btn.dataset.block))));
      sheet.querySelector('[aria-live]').textContent = `Выбрано ${chosen.size || blocks.length} из ${blocks.length}`;
    }
    buttons.forEach(btn=>btn.onclick=()=>{
      const id = btn.dataset.block;
      if (chosen.has(id)) chosen.delete(id);
      else chosen.add(id);
      update();
    });
    all.onclick = ()=>{chosen.clear();update();};
    sheet.querySelector('[data-close]').onclick = close;
    sheet.querySelector('[data-apply]').onclick = ()=>{
      close();
      apply(blocks.filter(b=>!chosen.size || chosen.has(b.id)).map(b=>b.id));
    };
    update();
  });
}

function openMockNumber(blueprint,task,apply) {
  openModal((sheet,close)=>{
    sheet.classList.add('mock-num-sheet');
    sheet.innerHTML = `${mockSheetHeader('Номер задания')}
      ${(blueprint.parts || ['Часть 1','Часть 2']).map((label,i)=>{
        const part=i+1;
        const tasks = blueprint.tasks.filter(t=>t.part===part);
        return tasks.length ? `<h4 class="form-label">${label}</h4>
          <div class="fipi-num-grid">
          ${tasks.map(t=>`<button class="fipi-num-btn tabular ${part===2?'part2':''}" data-pick-task-num="${t.num}"
            title="${escapeHtml(t.title)}" aria-label="№ ${t.num}. ${escapeHtml(t.title)}">${t.num}</button>`).join('')}
          </div>`:'';
      }).join('')}
      <div class="mock-task-info" aria-live="polite"></div>
      <div class="mock-sheet-foot"><button class="btn btn-primary" data-apply>Выбрать номер</button></div>`;
    const buttons = sheet.querySelectorAll('[data-pick-task-num]');
    function update() {
      buttons.forEach(btn=>{
        const active = Number(btn.dataset.pickTaskNum)===task.num;
        btn.classList.toggle('active',active);
        btn.setAttribute('aria-pressed',String(active));
      });
      sheet.querySelector('.mock-task-info').innerHTML = `
        <strong>№ ${task.num} · ${escapeHtml(task.title)}</strong>
        <div class="study-muted">${escapeHtml(QUESTION_TYPE_LABELS[task.type] || task.type)} · ${task.points} б.</div>
        ${task.fipiNote?`<p class="study-muted">${escapeHtml(task.fipiNote)}</p>`:''}`;
      sheet.querySelector('[data-apply]').textContent = `Выбрать № ${task.num}`;
    }
    buttons.forEach(btn=>btn.onclick=()=>{
      task = blueprint.tasks.find(t=>t.num===Number(btn.dataset.pickTaskNum));
      update();
    });
    sheet.querySelector('[data-apply]').onclick = ()=>{close();apply(task.num);};
    sheet.querySelector('[data-close]').onclick = close;
    update();
  });
}

function renderMockBuilder(mount,subject,blueprint,state,byNumber,paste) {
  const get = selector => mount.querySelector(selector);
  const expandedKey = byNumber ? 'drillExpanded' : 'variantExpanded';
  const diffKey = byNumber ? 'drillDifficulty' : 'variantDifficulty';
  const wishesKey = byNumber ? 'drillWishes' : 'variantWishes';
  const blocksKey = byNumber ? 'drillSubBlockIds' : 'selectedBlockIds';
  const label = byNumber ? 'Создать задания' : 'Создать пробник';
  const task = byNumber && blueprint.tasks.find(t=>t.num===state.drillTaskNum);
  const blocks = byNumber ? getBlocksForTaskNumber(blueprint,task.num) : blueprint.blocks;
  const selected = blocks.filter(b=>state[blocksKey].includes(b.id));
  const allBlocks = !selected.length || selected.length===blocks.length;
  const parts = blueprint.parts ? [['all','Все части'],...blueprint.parts.map((name,i)=>['part'+(i+1),name])]
    : [['all','Обе части'],['part1','Часть 1'],['part2','Часть 2']];
  const levels = [['basic','Базовая'],['standard','Уровень '+store.examLabel],['hard','Повышенная']];
  const presets = [5,10,15,20,30];
  const tasks = byNumber ? [] : resolveVariantTasks(blueprint,state.selectedBlockIds,state.partScope);
  const full = allBlocks && state.partScope==='all';
  const title = byNumber ? task.title : selected.length===1 && !allBlocks ? selected[0].title :
    !allBlocks ? 'Вариант по блокам' :
    full ? 'Полный вариант' : parts.find(([key])=>key===state.partScope)[1];
  const empty = !byNumber && !tasks.length;
  const points = tasks.reduce((sum,t)=>sum+(t.points || 1),full ? blueprint.commonPoints || 0 : 0);
  const summary = () => byNumber ? mockTaskSummary(state.drillCount,state.drillCount*task.points)
    : empty ? 'В этой части нет заданий. Измените блоки или часть.' : mockTaskSummary(tasks.length,points);
  const expanded = Boolean(state[expandedKey]);
  const head = byNumber?'button':'div';

  mount.innerHTML = `
    <${head} class="mock-brief" ${byNumber?'data-number aria-haspopup="dialog"':''}>
      <span class="tile-icon">${byNumber?'№'+task.num:ICONS.layers}</span>
      <span class="flow-title">${escapeHtml(title)}
        <small class="tabular" data-summary aria-live="polite">${summary()}</small>
      </span>
      ${byNumber?ICONS.chevronRight:''}
    </${head}>
    ${store.isOge?`<div class="study-muted mock-range" style="font-size:13px;margin-top:8px">ОГЭ 2027 · 9 класс${full && !byNumber && blueprint.commonPoints?' · в том числе 13 б. за грамотность и фактическую точность':''}</div>`:''}
    <div class="mock-fields" id="mock-fields" data-expanded="${expanded}">
      ${byNumber?`<div class="mock-count">
        <label class="form-label" for="inp-drill-custom-cnt">Количество заданий · 2–50</label>
        <div>${presets.map(n=>`<button data-drill-cnt="${n}">${n}</button>`).join('')}
          <input type="number" min="2" max="50" inputmode="numeric" id="inp-drill-custom-cnt" class="ege-input tabular"
            value="${state.drillCount}">
        </div></div>`:''}
      ${blocks.length>1?`<button class="mock-setting" data-blocks aria-haspopup="dialog">
        ${byNumber?'Подтемы':'Блоки ФИПИ'}<span>${allBlocks?'Все':selected.length+' из'} ${blocks.length}</span>
        ${ICONS.chevronRight}</button>`:blocks.length?`<div class="study-muted mock-range">${escapeHtml(blocks[0].title)}</div>`:''}
      ${byNumber || parts.length===2?'':mockSetting('Часть КИМ','partScope',state.partScope,parts)}
      ${mockSetting('Сложность',diffKey,state[diffKey],levels)}
      ${!byNumber && tasks.length?`<div class="study-muted mock-range">Задания № ${formatNumberRanges(tasks.map(t=>t.num))}</div>`:''}
      <input class="ege-input" data-wishes value="${escapeHtml(state[wishesKey])}"
        aria-label="Пожелания к заданиям" placeholder="Пожелания к заданиям">
    </div>
    <div class="mock-actions">
      <button class="btn btn-primary" data-create-mock ${empty?'disabled':''}>${ICONS.plus}${label}</button>
      <button class="btn btn-soft" data-config aria-controls="mock-fields" aria-expanded="${expanded}">${expanded?'Свернуть':'Настроить'}</button>
    </div>`;

  function redraw(focus) {
    renderMockBuilder(mount,subject,blueprint,state,byNumber,paste);
    get(focus)?.focus({preventScroll:true});
  }
  get('[data-config]').onclick = ()=>{
    state[expandedKey] = !expanded;
    redraw('[data-config]');
  };
  get('[data-number]')?.addEventListener('click',()=>openMockNumber(blueprint,task,num=>{
    if (num!==state.drillTaskNum) {
      state.drillTaskNum = num;
      state.drillSubBlockIds = [];
    }
    redraw('[data-number]');
  }));
  get('[data-blocks]')?.addEventListener('click',()=>openMockBlocks(blocks,state[blocksKey],ids=>{
    state[blocksKey] = byNumber && ids.length===blocks.length ? [] : ids;
    redraw('[data-blocks]');
  }));
  mount.querySelectorAll('[data-setting]').forEach(select=>select.onchange=()=>{
    state[select.dataset.setting] = select.value;
    if (select.dataset.setting==='partScope') redraw('[data-setting="partScope"]');
  });
  get('[data-wishes]').oninput = e=>{state[wishesKey]=e.target.value;};

  if (byNumber) {
    const field = get('#inp-drill-custom-cnt');
    const buttons = mount.querySelectorAll('[data-drill-cnt]');
    function updateCount(value) {
      state.drillCount = Math.min(50,Math.max(2,Math.round(Number(value) || 10)));
      buttons.forEach(btn=>btn.setAttribute('aria-pressed',String(Number(btn.dataset.drillCnt)===state.drillCount)));
      get('[data-summary]').textContent = summary();
    }
    buttons.forEach(btn=>btn.onclick=()=>{field.value=btn.dataset.drillCnt;updateCount(field.value);});
    field.oninput = ()=>updateCount(field.value);
    field.onchange = ()=>{field.value=state.drillCount;};
    updateCount(field.value);
  }

  get('[data-create-mock]').onclick = ()=>{
    const options = {difficulty:state[diffKey],customWishes:state[wishesKey]};
    const prompt = () => byNumber ?
      buildFipiSingleNumberPrompt(subject,{...options,taskNumber:task.num,selectedSubBlockIds:state.drillSubBlockIds,count:state.drillCount}) :
      buildFipiVariantPrompt(subject,{...options,selectedBlockIds:state.selectedBlockIds,partScope:state.partScope});
    const kind = byNumber?'number_drill':full?'full_mock':'block_mock';
    openStudyMenu(label,{
      ai:()=>openStudyGenerator(label,{
        context:byNumber ? `${subject.name} · № ${task.num}` : subject.name,
        prompt:prompt(),tasks:byNumber?Array(state.drillCount).fill(task):tasks,
        save:data=>saveStudyMock(data,subject,kind,allBlocks?blocks:selected,byNumber?task.num:undefined)
      }),
      prompt:()=>openStudyPrompt(prompt()),
      paste
    });
  };
}

function mockDrillNumber(test) {
  return String(test.targetEgeNumber || test.questions?.[0]?.egeNumber || '');
}

function renderMockLibrary(mount,subject,tests,state,byNumber,paste,launch) {
  const numbers = byNumber ? [...new Set(tests.map(mockDrillNumber).filter(Boolean))].sort((a,b)=>a-b) : [];
  if (byNumber && state.drillListFilterNum && state.drillListFilterNum!=='all' && !numbers.includes(state.drillListFilterNum)) {
    numbers.push(state.drillListFilterNum);
    numbers.sort((a,b)=>a-b);
  }
  if (byNumber && numbers.length<2) state.drillListFilterNum='all';
  const filter = byNumber ? state.drillListFilterNum : 'all';
  const visible = filter==='all' ? tests : tests.filter(t=>mockDrillNumber(t)===filter);
  const removable = byNumber ? visible.filter(t=>t.source==='custom') : [];
  mount.innerHTML = `
    <div class="mock-list-heading flow-row">
      <h2 class="section-title">${byNumber?'Тренировки':'Мои варианты'}${tests.length?` <span>${visible.length}</span>`:''}</h2>
      <button class="section-link" id="btn-header-paste-fipi">${ICONS.code}Импорт</button>
    </div>
    ${numbers.length>1?`<select class="ege-input" data-filter-drill-num aria-label="Фильтр по номеру">
      <option value="all">Все номера</option>
      ${numbers.map(n=>`<option value="${escapeHtml(n)}" ${filter===n?'selected':''}>Задание № ${escapeHtml(n)}</option>`).join('')}
    </select>`:''}
    ${visible.length?visible.map(t=>renderFipiTestCard(t,subject)).join(''):
      `<div class="empty-state"><span class="tile-icon">${byNumber?ICONS.pen:ICONS.book}</span>
        <strong>${byNumber?'Пока нет тренировок':'Пока нет вариантов'}</strong>
        <span class="study-muted">${byNumber?'Выберите номер и создайте задания или импортируйте готовый набор.':'Создайте пробник или импортируйте готовый вариант в формате JSON.'}</span>
      </div>`}
    ${removable.length && tests.length>1?`<button class="section-link" id="clear-number-drills">Удалить тренировки${filter==='all'?'':' № '+escapeHtml(filter)} (${removable.length})</button>`:''}`;

  mount.querySelector('#btn-header-paste-fipi').onclick = paste;
  mount.querySelector('[data-filter-drill-num]')?.addEventListener('change',e=>{
    state.drillListFilterNum=e.target.value;
    renderMockLibrary(mount,subject,tests,state,byNumber,paste,launch);
    mount.querySelector('[data-filter-drill-num]').focus({preventScroll:true});
  });
  mount.querySelector('#clear-number-drills')?.addEventListener('click',()=>{
    const scope = filter==='all'?'по всем номерам':`по № ${filter}`;
    if (!confirm(`Удалить тренировки ${scope} по предмету «${subject.name}» (${removable.length})? Банк ошибок и результаты сохранятся.`)) return;
    store.clearNumberDrills(subject.id,new Set(removable.map(t=>t.id)));
    showToast('Тренировки удалены');
  });
  mount.querySelectorAll('[data-run-fipi]').forEach(btn=>btn.onclick=()=>{
    const test = visible.find(t=>t.id===btn.dataset.runFipi);
    if (test) launch(test,btn.dataset.mode);
  });
  mount.querySelectorAll('[data-fipi-info]').forEach(btn=>btn.onclick=()=>{
    const test = visible.find(t=>t.id===btn.dataset.fipiInfo);
    if (test) openMockInfo(test);
  });
}

function renderFipiTestCard(test,subject) {
  const best = store.getBestAttempt(test.id);
  const count = test.questions?.length || 0;
  const points = (test.questions || []).reduce((s,q)=>s+(Number(q.points) || 1),0);
  const max = getMaxPrimaryForSubject(subject.id,subject.maxPrimary);
  const full = test.fipiKind==='full_mock';
  const complete = full && store.isOge && fullOgeMatch(subject,test.questions);
  const kind = full ? store.isOge && !complete ? 'Неполный вариант' : 'Полный КИМ' : test.fipiKind==='number_drill' ? 'Задание № '+(mockDrillNumber(test) || '?') : 'По блокам';
  const history = !store.isOge && historyMockScoring(subject,test,points);
  const record = best && (history
    ? history.legacy && best.maxPoints===42 ? `${convertPrimaryToSecondary('history',best.earned,42)} / 100 (архив)`
      : `${best.earned} / ${best.maxPoints} перв.`
    : store.isOge ? `${best.earned} / ${best.maxPoints} б.` : full || points===max ? `${convertPrimaryToSecondary(subject.id,best.earned,max)} / 100` : `${best.pct}%`);
  const drafts = (store.state.testDrafts || []).filter(d=>d.testId===test.id && d.subjectId===subject.id);
  const run = (mode,label) => {
    const draft = drafts.find(d=>d.mode===mode);
    return `<button class="btn btn-sm ${mode==='exam'?'btn-soft':'btn-soft-blue'}"
      data-run-fipi="${escapeHtml(test.id)}" data-mode="${mode}">
      ${label}${draft?`<small>Продолжить · ${draft.answered}/${draft.total}</small>`:''}</button>`;
  };
  return `<article class="card mock-test">
    <div class="mock-test-top">
      <span>${escapeHtml(kind)}</span>
      ${best?`<span class="mock-best tabular">Лучший · ${escapeHtml(record)}</span>`:''}
      <button class="icon-btn" data-fipi-info="${escapeHtml(test.id)}"
        aria-label="Подробности и действия с вариантом «${escapeHtml(test.title)}»">•••</button>
    </div>
    <h3>${escapeHtml(test.title)}</h3>
    <div class="study-muted tabular">${mockTaskSummary(count,complete?max:points)}${test.estimatedMinutes?` · ~${escapeHtml(test.estimatedMinutes)} мин`:''}</div>
    <div class="mock-run">${run('practice','Тренировка')}${run('exam','Экзамен')}</div>
  </article>`;
}

function openMockInfo(test) {
  openModal((sheet,close)=>{
    sheet.innerHTML = `${mockSheetHeader(test.title)}
      ${test.description?`<p class="study-muted">${escapeHtml(test.description)}</p>`:''}
      ${Array.isArray(test.fipiBlocks) && test.fipiBlocks.length?`<h4 class="form-label">Блоки и подтемы</h4>
        <ul class="mock-topics">${test.fipiBlocks.map(b=>`<li>${escapeHtml(b)}</li>`).join('')}</ul>`:''}
      ${test.source==='custom'?`<div class="action-list">
        <button data-append-fipi>Дополнить заданиями</button>
        <button class="danger-link" data-del-fipi>Удалить вариант</button>
      </div>`:''}`;
    sheet.querySelector('[data-close]').onclick = close;
    sheet.querySelector('[data-append-fipi]')?.addEventListener('click',()=>openAppendQuestionsModal(test));
    sheet.querySelector('[data-del-fipi]')?.addEventListener('click',()=>{
      if (!confirm(`Удалить «${test.title}» вместе с незавершёнными попытками?`)) return;
      close();
      store.deleteCustomTest(test.id);
      showToast('Удалено');
    });
  });
}

function saveStudyMock(data,subject,kind,blocks,num) {
  Object.assign(data,{examLabel:store.examLabel,subjectId:subject.id,topicId:'__fipi__',fipiKind:kind,
    fipiBlocks:blocks.map(b=>b.title),targetEgeNumber:num ? String(num) : undefined});
  data.questions = normalizeQuestionList(data.questions,data);
  if (num) builderStateBySubject.get(subject).drillListFilterNum = 'all';
  activeMocksSubTab = num ? 'drills' : 'variants';
  store.addCustomTestFromCode(data);
  showToast('Добавлено заданий — ' + data.questions.length);
}

function openPasteFipiCodeModal(subject, blueprint, bState, defaultKind = 'full_mock') {
  openModal((sheet, close) => {
    sheet.innerHTML = `${mockSheetHeader('Импорт заданий')}
      <p class="study-muted">${escapeHtml(subject.name)} · Если в JSON нет типа варианта, используем выбранный ниже.</p>
      <label class="form-group form-label">Сохранить как
        <select class="ege-input" data-pkind>
          <option value="full_mock">Полный вариант</option>
          <option value="block_mock">Вариант по блокам</option>
          <option value="number_drill">Тренировку по номеру</option>
        </select>
      </label>
      <label class="form-group form-label">Ответ ИИ в формате JSON
        <textarea class="ege-input" id="fipi-paste-area" rows="7" placeholder='{"title":"…","questions":[…]}'></textarea>
      </label>
      <p class="study-muted">Если ответ оборвался, оставшиеся задания можно добавить позже через меню «•••».</p>
      <button class="btn btn-primary" id="fipi-paste-save" style="width:100%">Сохранить</button>`;
    sheet.querySelector('[data-close]').onclick = close;
    const kind = sheet.querySelector('[data-pkind]');
    kind.value = defaultKind;
    sheet.querySelector('#fipi-paste-save').onclick = () => {
      const raw = sheet.querySelector('#fipi-paste-area').value.trim();
      if (!raw) {
        showToast('Вставьте JSON-код от ИИ');
        return;
      }
      try {
        const parsed = parseTestCodeInput(raw);
        if (parsed?.examLabel && parsed.examLabel!==store.examLabel) throw Error('Выберите режим другого экзамена в настройках');
        if (!parsed || !Array.isArray(parsed.questions) || parsed.questions.length === 0) {
          throw new Error('Не найден массив заданий questions');
        }

        const validKinds = ['full_mock', 'block_mock', 'number_drill'];
        const resolvedKind = validKinds.includes(parsed.fipiKind) ? parsed.fipiKind : kind.value;

        parsed.id = parsed.id || uid('fipi');
        parsed.subjectId = subject.id;
        parsed.examLabel = store.examLabel;
        parsed.topicId = '__fipi__';
        parsed.fipiKind = resolvedKind;

        if (resolvedKind === 'number_drill' && !parsed.targetEgeNumber) {
          const firstNum = parsed.questions.find((q) => q.egeNumber || q.ogeNumber || q.taskNumber || q.number);
          parsed.targetEgeNumber = String(
            firstNum?.egeNumber ?? firstNum?.ogeNumber ?? firstNum?.taskNumber ?? firstNum?.number ?? bState.drillTaskNum
          );
        }

        if (!Array.isArray(parsed.fipiBlocks) || parsed.fipiBlocks.length === 0) {
          if (resolvedKind === 'number_drill') {
            const avail = getBlocksForTaskNumber(blueprint, Number(parsed.targetEgeNumber));
            parsed.fipiBlocks =
              Number(parsed.targetEgeNumber) === bState.drillTaskNum && bState.drillSubBlockIds.length > 0
                ? avail.filter((x) => bState.drillSubBlockIds.includes(x.id)).map((x) => x.title)
                : avail.map((x) => x.title);
          } else {
            parsed.fipiBlocks = blueprint.blocks
              .filter((x) => bState.selectedBlockIds.includes(x.id))
              .map((x) => x.title);
          }
        }

        parsed.title =
          parsed.title ||
          (resolvedKind === 'number_drill'
            ? `Отработка ${store.examLabel} № ${parsed.targetEgeNumber} · ${subject.shortName || subject.name}`
            : resolvedKind === 'full_mock'
              ? `Пробник ${store.examLabel} ФИПИ · ${subject.name}`
              : `Блочный пробник ФИПИ · ${subject.shortName || subject.name}`);

        parsed.questions = normalizeQuestionList(parsed.questions, parsed);

        activeMocksSubTab = resolvedKind === 'number_drill' ? 'drills' : 'variants';
        close();
        if (resolvedKind === 'number_drill') bState.drillListFilterNum = 'all';
        store.addCustomTestFromCode(parsed);
        showToast(
          parsed._salvagedPartial
            ? `Восстановлено ${parsed.questions.length} зад. из обрезанного ответа ИИ!`
            : `Добавлено: «${parsed.title}» (${parsed.questions.length} зад.)`
        );
      } catch (err) {
        showToast(`Ошибка чтения JSON: ${err.message}`);
      }
    };
  });
}

function openAppendQuestionsModal(targetTest) {
  openModal((sheet, close) => {
    sheet.innerHTML = `${mockSheetHeader('Дополнить заданиями')}
      <p class="study-muted">Вставьте тест или массив вопросов в формате JSON. Задания добавятся в конец варианта «${escapeHtml(targetTest.title)}».</p>
      <textarea class="ege-input" id="app-q-area" rows="7" aria-label="Новые задания" placeholder='[ { "egeNumber": "13", "type": "self_check", ... } ]'></textarea>
      <button class="btn btn-primary" id="app-q-save" style="width:100%; margin-top:12px;">
        Добавить задания в конец
      </button>
    `;

    sheet.querySelector('[data-close]').onclick = close;
    sheet.querySelector('#app-q-save').onclick = () => {
      const raw = sheet.querySelector('#app-q-area').value.trim();
      if (!raw) {
        showToast('Вставьте код с заданиями');
        return;
      }
      try {
        const parsed = parseTestCodeInput(raw);
        if (parsed?.examLabel && parsed.examLabel!==store.examLabel) throw Error('Выберите режим другого экзамена в настройках');
        const rawList = Array.isArray(parsed) ? parsed : parsed?.questions;
        if (!Array.isArray(rawList) || rawList.length === 0) {
          throw new Error('Не найдено ни одного задания');
        }
        const combined = normalizeQuestionList(
          [...(targetTest.questions || []), ...rawList],
          targetTest
        );
        const extraNormalized = combined.slice((targetTest.questions || []).length);
        close();
        store.appendQuestionsToCustomTest(targetTest.id, extraNormalized);
        showToast(`Добавлено ещё ${extraNormalized.length} зад. (всего ${combined.length})`);
      } catch (err) {
        showToast(`Ошибка JSON: ${err.message}`);
      }
    };
  });
}

function renderMockStatsSection(mount,subject,mocks) {
  const oge=store.isOge;
  const history = !oge && historyMockScoring(subject);
  const comparable = history ? mocks.filter(m=>m.maxPrimary===42 && Number.isFinite(m.secondaryScore)) : mocks;
  const latest = comparable.at(-1), previous = comparable.at(-2);
  const ceiling=oge?5:100;
  const target = subject.targetScore || (oge?5:90);
  const best = comparable.reduce((highest,m)=>Math.max(highest,m.secondaryScore),0);
  const delta = previous ? latest.secondaryScore - previous.secondaryScore : 0;
  const gap = latest && target - latest.secondaryScore;
  mount.innerHTML = `
    <div class="mock-results">
      <section class="card mock-chart">
        <h2 class="section-title">${oge?'Динамика отметок':'Динамика баллов'}</h2>
        ${oge?'<p class="study-muted">Отметки ориентировочные, по порогам 2026 года. Шкала вашего региона может отличаться.</p>':''}
        ${history?'<p class="study-muted">В графике только сопоставимые результаты архивного формата на 42 первичных балла. Первичные баллы нового формата сохраняются в истории ниже.</p>':''}
        ${latest?`
          <dl class="mock-metrics tabular">
            <div><dt>Последний</dt><dd>${latest.secondaryScore}${delta?`<small class="${delta>0?'gain':'loss'}">${delta>0?'+':''}${delta}</small>`:''}</dd></div>
            <div><dt>Лучший</dt><dd>${best}</dd></div>
            <div><dt>Цель</dt><dd>${target}</dd></div>
          </dl>
          <div class="mock-plot"></div>
          <div class="mock-goal study-muted">${gap>0?(oge?`Целевая отметка — ${target}`:`До цели ещё ${gap} б.`):'Цель достигнута'}</div>`:
          `<p class="study-muted">${history?'Пока нет сопоставимых результатов для графика из 100.':`Цель — ${target} из ${ceiling}. Запишите первый результат, чтобы увидеть его на графике.`}</p>`}
        <div class="mock-actions">
          <button class="btn btn-primary" id="btn-add-mock">${ICONS.plus}Записать балл</button>
          <button class="btn btn-soft" id="btn-show-scale">Шкала</button>
        </div>
      </section>
      ${mocks.length?`<section class="mock-library">
        <div class="mock-list-heading flow-row"><h2 class="section-title">История <span>${mocks.length}</span></h2></div>
        <div class="card mock-log">
          ${[...mocks].reverse().map(m=>`
            <div class="mock-entry">
              <div>
                <strong>${escapeHtml(m.source)}</strong>
                <div class="study-muted tabular">${escapeHtml(m.date.split('-').reverse().join('.'))} · Первичный балл ${m.primaryScore}/${m.maxPrimary}${oge && m.componentScore!=null?` · ${ogeScale(subject).component.label} ${m.componentScore}`:''}</div>
              </div>
              <b class="tabular">${history && (m.maxPrimary!==42 || !Number.isFinite(m.secondaryScore))
                ? `${m.primaryScore}<small> / ${m.maxPrimary} перв.</small>`
                : `${m.secondaryScore}<small> / ${ceiling}</small>`}</b>
              <button class="icon-btn" data-del-mock="${escapeHtml(m.id)}" aria-label="Удалить результат «${escapeHtml(m.source)}»">${ICONS.trash}</button>
              ${m.notes?`<p class="study-muted">${escapeHtml(m.notes)}</p>`:''}
            </div>`).join('')}
        </div>
      </section>`:''}
    </div>`;
  mount.querySelector('#btn-add-mock').onclick = ()=>openAddMockModal(subject);
  mount.querySelector('#btn-show-scale').onclick = ()=>openScaleTableModal(subject);
  mount.querySelectorAll('[data-del-mock]').forEach(btn=>btn.onclick=()=>{
    if (!confirm('Удалить результат из истории и графика?')) return;
    store.deleteMockExam(btn.dataset.delMock);
    showToast('Результат удалён');
  });
  const plot = mount.querySelector('.mock-plot');
  if (plot) {
    // Recompute the spacing of date labels when the screen rotates.
    let width;
    new ResizeObserver(([entry])=>{
      const next = Math.floor(entry.contentRect.width);
      if (!next || next===width) return;
      width=next;
      requestAnimationFrame(()=>{
        if (plot.isConnected && next===width) plot.innerHTML=renderMockGrowthSvg(comparable,target,width,ceiling);
      });
    }).observe(plot);
  }
}

function formatNumberRanges(nums = []) {
  const sorted = [...new Set(nums.map(Number).filter((n) => !Number.isNaN(n)))].sort(
    (a, b) => a - b
  );
  if (!sorted.length) return '';
  const ranges = [];
  let start = sorted[0];
  let end = sorted[0];
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i] === end + 1) {
      end = sorted[i];
    } else {
      ranges.push(start === end ? `${start}` : `${start}–${end}`);
      start = end = sorted[i];
    }
  }
  ranges.push(start === end ? `${start}` : `${start}–${end}`);
  return ranges.join(', ');
}

function renderMockGrowthSvg(mocks,target,width,ceiling) {
  const height = 184, left = 31, right = width-19, top = 22, bottom = height-30;
  const min = ceiling===5 ? 2 : Math.max(0,Math.min(40,target,...mocks.map(m=>m.secondaryScore))-5);
  const y = score => bottom - (score-min)/(ceiling-min)*(bottom-top);
  const n = mocks.length;
  const step = (right-left)/Math.max(1,n-1);
  const labelStep = Math.max(1,Math.ceil(54/step));
  const points = mocks.map((m,i)=>({
    x:n===1?(left+right)/2:left+i*step,
    y:y(m.secondaryScore),score:m.secondaryScore,
    date:m.date.slice(5).split('-').reverse().join('.')
  }));
  const line = points.map(p=>`${p.x},${p.y}`).join(' ');
  return `<svg viewBox="0 0 ${width} ${height}" role="img"
    aria-label="Динамика баллов. Последний результат ${points.at(-1).score} из ${ceiling}. Пунктиром обозначена цель ${target}.">
    <defs><linearGradient id="mockGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="currentColor" stop-opacity=".17"/>
      <stop offset="100%" stop-color="currentColor" stop-opacity="0"/>
    </linearGradient></defs>
    ${(ceiling===5?[2,3,4,5]:[min,50,70,85,100]).map(level=>`
      <line x1="${left}" y1="${y(level)}" x2="${right}" y2="${y(level)}" stroke="var(--border-hairline)"/>
      <text x="${left-7}" y="${y(level)+4}" text-anchor="end">${level}</text>`).join('')}
    <line x1="${left}" y1="${y(target)}" x2="${right}" y2="${y(target)}" stroke="currentColor" stroke-dasharray="5 4" stroke-opacity=".7" stroke-width="1.5"/>
    ${n>1?`<polygon points="${left},${bottom} ${line} ${right},${bottom}" fill="url(#mockGrad)"/>
      <polyline points="${line}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`:''}
    ${points.map((p,i)=>{
      const label = (n-1-i)%labelStep===0;
      return `<g><title>${escapeHtml(p.date)} · ${p.score}</title>
        <circle cx="${p.x}" cy="${p.y}" r="${label?4:2}" stroke="currentColor" stroke-width="2.5" fill="var(--bg-card)"/>
        ${label?`<text class="mock-point" x="${p.x}" y="${p.y-10}" text-anchor="middle">${p.score}</text>
          <text x="${p.x}" y="${height-7}" text-anchor="middle">${escapeHtml(p.date)}</text>`:''}</g>`;
    }).join('')}
  </svg>`;
}

function openAddMockModal(subject) {
  const oge=store.isOge;
  const history = !oge && historyMockScoring(subject);
  const maxP = history?.maxPrimary || getMaxPrimaryForSubject(subject.id, subject.maxPrimary);
  const component=oge && ogeScale(subject).component;
  const defaultPrimary = Math.round(maxP * 0.65);
  const todayStr = new Date().toISOString().slice(0, 10);

  openModal((sheet, close) => {
    const updatePreview = () => {
      const pVal = Number(sheet.querySelector('#mk-primary').value) || 0;
      const clamped = Math.max(0, Math.min(maxP, pVal));
      const part=sheet.querySelector('#mk-component');
      if (part) {
        part.min=Math.max(0,clamped-(maxP-component.max));
        part.max=Math.min(component.max,clamped);
      }
      const sec = oge ? ogeGrade(subject,clamped,part?.value) : history ? null : convertPrimaryToSecondary(subject.id, clamped, maxP);
      const badge = sheet.querySelector('#mk-secondary-preview');
      if (badge) badge.textContent = oge ? (sec && (!part || part.validity.valid) ? `Отметка ≈ ${sec}` : "ОГЭ")
        : history ? `${clamped}/${maxP} первичных` : `${sec} из 100`;
    };

    sheet.innerHTML = `${mockSheetHeader('Записать результат')}
      <div class="mock-score-preview flow-row">
        <span>${escapeHtml(subject.name)}</span><strong id="mk-secondary-preview" class="tabular"></strong>
      </div>
      <div class="mock-score-inputs">
        <label class="form-group form-label">Первичный балл (0–${maxP})
          <input class="ege-input tabular" type="number" inputmode="numeric" id="mk-primary" required min="0" max="${maxP}" value="${defaultPrimary}" />
        </label>
        <label class="form-group form-label">Дата
          <input class="ege-input" type="date" id="mk-date" value="${todayStr}" />
        </label>
      </div>
      ${component?`<label class="form-group form-label">${component.label} · из ${component.max}
        <input required id="mk-component" class="ege-input" type="number" inputmode="numeric" placeholder="Из общей суммы">
        <small class="study-muted">${component.hint}</small>
      </label>`:''}
      <div class="form-group">
        <label for="mk-source" class="form-label">Источник или вариант</label>
        <input class="ege-input" id="mk-source" placeholder="Например: ФИПИ, СтатГрад, Ященко Вар. 9" />
      </div>

      <div class="form-group">
        <label for="mk-notes" class="form-label">Заметки</label>
        <textarea class="ege-input" id="mk-notes" rows="2" placeholder="Например: вычислительная ошибка в 15, не успел 18б"></textarea>
      </div>

      <button class="btn btn-primary" id="mk-save" style="width:100%;">Сохранить в статистику</button>
    `;

    sheet.querySelector('#mk-component')?.addEventListener('input',updatePreview);
    sheet.querySelector('#mk-primary').addEventListener('input', updatePreview);
    updatePreview();
    sheet.querySelector('[data-close]').onclick = close;
    sheet.querySelector('#mk-save').onclick = () => {
      const part=sheet.querySelector('#mk-component');
      if (!sheet.querySelector('#mk-primary').reportValidity() || (part && !part.reportValidity())) return;
      const componentScore=part ? Number(part.value) : undefined;
      const primaryScore = Number(sheet.querySelector('#mk-primary').value);
      const date = sheet.querySelector('#mk-date').value;
      const source = sheet.querySelector('#mk-source').value.trim() || 'Тренировочный вариант';
      const notes = sheet.querySelector('#mk-notes').value;

      activeMocksSubTab = 'stats';
      close();
      const entry = store.addMockExam({
        subjectId: subject.id,
        date,
        source,
        primaryScore,componentScore,
        notes
      });
      showToast(oge ? `Пробник сохранён · отметка ≈ ${entry.secondaryScore}`
        : history ? `Пробник сохранён: ${entry.primaryScore}/${entry.maxPrimary} первичных`
          : `Пробник сохранён: ${entry.secondaryScore} баллов из 100`);
    };
  });
}

function openScaleTableModal(subject) {
  const history = !store.isOge && historyMockScoring(subject);
  if (history) return openModal((sheet,close)=>{
    sheet.innerHTML=`${mockSheetHeader('Баллы ЕГЭ · '+subject.name)}
      <p class="study-muted">В формате 2027 года максимум — ${history.maxPrimary} первичных балла. Для этого формата приложение не показывает пересчёт в 100-балльную шкалу. Ранее сохранённые результаты остаются в истории.</p>`;
    sheet.querySelector('[data-close]').onclick=close;
  });
  const maxP = getMaxPrimaryForSubject(subject.id, subject.maxPrimary);
  if (store.isOge) return openModal((sheet,close)=>{
    const {thresholds,component}=ogeScale(subject);
    const starts=[0,...thresholds];
    sheet.innerHTML=`${mockSheetHeader('ОГЭ · '+subject.name)}
      <p class="study-muted">Ориентир по рекомендациям 2026 года. Максимум за работу 2027 года — ${maxP} б. Пороги могут измениться.</p>
      <table class="adv-table" style="width:100%"><thead><tr><th>Отметка</th><th>Первичные баллы</th></tr></thead>
      <tbody>${starts.map((start,i)=>{
        const end=(starts[i+1] || maxP+1)-1;
        return `<tr><td><b>${i+2}</b></td><td>${start===end?start:start+'–'+end}</td></tr>`;
      }).join('')}</tbody></table>
      <p class="study-muted">${component?.hint || ''}</p>`;
    sheet.querySelector('[data-close]').onclick=close;
  });
  const preset = EGE_SCALES[subject.id];
  const rows = [];
  for (let p = maxP; p >= 0; p--) {
    rows.push({ p, sec: convertPrimaryToSecondary(subject.id, p, maxP) });
  }

  openModal((sheet, close) => {
    sheet.innerHTML = `${mockSheetHeader('Шкала перевода · '+subject.name)}
      <p style="margin:0 0 12px; font-size:13px; color:var(--text-secondary);">
        ${preset ? 'Ориентировочная шкала ФИПИ: первичный балл → тестовый балл из 100.' : 'Пропорциональная 100-балльная шкала предмета.'}
      </p>
      <div style="max-height:360px; overflow-y:auto; border:1px solid var(--border-hairline); border-radius:14px;">
        <table class="adv-table" style="min-width:100%;">
          <thead>
            <tr>
              <th>Первичный балл</th>
              <th>Тестовый (из 100)</th>
            </tr>
          </thead>
          <tbody>
            ${rows
              .map(
                (r) => `
              <tr class="${r.sec >= 90 ? 'td-tint-green' : r.sec >= 80 ? 'td-tint-blue' : ''}">
                <td class="tabular"><b>${r.p}</b> из ${maxP}</td>
                <td class="tabular"><b>${r.sec}</b></td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>
      </div>
    `;
    sheet.querySelector('[data-close]').onclick = close;
  });
}
