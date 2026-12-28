const CACHE = 'store-screen';

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(['./', 'deals.json']);
    const list = await (await cache.match('deals.json')).json();
    await cache.addAll(list.items.map((item) => `deals/${item.file}?v=${list.version}`));
  })());
});
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const fresh = await fetch(e.request);
      if (fresh.status === 200) {
        const copy = fresh.clone();
        await cache.delete(e.request, { ignoreSearch: true });
        await cache.put(e.request, copy);
      }
      return fresh;
    } catch {
      return (await cache.match(e.request)) ?? Response.error();
    }
  })());
});
