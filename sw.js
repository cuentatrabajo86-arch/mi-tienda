/* Mi Tienda — Service Worker
   Estrategia: STALE-WHILE-REVALIDATE.
   Sirve al instante desde caché (POS nunca espera la red)
   y actualiza el código en segundo plano desde GitHub Pages. */
const CACHE = 'mi-tienda-v52';

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(cacheado => {
      const actualizar = fetch(e.request).then(resp => {
        if (resp && resp.ok){
          const copia = resp.clone();
          caches.open(CACHE).then(c => c.put(e.request, copia)).catch(() => {});
        }
        return resp;
      }).catch(() => cacheado);
      /* Caché al instante si existe; si no, espera la red */
      return cacheado || actualizar;
    })
  );
});
