import { store } from '../store/db.js';
import {
  ICONS,
  escapeHtml,
  evaluateQuestion,
  openModal,
  showToast,
  uid
} from '../utils/helpers.js';
import { renderRichTextWithMath } from '../utils/math.js';
import { parseAiJsonLenient } from '../utils/aiJsonParser.js';

const RUS_LETTERS = ['А', 'Б', 'В', 'Г', 'Д', 'Е', 'Ж', 'З'];

function normalizeQuestionList(rawQuestions = []) {
  const seenIds = new Set();

  return rawQuestions.map((rawQ, idx) => {
    const q = structuredClone(rawQ || {});

    // 1. Гарантируем строго уникальный строковый ID у каждого вопроса (исключает склейку ответов между вопросами!)
    let qid = String(q.id ?? '').trim();
    if (!qid || seenIds.has(qid)) {
      qid = `q_${idx + 1}_${Math.random().toString(36).slice(2, 6)}`;
    }
    seenIds.add(qid);
    q.id = qid;
    q._displayNumber = idx + 1;

    // 2. Нормализуем алиасы типа вопроса от ИИ
    const rawType = String(q.type || 'single').trim().toLowerCase();
    if (['multi', 'multiple_choice', 'checkbox', 'множественный'].includes(rawType)) {
      q.type = 'multiple';
    } else if (['single_choice', 'radio', 'одиночный'].includes(rawType)) {
      q.type = 'single';
    } else if (['short', 'input', 'string', 'number', 'краткий'].includes(rawType)) {
      q.type = 'text';
    } else if (['match', 'соответствие'].includes(rawType)) {
      q.type = 'matching';
    } else if (['order', 'ordering', 'хронология'].includes(rawType)) {
      q.type = 'sequence';
    } else if (['open', 'essay', 'detailed', 'развернутый'].includes(rawType)) {
      q.type = 'self_check';
    } else {
      q.type = rawType;
    }

    // 3. Нормализуем индексы ответов в multiple и single (защита от строковых индексов и 1-based нумерации ИИ)
    const optCount = Array.isArray(q.options) ? q.options.length : 0;

    if (q.type === 'multiple') {
      const rawArr =
        q.correctIndices ??
        q.correctOptions ??
        q.correctAnswers ??
        (Array.isArray(q.correct) ? q.correct : []);
      let nums = (Array.isArray(rawArr) ? rawArr : []).map(Number).filter((n) => !Number.isNaN(n));
      if (optCount > 0 && nums.length > 0 && !nums.includes(0) && nums.some((n) => n === optCount)) {
        nums = nums.map((n) => n - 1);
      }
      q.correctIndices = [...new Set(nums.filter((n) => n >= 0 && (optCount === 0 || n < optCount)))];
    } else if (q.type === 'single') {
      let cIdx = Number(q.correctIndex ?? q.correctOption ?? q.correct ?? 0);
      if (Number.isNaN(cIdx)) cIdx = 0;
      if (optCount > 0 && cIdx === optCount) cIdx = optCount - 1;
      q.correctIndex = Math.max(0, cIdx);
    }

    return q;
  });
}

function stripLeadingNumber(text = '') {
  return String(text ?? '').replace(/^\s*\d+\s*[.)]\s*/, '');
}

function stripLeadingLetter(text = '') {
  return String(text ?? '').replace(/^\s*[А-ЯЁA-Z]\s*[.)]\s*/i, '');
}

