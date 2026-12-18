import { addStudyButton } from '../utils/generate.js';
import { store } from '../store/db.js';
import {
  convertPrimaryToSecondary,
  EGE_SCALES,
  getMaxPrimaryForSubject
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
  mistakeBankCard,
  normalizeQuestionList,
  openPromptPreviewModal,
  parseTestCodeInput,
  renderActiveTestRunner
} from './tests.js';

let selectedMockSubjectId = null;
let activeMocksSubTab = 'variants'; // 'variants' | 'drills' | 'stats'

// Состояние конструктора по каждому предмету (сохраняется на время сессии)
const builderStateBySubject = Object.create(null);

function getSubjectBuilderState(subject, blueprint) {
  if (!builderStateBySubject[subject.id]) {
    builderStateBySubject[subject.id] = {
      variantFullMode: true,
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
    };
  }
  const st = builderStateBySubject[subject.id];
  const validBlockIds = new Set(blueprint.blocks.map((b) => b.id));
  st.selectedBlockIds = st.selectedBlockIds.filter((id) => validBlockIds.has(id));
  if (st.variantFullMode || st.selectedBlockIds.length === 0) {
    if (st.variantFullMode) st.selectedBlockIds = blueprint.blocks.map((b) => b.id);
    else if (blueprint.blocks[0]) st.selectedBlockIds = [blueprint.blocks[0].id];
  }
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
  self_check: 'Развёрнутый ответ (Часть 2)'
};

export function renderMocksView(container) {
  const subjects = store.getSubjects();
  if (!subjects.length) {
    container.innerHTML = `<div class="page-container"><div class="empty-state"><p>Сначала добавьте хотя бы один предмет.</p></div></div>`;
    return;
  }

  if (!selectedMockSubjectId || !subjects.some((s) => s.id === selectedMockSubjectId)) {
    const withContent = subjects.find(
      (s) => store.getFipiTestsForSubject(s.id).length > 0 || store.getMockExams(s.id).length > 0
    );
    selectedMockSubjectId = withContent?.id || store.state.profile.lastSubjectId || subjects[0].id;
    if (!subjects.some((s) => s.id === selectedMockSubjectId)) {
      selectedMockSubjectId = subjects[0].id;
    }
  }

  const activeSubject = store.getSubject(selectedMockSubjectId);
  const blueprint = getFipiBlueprintForSubject(activeSubject);
  const bState = getSubjectBuilderState(activeSubject, blueprint);

  const variantTests = store.getFipiTestsForSubject(activeSubject.id, 'variants');
  const drillTests = store.getFipiTestsForSubject(activeSubject.id, 'number_drill');
  const mocks = store.getMockExams(activeSubject.id);
  const subjectMistakes = (store.state.mistakes || []).filter((m) => m.subjectId === activeSubject.id);

  container.innerHTML = `
    <div class="page-container">
      <header class="large-header" style="display:flex; align-items:flex-end; justify-content:space-between; gap:12px; flex-wrap:wrap;">
        <div>
          <div class="eyebrow-date">КИМ ФИПИ · БЛОКИ · ШКАЛА 100 БАЛЛОВ</div>
          <h1 class="large-title">Пробники ЕГЭ</h1>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button class="btn btn-soft btn-sm" id="btn-show-scale">Шкала 100 б.</button>
          <button class="btn btn-soft-blue btn-sm" id="btn-header-paste-fipi">
            <span style="width:15px;height:15px;display:inline-flex;">${ICONS.code}</span>
            <span>+ Вставить код</span>
          </button>
          <button class="btn btn-primary btn-sm" id="btn-add-mock">
            <span style="width:15px;height:15px;display:inline-flex;">${ICONS.plus}</span>
            <span>Записать балл</span>
          </button>
        </div>
      </header>

      <!-- Subject Segmented Switcher -->
      <div class="segmented-control" style="margin-bottom:12px;">
        ${subjects
          .map((s) => {
            const totalItems =
              store.getFipiTestsForSubject(s.id).length + store.getMockExams(s.id).length;
            return `
              <button class="segment-btn ${s.id === activeSubject.id ? 'active' : ''}" data-mock-subj="${escapeHtml(s.id)}">
                <span style="width:8px;height:8px;border-radius:50%;background:${s.color};"></span>
                <span>${escapeHtml(s.shortName || s.name)}</span>
                <span class="tabular" style="opacity:0.6;">${totalItems}</span>
              </button>
            `;
          })
          .join('')}
      </div>

      <!-- Mode Sub-Tabs -->
      <div class="segmented-control" style="margin-bottom:16px;">
        <button class="segment-btn ${activeMocksSubTab === 'variants' ? 'active' : ''}" data-mocks-subtab="variants">
          <span>Варианты ФИПИ</span>
          <span class="tabular" style="opacity:0.65;">${variantTests.length}</span>
        </button>
        <button class="segment-btn ${activeMocksSubTab === 'drills' ? 'active' : ''}" data-mocks-subtab="drills">
          <span>По номеру ЕГЭ</span>
          <span class="tabular" style="opacity:0.65;">${drillTests.length}</span>
        </button>
        <button class="segment-btn ${activeMocksSubTab === 'stats' ? 'active' : ''}" data-mocks-subtab="stats">
          <span>График 100 б.</span>
          <span class="tabular" style="opacity:0.65;">${mocks.length}</span>
        </button>
      </div>

      ${mistakeBankCard(activeSubject, subjectMistakes.length)}

      <div id="mocks-body-mount"></div>
    </div>
  `;

  container.querySelectorAll('[data-mock-subj]').forEach((btn) => {
    btn.onclick = () => {
      selectedMockSubjectId = btn.getAttribute('data-mock-subj');
      renderMocksView(container);
    };
  });

  container.querySelectorAll('[data-mocks-subtab]').forEach((btn) => {
    btn.onclick = () => {
      activeMocksSubTab = btn.getAttribute('data-mocks-subtab');
      renderMocksView(container);
    };
  });

  container.querySelector('#btn-add-mock').onclick = () => openAddMockModal(activeSubject);
  container.querySelector('#btn-show-scale').onclick = () => openScaleTableModal(activeSubject);
  container.querySelector('#btn-header-paste-fipi').onclick = () => {
    const defaultKind =
      activeMocksSubTab === 'drills'
        ? 'number_drill'
        : bState.variantFullMode && bState.partScope === 'all'
          ? 'full_mock'
          : 'block_mock';
    openPasteFipiCodeModal(container, activeSubject, blueprint, bState, defaultKind);
  };

  const bodyMount = container.querySelector('#mocks-body-mount');

  const launchMistakesInMocks = () => {
    const freshMistakes = (store.state.mistakes || []).filter(
      (m) => m.subjectId === activeSubject.id
    );
    if (!freshMistakes.length) {
      showToast('Все ошибки по этому предмету закрыты!');
      renderMocksView(container);
      return;
    }
    const mistakeTest = {
      id: `mistakes_${activeSubject.id}`,
      subjectId: activeSubject.id,
      isMistakeDrill: true,
      title: `Работа над ошибками · ${activeSubject.shortName || activeSubject.name}`,
      description: 'Вопросы удаляются из банка ошибок после 2 верных ответов подряд.',
      questions: freshMistakes.map((m) => ({ ...m.question, _mistakeKey: m.key }))
    };
    container.querySelector('[data-mistake-bank]')?.remove();
    renderActiveTestRunner(bodyMount, activeSubject, null, mistakeTest, 'practice', {
      exitLabel: 'К пробникам',
      backResultsLabel: 'К пробникам',
      onExit: () => renderMocksView(container),
      onDrillMistakes: () => launchMistakesInMocks()
    });
  };

  bindClearMistakes(container, activeSubject);
  container.querySelector('[data-drill-mistakes]')?.addEventListener('click', launchMistakesInMocks);

  if (activeMocksSubTab === 'variants') {
    renderFipiVariantsSection(bodyMount, container, activeSubject, blueprint, bState, variantTests, launchMistakesInMocks);
  } else if (activeMocksSubTab === 'drills') {
    renderFipiSingleNumberSection(bodyMount, container, activeSubject, blueprint, bState, drillTests, launchMistakesInMocks);
  } else {
    renderMockStatsSection(bodyMount, container, activeSubject, mocks);
  }
}

