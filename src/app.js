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

function sameNavigationView(a,b) {
  if (a.tab!==b.tab) return false;
  if (b.tab==='subject') return a.subjectId===b.subjectId && a.subTab===b.subTab &&
    a.options.finalTest?.id===b.options.finalTest?.id &&
    (b.subTab!=='notes' || (a.options.noteId ?? null)===(b.options.noteId ?? null));
  if (b.tab==='trainers') return a.options.subjectId===b.options.subjectId &&
    a.options.homeWarmup===b.options.homeWarmup;
  if (b.tab==='review') {
    const keys=['subjectId','draft','cards','plannedCards','quickCards','warmup','drill','shortDrill'];
    return keys.every(key=>a.options[key]===b.options[key]);
  }
  return true;
}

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

    this.timer = {active:false,intervalId:null};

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
    store.subscribe((_, background) => {
      const entry=this.topicEntry;
      this.topicEntry=null;
      this.render(background,background ? null : entry);
    });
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
    const previous=this.route;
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
    this.renderNavigation(previous);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  openSubject(subjectId, subTab = 'plan', options = {}) {
    const previous=this.route;
    store.state.profile.lastSubjectId = subjectId;
    store.save(true);
    this.route = {
      tab: 'subject',
      subjectId,
      subTab,
      options
    };
    if(!this.renderNavigation(previous)) window.scrollTo({ top: 0, behavior: 'instant' });
  }

  renderNavigation(previous) {
    const changed=!sameNavigationView(previous,this.route) && !!this.root.querySelector('#view-root');
    const sameNotesTopic=changed && previous.tab==='subject' && this.route.tab==='subject' &&
      previous.subjectId===this.route.subjectId && previous.subTab==='notes' && this.route.subTab==='notes';
    const entry=!changed ? null : sameNotesTopic
      ? {kind:'notebook',previousNoteId:previous.options.noteId ?? null}
      : {kind:'route'};
    return this.render(false,entry);
  }

  showScreenEntry(stage, copy, kind, direction=1, front=null) {
    // Animate a viewport-sized painted layer, not a document-sized note, its
    // controls, or a duplicate DOM. Navigation and focus always stay live.
    this.stopScreenEntry?.();
    const motion=window.matchMedia?.('(prefers-reduced-motion: no-preference)');
    if (!stage?.isConnected || !motion?.matches) return;
    const focusFront=front?.isConnected && front===document.activeElement && stage.contains(front);
    if (!focusFront && stage.contains(document.activeElement)) {
      stage=Array.from(stage.children).find(el=>!el.contains(document.activeElement) &&
        !el.hidden && !el.matches('button,input,select,textarea,nav,header,dialog,[role=tablist]'));
      if (!stage) return;
    }
    // A decorative CSS pseudo-element leaves the application's children,
    // positional selectors, focus order and accessibility tree untouched.
    const gesture=kind==='route' ? 'route' : direction<0 ? 'previous' : 'next';
    stage.dataset.focusStage=gesture;
    if (focusFront) front.dataset.focusFront='';
    // Never move a focusable element, its ancestor, or editable note text.
    const interactive='button,a,input,select,textarea,summary,[tabindex],[contenteditable]';
    if (copy && !copy.closest(interactive) && !copy.querySelector(interactive)) copy.dataset.focusCopy=gesture;
    else copy=null;
    let timer,originX,originY;
    const ended=e=>{
      if(e.target===stage && e.animationName==='focus-screen-reveal' && e.pseudoElement==='::after') finish();
    };
    const scrolled=e=>{
      if(e.target!==document || window.scrollX!==originX || window.scrollY!==originY) finish();
    };
    const finish=()=>{
      if (this.stopScreenEntry!==finish) return;
      this.stopScreenEntry=null;
      clearTimeout(timer);
      document.removeEventListener('focusin',finish,true);
      document.removeEventListener('pointerdown',finish,true);
      window.removeEventListener('scroll',scrolled,true);
      motion.removeEventListener?.('change',finish);
      stage.removeEventListener('animationend',ended);
      stage.removeEventListener('animationcancel',ended);
      stage.style.removeProperty('--focus-stage-top');
      delete stage.dataset.focusStage;
      if (focusFront) delete front.dataset.focusFront;
      if (copy) delete copy.dataset.focusCopy;
    };
    this.stopScreenEntry=finish;
    document.addEventListener('focusin',finish,true);
    document.addEventListener('pointerdown',finish,true);
    motion.addEventListener?.('change',finish);
    stage.addEventListener('animationend',ended);
    stage.addEventListener('animationcancel',ended);
    requestAnimationFrame(()=>{
      if(this.stopScreenEntry!==finish) return;
      originX=window.scrollX; originY=window.scrollY;
      if(originY>0) {
        const top=stage.getBoundingClientRect().top;
        if(top<0) stage.style.setProperty('--focus-stage-top',Math.floor(-top)+'px');
      }
      window.addEventListener('scroll',scrolled,{capture:true,passive:true});
    });
    timer=setTimeout(finish,420); // Also release a view removed before its first paint.
  }

  changeSubjectTopic(subjectId, topicId, direction, keyboard) {
    if (this.route.tab!=='subject' || this.route.subjectId!==subjectId) return;
    const subject=store.getSubject(subjectId);
    if (!subject?.topics.some(t=>t.id===topicId) || store.getActiveTopic(subjectId)?.id===topicId) return;
    // A selected notebook belongs to the old topic only.
    if (this.route.subTab==='notes') this.route={...this.route,options:{}};
    const entry={kind:'topic',direction,keyboard};
    this.topicEntry=entry;
    try {
      // The store notifies synchronously. Only this explicit arrow change
      // receives the cue; the save and later background redraws are unchanged.
      store.setActiveTopic(subjectId,topicId);
    } finally {
      if (this.topicEntry===entry) this.topicEntry=null;
    }
  }

  startFocusTimer(minutes = 25, subjectId = null) {
    const durationMs=minutes*60000;
    if (!Number.isFinite(durationMs) || durationMs<=0) return;
    if (store.busy) return showToast('Дождитесь сохранения, прежде чем запускать таймер.');
    if (this.focusTimerIsCurrent(this.timer)) {
      if (!confirm('Завершить текущую сессию и запустить новую?') || !this.finishFocusTimer()) return;
    }
    const sid=subjectId || this.route.subjectId || store.getSubjects()[0]?.id;
    const subj=store.getSubject(sid);
    const now=Date.now();
    const timer={
      active:true, paused:false, mode:store.mode, workspace:store.workspace, oge:store.isOge,
      subjectId:sid, subjectName:subj?.shortName || subj?.name || 'Фокус',
      durationMs, remainingMs:durationMs, remainingSeconds:Math.ceil(durationMs/1000),
      endsAt:now+durationMs, lastClockAt:now, intervalId:null
    };
    this.timer=timer;
    timer.intervalId=setInterval(()=>this.tickTimer(timer),1000);
    showToast(`Фокус ${minutes} мин · ${timer.subjectName}`);
    this.renderFocusIsland();
  }

  clearFocusTimer(timer=this.timer) {
    if (timer!==this.timer || !timer.active) return false;
    if (timer.intervalId!=null) clearInterval(timer.intervalId);
    timer.active=false;
    timer.intervalId=null;
    timer.workspace=null;
    if (this.islandRoot) this.islandRoot.innerHTML='';
    return true;
  }

  focusTimerIsCurrent(timer) {
    if (timer!==this.timer || !timer.active) return false;
    if (timer.mode===store.mode && timer.workspace===store.workspace) return true;
    this.clearFocusTimer(timer);
    showToast('Таймер остановлен: открыты другие учебные данные. Минуты не перенесены.');
    return false;
  }

  updateFocusClock(timer,now=Date.now()) {
    if (timer.paused) return;
    // Keep time already counted if the system clock moves backwards.
    if (now<timer.lastClockAt) timer.endsAt=now+timer.remainingMs;
    timer.lastClockAt=now;
    timer.remainingMs=Math.max(0,Math.min(timer.remainingMs,timer.durationMs,timer.endsAt-now));
    timer.remainingSeconds=Math.ceil(timer.remainingMs/1000);
  }

  tickTimer(timer=this.timer) {
    if (!this.focusTimerIsCurrent(timer) || timer.paused) return;
    this.updateFocusClock(timer);
    if (!timer.remainingMs) {
      this.finishFocusTimer(true,timer);
      return;
    }
    this.renderFocusIsland();
  }

  togglePauseTimer(timer=this.timer) {
    if (!this.focusTimerIsCurrent(timer)) return;
    const now=Date.now();
    if (timer.paused) {
      timer.endsAt=now+timer.remainingMs;
      timer.lastClockAt=now;
    } else {
      this.updateFocusClock(timer,now);
      if (!timer.remainingMs) return this.finishFocusTimer(false,timer);
    }
    timer.paused=!timer.paused;
    this.renderFocusIsland();
  }

  finishFocusTimer(automatic=false,timer=this.timer) {
    if (!this.focusTimerIsCurrent(timer)) return false;
    this.updateFocusClock(timer);
    if (store.busy) {
      // The current interval retries automatic completion after the transaction.
      if (automatic) this.renderFocusIsland();
      else showToast('Идёт сохранение данных. Нажмите «Стоп» ещё раз, когда оно закончится.');
      return false;
    }
    const elapsedMin=Math.floor((timer.durationMs-timer.remainingMs)/60000);
    this.clearFocusTimer(timer); // A later click or old interval cannot save it again.
    if (elapsedMin>=1) {
      store.logFocusSession(timer.subjectId,elapsedMin,timer.oge);
      showToast(`Записано +${elapsedMin} мин чистого фокуса`);
    } else if (!timer.remainingMs) {
      showToast('Фокус-сессия завершена!');
    }
    return true;
  }

  renderFocusIsland() {
    if (!this.islandRoot) return;
    const timer=this.timer;
    if (!this.focusTimerIsCurrent(timer)) {
      this.islandRoot.innerHTML='';
      return;
    }

    const mm = String(Math.floor(timer.remainingSeconds / 60)).padStart(2,'0');
    const ss = String(timer.remainingSeconds % 60).padStart(2,'0');
    const clock = this.islandRoot.querySelector('#focus-clock');
    if (clock) {
      clock.textContent = mm + ':' + ss;
      this.islandRoot.querySelector('.island-dot').classList.toggle('paused',timer.paused);
      this.islandRoot.querySelector('#isl-pause').textContent=timer.paused?'Старт':'Пауза';
      this.islandRoot.querySelector('#focus-subject').textContent=timer.subjectName;
      return;
    }

    this.islandRoot.innerHTML = `
      <div class="focus-island-wrap">
        <div class="focus-island">
          <span class="island-dot ${timer.paused?'paused':''}"></span>
          <span id="focus-subject">${escapeHtml(timer.subjectName)}</span>
          <span id="focus-clock" class="tabular" style="font-family:var(--font-mono); font-size:13.5px;">${mm}:${ss}</span>
          <button class="island-btn" id="isl-pause">${timer.paused?'Старт':'Пауза'}</button>
          <button class="island-btn" id="isl-stop">Стоп</button>
        </div>
      </div>
    `;

    this.islandRoot.querySelector('#isl-pause').onclick=()=>this.togglePauseTimer(timer);
    this.islandRoot.querySelector('#isl-stop').onclick=()=>this.finishFocusTimer(false,timer);
  }

  render(background = false, entry = '') {
    this.stopScreenEntry?.();
    let stage = accountStage();
    if (stage === 'ready' && store.mode === 'personal' && !store.workspace.student?.name) stage = 'profile';
    if (stage !== 'ready') {
      this.clearFocusTimer();
      if (this.root.dataset.welcome === stage && !background) return;
      document.getElementById('modal-root').replaceChildren();
      this.root.dataset.welcome = stage;
      renderWelcome(this.root, stage);
      return;
    }
    this.focusTimerIsCurrent(this.timer);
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
      changeSubjectTopic: (sid, tid, dir, keyboard) => this.changeSubjectTopic(sid,tid,dir,keyboard),
      noteModeEntry: (surface,direction) => this.showScreenEntry(surface,null,'mode',direction),
      startFocusTimer: (mins, sid) => this.startFocusTimer(mins, sid)
    };

    this.root.innerHTML = `
      <main id="view-root" style="flex:1;"></main>
      <div class="ios-tabbar">
        <div class="sync-strip"><span role="status"></span><button hidden>Обновить</button></div>
        <nav class="ios-tabbar-inner" aria-label="Основная навигация">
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
        </nav>
      </div>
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

    const searchLanding=viewMount.querySelector('#editor-canvas[data-note-search-landing]');
    if(searchLanding) delete searchLanding.dataset.noteSearchLanding;
    if (entry && !searchLanding && viewMount.isConnected) {
      const topicSwitch=entry.kind==='topic';
      const notes=this.route.tab==='subject' && this.route.subTab==='notes';
      const page=viewMount.querySelector(':scope > .page-container:not([data-review-session],[data-review-complete])');
      if (topicSwitch && entry.keyboard &&
          (!document.activeElement || document.activeElement===document.body || document.activeElement===document.documentElement)) {
        const first=entry.direction<0?'prev':'next';
        const second=first==='prev'?'next':'prev';
        const arrow=viewMount.querySelector('#btn-'+first+'-topic:not(:disabled)') ||
          viewMount.querySelector('#btn-'+second+'-topic:not(:disabled)');
        arrow?.focus({preventScroll:true});
      }
      const surface=topicSwitch || notes ? page?.querySelector('#subject-tab-mount') : page;
      const copy=topicSwitch || notes ? page?.querySelector('.topic-motion-copy,.empty-state > .empty-icon + div')
        : page?.querySelector('.large-title,h1,h2,.topic-motion-copy');
      if (entry.kind==='notebook' && notes) {
        // Subject has now resolved valid IDs and implicit single-note routes.
        // Reopening the exact same surface is not a transition.
        const noteId=this.route.options.noteId ?? null;
        if (noteId!==entry.previousNoteId) {
          const list=surface?.querySelector('.topic-notes-list');
          const work=surface?.querySelector('.nb-work');
          // On new empty notes the caret can already be live; reveal the
          // controls instead of drawing over the caret or masking keystrokes.
          const area=list || (work && !work.contains(document.activeElement)
            ? work : surface?.querySelector('.nb-header'));
          const title=list?.querySelector('.topic-notes-list-title');
          const front=list?.querySelector(':is([data-notebook-id],[data-notes-add]):focus');
          this.showScreenEntry(area,title,'notebook',noteId ? 1 : -1,front);
        }
      } else {
        this.showScreenEntry(surface,copy,topicSwitch?'topic':'route',entry.direction);
      }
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
      if (window.scrollY !== previousY) window.scrollTo({top:previousY, behavior:'instant'});
    }
    return !!searchLanding;
  }
}

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', () => {
    new FocusStudyApp();
  });
} else {
  new FocusStudyApp();
}
