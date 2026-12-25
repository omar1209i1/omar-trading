// يخلي التطبيق يفتح بدون نت، ويجيب أحدث نسخة إذا النت موجود
const C = "majlis-v13", FONT = /^https:\/\/fonts\.(googleapis|gstatic)\.com\//;
const FILES = ["./", "style.css", "questions.js", "questions2.js", "questions3.js", "questions4.js", "questions5.js", "pics.js", "letters.js", "words.js", "feud.js", "engine.js", "art.js", "app.js", "manifest.json", "icon-192.png"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(FILES))); });
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("majlis-") && k !== C).map(k => caches.delete(k)))).then(() => clients.claim())));
const put = (q, r) => { if (r.ok) { const x = r.clone(); caches.open(C).then(c => c.put(q, x)); } return r; };
self.addEventListener("fetch", e => {
  const q = e.request; if (q.method !== "GET") return;
  if (FONT.test(q.url)) return e.respondWith(caches.match(q).then(h => h || fetch(q).then(r => put(q, r))));
  if (!q.url.startsWith(self.registration.scope)) return;
  // زر "تحديث" يطلب النسخة من النت مباشرة، وينتظر حفظها
  if (q.cache === "reload") return e.respondWith(fetch(q).then(async r => { if (r.ok) await (await caches.open(C)).put(q.url, r.clone()); return r; }));
  const old = () => caches.match(q, { ignoreSearch: true }).then(h => h || (q.mode === "navigate" ? caches.match("./") : Response.error()));
  // نت ضعيف: بعد 4 ثواني نفتح النسخة المحفوظة
  const net = fetch(q, { cache: "no-cache" }).then(r => put(q, r));
  e.respondWith(Promise.race([net, new Promise((_, no) => setTimeout(no, 4000))]).catch(async () => { const r = await old(); return r.type === "error" ? net : r; }));
});
