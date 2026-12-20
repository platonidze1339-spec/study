import { ogeSubject, ogeGrade } from '../utils/oge.js';
import { dropDrafts, studyDay } from '../utils/practice.js';
import { DEMO_DATA, PERSONAL_EMPTY_DATA } from './seed.js';
import { cleanNoteHtml, normalizeStudyGrid } from '../utils/noteBlocks.js';
import { normalizeChronology } from '../utils/chronology.js';
import { idb, SNAPSHOT_INTERVAL, compressImageFileToDataUrl, referencedImages, imageBlob, imageDataUrl } from './idb.js';
import { escapeHtml, uid } from '../utils/helpers.js';
import {
  computeNextReviewIso,
  convertPrimaryToSecondary,
  getMaxPrimaryForSubject,
  isTopicDueForReview,
  REVIEW_INTERVAL_DAYS
} from '../utils/egeScale.js';
import { CODE_TESTS } from '../../content/tests/manifest.js';

const STRIP_PREFERENCE = 'focus.showSyncStrip';
const NOTE_TOOLS_PREFERENCE = 'focus.sideNoteTools';
const LEGACY_LS_KEY = 'focus_ios_study_pwa_v1';

class StudyStore {
  constructor() {
    this.listeners = new Set();
    this.mode = 'demo'; // 'demo' (Тестовый режим) | 'personal' (Полноценный личный режим)
    this.state = structuredClone(DEMO_DATA);
    this.dirty = false;
    this.change = 0;
    this.busy = false;
    this.ready = false;
    this.showSyncStrip = false;
    this.sideNoteTools = false;
    this.saveDebounceTimer = null;
    this.lastSavedAt = null;
    this.idbFallbackActive = false;
  }

  // Keep the original workspace at the root for existing backups. Sync both
  // courses as one document, with a stable path for each course's data.
  set state(data) { this.workspace = data; }
  get state() { return this.isOge ? this.workspace.oge : this.workspace; }
  get isOge() { return this.workspace.activeExam === 'oge' && !!this.workspace.oge; }
  get examLabel() { return this.isOge ? 'ОГЭ' : 'ЕГЭ'; }

  createOgeWorkspace(subjects) {
    const data = structuredClone(PERSONAL_EMPTY_DATA);
    data.subjects = (subjects.length ? subjects : data.subjects).map(ogeSubject);
    data.profile = {...data.profile, examLabel:'ОГЭ', examDate:'', lastSubjectId:data.subjects[0].id};
    return data;
  }

  setExam(oge) {
    if (this.busy || oge === this.isOge) return;
    if (oge && !this.workspace.oge) this.workspace.oge = this.createOgeWorkspace(this.getSubjects());
    this.workspace.activeExam = oge ? 'oge' : 'ege';
    this.save(false,true);
  }

  async init() {
    if (navigator.locks) return navigator.locks.request('focus-workspace-init', () => this.load());
    return this.load();
  }

