import { DEMO_DATA, PERSONAL_EMPTY_DATA } from './seed.js';
import { idb, compressImageFileToDataUrl } from './idb.js';
import { uid } from '../utils/helpers.js';
import {
  computeNextReviewIso,
  convertPrimaryToSecondary,
  getMaxPrimaryForSubject,
  isTopicDueForReview,
  REVIEW_INTERVAL_DAYS
} from '../utils/egeScale.js';
import { CODE_TESTS } from '../../content/tests/manifest.js';

const LEGACY_LS_KEY = 'focus_ios_study_pwa_v1';

class StudyStore {
  constructor() {
    this.listeners = new Set();
    this.mode = 'demo'; // 'demo' (Тестовый режим) | 'personal' (Полноценный личный режим)
    this.state = structuredClone(DEMO_DATA);
    this.mediaCache = new Map();
    this.ready = false;
    this.saveDebounceTimer = null;
    this.editsSinceSnapshot = 0;
    this.lastSavedAt = null;
    this.idbFallbackActive = false;
  }

  async init() {
    this.requestPersistentStorage();
    this.bindLifecycleFlush();

    try {
      await idb.open();

      // Подгружаем кэш изображений для мгновенного синхронного рендера в конспектах и тестах
      const mediaMap = await idb.getAllMediaMap();
      for (const [id, dataUrl] of Object.entries(mediaMap)) {
        this.mediaCache.set(id, dataUrl);
      }

      const savedMode = await idb.getMeta('activeMode');
      this.mode = savedMode === 'personal' ? 'personal' : 'demo';

      // Миграция из localStorage v1 (чтобы не потерять уже созданные пользователем тесты/заметки)
      let demoWorkspace = await idb.getWorkspace('demo');
      if (!demoWorkspace) {
        const legacyRaw = localStorage.getItem(LEGACY_LS_KEY);
        if (legacyRaw) {
          try {
            const parsedLegacy = JSON.parse(legacyRaw);
            demoWorkspace = this.mergeWithDefaults(DEMO_DATA, parsedLegacy);
          } catch {
            demoWorkspace = structuredClone(DEMO_DATA);
          }
        } else {
          demoWorkspace = structuredClone(DEMO_DATA);
        }
        await idb.saveWorkspace('demo', demoWorkspace);
        await idb.createSnapshot('demo', demoWorkspace, 'Инициализация базы IndexedDB');
      } else {
        demoWorkspace = this.mergeWithDefaults(DEMO_DATA, demoWorkspace);
      }

      let personalWorkspace = await idb.getWorkspace('personal');
      if (!personalWorkspace) {
        personalWorkspace = structuredClone(PERSONAL_EMPTY_DATA);
        await idb.saveWorkspace('personal', personalWorkspace);
      } else {
        personalWorkspace = this.mergeWithDefaults(PERSONAL_EMPTY_DATA, personalWorkspace);
      }

      this.state = this.mode === 'personal' ? personalWorkspace : demoWorkspace;
      this.lastSavedAt = new Date().toISOString();
    } catch (err) {
      console.warn('[Store] IndexedDB недоступна, активирован резервный контур:', err);
      this.idbFallbackActive = true;
      this.state = this.loadFallbackLocalStorage( this.mode );
    }

    this.ready = true;
    this.notify();
  }

  mergeWithDefaults(baseTemplate, loaded) {
    const base = structuredClone(baseTemplate);
    const merged = {
      ...base,
      ...loaded,
      profile: { ...base.profile, ...(loaded.profile || {}) },
      notesByTopic: { ...base.notesByTopic, ...(loaded.notesByTopic || {}) },
      flashcardsByTopic: { ...base.flashcardsByTopic, ...(loaded.flashcardsByTopic || {}) },
      mockExams: Array.isArray(loaded.mockExams) ? loaded.mockExams : base.mockExams
    };
    return merged;
  }

  requestPersistentStorage() {
    if (navigator.storage && navigator.storage.persist) {
      navigator.storage.persist().catch(() => {});
    }
  }

