// The build replaces this block with a content hash and the complete asset list.
// assets:start
const VERSION = 'E0063625986978C43BC4';
const CORE_ASSETS = ["./assets/icons/icon-180.png","./assets/icons/icon-192.png","./assets/icons/icon-512.png","./assets/icons/icon.svg","./content/tests/AI_TEST_TEMPLATE.md","./content/tests/history/hist-kiev-01.test.js","./content/tests/history/hist-slavs-01.test.js","./content/tests/manifest.js","./content/tests/math/math-trig-01.test.js","./content/tests/russian/rus-accent-01.test.js","./content/tests/russian/rus-roots-01.test.js","./content/tests/social/soc-econ-01.test.js","./index.html","./manifest.webmanifest","./src/app.js","./src/install.js","./src/store/db.js","./src/store/idb.js","./src/store/merge.js","./src/store/seed.js","./src/store/supabase.js","./src/utils/aiJsonParser.js","./src/utils/chronology.js","./src/utils/egeScale.js","./src/utils/familyTree.js","./src/utils/fipiBlueprint.js","./src/utils/generate.js","./src/utils/helpers.js","./src/utils/historyTasks.js","./src/utils/math.js","./src/utils/noteBlocks.js","./src/utils/oge.js","./src/utils/practice.js","./src/utils/promptGuidance.js","./src/utils/studyPlan.js","./src/utils/trainerCatalog.js","./src/utils/trainerWarmups.js","./src/views/chronology.js","./src/views/editor.js","./src/views/familyTree.js","./src/views/historyLab.js","./src/views/home.js","./src/views/mocks.js","./src/views/noteAssistant.js","./src/views/noteChooser.js","./src/views/noteImage.js","./src/views/noteSearch.js","./src/views/noteTools.js","./src/views/noteViewport.js","./src/views/planOrder.js","./src/views/review.js","./src/views/schedule.js","./src/views/settings.js","./src/views/studySets.js","./src/views/subject.js","./src/views/tests.js","./src/views/welcome.js","./styles/components.css","./styles/layout.css","./styles/notebook.css","./styles/study.css","./styles/tokens.css"];
// assets:end
const PREFIX = 'focus-study:' + self.registration.scope + ':';
const CACHE_NAME = PREFIX + VERSION;
const entry = new URL('./index.html', self.registration.scope).href;
const urls = new Set(CORE_ASSETS.map(path => new URL(path, self.registration.scope).href));

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll([...urls].map(url => new Request(url, {cache:'reload'})));
  })());
});

self.addEventListener('message', event => {
  if (event.data === 'activate') event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(PREFIX) && key !== CACHE_NAME) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || request.headers.has('authorization')) return;
  const url = new URL(request.url);
  if (!url.href.startsWith(self.registration.scope)) return;
  url.search = '';
  const key = url.href === self.registration.scope ? entry : url.href;
  if (!urls.has(key)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(key);
    if (cached) return cached;
    const response = await fetch(request);
    if (response.ok) await cache.put(key, response.clone());
    return response;
  })());
});
