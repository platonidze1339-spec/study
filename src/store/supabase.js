import { idb } from './idb.js';
import { PERSONAL_EMPTY_DATA } from './seed.js';
import { showToast } from '../utils/helpers.js';

const projectUrl = 'https://ozqjetdcpgzoeprgsjvg.supabase.co';
const publishableKey = 'sb_publishable_CBDryAK3wStCDz8Ok6HrHg_pafQFDm4';
let cloudSession = null;

async function cloudRequest(path, body, session, prefer, method) {
  const headers = { apikey: publishableKey, 'Content-Type': 'application/json' };
  if (session) headers.Authorization = 'Bearer ' + session.access_token;
  if (prefer) headers.Prefer = prefer;
  const response = await fetch(projectUrl + path, {
    method: method || (body ? 'POST' : 'GET'), headers, cache: 'no-store',
    body: JSON.stringify(body), signal: AbortSignal.timeout(30000)
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw Object.assign(new Error(error.msg || error.message || 'Ошибка Supabase ' + response.status), {status:response.status, code:error.error_code});
  }
  return response.status === 204 ? null : response.json();
}

export function personalBackup(store) {
  if (store.mode !== 'personal') throw new Error('Включите личный режим');
  const media = Object.create(null);
  const workspace = JSON.parse(JSON.stringify(store.state, (key, value) => {
    if (key === 'mediaId' && value) {
      if (!store.mediaCache.has(value)) throw new Error('Не найдено изображение ' + value);
      media[value] = store.mediaCache.get(value);
    }
    return value;
  }));
  return { backupFormat: 'focus-study-idb-v2', exportedAt: new Date().toISOString(),
    mode: 'personal', workspace, media };
}

const cloudKey = 'study.session.' + projectUrl;
const cloudMeta = 'study.base.' + projectUrl;
let localStore, timerCloud, liveSocket, cloudBusy = false, cloudPending = false;
let cloudStatus = '', cloudConflict = null, cloudPanel = null;

function cloudReport(message) {
  cloudStatus = message;
  cloudPanel?.();
}

function scheduleCloud(delay = 800) {
  clearTimeout(timerCloud);
  if (!cloudSession || localStore.mode !== 'personal' || !navigator.onLine) {
    liveSocket?.close();
    if (!navigator.onLine) cloudReport('Нет сети. Повторим после подключения.');
    return;
  }
  timerCloud = setTimeout(() => runCloud(), delay);
}

function saveSession(data) {
  liveSocket?.close();
  liveSocket = null;
  cloudConflict = null;
  cloudSession = data;
  if (data) localStorage.setItem(cloudKey, JSON.stringify(data));
  else localStorage.removeItem(cloudKey);
  cloudReport('');
  scheduleCloud(0);
}

export function startCloud(store) {
  localStore = store;
  if (!projectUrl || !publishableKey.startsWith('sb_publishable_') || store.idbFallbackActive) return;
  try { cloudSession = JSON.parse(localStorage.getItem(cloudKey)); } catch {}
  store.onLocalCommit = () => scheduleCloud();
  for (const event of ['online','offline','pageshow','focus']) {
    window.addEventListener(event, () => scheduleCloud(100));
  }
  window.addEventListener('storage', e => {
    if (e.key !== cloudKey) return;
    liveSocket?.close();
    cloudSession = JSON.parse(e.newValue);
    cloudConflict = null;
    cloudReport('');
    scheduleCloud();
  });
  setInterval(() => { if (!document.hidden && !cloudBusy) scheduleCloud(50); }, 45000);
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

// PostgreSQL jsonb can reorder keys. Compare content independently of object order.
function workspaceKey(value) {
  return JSON.stringify(value, (_, v) => v && typeof v === 'object' && !Array.isArray(v)
    ? Object.fromEntries(Object.keys(v).sort().map(k => [k, v[k]])) : v);
}

export function syncDecision(base, local, revision, empty) {
  if (!revision) return base ? 'conflict' : 'push';
  if (!base) return local === empty ? 'pull' : 'conflict';
  if (local === base.key) return revision === base.revision ? 'idle' : 'pull';
  return revision === base.revision ? 'push' : 'conflict';
}

async function runCloud(choice) {
  if (cloudBusy) { cloudPending = true; return; }
  const store = localStore;
  let session = cloudSession;
  if (!session || store.mode !== 'personal' || !navigator.onLine) return;
  const active = () => session === cloudSession && store.mode === 'personal';
  cloudBusy = true;
  try {
    if (session.expires_at * 1000 < Date.now() + 90000) {
      const updated = await cloudRequest('/auth/v1/token?grant_type=refresh_token',
        {refresh_token:session.refresh_token});
      if (!active()) return;
      saveSession(updated);
      session = updated;
    }
    subscribeCloud(session);
    const user = session.user.id;
    const saved = await idb.getMeta(cloudMeta);
    const base = saved?.user === user ? saved : null;
    const path = '/rest/v1/study_backups?user_id=eq.' + user;
    const [head] = await cloudRequest(path + '&select=revision', undefined, session);
    if (!active()) return;
    const revision = head?.revision;
    let key = workspaceKey(store.state);
    let action = syncDecision(base, key, revision, workspaceKey(PERSONAL_EMPTY_DATA));
    if (saved && !base) action = 'conflict';
    if (choice && cloudConflict && cloudConflict.revision === revision && cloudConflict.key === key) action = choice;
    if (action === 'idle') {
      cloudConflict = null;
      return cloudReport('Синхронизировано');
    }
    if (action === 'conflict') {
      if (!cloudConflict) showToast('Синхронизация приостановлена. Выберите версию в настройках.');
      cloudConflict = {revision,key};
      return cloudReport('Версии различаются. Выберите, какие данные оставить на обоих устройствах.');
    }
    cloudConflict = null;
    cloudReport('Синхронизация…');
    let next = revision;
    if (action === 'push') {
      const payload = personalBackup(store);
      const url = revision ? path + '&revision=eq.' + revision + '&select=revision'
        : '/rest/v1/study_backups?select=revision';
      const [row] = await cloudRequest(url, {user_id:user,payload}, session,
        'return=representation', revision ? 'PATCH' : 'POST');
      if (!row) return scheduleCloud(100);
      next = row.revision;
    } else {
      const [row] = await cloudRequest(path + '&revision=eq.' + revision + '&select=payload', undefined, session);
      if (!active()) return;
      if (!row || workspaceKey(store.state) !== key) return scheduleCloud();
      const copy = row.payload;
      if (copy?.mode !== 'personal' || copy.backupFormat !== 'focus-study-idb-v2' ||
          !Array.isArray(copy.workspace?.subjects) || !copy.media || typeof copy.media !== 'object' ||
          Array.isArray(copy.media)) throw new Error('Неподдерживаемая копия');
      if (document.querySelector('#modal-root:not(:empty), input:focus, textarea:focus, [contenteditable]:focus')) {
        scheduleCloud(3000);
        return cloudReport('Обновление после завершения редактирования');
      }
      const shell = document.getElementById('app');
      shell.inert = true;
      try {
        await store.restoreCloudBackup(copy);
        key = workspaceKey(store.state);
      } finally { shell.inert = false; }
    }
    if (!active()) return;
    await idb.setMeta(cloudMeta, {user, revision:next, key});
    cloudReport('Синхронизировано');
  } catch (error) {
    if (!active()) return;
    if (error.status === 401 || error.code === 'refresh_token_not_found' || error.code === 'refresh_token_already_used') {
      saveSession(null);
      return cloudReport('Войдите снова');
    }
    cloudReport('Обмен приостановлен. ' + error.message);
    scheduleCloud(error.status === 409 ? 500 : 15000);
  } finally {
    cloudBusy = false;
    if (cloudPending) { cloudPending = false; scheduleCloud(200); }
  }
}

export function mountSupabase(root, store) {
  root.innerHTML = '<h2 class="section-title">Синхронизация · Supabase</h2>' +
    '<p role="status" style="font-size:14px;margin:12px 0;overflow-wrap:anywhere"></p>' +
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
  function draw() {
    if (!root.isConnected) return;
    const personal = store.mode === 'personal';
    const button = (action, label) => '<button class="btn btn-soft" value="' + action + '">' + label + '</button>';
    status.textContent = [cloudSession?.user.email, cloudStatus,
      personal ? 'После входа личные данные и изображения синхронизируются автоматически. Выход оставляет данные на устройстве.' :
        'Для синхронизации выключите тестовый режим.'].filter(Boolean).join(' · ');
    form.innerHTML = cloudSession ?
      (personal ? (cloudConflict ? button('push', 'Оставить данные устройства') +
        (cloudConflict.revision ? button('pull', 'Загрузить из облака') : '') :
        button('sync', 'Проверить обновления')) : '') + button('logout', 'Выйти') :
      (personal ? '<input class="ege-input" name="email" placeholder="Электронная почта" type="email" autocomplete="username" required>' +
        '<input class="ege-input" name="password" placeholder="Пароль" type="password" autocomplete="current-password" required>' +
        button('login', 'Войти и включить синхронизацию') + button('signup', 'Зарегистрироваться') : '');
  }
  cloudPanel = draw;
  form.onsubmit = async event => {
    event.preventDefault();
    const action = event.submitter?.value || 'login';
    const credentials = Object.fromEntries(new FormData(form));
    form.querySelectorAll('button').forEach(b => b.disabled = true);
    status.textContent = 'Подождите…';
    try {
      const session = cloudSession;
      if (!session) {
        const path = action === 'signup' ? 'signup' : 'token?grant_type=password';
        const data = await cloudRequest('/auth/v1/' + path, credentials);
        if (!data.access_token) return cloudReport('Подтвердите почту и войдите');
        saveSession(data);
      } else if (action === 'logout') {
        saveSession(null);
        await cloudRequest('/auth/v1/logout?scope=local', {}, session);
      } else if (action === 'sync') {
        await runCloud();
      } else if (confirm(action === 'push' ?
        'Заменить облачные данные аккаунта ' + session.user.email + ' данными устройства? Облачная версия будет потеряна.' :
        'Заменить данные устройства облачной версией? Перед заменой будет создан локальный снимок.')) {
        await runCloud(action);
      }
    } catch (error) {
      cloudReport(error.message);
    } finally { draw(); }
  };
  draw();
}
