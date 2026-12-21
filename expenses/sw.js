// يخلي التطبيق يفتح بدون نت، ويجيب أحدث نسخة إذا النت موجود
var C = 'masarifi-v1';
var FILES = ['./', 'index.html', 'style.css?v=1', 'parser.js?v=1', 'app.js?v=1', 'manifest.json', 'icon-192.png'];
self.addEventListener('install', function (e) { self.skipWaiting(); e.waitUntil(caches.open(C).then(function (c) { return c.addAll(FILES); })); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(function (r) {
    var copy = r.clone(); caches.open(C).then(function (c) { c.put(e.request, copy); }); return r;
  }).catch(function () { return caches.match(e.request, { ignoreSearch: u.pathname.slice(-1) === '/' }); }));
});
