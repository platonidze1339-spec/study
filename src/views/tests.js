import { examContext, examLabel, fullOgeMatch, ogeGrade, ogeScale } from '../utils/oge.js';
import { blockText } from '../utils/noteBlocks.js';
import { draftId, dropDrafts, saveTestDraft } from '../utils/practice.js';
import { addStudyButton, validateStudyResult } from '../utils/generate.js';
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
import { parseAiJsonLenient, salvageObjectsFromBrokenArray } from '../utils/aiJsonParser.js';
import { convertPrimaryToSecondary, getMaxPrimaryForSubject } from '../utils/egeScale.js';

const RUS_LETTERS = ['А', 'Б', 'В', 'Г', 'Д', 'Е', 'Ж', 'З'];

// Draw from the whole subject, including topics still in progress. Resolve
// passages and original question IDs before taking questions out of a test.
export function warmupTest(subject, tests, limit = 5) {
  const pool = tests.flatMap(test => (test.questions || []).map((_, index) => ({test, index})));
  const prepared = new Map();
  const questions = [];
  while (pool.length && questions.length < limit) {
    const pick = Math.floor(Math.random() * pool.length);
    const {test, index} = pool[pick];
    pool[pick] = pool.at(-1);
    pool.pop();
    if (!prepared.has(test)) prepared.set(test, normalizeQuestionList(test.questions, test));
    const q = prepared.get(test)[index];
    questions.push({...q, id:'warmup_'+questions.length, _originQuestionId:q.id,
      _originSubjectId:subject.id, _originTopicId:test.topicId, _originTestId:test.id,
      _originTopicTitle:subject.topics.find(t=>t.id===test.topicId)?.title,
      _originSubjectName:subject.shortName || subject.name});
  }
  return questions.length ? {id:uid('blitz_warmup'), subjectId:subject.id, isReviewBlitz:true,
    title:'Разминка · '+subject.name, questions} : null;
}

export function moduleFinalId(subject, name) {
  return 'final_' + JSON.stringify([subject.id, name, subject.topics.filter(t=>t.module===name).map(t=>t.id).sort()]);
}

export function buildModulePrompt(subject,name) {
  const topics=subject.topics.filter(t=>t.module===name).map(({id,title})=>({topicId:id,title}));
  return `Составь итоговую контрольную по предмету «${subject.name}», модуль «${name || 'Основной план'}», для подготовки к ${examContext(subject)}
Темы и подтемы модуля — ${JSON.stringify(topics)}.
Охвати каждую тему хотя бы одним вопросом. Распредели задания равномерно, проверяй и знание, и применение материала. У каждого вопроса укажи точный topicId из списка. Не придумывай идентификаторы.
Верни только JSON вида {"subjectId":${JSON.stringify(subject.id)},"title":"Название варианта","questions":[{"topicId":${JSON.stringify(topics[0].topicId)},"type":"single","prompt":"Вопрос","points":1,"options":["А","Б","В","Г"],"correctIndex":0,"explanation":"Разбор ответа"}]}.
Чередуй типы вопросов. В каждом задании укажи topicId, type, prompt, points, explanation и поля только для выбранного типа.
single — options и correctIndex (индекс с нуля).
multiple — options и correctIndices (массив индексов с нуля).
text — acceptedAnswers (массив строк с допустимыми краткими ответами).
matching — leftItems, rightOptions и correctOrder (номер варианта для каждого элемента слева, начиная с 1).
sequence — items в перемешанном порядке и correctSequence (массив номеров с 1 в верном порядке, до 9 элементов).
self_check — rubric (массив строк с критериями и эталонным ответом).
Приводи необходимый отрывок текста в passage самого вопроса. Формулы пиши в LaTeX внутри $...$. Проверь ответы и баллы.`;
}

export function checkModuleSet(subject,name,data,count) {
  const topics=subject.topics.filter(t=>t.module===name);
  if(!topics.length || topics.some(t=>!t.completed))throw Error('Сначала завершите все темы модуля.');
  if(data?.subjectId!=null && data.subjectId!==subject.id)throw Error('Ответ относится к другому предмету.');
  const list=data?.questions;
  const max=Math.max(30,topics.length);
  if(!Array.isArray(list) || !list.length || list.length>max)
    throw Error('В questions должно быть от '+topics.length+' до '+max+' заданий.');
  const topicIds=new Set(topics.map(t=>t.id));
  const covered=new Set();
  // Keep the source of each question under app control, even on JSON import.
  const fields={
    single:['options','correctIndex'],multiple:['options','correctIndices'],text:['acceptedAnswers'],
    matching:['leftItems','rightOptions','correctOrder'],sequence:['items','correctSequence'],self_check:['rubric']
  };
  const questions=list.map((q,i)=>{
    if(!topicIds.has(q?.topicId))throw Error('Вопрос '+(i+1)+' · укажите topicId из этого модуля.');
    covered.add(q.topicId);
    if(typeof q.type!=='string' || !Object.hasOwn(fields,q.type))throw Error('Вопрос '+(i+1)+' · неизвестный тип задания.');
    const item={topicId:q.topicId,type:q.type,prompt:q.prompt,points:q.points};
    for(const field of fields[q.type])item[field]=q[field];
    for(const field of ['passage','hint','explanation'])if(typeof q[field]==='string')item[field]=q[field];
    return item;
  });
  const missing=topics.filter(t=>!covered.has(t.id));
  if(missing.length)throw Error('Нет заданий по темам — '+missing.map(t=>t.title).join(', ')+'.');
  const checked=validateStudyResult({title:data.title,questions},count ?? questions.length);
  for(const q of checked.questions) {
    if(q.options && (q.options.length<2 || new Set(q.options.map(s=>s.trim())).size!==q.options.length))
      throw Error('Укажите как минимум два разных варианта ответа без повторов.');
    if(q.correctIndices && new Set(q.correctIndices).size!==q.correctIndices.length)
      throw Error('В correctIndices повторяются номера верных ответов.');
    if(q.type==='sequence' && (q.items.length<2 || q.items.length>9))throw Error('Для последовательности нужно 2–9 элементов.');
    if(q.type==='matching')q.correctOrder=q.correctOrder.map(Number);
    if(q.type==='sequence')q.correctSequence=q.correctSequence.map(Number);
  }
  return {title:checked.title,questions:checked.questions};
}