function copyPromptWithFallback(promptText, toastLabel, modalTitle) {
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(promptText).then(
      () => showToast(toastLabel),
      () => openPromptPreviewModal(promptText, modalTitle)
    );
  } else {
    openPromptPreviewModal(promptText, modalTitle);
  }
}

function renderFipiVariantsSection(
  mount,
  rootContainer,
  subject,
  blueprint,
  bState,
  variantTests,
  launchMistakesFn
) {
  const isFullBlocks = bState.selectedBlockIds.length >= blueprint.blocks.length;
  const resolvedTasks = resolveVariantTasks(blueprint, bState.selectedBlockIds, bState.partScope);
  const resolvedPrimary = resolvedTasks.reduce((s, t) => s + (t.points || 1), 0);
  const taskNumsPreview =
    resolvedTasks.length > 0
      ? resolvedTasks.length === blueprint.totalTasks
        ? `Все задания № 1–${blueprint.totalTasks}`
        : `Задания ЕГЭ: ${formatNumberRanges(resolvedTasks.map((t) => t.num))}`
      : 'Нет заданий в выбранной части — переключите охват частей или добавьте блок';

  mount.innerHTML = `
    <div class="card fipi-builder-card" style="margin-bottom:18px; padding:18px 20px;">
      <div style="display:flex; align-items:flex-start; justify-content:space-between; gap:10px; flex-wrap:wrap; margin-bottom:12px;">
        <div>
          <div style="display:flex; align-items:center; gap:7px; flex-wrap:wrap;">
            <span class="pill-badge" style="background:${subject.softBg}; color:${subject.color};">
              <span>${escapeHtml(blueprint.examName)} · ФИПИ</span>
            </span>
            <span class="micro-tag tabular">КИМ: ${blueprint.totalTasks} зад. · ${blueprint.maxPrimary} перв. б.</span>
          </div>
          <h2 style="margin:8px 0 3px; font-size:18.5px; font-weight:700; letter-spacing:-0.018em;">
            Конструктор пробника ЕГЭ
          </h2>
          <div style="font-size:13px; color:var(--text-secondary);">
            Выберите блоки ФИПИ и нажмите «Создать пробник». Перед сохранением можно проверить задания и ответы.
          </div>
        </div>
      </div>

      <!-- Full vs By Blocks Switch -->
      <div class="fipi-mode-pills" style="margin-bottom:14px;">
        <button type="button" class="fipi-choice-pill ${bState.variantFullMode ? 'active' : ''}" id="btn-mode-full-kim">
          <span style="font-weight:700;">Полноценный вариант (все блоки ФИПИ)</span>
          <small>Вся структура реального экзамена</small>
        </button>
        <button type="button" class="fipi-choice-pill ${!bState.variantFullMode ? 'active' : ''}" id="btn-mode-custom-blocks">
          <span style="font-weight:700;">По конкретным блокам ФИПИ</span>
          <small>Выбери 1 или несколько разделов кодификатора</small>
        </button>
      </div>

      <!-- Blocks Selector -->
      <div style="margin-bottom:14px;">
        <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:8px; flex-wrap:wrap;">
          <span class="form-label" style="margin:0;">
            ${bState.variantFullMode ? 'Включены все блоки кодификатора ФИПИ:' : `Выбери блоки ФИПИ (${bState.selectedBlockIds.length} из ${blueprint.blocks.length}):`}
          </span>
          ${
            !bState.variantFullMode
              ? `<div style="display:flex; gap:8px;">
                  <button type="button" class="section-link" style="font-size:12.5px;" id="btn-blocks-all">Выбрать все</button>
                  <button type="button" class="section-link" style="font-size:12.5px; color:var(--text-secondary);" id="btn-blocks-first">Оставить 1-й</button>
                </div>`
              : ''
          }
        </div>

        <div class="fipi-blocks-grid">
          ${blueprint.blocks
            .map((blk) => {
              const checked = bState.selectedBlockIds.includes(blk.id);
              const numsBadge = Array.isArray(blk.taskNumbers) && blueprint.blockSelectionStyle === 'structural'
                ? `№ ${formatNumberRanges(blk.taskNumbers)}`
                : Array.isArray(blk.part1Tasks)
                  ? `Ч.1: № ${formatNumberRanges(blk.part1Tasks)} + Ч.2`
                  : '';
              return `
                <button type="button" class="fipi-block-tile ${checked ? 'selected' : ''}" data-toggle-fipi-block="${escapeHtml(blk.id)}">
                  <div style="display:flex; align-items:center; justify-content:space-between; gap:6px; width:100%;">
                    <span class="micro-tag" style="background:${checked ? subject.softBg : 'var(--bg-subtle)'}; color:${checked ? subject.color : 'var(--text-secondary)'}; font-weight:650;">
                      ${escapeHtml(blk.code)}${numsBadge ? ` · ${escapeHtml(numsBadge)}` : ''}
                    </span>
                    <span class="fipi-tile-check ${checked ? 'on' : ''}">${checked ? ICONS.check : ''}</span>
                  </div>
                  <div class="fipi-block-title">${escapeHtml(blk.title)}</div>
                  <div class="fipi-block-sub">${escapeHtml(blk.subtitle || '')}</div>
                </button>
              `;
            })
            .join('')}
        </div>
      </div>

      <!-- Part Scope & Difficulty -->
      <div class="fipi-controls-row" style="margin-bottom:12px;">
        <div>
          <label class="form-label" style="display:block; margin-bottom:6px;">Части КИМ</label>
          <div class="fipi-inline-chips">
            <button type="button" class="fipi-chip ${bState.partScope === 'all' ? 'active' : ''}" data-part-scope="all">Ч.1 + Ч.2 (весь)</button>
            <button type="button" class="fipi-chip ${bState.partScope === 'part1' ? 'active' : ''}" data-part-scope="part1">Только Часть 1</button>
            <button type="button" class="fipi-chip ${bState.partScope === 'part2' ? 'active' : ''}" data-part-scope="part2">Только Часть 2</button>
          </div>
        </div>

        <div>
          <label class="form-label" style="display:block; margin-bottom:6px;">Сложность ФИПИ</label>
          <div class="fipi-inline-chips">
            <button type="button" class="fipi-chip ${bState.variantDifficulty === 'basic' ? 'active' : ''}" data-var-diff="basic">База ФИПИ</button>
            <button type="button" class="fipi-chip ${bState.variantDifficulty === 'standard' ? 'active' : ''}" data-var-diff="standard">Реальный ЕГЭ</button>
            <button type="button" class="fipi-chip ${bState.variantDifficulty === 'hard' ? 'active' : ''}" data-var-diff="hard">С ловушками / Гробы</button>
          </div>
        </div>
      </div>

      <div class="form-group" style="margin-bottom:14px;">
        <input class="ege-input" id="inp-variant-wishes" value="${escapeHtml(bState.variantWishes)}"
          style="font-size:14px; padding:10px 13px;"
          placeholder="Доп. уточнение для ИИ (необязательно): напр. сложный текст про науку, кредиты с таблицей..." />
      </div>

      <!-- Summary & Prompt Actions -->
      <div class="fipi-summary-bar">
        <div>
          <div style="font-size:14px; font-weight:650;" class="tabular">
            ${isFullBlocks && bState.partScope === 'all' ? 'Полноценный пробник ФИПИ' : 'Сборка по блокам ФИПИ'} ·
            <span style="color:${subject.color};">${resolvedTasks.length} зад. · ${resolvedPrimary} перв. б.</span>
          </div>
          <div style="font-size:12.5px; color:var(--text-secondary); margin-top:2px;">
            ${escapeHtml(taskNumsPreview)}
          </div>
        </div>

        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" class="btn btn-soft btn-sm" id="btn-preview-var-prompt" title="Открыть и посмотреть текст промпта">
            Текст промпта
          </button>
          <button type="button" class="btn btn-soft-blue btn-sm" id="btn-copy-var-prompt" ${resolvedTasks.length === 0 ? 'disabled style="opacity:0.45;"' : ''}>
            <span style="width:15px;height:15px;display:inline-flex;">${ICONS.copy}</span>
            <span>Скопировать промпт ФИПИ</span>
          </button>
          <button type="button" class="btn btn-primary btn-sm" id="btn-paste-var-json">
            <span style="width:15px;height:15px;display:inline-flex;">${ICONS.code}</span>
            <span>+ Вставить вариант</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Saved Interactive Variants List -->
    <div class="section-header" style="margin-top:8px;">
      <h2 class="section-title">Мои пробники ФИПИ (${variantTests.length})</h2>
    </div>

    ${
      variantTests.length === 0
        ? `
      <div class="empty-state">
        <div class="empty-icon" style="background:${subject.softBg}; color:${subject.color};">${ICONS.spark}</div>
        <div style="font-size:17px; font-weight:650;">Пока нет интерактивных вариантов</div>
        <p style="margin:0; font-size:14px; color:var(--text-secondary); max-width:460px;">
          Нажмите «Создать пробник» или вставьте готовый вариант через JSON.
        </p>
      </div>
    `
        : `
      <div style="display:flex; flex-direction:column; gap:12px;">
        ${variantTests
          .map((t) => renderFipiTestCard(t, subject))
          .join('')}
      </div>
    `
    }
  `;

  mount.querySelector('#inp-variant-wishes')?.addEventListener('input', (e) => {
    bState.variantWishes = e.target.value;
  });

  mount.querySelector('#btn-mode-full-kim').onclick = () => {
    bState.variantFullMode = true;
    bState.selectedBlockIds = blueprint.blocks.map((b) => b.id);
    renderMocksView(rootContainer);
  };

  mount.querySelector('#btn-mode-custom-blocks').onclick = () => {
    bState.variantFullMode = false;
    if (bState.selectedBlockIds.length >= blueprint.blocks.length && blueprint.blocks.length > 1) {
      bState.selectedBlockIds = [blueprint.blocks[0].id];
    }
    renderMocksView(rootContainer);
  };

  mount.querySelector('#btn-blocks-all')?.addEventListener('click', () => {
    bState.selectedBlockIds = blueprint.blocks.map((b) => b.id);
    bState.variantFullMode = true;
    renderMocksView(rootContainer);
  });

  mount.querySelector('#btn-blocks-first')?.addEventListener('click', () => {
    bState.variantFullMode = false;
    bState.selectedBlockIds = [blueprint.blocks[0].id];
    renderMocksView(rootContainer);
  });

  mount.querySelectorAll('[data-toggle-fipi-block]').forEach((tile) => {
    tile.onclick = () => {
      const bid = tile.getAttribute('data-toggle-fipi-block');
      if (bState.variantFullMode) {
        // Клик по конкретному блоку в режиме «Все блоки» сразу фокусирует этот блок для сборки по блокам
        bState.variantFullMode = false;
        bState.selectedBlockIds = [bid];
      } else {
        const cur = new Set(bState.selectedBlockIds);
        if (cur.has(bid)) {
          if (cur.size === 1) {
            showToast('Должен быть выбран хотя бы один блок ФИПИ');
            return;
          }
          cur.delete(bid);
        } else {
          cur.add(bid);
        }
        bState.selectedBlockIds = blueprint.blocks
          .map((b) => b.id)
          .filter((id) => cur.has(id));
        if (bState.selectedBlockIds.length === blueprint.blocks.length) {
          bState.variantFullMode = true;
        }
      }
      renderMocksView(rootContainer);
    };
  });

  mount.querySelectorAll('[data-part-scope]').forEach((btn) => {
    btn.onclick = () => {
      bState.partScope = btn.getAttribute('data-part-scope');
      renderMocksView(rootContainer);
    };
  });

  mount.querySelectorAll('[data-var-diff]').forEach((btn) => {
    btn.onclick = () => {
      bState.variantDifficulty = btn.getAttribute('data-var-diff');
      renderMocksView(rootContainer);
    };
  });

  addStudyButton(mount.querySelector('#btn-copy-var-prompt'), 'Создать пробник', () => ({
    context: subject.name, prompt: makeVariantPrompt(), tasks: resolvedTasks,
    save: data => saveStudyMock(data, subject, isFullBlocks && bState.partScope === 'all' ? 'full_mock' : 'block_mock',
      rootContainer, blueprint.blocks.filter(b=>bState.selectedBlockIds.includes(b.id)))
  }));
  const makeVariantPrompt = () =>
    buildFipiVariantPrompt(subject, {
      selectedBlockIds: bState.selectedBlockIds,
      partScope: bState.partScope,
      difficulty: bState.variantDifficulty,
      customWishes: bState.variantWishes
    });

  mount.querySelector('#btn-copy-var-prompt').onclick = () => {
    if (!resolvedTasks.length) return;
    copyPromptWithFallback(
      makeVariantPrompt(),
      isFullBlocks && bState.partScope === 'all'
        ? 'Промпт полноценного варианта ФИПИ скопирован!'
        : 'Промпт пробника по выбранным блокам ФИПИ скопирован!',
      'Промпт варианта ЕГЭ ФИПИ'
    );
  };

  mount.querySelector('#btn-preview-var-prompt').onclick = () => {
    openPromptPreviewModal(makeVariantPrompt(), 'Промпт варианта ЕГЭ ФИПИ');
  };

  mount.querySelector('#btn-paste-var-json').onclick = () => {
    const kind = isFullBlocks && bState.partScope === 'all' ? 'full_mock' : 'block_mock';
    openPasteFipiCodeModal(rootContainer, subject, blueprint, bState, kind);
  };

  bindFipiTestCardEvents(mount, rootContainer, subject, blueprint, bState, variantTests, launchMistakesFn);
}

