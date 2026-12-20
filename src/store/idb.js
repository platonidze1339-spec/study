// Надёжный транзакционный движок IndexedDB с очередью записи, медиа-блобами и авто-снапшотами
const DB_NAME = 'focus_ios_study_db';
const DB_VERSION = 2;

const STORE_META = 'meta';
const STORE_WORKSPACES = 'workspaces';
const STORE_SNAPSHOTS = 'snapshots';
const STORE_MEDIA = 'media';

const MAX_SNAPSHOTS_PER_MODE = 2;
export const SNAPSHOT_INTERVAL = 3 * 60 * 1000;

export function snapshotDue(latest, revision, now) {
  return !latest || (latest.revision !== revision &&
    now - Date.parse(latest.createdAt) >= SNAPSHOT_INTERVAL);
}

class IndexedDbEngine {
  constructor() {
    this.dbPromise = null;
    this.writeQueue = Promise.resolve();
    this.versions = new Map();
    this.savedTimes = new Map();
  }

  open() {
    if (this.dbPromise) return this.dbPromise;

    this.dbPromise = new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) {
        reject(new Error('IndexedDB не поддерживается в этом браузере'));
        return;
      }

      const req = indexedDB.open(DB_NAME, DB_VERSION);

      req.onupgradeneeded = (event) => {
        const db = event.target.result;

        if (!db.objectStoreNames.contains(STORE_META)) {
          db.createObjectStore(STORE_META, { keyPath: 'key' });
        }
        if (!db.objectStoreNames.contains(STORE_WORKSPACES)) {
          db.createObjectStore(STORE_WORKSPACES, { keyPath: 'mode' });
        }
        if (!db.objectStoreNames.contains(STORE_SNAPSHOTS)) {
          const snapStore = db.createObjectStore(STORE_SNAPSHOTS, { keyPath: 'id' });
          snapStore.createIndex('by_mode', 'mode', { unique: false });
          snapStore.createIndex('by_created', 'createdAt', { unique: false });
        }
        if (!db.objectStoreNames.contains(STORE_MEDIA)) {
          db.createObjectStore(STORE_MEDIA, { keyPath: 'id' });
        }
      };

      req.onsuccess = () => {
        const db = req.result;
        db.onversionchange = () => {
          db.close();
          this.dbPromise = null;
        };
        resolve(db);
      };

