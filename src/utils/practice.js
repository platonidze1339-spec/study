// Study data stays in the current workspace, including on offline devices.
export function studyDay(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-');
}

// Resolve identities and source passages before a question leaves its test.
export function practiceQuestionSources(rawQuestions = [], testMeta = {}) {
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
      const foundP = passagesMap.find((p) => p?.id!=null && String(p.id) === String(q.passageId));
      if (foundP?.text) pText = String(foundP.text).trim();
    }
    if (!pText && passagesMap.length > 0 && q.egeNumber) {
      const numVal = Number(q.egeNumber);
      const byNum = passagesMap.find(
        (p) => Array.isArray(p?.forQuestions) && p.forQuestions.map(Number).includes(numVal)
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
    return q;
  });
}

export function cardIntervals(card) {
  const prior = Math.max(0, Number(card.intervalDays) || 0);
  return [
    {label:'Не помню', days:0, time:'10 мин'},
    ...[1, Math.min(90, Math.max(3, Math.round(prior * 2))),
      Math.min(180, Math.max(7, Math.round(prior * 3)))].map((days,i) =>
        ({label:['Сложно','Помню','Легко'][i], days, time:days+' дн.'}))
  ];
}

export function gradeCard(card, grade, now = new Date()) {
  const interval = cardIntervals(card)[grade];
  if (!interval) throw Error('Выберите оценку');
  const next = new Date(now);
  if (interval.days) next.setDate(next.getDate()+interval.days);
  else next.setMinutes(next.getMinutes()+10);
  Object.assign(card, {intervalDays:interval.days, grade, nextReviewAt:next.toISOString(),
    lastReviewedAt:now.toISOString(), reviews:(card.reviews || 0)+1});
}

export function reviewCards(store, subjectId, now = Date.now()) {
  const entries = [];
  for (const subject of store.getSubjects()) {
    if (subjectId && subject.id !== subjectId) continue;
    for (const topic of subject.topics) {
      for (const card of store.getFlashcards(topic.id)) {
        const due = Date.parse(card.nextReviewAt);
        entries.push({subject,topic,card,due:!Number.isFinite(due) || due <= now});
      }
    }
  }
  return entries.sort((a,b) => (a.card.nextReviewAt || '~').localeCompare(b.card.nextReviewAt || '~'));
}

export function topicScores(store, subjectId) {
  const scores = new Map();
  for (const attempt of store.state.testAttempts || []) {
    if (!attempt.topicId || attempt.topicId === '__fipi__' || String(attempt.testId).startsWith('blitz_')) continue;
    const key = JSON.stringify([attempt.subjectId,attempt.topicId]);
    if (!scores.has(key)) scores.set(key,[]);
    const rows = scores.get(key);
    if (rows.length < 3) rows.push(attempt.pct);
  }
  const topics = [];
  for (const subject of store.getSubjects()) {
    if (subjectId && subject.id !== subjectId) continue;
    for (const topic of subject.topics) {
      const rows = scores.get(JSON.stringify([subject.id,topic.id]));
      if (!rows) continue;
      const pct = Math.round(rows.reduce((sum,n)=>sum+n,0)/rows.length);
      topics.push({subject,topic,pct,count:rows.length});
    }
  }
  return topics;
}

export function weakTopics(store, subjectId) {
  return topicScores(store,subjectId).filter(row=>row.pct<80).sort((a,b)=>a.pct-b.pct);
}

export function draftId(subjectId, testId, mode) {
  return JSON.stringify([subjectId,testId,mode]);
}

export function draftHasHiddenSubject(store, draft) {
  const hidden = store.state.hiddenSubjects;
  if (!draft || !hidden?.length) return false;
  const ids = new Set(hidden.map(subject=>subject.id));
  return ids.has(draft.subjectId) ||
    Boolean(draft.session?.questions?.some(question=>ids.has(question._originSubjectId)));
}

export function draftTest(store, draft) {
  if (!draft || !store.getSubject(draft.subjectId) || draftHasHiddenSubject(store,draft)) return null;
  if (draft.session) return draft.session;
  const list = draft.fipi ? store.getFipiTestsForSubject(draft.subjectId)
    : store.getTestsForTopic(draft.subjectId,draft.topicId);
  return list.find(test=>test.id===draft.testId);
}

export const shortMistakeMinutes=3;
const shortMistakeLimit=5;

export function shortMistakeTitle(count) {
  return count===1?'Разобрать ошибку':`Разобрать ${count} ${count<5?'ошибки':'ошибок'}`;
}

