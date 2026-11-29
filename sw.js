/* 四柱推命サイトの Service Worker
   いつもネットワークから新しい内容を取りに行き、取れたら控えを更新します。
   ネットワークにつながらないときだけ、前回の控えを出します。
   （サイトは ?v= で版を管理しているので、古い内容が残り続けないようにしています） */
var CACHE_NAME = 'shichu-techo-v1';

self.addEventListener('install', function (event) {
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (names) {
      return Promise.all(names.map(function (name) {
        return name === CACHE_NAME ? null : caches.delete(name);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request).then(function (response) {
      var copy = response.clone();
      caches.open(CACHE_NAME).then(function (cache) {
        cache.put(event.request, copy);
      });
      return response;
    }).catch(function () {
      return caches.match(event.request);
    })
  );
});
