/* 四高一肾 POC service worker — offline-first app shell cache */
const CACHE = 'sgk-poc-v3';
const ASSETS = ['./', './index.html', './app.js', './manage.js', './styles/app.css', './knowledge.js', './manifest.json', './icons/icon.svg'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
  ).then(() => self.clients.claim()));
});
/* Build38: locally compiled Tailwind CSS is cached as a versioned app-shell asset. */
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (ASSETS.includes(url.pathname.replace(/.*\/(?=[^/]*$)/, './').replace('./', './')) || url.pathname.endsWith('index.html') || url.pathname.endsWith('app.js') || url.pathname.endsWith('manage.js') || url.pathname.endsWith('app.css') || url.pathname.endsWith('knowledge.js') || url.pathname.endsWith('manifest.json') || url.pathname.endsWith('icon.svg') || url.pathname === '/') {
    e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request)));
  }
});
