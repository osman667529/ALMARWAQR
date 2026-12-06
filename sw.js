/* المروة - service worker
   - يخزّن التطبيق ليعمل بدون إنترنت (الصفحة تُجلب من الشبكة أولًا ثم من الكاش)
   - يفحص مواعيد التنبيهات في الخلفية (periodicsync) كمحاولة إضافية
   - يفتح التطبيق عند الضغط على التنبيه */
const CACHE = "almarwa-app-v122";
const KEEP = [CACHE, "almarwa-quran-v1", "almarwa-sched", "almarwa-fonts", "almarwa-audio"];
const CORE = ["./", "index.html", "manifest.json", "rec.js", "ast.js", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png"];
/* ملفات اختيارية: لو مش موجودة التثبيت مش بيفشل */
const OPTIONAL = ["quran.json", "fonts.css", "adhan.mp3"];

self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    /* الصفحة نفسها أولًا وبشكل صريح: لو مش متخزنة، التثبيت يفشل بصوت عالي
       بدل ما نفعّل عامل خدمة بيقول «غير متصل» وهو عنده كاش من غير صفحة.
       كل ملف تاني بيفضل اختياري عشان فشل ملف مش يمنع التطبيق كله. */
    const shell = await fetch("index.html", { cache: "reload" }).catch(() => null);
    if (!shell || !shell.ok) throw new Error("sw install: shell not reachable");
    await c.put("index.html", shell.clone());
    await c.put("./", shell.clone());
    const rest = CORE.filter((u) => u !== "./" && u !== "index.html");
    await Promise.all(rest.map((u) => c.add(new Request(u, { cache: "reload" })).catch(() => {})));
    await Promise.all(OPTIONAL.map((u) => c.add(u).catch(() => {})));
    if (!(await c.match("index.html"))) throw new Error("sw install: shell missing from cache");
    try {
      const r = await fetch("precache.json", { cache: "no-store" });
      if (r.ok) { const list = await r.json(); if (Array.isArray(list)) await Promise.all(list.filter((u) => typeof u === "string" && !u.startsWith("http")).map((u) => c.add(u).catch(() => {}))); }
    } catch (err) {}
    /* التفعيل فوري: هذا الملف يوجّه الطلبات فقط ولا يغيّر محتوى التطبيق،
       وبدون التفعيل الفوري يظل المستخدم على النسخة القديمة التي تبتلع الصفحات المستقلة */
    try { await self.skipWaiting(); } catch (err) {}
  })());
});

self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => !KEEP.includes(k)).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  /* المصحف من الإنترنت تديره الصفحة نفسها */
  if (url.hostname === "api.alquran.cloud") return;
  /* فحص النسخة: دايمًا من الشبكة */
  if (url.searchParams.has("__v")) return;
  if (url.origin !== self.location.origin) return;
  /* الصفحات: من الكاش أولًا (النسخة المثبّتة) وتتغيّر فقط عند ضغط «تحديث الآن»؛ وإن لم توجد في الكاش فمن الشبكة */
  if (req.mode === "navigate") {
    /* القوقعة (index.html) تُخدم فقط لمسار التطبيق نفسه. أي صفحة مستقلة (مثل download.html)
       تُمرَّر للشبكة كما هي، وإلا رجعت صفحة التطبيق بدلًا منها. */
    const startPath = new URL(self.registration.scope).pathname.replace(/\/+$/, "");
    const reqPath = url.pathname.replace(/\/+$/, "");
    if (reqPath !== startPath && reqPath !== startPath + "/index.html") {
      e.respondWith(fetch(req).catch(() => new Response("غير متصل", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } })));
      return;
    }
    e.respondWith((async () => {
      const c = await caches.open(CACHE);
      const hit = (await c.match("index.html")) || (await c.match("./"));
      if (hit) return hit;
      try { return await fetch(req); } catch (err) { return new Response("غير متصل", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } }); }
    })());
    return;
  }
  /* باقي الملفات: من الكاش أولًا ثم نحدّثها في الخلفية */
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hit = await c.match(req, { ignoreSearch: true });
    const net = fetch(req).then((r) => { if (r && r.ok) c.put(req, r.clone()).catch(() => {}); return r; }).catch(() => null);
    if (hit) return hit;
    const r = await net;
    return r || new Response("", { status: 504 });
  })());
});

/* ===== التنبيهات في الخلفية (إضافي؛ الصفحة نفسها تتولى التنبيه وهي مفتوحة) ===== */
async function checkSchedule() {
  try {
    const c = await caches.open("almarwa-sched");
    const sr = await c.match("sched.json"); if (!sr) return;
    const s = await sr.json(); if (!s || !s.on || !Array.isArray(s.events)) return;
    let fired = [];
    try { const fr = await c.match("fired.json"); if (fr) { const j = await fr.json(); if (Array.isArray(j)) fired = j.filter((x) => typeof x === "string"); } } catch (e) {}
    const now = Date.now();
    let changed = false;
    for (const ev of s.events) {
      if (!ev || typeof ev.id !== "string" || typeof ev.notifyAt !== "number") continue;
      if (ev.notifyAt > now || now - ev.notifyAt > 6e5 || fired.includes(ev.id)) continue;
      fired.push(ev.id); changed = true;
      const o = { body: String(ev.b || ""), tag: ev.id, icon: "icons/icon-192.png", badge: "icons/icon-192.png", dir: "rtl", lang: "ar", silent: !s.snd, data: { tab: "home" } };
      if (s.vib) o.vibrate = [220, 110, 220, 110, 320];
      await self.registration.showNotification(String(ev.t || "المروة"), o);
    }
    if (changed) await c.put("fired.json", new Response(JSON.stringify(fired.slice(-100)), { headers: { "Content-Type": "application/json" } }));
  } catch (e) {}
}
self.addEventListener("periodicsync", (e) => { if (e.tag === "prayer-check") e.waitUntil(checkSchedule()); });
self.addEventListener("message", (e) => {
  /* only the app itself may drive the worker */
  if (e.origin && e.origin !== self.location.origin) return;
  if (e.data === "check") e.waitUntil(checkSchedule());
  if (e.data === "skip") self.skipWaiting();
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const c of all) { if ("focus" in c) { try { await c.focus(); return; } catch (err) {} } }
    if (self.clients.openWindow) await self.clients.openWindow(self.registration.scope);
  })());
});
