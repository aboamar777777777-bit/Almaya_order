// Service worker: يخلّي التطبيق يفتح بسرعة ولو النت ضعيف + الإشعارات
const CACHE = 'almaya-v23';
const ML_CACHE = 'almaya-ml-1'; // أداة شيل الخلفية: بتنزل مرة وحدة وبتضل محفوظة
const SHELL = ['./', 'index.html', 'app.js', 'fresh.html', 'fresh.js', 'install.html', 'catalog-core.js', 'seasons.js', 'config.js', 'firebase-sdk-13.js', 'manifest.json', 'fresh-manifest.json', 'qr-fresh.png',
  'logo.png', 'mark.png', 'albaro.png', 'xlsx-reader.js', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'favicon.png', 'home-fresh.jpg', 'home-hall.jpg', 'xmas-tree.webp', 'sec-meat.jpg', 'sec-veg.jpg', 'sec-deli.jpg', 'sec-nuts.jpg', 'sec-food.jpg', 'sec-sweets.jpg', 'sec-clean.jpg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== ML_CACHE && !k.startsWith('almaya-fresh-img')).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (/\/(ort\.wasm\.min\.mjs|ort-wasm-simd-threaded\.(mjs|wasm)|u2netp\.onnx|tesseract\.esm\.min\.js|worker\.min\.js|tesseract-core-[a-z-]+\.wasm\.js|eng\.traineddata\.gz)$/.test(url.pathname)) {
    e.respondWith(caches.open(ML_CACHE).then(c => c.match(e.request).then(hit => hit || fetch(e.request).then(res => { if (res.ok) c.put(e.request, res.clone()); return res; }))));
    return;
  }
  const heavy = /firebase-sdk-[^/]*\.js$|xlsx-reader\.js$|zxing\.min\.js$|\.png$|\.jpg$|\.woff2$|\.webp$/.test(url.pathname);
  if (heavy) {
    // الملفات الكبيرة: من الكاش أولاً
    e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
      const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return res;
    })));
  } else {
    // باقي الملفات: من النت أولاً عشان التحديثات توصل
    e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(res => {
      const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return res;
    }).catch(() => caches.match(e.request).then(hit => hit || caches.match(url.pathname.endsWith('fresh.html') ? 'fresh.html' : 'index.html'))));
  }
});

// إشعارات حتى والتطبيق مسكّر (بتوصل من خدمة الإشعارات Cloudflare)
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { title: 'المايا', body: e.data ? e.data.text() : '' }; }
  const title = d.title || 'المايا';
  e.waitUntil(Promise.all([self.registration.showNotification(title, {
    body: d.body || '', icon: 'icon-192.png', badge: 'icon-192.png', tag: d.tag || undefined, renotify: !!d.tag,
    data: { url: d.url || 'fresh.html' }, dir: 'rtl', lang: 'ar', vibrate: [120, 60, 120]
  }), saveInbox({ title, body: d.body || '', url: d.url || 'fresh.html', at: Date.now() })]));
});
// صندوق إشعارات الزبون: نحفظ آخر الإشعارات على التلفون حتى لو انمسح الإشعار
function saveInbox(n) {
  return new Promise(res => {
    try {
      const r = indexedDB.open('almaya-inbox', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('n', { autoIncrement: true });
      r.onerror = () => res();
      r.onsuccess = () => {
        try {
          const db = r.result, tx = db.transaction('n', 'readwrite'), st = tx.objectStore('n');
          st.add(n);
          const c = st.count(); c.onsuccess = () => { if (c.result > 60) { const k = st.openKeyCursor(); let left = c.result - 60; k.onsuccess = () => { const cur = k.result; if (cur && left-- > 0) { st.delete(cur.key); cur.continue(); } }; } };
          tx.oncomplete = () => { db.close(); res(); }; tx.onerror = () => { db.close(); res(); };
        } catch (x) { res(); }
      };
    } catch (x) { res(); }
  });
}
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const target = new URL((e.notification.data && e.notification.data.url) || 'fresh.html', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    const same = list.find(c => c.url.split('#')[0] === target.split('#')[0]);
    if (same) { same.focus(); return same.navigate ? same.navigate(target) : null; }
    return self.clients.openWindow(target);
  }));
});
