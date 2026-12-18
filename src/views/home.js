import { openNoteSearch } from './noteSearch.js';
import { bindClearMistakes } from './tests.js';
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

export function renderHomeView(container, nav) {
  const state = store.state;
  const subjects = store.getSubjects();
  const now = new Date();
  const isDemo = store.mode === 'demo';

  let countdownHtml = '';
  if (state.profile.examDate) {
    const diff = Math.ceil((new Date(state.profile.examDate) - now) / (1000 * 60 * 60 * 24));
    if (diff > 0) {
      countdownHtml = `<span class="pill-badge" style="background: rgba(0,0,0,0.05); color: var(--text-secondary);">До ${escapeHtml(state.profile.examLabel || 'экзамена')} · <span class="tabular">${diff} дн.</span></span>`;
    }
  }

  const modeBadgeHtml = isDemo
    ? `<button class="pill-badge" id="btn-mode-pill" style="background:var(--ios-amber-soft); color:var(--ios-amber); cursor:pointer;" title="Переключить в настройках на чистый личный режим">
        Тестовый режим
      </button>`
    : '';

  const resumeSubject = store.getSubject(state.profile.studySubjectId);
  const resumeTopic = resumeSubject ? store.getActiveTopic(resumeSubject.id) : null;

  // Spaced Repetition & Global Blitz
  const dueReviews = store.getDueReviewTopics();
  const globalBlitzAvailable = Boolean(store.buildClosedTopicsBlitzTest(null, 1));

  // School preview
  const rawDayIdx = getTodayWeekdayIndex(now);
  const schoolDayIdx = rawDayIdx > 5 ? 0 : rawDayIdx;
  const dayNames = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'];
  const dayLessons = store.getDaySchedule(schoolDayIdx);
  const nowMin = now.getHours() * 60 + now.getMinutes();

  // Focus, Mistakes & Mocks metrics
  const focusToday = store.getTodayFocusMinutes();
  const focusGoal = state.profile.dailyGoalMinutes || 120;
  const focusPct = Math.min(100, Math.round((focusToday / focusGoal) * 100));
  const mistakesCount = (state.mistakes || []).length;
  const allMocks = store.getMockExams();
  const latestMock = allMocks.length ? allMocks[allMocks.length - 1] : null;
  const latestMockSubj = latestMock ? store.getSubject(latestMock.subjectId) : null;
  const totalFipiPacks = subjects.reduce((acc, s) => acc + store.getFipiTestsForSubject(s.id).length, 0);

  container.innerHTML = `
    <div class="page-container">
      <header class="large-header" style="display:flex; align-items:flex-end; justify-content:space-between; gap:12px; flex-wrap:wrap;">
        <div>
          <div class="eyebrow-date">${escapeHtml(formatRussianDate(now))}</div>
          <h1 class="large-title">${getGreeting(now)}</h1>
        </div>
        <div style="display:flex; align-items:center; gap:7px; flex-wrap:wrap;">
          ${modeBadgeHtml}
          ${countdownHtml}
          <button class="btn btn-soft btn-sm" id="btn-quick-focus" title="Запустить фокус-сессию">
            <span style="width:16px;height:16px;display:inline-flex;">${ICONS.timer}</span>
            <span>Фокус</span>
          </button>
        </div>
      </header>

      <div class="study-selector">
        <label for="today-subject">Сейчас изучаю</label>
        <select id="today-subject" class="ege-input" ${subjects.length ? '' : 'disabled'}>
          <option value="" disabled ${resumeSubject ? '' : 'selected'}>Выберите предмет</option>
          ${subjects.map(s => `<option value="${escapeHtml(s.id)}" ${s === resumeSubject ? 'selected' : ''}>${escapeHtml(s.name)}</option>`).join('')}
        </select>
      </div>
      ${
        resumeSubject && resumeTopic
          ? renderResumeCard(resumeSubject, resumeTopic)
          : renderCleanPersonalWelcomeCard(resumeSubject)
      }

      ${
        dueReviews.length > 0 || globalBlitzAvailable
          ? renderSpacedRepetitionSection(dueReviews, globalBlitzAvailable)
          : ''
      }

      <div class="section-header">
        <h2 class="section-title">Самостоятельное обучение</h2>
        <div class="study-actions">
          <button class="section-link" id="find-notes">Поиск в конспектах</button>
          <button class="section-link" id="btn-add-subject">+ Предмет</button>
        </div>
      </div>

      <div class="subjects-grid">
        ${subjects.map((subj) => renderSubjectCard(subj)).join('')}
      </div>

      <div class="section-header">
        <h2 class="section-title">Школа, фокус и пробники</h2>
        <button class="section-link" id="btn-goto-schedule">Расписание →</button>
      </div>

      <div class="split-grid">
        <!-- School Today Widget -->
        <div class="card" style="padding: 16px 18px;">
          <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:12px;">
            <div style="display:flex; align-items:center; gap:8px;">
              <span style="width:18px;height:18px;color:var(--ios-blue);display:inline-flex;">${ICONS.calendar}</span>
              <span style="font-weight:650; font-size:15.5px;">Школа · ${rawDayIdx > 5 ? 'На понедельник' : dayNames[schoolDayIdx]}</span>
            </div>
            <span class="micro-tag tabular">${dayLessons.length} ур.</span>
          </div>

          ${
            dayLessons.length === 0
              ? `<div style="padding:14px 0; color:var(--text-secondary); font-size:14px;">
                  Расписание на этот день пусто.
                  <button class="section-link" id="btn-empty-sched" style="display:block; margin-top:6px;">Заполнить расписание →</button>
                </div>`
              : `<div style="display:flex; flex-direction:column; gap:9px;">
                  ${dayLessons
                    .slice(0, 4)
                    .map((les) => {
                      const sMin = parseTimeMinutes(les.start);
                      const eMin = parseTimeMinutes(les.end);
                      const isLive = rawDayIdx <= 5 && nowMin >= sMin && nowMin <= eMin;
                      return `
                        <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; padding:7px 9px; border-radius:11px; background:${isLive ? 'rgba(0,122,255,0.07)' : 'var(--bg-subtle)'};">
                          <div style="display:flex; align-items:center; gap:10px; min-width:0;">
                            <span class="tabular" style="font-size:12.5px; font-weight:600; color:${isLive ? 'var(--ios-blue)' : 'var(--text-secondary)'}; width:40px; flex-shrink:0;">${escapeHtml(les.start)}</span>
                            <div style="min-width:0;">
                              <div style="font-size:14px; font-weight:600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
                                ${escapeHtml(les.title)}
                              </div>
                              ${
                                les.hw
                                  ? `<div style="font-size:12px; color:${les.hwDone ? 'var(--text-tertiary)' : 'var(--text-secondary)'}; text-decoration:${les.hwDone ? 'line-through' : 'none'}; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">ДЗ: ${escapeHtml(les.hw)}</div>`
                                  : ''
                              }
                            </div>
                          </div>
                          <span class="micro-tag" style="background:#fff; flex-shrink:0;">каб. ${escapeHtml(les.room || '—')}</span>
                        </div>
                      `;
                    })
                    .join('')}
                </div>`
          }
        </div>

        <!-- Focus, Mistakes & Mocks Column -->
        <div style="display:flex; flex-direction:column; gap:12px;">
          <div class="card" style="padding: 15px 18px;">
            <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:8px;">
              <span style="font-weight:650; font-size:15px;">Чистый фокус сегодня</span>
              <span class="tabular" style="font-size:13.5px; font-weight:600; color:var(--ios-blue);">${focusToday} / ${focusGoal} мин</span>
            </div>
            <div class="progress-track" style="height:7px; margin-bottom:10px;">
              <div class="progress-fill" style="width:${focusPct}%; background:var(--ios-blue);"></div>
            </div>
            <div style="display:flex; gap:8px;">
              <button class="btn btn-soft btn-sm" style="flex:1;" data-start-pomo="25">25 мин</button>
              <button class="btn btn-soft btn-sm" style="flex:1;" data-start-pomo="50">50 мин</button>
            </div>
          </div>

          <div class="card card-interactive" id="card-mocks-jump" style="padding: 14px 18px; display:flex; align-items:center; justify-content:space-between; gap:12px;">
            <div>
              <div style="font-size:15px; font-weight:650; margin-bottom:2px;">Пробники ФИПИ и нарешка №</div>
              <div style="font-size:13px; color:var(--text-secondary);">
                ${
                  latestMock
                    ? `${escapeHtml(latestMockSubj?.shortName || 'ЕГЭ')}: <b>${latestMock.secondaryScore}</b> б.${totalFipiPacks > 0 ? ` · В базе ФИПИ: ${totalFipiPacks}` : ' · Варианты по блокам'}`
                    : totalFipiPacks > 0
                      ? `Сгенерировано вариантов и пачек ФИПИ: <b>${totalFipiPacks}</b>`
                      : 'Собери вариант ФИПИ по блокам или пачку одного №'
                }
              </div>
            </div>
            <span class="pill-badge tabular" style="background:var(--ios-blue-soft); color:var(--ios-blue);">
              ${latestMock ? `${latestMock.secondaryScore} б.` : 'ФИПИ'}
            </span>
          </div>

          <div class="card card-interactive study-actions" id="card-mistakes-vault" style="padding: 14px 18px; justify-content:space-between;">
            <div>
              <div style="font-size:15px; font-weight:650; margin-bottom:2px;">Банк ошибок</div>
              <div style="font-size:13px; color:var(--text-secondary);">
                ${
                  mistakesCount > 0
                    ? `На отработке: <b>${mistakesCount}</b> вопр.`
                    : 'Все ошибки в тестах закрыты'
                }
              </div>
            </div>
            <span class="pill-badge tabular" style="background:${mistakesCount > 0 ? 'var(--ios-red-soft)' : 'var(--ios-green-soft)'}; color:${mistakesCount > 0 ? 'var(--ios-red)' : 'var(--ios-green)'};">
              ${mistakesCount}
            </span>
            ${mistakesCount ? '<button class="btn btn-soft btn-sm" data-clear-mistakes>Очистить отработки</button>' : ''}
          </div>
        </div>
      </div>
    </div>
  `;

  const picker = container.querySelector('#today-subject');
  picker.onchange = () => store.selectStudySubject(picker.value);
  container.querySelector('#find-notes').onclick = () => openNoteSearch(nav);
  const startToday = minutes => {
    if (resumeSubject) return nav.startFocusTimer(minutes, resumeSubject.id);
    if (!subjects.length) return openAddSubjectModal();
    picker.focus();
    showToast('Выберите предмет для фокус-сессии');
  };

  container.querySelector('#btn-mode-pill')?.addEventListener('click', () => {
    nav.navigate('settings');
  });

  container.querySelectorAll('[data-open-subject]').forEach((el) => {
    el.addEventListener('click', () => {
      const subjectId = el.getAttribute('data-open-subject');
      const tab = el.getAttribute('data-target-tab') || 'plan';
      const topicId = el.getAttribute('data-focus-topic');
      if (topicId) store.setActiveTopic(subjectId, topicId, true);
      nav.openSubject(subjectId, tab);
    });
  });

  container.querySelectorAll('[data-home-reviewed]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const sid = btn.getAttribute('data-subj');
      const tid = btn.getAttribute('data-home-reviewed');
      const nextDays = store.markTopicReviewed(sid, tid);
      showToast(`Тема освежена! Следующий повтор через ${nextDays || 7} дн.`);
    });
  });

  container.querySelector('#btn-global-blitz')?.addEventListener('click', () => {
    const blitz = store.buildClosedTopicsBlitzTest(null, 7);
    if (!blitz) {
      showToast('В закрытых темах пока нет тестов');
      return;
    }
    nav.openSubject(blitz.subjectId, 'tests', { runBlitz: true, globalBlitz: true });
  });

  container.querySelector('#btn-goto-schedule')?.addEventListener('click', () => {
    nav.navigate('schedule');
  });
  container.querySelector('#btn-empty-sched')?.addEventListener('click', () => {
    nav.navigate('schedule');
  });

  container.querySelector('#card-mocks-jump')?.addEventListener('click', () => {
    nav.navigate('mocks');
  });

  container.querySelector('#btn-add-subject')?.addEventListener('click', () => {
    openAddSubjectModal();
  });

  container.querySelector('#btn-quick-focus')?.addEventListener('click', () => {
    startToday(25);
  });

  container.querySelectorAll('[data-start-pomo]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mins = Number(btn.getAttribute('data-start-pomo'));
      startToday(mins);
    });
  });

  bindClearMistakes(container, null);
  container.querySelector('#card-mistakes-vault')?.addEventListener('click', () => {
    if (mistakesCount === 0) {
      showToast('Ошибок пока нет — реши любой тест во вкладке предмета');
      return;
    }
    const firstMistake = state.mistakes[0];
    nav.openSubject(firstMistake.subjectId, 'tests', { runMistakes: true });
  });
}

