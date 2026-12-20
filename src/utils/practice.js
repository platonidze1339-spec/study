// Study data stays in the current workspace, including on offline devices.
export function studyDay(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-');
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

export function weakTopics(store, subjectId) {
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
      if (pct < 80) topics.push({subject,topic,pct,count:rows.length});
    }
  }
  return topics.sort((a,b)=>a.pct-b.pct);
}

export function draftId(subjectId, testId, mode) {
  return JSON.stringify([subjectId,testId,mode]);
}

export function draftTest(store, draft) {
  if (!draft || !store.getSubject(draft.subjectId)) return null;
  if (draft.session) return draft.session;
  const list = draft.fipi ? store.getFipiTestsForSubject(draft.subjectId)
    : store.getTestsForTopic(draft.subjectId,draft.topicId);
  return list.find(test=>test.id===draft.testId);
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
    const minutes = Math.min(left, task.minutes);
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
