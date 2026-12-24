// Facoltativo: tenuto accanto a index.html, fa aprire l'app anche senza rete.
const CACHE = 'palestra-app';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.add(new Request('./', { cache: 'reload' }))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate') return;
  // Prima la rete (per ricevere gli aggiornamenti), poi la copia salvata.
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(e.request, { signal: AbortSignal.timeout(4000) });
      if (res.ok) await cache.put('./', res.clone());
      return res;
    } catch (_) {
      return (await cache.match('./')) || Response.error();
    }
  })());
});