export function moduleFinalFromSet(subject,name,set) {
  const titles=new Map(subject.topics.map(t=>[t.id,t.title]));
  return {
    id:moduleFinalId(subject,name),subjectId:subject.id,isModuleFinal:true,variantId:set.id,
    title:'Итоговая контрольная · '+(name || 'Основной план')+' · '+set.title,
    questions:normalizeQuestionList(set.questions).map(q=>({...q,_originSubjectId:subject.id,
      _originTopicId:q.topicId,_originTopicTitle:titles.get(q.topicId),_originTestId:set.id,_originQuestionId:q.id}))
  };
}

// Draw in rounds so that every topic gets a question before any gets a second.
export function buildModuleFinal(subject, name, source=store) {
  const topics = subject.topics.filter(t=>t.module===name);
  if (!topics.length || topics.some(t=>!t.completed)) return null;
  const id = moduleFinalId(subject,name);
  const pools = topics.map(topic=>{
    const pool = source.getTestsForTopic(subject.id,topic.id).flatMap(test=>
      normalizeQuestionList(test.questions,test).map(q=>({...q,_originTestId:test.id})));
    if (!pool.length) {
      for (const card of source.getFlashcards(topic.id)) {
        pool.push({id:card.id, type:'self_check', prompt:card.front, rubric:[card.back],
          points:1, _originTestId:'cards_'+topic.id});
      }
    }
    if (!pool.length) pool.push({id:topic.id,type:'self_check',points:2,
      prompt:'Объясните тему «'+topic.title+'» своими словами. Приведите пример и объясните его связь с темой.',
      rubric:['1 балл за верное объяснение ключевого понятия или события.',
        '1 балл за точный пример с объяснением. Сверьтесь с конспектом или учебником.'],
      _originTestId:'recall_'+topic.id});
    return pool.map(q=>({...q,_originSubjectId:subject.id,_originTopicId:topic.id,
      _originTopicTitle:topic.title,_originQuestionId:q.id}));
  });
  const questions = [];
  const limit = Math.max(20,topics.length);
  while (pools.length && questions.length < limit) {
    for (let i=pools.length-1;i>=0 && questions.length<limit;i--) {
      const pool = pools[i];
      const [q] = pool.splice(Math.floor(Math.random()*pool.length),1);
      questions.push({...q,id:'final_'+questions.length});
      if (!pool.length) pools.splice(i,1);
    }
  }
  return {id,subjectId:subject.id,isModuleFinal:true,
    title:'Итоговая контрольная · '+(name || 'Основной план'),questions};
}

export function normalizeQuestionList(rawQuestions = [], testMeta = {}) {
  const seenIds = new Set();
  const topPassage = String(testMeta?.passage ?? testMeta?.sourceText ?? '').trim();
  const passagesMap = Array.isArray(testMeta?.passages) ? testMeta.passages : [];
  let lastPassageText = '';

  return rawQuestions.map((rawQ, idx) => {
    const q = structuredClone(rawQ || {});

    // 1. Гарантируем строго уникальный строковый ID у каждого вопроса (исключает склейку ответов между вопросами!)
    let qid = String(q.id ?? '').trim();
    if (!qid || seenIds.has(qid)) {
      qid = `q_${idx + 1}`;
      while (seenIds.has(qid)) qid += '_';
    }
    seenIds.add(qid);
    q.id = qid;
    q._displayNumber = idx + 1;
    const points = Number(q.points);
    q.points = Number.isSafeInteger(points) && points > 0 && points <= 100 ? points : 1;

    if (!q.egeNumber && q.ogeNumber!=null) q.egeNumber=String(q.ogeNumber).trim();
    if (!q.egeNumber && (q.taskNumber != null || q.number != null)) {
      q.egeNumber = String(q.taskNumber ?? q.number).trim();
    } else if (!q.egeNumber && testMeta?.targetEgeNumber) {
      q.egeNumber = String(testMeta.targetEgeNumber).trim();
    }

    // Привязка исходного текста / документа ФИПИ (passage)
    let pText = String(q.passage ?? q.sourceText ?? q.contextText ?? '').trim();
    if (!pText && q.passageId && passagesMap.length > 0) {
      const foundP = passagesMap.find((p) => String(p.id) === String(q.passageId));
      if (foundP?.text) pText = String(foundP.text).trim();
    }
    if (!pText && passagesMap.length > 0 && q.egeNumber) {
      const numVal = Number(q.egeNumber);
      const byNum = passagesMap.find(
        (p) => Array.isArray(p.forQuestions) && p.forQuestions.map(Number).includes(numVal)
      );
      if (byNum?.text) pText = String(byNum.text).trim();
    }
    if (!pText && topPassage && idx === 0) {
      pText = topPassage;
    }
    if (pText) {
      q.passage = pText;
      q._collapsePassage = pText === lastPassageText;
      lastPassageText = pText;
    }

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

    // 3. Нормализуем индексы и массивы ответов (защита от строковых/числовых форматов ИИ)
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
      let cIdx = Number(q.correctIndex ?? q.correctOption ?? q.correct);
      if (optCount > 0 && cIdx === optCount) cIdx = optCount - 1;
      q.correctIndex = cIdx;
    } else if (q.type === 'text') {
      if (Array.isArray(q.acceptedAnswers)) {
        q.acceptedAnswers = q.acceptedAnswers.map((a) => String(a));
      } else if (q.acceptedAnswers != null) {
        q.acceptedAnswers = [String(q.acceptedAnswers)];
      } else if (q.answer != null || q.correctAnswer != null) {
        q.acceptedAnswers = [String(q.answer ?? q.correctAnswer)];
      } else {
        q.acceptedAnswers = [];
      }
    } else if (q.type === 'matching') {
      let ord = q.correctOrder ?? q.answer ?? [];
      if (typeof ord === 'string' || typeof ord === 'number') {
        ord = String(ord).trim().split(/[\s,;]+/).filter(Boolean);
        if (ord.length === 1 && ord[0].length > 1) ord = ord[0].split('');
      }
      let arr = (Array.isArray(ord) ? ord : []).map((v) => String(v).trim());
      if (arr.includes('0')) {
        arr = arr.map((v) => String(Number(v) + 1));
      }
      q.correctOrder = arr;
      q.leftItems = Array.isArray(q.leftItems) ? q.leftItems : [];
      q.rightOptions = Array.isArray(q.rightOptions) ? q.rightOptions : [];
    } else if (q.type === 'sequence') {
      let seq = q.correctSequence ?? q.answer ?? [];
      if (typeof seq === 'string' || typeof seq === 'number') {
        const clean = String(seq).trim();
        seq = /[\s,;]/.test(clean) ? clean.split(/[\s,;]+/).filter(Boolean) : clean.split('');
      }
      q.correctSequence = (Array.isArray(seq) ? seq : []).map((v) => String(v).trim());
      q.items = Array.isArray(q.items) ? q.items : [];
    } else if (q.type === 'self_check') {
      if (!Array.isArray(q.rubric)) {
        q.rubric = q.rubric ? [String(q.rubric)] : [];
      }
    }

    return q;
  });
}

