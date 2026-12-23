// Service worker: يخلّي التطبيق يفتح بسرعة ولو النت ضعيف
const CACHE = 'almaya-v12';
const SHELL = ['./', 'index.html', 'app.js', 'fresh.html', 'fresh.js', 'seasons.js', 'config.js', 'firebase-sdk-13.js', 'manifest.json', 'fresh-manifest.json', 'qr-fresh.png',
  'logo.png', 'mark.png', 'albaro.png', 'xlsx-reader.js', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'favicon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE && !k.startsWith('almaya-fresh-img')).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const heavy = /firebase-sdk-[^/]*\.js$|xlsx-reader\.js$|\.png$|\.woff2$|\.webp$/.test(url.pathname);
  if (heavy) {
    // الملفات الكبيرة: من الكاش أولاً
    e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
      const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return res;
    })));
  } else {
    // باقي الملفات: من النت أولاً عشان التحديثات توصل
    e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(res => {
      const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return res;
    }).catch(() => caches.match(e.request).then(hit => hit || caches.match('index.html'))));
  }
});
