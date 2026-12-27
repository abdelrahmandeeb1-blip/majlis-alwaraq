// حاسبة الهند: تشتغل بدون نت. الملفات تنحفظ أول مرة، وأي تحديث ينزل في الخلفية للفتحة الجاية.
const PREFIX = 'hand-aldeeb-', CACHE = PREFIX + 'b73199033c', FILES = ["./","index.html","manifest.webmanifest","fonts/cairo-arabic-wght-normal.woff2","fonts/cairo-latin-wght-normal.woff2","icons/icon.svg","icons/icon-192.png","icons/icon-512.png"];
const fill = () => caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))));
self.addEventListener('install', e => e.waitUntil(fill().then(() => self.skipWaiting())));
// نمسح نسخنا القديمة بس، لأن مجلس الورق على نفس الموقع وله حفظه
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
    if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
    e.respondWith((async () => {
        const c = await caches.open(CACHE);
        const hit = (await c.match(e.request, { ignoreSearch: true })) || (e.request.mode === 'navigate' && await c.match('index.html'));
        if (hit) return hit;
        // مجلس الورق يمسح كل الحفظ لما يتحدّث، فنرجّع ملفاتنا من النت وقتها
        const res = await fetch(e.request);
        e.waitUntil(fill().catch(() => {}));
        return res;
    })());
});