  bindLifecycleFlush() {
    const emergencyFlush = () => {
      if (this.saveDebounceTimer) {
        clearTimeout(this.saveDebounceTimer);
        this.saveDebounceTimer = null;
        this.commitToIndexedDb();
      }
    };
    window.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') emergencyFlush();
    });
    window.addEventListener('pagehide', emergencyFlush);
  }

  loadFallbackLocalStorage(mode) {
    try {
      const raw = localStorage.getItem(`${LEGACY_LS_KEY}_${mode}`);
      if (!raw) return structuredClone(mode === 'personal' ? PERSONAL_EMPTY_DATA : DEMO_DATA);
      return JSON.parse(raw);
    } catch {
      return structuredClone(mode === 'personal' ? PERSONAL_EMPTY_DATA : DEMO_DATA);
    }
  }

  save(silent = false, immediate = false) {
    if (this.saveDebounceTimer) {
      clearTimeout(this.saveDebounceTimer);
      this.saveDebounceTimer = null;
    }

    if (immediate) {
      this.commitToIndexedDb();
    } else {
      this.saveDebounceTimer = setTimeout(() => {
        this.saveDebounceTimer = null;
        this.commitToIndexedDb();
      }, 180);
    }

    if (!silent) this.notify();
  }

  async commitToIndexedDb() {
    this.lastSavedAt = new Date().toISOString();
    if (this.idbFallbackActive) {
      try {
        localStorage.setItem(`${LEGACY_LS_KEY}_${this.mode}`, JSON.stringify(this.state));
      } catch {}
      return;
    }

    try {
      await idb.saveWorkspace(this.mode, this.state);
      this.onLocalCommit?.();
      this.editsSinceSnapshot += 1;
      if (this.editsSinceSnapshot >= 20) {
        this.editsSinceSnapshot = 0;
        await idb.createSnapshot(this.mode, this.state, 'Автоматическая контрольная точка');
      }
    } catch (e) {
      console.error('Ошибка записи в IndexedDB:', e);
    }
  }

  // Переключение: Тестовый режим (demo) <-> Полноценный личный режим (personal)
  async setAppMode(nextMode) {
    const target = nextMode === 'personal' ? 'personal' : 'demo';
    if (target === this.mode) return;

    // Гарантированно сохраняем текущий воркспейс перед переключением
    if (this.saveDebounceTimer) {
      clearTimeout(this.saveDebounceTimer);
      this.saveDebounceTimer = null;
    }
    await this.commitToIndexedDb();

    this.mode = target;
    if (!this.idbFallbackActive) {
      await idb.setMeta('activeMode', target);
      let loaded = await idb.getWorkspace(target);
      if (!loaded) {
        loaded = structuredClone(target === 'personal' ? PERSONAL_EMPTY_DATA : DEMO_DATA);
        await idb.saveWorkspace(target, loaded);
      }
      this.state = loaded;
    } else {
      this.state = this.loadFallbackLocalStorage(target);
    }

    this.editsSinceSnapshot = 0;
    this.onLocalCommit?.();
    this.notify();
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify() {
    for (const fn of this.listeners) fn(this.state);
  }

  // --- Subjects Management ---
  getSubjects() {
    return this.state.subjects || [];
  }

  getSubject(subjectId) {
    return this.getSubjects().find((s) => s.id === subjectId);
  }

  addSubject({ name, shortName, color, icon = 'book', targetScore = 90, maxPrimary = 50 }) {
    const id = uid('subj');
    const initialTopics =
      this.mode === 'personal'
        ? []
        : [
            {
              id: uid('top'),
              module: 'Блок 1 · Введение',
              title: 'Вводная тема и план подготовки',
              completed: false
            }
          ];

    this.state.subjects.push({
      id,
      name: name.trim(),
      shortName: (shortName || name).trim(),
      color,
      softBg: `${color}1C`,
      icon,
      targetScore: Number(targetScore) || 90,
      maxPrimary: Number(maxPrimary) || 50,
      activeTopicId: initialTopics[0]?.id || null,
      topics: initialTopics
    });
    this.save(false, true);
    return id;
  }

  deleteSubject(subjectId) {
    this.state.subjects = this.state.subjects.filter((s) => s.id !== subjectId);
    if (this.state.profile.lastSubjectId === subjectId) {
      this.state.profile.lastSubjectId = this.state.subjects[0]?.id || null;
    }
    this.save(false, true);
  }

  // --- Study Plan & Spaced Repetition ---
  getActiveTopic(subjectId) {
    const subj = this.getSubject(subjectId);
    if (!subj || !subj.topics.length) return null;
    return subj.topics.find((t) => t.id === subj.activeTopicId) || subj.topics[0];
  }

  setActiveTopic(subjectId, topicId) {
    const subj = this.getSubject(subjectId);
    if (!subj) return;
    subj.activeTopicId = topicId;
    this.state.profile.lastSubjectId = subjectId;
    this.save();
  }

  toggleTopicCompleted(subjectId, topicId) {
    const subj = this.getSubject(subjectId);
    if (!subj) return;
    const topic = subj.topics.find((t) => t.id === topicId);
    if (!topic) return;

    topic.completed = !topic.completed;
    if (topic.completed) {
      topic.completedAt = new Date().toISOString();
      topic.reviewStage = 0;
      topic.nextReviewAt = computeNextReviewIso(0);

      if (subj.activeTopicId === topicId) {
        const idx = subj.topics.findIndex((t) => t.id === topicId);
        const nextOpen = subj.topics.slice(idx + 1).find((t) => !t.completed);
        if (nextOpen) subj.activeTopicId = nextOpen.id;
      }
    } else {
      delete topic.nextReviewAt;
      delete topic.reviewStage;
    }
    this.save(false, true);
  }

  closePreviousAndFocusTopic(subjectId, topicId) {
    const subj = this.getSubject(subjectId);
    if (!subj) return;
    const targetIndex = subj.topics.findIndex((t) => t.id === topicId);
    if (targetIndex === -1) return;
    const nowIso = new Date().toISOString();

    subj.topics.forEach((t, idx) => {
      if (idx < targetIndex) {
        if (!t.completed) {
          t.completed = true;
          t.completedAt = nowIso;
          t.reviewStage = 0;
          t.nextReviewAt = computeNextReviewIso(0);
        }
      }
    });
    subj.topics[targetIndex].completed = false;
    subj.activeTopicId = topicId;
    this.state.profile.lastSubjectId = subjectId;
    this.save(false, true);
  }

  markTopicReviewed(subjectId, topicId, silent = false) {
    const subj = this.getSubject(subjectId);
    const topic = subj?.topics.find((t) => t.id === topicId);
    if (!topic || !topic.completed) return null;

    const nextStage = Math.min((topic.reviewStage ?? 0) + 1, REVIEW_INTERVAL_DAYS.length - 1);
    topic.reviewStage = nextStage;
    topic.lastReviewedAt = new Date().toISOString();
    topic.nextReviewAt = computeNextReviewIso(nextStage);
    this.save(silent, true);
    return REVIEW_INTERVAL_DAYS[nextStage];
  }

  getDueReviewTopics(subjectId = null) {
    const now = new Date();
    const list = [];
    const subjects = subjectId ? [this.getSubject(subjectId)].filter(Boolean) : this.getSubjects();

    for (const subj of subjects) {
      for (const topic of subj.topics || []) {
        if (isTopicDueForReview(topic, now)) {
          const overdueDays = Math.max(
            0,
            Math.floor((now.getTime() - new Date(topic.nextReviewAt).getTime()) / (1000 * 60 * 60 * 24))
          );
          list.push({
            subject: subj,
            topic,
            stage: topic.reviewStage ?? 0,
            nextIntervalDays:
              REVIEW_INTERVAL_DAYS[Math.min((topic.reviewStage ?? 0) + 1, REVIEW_INTERVAL_DAYS.length - 1)],
            overdueDays
          });
        }
      }
    }
    return list;
  }

  // Сборный блиц-тест по уже закрытым темам (предмета или всех предметов сразу)
  buildClosedTopicsBlitzTest(subjectId = null, limit = 7) {
    const subjects = subjectId ? [this.getSubject(subjectId)].filter(Boolean) : this.getSubjects();
    const pool = [];

    for (const subj of subjects) {
      const closedTopics = (subj.topics || []).filter((t) => t.completed);
      for (const top of closedTopics) {
        const tests = this.getTestsForTopic(subj.id, top.id);
        for (const tst of tests) {
          for (const q of tst.questions || []) {
            pool.push({
              ...structuredClone(q),
              id: `blitz_${tst.id}_${q.id}`,
              _originSubjectId: subj.id,
              _originTopicId: top.id,
              _originTopicTitle: top.title,
              _originSubjectName: subj.shortName || subj.name
            });
          }
        }
      }
    }

    if (!pool.length) return null;

    // Перемешиваем (Фишер-Йетс)
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }

    const picked = pool.slice(0, limit);
    const subjObj = subjectId ? this.getSubject(subjectId) : null;

    return {
      id: `blitz_${subjectId || 'all'}_${Date.now()}`,
      subjectId: subjectId || picked[0]._originSubjectId,
      topicId: picked[0]._originTopicId,
      isReviewBlitz: true,
      title: subjObj
        ? `Блиц по пройденному · ${subjObj.shortName || subjObj.name}`
        : 'Сборный блиц по закрытым темам',
      description: 'Случайная выборка заданий из уже закрытых тем плана, чтобы знания не выветривались.',
      questions: picked
    };
  }

  addTopic(subjectId, { title, module }) {
    const subj = this.getSubject(subjectId);
    if (!subj) return null;
    const newTopic = {
      id: uid('top'),
      module: (module || 'Основной план').trim(),
      title: title.trim(),
      completed: false
    };
    subj.topics.push(newTopic);
    if (!subj.activeTopicId) subj.activeTopicId = newTopic.id;
    this.save(false, true);
    return newTopic;
  }

  deleteTopic(subjectId, topicId) {
    const subj = this.getSubject(subjectId);
    if (!subj) return;
    subj.topics = subj.topics.filter((t) => t.id !== topicId);
    if (subj.activeTopicId === topicId) {
      subj.activeTopicId = subj.topics.find((t) => !t.completed)?.id || subj.topics[0]?.id || null;
    }
    this.save(false, true);
  }

  // --- Topic-Scoped Notes + AI Import + Media ---
  getTopicNote(topicId) {
    return this.state.notesByTopic[topicId] || null;
  }

  ensureTopicNote(topicId, defaultTitle = '') {
    if (!this.state.notesByTopic[topicId]) {
      this.state.notesByTopic[topicId] = {
        updatedAt: new Date().toISOString(),
        blocks: [
          { id: uid('blk'), type: 'h1', html: defaultTitle },
          { id: uid('blk'), type: 'p', highlight: '', label: '', html: '' }
        ]
      };
      this.save(true);
    }
    return this.state.notesByTopic[topicId];
  }

  saveTopicNoteBlocks(topicId, blocks, silent = true) {
    this.state.notesByTopic[topicId] = {
      updatedAt: new Date().toISOString(),
      blocks
    };
    this.save(silent);
  }

  importNoteBlocksFromAi(topicId, rawBlocks, append = false) {
    const normalized = rawBlocks.map((b) => this.normalizeImportedBlock(b)).filter(Boolean);
    if (!normalized.length) throw new Error('Не найдено корректных блоков конспекта');

    const existing = this.state.notesByTopic[topicId]?.blocks || [];
    this.state.notesByTopic[topicId] = {
      updatedAt: new Date().toISOString(),
      blocks: append && existing.length ? [...existing, ...normalized] : normalized
    };
    this.save(false, true);
    return normalized.length;
  }

  normalizeImportedBlock(b) {
    if (!b || typeof b !== 'object') return null;
    const id = uid('blk');
    const type = b.type || 'p';

    if (type === 'table' && Array.isArray(b.rows)) {
      return {
        id,
        type: 'table',
        hasHeader: b.hasHeader !== false,
        firstColAccent: b.firstColAccent !== false,
        rows: b.rows.map((row) =>
          (Array.isArray(row) ? row : []).map((cell) =>
            typeof cell === 'string'
              ? { html: cell, tint: '' }
              : { html: String(cell?.html ?? cell?.text ?? ''), tint: cell?.tint || '' }
          )
        )
      };
    }
    if (type === 'spoiler') {
      return {
        id,
        type: 'spoiler',
        open: false,
        title: String(b.title || 'Проверь себя'),
        html: String(b.html ?? b.text ?? '')
      };
    }
    if (type === 'formula') {
      return {
        id,
        type: 'formula',
        latex: String(b.latex ?? b.formula ?? '')
      };
    }
    if (type === 'check') {
      return {
        id,
        type: 'check',
        checked: Boolean(b.checked),
        html: String(b.html ?? b.text ?? '')
      };
    }
    return {
      id,
      type: ['h1', 'h2', 'p'].includes(type) ? type : 'p',
      highlight: b.highlight || '',
      label: b.label || '',
      html: String(b.html ?? b.text ?? '')
    };
  }

  clearTopicNote(topicId) {
    delete this.state.notesByTopic[topicId];
    this.save(false, true);
  }

  async saveImageFromFile(file) {
    const compressed = await compressImageFileToDataUrl(file);
    const mediaId = uid('img');
    this.mediaCache.set(mediaId, compressed.dataUrl);
    if (!this.idbFallbackActive) {
      await idb.saveMedia({ id: mediaId, ...compressed });
    }
    return mediaId;
  }

  getMediaDataUrl(mediaId) {
    return this.mediaCache.get(mediaId) || '';
  }

  // --- Topic-Scoped Tests ---
  getTestsForTopic(subjectId, topicId) {
    const fromCode = CODE_TESTS.filter(
      (t) => t.subjectId === subjectId && t.topicId === topicId
    ).map((t) => ({ ...t, source: 'code' }));

    const fromCustom = (this.state.customTests || [])
      .filter((t) => t.subjectId === subjectId && t.topicId === topicId)
      .map((t) => ({ ...t, source: 'custom' }));

    // Исключаем дубли по id, если один и тот же тест вставлен и файлом, и кодом
    const seen = new Set();
    const merged = [];
    for (const item of [...fromCustom, ...fromCode]) {
      if (!seen.has(item.id)) {
        seen.add(item.id);
        merged.push(item);
      }
    }
    return merged;
  }

  addCustomTestFromCode(testObj) {
    const clean = {
      ...testObj,
      id: testObj.id || uid('test'),
      createdAt: new Date().toISOString()
    };
    this.state.customTests = [
      ...(this.state.customTests || []).filter((t) => t.id !== clean.id),
      clean
    ];
    this.save(false, true);
    return clean;
  }

  deleteCustomTest(testId) {
    this.state.customTests = (this.state.customTests || []).filter((t) => t.id !== testId);
    this.save(false, true);
  }

  recordTestAttempt({ testId, subjectId, topicId, earned, maxPoints, wrongQuestions = [] }) {
    const pct = maxPoints > 0 ? Math.round((earned / maxPoints) * 100) : 0;
    this.state.testAttempts.unshift({
      id: uid('att'),
      testId,
      subjectId,
      topicId,
      earned,
      maxPoints,
      pct,
      date: new Date().toISOString()
    });

    for (const q of wrongQuestions) {
      const origSubj = q._originSubjectId || subjectId;
      const origTop = q._originTopicId || topicId;
      const key = `${testId}::${q.id}`;
      const existing = this.state.mistakes.find((m) => m.key === key);
      if (!existing) {
        this.state.mistakes.unshift({
          key,
          subjectId: origSubj,
          topicId: origTop,
          testId,
          streak: 0,
          addedAt: new Date().toISOString(),
          question: q
        });
      } else {
        existing.streak = 0;
      }
    }
    this.save(false, true);
  }

  resolveMistakeQuestion(mistakeKey, isCorrect) {
    const item = this.state.mistakes.find((m) => m.key === mistakeKey);
    if (!item) return;
    if (isCorrect) {
      item.streak = (item.streak || 0) + 1;
      if (item.streak >= 2) {
        this.state.mistakes = this.state.mistakes.filter((m) => m.key !== mistakeKey);
      }
    } else {
      item.streak = 0;
    }
    this.save();
  }

  getBestAttempt(testId) {
    const list = (this.state.testAttempts || []).filter((a) => a.testId === testId);
    if (!list.length) return null;
    return list.reduce((best, cur) => (cur.pct > best.pct ? cur : best), list[0]);
  }

  // --- Topic-Scoped Flashcards + AI Import ---
  getFlashcards(topicId) {
    return this.state.flashcardsByTopic[topicId] || [];
  }

  addFlashcard(topicId, front, back) {
    if (!this.state.flashcardsByTopic[topicId]) {
      this.state.flashcardsByTopic[topicId] = [];
    }
    this.state.flashcardsByTopic[topicId].push({
      id: uid('fc'),
      front: front.trim(),
      back: back.trim()
    });
    this.save(false, true);
  }

  importFlashcardsFromAi(topicId, cardsList) {
    if (!Array.isArray(cardsList) || !cardsList.length) {
      throw new Error('Ожидался массив карточек [{ "front": "...", "back": "..." }]');
    }
    if (!this.state.flashcardsByTopic[topicId]) {
      this.state.flashcardsByTopic[topicId] = [];
    }
    let added = 0;
    for (const c of cardsList) {
      const f = String(c?.front ?? c?.term ?? c?.q ?? '').trim();
      const b = String(c?.back ?? c?.definition ?? c?.a ?? '').trim();
      if (f && b) {
        this.state.flashcardsByTopic[topicId].push({ id: uid('fc'), front: f, back: b });
        added++;
      }
    }
    if (!added) throw new Error('В массиве нет карточек с полями front и back');
    this.save(false, true);
    return added;
  }

  deleteFlashcard(topicId, cardId) {
    if (!this.state.flashcardsByTopic[topicId]) return;
    this.state.flashcardsByTopic[topicId] = this.state.flashcardsByTopic[topicId].filter(
      (c) => c.id !== cardId
    );
    this.save(false, true);
  }

  // --- Full Mock Exams (Пробники ЕГЭ + перевод в 100 баллов) ---
  getMockExams(subjectId = null) {
    const all = [...(this.state.mockExams || [])];
    const filtered = subjectId ? all.filter((m) => m.subjectId === subjectId) : all;
    return filtered.sort((a, b) => a.date.localeCompare(b.date));
  }

  addMockExam({ subjectId, date, source, primaryScore, notes = '' }) {
    const subj = this.getSubject(subjectId);
    const maxPrimary = getMaxPrimaryForSubject(subjectId, subj?.maxPrimary);
    const clampedPrimary = Math.max(0, Math.min(maxPrimary, Math.round(Number(primaryScore) || 0)));
    const secondaryScore = convertPrimaryToSecondary(subjectId, clampedPrimary, maxPrimary);

    if (!Array.isArray(this.state.mockExams)) this.state.mockExams = [];
    const entry = {
      id: uid('mock'),
      subjectId,
      date: date || new Date().toISOString().slice(0, 10),
      source: (source || 'Вариант ЕГЭ').trim(),
      primaryScore: clampedPrimary,
      maxPrimary,
      secondaryScore,
      notes: notes.trim()
    };
    this.state.mockExams.push(entry);
    this.save(false, true);
    return entry;
  }

  deleteMockExam(mockId) {
    this.state.mockExams = (this.state.mockExams || []).filter((m) => m.id !== mockId);
    this.save(false, true);
  }

  // --- Focus Sessions ---
  logFocusSession(subjectId, minutes) {
    if (minutes < 1) return;
    this.state.focusSessions.push({
      id: uid('fs'),
      subjectId,
      minutes,
      date: new Date().toISOString().slice(0, 10)
    });
    this.save(false, true);
  }

  getTodayFocusMinutes() {
    const today = new Date().toISOString().slice(0, 10);
    return (this.state.focusSessions || [])
      .filter((s) => s.date === today)
      .reduce((sum, s) => sum + (s.minutes || 0), 0);
  }

  // --- School Schedule ---
  getDaySchedule(dayIndex) {
    return this.state.schedule[dayIndex] || [];
  }

  toggleHomeworkDone(dayIndex, lessonId) {
    const list = this.state.schedule[dayIndex] || [];
    const lesson = list.find((l) => l.id === lessonId);
    if (lesson) {
      lesson.hwDone = !lesson.hwDone;
      this.save();
    }
  }

  updateLessonHomework(dayIndex, lessonId, hwText) {
    const list = this.state.schedule[dayIndex] || [];
    const lesson = list.find((l) => l.id === lessonId);
    if (lesson) {
      lesson.hw = hwText.trim();
      if (!lesson.hw) lesson.hwDone = false;
      this.save();
    }
  }

  addLesson(dayIndex, { start, end, title, room, hw = '', isExamFocus = false }) {
    if (!this.state.schedule[dayIndex]) this.state.schedule[dayIndex] = [];
    this.state.schedule[dayIndex].push({
      id: uid('les'),
      start,
      end,
      title: title.trim(),
      room: room.trim(),
      hw: hw.trim(),
      hwDone: false,
      isExamFocus
    });
    this.state.schedule[dayIndex].sort((a, b) => a.start.localeCompare(b.start));
    this.save(false, true);
  }

  deleteLesson(dayIndex, lessonId) {
    if (!this.state.schedule[dayIndex]) return;
    this.state.schedule[dayIndex] = this.state.schedule[dayIndex].filter((l) => l.id !== lessonId);
    this.save(false, true);
  }

  // --- Snapshots & Reliable Backup ---
  async createManualSnapshot(reason = 'Ручная точка сохранения') {
    if (this.idbFallbackActive) return null;
    await this.commitToIndexedDb();
    return idb.createSnapshot(this.mode, this.state, reason);
  }

  async listSnapshots() {
    if (this.idbFallbackActive) return [];
    return idb.listSnapshots(this.mode);
  }

  async restoreSnapshot(snapshotId) {
    if (this.idbFallbackActive) return false;
    const snapPayload = await idb.getSnapshotPayload(snapshotId);
    if (!snapPayload) throw new Error('Снапшот не найден');

    await idb.createSnapshot(this.mode, this.state, 'Авто-копия перед откатом снапшота');
    this.state = snapPayload;
    await idb.saveWorkspace(this.mode, this.state);
    this.onLocalCommit?.();
    this.notify();
    return true;
  }

  async getDiagnostics() {
    if (this.idbFallbackActive) {
      return { engine: 'LocalStorage Fallback', persisted: false, usageMB: '0.05', quotaMB: 5 };
    }
    return idb.getStorageDiagnostics();
  }

  async exportFullBackupJson() {
    await this.commitToIndexedDb();
    const media = Object.fromEntries(this.mediaCache.entries());
    return JSON.stringify(
      {
        backupFormat: 'focus-study-idb-v2',
        exportedAt: new Date().toISOString(),
        mode: this.mode,
        workspace: this.state,
        media
      },
      null,
      2
    );
  }

  async restoreCloudBackup(copy) {
    if (this.mode !== 'personal' || this.idbFallbackActive) throw new Error('Личный режим недоступен');
    const next = this.mergeWithDefaults(PERSONAL_EMPTY_DATA, copy.workspace);
    await idb.createSnapshot('personal', this.state, 'Перед восстановлением из Supabase');
    await idb.saveWorkspace('personal', next, copy.media);
    for (const [id, url] of Object.entries(copy.media)) this.mediaCache.set(id, url);
    if (this.mode === 'personal') this.state = next;
    this.notify();
  }

  async importFullBackupJson(rawJson) {
    const parsed = JSON.parse(rawJson);
    const ws = parsed.workspace || parsed;
    if (!ws || !Array.isArray(ws.subjects)) {
      throw new Error('Некорректный формат файла резервной копии');
    }

    if (!this.idbFallbackActive) {
      await idb.createSnapshot(this.mode, this.state, 'Перед импортом JSON-бэкапа');
      if (parsed.media && typeof parsed.media === 'object') {
        await idb.restoreMediaMap(parsed.media);
        for (const [k, v] of Object.entries(parsed.media)) {
          this.mediaCache.set(k, v);
        }
      }
    }

    this.state = this.mergeWithDefaults(
      this.mode === 'personal' ? PERSONAL_EMPTY_DATA : DEMO_DATA,
      ws
    );
    await this.commitToIndexedDb();
    this.notify();
  }

  async resetCurrentWorkspace() {
    if (!this.idbFallbackActive) {
      await idb.createSnapshot(this.mode, this.state, 'Перед сбросом текущего режима');
    }
    this.state = structuredClone(this.mode === 'personal' ? PERSONAL_EMPTY_DATA : DEMO_DATA);
    await this.commitToIndexedDb();
    this.notify();
  }
}

export const store = new StudyStore();