export function renderTopicTestsView(mount, subject, topic, options = {}) {
  // 1. Запуск «Сборного блица по закрытым темам»
  if (options.runBlitz) {
    const blitzScope = options.globalBlitz ? null : subject.id;
    const blitzTest = store.buildClosedTopicsBlitzTest(blitzScope, 7);
    if (blitzTest) {
      renderActiveTestRunner(mount, subject, topic, blitzTest, 'practice');
      return;
    } else {
      showToast('В закрытых темах пока нет тестов для сборки блица');
    }
  }

  // 2. Запуск отработки «Банка ошибок»
  if (options.runMistakes) {
    const subjMistakes = (store.state.mistakes || []).filter((m) => m.subjectId === subject.id);
    if (subjMistakes.length > 0) {
      const mistakeTest = {
        id: `mistakes_${subject.id}`,
        subjectId: subject.id,
        topicId: topic?.id,
        isMistakeDrill: true,
        title: `Работа над ошибками · ${subject.shortName || subject.name}`,
        description: 'Вопросы удаляются из банка ошибок после 2 верных ответов подряд.',
        questions: subjMistakes.map((m) => ({ ...m.question, _mistakeKey: m.key }))
      };
      renderActiveTestRunner(mount, subject, topic, mistakeTest, 'practice');
      return;
    }
  }

  const tests = topic ? store.getTestsForTopic(subject.id, topic.id) : [];
  const subjectMistakes = (store.state.mistakes || []).filter((m) => m.subjectId === subject.id);
  const canRunSubjectBlitz = Boolean(store.buildClosedTopicsBlitzTest(subject.id, 1));

  mount.innerHTML = `
    <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; margin-bottom:14px; flex-wrap:wrap;">
      <div>
        <div style="font-size:16px; font-weight:650;">Тесты по текущей теме</div>
        <div style="font-size:13px; color:var(--text-secondary);">
          Поддержка формул <code>$...$</code>, кодовых файлов и вставки JSON от ИИ
        </div>
      </div>

      <div style="display:flex; gap:7px; flex-wrap:wrap;">
        ${
          canRunSubjectBlitz
            ? `<button class="btn btn-soft-blue btn-sm" id="btn-run-subj-blitz" title="Случайные вопросы по уже закрытым темам предмета">
                <span style="width:14px;height:14px;display:inline-flex;">${ICONS.refresh}</span>
                <span>Блиц пройденного</span>
              </button>`
            : ''
        }
        <button class="btn btn-soft btn-sm" id="btn-copy-ai-prompt" title="Скопировать готовый промпт для ИИ под эту тему">
          <span style="width:15px;height:15px;display:inline-flex;">${ICONS.copy}</span>
          <span>Промпт ИИ</span>
        </button>
        <button class="btn btn-primary btn-sm" id="btn-paste-test-code">
          <span style="width:15px;height:15px;display:inline-flex;">${ICONS.code}</span>
          <span>+ Вставить код</span>
        </button>
      </div>
    </div>

    ${
      subjectMistakes.length > 0
        ? `
      <div class="card" style="margin-bottom:14px; padding:14px 16px; display:flex; align-items:center; justify-content:space-between; gap:12px; border-color:rgba(255,59,48,0.22); background:#FFF9F9;">
        <div>
          <div style="font-weight:650; font-size:15px; color:var(--ios-red);">Банк ошибок предмета: ${subjectMistakes.length} вопр.</div>
          <div style="font-size:12.5px; color:var(--text-secondary);">Закрой ошибки в режиме тренировки с разбором</div>
        </div>
        <button class="btn btn-sm" style="background:var(--ios-red); color:#fff;" id="btn-drill-mistakes">Отработать</button>
      </div>
    `
        : ''
    }

    ${
      tests.length === 0
        ? `
      <div class="empty-state">
        <div class="empty-icon" style="background:${subject.softBg}; color:${subject.color};">
          ${ICONS.code}
        </div>
        <div style="font-size:17px; font-weight:650;">Для этой темы пока нет тестов</div>
        <p style="margin:0; font-size:14px; color:var(--text-secondary); max-width:450px;">
          Тема «${escapeHtml(topic?.title || '')}» чиста. Нажмите <b>«Промпт ИИ»</b>, сгенерируйте тест (формулы поддерживаются через <code>$...$</code>) и вставьте код здесь либо положите файл в <code>content/tests/${escapeHtml(subject.id)}/</code>.
        </p>
        <div style="display:flex; gap:8px; margin-top:8px; flex-wrap:wrap; justify-content:center;">
          <button class="btn btn-soft-blue btn-sm" id="btn-empty-copy-ai">Скопировать промпт темы</button>
          <button class="btn btn-primary btn-sm" id="btn-empty-paste">+ Вставить код теста</button>
        </div>
      </div>
    `
        : `
      <div style="display:flex; flex-direction:column; gap:12px;">
        ${tests
          .map((t) => {
            const best = store.getBestAttempt(t.id);
            const maxPts = (t.questions || []).reduce((s, q) => s + (q.points ?? 1), 0);
            return `
              <div class="card">
                <div style="display:flex; align-items:flex-start; justify-content:space-between; gap:12px;">
                  <div>
                    <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap; margin-bottom:6px;">
                      <span class="micro-tag" style="background:${t.source === 'code' ? 'var(--ios-indigo-soft)' : 'var(--ios-green-soft)'}; color:${t.source === 'code' ? 'var(--ios-indigo)' : 'var(--ios-green)'}; font-weight:600;">
                        ${t.source === 'code' ? 'Файл кода' : 'Вставлен кодом'}
                      </span>
                      ${(t.tags || []).map((tag) => `<span class="micro-tag">${escapeHtml(tag)}</span>`).join('')}
                      ${
                        t.estimatedMinutes
                          ? `<span class="micro-tag tabular">~${t.estimatedMinutes} мин</span>`
                          : ''
                      }
                    </div>
                    <h3 style="margin:0 0 4px; font-size:17.5px; font-weight:650;">${escapeHtml(t.title)}</h3>
                    <p style="margin:0; font-size:13.5px; color:var(--text-secondary);">
                      ${escapeHtml(t.description || '')}
                    </p>
                  </div>

                  ${
                    best
                      ? `<span class="pill-badge tabular" style="background:${best.pct >= 80 ? 'var(--ios-green-soft)' : 'var(--ios-amber-soft)'}; color:${best.pct >= 80 ? 'var(--ios-green)' : 'var(--ios-amber)'}; flex-shrink:0;">
                          Лучший: ${best.pct}%
                        </span>`
                      : ''
                  }
                </div>

                <div style="margin-top:14px; padding-top:12px; border-top:1px solid var(--border-hairline); display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap;">
                  <span style="font-size:13px; color:var(--text-secondary);" class="tabular">
                    Вопросов: <b>${(t.questions || []).length}</b> · Первичных баллов: <b>${maxPts}</b>
                  </span>

                  <div style="display:flex; align-items:center; gap:8px;">
                    ${
                      t.source === 'custom'
                        ? `<button class="icon-btn" style="width:32px;height:32px;color:var(--ios-red);" data-del-test="${t.id}" title="Удалить тест">${ICONS.trash}</button>`
                        : ''
                    }
                    <button class="btn btn-soft btn-sm" data-run-test="${t.id}" data-mode="exam">Экзамен</button>
                    <button class="btn btn-primary btn-sm" data-run-test="${t.id}" data-mode="practice">Тренировка →</button>
                  </div>
                </div>
              </div>
            `;
          })
          .join('')}
      </div>
    `
    }
  `;

  const copyPromptHandler = () => {
    const promptText = buildAiTestPrompt(subject, topic);
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(promptText).then(() => {
        showToast('Промпт с ID этой темы скопирован для ИИ');
      });
    } else {
      openPromptPreviewModal(promptText);
    }
  };

  mount.querySelector('#btn-copy-ai-prompt')?.addEventListener('click', copyPromptHandler);
  mount.querySelector('#btn-empty-copy-ai')?.addEventListener('click', copyPromptHandler);

  const openPasteHandler = () => openPasteCodeTestModal(mount, subject, topic);
  mount.querySelector('#btn-paste-test-code')?.addEventListener('click', openPasteHandler);
  mount.querySelector('#btn-empty-paste')?.addEventListener('click', openPasteHandler);

  mount.querySelector('#btn-drill-mistakes')?.addEventListener('click', () => {
    renderTopicTestsView(mount, subject, topic, { runMistakes: true });
  });

  mount.querySelector('#btn-run-subj-blitz')?.addEventListener('click', () => {
    renderTopicTestsView(mount, subject, topic, { runBlitz: true });
  });

  mount.querySelectorAll('[data-del-test]').forEach((btn) => {
    btn.addEventListener('click', () => {
      store.deleteCustomTest(btn.getAttribute('data-del-test'));
      renderTopicTestsView(mount, subject, topic);
      showToast('Тест удалён');
    });
  });

  mount.querySelectorAll('[data-run-test]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tid = btn.getAttribute('data-run-test');
      const mode = btn.getAttribute('data-mode');
      const testObj = tests.find((x) => x.id === tid);
      if (testObj) {
        renderActiveTestRunner(mount, subject, topic, testObj, mode);
      }
    });
  });
}

