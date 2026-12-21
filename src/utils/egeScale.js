import { trainerSubject } from './trainerCatalog.js';

// Встроенные ориентиры перевода для известных форматов. Не использовать как актуальную шкалу другого максимума.
export const EGE_SCALES = {
  russian: {
    maxPrimary: 50,
    table: [
      0, 3, 5, 8, 10, 12, 15, 17, 20, 22,
      24, 27, 29, 32, 34, 36, 38, 40, 42, 43,
      45, 46, 48, 50, 52, 53, 55, 57, 58, 60,
      61, 63, 65, 66, 68, 69, 71, 72, 73, 75,
      77, 79, 81, 83, 86, 89, 91, 94, 97, 100, 100
    ]
  },
  math: {
    maxPrimary: 32,
    table: [
      0, 6, 11, 17, 22, 27, 34, 40, 46, 52,
      58, 64, 70, 72, 74, 76, 78, 80, 82, 84,
      86, 88, 90, 92, 94, 95, 96, 97, 98, 99,
      100, 100, 100
    ]
  },
  history: {
    maxPrimary: 42,
    table: [
      0, 4, 8, 12, 16, 20, 24, 28, 32, 34,
      36, 38, 40, 42, 44, 45, 47, 49, 51, 53,
      54, 56, 58, 60, 62, 64, 66, 67, 69, 71,
      73, 75, 76, 78, 80, 82, 84, 87, 89, 91,
      93, 96, 100
    ]
  },
  social: {
    maxPrimary: 58,
    table: [
      0, 2, 4, 6, 8, 10, 13, 15, 17, 19,
      21, 23, 26, 28, 30, 32, 34, 36, 39, 40,
      42, 44, 46, 47, 49, 51, 52, 54, 56, 57,
      59, 61, 62, 64, 66, 67, 69, 70, 72, 73,
      75, 76, 78, 79, 81, 82, 83, 85, 86, 88,
      90, 91, 93, 94, 96, 97, 98, 99, 100
    ]
  }
};

export function getMaxPrimaryForSubject(subjectId, customMax = null) {
  if (customMax && Number(customMax) > 0) return Number(customMax);
  return EGE_SCALES[subjectId]?.maxPrimary || 50;
}

export function convertPrimaryToSecondary(subjectId, primaryPoints, customMax = null) {
  const p = Math.max(0, Math.round(Number(primaryPoints) || 0));
  const preset = EGE_SCALES[subjectId];
  if (preset && (!customMax || Number(customMax) === preset.maxPrimary)) {
    const clamped = Math.min(p, preset.table.length - 1);
    return preset.table[clamped];
  }
  const maxP = Math.max(1, Number(customMax) || preset?.maxPrimary || 50);
  return Math.min(100, Math.round((p / maxP) * 100));
}

// История ЕГЭ: в действующем КИМ 43 первичных, но подтверждённой
// 100-балльной шкалы для этого формата здесь нет.
export function historyMockScoring(subject, test = null, scoredMax = null) {
  if (!subject || subject.examLabel==='ОГЭ' || trainerSubject(subject)!=='history') return null;
  if (!test) return {maxPrimary:43,legacy:false};
  const questions = Array.isArray(test.questions) ? test.questions : [];
  const observed = Math.round(Number(scoredMax)) ||
    questions.reduce((sum,q)=>sum+Math.max(1,Math.round(Number(q.points) || 1)),0);
  const knownNumbers = questions.filter(q=>q.egeNumber != null && q.egeNumber!=='').map(q=>Number(q.egeNumber));
  const distinct = new Set(knownNumbers);
  const numberedLegacy = !knownNumbers.length || (distinct.size===21 &&
    knownNumbers.every(n=>Number.isInteger(n) && n>=1 && n<=21));
  const legacy = test.fipiKind==='full_mock' && questions.length===21 && observed===42 && numberedLegacy &&
    (test.examYear == null || Number(test.examYear)===2026);
  return {maxPrimary:Math.max(1,observed),legacy};
}

// Интервалы повторения закрытых тем (в днях): Шаг 0 -> 3д, Шаг 1 -> 7д, Шаг 2 -> 21д, Шаг 3 -> 45д
export const REVIEW_INTERVAL_DAYS = [3, 7, 21, 45];

export function computeNextReviewIso(stage = 0, fromDate = new Date()) {
  const days = REVIEW_INTERVAL_DAYS[Math.min(stage, REVIEW_INTERVAL_DAYS.length - 1)];
  const next = new Date(fromDate.getTime() + days * 24 * 60 * 60 * 1000);
  return next.toISOString();
}

export function isTopicDueForReview(topic, now = new Date()) {
  if (!topic?.completed || !topic?.nextReviewAt) return false;
  return new Date(topic.nextReviewAt).getTime() <= now.getTime();
}