export function shortMistakeBatch(store,subjectId,minutes=shortMistakeMinutes*shortMistakeLimit) {
  const subject=store.getSubject(subjectId);
  if (!subject) return null;
  const testId='short_mistakes_'+subjectId;
  const draft=store.state.testDrafts?.find(row=>row.id===draftId(subjectId,testId,'practice'));
  if (draft) {
    // Do not mix newly selected errors into an unfinished snapshot or replace
    // an unexpected saved test that already occupies this identity.
    const test=draftTest(store,draft);
    if (!test?.isMistakeDrill || test.id!==testId || test.subjectId!==subjectId || !Array.isArray(test.questions) || !test.questions.length) return null;
    const total=test.questions.length;
    return {subject,testId,draft,test,total,answered:Math.min(total,Math.max(0,Number(draft.answered)||0))};
  }
  const cap=Math.min(shortMistakeLimit,Math.floor(Number(minutes)/shortMistakeMinutes));
  if (!(cap>0)) return null;
  const matching=store.getVisibleMistakes(subjectId).filter(({key,question})=>key &&
    String(question?.prompt ?? '').trim() && (!question._originSubjectId || question._originSubjectId===subjectId));
  const order=[...matching.filter(row=>row.streak===1),...matching.filter(row=>row.streak!==1)];
  const rows=[], seen=new Set();
  for (const row of order) {
    if (seen.has(row.key)) continue;
    seen.add(row.key);
    rows.push(row);
    if (rows.length===cap) break;
  }
  return rows.length?{subject,testId,rows,total:rows.length,answered:0}:null;
}

export function shortMistakeTest(batch) {
  return batch.test || {id:batch.testId,subjectId:batch.subject.id,isMistakeDrill:true,
    title:'Короткая отработка · '+batch.subject.name,
    questions:batch.rows.map(row=>({...structuredClone(row.question),_mistakeKey:row.key}))};
}

export function saveTestDraft(store, test, subjectId, mode, progress) {
  const state = store.state;
  const id = draftId(subjectId,test.id,mode);
  // Random and mistake sets cannot be reconstructed from their test ID alone.
  const session = test.isReviewBlitz || test.isMistakeDrill || test.isModuleFinal ? test : undefined;
  const item = {id, testId:test.id, subjectId, topicId:test.topicId ?? null, title:test.title,
    fipi:store.isFipiTest(test), mode, ...structuredClone(progress), updatedAt:new Date().toISOString()};
  if (session) item.session = session;
  state.testDrafts = [item,...(state.testDrafts || []).filter(d=>d.id!==id)];
  store.save(true);
}

export function dropDrafts(state, matches) {
  if (state.testDrafts) state.testDrafts = state.testDrafts.filter(d=>!matches(d));
}

// Allocate the available time in whole minutes, giving overdue work priority.
export function planMinutes(tasks, budget) {
  let left = Math.max(0, Math.floor(budget));
  const result = [];
  for (const task of tasks) {
    if (!left) break;
    const available=Math.min(left,task.minutes);
    const minutes=task.unitMinutes>1?Math.floor(available/task.unitMinutes)*task.unitMinutes:available;
    if (minutes > 0) result.push({...task,minutes});
    left -= minutes;
  }
  return result;
}

export function focusWeek(sessions, today = new Date()) {
  const sums = new Map();
  for (const row of sessions) sums.set(row.date,(sums.get(row.date)||0)+Number(row.minutes));
  return Array.from({length:7},(_,i)=>{
    const date=new Date(today);
    date.setDate(date.getDate()+i-6);
    return {date,minutes:sums.get(studyDay(date))||0};
  });
}

const plannedCardsPerMinute = 2;
const maxPlannedCardMinutes = 20;
const reviewCardKey = ({subject,topic,card}) => JSON.stringify([subject.id,topic.id,card.id]);

export function plannedCardMinutes(dueCount) {
  return Math.min(maxPlannedCardMinutes,reviewMinutes(dueCount,0,0));
}

// The incoming due list is already ranked by reviewCards. Keep the existing
// ordering and a snapshot of the offered identities/scheduling, not a draft.
export function plannedCardBatch(due,minutes) {
  const size=Math.floor(Math.min(maxPlannedCardMinutes,Math.max(0,Number(minutes))))*plannedCardsPerMinute;
  if (!(size>0)) return [];
  return due.slice(0,size).map(row=>({
    key:reviewCardKey(row), card:row.card, next:row.card.nextReviewAt,
    reviewed:row.card.lastReviewedAt, count:row.card.reviews
  }));
}

export function resolvePlannedCardBatch(due,offer) {
  if (!offer?.length || offer.length>maxPlannedCardMinutes*plannedCardsPerMinute || due.length<offer.length) return null;
  const queue=due.slice(0,offer.length);
  return queue.every((row,i)=>{
    const prior=offer[i];
    return row.due && reviewCardKey(row)===prior.key && row.card===prior.card &&
      Object.is(row.card.nextReviewAt,prior.next) && Object.is(row.card.lastReviewedAt,prior.reviewed) &&
      Object.is(row.card.reviews,prior.count);
  }) ? queue : null;
}

export function reviewMinutes(cards, errors, topics) {
  return Math.ceil(cards / plannedCardsPerMinute) + errors * 3 + topics * 5;
}

export const lastMaterial = new WeakMap();
