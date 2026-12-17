const CACHE_NAME = 'focus-study-pwa-v7';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './assets/icons/icon.svg',
  './styles/tokens.css',
  './styles/layout.css',
  './styles/components.css',
  './src/app.js',
  './src/utils/helpers.js',
  './src/utils/aiJsonParser.js',
  './src/utils/math.js',
  './src/utils/egeScale.js',
  './src/store/idb.js',
  './src/store/seed.js',
  './src/store/db.js',
  './src/store/supabase.js',
  './src/views/home.js',
  './src/views/subject.js',
  './src/views/editor.js',
  './src/views/tests.js',
  './src/views/mocks.js',
  './src/views/schedule.js',
  './src/views/settings.js',
  './content/tests/manifest.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin ||
      event.request.headers.has('authorization')) return;
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const clone = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        return response;
      })
      .catch(() => caches.match(event.request).then((cached) => cached || caches.match('./index.html')))
  );
});

