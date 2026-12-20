import { renderReviewView } from './views/review.js';
import { renderTrainersView } from './views/historyLab.js';
import { store } from './store/db.js';
import { ICONS, escapeHtml, showToast } from './utils/helpers.js';
import { renderHomeView } from './views/home.js';
import { renderSubjectView } from './views/subject.js';
import { renderMocksView } from './views/mocks.js';
import { renderScheduleView } from './views/schedule.js';
import { renderSettingsView } from './views/settings.js';
import { watchNoteViewport } from './views/noteViewport.js';

import { startCloud, accountStage, prepareStudyDevice } from './store/supabase.js';
import { renderWelcome } from './views/welcome.js';

class FocusStudyApp {
  constructor() {
    this.root = document.getElementById('app');
    this.islandRoot = document.getElementById('focus-island-root');

    this.route = {
      tab: 'home', // 'home' | 'subject' | 'review' | 'trainers' | 'mocks' | 'schedule' | 'settings'
      subjectId: 'russian',
      subTab: 'plan',
      options: {}
    };

    this.timer = {
      active: false,
      paused: false,
      totalSeconds: 25 * 60,
      remainingSeconds: 25 * 60,
      subjectId: null,
      intervalId: null
    };

    this.boot();
  }

  async boot() {
    try {
      await prepareStudyDevice(store);
    } catch {
      this.root.innerHTML = '<main class="card welcome"><p>Не удалось открыть хранилище для очистки. Проверьте доступ к данным сайта и повторите попытку.</p><button class="btn btn-primary">Повторить</button></main>';
      this.root.querySelector('button').onclick = () => location.reload();
      return;
    }
    await store.init();
    watchNoteViewport(this.root);
    store.onStatus = () => this.updateStatus();
    document.getElementById('retry-save').onclick = () => store.commitToIndexedDb();
    document.getElementById('rescue-json').onclick = () => store.downloadBackup().catch(e => showToast(e.message));
    this.registerServiceWorker();
    await startCloud(store, () => {
      this.route.tab = 'home';
      this.render();
    });
    this.route.subjectId =
      store.state.profile.lastSubjectId || store.getSubjects()[0]?.id || 'russian';
    store.subscribe((_, background) => this.render(background));
    this.render();
  }

  updateStatus() {
    const warning = document.getElementById('save-warning');
    warning.hidden = !store.saveFailed;
    if (store.saveFailed) warning.querySelector('span').textContent = store.localStatus;
    const strip = this.root.querySelector('.sync-strip');
    if (!strip) return;
    const toggle = document.getElementById('toggle-sync-strip');
    if (toggle) toggle.checked = store.showSyncStrip;
    const sideToggle = document.getElementById('toggle-side-note-tools');
    if (sideToggle) sideToggle.checked = store.sideNoteTools;
    const editor = this.root.querySelector('#editor-paste-zone');
    if (editor) editor.classList.toggle('editor-side', store.sideNoteTools && editor.classList.contains('nb-write'));
    const message = (store.dirty || store.saveFailed ? store.localStatus : store.cloudStatus || store.localStatus) || '';
    const problem = /ошибк|конфликт|приостанов|офлайн|нет сети/i.test(message);
    strip.hidden = !store.showSyncStrip && !this.waiting && !problem;
    strip.querySelector('span').hidden = !store.showSyncStrip && !problem;
    this.root.classList.toggle('without-sync-strip', strip.hidden);
    strip.classList.toggle('warning', problem);
    const label = strip.querySelector('span');
    const text = message.length > 65 ? 'Проверьте синхронизацию в настройках' : message;
    if (!label.hidden && label.textContent !== text) label.textContent = text;
    const button = strip.querySelector('button');
    button.hidden = !this.waiting;
    button.onclick = async () => {
      if (store.busy || store.editing()) return showToast('Завершите редактирование перед обновлением');
      if (store.dirty && !await store.commitToIndexedDb()) return;
      this.reloading = true;
      this.waiting.postMessage('activate');
    };
    const diagnostics = document.getElementById('save-diagnostics');
    if (diagnostics) {
      const time = store.lastSavedAt ? new Date(store.lastSavedAt).toLocaleTimeString('ru-RU') : '—';
      const info = 'Последняя запись на устройстве · ' + time + ' · ' + (this.offlineStatus || 'Проверяем офлайн-режим');
      if (diagnostics.textContent !== info) diagnostics.textContent = info;
    }
  }

