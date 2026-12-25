// يتيح تثبيت الموقع كتطبيق وفتحه بدون إنترنت. لا يمس الزيارات المحفوظة.
// عند تغيير الأيقونات أو manifest.json غيّر رقم الإصدار هنا.
const CACHE = 'murshid-v3';
const FILES = ['./', 'manifest.json', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('murshid-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || !r.url.startsWith(self.registration.scope)) return;
  const page = r.mode === 'navigate', key = page ? './' : r;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), old = await c.match(key);
    if (!page && old) return old;
    const net = fetch(r, page ? {cache: 'no-cache'} : {}).then(x => { if (x.ok) c.put(key, x.clone()); return x; });
    if (!old) return net;
    // الصفحة: أحدث نسخة من الشبكة، وعند ضعفها أو انقطاعها النسخة المحفوظة
    return Promise.race([net.catch(() => old), new Promise(k => setTimeout(() => k(old), 3000))]);
  })());
});