function renderActiveTestRunner(mount, subject, topic, testObj, mode = 'practice') {
  const questions = normalizeQuestionList(testObj.questions || []);
  const answers = {};
  const checkedInPractice = {};
  const revealedSelfCheck = {};
  let isFinished = false;
  const startedAt = Date.now();

  const hasAnswer = (q) => {
    const ans = answers[q.id];
    if (ans === undefined || ans === null || ans === '') return false;
    if (q.type === 'multiple') return Array.isArray(ans) && ans.length > 0;
    if (q.type === 'matching') return Array.isArray(ans) && ans.some(Boolean);
    if (q.type === 'self_check') return ans.score !== undefined;
    return true;
  };

  const renderNavigatorPillsHtml = () =>
    questions
      .map((q, idx) => {
        const isChk = mode === 'practice' && Boolean(checkedInPractice[q.id]);
        let cls = '';
        if (isChk) {
          const ev = evaluateQuestion(q, answers[q.id]);
          cls = ev.isCorrect ? 'checked-ok' : 'checked-err';
        } else if (hasAnswer(q)) {
          cls = 'answered';
        }
        return `<button type="button" class="q-nav-pill tabular ${cls}" data-jump-q="${escapeHtml(q.id)}">${idx + 1}</button>`;
      })
      .join('');

  // Точечное обновление ОДНОЙ карточки вопроса без перерисовки всей страницы и без скачка скролла!
  const refreshSingleQuestionCard = (qid) => {
    const qIdx = questions.findIndex((x) => x.id === qid);
    if (qIdx === -1) return;
    const cardEl = mount.querySelector(`[data-qcard-id="${CSS.escape(qid)}"]`);
    if (cardEl) {
      const temp = document.createElement('div');
      temp.innerHTML = renderQuestionBlock(questions[qIdx], qIdx).trim();
      const newCard = temp.firstElementChild;
      cardEl.replaceWith(newCard);
      bindEventsWithin(newCard);
    }
    const navStrip = mount.querySelector('#test-q-nav');
    if (navStrip) {
      navStrip.innerHTML = renderNavigatorPillsHtml();
      bindNavJumps(navStrip);
    }
  };

  const bindNavJumps = (rootEl) => {
    rootEl.querySelectorAll('[data-jump-q]').forEach((btn) => {
      btn.onclick = () => {
        const qid = btn.getAttribute('data-jump-q');
        const target = mount.querySelector(`[data-qcard-id="${CSS.escape(qid)}"]`);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      };
    });
  };

  const bindEventsWithin = (scopeEl) => {
    scopeEl.querySelectorAll('[data-q-single]').forEach((btn) => {
      btn.onclick = () => {
        const qid = btn.getAttribute('data-q-single');
        if (checkedInPractice[qid]) return;
        answers[qid] = Number(btn.getAttribute('data-opt-idx'));
        refreshSingleQuestionCard(qid);
      };
    });

    scopeEl.querySelectorAll('[data-q-multi]').forEach((btn) => {
      btn.onclick = () => {
        const qid = btn.getAttribute('data-q-multi');
        if (checkedInPractice[qid]) return;
        const optIdx = Number(btn.getAttribute('data-opt-idx'));
        const prevArr = Array.isArray(answers[qid]) ? answers[qid] : [];
        const cur = new Set(prevArr.map(Number));
        if (cur.has(optIdx)) cur.delete(optIdx);
        else cur.add(optIdx);
        answers[qid] = [...cur].sort((a, b) => a - b);
        refreshSingleQuestionCard(qid);
      };
    });

    scopeEl.querySelectorAll('[data-q-text]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const qid = inp.getAttribute('data-q-text');
        answers[qid] = inp.value;
        const navStrip = mount.querySelector('#test-q-nav');
        if (navStrip) {
          navStrip.innerHTML = renderNavigatorPillsHtml();
          bindNavJumps(navStrip);
        }
      });
    });

    scopeEl.querySelectorAll('[data-q-match]').forEach((sel) => {
      sel.addEventListener('change', () => {
        const qid = sel.getAttribute('data-q-match');
        const lIdx = Number(sel.getAttribute('data-left-idx'));
        if (!Array.isArray(answers[qid])) answers[qid] = [];
        answers[qid][lIdx] = sel.value;
        const navStrip = mount.querySelector('#test-q-nav');
        if (navStrip) {
          navStrip.innerHTML = renderNavigatorPillsHtml();
          bindNavJumps(navStrip);
        }
      });
    });

    scopeEl.querySelectorAll('[data-q-selfdraft]').forEach((ta) => {
      ta.addEventListener('input', () => {
        const qid = ta.getAttribute('data-q-selfdraft');
        answers[qid] = { ...(answers[qid] || {}), draft: ta.value };
      });
    });

    scopeEl.querySelectorAll('[data-reveal-rubric]').forEach((btn) => {
      btn.onclick = () => {
        const qid = btn.getAttribute('data-reveal-rubric');
        revealedSelfCheck[qid] = true;
        refreshSingleQuestionCard(qid);
      };
    });

    scopeEl.querySelectorAll('[data-self-score]').forEach((btn) => {
      btn.onclick = () => {
        const qid = btn.getAttribute('data-self-score');
        const sc = Number(btn.getAttribute('data-score-val'));
        answers[qid] = { ...(answers[qid] || {}), score: sc };
        if (mode === 'practice') checkedInPractice[qid] = true;
        refreshSingleQuestionCard(qid);
      };
    });

    scopeEl.querySelectorAll('[data-check-now]').forEach((btn) => {
      btn.onclick = () => {
        const qid = btn.getAttribute('data-check-now');
        const qObj = questions.find((x) => x.id === qid);
        if (qObj && !hasAnswer(qObj)) {
          showToast('Сначала выберите или введите ответ');
          return;
        }
        checkedInPractice[qid] = true;
        refreshSingleQuestionCard(qid);
      };
    });

    scopeEl.querySelectorAll('[data-retry-question]').forEach((btn) => {
      btn.onclick = () => {
        const qid = btn.getAttribute('data-retry-question');
        delete checkedInPractice[qid];
        delete answers[qid];
        refreshSingleQuestionCard(qid);
      };
    });

    scopeEl.querySelectorAll('[data-attach-qimg]').forEach((inp) => {
      inp.addEventListener('change', async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const qid = inp.getAttribute('data-attach-qimg');
        const targetQ = questions.find((x) => x.id === qid);
        if (!targetQ) return;
        try {
          const mediaId = await store.saveImageFromFile(file);
          targetQ.mediaId = mediaId;
          if (testObj.source === 'custom') {
            store.addCustomTestFromCode({ ...testObj, questions });
          }
          refreshSingleQuestionCard(qid);
          showToast('Схема прикреплена к вопросу');
        } catch (err) {
          showToast(err.message);
        }
      });
    });
  };

  const drawFull = () => {
    if (isFinished) {
      renderResultsScreen();
      return;
    }

    mount.innerHTML = `
      <div class="card" style="margin-bottom:14px; padding:14px 18px;">
        <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap;">
          <div>
            <span class="micro-tag" style="background:${testObj.isReviewBlitz ? 'var(--ios-green-soft)' : mode === 'exam' ? 'var(--ios-amber-soft)' : 'var(--ios-blue-soft)'}; color:${testObj.isReviewBlitz ? 'var(--ios-green)' : mode === 'exam' ? 'var(--ios-amber)' : 'var(--ios-blue)'}; font-weight:600;">
              ${testObj.isReviewBlitz ? 'Интервальное повторение · Блиц' : mode === 'exam' ? 'Экзамен (ответы в конце)' : 'Тренировка (мгновенный разбор)'}
            </span>
            <h3 style="margin:6px 0 0; font-size:18px;">${escapeHtml(testObj.title)}</h3>
          </div>
          <button class="btn btn-soft btn-sm" id="btn-exit-test">Выйти к списку</button>
        </div>

        ${
          questions.length > 1
            ? `<div style="margin-top:12px; padding-top:10px; border-top:1px solid var(--border-hairline);">
                <div style="font-size:11.5px; color:var(--text-secondary); font-weight:600; margin-bottom:6px;">Быстрый переход по вопросам:</div>
                <div class="q-nav-strip" id="test-q-nav">${renderNavigatorPillsHtml()}</div>
              </div>`
            : ''
        }
      </div>

      <div id="questions-list-wrap">
        ${questions.map((q, idx) => renderQuestionBlock(q, idx)).join('')}
      </div>

      <div style="margin-top:18px; display:flex; justify-content:flex-end;">
        <button class="btn btn-blue" id="btn-finish-test" style="width:100%; padding:14px;">
          Завершить тест и подсчитать баллы
        </button>
      </div>
    `;

    mount.querySelector('#btn-exit-test').onclick = () =>
      renderTopicTestsView(mount, subject, topic);

    bindNavJumps(mount);
    bindEventsWithin(mount);

    mount.querySelector('#btn-finish-test').onclick = () => {
      isFinished = true;
      saveAttemptAndMistakes();
      drawFull();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
  };

  function renderQuestionBlock(q, idx) {
    const qNum = idx + 1;
    const isChecked = mode === 'practice' && Boolean(checkedInPractice[q.id]);
    const evalRes = isChecked ? evaluateQuestion(q, answers[q.id]) : null;
    const ptsLabel = `${q.points ?? 1} балл${(q.points ?? 1) === 1 ? '' : (q.points ?? 1) < 5 ? 'а' : 'ов'}`;
    const qImgSrc = q.mediaId || q.image || '';

    let bodyHtml = '';

    if (q.type === 'single') {
      bodyHtml = (q.options || [])
        .map((opt, oIdx) => {
          const isSel = answers[q.id] === oIdx;
          const isCorr = oIdx === Number(q.correctIndex);
          let cls = isSel ? 'selected' : '';
          if (isChecked) {
            if (isCorr) cls = 'correct';
            else if (isSel) cls = 'wrong';
          }
          const cleanOpt = stripLeadingNumber(opt);
          return `
            <button type="button" class="option-row ${cls}" data-q-single="${escapeHtml(q.id)}" data-opt-idx="${oIdx}">
              <span class="tabular" style="font-weight:700; color:${isSel || (isChecked && isCorr) ? 'var(--text-primary)' : 'var(--text-secondary)'}; min-width:20px;">${oIdx + 1}.</span>
              <span style="flex:1;">${renderRichTextWithMath(cleanOpt)}</span>
            </button>
          `;
        })
        .join('');
    } else if (q.type === 'multiple') {
      const selArr = Array.isArray(answers[q.id]) ? answers[q.id].map(Number) : [];
      const selSet = new Set(selArr);
      const corrSet = new Set((q.correctIndices || []).map(Number));

      bodyHtml = `
        <div style="font-size:12.5px; color:var(--text-secondary); margin-top:6px;">
          Можно выбрать несколько вариантов${selSet.size > 0 ? ` · <b style="color:var(--ios-blue);">Выбрано: ${selSet.size} (${[...selSet].map((i) => i + 1).join(', ')})</b>` : ''}
        </div>
        ${(q.options || [])
          .map((opt, oIdx) => {
            const isSel = selSet.has(oIdx);
            const isCorr = corrSet.has(oIdx);

            let cls = isSel ? 'selected' : '';
            let boxBorder = isSel ? 'var(--ios-blue)' : '#C7C7CC';
            let boxBg = isSel ? 'var(--ios-blue)' : '#FFFFFF';
            let statusTag = '';

            if (isChecked) {
              if (isSel && isCorr) {
                cls = 'correct';
                boxBorder = 'var(--ios-green)';
                boxBg = 'var(--ios-green)';
                statusTag = `<span class="micro-tag" style="background:var(--ios-green-soft); color:var(--ios-green); font-weight:600;">Верно</span>`;
              } else if (!isSel && isCorr) {
                cls = 'missed';
                boxBorder = 'var(--ios-green)';
                boxBg = '#FFFFFF';
                statusTag = `<span class="micro-tag" style="background:var(--ios-amber-soft); color:var(--ios-amber); font-weight:600;">Пропущено</span>`;
              } else if (isSel && !isCorr) {
                cls = 'wrong';
                boxBorder = 'var(--ios-red)';
                boxBg = 'var(--ios-red)';
                statusTag = `<span class="micro-tag" style="background:var(--ios-red-soft); color:var(--ios-red); font-weight:600;">Лишний</span>`;
              }
            }

            const cleanOpt = stripLeadingNumber(opt);

            return `
              <button type="button" class="option-row ${cls}" data-q-multi="${escapeHtml(q.id)}" data-opt-idx="${oIdx}">
                <span style="width:19px;height:19px;border-radius:5.5px;border:1.8px solid ${boxBorder};background:${boxBg};color:#fff;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;margin-top:1px;">
                  ${
                    isSel
                      ? `<span style="width:11px;height:11px;display:inline-flex;">${ICONS.check}</span>`
                      : ''
                  }
                </span>
                <span class="tabular" style="font-weight:700; color:var(--text-secondary); min-width:18px;">${oIdx + 1}.</span>
                <span style="flex:1;">${renderRichTextWithMath(cleanOpt)}</span>
                ${statusTag}
              </button>
            `;
          })
          .join('')}
      `;
    } else if (q.type === 'text' || q.type === 'sequence') {
      const seqList =
        q.type === 'sequence'
          ? `<div style="background:var(--bg-subtle); border-radius:12px; padding:10px 14px; margin:10px 0; font-size:14px; display:flex; flex-direction:column; gap:6px;">
              ${(q.items || [])
                .map(
                  (it, iIdx) =>
                    `<div><b class="tabular">${iIdx + 1})</b> ${renderRichTextWithMath(stripLeadingNumber(it))}</div>`
                )
                .join('')}
            </div>`
          : '';
      bodyHtml = `
        ${seqList}
        <div style="margin-top:10px;">
          <input class="ege-input" data-q-text="${escapeHtml(q.id)}" value="${escapeHtml(answers[q.id] || '')}"
            ${isChecked ? 'disabled' : ''}
            placeholder="${escapeHtml(q.placeholder || (q.type === 'sequence' ? 'Цифры без пробелов, напр. 231' : 'Введите краткий ответ...'))}" />
        </div>
      `;
    } else if (q.type === 'matching') {
      const curArr = answers[q.id] || [];
      bodyHtml = `
        <div style="background:var(--bg-subtle); border-radius:12px; padding:10px 14px; margin:10px 0; font-size:13.5px; display:flex; flex-direction:column; gap:5px;">
          <div style="font-weight:600; color:var(--text-secondary); font-size:12px; text-transform:uppercase;">Варианты для подстановки:</div>
          ${(q.rightOptions || [])
            .map(
              (ro, rIdx) =>
                `<div><b class="tabular">${rIdx + 1})</b> ${renderRichTextWithMath(stripLeadingNumber(ro))}</div>`
            )
            .join('')}
        </div>
        <div style="display:flex; flex-direction:column; gap:8px; margin-top:10px;">
          ${(q.leftItems || [])
            .map((li, lIdx) => {
              const letter = RUS_LETTERS[lIdx] || String(lIdx + 1);
              return `
                <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; padding:8px 12px; border-radius:11px; border:1px solid var(--border-hairline);">
                  <span style="font-size:14px; flex:1;"><b>${letter})</b> ${renderRichTextWithMath(stripLeadingLetter(li))}</span>
                  <select class="ege-input" style="width:92px; padding:7px 10px;" data-q-match="${escapeHtml(q.id)}" data-left-idx="${lIdx}" ${isChecked ? 'disabled' : ''}>
                    <option value="">—</option>
                    ${(q.rightOptions || [])
                      .map((_, rIdx) => {
                        const num = String(rIdx + 1);
                        return `<option value="${num}" ${curArr[lIdx] === num ? 'selected' : ''}>№ ${num}</option>`;
                      })
                      .join('')}
                  </select>
                </div>
              `;
            })
            .join('')}
        </div>
      `;
    } else if (q.type === 'self_check') {
      const maxP = q.points ?? 2;
      const revealed = Boolean(revealedSelfCheck[q.id]) || isChecked;
      const curScore = answers[q.id]?.score;

      bodyHtml = `
        <div style="margin-top:10px;">
          <textarea class="ege-input" rows="3" data-q-selfdraft="${escapeHtml(q.id)}"
            placeholder="Набросайте тезисы ответа здесь или на бумаге перед открытием критериев...">${escapeHtml(answers[q.id]?.draft || '')}</textarea>
        </div>
        ${
          !revealed
            ? `<button type="button" class="btn btn-soft-blue btn-sm" style="margin-top:10px;" data-reveal-rubric="${escapeHtml(q.id)}">Показать эталон и критерии ФИПИ</button>`
            : `
          <div class="explanation-box" style="background:#FFFDF5; border-left-color:var(--ios-amber);">
            <div style="font-weight:700; font-size:12.5px; text-transform:uppercase; color:#B45309; margin-bottom:6px;">Ключ и критерии самопроверки:</div>
            <div style="display:flex; flex-direction:column; gap:5px;">
              ${(q.rubric || []).map((r) => `<div>• ${renderRichTextWithMath(r)}</div>`).join('')}
            </div>
            <div style="margin-top:12px; font-weight:600; font-size:13px;">Оцените свой ответ по критериям:</div>
            <div style="display:flex; gap:6px; flex-wrap:wrap; margin-top:6px;">
              ${Array.from({ length: maxP + 1 }, (_, s) => s)
                .map(
                  (s) => `
                <button type="button" class="btn btn-sm ${curScore === s ? 'btn-primary' : 'btn-soft'}"
                  data-self-score="${escapeHtml(q.id)}" data-score-val="${s}">
                  ${s} из ${maxP} б.
                </button>
              `
                )
                .join('')}
            </div>
          </div>
        `
        }
      `;
    }

    const cleanPrompt = stripLeadingNumber(q.prompt);

    return `
      <div class="question-card" data-qcard-id="${escapeHtml(q.id)}">
        <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:10px; gap:8px; flex-wrap:wrap;">
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <span class="pill-badge tabular" style="background:var(--text-primary); color:#fff; padding:3px 10px; font-size:12px;">
              Вопрос № ${qNum}
            </span>
            <span class="tabular" style="font-size:12.5px; font-weight:600; color:var(--text-secondary);">
              из ${questions.length}
            </span>
            ${
              q._originTopicTitle
                ? `<span class="micro-tag">${escapeHtml(q._originSubjectName ? `${q._originSubjectName} · ` : '')}${escapeHtml(q._originTopicTitle)}</span>`
                : ''
            }
          </div>
          <div style="display:flex; align-items:center; gap:6px;">
            ${
              testObj.source === 'custom' && !qImgSrc
                ? `<label class="micro-tag" style="cursor:pointer;" title="Прикрепить карту или чертёж к вопросу">
                    + Схема
                    <input type="file" accept="image/*" data-attach-qimg="${escapeHtml(q.id)}" style="display:none;" />
                  </label>`
                : ''
            }
            <span class="micro-tag tabular">${ptsLabel}</span>
          </div>
        </div>

        ${
          qImgSrc
            ? `<div style="margin-bottom:12px;"><img ${q.mediaId ? `data-media="${escapeHtml(q.mediaId)}"` : `src="${escapeHtml(qImgSrc)}"`} alt="Иллюстрация к заданию" class="note-image" style="max-height:300px;" /></div>`
            : ''
        }

        <div style="font-size:16px; font-weight:600; line-height:1.5;">
          <span class="tabular" style="color:var(--ios-blue); margin-right:4px;">${qNum}.</span>${renderRichTextWithMath(cleanPrompt)}
        </div>

        ${
          q.hint && mode === 'practice' && !isChecked
            ? `<div style="font-size:12.5px; color:var(--text-secondary); margin-top:6px;">Подсказка: ${renderRichTextWithMath(q.hint)}</div>`
            : ''
        }

        ${bodyHtml}

        ${
          mode === 'practice' && !isChecked && q.type !== 'self_check'
            ? `<div style="margin-top:12px;">
                <button type="button" class="btn btn-soft-blue btn-sm" data-check-now="${escapeHtml(q.id)}">Проверить ответ</button>
              </div>`
            : ''
        }

        ${
          isChecked && evalRes
            ? `
          <div class="explanation-box" style="border-left-color:${evalRes.isCorrect ? 'var(--ios-green)' : evalRes.isPartial ? 'var(--ios-amber)' : 'var(--ios-red)'}; background:${evalRes.isCorrect ? '#F3FCF6' : evalRes.isPartial ? '#FFFDF5' : '#FFF5F5'};">
            <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:4px; flex-wrap:wrap;">
              <span style="font-weight:700; color:${evalRes.isCorrect ? '#15803D' : evalRes.isPartial ? '#B45309' : '#D70015'};">
                ${
                  evalRes.isCorrect
                    ? `Верно (+${evalRes.earned} из ${evalRes.maxPoints} б.)`
                    : evalRes.isPartial
                      ? `Частично верно (+${evalRes.earned} из ${evalRes.maxPoints} б.)`
                      : `Ошибка (0 из ${evalRes.maxPoints} б.)`
                }
              </span>
              <button type="button" class="micro-tag" style="background:#fff; cursor:pointer;" data-retry-question="${escapeHtml(q.id)}">
                Решить заново ↺
              </button>
            </div>
            ${q.explanation ? `<div>${renderRichTextWithMath(q.explanation)}</div>` : ''}
          </div>
        `
            : ''
        }
      </div>
    `;
  }

  let summary = null;

  function saveAttemptAndMistakes() {
    let earned = 0;
    let maxPoints = 0;
    const wrongQuestions = [];
    const perQuestion = [];
    const topicPerformance = new Map();

    for (const q of questions) {
      const res = evaluateQuestion(q, answers[q.id]);
      earned += res.earned;
      maxPoints += res.maxPoints;
      perQuestion.push({ q, res });

      if (testObj.isReviewBlitz && q._originSubjectId && q._originTopicId) {
        const tKey = `${q._originSubjectId}::${q._originTopicId}`;
        const prev = topicPerformance.get(tKey) || {
          allOk: true,
          subjId: q._originSubjectId,
          topId: q._originTopicId
        };
        if (!res.isCorrect) prev.allOk = false;
        topicPerformance.set(tKey, prev);
      }

      if (testObj.isMistakeDrill && q._mistakeKey) {
        store.resolveMistakeQuestion(q._mistakeKey, res.isCorrect);
      } else if (!res.isCorrect) {
        wrongQuestions.push(q);
      }
    }

    let refreshedTopicsCount = 0;
    if (testObj.isReviewBlitz) {
      for (const info of topicPerformance.values()) {
        if (info.allOk) {
          store.markTopicReviewed(info.subjId, info.topId, true);
          refreshedTopicsCount++;
        }
      }
      store.save(true, true);
    }

    if (!testObj.isMistakeDrill && !testObj.isReviewBlitz) {
      store.recordTestAttempt({
        testId: testObj.id,
        subjectId: subject.id,
        topicId: topic.id,
        earned,
        maxPoints,
        wrongQuestions
      });
    } else if (testObj.isReviewBlitz && wrongQuestions.length > 0) {
      store.recordTestAttempt({
        testId: testObj.id,
        subjectId: subject.id,
        topicId: topic?.id || subject.activeTopicId,
        earned,
        maxPoints,
        wrongQuestions
      });
    }

    const elapsedSec = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
    summary = {
      earned,
      maxPoints,
      pct: maxPoints ? Math.round((earned / maxPoints) * 100) : 0,
      perQuestion,
      elapsedSec,
      wrongCount: wrongQuestions.length,
      refreshedTopicsCount
    };
  }

  function renderResultsScreen() {
    const mins = Math.floor(summary.elapsedSec / 60);
    const secs = summary.elapsedSec % 60;

    mount.innerHTML = `
      <div class="card" style="text-align:center; padding:26px 20px; margin-bottom:16px;">
        <span class="pill-badge tabular" style="background:${summary.pct >= 80 ? 'var(--ios-green-soft)' : 'var(--ios-amber-soft)'}; color:${summary.pct >= 80 ? 'var(--ios-green)' : 'var(--ios-amber)'}; font-size:13px;">
          Результат · ${mins}м ${secs}с
        </span>
        <div class="tabular" style="font-size:44px; font-weight:750; letter-spacing:-0.03em; margin:10px 0 4px;">
          ${summary.pct}%
        </div>
        <div style="font-size:15px; color:var(--text-secondary);">
          Набрано <b>${summary.earned}</b> из <b>${summary.maxPoints}</b> первичных баллов
        </div>
        ${
          summary.refreshedTopicsCount > 0
            ? `<div style="font-size:13px; color:var(--ios-blue); margin-top:6px;">
                Интервал повторения увеличен для ${summary.refreshedTopicsCount} закрытых тем
              </div>`
            : ''
        }
        ${
          summary.wrongCount > 0
            ? `<div style="font-size:13px; color:var(--ios-red); margin-top:6px;">
                ${summary.wrongCount} вопр. добавлены в «Банк ошибок»
              </div>`
            : `<div style="font-size:13px; color:var(--ios-green); margin-top:6px;">Идеально! Ошибок нет.</div>`
        }

        <div style="display:flex; gap:10px; justify-content:center; margin-top:18px; flex-wrap:wrap;">
          <button class="btn btn-soft" id="btn-back-tests">К тестам</button>
          ${
            topic && !topic.completed && !testObj.isReviewBlitz && summary.pct >= 80
              ? `<button class="btn btn-primary" id="btn-mark-topic-done">Закрыть тему в плане ✓</button>`
              : ''
          }
        </div>
      </div>

      <h3 style="font-size:17px; margin:18px 0 10px;">Подробный разбор ответов</h3>
      ${summary.perQuestion
        .map(
          ({ q, res }, idx) => `
        <div class="question-card" style="padding:16px 18px;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
            <span style="font-weight:700; font-size:14px;">Вопрос № ${idx + 1}</span>
            <span class="pill-badge tabular" style="background:${res.isCorrect ? 'var(--ios-green-soft)' : res.isPartial ? 'var(--ios-amber-soft)' : 'var(--ios-red-soft)'}; color:${res.isCorrect ? 'var(--ios-green)' : res.isPartial ? 'var(--ios-amber)' : 'var(--ios-red)'};">
              ${res.earned} / ${res.maxPoints} б.
            </span>
          </div>
          <div style="font-size:15px; margin-bottom:8px;"><b>${idx + 1}.</b> ${renderRichTextWithMath(stripLeadingNumber(q.prompt))}</div>
          ${
            q.explanation
              ? `<div style="font-size:13.5px; color:var(--text-secondary); background:var(--bg-subtle); padding:10px 12px; border-radius:10px;">
                  <b>Разбор:</b> ${renderRichTextWithMath(q.explanation)}
                </div>`
              : ''
          }
        </div>
      `
        )
        .join('')}
    `;

    mount.querySelector('#btn-back-tests').onclick = () =>
      renderTopicTestsView(mount, subject, topic);

    mount.querySelector('#btn-mark-topic-done')?.addEventListener('click', () => {
      store.toggleTopicCompleted(subject.id, topic.id);
      showToast('Тема закрыта и поставлена на интервальное повторение!');
    });
  }

  drawFull();
}