  async registerServiceWorker() {
    if (!('serviceWorker' in navigator) || !location.protocol.startsWith('http')) {
      this.offlineStatus = 'Для офлайн-установки откройте сайт через HTTPS или localhost';
      return;
    }
    const workers = navigator.serviceWorker;
    workers.addEventListener('controllerchange', () => {
      if (this.reloading && !store.dirty) location.reload();
      else {
        this.waiting = null;
        this.updateStatus();
      }
    });
    try {
      const registration = await workers.register('./sw.js', {updateViaCache:'none'});
      const inspect = () => {
        this.waiting = registration.waiting && workers.controller ? registration.waiting : null;
        this.updateStatus();
      };
      const track = () => {
        const worker = registration.installing;
        worker?.addEventListener('statechange', () => {
          if (worker.state === 'redundant') this.offlineStatus = 'Не удалось скачать обновление';
          inspect();
        });
        inspect();
      };
      registration.addEventListener('updatefound', track);
      track();
      await workers.ready;
      this.offlineStatus = 'Офлайн-режим готов';
      inspect();
    } catch {
      this.offlineStatus = 'Офлайн-установка недоступна';
      this.updateStatus();
    }
  }

  navigate(tab, options = {}) {
    if (tab === 'subject') {
      const studying = this.route.tab === 'trainers' ? store.getSubject(this.route.options.subjectId)
        : this.route.tab === 'home' && store.getSubject(store.state.profile.studySubjectId);
      const fallback =
        studying?.id ||
        store.getSubject(this.route.subjectId)?.id ||
        store.getSubject(store.state.profile.lastSubjectId)?.id ||
        store.getSubjects()[0]?.id;
      this.route = {
        tab: 'subject',
        subjectId: fallback,
        subTab: studying && studying.id !== this.route.subjectId ? 'plan' : this.route.subTab || 'plan',
        options: {}
      };
    } else if (tab === 'trainers') {
      const subjectId = options.subjectId || (this.route.tab === 'subject' ? this.route.subjectId
        : this.route.tab === 'trainers' ? this.route.options.subjectId : undefined);
      this.route = { ...this.route, tab, options: { ...options, subjectId } };
    } else {
      this.route = { ...this.route, tab, options };
    }
    this.render();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  openSubject(subjectId, subTab = 'plan', options = {}) {
    store.state.profile.lastSubjectId = subjectId;
    store.save(true);
    this.route = {
      tab: 'subject',
      subjectId,
      subTab,
      options
    };
    this.render();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  startFocusTimer(minutes = 25, subjectId = null) {
    if (this.timer.active) {
      if (!confirm('Завершить текущую сессию и запустить новую?')) return;
      this.finishFocusTimer();
    }
    const sid = subjectId || this.route.subjectId || store.getSubjects()[0]?.id;

    this.timer = {
      active: true,
      oge: store.isOge,
      paused: false,
      endsAt: Date.now() + minutes * 60000,
      totalSeconds: minutes * 60,
      remainingSeconds: minutes * 60,
      subjectId: sid,
      intervalId: setInterval(() => this.tickTimer(), 1000)
    };

    const subj = store.getSubject(sid);
    showToast(`Фокус ${minutes} мин · ${subj?.shortName || 'Учёба'}`);
    this.renderFocusIsland();
  }

  tickTimer() {
    if (!this.timer.active || this.timer.paused) return;
    this.timer.remainingSeconds = Math.ceil((this.timer.endsAt-Date.now())/1000);
    if (this.timer.remainingSeconds <= 0) {
      this.finishFocusTimer(true);
      return;
    }
    this.renderFocusIsland();
  }

  togglePauseTimer() {
    if (this.timer.paused) this.timer.endsAt=Date.now()+this.timer.remainingSeconds*1000;
    this.timer.paused = !this.timer.paused;
    this.renderFocusIsland();
  }

  finishFocusTimer(completedFull = false) {
    if (this.timer.intervalId) clearInterval(this.timer.intervalId);
    const elapsedMin = completedFull
      ? Math.round(this.timer.totalSeconds / 60)
      : Math.floor((this.timer.totalSeconds - this.timer.remainingSeconds) / 60);

    const sid = this.timer.subjectId;
    this.timer.active = false;
    this.timer.intervalId = null;
    this.renderFocusIsland();

    if (elapsedMin >= 1) {
      store.logFocusSession(sid, elapsedMin, this.timer.oge);
      showToast(`Записано +${elapsedMin} мин чистого фокуса`);
    } else if (completedFull) {
      showToast('Фокус-сессия завершена!');
    }
  }

  renderFocusIsland() {
    if (!this.islandRoot) return;
    if (!this.timer.active) {
      this.islandRoot.innerHTML = '';
      return;
    }

    const mm = String(Math.floor(this.timer.remainingSeconds / 60)).padStart(2, '0');
    const ss = String(this.timer.remainingSeconds % 60).padStart(2, '0');
    const subj = store.getSubject(this.timer.subjectId);
    const clock = this.islandRoot.querySelector('#focus-clock');
    if (clock) {
      clock.textContent = mm + ':' + ss;
      this.islandRoot.querySelector('.island-dot').classList.toggle('paused', this.timer.paused);
      this.islandRoot.querySelector('#isl-pause').textContent = this.timer.paused ? 'Старт' : 'Пауза';
      this.islandRoot.querySelector('#focus-subject').textContent = subj?.shortName || 'Фокус';
      return;
    }

    this.islandRoot.innerHTML = `
      <div class="focus-island-wrap">
        <div class="focus-island">
          <span class="island-dot ${this.timer.paused ? 'paused' : ''}"></span>
          <span id="focus-subject">${escapeHtml(subj?.shortName || 'Фокус')}</span>
          <span id="focus-clock" class="tabular" style="font-family:var(--font-mono); font-size:13.5px;">${mm}:${ss}</span>
          <button class="island-btn" id="isl-pause">${this.timer.paused ? 'Старт' : 'Пауза'}</button>
          <button class="island-btn" id="isl-stop">Стоп</button>
        </div>
      </div>
    `;

    this.islandRoot.querySelector('#isl-pause').onclick = () => this.togglePauseTimer();
    this.islandRoot.querySelector('#isl-stop').onclick = () => this.finishFocusTimer(false);
  }

  render(background = false) {
    let stage = accountStage();
    if (stage === 'ready' && store.mode === 'personal' && !store.workspace.student?.name) stage = 'profile';
    if (stage !== 'ready') {
      if (this.root.dataset.welcome === stage && !background) return;
      clearInterval(this.timer.intervalId);
      this.timer.active = false;
      this.islandRoot.replaceChildren();
      document.getElementById('modal-root').replaceChildren();
      this.root.dataset.welcome = stage;
      renderWelcome(this.root, stage);
      return;
    }
    if (this.root.dataset.welcome) {
      delete this.root.dataset.welcome;
      this.route.subjectId = store.state.profile.lastSubjectId || store.getSubjects()[0]?.id;
      window.scrollTo(0,0);
    }
    const previousY = window.scrollY;
    const activeTab = this.route.tab === 'review' ? 'home' : this.route.tab;
    const navApi = {
      navigate: (t, opts) => this.navigate(t, opts),
      openSubject: (sid, sub, opts) => this.openSubject(sid, sub, opts),
      startFocusTimer: (mins, sid) => this.startFocusTimer(mins, sid)
    };

    this.root.innerHTML = `
      <main id="view-root" style="flex:1;"></main>
      <nav class="ios-tabbar" aria-label="Основная навигация">
        <div class="sync-strip"><span role="status"></span><button hidden>Обновить</button></div>
        <div class="ios-tabbar-inner">
          <button class="tab-item ${activeTab === 'home' ? 'active' : ''}" data-nav="home">
            ${ICONS.home}
            <span>Главная</span>
          </button>
          <button class="tab-item ${activeTab === 'subject' ? 'active' : ''}" data-nav="subject">
            ${ICONS.book}
            <span>Обучение</span>
          </button>
          <button class="tab-item ${activeTab === 'mocks' ? 'active' : ''}" data-nav="mocks">
            ${ICONS.chart}
            <span>Пробники</span>
          </button>
          <button class="tab-item ${activeTab === 'trainers' ? 'active' : ''}" data-nav="trainers">
            ${ICONS.layers}
            <span>Тренажёры</span>
          </button>
          <button class="tab-item ${activeTab === 'schedule' ? 'active' : ''}" data-nav="schedule">
            ${ICONS.calendar}
            <span>Школа</span>
          </button>
        </div>
      </nav>
    `;

    const viewMount = this.root.querySelector('#view-root');
    if (this.route.tab === 'home') {
      renderHomeView(viewMount, navApi);
    } else if (this.route.tab === 'subject') {
      renderSubjectView(viewMount, navApi, this.route);
    } else if (this.route.tab === 'review') {
      renderReviewView(viewMount,navApi,this.route.options);
    } else if (this.route.tab === 'trainers') {
      renderTrainersView(viewMount,navApi,this.route.options);
    } else if (this.route.tab === 'mocks') {
      renderMocksView(viewMount, navApi);
    } else if (this.route.tab === 'schedule') {
      renderScheduleView(viewMount, navApi);
    } else if (this.route.tab === 'settings') {
      renderSettingsView(viewMount, navApi);
    }

    this.root.querySelectorAll('[data-nav]').forEach((btn) => {
      if (btn.classList.contains('tab-item') && btn.dataset.nav===activeTab) btn.setAttribute('aria-current','page');
      btn.addEventListener('click', () => {
        this.navigate(btn.getAttribute('data-nav'));
      });
    });

    this.updateStatus();
    this.renderFocusIsland();
    if (background && viewMount.isConnected) {
      const page = viewMount.querySelector('.page-container');
      if (page) page.style.animation = 'none';
      if (window.scrollY !== previousY) window.scrollTo({top:previousY, behavior:'instant'});
    }
  }
}

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', () => {
    new FocusStudyApp();
  });
} else {
  new FocusStudyApp();
}