      req.onerror = () => reject(req.error || new Error('Ошибка открытия IndexedDB'));
    });

    this.dbPromise.catch(() => { this.dbPromise = null; });
    return this.dbPromise;
  }

  // Сериализованная очередь записи гарантирует отсутствие гонок транзакций при быстром вводе
  enqueueWrite(taskFn) {
    const next = this.writeQueue.then(() => taskFn());
    this.writeQueue = next.catch((err) => {
      console.error('[IDB Write Queue Error]:', err);
    });
    return next;
  }

  async clearForSignOut() {
    const db = await this.open();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(Array.from(db.objectStoreNames), 'readwrite');
      for (const name of db.objectStoreNames) tx.objectStore(name).clear();
      tx.oncomplete = resolve;
      tx.onabort = () => reject(tx.error || Error('Не удалось очистить базу'));
    });
    this.versions.clear();
    this.savedTimes.clear();
  }

  async getMeta(key) {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_META, 'readonly');
      const req = tx.objectStore(STORE_META).get(key);
      req.onsuccess = () => resolve(req.result ? req.result.value : undefined);
      tx.onabort = () => reject(tx.error || new Error('Чтение отменено'));
      req.onerror = () => reject(req.error);
    });
  }

  async setMeta(key, value) {
    return this.enqueueWrite(async () => {
      const db = await this.open();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_META, 'readwrite');
        tx.objectStore(STORE_META).put({ key, value, updatedAt: new Date().toISOString() });
        tx.oncomplete = () => resolve(true);
        tx.onabort = tx.onerror = () => reject(tx.error || new Error('Транзакция отменена'));
      });
    });
  }

  async readWorkspace(mode) {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_WORKSPACES, 'readonly');
      const req = tx.objectStore(STORE_WORKSPACES).get(mode);
      req.onsuccess = () => resolve(req.result);
      tx.onabort = () => reject(tx.error || new Error('Чтение отменено'));
      req.onerror = () => reject(req.error);
    });
  }

  async getWorkspace(mode) {
    const row = await this.readWorkspace(mode);
    this.versions.set(mode, row?.revision ?? row?.updatedAt);
    this.savedTimes.set(mode, row?.updatedAt);
    return row?.payload;
  }

  async current(mode) {
    const row = await this.readWorkspace(mode);
    return this.versions.get(mode) === (row?.revision ?? row?.updatedAt);
  }

  async saveWorkspace(mode, payload, media = null) {
    const cloned = structuredClone(payload);
    return this.enqueueWrite(async () => {
      const db = await this.open();
      return new Promise((resolve, reject) => {
        const stores = media ? [STORE_WORKSPACES, STORE_MEDIA] : [STORE_WORKSPACES];
        const tx = db.transaction(stores, 'readwrite');
        const table = tx.objectStore(STORE_WORKSPACES);
        const revision = crypto.randomUUID?.() || Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-');
        const createdAt = new Date().toISOString();
        const check = table.get(mode);
        let failure;
        check.onsuccess = () => {
          const previous = check.result?.revision ?? check.result?.updatedAt;
          if (previous !== this.versions.get(mode)) {
            failure = new DOMException('Данные изменились в другой вкладке. Сохраните JSON и обновите страницу.', 'VersionError');
            tx.abort();
            return;
          }
          try {
            if (media) {
              const images = tx.objectStore(STORE_MEDIA);
              for (const [id, blob] of Object.entries(media)) images.put({id, blob, createdAt});
            }
            table.put({mode, revision, updatedAt: createdAt, schemaVersion: 2, payload: cloned});
          } catch (error) {
            failure = error;
            tx.abort();
          }
        };
        tx.onabort = () => reject(failure || tx.error || new Error('Запись отменена'));
        tx.oncomplete = () => {
          this.versions.set(mode, revision);
          this.savedTimes.set(mode, createdAt);
          resolve(revision);
        };
      });
    });
  }

  // Reading the current revision, inserting and pruning share one transaction across tabs.
  async updateSnapshots(mode, reason = null, automatic = false) {
    return this.enqueueWrite(async () => {
      const db = await this.open();
      return new Promise((resolve, reject) => {
        const tx = db.transaction([STORE_SNAPSHOTS, STORE_WORKSPACES], 'readwrite');
        const snapshots = tx.objectStore(STORE_SNAPSHOTS);
        const workspace = tx.objectStore(STORE_WORKSPACES).get(mode);
        const records = snapshots.index('by_mode').getAll(mode);
        let id = null;
        records.onsuccess = () => {
          const rows = records.result.sort((a,b) => b.createdAt.localeCompare(a.createdAt));
          const current = workspace.result;
          const revision = current?.revision ?? current?.updatedAt;
          const now = Date.now();
          if (reason && current && (!automatic || snapshotDue(rows[0], revision, now))) {
            const payload = current.payload;
            id = 'snap_' + mode + '_' + now + '_' + Math.random().toString(36).slice(2, 8);
            const createdAt = new Date(Math.max(now, rows.length ? Date.parse(rows[0].createdAt) + 1 : 0)).toISOString();
            snapshots.add({
              id, mode, reason, revision, createdAt, payload,
              subjectsCount: (payload.subjects?.length || 0) + (payload.oge?.subjects?.length || 0),
              notesCount: Object.keys(payload.notesByTopic || {}).length + Object.keys(payload.oge?.notesByTopic || {}).length,
              mocksCount: (payload.mockExams?.length || 0) + (payload.oge?.mockExams?.length || 0)
            });
          }
          const keep = MAX_SNAPSHOTS_PER_MODE - (id ? 1 : 0);
          for (const row of rows.slice(keep)) snapshots.delete(row.id);
        };
        tx.oncomplete = () => resolve(id);
        tx.onabort = () => reject(tx.error || new Error('Не удалось обновить снимки'));
      });
    });
  }

  async listSnapshots(mode) {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_SNAPSHOTS, 'readonly');
      const idx = tx.objectStore(STORE_SNAPSHOTS).index('by_mode');
      const req = idx.getAll(mode);
      req.onsuccess = () => {
        const list = (req.result || []).map(({ payload, ...meta }) => meta);
        list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        resolve(list);
      };
      tx.onabort = () => reject(tx.error || new Error('Чтение отменено'));
      req.onerror = () => reject(req.error);
    });
  }

  async getSnapshotPayload(snapshotId) {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_SNAPSHOTS, 'readonly');
      const req = tx.objectStore(STORE_SNAPSHOTS).get(snapshotId);
      req.onsuccess = () => resolve(req.result ? req.result.payload : null);
      tx.onabort = () => reject(tx.error || new Error('Чтение отменено'));
      req.onerror = () => reject(req.error);
    });
  }

  // Медиа-хранилище для картинок (карты, графики, схемы) без переполнения JSON-состояния
  async saveMedia(id, blob) {
    return this.enqueueWrite(async () => {
      const db = await this.open();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_MEDIA, 'readwrite');
        tx.objectStore(STORE_MEDIA).put({id, blob, createdAt: new Date().toISOString()});
        tx.oncomplete = () => resolve(id);
        tx.onabort = tx.onerror = () => reject(tx.error || new Error('Транзакция отменена'));
      });
    });
  }

  async getMedia(id) {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_MEDIA, 'readonly');
      const req = tx.objectStore(STORE_MEDIA).get(id);
      req.onsuccess = () => resolve(req.result || null);
      tx.onabort = () => reject(tx.error || new Error('Чтение отменено'));
      req.onerror = () => reject(req.error);
    });
  }

  // Keep images used by either workspace or any snapshot. New drafts get a grace period.
  async pruneMedia() {
    return this.enqueueWrite(async () => {
      const db = await this.open();
      return new Promise((resolve, reject) => {
        const tx = db.transaction([STORE_MEDIA, STORE_WORKSPACES, STORE_SNAPSHOTS], 'readwrite');
        const used = new Set();
        let pending = 2;
        for (const name of [STORE_WORKSPACES, STORE_SNAPSHOTS]) {
          const req = tx.objectStore(name).openCursor();
          req.onsuccess = () => {
            const cursor = req.result;
            if (cursor) {
              for (const id of referencedImages(cursor.value.payload)) used.add(id);
              cursor.continue();
            } else if (--pending === 0) {
              const images = tx.objectStore(STORE_MEDIA).openCursor();
              images.onsuccess = () => {
                const item = images.result;
                if (!item) return;
                if (!used.has(item.key) && Date.parse(item.value.createdAt) < Date.now() - 7 * 86400000) item.delete();
                item.continue();
              };
            }
          };
        }
        tx.oncomplete = () => resolve();
        tx.onabort = tx.onerror = () => reject(tx.error || new Error('Транзакция отменена'));
      });
    });
  }

  async getStorageDiagnostics() {
    let persisted = false;
    let usageBytes = 0;
    let quotaBytes = 0;
    try {
      if (navigator.storage?.persisted) {
        persisted = await navigator.storage.persisted();
      }
      if (navigator.storage?.estimate) {
        const est = await navigator.storage.estimate();
        usageBytes = est.usage || 0;
        quotaBytes = est.quota || 0;
      }
    } catch {
      // ignore
    }
    return {
      engine: 'IndexedDB v2',
      persisted,
      usageMB: (usageBytes / (1024 * 1024)).toFixed(2),
      quotaMB: quotaBytes ? Math.round(quotaBytes / (1024 * 1024)) : null
    };
  }

  async flush() {
    await this.writeQueue;
  }
}

export const idb = new IndexedDbEngine();

// Сжатие изображения через Canvas перед сохранением в IndexedDB (оптимально для iPhone фото)
export function compressImageFileToDataUrl(file, maxDimension = 1280, quality = 0.84) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Не удалось прочитать изображение'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Неподдерживаемый формат изображения'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          const ratio = Math.min(maxDimension / width, maxDimension / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        const outType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        const dataUrl = canvas.toDataURL(outType, quality);
        resolve({ dataUrl, mimeType: outType, width, height });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function referencedImages(data) {
  const ids = new Set();
  function visit(value) {
    if (!value || typeof value !== 'object') return;
    if (typeof value.mediaId === 'string' && value.mediaId) ids.add(value.mediaId);
    for (const child of Object.values(value)) visit(child);
  }
  visit(data);
  return ids;
}

export function imageBlob(url) {
  const match = /^data:(image\/(?:png|jpeg|jpg|webp|gif|avif));base64,/i.exec(url);
  if (!match) throw new Error('Неверный формат изображения');
  const bytes = Uint8Array.from(atob(url.slice(match[0].length)), c => c.charCodeAt(0));
  if (!bytes.length) throw new Error('Пустое изображение');
  return new Blob([bytes], {type:match[1]});
}

export function imageDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}
