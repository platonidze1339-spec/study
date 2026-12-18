import { addStudyButton } from '../utils/generate.js';
import { buildPlanPrompt, parseStudyPlan } from '../utils/studyPlan.js';
import { store } from '../store/db.js';
import { ICONS, escapeHtml, openModal, showToast } from '../utils/helpers.js';
import { isTopicDueForReview } from '../utils/egeScale.js';
import { renderRichTextWithMath } from '../utils/math.js';
import {
  parseAiJsonLenient,
  salvageObjectsFromBrokenArray
} from '../utils/aiJsonParser.js';
import { openPromptReadonlyModal, renderTopicNotesEditor } from './editor.js';
import { renderTopicTestsView } from './tests.js';
import { openNoteSearch } from './noteSearch.js';

export function renderSubjectView(container, nav, viewState) {
  const { subjectId, subTab = 'plan', options = {} } = viewState;
  const subject = store.getSubject(subjectId);

  if (!subject) {
    nav.navigate('home');
    return;
  }

  const activeTopic = store.getActiveTopic(subject.id);
  const totalTopics = subject.topics.length;
  const doneTopics = subject.topics.filter((t) => t.completed).length;
  const activeIdx = activeTopic ? subject.topics.findIndex((t) => t.id === activeTopic.id) : -1;

  const noteExists = activeTopic ? Boolean(store.getTopicNote(activeTopic.id)) : false;
  const moduleTests = activeTopic ? store.getTestsForModule(subject.id, activeTopic.id) : [];
  const topicCards = activeTopic ? store.getFlashcards(activeTopic.id) : [];

  container.innerHTML = `
    <div class="ios-topbar">
      <div class="ios-topbar-inner">
        <button class="btn btn-soft btn-sm" id="btn-back-home" aria-label="Сегодня" style="padding:6px 11px;">
          <span style="width:16px;height:16px;display:inline-flex;">${ICONS.chevronLeft}</span>
          <span>Сегодня</span>
        </button>

        <div style="display:flex; align-items:center; gap:8px; min-width:0;">
          <span style="width:10px;height:10px;border-radius:50%;background:${subject.color};flex-shrink:0;"></span>
          <span style="font-weight:650; font-size:16px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
            <span class="subject-long">${escapeHtml(subject.name)}</span><span class="subject-short">${escapeHtml(subject.shortName || subject.name)}</span>
          </span>
        </div>

        <div style="display:flex; align-items:center; gap:6px;">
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
        <button class="segment-btn ${subTab === 'tests' ? 'active' : ''}" data-subtab="tests">
          Тесты <span class="tabular" style="opacity:0.65;">${moduleTests.length}</span>
        </button>
        <button class="segment-btn ${subTab === 'cards' ? 'active' : ''}" data-subtab="cards">
          Карточки <span class="tabular" style="opacity:0.65;">${topicCards.length}</span>
        </button>
      </div>

      ${
        activeTopic
          ? `
        <div class="topic-context-bar">
          <div class="topic-context-info">
            <div class="topic-context-label">
              <span style="width:7px;height:7px;border-radius:50%;background:${subject.color};display:inline-block;"></span>
              <span>${activeTopic.parentId ? 'Подтема' : 'Тема'} ${activeIdx + 1} из ${totalTopics}${activeTopic.completed ? ' · Закрыта' : ''}</span>
            </div>
            <div class="topic-context-name">${escapeHtml(activeTopic.title)}</div>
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

      <div id="subject-tab-mount"></div>
    </div>
  `;

  container.querySelector('#btn-back-home').onclick = () => nav.navigate('home');
  container.querySelector('#btn-subj-timer').onclick = () => nav.startFocusTimer(25, subject.id);
  container.querySelector('#btn-add-topic').onclick = () => openAddTopicModal(subject);

  container.querySelectorAll('[data-subtab]').forEach((btn) => {
    btn.onclick = () => {
      nav.openSubject(subject.id, btn.getAttribute('data-subtab'));
    };
  });

  container.querySelector('#btn-prev-topic')?.addEventListener('click', () => {
    if (activeIdx > 0) {
      store.setActiveTopic(subject.id, subject.topics[activeIdx - 1].id);
    }
  });

  container.querySelector('#btn-next-topic')?.addEventListener('click', () => {
    if (activeIdx < totalTopics - 1) {
      store.setActiveTopic(subject.id, subject.topics[activeIdx + 1].id);
    }
  });

  const mount = container.querySelector('#subject-tab-mount');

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
    renderPlanSubTab(mount, subject, activeTopic, nav);
  } else if (subTab === 'notes') {
    viewState.options = {};
    renderTopicNotesEditor(mount, subject, activeTopic, nav, options.noteIndex);
  } else if (subTab === 'tests') {
    renderTopicTestsView(mount, subject, activeTopic, options);
  } else if (subTab === 'cards') {
    renderFlashcardsSubTab(mount, subject, activeTopic);
  }
}

function renderPlanSubTab(mount, subject, activeTopic, nav) {
  const total = subject.topics.length;
  const done = subject.topics.filter((t) => t.completed).length;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  const canBlitz = Boolean(store.buildClosedTopicsBlitzTest(subject.id, 1));
  const dueList = store.getDueReviewTopics(subject.id);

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

  const activeIndex = activeTopic ? subject.topics.findIndex((t) => t.id === activeTopic.id) : -1;
  const hasOpenBeforeActive =
    activeIndex > 0 && subject.topics.slice(0, activeIndex).some((t) => !t.completed);

  mount.innerHTML = `
    <div class="card" style="margin-bottom:18px; padding:16px 18px;">
      <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; margin-bottom:8px; flex-wrap:wrap;">
        <div>
          <div style="font-size:15px; font-weight:650;">Маршрут изучения</div>
          <div style="font-size:13px; color:var(--text-secondary);">
            Тесты доступны из любой темы модуля. Конспекты и карточки у каждой темы свои.
          </div>
        </div>
        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
          <button class="btn btn-soft-blue btn-sm" id="plan-ai">План ЕГЭ с ИИ</button>
          <button class="btn btn-soft btn-sm" id="plan-search">Поиск в конспектах</button>
          ${
            canBlitz
              ? `<button class="btn btn-soft-blue btn-sm" id="btn-plan-blitz">
                  <span style="width:14px;height:14px;display:inline-flex;">${ICONS.refresh}</span>
                  <span>Блиц по закрытым</span>
                </button>`
              : ''
          }
          <span class="pill-badge tabular" style="background:${subject.softBg}; color:${subject.color};">
            ${done} из ${total} (${pct}%)
          </span>
        </div>
      </div>
      <div class="progress-track" style="height:7px;">
        <div class="progress-fill" style="width:${pct}%; background:${subject.color};"></div>
      </div>

      ${
        dueList.length > 0
          ? `<div style="margin-top:11px; padding-top:10px; border-top:1px solid var(--border-hairline); font-size:13px; color:var(--ios-amber); display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
              <span>Пора освежить по кривой памяти: <b>${dueList.length}</b> тем.</span>
              <span style="font-size:12px; color:var(--text-secondary);">Интервалы: 3 → 7 → 21 → 45 дн.</span>
            </div>`
          : ''
      }

      ${
        hasOpenBeforeActive
          ? `
        <div style="margin-top:11px; padding-top:10px; border-top:1px solid var(--border-hairline); display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap;">
          <span style="font-size:13px; color:var(--text-secondary);">Начал сразу с шага ${activeIndex + 1}? Закрой предыдущие темы в 1 тап:</span>
          <button class="btn btn-soft-blue btn-sm" id="btn-close-prev">Закрыть предыдущие</button>
        </div>
      `
          : ''
      }
    </div>

    ${
      groups.length === 0
        ? `<div class="empty-state">
            <div class="empty-icon" style="background:${subject.softBg}; color:${subject.color};">${ICONS.layers}</div>
            <div style="font-weight:650;">План предмета чист</div>
            <p style="margin:0; font-size:14px; color:var(--text-secondary); max-width:380px;">
              Составьте свой пошаговый план изучения по блокам или кодификатору.
            </p>
            <button class="btn btn-primary btn-sm" id="btn-empty-plan-add" style="margin-top:6px;">+ Добавить первую тему</button>
          </div>`
        : groups
            .map(
              (group, groupIndex) => `
          <div class="module-group">
            <div class="module-title-row">
              <div>
                <div class="module-title">${escapeHtml(group.module)}</div>
                <small class="study-muted tabular">${group.items.filter(x => x.topic.completed).length} из ${group.items.length}</small>
              </div>
              <div class="study-actions">
                <button class="btn btn-soft-blue btn-sm" data-module-add="${groupIndex}">+ Тема</button>

              </div>
            </div>
            <div class="plan-list">
              ${group.items
                .map(({ topic, index }) => {
                  const isCurrent = activeTopic?.id === topic.id;
                  const hasNote = Boolean(store.getTopicNote(topic.id));
                  const testCnt = store.getTestsForTopic(subject.id, topic.id).length;
                  const cardCnt = store.getFlashcards(topic.id).length;
                  const isEmptyWorkspace = !hasNote && testCnt === 0 && cardCnt === 0;
                  const dueReview = isTopicDueForReview(topic);

                  return `
                    <div class="plan-item ${topic.parentId ? 'plan-child' : ''} ${isCurrent ? 'is-selected' : ''} ${topic.completed ? 'is-completed' : ''}">
                      <button class="plan-check ${topic.completed ? 'completed' : isCurrent ? 'current' : ''}"
                        data-toggle-complete="${topic.id}"
                        title="${topic.completed ? 'Вернуть тему в работу' : 'Закрыть тему'}">
                        <span style="width:13px;height:13px;display:inline-flex;">
                          ${topic.completed ? ICONS.check : ''}
                        </span>
                      </button>

                      <div class="plan-body" data-select-topic="${topic.id}">
                        <div class="plan-topic-title">
                          <span class="tabular" style="color:var(--text-tertiary); font-size:13px; margin-right:5px;">${String(index + 1).padStart(2, '0')}</span>
                          ${escapeHtml(topic.title)}
                        </div>
                        <div class="plan-badges">
                          ${isCurrent ? `<span class="micro-tag current-tag">Сейчас здесь</span>` : ''}
                          ${dueReview ? `<span class="micro-tag" style="background:var(--ios-amber-soft); color:var(--ios-amber); font-weight:600;">Пора освежить</span>` : ''}
                          ${hasNote ? `<span class="micro-tag">Конспект</span>` : ''}
                          ${testCnt > 0 ? `<span class="micro-tag">Тесты: ${testCnt}</span>` : ''}
                          ${cardCnt > 0 ? `<span class="micro-tag">Карточки: ${cardCnt}</span>` : ''}
                          ${isEmptyWorkspace ? `<span class="micro-tag" style="opacity:0.65;">Чистый лист</span>` : ''}
                        </div>
                      </div>

                      <div class="study-actions plan-actions">
                        ${topic.parentId ? '' : `<button class="btn btn-soft btn-sm" data-subtopic="${index}">+ Подтема</button>`}
                        ${
                          dueReview
                            ? `<button class="btn btn-sm" style="background:var(--ios-amber-soft); color:var(--ios-amber);" data-mark-reviewed="${topic.id}" title="Отметить повторение темы">Освежил ✓</button>`
                            : ''
                        }
                        ${
                          isCurrent
                            ? `<button class="btn btn-soft-blue btn-sm" data-open-notes="${topic.id}">К теме →</button>`
                            : `<button class="btn btn-soft btn-sm" data-select-topic="${topic.id}">Выбрать</button>`
                        }
                        <button class="icon-btn" style="width:28px;height:28px;opacity:0.55;" data-delete-topic="${topic.id}" title="Удалить тему">
                          <span style="width:14px;height:14px;display:inline-flex;">${ICONS.trash}</span>
                        </button>
                      </div>
                    </div>
                  `;
                })
                .join('')}
            </div>
          </div>
        `
            )
            .join('')
    }
  `;

  mount.querySelector('#plan-search').onclick = () => openNoteSearch(nav, subject);
  mount.querySelector('#plan-ai').onclick = () => openStudyPlanModal(subject);
  mount.querySelectorAll('[data-module-add]').forEach(btn => {
    btn.onclick = () => openAddTopicModal(subject, groups[btn.dataset.moduleAdd].module);
  });
  mount.querySelectorAll('[data-subtopic]').forEach(btn => {
    const parent = subject.topics[btn.dataset.subtopic];
    btn.onclick = () => openAddTopicModal(subject, parent.module, parent);
  });
  mount.querySelector('#btn-empty-plan-add')?.addEventListener('click', () =>
    openAddTopicModal(subject)
  );

  mount.querySelector('#btn-plan-blitz')?.addEventListener('click', () => {
    nav.openSubject(subject.id, 'tests', { runBlitz: true });
  });

  mount.querySelector('#btn-close-prev')?.addEventListener('click', () => {
    store.closePreviousAndFocusTopic(subject.id, activeTopic.id);
    showToast('Все предыдущие темы плана закрыты');
  });

  mount.querySelectorAll('[data-mark-reviewed]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const tid = btn.getAttribute('data-mark-reviewed');
      const nextDays = store.markTopicReviewed(subject.id, tid);
      showToast(`Отлично! Следующее повторение через ${nextDays || 7} дн.`);
    });
  });

  mount.querySelectorAll('[data-toggle-complete]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      store.toggleTopicCompleted(subject.id, btn.getAttribute('data-toggle-complete'));
    });
  });

  mount.querySelectorAll('[data-select-topic]').forEach((el) => {
    el.addEventListener('click', () => {
      const tid = el.getAttribute('data-select-topic');
      store.setActiveTopic(subject.id, tid);
      const picked = subject.topics.find((t) => t.id === tid);
      showToast(`Активная тема: ${picked?.title || ''}`);
    });
  });

  mount.querySelectorAll('[data-open-notes]').forEach((btn) => {
    btn.addEventListener('click', () => {
      nav.openSubject(subject.id, 'notes');
    });
  });

  mount.querySelectorAll('[data-delete-topic]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.dataset.deleteTopic;
      const hasChildren = subject.topics.some(t => t.parentId === id);
      if (!confirm(`Убрать тему из плана?${hasChildren ? ' Подтемы останутся самостоятельными темами.' : ''}`)) return;
      store.deleteTopic(subject.id, id);
      showToast('Тема удалена из плана');
    });
  });
}

function openStudyPlanModal(subject) {
  openModal((sheet, close) => {
    sheet.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px">
        <h3 style="margin:0;font-size:18px">План ЕГЭ · ${escapeHtml(subject.name)}</h3>
        <button class="btn btn-soft btn-sm" id="plan-close">Закрыть</button>
      </div>
      <div style="display:grid;grid-template-columns:minmax(0,1fr);gap:12px;margin-top:16px;font-size:14px">
        <label style="display:flex;align-items:center;gap:8px">
          <input type="checkbox" id="plan-children" style="width:20px;height:20px">
          Добавить по 2–3 подтемы к каждой теме
        </label>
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
      prompt.value = buildPlanPrompt(subject, toggle.checked);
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
    find('#plan-copy').onclick = async () => {
      try {
        await navigator.clipboard.writeText(prompt.value);
        showToast('Промпт плана скопирован');
      } catch {
        find('details').open = true;
        prompt.focus();
        prompt.select();
        showToast('Скопируйте выделенный промпт вручную');
      }
    };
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

function renderFlashcardsSubTab(mount, subject, activeTopic) {
  let cards = store.getFlashcards(activeTopic.id);
  let idx = 0;
  let flipped = false;

  const makeCardsPrompt = () => `Создай набор карточек активного припоминания (термины, даты, формулы, исключения) по предмету «${subject.name}» на тему «${activeTopic.title}».
Верни ТОЛЬКО валидный JSON-массив строго такого формата (формулы можно писать в LaTeX внутри $...$):

[
  { "front": "Термин / Дата / Формула", "back": "Точный краткий ответ" }
]`;
  const copyCardsAiPrompt = () => {
    const prompt = makeCardsPrompt();
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(prompt).then(() => showToast('Промпт ИИ для карточек скопирован'));
    } else {
      openPromptReadonlyModal('Промпт ИИ для карточек', prompt);
    }
  };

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
          <div style="font-size:13px; color:var(--text-secondary);">Поддерживаются мат. формулы через <code>$...$</code> и пачечный импорт от ИИ</div>
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button class="btn btn-soft btn-sm" id="btn-fc-ai-prompt">Промпт ИИ</button>
          <button class="btn btn-soft-blue btn-sm" id="btn-fc-ai-paste">+ Код ИИ</button>
          <button class="btn btn-primary btn-sm" id="btn-new-card">+ Вручную</button>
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
          <div style="display:flex; gap:8px; margin-top:6px;">
            <button class="btn btn-soft-blue btn-sm" id="btn-empty-fc-prompt">Промпт ИИ</button>
            <button class="btn btn-primary btn-sm" id="btn-empty-fc-paste">+ Вставить код карточек</button>
          </div>
        </div>
      `
          : `
        <div class="flashcard-stage" id="flashcard-box">
          <span class="micro-tag" style="margin-bottom:12px;">
            ${flipped ? 'Ответ / Оборот' : 'Вопрос / Термин'} · ${idx + 1} из ${cards.length}
          </span>
          <div style="font-size:${flipped ? '18px' : '22px'}; font-weight:${flipped ? '550' : '700'}; line-height:1.45; max-width:520px;">
            ${renderRichTextWithMath(flipped ? cards[idx].back : cards[idx].front)}
          </div>
          <div style="font-size:12.5px; color:var(--text-tertiary); margin-top:18px;">
            Нажмите на карточку, чтобы перевернуть
          </div>
        </div>

        <div style="display:flex; align-items:center; justify-content:space-between; margin-top:14px; gap:10px;">
          <button class="btn btn-soft btn-sm" id="fc-prev" ${idx === 0 ? 'disabled style="opacity:0.4;"' : ''}>← Назад</button>
          <button class="btn btn-soft btn-sm" id="fc-del" style="color:var(--ios-red);">Удалить</button>
          <button class="btn btn-soft btn-sm" id="fc-next" ${idx >= cards.length - 1 ? 'disabled style="opacity:0.4;"' : ''}>Дальше →</button>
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

    mount.querySelector('#btn-new-card')?.addEventListener('click', openCardModal);
    addStudyButton(mount.querySelector('#btn-fc-ai-prompt'), 'Создать карточки', () => ({
      cards: true, prompt: makeCardsPrompt(), context: activeTopic.title,
      save(list) {
        const added = store.importFlashcardsFromAi(activeTopic.id,list);
        draw();
        showToast('Добавлено карточек — ' + added);
      }
    }));
    mount.querySelector('#btn-fc-ai-prompt')?.addEventListener('click', copyCardsAiPrompt);
    mount.querySelector('#btn-empty-fc-prompt')?.addEventListener('click', copyCardsAiPrompt);
    mount.querySelector('#btn-fc-ai-paste')?.addEventListener('click', openPasteCardsModal);
    mount.querySelector('#btn-empty-fc-paste')?.addEventListener('click', openPasteCardsModal);

    mount.querySelector('#flashcard-box')?.addEventListener('click', () => {
      flipped = !flipped;
      draw();
    });
    mount.querySelector('#fc-prev')?.addEventListener('click', () => {
      if (idx > 0) {
        idx--;
        flipped = false;
        draw();
      }
    });
    mount.querySelector('#fc-next')?.addEventListener('click', () => {
      if (idx < cards.length - 1) {
        idx++;
        flipped = false;
        draw();
      }
    });
    mount.querySelector('#fc-del')?.addEventListener('click', () => {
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
      store.addTopic(subject.id, { title, module, makeActive, parentId:parent?.id });
      close();
      showToast(parent ? 'Подтема добавлена' : 'Тема добавлена в план');
    };
  });
}