function renderFipiSingleNumberSection(
  mount,
  rootContainer,
  subject,
  blueprint,
  bState,
  drillTests,
  launchMistakesFn
) {
  const activeTask =
    blueprint.tasks.find((t) => t.num === Number(bState.drillTaskNum)) || blueprint.tasks[0];
  const taskBlocks = getBlocksForTaskNumber(blueprint, activeTask.num);
  const validSubIds = new Set(taskBlocks.map((b) => b.id));
  bState.drillSubBlockIds = (bState.drillSubBlockIds || []).filter((id) => validSubIds.has(id));
  const allSubSelected =
    bState.drillSubBlockIds.length === 0 || bState.drillSubBlockIds.length === taskBlocks.length;

  const presetCounts = [5, 10, 15, 20, 30];

  // Группируем существующие пачки по номеру для удобного фильтра
  const distinctDrillNums = [
    ...new Set(
      drillTests
        .map((t) => t.targetEgeNumber || t.questions?.[0]?.egeNumber)
        .filter(Boolean)
        .map(String)
    )
  ].sort((a, b) => Number(a) - Number(b));

  if (!distinctDrillNums.includes(String(bState.drillListFilterNum))) {
    bState.drillListFilterNum = 'all';
  }
  const visibleDrills =
    bState.drillListFilterNum === 'all'
      ? drillTests
      : drillTests.filter(
          (t) =>
            String(t.targetEgeNumber || t.questions?.[0]?.egeNumber || '') ===
            String(bState.drillListFilterNum)
        );
  const removable = visibleDrills.filter(t => t.source === 'custom');

  mount.innerHTML = `
    <div class="card fipi-builder-card" style="margin-bottom:18px; padding:18px 20px;">
      <div style="margin-bottom:12px;">
        <div style="display:flex; align-items:center; gap:7px; flex-wrap:wrap;">
          <span class="pill-badge" style="background:${subject.softBg}; color:${subject.color};">
            <span>Тренажёр одного номера · ${escapeHtml(blueprint.examName)}</span>
          </span>
          <span class="micro-tag">Банк ФИПИ по блокам</span>
        </div>
        <h2 style="margin:8px 0 3px; font-size:18.5px; font-weight:700; letter-spacing:-0.018em;">
          Сгенерировать пачку заданий одного номера ЕГЭ
        </h2>
        <div style="font-size:13px; color:var(--text-secondary);">
          Выбери конкретный номер КИМ, отфильтруй нужные блоки/подтемы ФИПИ и сгенерируй сразу 10–30 разных заданий для нарешки до автоматизма.
        </div>
      </div>

      <!-- Task Number Grid -->
      <div style="margin-bottom:12px;">
        <label class="form-label" style="display:block; margin-bottom:7px;">
          1. Номер задания КИМ ЕГЭ (синим — Часть 1, янтарным — Часть 2):
        </label>
        <div class="fipi-num-grid">
          ${blueprint.tasks
            .map((t) => {
              const isSel = t.num === activeTask.num;
              const isPart2 = t.part === 2;
              return `
                <button type="button"
                  class="fipi-num-btn tabular ${isSel ? 'active' : ''} ${isPart2 ? 'part2' : ''}"
                  data-pick-task-num="${t.num}"
                  title="№ ${t.num}: ${escapeHtml(t.title)} (${t.points} б.)">
                  ${t.num}
                </button>
              `;
            })
            .join('')}
        </div>
      </div>

      <!-- Selected Task Specification Highlight -->
      <div style="background:var(--bg-subtle); border-radius:14px; padding:12px 14px; margin-bottom:14px; border:1px solid var(--border-hairline);">
        <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
          <div style="display:flex; align-items:center; gap:7px; flex-wrap:wrap;">
            <span class="pill-badge tabular" style="background:${activeTask.part === 2 ? 'var(--ios-amber-soft)' : 'var(--ios-blue-soft)'}; color:${activeTask.part === 2 ? 'var(--ios-amber)' : 'var(--ios-blue)'};">
              Задание № ${activeTask.num} · ${activeTask.part === 2 ? 'Часть 2' : 'Часть 1'}
            </span>
            <span class="micro-tag">${escapeHtml(QUESTION_TYPE_LABELS[activeTask.type] || activeTask.type)}</span>
          </div>
          <span class="micro-tag tabular" style="background:#fff; font-weight:650;">
            По ФИПИ: ${activeTask.points} перв. б.
          </span>
        </div>
        <div style="font-size:15.5px; font-weight:650; margin-top:7px;">
          ${escapeHtml(activeTask.title)}
        </div>
        ${
          activeTask.fipiNote
            ? `<div style="font-size:12.5px; color:var(--text-secondary); margin-top:4px; line-height:1.4;">${escapeHtml(activeTask.fipiNote)}</div>`
            : ''
        }
      </div>

      <!-- Blocks / Subtopics Filter for this Task Number -->
      ${
        taskBlocks.length > 0
          ? `
        <div style="margin-bottom:14px;">
          <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:7px; flex-wrap:wrap;">
            <label class="form-label" style="margin:0;">
              2. Блоки и подтемы ФИПИ внутри № ${activeTask.num}:
            </label>
            ${
              !allSubSelected
                ? `<button type="button" class="section-link" style="font-size:12.5px;" id="btn-reset-drill-subblocks">Сбросить (все блоки)</button>`
                : `<span style="font-size:12px; color:var(--text-secondary);">Охвачены все блоки ФИПИ</span>`
            }
          </div>
          <div class="fipi-inline-chips">
            <button type="button" class="fipi-chip ${allSubSelected ? 'active' : ''}" id="btn-drill-all-sub">
              Все блоки ФИПИ (${taskBlocks.length})
            </button>
            ${taskBlocks
              .map((sb) => {
                const isPicked = !allSubSelected && bState.drillSubBlockIds.includes(sb.id);
                return `
                  <button type="button" class="fipi-chip ${isPicked ? 'active' : ''}" data-toggle-drill-sub="${escapeHtml(sb.id)}">
                    ${escapeHtml(sb.title)}
                  </button>
                `;
              })
              .join('')}
          </div>
        </div>
      `
          : ''
      }

      <!-- Count & Difficulty -->
      <div class="fipi-controls-row" style="margin-bottom:12px;">
        <div>
          <label class="form-label" style="display:block; margin-bottom:6px;">3. Сколько заданий сгенерировать</label>
          <div class="fipi-inline-chips" style="align-items:center;">
            ${presetCounts
              .map(
                (cnt) => `
              <button type="button" class="fipi-chip tabular ${Number(bState.drillCount) === cnt ? 'active' : ''}" data-drill-cnt="${cnt}">
                ${cnt} шт.
              </button>
            `
              )
              .join('')}
            <input type="number" min="2" max="50" id="inp-drill-custom-cnt" class="ege-input tabular"
              value="${Number(bState.drillCount) || 10}"
              style="width:74px; padding:6px 10px; font-size:13.5px; height:33px;"
              title="Своё количество заданий (2–50)" />
          </div>
        </div>

        <div>
          <label class="form-label" style="display:block; margin-bottom:6px;">4. Уровень сложности</label>
          <div class="fipi-inline-chips">
            <button type="button" class="fipi-chip ${bState.drillDifficulty === 'basic' ? 'active' : ''}" data-drill-diff="basic">База ФИПИ</button>
            <button type="button" class="fipi-chip ${bState.drillDifficulty === 'standard' ? 'active' : ''}" data-drill-diff="standard">Реальный ЕГЭ</button>
            <button type="button" class="fipi-chip ${bState.drillDifficulty === 'hard' ? 'active' : ''}" data-drill-diff="hard">Гробы и ловушки</button>
          </div>
        </div>
      </div>

      <div class="form-group" style="margin-bottom:14px;">
        <input class="ege-input" id="inp-drill-wishes" value="${escapeHtml(bState.drillWishes)}"
          style="font-size:14px; padding:10px 13px;"
          placeholder="Точечный запрос (необязательно): напр. только -ПЛАВ-/-ПЛОВ- и омонимы, только аннуитетные платежи..." />
      </div>

      <div class="fipi-summary-bar">
        <div>
          <div style="font-size:14px; font-weight:650;" class="tabular">
            Пачка ЕГЭ № ${activeTask.num} ·
            <span style="color:${subject.color};">${bState.drillCount} заданий · ${bState.drillCount * activeTask.points} перв. б.</span>
          </div>
          <div style="font-size:12.5px; color:var(--text-secondary); margin-top:2px;">
            ${
              allSubSelected
                ? 'Все блоки и прототипы ФИПИ этого номера'
                : `Выбрано блоков/подтем: ${bState.drillSubBlockIds.length} из ${taskBlocks.length}`
            }
          </div>
        </div>

        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" class="btn btn-soft btn-sm" id="btn-preview-drill-prompt">
            Текст промпта
          </button>
          <button type="button" class="btn btn-soft-blue btn-sm" id="btn-copy-drill-prompt">
            <span style="width:15px;height:15px;display:inline-flex;">${ICONS.copy}</span>
            <span>Промпт на ${bState.drillCount} зад. № ${activeTask.num}</span>
          </button>
          <button type="button" class="btn btn-primary btn-sm" id="btn-paste-drill-json">
            <span style="width:15px;height:15px;display:inline-flex;">${ICONS.code}</span>
            <span>+ Вставить пачку</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Saved Number Drills -->
    <div class="section-header" style="margin-top:8px;">
      <h2 class="section-title">Пачки нарешки по номерам (${drillTests.length})</h2>
      ${removable.length ? `<button class="btn btn-soft btn-sm" id="clear-number-drills">Очистить пачки (${removable.length})</button>` : ''}
    </div>

    ${
      distinctDrillNums.length > 1
        ? `<div class="fipi-inline-chips" style="margin-bottom:12px;">
            <button type="button" class="fipi-chip ${bState.drillListFilterNum === 'all' ? 'active' : ''}" data-filter-drill-num="all">
              Все номера (${drillTests.length})
            </button>
            ${distinctDrillNums
              .map(
                (n) => `
              <button type="button" class="fipi-chip tabular ${String(bState.drillListFilterNum) === n ? 'active' : ''}" data-filter-drill-num="${escapeHtml(n)}">
                ЕГЭ № ${escapeHtml(n)}
              </button>
            `
              )
              .join('')}
          </div>`
        : ''
    }

    ${
      visibleDrills.length === 0
        ? `
      <div class="empty-state">
        <div class="empty-icon" style="background:${subject.softBg}; color:${subject.color};">${ICONS.layers}</div>
        <div style="font-size:17px; font-weight:650;">Нет пачек по отдельным номерам</div>
        <p style="margin:0; font-size:14px; color:var(--text-secondary); max-width:450px;">
          Выберите номер ЕГЭ и нажмите «Создать задания».
        </p>
      </div>
    `
        : `
      <div style="display:flex; flex-direction:column; gap:12px;">
        ${visibleDrills.map((t) => renderFipiTestCard(t, subject)).join('')}
      </div>
    `
    }
  `;

  mount.querySelectorAll('[data-pick-task-num]').forEach((btn) => {
    btn.onclick = () => {
      bState.drillTaskNum = Number(btn.getAttribute('data-pick-task-num'));
      bState.drillSubBlockIds = [];
      renderMocksView(rootContainer);
    };
  });

  mount.querySelector('#btn-drill-all-sub')?.addEventListener('click', () => {
    bState.drillSubBlockIds = [];
    renderMocksView(rootContainer);
  });

  mount.querySelector('#btn-reset-drill-subblocks')?.addEventListener('click', () => {
    bState.drillSubBlockIds = [];
    renderMocksView(rootContainer);
  });

  mount.querySelectorAll('[data-toggle-drill-sub]').forEach((btn) => {
    btn.onclick = () => {
      const sid = btn.getAttribute('data-toggle-drill-sub');
      const cur = new Set(bState.drillSubBlockIds);
      if (cur.has(sid)) cur.delete(sid);
      else cur.add(sid);
      bState.drillSubBlockIds =
        cur.size >= taskBlocks.length ? [] : [...cur];
      renderMocksView(rootContainer);
    };
  });

  mount.querySelectorAll('[data-drill-cnt]').forEach((btn) => {
    btn.onclick = () => {
      bState.drillCount = Number(btn.getAttribute('data-drill-cnt'));
      renderMocksView(rootContainer);
    };
  });

  mount.querySelector('#inp-drill-custom-cnt')?.addEventListener('change', (e) => {
    const val = Math.max(2, Math.min(50, Number(e.target.value) || 10));
    bState.drillCount = val;
    renderMocksView(rootContainer);
  });

  mount.querySelectorAll('[data-drill-diff]').forEach((btn) => {
    btn.onclick = () => {
      bState.drillDifficulty = btn.getAttribute('data-drill-diff');
      renderMocksView(rootContainer);
    };
  });

  mount.querySelector('#inp-drill-wishes')?.addEventListener('input', (e) => {
    bState.drillWishes = e.target.value;
  });

  mount.querySelector('#clear-number-drills')?.addEventListener('click', () => {
    const scope = visibleDrills === drillTests ? 'по всем номерам' : `по № ${bState.drillListFilterNum}`;
    if (!confirm(`Удалить сохранённые пачки ${scope} по предмету «${subject.name}» (${removable.length})? Банк ошибок и результаты сохранятся.`)) return;
    store.clearNumberDrills(subject.id, new Set(removable.map(t => t.id)));
    showToast('Пачки удалены');
  });

  mount.querySelectorAll('[data-filter-drill-num]').forEach((btn) => {
    btn.onclick = () => {
      bState.drillListFilterNum = btn.getAttribute('data-filter-drill-num');
      renderMocksView(rootContainer);
    };
  });

  addStudyButton(mount.querySelector('#btn-copy-drill-prompt'), 'Создать задания', () => ({
    context: subject.name + ' · № ' + activeTask.num, prompt: makeDrillPrompt(),
    tasks: Array.from({length:bState.drillCount},()=>activeTask),
    save: data => saveStudyMock(data,subject,'number_drill',rootContainer,
      getBlocksForTaskNumber(blueprint,activeTask.num).filter(b=>!bState.drillSubBlockIds.length ||
        bState.drillSubBlockIds.includes(b.id)),activeTask.num)
  }));
  const makeDrillPrompt = () =>
    buildFipiSingleNumberPrompt(subject, {
      taskNumber: activeTask.num,
      selectedSubBlockIds: bState.drillSubBlockIds,
      count: bState.drillCount,
      difficulty: bState.drillDifficulty,
      customWishes: bState.drillWishes
    });

  mount.querySelector('#btn-copy-drill-prompt').onclick = () => {
    copyPromptWithFallback(
      makeDrillPrompt(),
      `Промпт на ${bState.drillCount} заданий № ${activeTask.num} ФИПИ скопирован!`,
      `Промпт ФИПИ · Задание № ${activeTask.num}`
    );
  };

  mount.querySelector('#btn-preview-drill-prompt').onclick = () => {
    openPromptPreviewModal(makeDrillPrompt(), `Промпт ФИПИ · Задание № ${activeTask.num}`);
  };

  mount.querySelector('#btn-paste-drill-json').onclick = () => {
    openPasteFipiCodeModal(rootContainer, subject, blueprint, bState, 'number_drill');
  };

  bindFipiTestCardEvents(mount, rootContainer, subject, blueprint, bState, visibleDrills, launchMistakesFn);
}