function renderSpacedRepetitionSection(dueReviews, globalBlitzAvailable) {
  return `
    <div class="card" style="margin-top:14px; padding:16px 18px;">
      <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap; margin-bottom:${dueReviews.length ? '10px' : '0'};">
        <div style="display:flex; align-items:center; gap:9px;">
          <span style="width:18px;height:18px;color:var(--ios-amber);display:inline-flex;">${ICONS.refresh}</span>
          <div>
            <div style="font-size:15.5px; font-weight:650;">Чтобы не выветривалось</div>
            <div style="font-size:12.5px; color:var(--text-secondary);">
              ${
                dueReviews.length > 0
                  ? `Подошёл срок освежить ${dueReviews.length} закрыт${dueReviews.length === 1 ? 'ую тему' : 'ые темы'}`
                  : 'Все закрытые темы повторены вовремя — можно пробежать сборный блиц'
              }
            </div>
          </div>
        </div>

        ${
          globalBlitzAvailable
            ? `<button class="btn btn-soft-blue btn-sm" id="btn-global-blitz">
                <span>Сборный блиц →</span>
              </button>`
            : ''
        }
      </div>

      ${
        dueReviews.length > 0
          ? `<div style="display:flex; flex-direction:column; gap:8px;">
              ${dueReviews
                .slice(0, 3)
                .map(
                  ({ subject, topic, nextIntervalDays }) => `
                <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; padding:9px 12px; border-radius:12px; background:var(--bg-subtle); flex-wrap:wrap;">
                  <div style="min-width:0; flex:1;">
                    <span style="font-size:11.5px; font-weight:650; color:${subject.color};">${escapeHtml(subject.shortName || subject.name)}</span>
                    <div style="font-size:14px; font-weight:600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeHtml(topic.title)}</div>
                  </div>
                  <div style="display:flex; gap:6px; flex-shrink:0;">
                    <button class="btn btn-soft btn-sm" style="background:#fff; padding:5px 10px;"
                      data-open-subject="${subject.id}" data-focus-topic="${topic.id}" data-target-tab="notes">
                      Конспект
                    </button>
                    <button class="btn btn-sm" style="background:var(--ios-amber-soft); color:var(--ios-amber); padding:5px 10px;"
                      data-subj="${subject.id}" data-home-reviewed="${topic.id}">
                      Освежил (+${nextIntervalDays}д)
                    </button>
                  </div>
                </div>
              `
                )
                .join('')}
            </div>`
          : ''
      }
    </div>
  `;
}

