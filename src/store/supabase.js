import { workspaceKey, mergeStudy, studyChanges } from './merge.js';
import { validateStudyData } from './db.js';
import { idb, referencedImages } from './idb.js';
import { PERSONAL_EMPTY_DATA } from './seed.js';
import { showToast } from '../utils/helpers.js';

const projectUrl = 'https://ozqjetdcpgzoeprgsjvg.supabase.co';
const publishableKey = 'sb_publishable_CBDryAK3wStCDz8Ok6HrHg_pafQFDm4';
let cloudSession = null;

async function cloudRequest(path, body, session, prefer, method) {
  const binary = body instanceof Blob;
  const headers = { apikey: publishableKey, 'Content-Type': binary ? body.type : 'application/json' };
  if (session) headers.Authorization = 'Bearer ' + session.access_token;
  if (prefer) headers.Prefer = prefer;
  const response = await fetch(projectUrl + path, {
    keepalive: path.startsWith('/auth/v1/logout'), method: method || (body ? 'POST' : 'GET'), headers, cache: 'no-store',
    body: binary ? body : JSON.stringify(body), signal: AbortSignal.timeout(30000)
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw Object.assign(new Error(error.msg || error.message || error.error || 'Ошибка Supabase ' + response.status), {status:response.status, code:error.error_code || error.code});
  }
  if (path.startsWith('/storage/') && !body) return response.blob();
  return response.status === 204 ? null : response.json();
}

const imageBucket = '/storage/v1/object/focus-study-images/';
const cloudFormat = 'focus-study-v3';

async function imageHash(blob) {
  const bytes = await crypto.subtle.digest('SHA-256', await blob.arrayBuffer());
  return Array.from(new Uint8Array(bytes), x => x.toString(16).padStart(2, '0')).join('');
}

async function makePayload(workspace, known, session) {
  const media = Object.create(null);
  for (const id of referencedImages(workspace)) {
    if (known?.[id] && /^[a-f0-9]{64}$/.test(known[id])) {
      media[id] = known[id];
      continue;
    }
    const blob = await localStore.getImage(id);
    if (!blob) throw new Error('Нет изображения ' + id);
    const hash = await imageHash(blob);
    try {
      await cloudRequest(imageBucket + session.user.id + '/' + hash, blob, session);
    } catch (error) {
      if (error.code !== 'Duplicate' && error.code !== 'KeyAlreadyExists' &&
          !/already exists/i.test(error.message)) throw error;
    }
    media[id] = hash;
  }
  return {backupFormat:cloudFormat, exportedAt:new Date().toISOString(), mode:'personal', workspace, media};
}

async function hydrateCopy(copy, session) {
  if (copy?.mode !== 'personal' || ![cloudFormat,'focus-study-idb-v2'].includes(copy.backupFormat)) {
    throw new Error('Неподдерживаемая версия копии');
  }
  validateStudyData(copy.workspace);
  if (copy.backupFormat !== cloudFormat) return copy;
  const media = Object.create(null);
  for (const id of referencedImages(copy.workspace)) {
    const hash = copy.media?.[id];
    if (!/^[a-f0-9]{64}$/.test(hash)) throw new Error('Нет ссылки на изображение');
    const blob = await localStore.getImage(id);
    if (blob && await imageHash(blob) === hash) continue;
    const url = '/storage/v1/object/authenticated/focus-study-images/' + session.user.id + '/' + hash;
    const incoming = await cloudRequest(url, undefined, session);
    if (!incoming.type.startsWith('image/') || await imageHash(incoming) !== hash) {
      throw new Error('Не удалось проверить изображение');
    }
    media[id] = incoming;
  }
  return {...copy, media};
}

const cloudKey = 'study.session.' + projectUrl;
const cloudMeta = 'study.base.' + projectUrl;
let localStore, timerCloud, liveSocket, cloudBusy = false, cloudPending = false;
let cloudStatus = '', cloudConflict = null, cloudPanel = null;
let lastSync = null;
let accessChanged, readyUser;
const deviceKeyName = 'study.browser.' + projectUrl;

// Logical screen sizes overlap across generations (https://iosref.com/res).
// Report only the candidate group, never the screen dimensions.
function approximateIPhone({width, height}, scale) {
  const size = Math.min(width,height) + 'x' + Math.max(width,height);
  const candidates = {
    '320x568':'5 / 5c / 5s / SE 1',
    '375x667':'6 / 6s / 7 / 8 / SE 2–3',
    '414x736':'6 Plus / 6s Plus / 7 Plus / 8 Plus',
    '375x812':'X / XS / 11 Pro / 12 mini / 13 mini',
    '414x896':scale === 2 ? 'XR / 11' : scale === 3 ? 'XS Max / 11 Pro Max' : null,
    '390x844':'12 / 12 Pro / 13 / 13 Pro / 14 / 16e / 17e',
    '428x926':'12 Pro Max / 13 Pro Max / 14 Plus',
    '393x852':'14 Pro / 15 / 15 Pro / 16',
    '430x932':'14 Pro Max / 15 Plus / 15 Pro Max / 16 Plus',
    '402x874':'16 Pro / 17 / 17 Pro / 18 Pro',
    '420x912':'Air',
    '440x956':'16 Pro Max / 17 Pro Max / 18 Pro Max'
  }[size];
  return candidates ? '≈ iPhone ' + candidates : null;
}

let androidModel;
async function studyPhoneModel() {
  const ua = navigator.userAgent || '';
  if (/iPhone/.test(ua)) return approximateIPhone(window.screen, window.devicePixelRatio);
  if (!/Android/.test(ua)) return null;
  if (!androidModel) {
    androidModel = (async () => {
      try {
        const hints = await navigator.userAgentData?.getHighEntropyValues?.(['model']);
        const model = hints?.model?.trim();
        if (model && model !== 'K') return model;
      } catch { /* Older browsers may still include the model in the UA. */ }
      const legacy = ua.match(/;\s*([^;()]+?)\s+Build\//)?.[1]?.trim();
      return legacy && legacy !== 'K' ? legacy : null;
    })();
  }
  return Promise.race([androidModel, new Promise(resolve => setTimeout(resolve, 300, null))]);
}

async function checkStudyDevice(session) {
  let key = localStorage.getItem(deviceKeyName);
  if (!key) {
    key = crypto.randomUUID();
    localStorage.setItem(deviceKeyName,key);
  }
  const path = '/rest/v1/rpc/focus_claim_device';
  const body = {device_key:key};
  if (!document.hidden) {
    const standalone = navigator.standalone === true ||
      window.matchMedia?.('(display-mode: standalone), (display-mode: minimal-ui), (display-mode: window-controls-overlay)').matches;
    body.launch_mode = standalone ? 'PWA' : 'Браузер';
    body.phone_model = await studyPhoneModel();
  }
  let result;
  try {
    result = await cloudRequest(path, body, session).catch(error => {
      // Older installations only accept the original one-argument RPC.
      if (body.launch_mode && error.status === 404 && error.code === 'PGRST202')
        return cloudRequest(path, {device_key:key}, session);
      throw error;
    });
  } catch (error) {
    // Pages can be updated before the SQL migration. Only tolerate a missing
    // RPC on an installation that has never seen the new endpoint.
    if (error.status === 404 && error.code === 'PGRST202' &&
        !localStorage.getItem(deviceKeyName+'.active')) return;
    throw error;
  }
  localStorage.setItem(deviceKeyName+'.active','1');
  if (result === 'ok') return;
  const reason = result === 'limit' ? 'Лимит устройств исчерпан. Попросите администратора сбросить привязку или увеличить лимит.' :
    result === 'blocked' ? 'Вход для этого аккаунта отключён администратором.' :
    result === 'reset' ? 'Привязка устройства сброшена. Войдите заново.' :
    'Сессия устройства недействительна. Войдите заново.';
  throw Object.assign(Error(reason), {code:'device_denied'});
}

export function accountStage() {
  if (!cloudSession) return 'login';
  return readyUser === cloudSession.user.id ? 'ready' : 'loading';
}

// Local UI state may be scoped to this verified account without reading credentials.
export function activeStudyAccountId() {
  return accountStage()==='ready'?cloudSession.user.id:null;
}

export function signInStudy(email, password) {
  return (async () => {
    if (localStore.idbFallbackActive) throw Error('Для входа нужен доступ к хранилищу браузера.');
    const data = await cloudRequest('/auth/v1/token?grant_type=password', {email,password});
    if (!data.access_token || !data.user?.id) throw Error('Не удалось подтвердить вход.');
    const saved = await idb.getMeta(cloudMeta);
    if (saved && saved.user !== data.user.id) {
      cloudRequest('/auth/v1/logout?scope=local', {}, data).catch(()=>{});
      throw Error('На устройстве сохранены данные другого аккаунта. Нажмите «Очистить данные на устройстве», чтобы сменить аккаунт.');
    }
    try {
      await checkStudyDevice(data);
    } catch (error) {
      cloudRequest('/auth/v1/logout?scope=local', {}, data).catch(()=>{});
      throw error;
    }
    if (!await localStore.setAppMode('personal')) throw Error('Не удалось открыть личные данные.');
    saveSession(data);
  })();
}

export function signOutStudy() {
  const session = cloudSession;
  saveSession(null);
  if (session) return cloudRequest('/auth/v1/logout?scope=local', {}, session).catch(() => {
    showToast('Выход выполнен только на этом устройстве');
  });
}

const resetKey = 'study.clearPending';

function reloadForReset(store) {
  cloudSession = null;
  clearTimeout(timerCloud);
  liveSocket?.close();
  clearTimeout(store.saveDebounceTimer);
  store.saveDebounceTimer = null;
  store.dirty = false;
  location.reload();
}

export function clearStudyDevice() {
  if (!confirm('Очистить данные «Фокуса» на этом устройстве и перейти ко входу?\n\nБудут удалены данные ЕГЭ и ОГЭ, демо, снимки, изображения и настройки во всех вкладках. Несинхронизированные изменения будут потеряны. Аккаунт и данные в облаке сохранятся.')) return;
  try {
    localStorage.setItem(resetKey, '1');
  } catch {
    alert('Не удалось начать очистку. Проверьте доступ к хранилищу браузера.');
    return;
  }
  if (cloudSession) cloudRequest('/auth/v1/logout?scope=local', {}, cloudSession).catch(()=>{});
  reloadForReset(localStore);
}

// Reload first to discard timers, editor drafts and in-flight sync. Retry an
// interrupted reset before any workspace can be loaded or migrated.
export function prepareStudyDevice(store) {
  window.addEventListener('storage', event => {
    if (event.key === resetKey && event.newValue) reloadForReset(store);
  });
  const reset = async () => {
    if (!localStorage.getItem(resetKey)) return;
    await idb.clearForSignOut();
    for (const key of Object.keys(localStorage)) {
      if (key === cloudKey || key.startsWith('study.ai.') ||
          key.startsWith('focus_ios_study_pwa_v1') ||
          (key.startsWith('focus.') && !key.startsWith('focus.install.'))) {
        localStorage.removeItem(key);
      }
    }
    localStorage.removeItem(resetKey);
    document.documentElement.dataset.appearance = 'auto';
    window.dispatchEvent(new Event('focus-appearance'));
  };
  if (localStorage.getItem(resetKey)) {
    return navigator.locks ? navigator.locks.request(resetKey, reset) : reset();
  }
}

function markCloudReady() {
  if (accountStage() !== 'loading') return;
  readyUser = cloudSession.user.id;
  accessChanged?.();
}

function cloudReport(message) {
  cloudStatus = message;
  const visible = cloudSession && localStore.mode === 'personal' ? message : '';
  if (localStore.cloudStatus !== visible) {
    localStore.cloudStatus = visible;
    localStore.onStatus?.();
  }
  cloudPanel?.();
}

function scheduleCloud(delay = 800) {
  clearTimeout(timerCloud);
  if (localStore.mode !== 'personal') liveSocket?.close();
  if (!cloudSession || !navigator.onLine) {
    liveSocket?.close();
    if (!navigator.onLine) cloudReport('Нет сети. Повторим после подключения.');
    return;
  }
  timerCloud = setTimeout(() => runCloud(), delay);
}

function saveSession(data) {
  lastSync = null;
  liveSocket?.close();
  liveSocket = null;
  cloudConflict = null;
  const previous = cloudSession?.user.id;
  if (data) localStorage.setItem(cloudKey, JSON.stringify(data));
  else localStorage.removeItem(cloudKey);
  cloudSession = data;
  if (previous !== data?.user.id) {
    readyUser = null;
    accessChanged?.();
  }
  cloudReport('');
  scheduleCloud(0);
}

export function startCloud(store, onAccess) {
  accessChanged = onAccess;
  return initializeCloud(store);
}

async function initializeCloud(store) {
  localStore = store;
  if (!projectUrl || !publishableKey.startsWith('sb_publishable_') || store.idbFallbackActive) return;
  try { cloudSession = JSON.parse(localStorage.getItem(cloudKey)); } catch {}
  if (!cloudSession?.user?.id || !cloudSession.access_token) cloudSession = null;
  if (cloudSession) {
    const saved = await idb.getMeta(cloudMeta);
    if (saved?.user === cloudSession.user.id) readyUser = saved.user;
    else if (saved) cloudSession = null;
    else await store.setAppMode('personal');
  }
  store.onLocalCommit = () => {
    cloudReport(cloudSession && store.mode === 'personal' ? (navigator.onLine ? 'Ожидает синхронизации' : 'Офлайн') : '');
    scheduleCloud();
  };
  for (const event of ['online','offline','pageshow','focus']) {
    window.addEventListener(event, () => scheduleCloud(100));
  }
  window.addEventListener('storage', e => {
    if (e.key !== cloudKey && e.key !== null) return;
    if (JSON.parse(e.newValue)?.user?.id !== cloudSession?.user.id) {
      location.reload();
      return;
    }
    lastSync = null;
    liveSocket?.close();
    cloudSession = JSON.parse(e.newValue);
    cloudConflict = null;
    cloudReport('');
    scheduleCloud();
  });
  setInterval(() => { if (!document.hidden && !cloudBusy) scheduleCloud(50); }, 45000);
  if (cloudSession) cloudReport('Проверка обновлений…');
  scheduleCloud(0);
}

function subscribeCloud(session) {
  if (liveSocket || !window.WebSocket) return;
  const socket = new WebSocket(projectUrl.replace('https:', 'wss:') +
    '/realtime/v1/websocket?apikey=' + encodeURIComponent(publishableKey) + '&vsn=1.0.0');
  liveSocket = socket;
  let pulse, ref = 1;
  socket.onopen = () => {
    socket.send(JSON.stringify({topic:'realtime:study', event:'phx_join', ref:'1', join_ref:'1',
      payload:{access_token:session.access_token, config:{private:false,
        broadcast:{ack:false,self:false}, presence:{key:''},
        postgres_changes:[{event:'*',schema:'public',table:'study_backups',
          filter:'user_id=eq.' + session.user.id}]}}}));
    pulse = setInterval(() => {
      if (socket.readyState === 1) socket.send(JSON.stringify({
        topic:'phoenix',event:'heartbeat',payload:{},ref:String(++ref)
      }));
    }, 25000);
  };
  socket.onmessage = ({data}) => {
    const msg = JSON.parse(data);
    if (msg.event === 'phx_error' || msg.payload?.status === 'error') return socket.close();
    if (msg.event === 'postgres_changes' || (msg.event === 'phx_reply' && msg.ref === '1')) scheduleCloud(100);
  };
  socket.onclose = () => {
    clearInterval(pulse);
    if (liveSocket === socket) {
      liveSocket = null;
      if (navigator.onLine) scheduleCloud(10000);
    }
  };
}

export function syncDecision(base, local, revision, empty) {
  if (!revision) return base ? 'conflict' : 'push';
  if (!base) return local === empty ? 'pull' : 'conflict';
  if (local === base.key) return revision === base.revision ? 'idle' : 'pull';
  return revision === base.revision ? 'push' : 'conflict';
}

function runCloud(choice) {
  if (navigator.locks) {
    return navigator.locks.request('focus-cloud', {ifAvailable:true}, lock => {
      if (lock) return syncWorkspace(choice);
      scheduleCloud(2000);
    });
  }
  return syncWorkspace(choice);
}

async function syncWorkspace(choice) {
  if (cloudBusy) { cloudPending = true; return; }
  const store = localStore;
  let session = cloudSession;
  if (!session || !navigator.onLine || store.dirty || store.busy) return;
  if (!choice && store.scrolling()) return scheduleCloud(650);
  const change = store.change;
  const active = () => session === cloudSession && store.mode === 'personal' &&
    !store.busy && !store.dirty && store.change === change;
  cloudBusy = true;
  try {
    if (session.expires_at * 1000 < Date.now() + 90000) {
      const updated = await cloudRequest('/auth/v1/token?grant_type=refresh_token',
        {refresh_token:session.refresh_token});
      if (session !== cloudSession) return;
      saveSession(updated);
      session = updated;
    }
    await checkStudyDevice(session);
    if (!active()) return;
    subscribeCloud(session);
    const user = session.user.id;
    const path = '/rest/v1/study_backups?user_id=eq.' + user;
    const [head] = await cloudRequest(path + '&select=revision', undefined, session);
    if (!active()) return;
    if (!choice && store.scrolling()) return scheduleCloud(650);
    const revision = head?.revision;
    const localRevision = idb.versions.get('personal');
    // Realtime echoes and polling usually return the same pair of revisions.
    if (revision && localRevision && lastSync?.user === user &&
        lastSync.revision === revision && lastSync.localRevision === localRevision &&
        lastSync.change === change && !cloudConflict) {
      if (cloudStatus !== 'Синхронизировано') cloudReport('Синхронизировано');
      return;
    }
    const saved = await idb.getMeta(cloudMeta);
    const base = saved?.user === user ? saved : null;
    if (!await idb.current('personal')) return store.refreshTab();
    if (!active()) return;
    const key = workspaceKey(store.workspace);
    let action = syncDecision(base, key, revision, workspaceKey(PERSONAL_EMPTY_DATA));
    if (saved && !base) action = 'conflict';
    const explicit = choice && cloudConflict?.user === user && cloudConflict.revision === revision && cloudConflict.key === key;
    if (explicit) action = choice;
    if (action === 'idle' && !base.media) action = 'push';
    if (action === 'idle') {
      lastSync = {user, revision, localRevision, change};
      cloudConflict = null;
      markCloudReady();
      return cloudReport('Синхронизировано');
    }

    let workspace = JSON.parse(key);
    let remote;
    let incoming;
    if (revision && (action === 'pull' || (action === 'conflict' && (!saved || base)))) {
      if (store.editing()) {
        scheduleCloud(3000);
        return cloudReport('Ожидаем завершения редактирования');
      }
      const [row] = await cloudRequest(path + '&revision=eq.' + revision + '&select=payload', undefined, session);
      if (!active()) return;
      if (!row) return scheduleCloud();
      remote = row.payload;
      validateStudyData(remote.workspace);
      if (action === 'conflict') {
        if (key === workspaceKey(remote.workspace)) action = 'pull';
        else if (base) {
          try {
            workspace = mergeStudy(JSON.parse(base.key), workspace, remote.workspace);
            action = workspaceKey(workspace) === workspaceKey(remote.workspace) ? 'pull' : 'merge';
          } catch { action = 'conflict'; }
        }
      }
      if (action === 'pull' || action === 'merge') {
        if (action === 'pull') workspace = remote.workspace;
        const sameContent = action === 'pull' && base?.media && remote.backupFormat === cloudFormat &&
          workspaceKey(remote.workspace) === key && workspaceKey(remote.media) === workspaceKey(base.media);
        if (!sameContent) incoming = await hydrateCopy(remote, session);
      }
    }
    if (!active()) return;
    if (action === 'conflict') {
      if (!cloudConflict) showToast('Версии различаются. Откройте настройки.');
      cloudConflict = {revision,key,user};
      return cloudReport('Конфликт. Выберите версию для обоих устройств.');
    }
    cloudConflict = null;
    if (incoming || action !== 'pull') cloudReport('Синхронизация…');
    if (incoming) {
      if ((!explicit && store.scrolling()) || store.editing() || key !== workspaceKey(store.workspace)) return scheduleCloud(1500);
      await store.restoreCloudBackup({...incoming, workspace}, explicit || !base);
      if (!active()) return;
      workspace = structuredClone(store.workspace);
    }
    let next = revision;
    let media = remote?.backupFormat === cloudFormat ? remote.media : {};
    if (action !== 'pull') {
      const previous = remote || (base?.revision === revision && base?.media ? {
        workspace:JSON.parse(base.key), media:base.media, backupFormat:cloudFormat
      } : null);
      const known = previous?.backupFormat === cloudFormat ? previous.media : base?.media;
      const payload = await makePayload(workspace, known, session);
      if (!active() || !await idb.current('personal') || !active()) return scheduleCloud();
      media = payload.media;
      if (previous && revision && previous.backupFormat === cloudFormat) {
        const changes = studyChanges(previous, payload);
        next = await cloudRequest('/rest/v1/rpc/study_patch', {expected:revision, changes}, session);
      } else {
        const url = revision ? path + '&revision=eq.' + revision + '&select=revision'
          : '/rest/v1/study_backups?select=revision';
        const [row] = await cloudRequest(url, {user_id:user,payload}, session,
          'return=representation', revision ? 'PATCH' : 'POST');
        next = row?.revision;
      }
      if (!next) return scheduleCloud(100);
    }
    if (session !== cloudSession) return;
    const syncedRevision = idb.versions.get('personal');
    const syncedMedia = action === 'pull' && remote.backupFormat !== cloudFormat ? null : media;
    await idb.setMeta(cloudMeta, {user, revision:next, key:workspaceKey(workspace), media:syncedMedia});
    if (active()) markCloudReady();
    if (active() && syncedMedia) lastSync = {user, revision:next, localRevision:syncedRevision, change};
    if (active()) cloudReport('Синхронизировано');
    else scheduleCloud();
  } catch (error) {
    if (session !== cloudSession) return;
    if (error.code === 'device_denied') {
      signOutStudy();
      showToast(error.message);
      return;
    }
    if (error.status === 401 || ['refresh_token_not_found','refresh_token_already_used','session_not_found','session_expired','invalid_grant'].includes(error.code)) {
      saveSession(null);
      return cloudReport('Войдите снова');
    }
    if (!active()) return;
    cloudReport('Обмен приостановлен. ' + error.message);
    scheduleCloud(error.status === 409 ? 500 : 15000);
  } finally {
    cloudBusy = false;
    if (cloudPending) { cloudPending = false; scheduleCloud(200); }
  }
}

export function mountSupabase(root, store, onSessionChange) {
  let lastSession = cloudSession;
  onSessionChange?.();
  const loading = accountStage() === 'loading';
  root.innerHTML = (loading ? '' : '<h2 class="section-title">Синхронизация · Supabase</h2>') +
    '<p role="status" style="font-size:14px;margin:12px 0 4px;overflow-wrap:anywhere"></p>' +
    '<p class="cloud-detail" style="font-size:14px;margin:0 0 12px;overflow-wrap:anywhere"></p>' +
    '<form style="display:grid;gap:10px"></form>';
  const status = root.querySelector('p');
  const form = root.querySelector('form');
  if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(projectUrl) ||
      !publishableKey.startsWith('sb_publishable_')) {
    status.textContent = 'Для подключения укажите Project URL и Publishable key в src/store/supabase.js и выполните supabase/setup.sql.';
    return;
  }
  if (store.idbFallbackActive) {
    status.textContent = 'Для синхронизации нужен IndexedDB';
    return;
  }
  let formKey;
  function draw() {
    if (!root.isConnected) return;
    if (lastSession !== cloudSession) {
      lastSession = cloudSession;
      onSessionChange?.();
    }
    const personal = store.mode === 'personal';
    const button = (action, label) => '<button class="btn btn-soft" value="' + action + '">' + label + '</button>';
    const text = cloudStatus || (loading ? 'Проверяем сохранённые данные…' : cloudSession && personal ? 'Синхронизация включена' : '');
    const detail = root.querySelector('.cloud-detail');
    const info = [cloudSession?.user.email,
      personal ? 'После входа личные данные и изображения синхронизируются автоматически. Обычный выход сохраняет данные на устройстве. Для смены аккаунта выберите выход с очисткой.' :
        'Для синхронизации выключите тестовый режим.'].filter(Boolean).join(' · ');
    if (status.textContent !== text) status.textContent = text;
    if (loading) detail.textContent = cloudSession?.user.email || '';
    else if (detail.textContent !== info) detail.textContent = info;
    const key = [personal, cloudSession?.user.id, Boolean(cloudConflict), Boolean(cloudConflict?.revision)].join('/');
    if (formKey === key) return;
    formKey = key;
    if (!cloudSession || history.dataset.owner !== cloudSession.user.id) history.replaceChildren();
    history.dataset.owner = cloudSession?.user.id || '';
    form.innerHTML = !cloudSession ? '' :
      (personal ? (cloudConflict ? button('push', 'Оставить данные устройства') +
        (cloudConflict.revision ? button('pull', 'Загрузить из облака') : '') :
        loading ? button('sync', 'Проверить ещё раз') :
        button('sync', 'Проверить обновления') + button('history', 'История версий')) : '') + button('logout', 'Выйти') +
      button('clear', 'Выйти и очистить данные');
  }
  const history = document.createElement('div');
  root.append(history);
  async function showHistory(session) {
    const rows = await cloudRequest('/rest/v1/study_history?select=revision,saved_at&order=saved_at.desc&limit=2', undefined, session);
    if (session !== cloudSession || !root.isConnected) return;
    history.textContent = rows.length ? '' : 'История появится после следующего изменения.';
    for (const row of rows) {
      const btn = document.createElement('button');
      btn.className = 'btn btn-soft btn-sm';
      btn.style.marginTop = '8px';
      btn.textContent = 'До ' + new Date(row.saved_at).toLocaleString('ru-RU');
      btn.onclick = async () => {
        if (!confirm('Восстановить эту версию на всех устройствах? Сначала создадим локальный снимок.')) return;
        const key = workspaceKey(store.workspace);
        try {
          const [item] = await cloudRequest('/rest/v1/study_history?select=payload&revision=eq.' + row.revision + '&limit=1', undefined, session);
          if (!item) throw new Error('Снимок устарел');
          const copy = await hydrateCopy(item.payload, session);
          if (cloudBusy || session !== cloudSession || !root.isConnected || store.dirty ||
              workspaceKey(store.workspace) !== key || cloudConflict) throw new Error('Проверьте синхронизацию и повторите');
          await store.replaceWorkspace(copy, 'Перед откатом облачной версии');
          showToast('Версия восстановлена');
        } catch (error) { showToast(error.message); }
      };
      history.append(btn);
    }
  }
  cloudPanel = draw;
  form.onsubmit = async event => {
    event.preventDefault();
    const action = event.submitter?.value || 'sync';
    if (action === 'clear') return clearStudyDevice();
    form.querySelectorAll('button').forEach(b => b.disabled = true);
    status.textContent = 'Подождите…';
    try {
      const session = cloudSession;
      if (!session) return;
      if (action === 'logout') {
        await signOutStudy();
      } else if (action === 'history') {
        if (history.childNodes.length) history.replaceChildren();
        else await showHistory(session);
      } else if (action === 'sync') {
        await runCloud();
      } else if (confirm(action === 'push' ?
        'Заменить облачные данные аккаунта ' + session.user.email + ' данными устройства? Облачная версия будет потеряна.' :
        'Заменить данные устройства облачной версией? Перед заменой будет создан локальный снимок.')) {
        await runCloud(action);
      }
    } catch (error) {
      cloudReport(error.message);
    } finally {
      form.querySelectorAll('button').forEach(button => button.disabled = false);
      if (!cloudSession) form.reset();
      draw();
    }
  };
  draw();
}

function localStudyAI() { return location.origin === 'http://localhost:8080'; }

function studyModelKey() {
  const scope = localStudyAI() ? 'local' : projectUrl + '.' + cloudSession?.user.id;
  localStorage.removeItem('study.ai.model.' + scope);
  return 'study.ai.proxyapi.' + scope;
}

export function getStudyModel() {
  try { return localStorage.getItem(studyModelKey()) || ''; }
  catch { return ''; }
}

export function setStudyModel(model) {
  localStorage.setItem(studyModelKey(), model);
}

export function requestStudyModels(signal) {
  const timeout = AbortSignal.timeout(15000);
  return sendStudyRequest({action:'models'}, signal ? AbortSignal.any([signal, timeout]) : timeout);
}

export function requestStudyAI(prompt, signal, image) {
  // Always send an explicit ID so an outdated server cannot use its own default.
  const saved = getStudyModel();
  const choice = saved ? Promise.resolve(saved) : requestStudyModels(signal).then(data => data.defaultModel);
  return choice.then(model => {
    if (!model) throw Error('Выберите доступную модель в настройках.');
    return sendStudyRequest({prompt, image, model}, signal);
  }).then(data => data.content);
}

async function sendStudyRequest(body, signal) {
  const local = localStudyAI();
  if (!navigator.onLine) throw Error('Для генерации нужен интернет.');
  if (!local && !cloudSession?.access_token) throw Error('Войдите в Supabase через настройки или запустите «Фокус» на ПК с ИИ.');
  const headers = {'Content-Type':'application/json'};
  if (!local) Object.assign(headers,{apikey:publishableKey,Authorization:'Bearer '+cloudSession.access_token});
  let response;
  try {
    response = await fetch(local ? '/api/generate' : projectUrl+'/functions/v1/generate',{
      method:'POST',headers,body:JSON.stringify(body),signal:AbortSignal.any([signal,AbortSignal.timeout(250000)]),
      cache:'no-store',redirect:'error'
    });
  } catch { throw Error('Проверьте интернет и доступность сервера генерации.'); }
  const data = await response.json().catch(()=>null);
  if (body.action === 'models' && response.ok && !data?.error &&
      (data?.provider !== 'proxyapi' || !Array.isArray(data?.models))) {
    throw Error(local ? 'Перезапустите обновлённый сервер с ИИ.' : 'Обновите функцию generate в Supabase.');
  }
  if (!response.ok || data?.error || (!body.action && !data?.content)) throw Error(data?.error || (local ?
    'Откройте приложение через «Запустить с ИИ.cmd».' : 'Проверьте вход в аккаунт и публикацию функции generate.'));
  return data;
}