function renderFipiTestCard(t, subject) {
  const best = store.getBestAttempt(t.id);
  const qCount = (t.questions || []).length;
  const maxPts = (t.questions || []).reduce((s, q) => s + (Number(q.points) || 1), 0);
  const kind = t.fipiKind || 'block_mock';

  const kindBadge =
    kind === 'full_mock'
      ? { label: 'Полный КИМ ФИПИ', bg: 'var(--ios-indigo-soft)', color: 'var(--ios-indigo)' }
      : kind === 'number_drill'
        ? {
            label: `Нарешка · ЕГЭ № ${t.targetEgeNumber || t.questions?.[0]?.egeNumber || '?'}`,
            bg: 'var(--ios-blue-soft)',
            color: 'var(--ios-blue)'
          }
        : { label: 'Пробник по блокам ФИПИ', bg: 'var(--ios-green-soft)', color: 'var(--ios-green)' };

  const subjMaxP = getMaxPrimaryForSubject(subject.id, subject.maxPrimary);
  const bestSecondary =
    best && (kind === 'full_mock' || maxPts === subjMaxP)
      ? convertPrimaryToSecondary(subject.id, best.earned, subjMaxP)
      : null;

  const blocksList = Array.isArray(t.fipiBlocks) ? t.fipiBlocks.slice(0, 4) : [];
  const extraBlocksCnt = Array.isArray(t.fipiBlocks) ? Math.max(0, t.fipiBlocks.length - 4) : 0;

  return `
    <div class="card">
      <div style="display:flex; align-items:flex-start; justify-content:space-between; gap:12px;">
        <div style="min-width:0; flex:1;">
          <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap; margin-bottom:6px;">
            <span class="micro-tag" style="background:${kindBadge.bg}; color:${kindBadge.color}; font-weight:650;">
              ${escapeHtml(kindBadge.label)}
            </span>
            ${blocksList
              .map((blk) => `<span class="micro-tag">${escapeHtml(String(blk).replace(/^.*?·\s*/, ''))}</span>`)
              .join('')}
            ${extraBlocksCnt > 0 ? `<span class="micro-tag">+${extraBlocksCnt} бл.</span>` : ''}
            ${
              t.estimatedMinutes
                ? `<span class="micro-tag tabular">~${t.estimatedMinutes} мин</span>`
                : ''
            }
          </div>
          <h3 style="margin:0 0 4px; font-size:17px; font-weight:650;">${escapeHtml(t.title)}</h3>
          ${
            t.description
              ? `<p style="margin:0; font-size:13.5px; color:var(--text-secondary);">${escapeHtml(t.description)}</p>`
              : ''
          }
        </div>

        ${
          best
            ? `<span class="pill-badge tabular" style="background:${best.pct >= 80 ? 'var(--ios-green-soft)' : 'var(--ios-amber-soft)'}; color:${best.pct >= 80 ? 'var(--ios-green)' : 'var(--ios-amber)'}; flex-shrink:0;">
                ${bestSecondary !== null ? `${bestSecondary} / 100 б.` : `Лучший: ${best.pct}%`}
              </span>`
            : ''
        }
      </div>

      <div style="margin-top:14px; padding-top:12px; border-top:1px solid var(--border-hairline); display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap;">
        <span style="font-size:13px; color:var(--text-secondary);" class="tabular">
          Заданий: <b>${qCount}</b> · Первичных баллов: <b>${maxPts}</b>
        </span>

        <div style="display:flex; align-items:center; gap:7px; flex-wrap:wrap;">
          ${
            t.source === 'custom'
              ? `
                <button class="btn btn-soft btn-sm" data-append-fipi="${escapeHtml(t.id)}" title="Доклеить в этот вариант/пачку ещё задания от ИИ (например Часть 2)">
                  + Дополнить
                </button>
                <button class="icon-btn" style="width:32px;height:32px;color:var(--ios-red);" data-del-fipi="${escapeHtml(t.id)}" title="Удалить">
                  ${ICONS.trash}
                </button>
              `
              : ''
          }
          <button class="btn btn-soft btn-sm" data-run-fipi="${escapeHtml(t.id)}" data-mode="exam">Экзамен</button>
          <button class="btn btn-primary btn-sm" data-run-fipi="${escapeHtml(t.id)}" data-mode="practice">Тренировка →</button>
        </div>
      </div>
    </div>
  `;
}

