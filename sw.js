/* MINHA META — service worker
   Network-first pros arquivos do próprio app (pega sempre a versão
   mais nova; cache só offline). Os dados da meta vivem na nuvem
   (Firebase) e NÃO passam por aqui. */
var CACHE_NAME = 'minha-meta-v26';
var CORE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-192.png?v=26',
  './icon-512.png?v=26',
  './icon-maskable-512.png?v=26',
  './apple-touch-icon.png?v=26',
  './fundo-dinheiro.jpg',
  './topo-minha-meta.jpg?v=26'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function (cache) { return cache.addAll(CORE_ASSETS); })
      .then(function () { return self.skipWaiting(); })
      .catch(function () { /* se algo falhar, o app segue sem cache */ })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        if (key !== CACHE_NAME) return caches.delete(key);
        return null;
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  if (event.request.method !== 'GET') return;
  var url;
  try { url = new URL(event.request.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;
  event.respondWith(
    fetch(event.request, { cache: 'no-cache' }).then(function (response) {
      if (response && response.ok) {
        var copy = response.clone();
        caches.open(CACHE_NAME).then(function (cache) {
          cache.put(event.request, copy);
        });
      }
      return response;
    }).catch(function () {
      return caches.match(event.request).then(function (cached) {
        if (cached) return cached;
        if (event.request.mode === 'navigate') return caches.match('./index.html');
        return new Response('', { status: 504, statusText: 'offline' });
      });
    })
  );
});
