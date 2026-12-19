/* مكتب ريادة — service worker (شبكة أولًا، وكاش للعمل بدون إنترنت) */
const CACHE = 'riyada-v4';
const SHELL = [
  './', './index.html', './app.html', './templates.html', './services.html', './contact.html',
  './about.html', './clients.html', './search.html', './search-index.json',
  './style.css', './site.js', './app.js', './sync.js',
  './office.js', './gate.js', './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL).catch(() => {})).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) =>
    Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
  ).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (url.pathname.includes('/storage/v1/') || url.pathname.includes('/rest/v1/') || url.pathname.includes('/auth/v1/')) return;
  e.respondWith(
    fetch(req).then((res) => {
      if (res && res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
      }
      return res;
    }).catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html')))
  );
});