function bindFipiTestCardEvents(
  mount,
  rootContainer,
  subject,
  blueprint,
  bState,
  testsList,
  launchMistakesFn
) {
  mount.querySelectorAll('[data-del-fipi]').forEach((btn) => {
    btn.onclick = () => {
      const id = btn.getAttribute('data-del-fipi');
      store.deleteCustomTest(id);
      showToast('Удалено');
    };
  });

  mount.querySelectorAll('[data-append-fipi]').forEach((btn) => {
    btn.onclick = () => {
      const id = btn.getAttribute('data-append-fipi');
      const targetTest = testsList.find((x) => x.id === id);
      if (targetTest) {
        openAppendQuestionsModal(rootContainer, subject, targetTest);
      }
    };
  });

  mount.querySelectorAll('[data-run-fipi]').forEach((btn) => {
    btn.onclick = () => {
      const tid = btn.getAttribute('data-run-fipi');
      const mode = btn.getAttribute('data-mode') || 'practice';
      const testObj = testsList.find((x) => x.id === tid);
      if (!testObj) return;
      rootContainer.querySelector('[data-mistake-bank]')?.remove();
      renderActiveTestRunner(mount, subject, null, testObj, mode, {
        exitLabel: 'К списку ФИПИ',
        backResultsLabel: 'К списку ФИПИ',
        onExit: () => renderMocksView(rootContainer),
        onDrillMistakes: () => launchMistakesFn()
      });
    };
  });
}

