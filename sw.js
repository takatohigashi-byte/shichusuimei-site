/* 四柱推命サイトの Service Worker
   いつもネットワークから新しい内容を取りに行き、取れたら控えを更新します。
   ネットワークにつながらないときだけ、前回の控えを出します。
   ページ（HTML文書）は、ブラウザ側の控え（HTTPキャッシュ）を経由すると
   古い版が表示され続けることがあるため、必ずネットワークから直接
   取りに行きます（cache: 'no-store'）。
   （サイトは ?v= で版を管理しているので、古い内容が残り続けないようにしています） */
var CACHE_NAME = 'shichu-techo-v2';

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
  var isDocument = event.request.mode === 'navigate' || event.request.destination === 'document';
  var fetched = isDocument
    ? fetch(event.request.url, { cache: 'no-store', credentials: 'same-origin' })
    : fetch(event.request);
  event.respondWith(
    fetched.then(function (response) {
      if (response && response.ok) {
        var copy = response.clone();
        caches.open(CACHE_NAME).then(function (cache) {
          cache.put(event.request, copy);
        });
      }
      return response;
    }).catch(function () {
      return caches.match(event.request);
    })
  );
});
