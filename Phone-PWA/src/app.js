import { store } from './store/db.js';
import { ICONS, escapeHtml, showToast } from './utils/helpers.js';
import { renderHomeView } from './views/home.js';
import { renderSubjectView } from './views/subject.js';
import { renderMocksView } from './views/mocks.js';
import { renderScheduleView } from './views/schedule.js';
import { renderSettingsView } from './views/settings.js';

import { startCloud } from './store/supabase.js';

class FocusStudyApp {
  constructor() {
    this.root = document.getElementById('app');
    this.islandRoot = document.getElementById('focus-island-root');

    this.route = {
      tab: 'home', // 'home' | 'subject' | 'mocks' | 'schedule' | 'settings'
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
    await store.init();
    startCloud(store);
    this.route.subjectId =
      store.state.profile.lastSubjectId || store.getSubjects()[0]?.id || 'russian';
    store.subscribe(() => this.render());
    this.registerServiceWorker();
    this.render();
  }

  registerServiceWorker() {
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  navigate(tab) {
    if (tab === 'subject') {
      const fallback =
        store.getSubject(this.route.subjectId)?.id ||
        store.getSubject(store.state.profile.lastSubjectId)?.id ||
        store.getSubjects()[0]?.id;
      this.route = {
        tab: 'subject',
        subjectId: fallback,
        subTab: this.route.subTab || 'plan',
        options: {}
      };
    } else {
      this.route = { ...this.route, tab, options: {} };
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
    if (this.timer.intervalId) clearInterval(this.timer.intervalId);
    const sid = subjectId || this.route.subjectId || store.getSubjects()[0]?.id;

    this.timer = {
      active: true,
      paused: false,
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
    this.timer.remainingSeconds -= 1;
    if (this.timer.remainingSeconds <= 0) {
      this.finishFocusTimer(true);
      return;
    }
    this.renderFocusIsland();
  }

  togglePauseTimer() {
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
      store.logFocusSession(sid, elapsedMin);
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

    this.islandRoot.innerHTML = `
      <div class="focus-island-wrap">
        <div class="focus-island">
          <span class="island-dot ${this.timer.paused ? 'paused' : ''}"></span>
          <span>${escapeHtml(subj?.shortName || 'Фокус')}</span>
          <span class="tabular" style="font-family:var(--font-mono); font-size:13.5px;">${mm}:${ss}</span>
          <button class="island-btn" id="isl-pause">${this.timer.paused ? 'Старт' : 'Пауза'}</button>
          <button class="island-btn" id="isl-stop">Стоп</button>
        </div>
      </div>
    `;

    this.islandRoot.querySelector('#isl-pause').onclick = () => this.togglePauseTimer();
    this.islandRoot.querySelector('#isl-stop').onclick = () => this.finishFocusTimer(false);
  }

  render() {
    const mistakesCount = (store.state.mistakes || []).length;
    const navApi = {
      navigate: (t) => this.navigate(t),
      openSubject: (sid, sub, opts) => this.openSubject(sid, sub, opts),
      startFocusTimer: (mins, sid) => this.startFocusTimer(mins, sid)
    };

    this.root.innerHTML = `
      <main id="view-root" style="flex:1;"></main>
      <nav class="ios-tabbar" aria-label="Основная навигация">
        <div class="ios-tabbar-inner">
          <button class="tab-item ${this.route.tab === 'home' ? 'active' : ''}" data-nav="home">
            ${ICONS.home}
            <span>Сегодня</span>
            ${mistakesCount > 0 ? `<span class="tab-badge tabular">${mistakesCount}</span>` : ''}
          </button>
          <button class="tab-item ${this.route.tab === 'subject' ? 'active' : ''}" data-nav="subject">
            ${ICONS.book}
            <span>Обучение</span>
          </button>
          <button class="tab-item ${this.route.tab === 'mocks' ? 'active' : ''}" data-nav="mocks">
            ${ICONS.chart}
            <span>Пробники</span>
          </button>
          <button class="tab-item ${this.route.tab === 'schedule' ? 'active' : ''}" data-nav="schedule">
            ${ICONS.calendar}
            <span>Школа</span>
          </button>
          <button class="tab-item ${this.route.tab === 'settings' ? 'active' : ''}" data-nav="settings">
            ${ICONS.sliders}
            <span>Настройки</span>
          </button>
        </div>
      </nav>
    `;

    const viewMount = this.root.querySelector('#view-root');
    if (this.route.tab === 'home') {
      renderHomeView(viewMount, navApi);
    } else if (this.route.tab === 'subject') {
      renderSubjectView(viewMount, navApi, this.route);
    } else if (this.route.tab === 'mocks') {
      renderMocksView(viewMount, navApi);
    } else if (this.route.tab === 'schedule') {
      renderScheduleView(viewMount, navApi);
    } else if (this.route.tab === 'settings') {
      renderSettingsView(viewMount, navApi);
    }

    this.root.querySelectorAll('[data-nav]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.navigate(btn.getAttribute('data-nav'));
      });
    });

    this.renderFocusIsland();
  }
}

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', () => {
    new FocusStudyApp();
  });
} else {
  new FocusStudyApp();
}