function stripLeadingNumber(text = '') {
  return String(text ?? '').replace(/^\s*\d+\s*(?:\.(?!\d)|\))\s*/, '');
}

function stripLeadingLetter(text = '') {
  return String(text ?? '').replace(/^\s*[А-ЯЁA-Z]\s*[.)]\s*/i, '');
}

export function mistakeBankCard(subject, count) {
  if (!count) return '';
  return `
    <div class="card study-actions" data-mistake-bank style="margin-bottom:16px;justify-content:space-between;border-color:rgba(255,59,48,.22)">
      <div>
        <div style="font-weight:650;color:var(--ios-red)">Банк ошибок · ${escapeHtml(subject.shortName || subject.name)} · ${count} вопр.</div>
        <div class="study-muted">Для закрытия ошибки ответьте верно два раза подряд.</div>
      </div>
      <div class="study-actions">
        <button class="btn btn-sm" style="background:var(--ios-red);color:white" data-drill-mistakes>Отработать</button>
        <button class="btn btn-soft btn-sm" data-clear-mistakes>Очистить отработки</button>
      </div>
    </div>`;
}

export function bindClearMistakes(container, subject, onCleared) {
  container.querySelector('[data-clear-mistakes]')?.addEventListener('click', event => {
    event.stopPropagation();
    const scope = subject ? `по предмету «${subject.name}»` : 'по всем предметам';
    const count = store.state.mistakes.filter(m => !subject || m.subjectId === subject.id).length;
    if (!count || !confirm(`Очистить отработки ${scope}? Из банка ошибок исчезнут все вопросы в этом списке (${count}). Тесты и результаты сохранятся.`)) return;
    store.clearMistakes(subject ? subject.id : null, Boolean(onCleared));
    onCleared?.();
    showToast('Отработки очищены');
  });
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
        topicId: null,
        isMistakeDrill: true,
        title: `Работа над ошибками · ${subject.shortName || subject.name}`,
        description: 'Вопросы удаляются из банка ошибок после 2 верных ответов подряд.',
        questions: subjMistakes.map((m) => ({ ...m.question, _mistakeKey: m.key }))
      };
      renderActiveTestRunner(mount, subject, topic, mistakeTest, 'practice');
      return;
    }
  }

  if (!topic) {
    mount.innerHTML = '<div class="empty-state">Добавьте тему в план, чтобы создавать тесты.</div>';
    return;
  }
  const tests = store.getTestsForModule(subject.id, topic.id);
  const topicsById = new Map(subject.topics.map(t => [t.id, t]));
  const subjectMistakes = (store.state.mistakes || []).filter((m) => m.subjectId === subject.id);
  const canRunSubjectBlitz = Boolean(store.buildClosedTopicsBlitzTest(subject.id, 1));
  const canRunFinal = options.offerFinal && subject.topics.every(t=>t.module!==topic.module || t.completed);

  mount.innerHTML = `
    <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; margin-bottom:14px; flex-wrap:wrap;">
      <div>
        <div style="font-size:16px; font-weight:650;">Тесты модуля · ${escapeHtml(topic?.module || 'Основной план')}</div>
        <div style="font-size:13px; color:var(--text-secondary);">
          ${tests.length && tests[0].topicId !== topic.id ? 'В выбранной теме пока нет тестов. Ниже — тесты других тем модуля.' : 'Новые тесты добавляются в выбранную тему.'}
        </div>
      </div>

      <div style="display:flex; gap:7px; flex-wrap:wrap;">
        ${canRunFinal?'<button class="btn btn-soft-blue btn-sm" data-module-final>Итоговая контрольная</button>':''}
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

    ${mistakeBankCard(subject, subjectMistakes.length)}

    ${
      tests.length === 0
        ? `
      <div class="empty-state">
        <div class="empty-icon" style="background:${subject.softBg}; color:${subject.color};">
          ${ICONS.code}
        </div>
        <div style="font-size:17px; font-weight:650;">В этом модуле пока нет тестов</div>
        <p style="margin:0; font-size:14px; color:var(--text-secondary); max-width:450px;">
          Нажмите «Создать тест», чтобы добавить вопросы вручную, с помощью ИИ или из готового ответа.
        </p>

      </div>
    `
        : `
      <div style="display:flex; flex-direction:column; gap:12px;">
        ${tests
          .map((t, i) => {
            const origin = topicsById.get(t.topicId);
            const heading = i && tests[i - 1].topicId === t.topicId ? '' : `
              <h2 class="test-topic-heading">
                ${origin.id === topic.id ? '<span class="micro-tag current-tag">Текущая тема</span>' : ''}
                ${escapeHtml(origin.title)}
              </h2>`;
            const best = store.getBestAttempt(t.id);
            const maxPts = (t.questions || []).reduce((s, q) => s + (Number(q.points) || 1), 0);
            return `
              ${heading}
              <div class="card">
                <div style="display:flex; align-items:flex-start; justify-content:space-between; gap:12px;">
                  <div>
                    <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap; margin-bottom:6px;">
                      <span class="micro-tag" style="background:${t.source === 'code' ? 'var(--ios-indigo-soft)' : 'var(--ios-green-soft)'}; color:${t.source === 'code' ? 'var(--ios-indigo)' : 'var(--ios-green)'}; font-weight:600;">
                        ${t.source === 'code' ? 'Встроенный' : 'Мой тест'}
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
                        ? `<button class="icon-btn" style="width:32px;height:32px;color:var(--ios-red);" data-del-test="${escapeHtml(t.id)}" title="Удалить тест">${ICONS.trash}</button>`
                        : ''
                    }
                    <button class="btn btn-soft btn-sm" data-run-test="${escapeHtml(t.id)}" data-mode="exam">Экзамен</button>
                    <button class="btn btn-primary btn-sm" data-run-test="${escapeHtml(t.id)}" data-mode="practice">Тренировка →</button>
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

  addStudyButton(mount.querySelector('#btn-copy-ai-prompt'), 'Создать тест', () => ({
    context: topic.title,
    note: store.getTopicNote(topic.id)?.blocks.map(blockText).join('\n').trim(),
    errors: store.state.mistakes.filter(m=>m.subjectId===subject.id && m.topicId===topic.id)
      .map(m=>m.question.prompt).join('\n'),
    prompt: buildAiTestPrompt(subject,topic).split('Вот исходный материал')[0],
    save(data) {
      data.subjectId = subject.id;
      data.topicId = topic.id;
      delete data.fipiKind;
      data.questions = normalizeQuestionList(data.questions,data);
      store.addCustomTestFromCode(data);
      renderTopicTestsView(mount,subject,topic,options);
      showToast('Тест добавлен в тему');
    }
  }), {prompt:()=>buildAiTestPrompt(subject,topic),paste:mount.querySelector('#btn-paste-test-code'),manual:()=>openManualTest(subject,topic)});
  const openPasteHandler = () => openPasteCodeTestModal(mount, subject, topic, options);
  mount.querySelector('#btn-paste-test-code')?.addEventListener('click', openPasteHandler);

  bindClearMistakes(mount, subject);
  mount.querySelector('[data-drill-mistakes]')?.addEventListener('click', () => {
    renderTopicTestsView(mount, subject, topic, { runMistakes: true });
  });

  mount.querySelector('[data-module-final]')?.addEventListener('click',()=>options.offerFinal(topic.module));
  mount.querySelector('#btn-run-subj-blitz')?.addEventListener('click', () => {
    renderTopicTestsView(mount, subject, topic, { runBlitz: true });
  });

  mount.querySelectorAll('[data-del-test]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!confirm('Удалить тест и его незавершённые попытки?')) return;
      store.deleteCustomTest(btn.getAttribute('data-del-test'));
      renderTopicTestsView(mount, subject, topic,options);
      showToast('Тест удалён');
    });
  });

  mount.querySelectorAll('[data-run-test]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tid = btn.getAttribute('data-run-test');
      const mode = btn.getAttribute('data-mode');
      const testObj = tests.find((x) => x.id === tid);
      if (testObj) {
        renderActiveTestRunner(mount, subject, topicsById.get(testObj.topicId), testObj, mode, {
          offerFinal:options.offerFinal,
          onExit: () => renderTopicTestsView(mount, subject, topic,options),
          onDrillMistakes: () => renderTopicTestsView(mount, subject, topic, { runMistakes: true })
        });
      }
    });
  });
}

export function renderActiveTestRunner(mount, subject, topic, testObj, mode = 'practice', runnerOpts = {}) {
  const id = draftId(subject.id, testObj.id, mode);
  const draft = store.state.testDrafts?.find(d=>d.id===id);
  if (draft?.session) testObj = draft.session;
  const questions = normalizeQuestionList(testObj.questions || [], testObj);
  const oge = examLabel(subject)==='ОГЭ';
  const fullOge = oge && testObj.fipiKind==='full_mock' && fullOgeMatch(subject,questions);
  const russianOge = fullOge && ogeScale(subject).key==='russian';
  let literacy=0, accuracy=0;
  if (!questions.length) return showToast('В тесте нет заданий');
  const exitCallback =
    typeof runnerOpts.onExit === 'function'
      ? runnerOpts.onExit
      : () => renderTopicTestsView(mount, subject, topic);
  const exitLabel = runnerOpts.exitLabel || 'Выйти к списку';
  const drillCallback =
    typeof runnerOpts.onDrillMistakes === 'function'
      ? runnerOpts.onDrillMistakes
      : () => renderTopicTestsView(mount, subject, topic, { runMistakes: true });
  const answers = Object.assign(Object.create(null), structuredClone(draft?.answers));
  const checkedInPractice = Object.assign(Object.create(null), draft?.checked);
  const revealedSelfCheck = Object.assign(Object.create(null), draft?.revealed);
  const previous = store.state.testAttempts.find(a=>a.testId===testObj.id && a.subjectId===subject.id);
  const mixed = questions.some(q=>q._originSubjectId && q._originSubjectId!==subject.id);
  let page = Math.min(draft?.page || 0,questions.length-1);
  let single = draft?.single ?? (innerWidth <= 640 && questions.length > 1);
  let isFinished = false;
  let startedAt = Date.now() - (draft?.elapsed || 0);
  let resumed = Boolean(draft);

  const hasAnswer = (q) => {
    const ans = answers[q.id];
    if (ans === undefined || ans === null || ans === '') return false;
    if (q.type === 'multiple') return Array.isArray(ans) && ans.length > 0;
    if (q.type === 'matching') return q.leftItems.every((_, i) => Boolean(ans[i]));
    if (q.type === 'self_check') return ans.score !== undefined;
    if (typeof ans === 'string') return Boolean(ans.trim());
    return true;
  };

  function persist(qid) {
    if (isFinished) return;
    if (qid != null) page = Math.max(0,questions.findIndex(q=>q.id===qid));
    const answered = questions.filter(hasAnswer).length;
    saveTestDraft(store,testObj,subject.id,mode,{
      answers, checked:checkedInPractice, revealed:revealedSelfCheck, single, page, answered,
      total:questions.length, elapsed:Date.now()-startedAt
    });
    const label = mount.querySelector('[data-answered]');
    if (label) label.textContent = answered+' из '+questions.length;
  }

  function goTo(index) {
    page = Math.max(0,Math.min(index,questions.length-1));
    persist();
    if (single) {
      drawFull();
      mount.scrollIntoView({block:'start'});
    } else {
      mount.querySelectorAll('[data-qcard-id]')[page]?.scrollIntoView({block:'center'});
    }
  }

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
        return `<button type="button" class="q-nav-pill tabular ${cls}" ${single && idx===page ? 'aria-current="step"' : ''} data-jump-q="${escapeHtml(q.id)}">${idx + 1}</button>`;
      })
      .join('');

  // Точечное обновление ОДНОЙ карточки вопроса без перерисовки всей страницы и без скачка скролла!
  const refreshSingleQuestionCard = (qid) => {
    persist(qid);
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
        goTo(questions.findIndex(q=>q.id===qid));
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
        persist(qid);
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
        persist(qid);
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
        persist(qid);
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
            store.addCustomTestFromCode({ ...testObj, questions }, true);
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
      <div class="card runner-header">
        <div class="flow-row">
          <span class="study-muted">${testObj.isReviewBlitz?'Блиц':mode==='exam'?'Экзамен':'Тренировка'} · Ответы <b data-answered>${questions.filter(hasAnswer).length} из ${questions.length}</b></span>
          <details class="runner-menu"><summary aria-label="Действия с тестом">⋯</summary>
            <div class="card action-list">
              <button data-restart>Начать заново</button>
              ${testObj.isMistakeDrill && !mixed?'<button data-clear-mistakes>Очистить отработки</button>':''}
            </div>
          </details>
        </div>
        <h3>${escapeHtml(testObj.title)}</h3>
        <div class="study-actions">
          ${questions.length>1 ? `<button class="btn btn-soft-blue btn-sm" data-layout>${single?'Все вопросы':'По одному'}</button>`:''}
          <button class="btn btn-soft btn-sm" id="btn-exit-test">${escapeHtml(exitLabel)}</button>
        </div>
        ${resumed ? '<div class="study-muted">Продолжаем с сохранённого места</div>' : ''}
        ${testObj.isMistakeDrill ? '<p class="study-muted">Два верных ответа в разных попытках уберут вопрос из банка ошибок.</p>' : ''}
        ${questions.length>1?`<div class="q-nav-strip" id="test-q-nav" aria-label="Перейти к вопросу">${renderNavigatorPillsHtml()}</div>`:''}
      </div>

      <div id="questions-list-wrap">
        ${single ? renderQuestionBlock(questions[page],page) : questions.map((q, idx) => renderQuestionBlock(q, idx)).join('')}
      </div>

      ${single && questions.length>1 ? `<div class="flow-row step-actions">
        <button class="btn btn-soft" data-step-back ${page?'':'disabled'}>Назад</button>
        <span class="tabular">${page+1} / ${questions.length}</span>
        <button class="btn btn-primary" data-step-next ${page+1===questions.length?'disabled':''}>Дальше</button>
      </div>` : ''}
      <div style="margin-top:18px; display:flex; justify-content:flex-end;">
        <button class="btn ${single && page+1<questions.length?'btn-soft':'btn-blue'}" id="btn-finish-test" style="width:100%; padding:14px;">
          Завершить тест и подсчитать баллы
        </button>
      </div>
    `;

    mount.querySelector('[data-layout]')?.addEventListener('click',()=>{
      single=!single;
      persist();
      drawFull();
      if (!single) goTo(page);
    });
    mount.querySelector('[data-step-back]')?.addEventListener('click',()=>goTo(page-1));
    mount.querySelector('[data-step-next]')?.addEventListener('click',()=>goTo(page+1));
    const current = mount.querySelector('[aria-current=step]');
    if (current) current.parentElement.scrollLeft = current.offsetLeft - current.parentElement.offsetLeft - 70;
    mount.querySelector('[data-restart]').onclick = ()=>{
      mount.querySelector('.runner-menu').open=false;
      if (!confirm('Начать заново? Ответы в этой попытке будут удалены.')) return;
      for (const map of [answers,checkedInPractice,revealedSelfCheck]) {
        for (const key of Object.keys(map)) delete map[key];
      }
      dropDrafts(store.state,d=>d.id===id);
      store.save(true,true);
      resumed=false;
      startedAt=Date.now();
      page=0;
      drawFull();
    };
    mount.querySelector('#btn-exit-test')?.addEventListener('click', exitCallback);
    if (testObj.isMistakeDrill) bindClearMistakes(mount, subject, exitCallback);

    bindNavJumps(mount);
    bindEventsWithin(mount);

    mount.querySelector('#btn-finish-test').onclick = () => {
      if (isFinished) return;
      const missing = questions.find(q => !hasAnswer(q) &&
        (testObj.isMistakeDrill || (q.type === 'self_check' && answers[q.id]?.draft?.trim())));
      if (missing) {
        showToast(missing.type === 'self_check' ? 'Оцените решение по критериям' : 'Ответьте на все вопросы отработки');
        goTo(questions.indexOf(missing));
        return;
      }
      const skipped = questions.filter(q=>!hasAnswer(q));
      if (skipped.length && !confirm('Без ответа осталось ' + skipped.length + '. Завершить тест?')) {
        goTo(questions.indexOf(skipped[0]));
        return;
      }
      const finish=()=>{
        isFinished = true;
        dropDrafts(store.state, d=>d.id===id);
        saveAttemptAndMistakes();
        drawFull();
        mount.scrollIntoView({block:'start'});
      };
      if (!russianOge) return finish();
      openModal((sheet,close)=>{
        sheet.innerHTML=`<h3>Изложение и сочинение</h3>
          <p class="study-muted">Оцените обе работы вместе. Если суммарно написано меньше 140 слов, за оба критерия поставьте 0.</p>
          <form>
            <label class="form-group form-label">Грамотность · ГК1–ГК4 (0–12)
              <input required class="ege-input" name="literacy" type="number" inputmode="numeric" min="0" max="12">
              <small>Орфография, пунктуация, грамматика и речь — до 3 баллов за каждую.</small>
            </label>
            <label class="form-group form-label">Фактическая точность · ФК1
              <select class="ege-input" name="accuracy"><option value="0">0 · Есть ошибки или мало слов</option><option value="1">1 · Нет ошибок</option></select>
            </label>
            <div class="study-actions"><button type="button" class="btn btn-soft">Назад</button>
              <button type="submit" class="btn btn-primary">Подвести итог</button></div>
          </form>`;
        sheet.querySelector('button').onclick=close;
        sheet.querySelector('form').onsubmit=e=>{
          e.preventDefault();
          const fields=new FormData(e.target);
          literacy=Number(fields.get('literacy'));
          accuracy=Number(fields.get('accuracy'));
          close();
          finish();
        };
      });
    };
  };

  function renderQuestionBlock(q, idx) {
    const qNum = idx + 1;
    const isChecked = mode === 'practice' && Boolean(checkedInPractice[q.id]);
    const evalRes = isChecked ? evaluateQuestion(q, answers[q.id]) : null;
    const ptsLabel = `${q.points} б.`;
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
            ? `<button type="button" class="btn btn-soft-blue btn-sm" style="margin-top:10px;" data-reveal-rubric="${escapeHtml(q.id)}">Показать решение и критерии</button>`
            : `
          <div class="explanation-box" style="background:#FFFDF5; border-left-color:var(--ios-amber);">
            <div style="font-weight:700; font-size:12.5px; text-transform:uppercase; color:#B45309; margin-bottom:6px;">Ключ и критерии самопроверки:</div>
            ${q.explanation && !isChecked ? renderRichTextWithMath(q.explanation) : ''}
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
            ${q.egeNumber ? `<span class="micro-tag current-tag">${store.examLabel} № ${escapeHtml(q.egeNumber)}</span>` : ''}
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
          q.passage
            ? q._collapsePassage
              ? `<details class="fipi-passage-box" style="margin-bottom:12px;">
                  <summary style="cursor:pointer; font-weight:600; font-size:13px; color:var(--ios-blue);">Показать исходный текст / источник к заданию</summary>
                  <div class="fipi-passage-body" style="margin-top:8px;">${renderRichTextWithMath(q.passage)}</div>
                </details>`
              : `<div class="fipi-passage-box" style="margin-bottom:12px;">
                  <div style="font-size:11.5px; font-weight:700; text-transform:uppercase; letter-spacing:0.04em; color:var(--ios-blue); margin-bottom:6px;">Исходный текст / источник ФИПИ</div>
                  <div class="fipi-passage-body">${renderRichTextWithMath(q.passage)}</div>
                </div>`
            : ''
        }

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
    let earned = literacy + accuracy;
    let maxPoints = russianOge ? 13 : 0;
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
      }
      if (!res.isCorrect) wrongQuestions.push(q);
    }

    let refreshedTopicsCount = 0;
    if (testObj.isReviewBlitz) {
      for (const info of topicPerformance.values()) {
        if (info.allOk && store.markTopicReviewed(info.subjId, info.topId, true) != null) {
          refreshedTopicsCount++;
        }
      }
    }

    store.recordTestAttempt({
      testId: testObj.id,
      subjectId: subject.id,
      topicId: testObj.topicId ?? null,
      earned,
      maxPoints,
      wrongQuestions: testObj.isMistakeDrill ? [] : wrongQuestions
    });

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
    const left = store.state.mistakes.filter(m => mixed ? questions.some(q=>q._mistakeKey===m.key) : m.subjectId === subject.id).length;
    const correct = summary.perQuestion.filter(x => x.res.isCorrect).length;

    const isFipiVariant = oge ? fullOge : testObj.fipiKind === 'full_mock' || testObj.fipiKind === 'block_mock';
    const componentScore = russianOge ? literacy : fullOge && ogeScale(subject).key==='math'
      ? summary.perQuestion.reduce((sum,{q,res})=>sum+([15,16,17,18,19,23,24,25].includes(+q.egeNumber)?res.earned:0),0)
      : undefined;
    const subjMaxP = getMaxPrimaryForSubject(subject.id, subject.maxPrimary);
    const isFullScaleMatch = testObj.fipiKind === 'full_mock' || summary.maxPoints === subjMaxP;
    const projectedPrimary = isFullScaleMatch
      ? Math.min(subjMaxP, summary.earned)
      : summary.maxPoints > 0
        ? Math.round((summary.earned / summary.maxPoints) * subjMaxP)
        : 0;
    const secondaryScore = isFipiVariant
      ? oge ? ogeGrade(subject,projectedPrimary,componentScore) : convertPrimaryToSecondary(subject.id, projectedPrimary, subjMaxP)
      : null;

    mount.innerHTML = `
      <div class="card" id="test-result" style="text-align:center; padding:26px 20px; margin-bottom:16px;">
        <span class="pill-badge tabular" style="background:${summary.pct >= 80 ? 'var(--ios-green-soft)' : 'var(--ios-amber-soft)'}; color:${summary.pct >= 80 ? 'var(--ios-green)' : 'var(--ios-amber)'}; font-size:13px;">
          Результат · ${mins}м ${secs}с
        </span>
        <div class="tabular" style="font-size:44px; font-weight:750; letter-spacing:-0.03em; margin:10px 0 4px;">
          ${summary.earned} / ${summary.maxPoints} б.
        </div>
        <div style="font-size:15px; color:var(--text-secondary);">
          ${summary.pct}% · Полностью верно ${correct} из ${questions.length}
          ${previous ? `<div>К прошлой попытке · ${summary.pct>previous.pct?'+':''}${summary.pct-previous.pct} п. п.</div>` : ''}
        </div>
        ${
          secondaryScore !== null
            ? `<div style="margin:12px auto 4px; padding:10px 14px; border-radius:14px; background:${subject.softBg}; display:inline-flex; align-items:center; gap:10px; flex-wrap:wrap; justify-content:center;">
                <span style="font-size:13px; font-weight:600; color:${subject.color};">
                  ${oge ? 'Ориентировочная отметка ОГЭ (пороги 2026 г.)' : isFullScaleMatch ? 'Тестовый балл ЕГЭ (шкала ФИПИ):' : 'Прогноз на 100-балльную шкалу ФИПИ:'}
                </span>
                <span class="tabular" style="font-size:20px; font-weight:800; color:${subject.color};">${secondaryScore} / ${oge?5:100}</span>
              </div>`
            : ''
        }
        ${
          componentScore!=null ? `<p class="study-muted">${russianOge?`Грамотность · ${literacy}/12 · Фактическая точность · ${accuracy}/1`:`Геометрия · ${componentScore}/11`}<br>${ogeScale(subject).component.hint}</p>` : ''
        }
        ${
          summary.refreshedTopicsCount > 0
            ? `<div style="font-size:13px; color:var(--ios-blue); margin-top:6px;">
                Интервал повторения увеличен для ${summary.refreshedTopicsCount} закрытых тем
              </div>`
            : ''
        }
        ${
          testObj.isMistakeDrill
            ? `<p class="study-muted">Ошибок в попытке · ${summary.wrongCount}<br><span data-drill-status>Осталось на отработке · ${left}</span></p>`
            : summary.wrongCount > 0
            ? `<div data-drill-status style="font-size:13px; color:var(--ios-red); margin-top:6px;">
                На повторение в банк ошибок · ${summary.wrongCount}
              </div>`
            : `<div style="font-size:13px; color:var(--ios-green); margin-top:6px;">${summary.earned===summary.maxPoints?'Идеально! Ошибок нет.':'Все задания решены. Проверьте общие критерии.'}</div>`
        }

        <div style="display:flex; gap:10px; justify-content:center; margin-top:18px; flex-wrap:wrap;">
          <button class="btn btn-soft" id="btn-back-tests">${escapeHtml(runnerOpts.backResultsLabel || 'К тестам')}</button>
          ${summary.wrongCount && !testObj.isMistakeDrill ? '<button class="btn btn-primary" id="retry-wrong">Ошибки этой попытки</button>' : ''}
          ${left && !mixed ? `<button class="btn btn-soft-blue" id="repeat-drill">Все ошибки предмета</button>
            <button class="btn btn-soft btn-sm" data-clear-mistakes>Очистить отработки</button>` : ''}
          ${
            isFipiVariant
              ? `<button class="btn btn-primary" id="btn-log-mock-score">
                  Записать в график (${secondaryScore} / ${oge?5:100})
                </button>`
              : ''
          }
          ${
            topic && topic.id === testObj.topicId && !topic.completed && !testObj.isReviewBlitz && !testObj.isMistakeDrill && summary.pct >= 80
              ? `<button class="btn btn-primary" id="btn-mark-topic-done" style="white-space:normal">Завершить тему «${escapeHtml(topic.title)}» ✓</button>`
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
            <span style="font-weight:700; font-size:14px;">Вопрос № ${idx + 1}${q.egeNumber ? ' · '+store.examLabel+' № ' + escapeHtml(q.egeNumber) : ''}</span>
            <span class="pill-badge tabular" style="background:${res.isCorrect ? 'var(--ios-green-soft)' : res.isPartial ? 'var(--ios-amber-soft)' : 'var(--ios-red-soft)'}; color:${res.isCorrect ? 'var(--ios-green)' : res.isPartial ? 'var(--ios-amber)' : 'var(--ios-red)'};">
              ${res.earned} / ${res.maxPoints} б.
            </span>
          </div>
          <div style="font-size:15px; margin-bottom:8px;"><b>${idx + 1}.</b> ${renderRichTextWithMath(stripLeadingNumber(q.prompt))}</div>
          ${answerComparison(q, answers[q.id])}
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
      <div class="card study-heading tabular" id="points-total">
        <strong>Итого за тест</strong><strong>${summary.earned} из ${summary.maxPoints} б. · ${summary.pct}%</strong>
      </div>
    `;

    mount.querySelector('#btn-back-tests').onclick = exitCallback;
    mount.querySelector('#retry-wrong')?.addEventListener('click',()=>{
      const wrong = summary.perQuestion.filter(({res})=>!res.isCorrect).map(({q})=>({
        ...q, _mistakeKey:(q._originTestId || testObj.id)+'::'+(q._originQuestionId || q.id)
      }));
      renderActiveTestRunner(mount,subject,topic,{
        id:uid('retry'), subjectId:subject.id, isMistakeDrill:true,
        title:'Ошибки этой попытки', questions:wrong
      }, 'practice',runnerOpts);
    });
    mount.querySelector('#repeat-drill')?.addEventListener('click', drillCallback);
    bindClearMistakes(mount, subject, () => {
      mount.querySelector('#repeat-drill')?.remove();
      mount.querySelector('[data-clear-mistakes]')?.remove();
      const status = mount.querySelector('[data-drill-status]');
      if (status) status.textContent = 'Отработки очищены';
    });

    mount.querySelector('#btn-log-mock-score')?.addEventListener('click', (e) => {
      const btn = e.currentTarget;
      if (btn.disabled) return;
      const lostNums = summary.perQuestion
        .filter(({ res }) => !res.isCorrect)
        .map(({ q }, i) => (q.egeNumber ? `№${q.egeNumber}` : `в.${i + 1}`));
      const autoNotes = lostNums.length
        ? `Потеряны баллы: ${lostNums.join(', ')}${!isFullScaleMatch ? ` (блочный вариант ${summary.earned}/${summary.maxPoints})` : ''}`
        : `${summary.earned===summary.maxPoints?'Без единой ошибки':'Снижены баллы за общие критерии'} (${summary.earned}/${summary.maxPoints})`;
      const entry = store.addMockExam({
        subjectId: subject.id,
        date: new Date().toISOString().slice(0, 10),
        source: testObj.title || 'Пробник ФИПИ',
        primaryScore: projectedPrimary, componentScore,
        notes: autoNotes
      }, true);
      btn.disabled = true;
      btn.textContent = `В графике: ${entry.secondaryScore} ${oge?'из 5':'б.'} ✓`;
      showToast(`Записано в статистику пробников: ${entry.secondaryScore} из ${oge?5:100}`);
    });

    mount.querySelector('#btn-mark-topic-done')?.addEventListener('click', () => {
      store.toggleTopicCompleted(subject.id, topic.id);
      showToast('Тема закрыта и поставлена на интервальное повторение!');
      if(topic.completed)runnerOpts.offerFinal?.(topic.module);
    });
  }

  drawFull();
  if (resumed && !single && page) mount.querySelectorAll('[data-qcard-id]')[page]?.scrollIntoView({block:'center'});
  else mount.scrollIntoView({block:'start'});
}

function answerComparison(q, given) {
  let answer = given;
  let key;
  if (q.type === 'single' || q.type === 'multiple') {
    const choices = values => values.map(v => q.options[v]).join(' · ');
    answer = given == null ? '' : choices([given].flat());
    key = choices(q.type === 'single' ? [q.correctIndex] : q.correctIndices);
  } else if (q.type === 'self_check') {
    answer = given?.draft || (given?.score != null ? 'Самопроверка' : '');
    key = q.rubric?.join(' · ');
  } else if (q.type === 'sequence') {
    key = q.correctSequence?.join('');
  } else if (q.type === 'matching') {
    answer = given?.join(' ');
    key = q.correctOrder?.join(' ');
  } else {
    key = q.acceptedAnswers?.join(' / ') ?? q.answer;
  }
  return `<div class="study-muted answer-review">
    <div>Ваш ответ · ${renderRichTextWithMath(answer || 'Пропущено')}</div>
    <div>${q.type === 'self_check' ? 'Критерии' : 'Верный ответ'} · ${renderRichTextWithMath(key)}</div>
  </div>`;
}

function openManualTest(subject,topic) {
  openModal((sheet,close)=>{
    sheet.innerHTML=`<div class="flow-row"><h3>Новый тест</h3>
      <button class="btn btn-soft btn-sm" data-cancel>Отмена</button></div>
      <form class="action-list">
        <label>Название<input class="ege-input" name="title" value="${escapeHtml(topic.title)}" required></label>
        <div data-questions></div>
        <button class="btn btn-soft" type="button" data-add>+ Вопрос</button>
        <button class="btn btn-primary" type="submit">Сохранить тест</button>
      </form>`;
    const list=sheet.querySelector('[data-questions]');
    const add=()=>{
      const row=document.createElement('fieldset');
      row.className='manual-question';
      row.innerHTML=`<label>Вопрос<textarea class="ege-input" rows="2" name="question" required></textarea></label>
        <label>Варианты ответа, каждый с новой строки<textarea class="ege-input" rows="4" name="variants" required></textarea></label>
        <label>Номер правильного ответа<input class="ege-input" name="correct" type="number" min="1" value="1" required></label>
        <label>Объяснение<input class="ege-input" name="explanation"></label>
        <button class="section-link" type="button">Убрать вопрос</button>`;
      row.querySelector('button').onclick=()=>row.remove();
      list.append(row);
      row.querySelector('textarea').focus();
    };
    add();
    sheet.querySelector('[data-add]').onclick=add;
    sheet.querySelector('[data-cancel]').onclick=close;
    sheet.querySelector('form').onsubmit=e=>{
      e.preventDefault();
      const title=sheet.querySelector('[name=title]').value.trim();
      const questions=[];
      if(!title || !list.children.length) return showToast('Введите название и добавьте вопросы');
      for(const row of list.children) {
        const val=key=>row.querySelector('[name='+key+']').value.trim();
        const options=val('variants').split('\n').map(x=>x.trim()).filter(Boolean);
        const correctIndex=Number(val('correct'))-1;
        if(!val('question') || options.length<2 || correctIndex<0 || correctIndex>=options.length) {
          row.scrollIntoView({block:'center'});
          return showToast('Укажите вопрос, минимум два варианта и номер верного ответа');
        }
        questions.push({id:uid('q'),type:'single',points:1,prompt:val('question'),options,correctIndex,explanation:val('explanation')});
      }
      close();
      store.addCustomTestFromCode({title,subjectId:subject.id,topicId:topic.id,questions});
      showToast('Тест добавлен в тему');
    };
  });
}

function buildAiTestPrompt(subject, topic) {
  const tid = topic?.id || 'topic-01';
  const tTitle = topic?.title || 'Тема';
  return `Подготовка к ${examContext(subject)} Создай кодовый тест по предмету «${subject.name}» для темы «${tTitle}».
Верни ТОЛЬКО валидный JSON-объект (без комментариев и лишнего текста) строго следующей структуры (у каждого вопроса должен быть уникальный id: "q1", "q2", "q3"...; индексы correctIndex и correctIndices считаются с НУЛЯ):

{
  "id": "${tid}-${Math.floor(100 + Math.random() * 900)}",
  "subjectId": "${subject.id}",
  "topicId": "${tid}",
  "title": "Название теста",
  "description": "Краткое описание",
  "estimatedMinutes": 10,
  "tags": ["${examLabel(subject)}", "Практика"],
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

function openPasteCodeTestModal(mount, subject, topic, options) {
  openModal((sheet, close) => {
    sheet.innerHTML = `
      <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:12px;">
        <h3 style="margin:0; font-size:19px;">Импортировать тест</h3>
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
        renderTopicTestsView(mount, subject, topic, options);
        showToast(`Тест «${parsed.title}» добавлен!`);
      } catch (err) {
        showToast(`Ошибка чтения кода: ${err.message}`);
      }
    };
  });
}

function isCompleteParsedQuestion(q) {
  if (!q || typeof q !== 'object' || !String(q.prompt ?? '').trim()) return false;
  const tp = String(q.type || '').trim().toLowerCase();
  if (['multiple', 'multi', 'multiple_choice', 'checkbox', 'множественный', 'single', 'single_choice', 'radio', 'одиночный'].includes(tp)) {
    return Array.isArray(q.options) && q.options.length > 0 && (
      q.correctIndex != null || q.correctOption != null || q.correct != null ||
      Array.isArray(q.correctIndices) || Array.isArray(q.correctOptions) || Array.isArray(q.correctAnswers)
    );
  }
  if (['matching', 'match', 'соответствие'].includes(tp)) {
    return Array.isArray(q.leftItems) && q.leftItems.length > 0 && Array.isArray(q.rightOptions) && q.rightOptions.length > 0 && q.correctOrder != null;
  }
  if (['sequence', 'order', 'ordering', 'хронология'].includes(tp)) {
    return Array.isArray(q.items) && q.items.length > 0 && (q.correctSequence != null || q.answer != null);
  }
  if (['self_check', 'open', 'essay', 'detailed', 'развернутый'].includes(tp)) {
    return Boolean(q.rubric || q.explanation);
  }
  if (['text', 'short', 'input', 'string', 'number', 'краткий'].includes(tp)) {
    return q.acceptedAnswers != null || q.answer != null || q.correctAnswer != null;
  }
  // Если тип ещё не указан (оборвалось до поля type) — это явно оборванный хвост
  return Boolean(
    q.type && (
      Array.isArray(q.options) || q.acceptedAnswers != null || q.answer != null ||
      q.correctOrder != null || q.correctSequence != null || q.rubric != null
    )
  );
}

export function parseTestCodeInput(raw) {
  try {
    const { data, repaired } = parseAiJsonLenient(raw);
    const obj = Array.isArray(data) ? { questions: data } : data;
    if (repaired && obj && Array.isArray(obj.questions) && obj.questions.length > 1) {
      const last = obj.questions[obj.questions.length - 1];
      if (!isCompleteParsedQuestion(last)) {
        obj.questions = obj.questions.slice(0, -1);
        obj._salvagedPartial = true;
      }
    }
    return obj;
  } catch (err) {
    const salvaged = salvageObjectsFromBrokenArray(raw).filter(isCompleteParsedQuestion);
    if (salvaged.length > 0) {
      return { questions: salvaged, _salvagedPartial: true };
    }
    throw err;
  }
}