function renderCleanPersonalWelcomeCard(subject) {
  return `
    <section class="resume-hero">
      <h2 class="resume-topic-title">${subject ? escapeHtml(subject.name) : 'С чего начнём?'}</h2>
      <p class="resume-meta">${subject
        ? 'Добавьте первую тему в план, чтобы начать занятие.'
        : 'Выберите предмет выше. Можно заглядывать в другие конспекты и возвращаться к своему занятию.'}</p>
      ${subject ? `<div class="resume-actions">
        <button class="btn btn-primary btn-sm" data-open-subject="${subject.id}" data-target-tab="plan">Открыть план</button>
      </div>` : ''}
    </section>
  `;
}

function renderResumeCard(subject, topic) {
  const hasNote = Boolean(store.getTopicNote(topic.id));
  const testsCount = store.getTestsForModule(subject.id, topic.id).length;
  const topicIndex = subject.topics.findIndex((t) => t.id === topic.id) + 1;

  return `
    <section class="resume-hero">
      <div class="resume-top">
        <span class="pill-badge" style="background:${subject.softBg}; color:${subject.color};">
          <span style="width:14px;height:14px;display:inline-flex;">${ICONS[subject.icon] || ICONS.book}</span>
          <span>${escapeHtml(subject.name)} · Шаг ${topicIndex} из ${subject.topics.length}</span>
        </span>
        <span style="font-size:12.5px; color:var(--text-secondary); font-weight:500;">Текущая тема в плане</span>
      </div>

      <div>
        <h2 class="resume-topic-title">${escapeHtml(topic.title)}</h2>
        <p class="resume-meta">${escapeHtml(topic.module)} · ${hasNote ? 'Конспект начат' : 'Конспект чист'} · Тестов в модуле: ${testsCount}</p>
      </div>

      <div class="resume-actions">
        <button class="btn btn-primary btn-sm" data-open-subject="${subject.id}" data-target-tab="notes">
          <span>Конспект темы</span>
        </button>
        <button class="btn btn-soft-blue btn-sm" data-open-subject="${subject.id}" data-target-tab="tests">
          <span>Тесты (${testsCount})</span>
        </button>
        <button class="btn btn-soft btn-sm" data-open-subject="${subject.id}" data-target-tab="plan">
          <span>План</span>
        </button>
      </div>
    </section>
  `;
}

