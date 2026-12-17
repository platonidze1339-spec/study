// Надёжный транзакционный движок IndexedDB с очередью записи, медиа-блобами и авто-снапшотами
const DB_NAME = 'focus_ios_study_db';
const DB_VERSION = 2;

const STORE_META = 'meta';
const STORE_WORKSPACES = 'workspaces';
const STORE_SNAPSHOTS = 'snapshots';
const STORE_MEDIA = 'media';

const MAX_SNAPSHOTS_PER_MODE = 8;

class IndexedDbEngine {
  constructor() {
    this.dbPromise = null;
    this.writeQueue = Promise.resolve();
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

  async getMeta(key) {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_META, 'readonly');
      const req = tx.objectStore(STORE_META).get(key);
      req.onsuccess = () => resolve(req.result ? req.result.value : undefined);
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
        tx.onerror = () => reject(tx.error);
      });
    });
  }

  async getWorkspace(mode) {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_WORKSPACES, 'readonly');
      const req = tx.objectStore(STORE_WORKSPACES).get(mode);
      req.onsuccess = () => resolve(req.result ? req.result.payload : null);
      req.onerror = () => reject(req.error);
    });
  }

  async saveWorkspace(mode, payload, media = null) {
    const cloned = structuredClone(payload);
    return this.enqueueWrite(async () => {
      const db = await this.open();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(media ? [STORE_WORKSPACES, STORE_MEDIA] : STORE_WORKSPACES, 'readwrite');
        if (media) {
          const images = tx.objectStore(STORE_MEDIA);
          for (const [id, dataUrl] of Object.entries(media)) {
            images.put({ id, dataUrl, createdAt: new Date().toISOString() });
          }
        }
        tx.objectStore(STORE_WORKSPACES).put({
          mode,
          updatedAt: new Date().toISOString(),
          schemaVersion: 2,
          payload: cloned
        });
        tx.onabort = () => reject(tx.error || new Error('Запись отменена'));
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => reject(tx.error);
      });
    });
  }

  // Автоматические и ручные точки восстановления (снапшоты)
  async createSnapshot(mode, payload, reason = 'Автосохранение') {
    const cloned = structuredClone(payload);
    return this.enqueueWrite(async () => {
      const db = await this.open();
      const nowIso = new Date().toISOString();
      const snapId = `snap_${mode}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_SNAPSHOTS, 'readwrite');
        tx.objectStore(STORE_SNAPSHOTS).put({
          id: snapId,
          mode,
          reason,
          createdAt: nowIso,
          subjectsCount: Array.isArray(cloned.subjects) ? cloned.subjects.length : 0,
          notesCount: cloned.notesByTopic ? Object.keys(cloned.notesByTopic).length : 0,
          mocksCount: Array.isArray(cloned.mockExams) ? cloned.mockExams.length : 0,
          payload: cloned
        });
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => reject(tx.error);
      });

      await this.pruneOldSnapshotsInner(db, mode);
      return snapId;
    });
  }

  async pruneOldSnapshotsInner(db, mode) {
    const allForMode = await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_SNAPSHOTS, 'readonly');
      const idx = tx.objectStore(STORE_SNAPSHOTS).index('by_mode');
      const req = idx.getAll(mode);
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });

    if (allForMode.length <= MAX_SNAPSHOTS_PER_MODE) return;
    allForMode.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const toDelete = allForMode.slice(MAX_SNAPSHOTS_PER_MODE);

    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_SNAPSHOTS, 'readwrite');
      const os = tx.objectStore(STORE_SNAPSHOTS);
      for (const item of toDelete) os.delete(item.id);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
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
      req.onerror = () => reject(req.error);
    });
  }

  async getSnapshotPayload(snapshotId) {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_SNAPSHOTS, 'readonly');
      const req = tx.objectStore(STORE_SNAPSHOTS).get(snapshotId);
      req.onsuccess = () => resolve(req.result ? req.result.payload : null);
      req.onerror = () => reject(req.error);
    });
  }

  // Медиа-хранилище для картинок (карты, графики, схемы) без переполнения JSON-состояния
  async saveMedia({ id, dataUrl, mimeType = 'image/jpeg', width = 0, height = 0 }) {
    return this.enqueueWrite(async () => {
      const db = await this.open();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_MEDIA, 'readwrite');
        tx.objectStore(STORE_MEDIA).put({
          id,
          dataUrl,
          mimeType,
          width,
          height,
          createdAt: new Date().toISOString()
        });
        tx.oncomplete = () => resolve(id);
        tx.onerror = () => reject(tx.error);
      });
    });
  }

  async getMedia(id) {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_MEDIA, 'readonly');
      const req = tx.objectStore(STORE_MEDIA).get(id);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  }

  async getAllMediaMap() {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_MEDIA, 'readonly');
      const req = tx.objectStore(STORE_MEDIA).getAll();
      req.onsuccess = () => {
        const map = {};
        for (const item of req.result || []) {
          map[item.id] = item.dataUrl;
        }
        resolve(map);
      };
      req.onerror = () => reject(req.error);
    });
  }

  async restoreMediaMap(mediaMap = {}) {
    const entries = Object.entries(mediaMap);
    if (!entries.length) return;
    return this.enqueueWrite(async () => {
      const db = await this.open();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_MEDIA, 'readwrite');
        const os = tx.objectStore(STORE_MEDIA);
        for (const [id, dataUrl] of entries) {
          os.put({ id, dataUrl, createdAt: new Date().toISOString() });
        }
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => reject(tx.error);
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
