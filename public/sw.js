// Offline-Cache: Seite zuerst aus dem Netz, alles andere zuerst aus dem Cache.
// Bei jeder neuen Version die Nummer erhöhen. Der Demo-Build macht daraus a1x-demo-vN (vite.config.ts).
const CACHE = 'a1x-v24';
// Nur eigene alte Caches löschen (gleicher Name ohne Nummer), damit Spiel und Demo sich nicht gegenseitig leeren
const OWN = CACHE.replace(/\d+$/, '');

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k.startsWith(OWN)).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});
self.addEventListener('message', (e) => {
  if (e.data && e.data.type === 'cache') {
    e.waitUntil(caches.open(CACHE).then((c) => Promise.all(e.data.urls.map((u) => c.add(u).catch(() => undefined)))));
  }
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  // Nicht-GET und ausdrücklich frische Anfragen (Update-Prüfung) gehen direkt ans Netz
  if (req.method !== 'GET' || req.cache === 'no-store') return;
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req).then((r) => r || caches.match('./'))),
    );
    return;
  }
  e.respondWith(
    caches.match(req).then(
      (hit) =>
        hit ||
        fetch(req).then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
          return res;
        }),
    ),
  );
});