function renderSubjectCard(subj) {
  const total = subj.topics.length;
  const done = subj.topics.filter((t) => t.completed).length;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  const activeTopic = store.getActiveTopic(subj.id);
  const dueCnt = store.getDueReviewTopics(subj.id).length;

  return `
    <article class="card card-interactive subject-card" data-open-subject="${subj.id}" data-target-tab="plan">
      <div>
        <div class="subject-card-head">
          <div class="subject-icon" style="background:${subj.softBg}; color:${subj.color};">
            ${ICONS[subj.icon] || ICONS.book}
          </div>
          <div style="display:flex; gap:5px; align-items:center;">
            ${dueCnt > 0 ? `<span class="micro-tag" style="background:var(--ios-amber-soft); color:var(--ios-amber);">Повтор: ${dueCnt}</span>` : ''}
            <span class="micro-tag tabular">${done}/${total} тем</span>
          </div>
        </div>
        <div style="margin-top:12px;">
          <h3 class="subject-name">${escapeHtml(subj.name)}</h3>
          <div class="subject-current-topic">
            ${
              activeTopic
                ? `<span style="color:${subj.color}; font-weight:600;">Сейчас:</span> ${escapeHtml(activeTopic.title)}`
                : 'Нажмите, чтобы составить план тем'
            }
          </div>
        </div>
      </div>

      <div class="progress-row">
        <div class="progress-labels tabular">
          <span>Пройдено ${pct}%</span>
          <span>Цель ${subj.targetScore}+</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width:${pct}%; background:${subj.color};"></div>
        </div>
      </div>
    </article>
  `;
}