function buildAiTestPrompt(subject, topic) {
  const tid = topic?.id || 'topic-01';
  const tTitle = topic?.title || 'Тема';
  return `Создай кодовый тест по предмету «${subject.name}» для темы «${tTitle}».
Верни ТОЛЬКО валидный JSON-объект (без комментариев и лишнего текста) строго следующей структуры (у каждого вопроса должен быть уникальный id: "q1", "q2", "q3"...; индексы correctIndex и correctIndices считаются с НУЛЯ):

{
  "id": "${tid}-${Math.floor(100 + Math.random() * 900)}",
  "subjectId": "${subject.id}",
  "topicId": "${tid}",
  "title": "Название теста",
  "description": "Краткое описание",
  "estimatedMinutes": 10,
  "tags": ["ЕГЭ", "Практика"],
  "questions": [
    {
      "id": "q1",
      "type": "single | multiple | text | matching | sequence | self_check",
      "points": 1,
      "prompt": "Текст задания (формулы пиши в LaTeX внутри $...$)",
      "options": ["Вариант 1", "Вариант 2"],
      "correctIndex": 0,
      "correctIndices": [0, 2],
      "acceptedAnswers": ["ответ"],
      "leftItems": ["А) ..."],
      "rightOptions": ["1) ..."],
      "correctOrder": ["1"],
      "items": ["1) ..."],
      "correctSequence": ["2", "1", "3"],
      "rubric": ["Критерий 1..."],
      "hint": "Краткая подсказка",
      "explanation": "Подробный разбор правильного ответа"
    }
  ]
}

Оставь у каждого вопроса только поля, нужные для его типа (single, multiple, text, matching, sequence или self_check).
Вот исходный материал / задания теста:
[ВСТАВЬ СЮДА ТЕКСТ ЗАДАНИЙ ИЛИ ОСТАВЬ ПУСТЫМ]`;
}

