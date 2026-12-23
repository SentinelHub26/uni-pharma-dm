// Fonctionnement hors connexion. Réseau d'abord : la dernière version est toujours prise
// quand il y a du réseau ; la copie gardée sur le téléphone sert seulement hors connexion.
const CACHE = 'unipharma-dm-v112';
const FILES = ['./', './index.html', './manifest.webmanifest', './xlsx.full.min.js', './jspdf.umd.min.js', './jspdf.plugin.autotable.min.js',
  './icon-192-v2.png', './icon-512-v2.png', './icon-maskable-512-v2.png', './apple-touch-icon-v2.png',
  './fonts/hk-300.woff2', './fonts/hk-400.woff2', './fonts/hk-600.woff2', './fonts/hk-800.woff2'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const isPage = req.mode === 'navigate';
  e.respondWith(
    fetch(req, {cache: 'no-cache'}).then(r => {
      if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(isPage ? './index.html' : req, c)); }
      return r;
    }).catch(() => caches.match(isPage ? './index.html' : req).then(r => r || caches.match(req, {ignoreSearch: true})))
  );
});