export function openAddSubjectModal() {
  let chosenColor = SUBJECT_PALETTE[0].color;
  let chosenIcon = 'book';

  openModal((sheet, close) => {
    const draw = () => {
      sheet.innerHTML = `
        <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:16px;">
          <h3 style="margin:0; font-size:20px; font-weight:700;">Новый предмет</h3>
          <button class="btn btn-soft btn-sm" id="modal-cancel">Отмена</button>
        </div>

        <div class="form-group">
          <label class="form-label">Название предмета</label>
          <input class="ege-input" id="subj-name-in" placeholder="Например: Английский язык или Физика" autofocus />
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
          <div class="form-group">
            <label class="form-label">Целевой балл (из 100)</label>
            <input class="ege-input" id="subj-goal-in" type="number" min="1" max="100" value="90" />
          </div>
          <div class="form-group">
            <label class="form-label">Макс. первичный балл</label>
            <input class="ege-input" id="subj-maxp-in" type="number" min="5" max="100" value="50" />
          </div>
        </div>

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
        const maxPrimary = sheet.querySelector('#subj-maxp-in').value;
        if (!name) {
          showToast('Введите название предмета');
          return;
        }
        store.addSubject({
          name,
          color: chosenColor,
          icon: chosenIcon,
          targetScore,
          maxPrimary
        });
        close();
        showToast(`Предмет «${name}» добавлен`);
      };
    };
    draw();
  });
}