function openPromptPreviewModal(promptText) {
  openModal((sheet, close) => {
    sheet.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
        <h3 style="margin:0; font-size:18px;">Промпт для ИИ</h3>
        <button class="btn btn-soft btn-sm" id="pr-close">Закрыть</button>
      </div>
      <textarea class="ege-input" rows="10" readonly style="font-family:var(--font-mono); font-size:12.5px;">${escapeHtml(promptText)}</textarea>
    `;
    sheet.querySelector('#pr-close').onclick = close;
  });
}

function openPasteCodeTestModal(mount, subject, topic) {
  openModal((sheet, close) => {
    sheet.innerHTML = `
      <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:12px;">
        <h3 style="margin:0; font-size:19px;">Вставить код теста</h3>
        <button class="btn btn-soft btn-sm" id="paste-cancel">Отмена</button>
      </div>
      <p style="margin:0 0 12px; font-size:13.5px; color:var(--text-secondary);">
        Вставьте JSON или <code>export default { ... }</code> объект от ИИ. Тест привяжется к теме «${escapeHtml(topic?.title || '')}».
      </p>
      <textarea class="ege-input" id="paste-code-area" rows="10"
        style="font-family:var(--font-mono); font-size:13px;"
        placeholder='{\n  "title": "Тематический тест",\n  "questions": [ ... ]\n}'></textarea>

      <button class="btn btn-primary" id="paste-save-btn" style="width:100%; margin-top:14px;">Добавить тест в тему</button>
    `;

    sheet.querySelector('#paste-cancel').onclick = close;
    sheet.querySelector('#paste-save-btn').onclick = () => {
      const raw = sheet.querySelector('#paste-code-area').value.trim();
      if (!raw) {
        showToast('Вставьте код теста');
        return;
      }
      try {
        const parsed = parseTestCodeInput(raw);
        if (!parsed || !Array.isArray(parsed.questions) || parsed.questions.length === 0) {
          throw new Error('В объекте теста должен быть непустой массив questions');
        }
        parsed.subjectId = subject.id;
        parsed.topicId = topic.id;
        parsed.id = parsed.id || uid('ctest');
        parsed.title = parsed.title || `Тест · ${topic.title}`;
        parsed.questions = normalizeQuestionList(parsed.questions);

        store.addCustomTestFromCode(parsed);
        close();
        renderTopicTestsView(mount, subject, topic);
        showToast(`Тест «${parsed.title}» добавлен!`);
      } catch (err) {
        showToast(`Ошибка чтения кода: ${err.message}`);
      }
    };
  });
}

function parseTestCodeInput(raw) {
  const { data } = parseAiJsonLenient(raw);
  return data;
}