  async load() {
    try {
      this.showSyncStrip = localStorage.getItem(STRIP_PREFERENCE) === 'true';
      this.sideNoteTools = localStorage.getItem(NOTE_TOOLS_PREFERENCE) === 'true';
    }
    catch { /* Use the default if browser settings block storage. */ }
    window.addEventListener('storage', event => {
      if (event.key === STRIP_PREFERENCE) {
        this.showSyncStrip = event.newValue === 'true';
        this.onStatus?.();
      } else if (event.key === NOTE_TOOLS_PREFERENCE) {
        this.sideNoteTools = event.newValue === 'true';
        this.onStatus?.();
      }
    });
    this.requestPersistentStorage();
    this.bindLifecycleFlush();

    try {
      await idb.open();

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
      this.lastSavedAt = idb.savedTimes.get(this.mode);
    } catch (err) {
      console.warn('[Store] IndexedDB недоступна, активирован резервный контур:', err);
      this.idbFallbackActive = true;
      this.state = this.loadFallbackLocalStorage( this.mode );
    }

    this.report(this.idbFallbackActive ? 'Резервное хранилище · только текст' : 'На устройстве');
    if (!this.idbFallbackActive) {
      this.watchImages();
      for (const mode of ['demo','personal']) {
        await idb.updateSnapshots(mode).catch(error => this.report(error.message, true));
      }
      setInterval(() => this.autoSnapshot(), SNAPSHOT_INTERVAL);
      idb.pruneMedia().catch(error => console.warn(error));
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

  setSyncStrip(visible) {
    localStorage.setItem(STRIP_PREFERENCE, String(visible));
    this.showSyncStrip = visible;
    this.onStatus?.();
  }

  setSideNoteTools(enabled) {
    localStorage.setItem(NOTE_TOOLS_PREFERENCE, String(enabled));
    this.sideNoteTools = enabled;
    this.onStatus?.();
  }

  report(message, failed = false) {
    this.localStatus = message;
    this.saveFailed = failed;
    this.onStatus?.();
  }

  bindLifecycleFlush() {
    const pauseRefresh = () => { this.resumeRefreshAt = performance.now() + 500; };
    for (const event of ['scroll', 'touchstart', 'touchmove', 'touchend']) {
      window.addEventListener(event, pauseRefresh, {passive: true, capture: true});
    }
    const flush = () => {
      if (this.saveDebounceTimer) {
        clearTimeout(this.saveDebounceTimer);
        this.saveDebounceTimer = null;
        this.commitToIndexedDb();
      }
    };
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) flush();
      else this.refreshTab();
    });
    window.addEventListener('pagehide', flush);
    window.addEventListener('beforeunload', e => {
      if (this.dirty) {
        flush();
        e.preventDefault();
        e.returnValue = true;
      }
    });
    if (window.BroadcastChannel) {
      this.channel = new BroadcastChannel('focus-workspace-v2');
      this.channel.onmessage = ({data}) => {
        if (data === this.mode) this.refreshTab();
        if (data?.snapshot === this.mode) this.onSnapshots?.();
      };
    }
  }

  async refreshTab() {
    if (!this.ready || this.idbFallbackActive || this.busy || this.dirty) return;
    const mode = this.mode;
    try {
      const row = await idb.readWorkspace(mode);
      if (!row || this.mode !== mode || this.dirty || this.busy ||
          (row.revision ?? row.updatedAt) === idb.versions.get(mode)) return;
      if (this.scrolling() || this.editing()) {
        clearTimeout(this.refreshTimer);
        this.refreshTimer = setTimeout(() => this.refreshTab(), 2000);
        return;
      }
      idb.versions.set(mode, row.revision ?? row.updatedAt);
      this.state = this.mergeWithDefaults(mode === 'personal' ? PERSONAL_EMPTY_DATA : DEMO_DATA, row.payload);
      this.change++;
      this.lastSavedAt = row.updatedAt;
      this.report('Обновлено из другой вкладки');
      this.notify(true);
    } catch (error) {
      this.report(error.message, true);
    }
  }

  scrolling() {
    return performance.now() < this.resumeRefreshAt;
  }

  editing() {
    return Boolean(document.querySelector('#modal-root:not(:empty), input:focus, textarea:focus, select:focus, [contenteditable]:focus, #btn-finish-test, #test-result, [data-review-session]'));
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
    this.change++;
    this.dirty = true;
    this.report('Сохранение…');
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

  async commitToIndexedDb(attempt = 0) {
    clearTimeout(this.saveDebounceTimer);
    this.saveDebounceTimer = null;
    const mode = this.mode;
    const change = this.change;
    try {
      if (this.idbFallbackActive) {
        localStorage.setItem(`${LEGACY_LS_KEY}_${mode}`, JSON.stringify(this.workspace));
      } else {
        await idb.saveWorkspace(mode, this.workspace);
        this.channel?.postMessage(mode);
      }
    } catch (error) {
      if (this.change !== change || mode !== this.mode) return false;
      this.dirty = true;
      this.report('Не сохранено. ' + error.message, true);
      if (attempt < 2 && error.name !== 'VersionError') {
        this.saveDebounceTimer = setTimeout(() => this.commitToIndexedDb(attempt + 1), 1200 * (attempt + 1));
      }
      return false;
    }
    if (change !== this.change || mode !== this.mode) return false;
    this.dirty = false;
    this.lastSavedAt = new Date().toISOString();
    this.report(this.idbFallbackActive ? 'Резервное хранилище · только текст' : 'Сохранено на устройстве');
    this.onLocalCommit?.();
    return true;
  }

  async setAppMode(target) {
    if (this.busy || !['demo','personal'].includes(target)) return false;
    if (target === this.mode) return true;
    this.busy = true;
    try {
      if (this.dirty && !await this.commitToIndexedDb()) return false;
      const loaded = this.idbFallbackActive ? this.loadFallbackLocalStorage(target) : await idb.getWorkspace(target);
      if (!loaded) throw new Error('Не удалось загрузить данные');
      if (!this.idbFallbackActive) await idb.setMeta('activeMode', target);
      if (this.dirty) return false;
      this.mode = target;
      this.change++;
      this.lastSavedAt = idb.savedTimes.get(target);
      this.state = this.mergeWithDefaults(target === 'personal' ? PERSONAL_EMPTY_DATA : DEMO_DATA, loaded);
      this.onLocalCommit?.();
      this.notify();
      return true;
    } catch (error) {
      this.report(error.message, true);
      return false;
    } finally { this.busy = false; }
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify(background = false) {
    for (const fn of this.listeners) fn(this.state, background);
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

    if (this.isOge) {
      this.state.subjects.push(ogeSubject({id,name:name.trim(),shortName,color,softBg:color+'1C',icon,targetScore}));
      this.save(false,true);
      return id;
    }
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
    dropDrafts(this.state, d=>d.subjectId===subjectId || d.session?.questions.some(q=>q._originSubjectId===subjectId));
    this.state.subjects = this.state.subjects.filter((s) => s.id !== subjectId);
    if (this.state.profile.studySubjectId === subjectId) this.state.profile.studySubjectId = null;
    if (this.state.profile.lastSubjectId === subjectId) {
      this.state.profile.lastSubjectId = this.state.subjects[0]?.id || null;
    }
    this.save(false, true);
  }

  // --- Study Plan & Spaced Repetition ---
  selectStudySubject(subjectId) {
    if (!this.getSubject(subjectId)) return;
    this.state.profile.studySubjectId = subjectId;
    this.save(false, true);
  }

  getActiveTopic(subjectId) {
    const subj = this.getSubject(subjectId);
    if (!subj || !subj.topics.length) return null;
    return subj.topics.find((t) => t.id === subj.activeTopicId) || subj.topics[0];
  }

  setActiveTopic(subjectId, topicId, silent = false) {
    const subj = this.getSubject(subjectId);
    if (!subj?.topics.some(t => t.id === topicId)) return;
    subj.activeTopicId = topicId;
    this.state.profile.lastSubjectId = subjectId;
    this.save(silent);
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

  setReviewRequested(subjectId, topicIds, requested) {
    const ids = new Set(topicIds);
    let changed = 0;
    for (const topic of this.getSubject(subjectId)?.topics || []) {
      if (!ids.has(topic.id) || !!topic.reviewRequested === requested) continue;
      if (requested) topic.reviewRequested = true;
      else delete topic.reviewRequested;
      changed++;
    }
    if (changed) this.save(false, true);
    return changed;
  }

  markTopicReviewed(subjectId, topicId, silent = false) {
    const subj = this.getSubject(subjectId);
    const topic = subj?.topics.find((t) => t.id === topicId);
    if (!topic || (!topic.completed && !topic.reviewRequested)) return null;

    // An extra review does not complete a topic or move its scheduled date.
    if (topic.reviewRequested) {
      delete topic.reviewRequested;
      if (!isTopicDueForReview(topic)) {
        topic.lastReviewedAt = new Date().toISOString();
        this.save(silent, true);
        return null;
      }
    }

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
        const scheduled = isTopicDueForReview(topic, now);
        if (scheduled || topic.reviewRequested) {
          const overdueDays = scheduled
            ? Math.floor((now.getTime() - new Date(topic.nextReviewAt).getTime()) / 86400000)
            : 0;
          list.push({
            subject: subj,
            topic,
            stage: topic.reviewStage ?? 0,
            nextIntervalDays: scheduled
              ? REVIEW_INTERVAL_DAYS[Math.min((topic.reviewStage ?? 0) + 1, REVIEW_INTERVAL_DAYS.length - 1)]
              : null,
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
              _originTestId: tst.id,
              _originQuestionId: q.id,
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

  addTopic(subjectId, { title, module, parentId, makeActive = false, difficulty, priority }) {
    const subj = this.getSubject(subjectId);
    if (!subj || !title.trim()) return null;
    const topic = this.insertTopic(subj, { title, module, parentId, makeActive });
    if (topic) {
      if (difficulty) topic.difficulty = difficulty;
      if (priority) topic.priority = priority;
      this.save(false, true);
    }
    return topic;
  }

  insertTopic(subj, { title, module, parentId, makeActive }) {
    const parent = parentId && subj.topics.find(t => t.id === parentId && !t.parentId);
    if (parentId && !parent) return null;
    const newTopic = {
      id: uid('top'),
      module: parent?.module || module?.trim() || 'Основной план',
      ...(parent ? {parentId} : {}),
      title: title.trim(),
      completed: false
    };
    // Keep the previous/next arrows in the same order as the plan.
    const last = subj.topics.findLastIndex(t => parent
      ? t.id === parentId || t.parentId === parentId
      : t.module === newTopic.module);
    subj.topics.splice(last < 0 ? subj.topics.length : last + 1, 0, newTopic);
    if (makeActive || !subj.activeTopicId) subj.activeTopicId = newTopic.id;
    return newTopic;
  }

  importStudyPlan(subjectId, modules) {
    const subject = this.getSubject(subjectId);
    if (!subject) throw new Error('Предмет не найден.');
    const draft = { ...subject, topics: [...subject.topics] };
    const key = name => name.trim().replace(/\s+/g, ' ').toLowerCase();
    const moduleNames = new Map(draft.topics.map(t => [key(t.module), t.module]));
    for (const group of modules) {
      const module = moduleNames.get(key(group.title)) ?? group.title;
      moduleNames.set(key(module), module);
      const ensureTopic = (title, parentId = null) =>
        draft.topics.find(t => t.module === module && (t.parentId || null) === parentId &&
          key(t.title) === key(title)) || this.insertTopic(draft, { title, module, parentId });
      for (const topic of group.topics) {
        const parent = ensureTopic(topic.title);
        for (const child of topic.subtopics) ensureTopic(child, parent.id);
      }
    }
    const added = draft.topics.length - subject.topics.length;
    if (added) {
      subject.topics = draft.topics;
      subject.activeTopicId = draft.activeTopicId;
      this.save(false, true);
    }
    return added;
  }

  deleteTopic(subjectId, topicId) {
    return this.deletePlanTopics(subjectId, new Set([topicId]));
  }

  deleteModule(subjectId, module) {
    const topics = this.getSubject(subjectId)?.topics || [];
    return this.deletePlanTopics(subjectId, new Set(topics.filter(t => t.module === module).map(t => t.id)));
  }

  deletePlanTopics(subjectId, ids) {
    const subj = this.getSubject(subjectId);
    if (!subj || !subj.topics.some(t => ids.has(t.id))) return;
    dropDrafts(this.state, d=>ids.has(d.topicId) || d.session?.questions?.some(q=>ids.has(q._originTopicId)));
    subj.topics = subj.topics.filter(t => !ids.has(t.id));
    // Keep any child material accessible as independent topics.
    for (const t of subj.topics) if (ids.has(t.parentId)) delete t.parentId;
    if (ids.has(subj.activeTopicId)) {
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
          { id: uid('blk'), type: 'h1', html: escapeHtml(defaultTitle) },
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
    if (type === 'chronology') return normalizeChronology(b);
    if (['timeline','chain','columns'].includes(type)) return normalizeStudyGrid(b);
    const text = () => cleanNoteHtml(b.html ?? b.text);

    if (type === 'table') {
      if (!Array.isArray(b.rows) || !b.rows.length || !b.rows[0]?.length ||
          !b.rows.every(r => Array.isArray(r) && r.length === b.rows[0].length)) return null;
      return {
        id,
        type: 'table',
        hasHeader: b.hasHeader !== false,
        firstColAccent: b.firstColAccent !== false,
        rows: b.rows.map((row) =>
          (Array.isArray(row) ? row : []).map((cell) =>
            typeof cell === 'string'
              ? { html: cleanNoteHtml(cell), tint: '' }
              : { html: cleanNoteHtml(cell?.html ?? cell?.text), tint: ['green','rose','yellow','blue'].includes(cell?.tint) ? cell.tint : '' }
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
        html: text()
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
        html: text()
      };
    }
    return {
      id,
      type: ['h1', 'h2', 'p'].includes(type) ? type : 'p',
      highlight: ['amber','blue','rose','green','gray'].includes(b.highlight) ? b.highlight : '',
      label: String(b.label || ''),
      html: text()
    };
  }

  clearTopicNote(topicId) {
    delete this.state.notesByTopic[topicId];
    this.save(false, true);
  }

  async saveImageFromFile(file) {
    if (this.idbFallbackActive) throw new Error('Для фотографий требуется IndexedDB');
    const compressed = await compressImageFileToDataUrl(file);
    const mediaId = uid('img');
    await idb.saveMedia(mediaId, imageBlob(compressed.dataUrl));
    return mediaId;
  }

  async getImage(id) {
    const item = await idb.getMedia(id);
    return item?.blob || (item?.dataUrl ? imageBlob(item.dataUrl) : null);
  }

  watchImages() {
    const load = async img => {
      try {
        const blob = await this.getImage(img.dataset.media);
        if (!img.isConnected || !blob) return;
        const url = URL.createObjectURL(blob);
        img.onload = img.onerror = () => URL.revokeObjectURL(url);
        img.src = url;
      } catch { img.alt = 'Ошибка загрузки изображения'; }
    };
    const observer = new IntersectionObserver(entries => {
      for (const {target, isIntersecting} of entries) {
        if (isIntersecting) {
          observer.unobserve(target);
          load(target);
        }
      }
    }, {rootMargin:'300px'});
    const track = (node, add) => {
      if (node.nodeType !== 1) return;
      const images = node.matches('img[data-media]') ? [node] : node.querySelectorAll('img[data-media]');
      for (const img of images) add ? observer.observe(img) : observer.unobserve(img);
    };
    new MutationObserver(records => {
      for (const record of records) {
        record.removedNodes.forEach(n => track(n, false));
        record.addedNodes.forEach(n => track(n, true));
      }
    }).observe(document.body, {subtree:true, childList:true});
  }

  // --- Topic-Scoped Tests & FIPI Mock / Number Drill Tests ---
  isFipiTest(t) {
    return Boolean(t?.fipiKind) || t?.topicId === '__fipi__';
  }

  getTestsForTopic(subjectId, topicId) {
    return this.getTestsForTopics(subjectId, new Set([topicId]));
  }

  getTestsForModule(subjectId, topicId) {
    const topics = this.getSubject(subjectId)?.topics || [];
    const current = topics.find(t => t.id === topicId);
    if (!current) return [];
    const ids = new Set([current.id]);
    if (current.module) {
      for (const t of topics) if (t.module === current.module) ids.add(t.id);
    }
    const order = new Map([...ids].map((id, i) => [id, i]));
    return this.getTestsForTopics(subjectId, ids)
      .sort((a, b) => order.get(a.topicId) - order.get(b.topicId));
  }

  getTestsForTopics(subjectId, topicIds) {
    const matches = t => t.subjectId === subjectId && !t.studySetId && topicIds.has(t.topicId) && !this.isFipiTest(t);
    const fromCode = CODE_TESTS.filter(t => (t.examLabel || 'ЕГЭ') === this.examLabel && matches(t)).map((t) => ({ ...t, source: 'code' }));

    const fromCustom = (this.state.customTests || [])
      .filter(matches)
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

  getFipiTestsForSubject(subjectId, kindFilter = null) {
    const matchesKind = (t) => {
      if (!this.isFipiTest(t)) return false;
      if (!kindFilter) return true;
      const k = t.fipiKind || 'block_mock';
      if (kindFilter === 'variants') return k === 'full_mock' || k === 'block_mock';
      return k === kindFilter;
    };

    const fromCustom = [...(this.state.customTests || [])]
      .reverse()
      .filter((t) => t.subjectId === subjectId && matchesKind(t))
      .map((t) => ({ ...t, source: 'custom' }));

    const fromCode = CODE_TESTS.filter(
      (t) => (t.examLabel || 'ЕГЭ') === this.examLabel && t.subjectId === subjectId && matchesKind(t)
    ).map((t) => ({ ...t, source: 'code' }));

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

  appendQuestionsToCustomTest(testId, extraQuestions = []) {
    const existing = (this.state.customTests || []).find((t) => t.id === testId);
    if (!existing) throw new Error('Тест не найден');
    existing.questions = [...(existing.questions || []), ...extraQuestions];
    existing.updatedAt = new Date().toISOString();
    this.save(false, true);
    return existing;
  }

  addCustomTestFromCode(testObj, silent = false) {
    if (testObj.id && !silent) dropDrafts(this.state, d=>d.testId===testObj.id);
    const clean = {
      ...testObj,
      id: testObj.id || uid('test'),
      createdAt: new Date().toISOString()
    };
    this.state.customTests = [
      ...(this.state.customTests || []).filter((t) => t.id !== clean.id),
      clean
    ];
    this.save(silent, true);
    return clean;
  }

  deleteCustomTest(testId, silent = false) {
    dropDrafts(this.state, d=>d.testId===testId);
    this.state.customTests = (this.state.customTests || []).filter((t) => t.id !== testId);
    this.save(silent, true);
  }

  clearNumberDrills(subjectId, ids) {
    dropDrafts(this.state, d=>d.subjectId===subjectId && d.fipi && ids.has(d.testId));
    this.state.customTests = (this.state.customTests || []).filter(t =>
      t.subjectId !== subjectId || t.fipiKind !== 'number_drill' || !ids.has(t.id));
    this.save(false, true);
  }

  clearMistakes(subjectId, silent = false) {
    const mistakes = this.state.mistakes || [];
    const remaining = subjectId === null ? [] : mistakes.filter(m => m.subjectId !== subjectId);
    if (remaining.length === mistakes.length) return;
    dropDrafts(this.state, d=>d.session?.isMistakeDrill && (!subjectId || d.subjectId===subjectId ||
      d.session.questions.some(q=>q._originSubjectId===subjectId)));
    this.state.mistakes = remaining;
    this.save(silent, true);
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
      const sourceId = q._originTestId || testId;
      const key = `${sourceId}::${q._originQuestionId || q.id}`;
      const existing = this.state.mistakes.find((m) => m.key === key);
      if (!existing) {
        this.state.mistakes.unshift({
          key,
          subjectId: origSubj,
          topicId: origTop,
          testId: sourceId,
          streak: 0,
          addedAt: new Date().toISOString(),
          question: q
        });
      } else {
        existing.streak = 0;
      }
    }
    this.save(true, true);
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
    // The runner commits all streaks together with the attempt.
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

  addMockExam({ subjectId, date, source, primaryScore, componentScore, notes = '' }, silent = false) {
    const subj = this.getSubject(subjectId);
    const maxPrimary = getMaxPrimaryForSubject(subjectId, subj?.maxPrimary);
    const clampedPrimary = Math.max(0, Math.min(maxPrimary, Math.round(Number(primaryScore) || 0)));
    const secondaryScore = this.isOge ? ogeGrade(subj,clampedPrimary,componentScore)
      : convertPrimaryToSecondary(subjectId, clampedPrimary, maxPrimary);

    if (!Array.isArray(this.state.mockExams)) this.state.mockExams = [];
    const entry = {
      id: uid('mock'),
      subjectId,
      date: date || new Date().toISOString().slice(0, 10),
      source: (source || 'Вариант '+this.examLabel).trim(),
      primaryScore: clampedPrimary,
      maxPrimary,
      secondaryScore,
      ...(this.isOge && componentScore!=null ? {componentScore} : {}),
      notes: notes.trim()
    };
    this.state.mockExams.push(entry);
    this.save(silent, true);
    return entry;
  }

  deleteMockExam(mockId) {
    this.state.mockExams = (this.state.mockExams || []).filter((m) => m.id !== mockId);
    this.save(false, true);
  }

  // --- Focus Sessions ---
  logFocusSession(subjectId, minutes, oge = this.isOge) {
    if (minutes < 1) return;
    const data = oge ? this.workspace.oge : this.workspace;
    if (!data) return;
    data.focusSessions.push({
      id: uid('fs'),
      subjectId,
      minutes,
      date: studyDay()
    });
    this.save(this.editing(), true);
  }

  getTodayFocusMinutes() {
    const today = studyDay();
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
  async autoSnapshot() {
    if (this.busy || this.idbFallbackActive) return;
    try {
      if (this.dirty && !await this.commitToIndexedDb()) return;
      const mode = this.mode;
      const id = await idb.updateSnapshots(mode, 'Автоматическая копия', true);
      if (id) this.snapshotChanged(mode);
    } catch (error) {
      this.report('Ошибка снимка. ' + error.message, true);
    }
  }

  snapshotChanged(mode) {
    this.channel?.postMessage({snapshot:mode});
    if (mode === this.mode) this.onSnapshots?.();
  }

  async createManualSnapshot(reason = 'Ручная точка сохранения') {
    if (this.idbFallbackActive || (this.dirty && !await this.commitToIndexedDb())) throw new Error('Снимок недоступен');
    const mode = this.mode;
    const id = await idb.updateSnapshots(mode, reason);
    if (!id) throw new Error('Снимок недоступен');
    this.snapshotChanged(mode);
    return id;
  }

  async listSnapshots() {
    if (this.idbFallbackActive) return [];
    return idb.listSnapshots(this.mode);
  }

  async restoreSnapshot(snapshotId) {
    if (this.idbFallbackActive) return false;
    const mode = this.mode;
    const snapPayload = await idb.getSnapshotPayload(snapshotId);
    if (this.mode !== mode || !snapshotId.startsWith('snap_' + mode + '_')) throw new Error('Режим изменился');
    if (!snapPayload) throw new Error('Снапшот не найден');

    await this.replaceWorkspace({workspace:snapPayload}, 'Перед откатом снимка');
    return true;
  }

  async getDiagnostics() {
    if (this.idbFallbackActive) {
      return { engine: 'LocalStorage Fallback', persisted: false, usageMB: (new Blob([JSON.stringify(this.workspace)]).size / 1048576).toFixed(2), quotaMB: null };
    }
    return idb.getStorageDiagnostics();
  }

  async exportFullBackupJson() {
    const workspace = structuredClone(this.workspace);
    const mode = this.mode;
    const media = Object.create(null);
    const missing = [];
    for (const id of referencedImages(workspace)) {
      const blob = await this.getImage(id).catch(() => null);
      if (blob) media[id] = await imageDataUrl(blob);
      else missing.push(id);
    }
    if (missing.length) this.report('Часть изображений недоступна. Экспортирован текст.', true);
    return JSON.stringify({backupFormat:'focus-study-idb-v2', exportedAt:new Date().toISOString(),
      mode, workspace, media, missing}, null, 2);
  }

  async downloadBackup() {
    const data = await this.exportFullBackupJson();
    const url = URL.createObjectURL(new Blob([data], {type:'application/json'}));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'focus-' + this.mode + '-' + Date.now() + '.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }

  async restoreCloudBackup(copy, manual = false) {
    if (this.mode !== 'personal') throw new Error('Включите личный режим');
    await this.replaceWorkspace(copy, manual ? 'Перед восстановлением из Supabase' : null, false);
  }

  async replaceWorkspace(copy, reason, publish = true) {
    if (this.idbFallbackActive || this.busy) throw new Error('Хранилище занято или недоступно');
    this.busy = true;
    const shell = document.getElementById('app');
    const previous = shell.inert;
    shell.inert = true;
    try {
      if (this.dirty && !await this.commitToIndexedDb()) throw new Error('Сначала сохраните изменения');
      const mode = this.mode;
      validateStudyData(copy.workspace);
      const next = this.mergeWithDefaults(mode === 'personal' ? PERSONAL_EMPTY_DATA : DEMO_DATA, copy.workspace);
      const media = Object.create(null);
      for (const id of referencedImages(next)) {
        const incoming = copy.media?.[id];
        const existing = await this.getImage(id);
        if (!incoming && !existing) throw new Error('Нет изображения ' + id);
        if (incoming) {
          const blob = incoming instanceof Blob ? incoming : imageBlob(incoming);
          if (existing && await imageDataUrl(existing) !== await imageDataUrl(blob)) {
            throw new Error('Разные изображения с одним идентификатором. Восстановление отменено.');
          }
          if (!existing) media[id] = blob;
        }
      }
      if (reason) {
        await idb.updateSnapshots(mode, reason);
        this.snapshotChanged(mode);
      }
      if (this.dirty) throw new Error('Данные изменились во время восстановления');
      await idb.saveWorkspace(mode, next, media);
      this.state = next;
      if (publish) this.change++;
      this.channel?.postMessage(mode);
      this.lastSavedAt = new Date().toISOString();
      this.report('Данные восстановлены');
      if (publish) this.onLocalCommit?.();
      this.notify(!publish);
    } finally {
      this.busy = false;
      shell.inert = previous;
    }
  }

  async importFullBackupJson(rawJson) {
    const parsed = JSON.parse(rawJson);
    const workspace = parsed?.workspace || parsed;
    if (parsed?.mode && parsed.mode !== this.mode) throw new Error('Выберите режим, из которого сделана копия');
    validateStudyData(workspace);
    await this.replaceWorkspace({workspace, media:parsed.media}, 'Перед импортом JSON');
  }

  async resetCurrentWorkspace() {
    const workspace = structuredClone(this.isOge ? this.workspace :
      this.mode === 'personal' ? PERSONAL_EMPTY_DATA : DEMO_DATA);
    if (this.isOge) workspace.oge = this.createOgeWorkspace(PERSONAL_EMPTY_DATA.subjects);
    else if (this.workspace.oge) workspace.oge = this.workspace.oge;
    if (this.workspace.student) workspace.student = structuredClone(this.workspace.student);
    await this.replaceWorkspace({workspace}, 'Перед сбросом режима');
  }
}

export function validateStudyData(ws) {
  if (ws?.oge || ws?.activeExam === 'oge') {
    const data=ws.oge;
    if (!data || data.oge || data.profile?.examLabel!=='ОГЭ' ||
        !data.subjects?.every?.(s=>s?.examLabel==='ОГЭ')) throw Error('Повреждены данные ОГЭ');
    validateStudyData(data);
  }
  const valid = Array.isArray(ws?.subjects) && ws.subjects.every(s => s?.id && Array.isArray(s.topics)) &&
    ['mockExams','customTests','testAttempts','mistakes','focusSessions'].every(k => !(k in ws) || Array.isArray(ws[k])) &&
    ['profile','notesByTopic','flashcardsByTopic','schedule'].every(k => !(k in ws) ||
      (ws[k] && typeof ws[k] === 'object' && !Array.isArray(ws[k]))) &&
    Object.values(ws.notesByTopic || {}).every(note => Array.isArray(note?.blocks)) &&
    Object.values(ws.flashcardsByTopic || {}).every(Array.isArray) &&
    Object.values(ws.schedule || {}).every(Array.isArray);
  if (!valid) throw new Error('Повреждённая или несовместимая копия');
}

export const store = new StudyStore();