function saveStudyMock(data,subject,kind,container,blocks,num) {
  Object.assign(data,{subjectId:subject.id,topicId:'__fipi__',fipiKind:kind,
    fipiBlocks:blocks.map(b=>b.title),targetEgeNumber:num ? String(num) : undefined});
  data.questions = normalizeQuestionList(data.questions,data);
  store.addCustomTestFromCode(data);
  activeMocksSubTab = num ? 'drills' : 'variants';
  renderMocksView(container);
  showToast('Добавлено заданий — ' + data.questions.length);
}

function openPasteFipiCodeModal(rootContainer, subject, blueprint, bState, defaultKind = 'full_mock') {
  openModal((sheet, close) => {
    let chosenKind = defaultKind;

    const draw = () => {
      sheet.innerHTML = `
        <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:12px;">
          <h3 style="margin:0; font-size:19px;">Вставить JSON от ИИ · ${escapeHtml(subject.shortName || subject.name)}</h3>
          <button class="btn btn-soft btn-sm" id="fipi-paste-cancel">Отмена</button>
        </div>

        <div class="form-group" style="margin-bottom:10px;">
          <label class="form-label">Раздел сохранения (определится автоматически из JSON или выбери):</label>
          <div class="fipi-inline-chips">
            <button type="button" class="fipi-chip ${chosenKind === 'full_mock' ? 'active' : ''}" data-pkind="full_mock">Полный КИМ ФИПИ</button>
            <button type="button" class="fipi-chip ${chosenKind === 'block_mock' ? 'active' : ''}" data-pkind="block_mock">Пробник по блокам</button>
            <button type="button" class="fipi-chip ${chosenKind === 'number_drill' ? 'active' : ''}" data-pkind="number_drill">Пачка одного № ЕГЭ</button>
          </div>
        </div>

        <p style="margin:0 0 10px; font-size:13px; color:var(--text-secondary);">
          Вставь JSON-ответ ИИ (даже если длинный ответ ИИ оборвался в конце — парсер восстановит все готовые задания, а остаток можно доклеить кнопкой «+ Дополнить»).
        </p>

        <textarea class="ege-input" id="fipi-paste-area" rows="10"
          style="font-family:var(--font-mono); font-size:12.5px;"
          placeholder='{\n  "fipiKind": "${chosenKind}",\n  "title": "Пробник ЕГЭ ФИПИ",\n  "questions": [ ... ]\n}'></textarea>

        <button class="btn btn-primary" id="fipi-paste-save" style="width:100%; margin-top:12px;">
          Сохранить в «Пробники ЕГЭ»
        </button>
      `;

      sheet.querySelector('#fipi-paste-cancel').onclick = close;
      sheet.querySelectorAll('[data-pkind]').forEach((b) => {
        b.onclick = () => {
          const prevText = sheet.querySelector('#fipi-paste-area')?.value || '';
          chosenKind = b.getAttribute('data-pkind');
          draw();
          sheet.querySelector('#fipi-paste-area').value = prevText;
        };
      });

      sheet.querySelector('#fipi-paste-save').onclick = () => {
        const raw = sheet.querySelector('#fipi-paste-area').value.trim();
        if (!raw) {
          showToast('Вставьте JSON-код от ИИ');
          return;
        }
        try {
          const parsed = parseTestCodeInput(raw);
          if (!parsed || !Array.isArray(parsed.questions) || parsed.questions.length === 0) {
            throw new Error('Не найден массив заданий questions');
          }

          const validKinds = ['full_mock', 'block_mock', 'number_drill'];
          const resolvedKind = validKinds.includes(parsed.fipiKind) ? parsed.fipiKind : chosenKind;

          parsed.id = parsed.id || uid('fipi');
          parsed.subjectId = subject.id;
          parsed.topicId = '__fipi__';
          parsed.fipiKind = resolvedKind;

          if (resolvedKind === 'number_drill' && !parsed.targetEgeNumber) {
            const firstNum = parsed.questions.find((q) => q.egeNumber || q.taskNumber || q.number);
            parsed.targetEgeNumber = String(
              firstNum?.egeNumber ?? firstNum?.taskNumber ?? firstNum?.number ?? bState.drillTaskNum
            );
          }

          if (!Array.isArray(parsed.fipiBlocks) || parsed.fipiBlocks.length === 0) {
            if (resolvedKind === 'number_drill') {
              const avail = getBlocksForTaskNumber(blueprint, Number(parsed.targetEgeNumber));
              parsed.fipiBlocks =
                bState.drillSubBlockIds.length > 0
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
              ? `Отработка ЕГЭ № ${parsed.targetEgeNumber} · ${subject.shortName || subject.name}`
              : resolvedKind === 'full_mock'
                ? `Пробник ЕГЭ ФИПИ · ${subject.name}`
                : `Блочный пробник ФИПИ · ${subject.shortName || subject.name}`);

          parsed.questions = normalizeQuestionList(parsed.questions, parsed);

          activeMocksSubTab = resolvedKind === 'number_drill' ? 'drills' : 'variants';
          close();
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
    };

    draw();
  });
}

function openAppendQuestionsModal(rootContainer, subject, targetTest) {
  openModal((sheet, close) => {
    sheet.innerHTML = `
      <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:10px;">
        <h3 style="margin:0; font-size:18.5px;">Дополнить заданиями</h3>
        <button class="btn btn-soft btn-sm" id="app-q-cancel">Отмена</button>
      </div>
      <p style="margin:0 0 10px; font-size:13px; color:var(--text-secondary);">
        Вставь объект теста или массив <code>questions</code> от ИИ — новые задания добавятся в конец «<b>${escapeHtml(targetTest.title)}</b>» (сейчас: ${(targetTest.questions || []).length} зад.).
      </p>
      <textarea class="ege-input" id="app-q-area" rows="9"
        style="font-family:var(--font-mono); font-size:12.5px;"
        placeholder='[ { "egeNumber": "13", "type": "self_check", ... } ]'></textarea>
      <button class="btn btn-primary" id="app-q-save" style="width:100%; margin-top:12px;">
        Добавить задания в конец
      </button>
    `;

    sheet.querySelector('#app-q-cancel').onclick = close;
    sheet.querySelector('#app-q-save').onclick = () => {
      const raw = sheet.querySelector('#app-q-area').value.trim();
      if (!raw) {
        showToast('Вставьте код с заданиями');
        return;
      }
      try {
        const parsed = parseTestCodeInput(raw);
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

function renderMockStatsSection(mount, rootContainer, activeSubject, mocks) {
  const latest = mocks.length ? mocks[mocks.length - 1] : null;
  const prev = mocks.length >= 2 ? mocks[mocks.length - 2] : null;
  const best = mocks.length
    ? mocks.reduce((b, cur) => (cur.secondaryScore > b.secondaryScore ? cur : b), mocks[0])
    : null;
  const delta = latest && prev ? latest.secondaryScore - prev.secondaryScore : null;
  const target = activeSubject.targetScore || 90;
  const gapToGoal = latest ? Math.max(0, target - latest.secondaryScore) : null;

  mount.innerHTML = `
    <!-- Summary Metrics Row -->
    <div class="mock-stats-grid" style="margin-bottom:16px;">
      <div class="card" style="padding:15px 17px;">
        <div style="font-size:12px; color:var(--text-secondary); font-weight:600; text-transform:uppercase;">Последний балл</div>
        <div class="tabular" style="font-size:29px; font-weight:750; letter-spacing:-0.03em; margin-top:4px; color:${activeSubject.color};">
          ${latest ? latest.secondaryScore : '—'}
          ${
            delta !== null
              ? `<span style="font-size:13.5px; font-weight:650; color:${delta >= 0 ? 'var(--ios-green)' : 'var(--ios-red)'}; margin-left:4px;">
                  ${delta >= 0 ? `+${delta}` : delta}
                </span>`
              : ''
          }
        </div>
        <div style="font-size:12.5px; color:var(--text-secondary); margin-top:2px;">
          ${latest ? `Первичный: ${latest.primaryScore} из ${latest.maxPrimary}` : 'Нет записей'}
        </div>
      </div>

      <div class="card" style="padding:15px 17px;">
        <div style="font-size:12px; color:var(--text-secondary); font-weight:600; text-transform:uppercase;">Личный рекорд</div>
        <div class="tabular" style="font-size:29px; font-weight:750; letter-spacing:-0.03em; margin-top:4px;">
          ${best ? best.secondaryScore : '—'}
        </div>
        <div style="font-size:12.5px; color:var(--text-secondary); margin-top:2px;">
          ${best ? escapeHtml(best.source) : 'Из 100 тестовых'}
        </div>
      </div>

      <div class="card" style="padding:15px 17px;">
        <div style="font-size:12px; color:var(--text-secondary); font-weight:600; text-transform:uppercase;">Цель по предмету</div>
        <div class="tabular" style="font-size:29px; font-weight:750; letter-spacing:-0.03em; margin-top:4px;">
          ${target}+
        </div>
        <div style="font-size:12.5px; color:var(--text-secondary); margin-top:2px;">
          ${
            gapToGoal === null
              ? 'Ждёт первого пробника'
              : gapToGoal === 0
                ? 'Цель достигнута!'
                : `До цели ещё +${gapToGoal} б.`
          }
        </div>
      </div>
    </div>

    <!-- Growth Chart Card -->
    <div class="card" style="margin-bottom:20px; padding:18px 20px;">
      <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:12px;">
        <div>
          <div style="font-size:16px; font-weight:650;">График роста вторичного балла</div>
          <div style="font-size:12.5px; color:var(--text-secondary);">Пунктиром отмечен целевой уровень ${target} баллов</div>
        </div>
        <span class="micro-tag tabular">Вариантов: ${mocks.length}</span>
      </div>

      ${
        mocks.length === 0
          ? `
        <div style="padding:28px 16px; text-align:center; color:var(--text-secondary); font-size:14px;">
          Решили интерактивный пробник ФИПИ во вкладке <b>«Варианты ФИПИ»</b> или бумажный вариант из школы / СтатГрада? Сохраните его результат — приложение переведёт первичный балл в 100-балльную шкалу и построит кривую прогресса.
        </div>
      `
          : renderMockGrowthSvg(mocks, activeSubject.color, target)
      }
    </div>

    <!-- History Log -->
    ${
      mocks.length > 0
        ? `
      <div class="section-header" style="margin-top:8px;">
        <h2 class="section-title">История вариантов</h2>
      </div>
      <div class="plan-list">
        ${[...mocks]
          .reverse()
          .map(
            (m) => `
          <div class="plan-item" style="align-items:flex-start; justify-content:space-between;">
            <div style="min-width:0; flex:1;">
              <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                <span style="font-weight:650; font-size:15.5px;">${escapeHtml(m.source)}</span>
                <span class="micro-tag tabular">${escapeHtml(m.date)}</span>
                <span class="micro-tag tabular">Первичный: ${m.primaryScore}/${m.maxPrimary}</span>
              </div>
              ${
                m.notes
                  ? `<div style="font-size:13.5px; color:var(--text-secondary); margin-top:5px; line-height:1.4;">${escapeHtml(m.notes)}</div>`
                  : ''
              }
            </div>

            <div style="display:flex; align-items:center; gap:10px; flex-shrink:0;">
              <span class="pill-badge tabular" style="background:${activeSubject.softBg}; color:${activeSubject.color}; font-size:14px; padding:5px 11px;">
                ${m.secondaryScore} / 100
              </span>
              <button class="icon-btn" style="width:28px;height:28px;opacity:0.5;" data-del-mock="${escapeHtml(m.id)}" title="Удалить запись">
                <span style="width:14px;height:14px;display:inline-flex;">${ICONS.trash}</span>
              </button>
            </div>
          </div>
        `
          )
          .join('')}
      </div>
    `
        : ''
    }
  `;

  mount.querySelectorAll('[data-del-mock]').forEach((btn) => {
    btn.onclick = () => {
      store.deleteMockExam(btn.getAttribute('data-del-mock'));
      showToast('Пробник удалён');
    };
  });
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

function renderMockGrowthSvg(mocks, color, targetScore) {
  const W = 680;
  const H = 210;
  const padL = 36;
  const padR = 26;
  const padT = 22;
  const padB = 34;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const scores = mocks.map((m) => m.secondaryScore);
  const minY = Math.max(0, Math.min(40, ...scores) - 5);
  const maxY = 100;

  const yPos = (val) => padT + plotH - ((val - minY) / (maxY - minY)) * plotH;
  const xPos = (i) =>
    mocks.length === 1 ? padL + plotW / 2 : padL + (i / (mocks.length - 1)) * plotW;

  const points = mocks.map((m, i) => ({
    x: Math.round(xPos(i) * 10) / 10,
    y: Math.round(yPos(m.secondaryScore) * 10) / 10,
    score: m.secondaryScore,
    label: m.date.slice(5).replace('-', '.')
  }));

  const polylinePts = points.map((p) => `${p.x},${p.y}`).join(' ');
  const areaPts =
    points.length > 1
      ? `${points[0].x},${padT + plotH} ${polylinePts} ${points[points.length - 1].x},${padT + plotH}`
      : '';

  const targetY = Math.round(yPos(Math.min(100, Math.max(minY, targetScore))) * 10) / 10;
  const gridLevels = [50, 70, 85, 100].filter((lv) => lv >= minY);

  return `
    <div style="width:100%; overflow-x:auto;">
      <svg viewBox="0 0 ${W} ${H}" style="width:100%; height:auto; display:block; overflow:visible;">
        <defs>
          <linearGradient id="mockGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${color}" stop-opacity="0.22" />
            <stop offset="100%" stop-color="${color}" stop-opacity="0.0" />
          </linearGradient>
        </defs>

        ${gridLevels
          .map((lv) => {
            const gy = Math.round(yPos(lv) * 10) / 10;
            return `
              <line x1="${padL}" y1="${gy}" x2="${W - padR}" y2="${gy}" stroke="rgba(0,0,0,0.06)" stroke-width="1" />
              <text x="${padL - 8}" y="${gy + 4}" text-anchor="end" font-size="11" fill="#98989D">${lv}</text>
            `;
          })
          .join('')}

        <!-- Target Dashed Line -->
        <line x1="${padL}" y1="${targetY}" x2="${W - padR}" y2="${targetY}" stroke="${color}" stroke-opacity="0.45" stroke-width="1.5" stroke-dasharray="5 4" />

        ${areaPts ? `<polygon points="${areaPts}" fill="url(#mockGrad)" />` : ''}
        ${
          points.length > 1
            ? `<polyline points="${polylinePts}" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />`
            : ''
        }

        ${points
          .map(
            (p) => `
          <circle cx="${p.x}" cy="${p.y}" r="5.5" fill="#FFFFFF" stroke="${color}" stroke-width="3" />
          <text x="${p.x}" y="${p.y - 11}" text-anchor="middle" font-size="12" font-weight="700" fill="#1D1D1F">${p.score}</text>
          <text x="${p.x}" y="${H - 10}" text-anchor="middle" font-size="11" fill="#6E6E73">${escapeHtml(p.label)}</text>
        `
          )
          .join('')}
      </svg>
    </div>
  `;
}

function openAddMockModal(subject) {
  const maxP = getMaxPrimaryForSubject(subject.id, subject.maxPrimary);
  const defaultPrimary = Math.round(maxP * 0.65);
  const todayStr = new Date().toISOString().slice(0, 10);

  openModal((sheet, close) => {
    const updatePreview = () => {
      const pVal = Number(sheet.querySelector('#mk-primary').value) || 0;
      const clamped = Math.max(0, Math.min(maxP, pVal));
      const sec = convertPrimaryToSecondary(subject.id, clamped, maxP);
      const badge = sheet.querySelector('#mk-secondary-preview');
      if (badge) badge.textContent = `${sec} из 100`;
    };

    sheet.innerHTML = `
      <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:14px;">
        <h3 style="margin:0; font-size:19px;">Записать результат · ${escapeHtml(subject.shortName || subject.name)}</h3>
        <button class="btn btn-soft btn-sm" id="mk-cancel">Отмена</button>
      </div>

      <div style="background:${subject.softBg}; border-radius:16px; padding:14px 16px; margin-bottom:14px; display:flex; align-items:center; justify-content:space-between;">
        <div>
          <div style="font-size:12px; font-weight:600; color:${subject.color}; text-transform:uppercase;">Тестовый балл ЕГЭ</div>
          <div style="font-size:13px; color:var(--text-secondary);">Пересчитывается автоматически по шкале</div>
        </div>
        <div id="mk-secondary-preview" class="tabular" style="font-size:26px; font-weight:800; color:${subject.color};">
          ${convertPrimaryToSecondary(subject.id, defaultPrimary, maxP)} из 100
        </div>
      </div>

      <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
        <div class="form-group">
          <label class="form-label">Первичный балл (0–${maxP})</label>
          <input class="ege-input tabular" type="number" id="mk-primary" min="0" max="${maxP}" value="${defaultPrimary}" />
        </div>
        <div class="form-group">
          <label class="form-label">Дата написания</label>
          <input class="ege-input" type="date" id="mk-date" value="${todayStr}" />
        </div>
      </div>

      <div class="form-group">
        <label class="form-label">Источник / Вариант</label>
        <input class="ege-input" id="mk-source" placeholder="Например: ФИПИ, СтатГрад, Ященко Вар. 9" />
      </div>

      <div class="form-group">
        <label class="form-label">Заметки и точки роста (где потеряны баллы)</label>
        <textarea class="ege-input" id="mk-notes" rows="2" placeholder="Например: вычислительная ошибка в 15, не успел 18б"></textarea>
      </div>

      <button class="btn btn-primary" id="mk-save" style="width:100%;">Сохранить в статистику</button>
    `;

    sheet.querySelector('#mk-primary').addEventListener('input', updatePreview);
    sheet.querySelector('#mk-cancel').onclick = close;
    sheet.querySelector('#mk-save').onclick = () => {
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
        primaryScore,
        notes
      });
      showToast(`Пробник сохранён: ${entry.secondaryScore} баллов из 100`);
    };
  });
}

function openScaleTableModal(subject) {
  const maxP = getMaxPrimaryForSubject(subject.id, subject.maxPrimary);
  const preset = EGE_SCALES[subject.id];
  const rows = [];
  for (let p = maxP; p >= 0; p--) {
    rows.push({ p, sec: convertPrimaryToSecondary(subject.id, p, maxP) });
  }

  openModal((sheet, close) => {
    sheet.innerHTML = `
      <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:10px;">
        <h3 style="margin:0; font-size:18px;">Шкала перевода · ${escapeHtml(subject.name)}</h3>
        <button class="btn btn-soft btn-sm" id="sc-close">Закрыть</button>
      </div>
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
    sheet.querySelector('#sc-close').onclick = close;
  });
}
