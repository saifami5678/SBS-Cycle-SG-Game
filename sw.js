// SBS Cycle! service worker: keeps the game playable offline (solo) after the first visit.
const CACHE = 'sbscycle-my34scpq';
const FILES = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url); if (url.origin !== location.origin || /\/(city-loop|get|downloads)\//.test(url.pathname) || url.pathname.endsWith('version.json')) return;   // online play traffic goes straight to the network
  if (req.mode === 'navigate') {   // network first for the page so updates arrive, cache when offline
    const net = fetch(req.url, { cache: 'no-cache' }).then(r => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put('./index.html', cp)); return r; } return caches.match('./index.html').then(h => h || r); });
    const slow = new Promise((ok, no) => setTimeout(() => caches.match('./index.html').then(h => h ? ok(h) : no()), 4000));   // slow or filtered Wi-Fi: start from the saved copy
    e.respondWith(Promise.any ? Promise.any([net, slow]).catch(() => caches.match('./index.html')) : net.catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req)));
});
