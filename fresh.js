// المايا أونلاين — صفحة الزبائن (فريش والصالة) · Powered by ALBARO Software
import { initializeApp, initializeFirestore, memoryLocalCache, doc, getDoc, onSnapshot, setDoc, updateDoc, collection, query, orderBy, limit, serverTimestamp, writeBatch, deleteField } from './firebase-sdk-13.js';
import { createCatalog, secsOf, secByKey, worldOf, norm, disc, priceOf, WORLDS, isNew, optGroups, DEFAULT_SECS } from './catalog-core.js';

const CFG = window.APP_CONFIG || {};
const app = initializeApp(CFG.firebase);
const db = initializeFirestore(app, { localCache: memoryLocalCache() });
const ALBARO_URL = 'https://albaro-accounting-26c06.web.app';
const PUSH = CFG.push || {};
const pushURL = () => String(PUSH.worker || CAT.pushWorker || '').trim().replace(/\/$/, '');
const pushReady = () => !!(pushURL() && PUSH.vapid);

const FAV_KEY = 'almaya-fav', WATCH_KEY = 'almaya-watch', OPT_KEY = 'almaya-cart-opt', RECENT_KEY = 'almaya-recent-q', ADDR_KEY = 'almaya-addrs', SC_KEY = 'almaya-shared-cart', NOTE_KEY = 'almaya-note-add';
const CART_KEY = 'almaya-fresh-cart', CARTI_KEY = 'almaya-cart-items', INFO_KEY = 'almaya-fresh-info', ORDERS_KEY = 'almaya-fresh-orders', THANKS_KEY = 'almaya-fresh-thanks', SUB_KEY = 'almaya-push-sub';
const DEFAULT_THANKS = window.ALMAYA_THANKS || ['شكراً لاختيارك المايا.'];
const SOCIAL_DEFAULT = { instagram: 'https://www.instagram.com/almaya.iq', tiktok: 'https://www.tiktok.com/@almaya.iq', facebook: '' };
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const latin = s => String(s ?? '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
const num = n => (Number(n) || 0).toLocaleString('en-US', { maximumFractionDigits: 2 });
const pad = n => String(n).padStart(2, '0');
const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const ic = p => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const I = {
  plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  cart: '<path d="M4 8h16l-1.6 11.2a2 2 0 0 1-2 1.8H7.6a2 2 0 0 1-2-1.8z"/><path d="M8.5 8V6.5a3.5 3.5 0 0 1 7 0V8"/>',
  tag: '<path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/>', building: '<path d="M4 21V5l8-2v18M12 8l8 2v11M3 21h18M7 8v.5M7 12v.5M7 16v.5M16 13v.5M16 17v.5"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M16.5 16.5 21 21"/>', install: '<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M12 7v7M9 11l3 3 3-3"/>',
  chat: '<path d="M20 11.5a8 8 0 0 1-11.8 7L4 20l1.4-4A8 8 0 1 1 20 11.5z"/>', send: '<path d="M21 3 10 14"/><path d="M21 3l-6.5 18-4.5-7-7-4.5z"/>',
  wa: '<path d="M4 20l1.3-4A8 8 0 1 1 8.6 19z"/><path d="M9 9.5c.2 2.4 2.6 4.8 5 5l1.3-1.3-1.8-1-.9.8c-.9-.4-1.7-1.2-2.1-2.1l.8-.9-1-1.8z"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', zoom: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2M11 8v6M8 11h6"/>',
  chev: '<path d="M15 6l-6 6 6 6"/>', back: '<path d="M9 6l6 6-6 6"/>', star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>', home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h4"/>', play: '<path d="M7 4.5v15l13-7.5z"/>', share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/>',
  cal: '<path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/>', heart: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20z"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>', truck: '<path d="M3 6h11v10H3zM14 9h4l3 3.5V16h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17.5" cy="17.5" r="1.8"/>',
  camera: '<path d="M4 8h3l1.6-2.2h6.8L17 8h3v11H4z"/><circle cx="12" cy="13.2" r="3.4"/>', pin: '<path d="M12 21s-6.5-6.1-6.5-11a6.5 6.5 0 0 1 13 0c0 4.9-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
  gift: '<path d="M4 10h16v4H4zM5.5 14h13v7h-13zM12 10v11M12 10c-1.5-3.6-6-4.2-6-1.4 0 1.4 3 1.4 6 1.4zm0 0c1.5-3.6 6-4.2 6-1.4 0 1.4-3 1.4-6 1.4z"/>', list: '<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>',
  users: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3 20c.6-3.6 3-5.6 6-5.6s5.4 2 6 5.6M16 5.5a3 3 0 0 1 0 6M18 14.6c1.7.7 2.7 2.5 3 5.4"/>', info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.8v.2"/>',
  bag: '<path d="M5 8h14l-1 12H6zM9 8V6.5a3 3 0 0 1 6 0V8"/>', pot: '<path d="M4 10h16v3a7 7 0 0 1-7 7h-2a7 7 0 0 1-7-7zM2.5 10h19M9 6.5c0-1 1-1 1-2M14 6.5c0-1 1-1 1-2"/>', copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  up: '<path d="M7 11v9H4v-9zM7 11l4-7c1.6 0 2.4 1 2.1 2.6L12.5 10H18a2 2 0 0 1 2 2.3l-1.2 6A2 2 0 0 1 16.8 20H7"/>', down: '<path d="M7 13V4H4v9zM7 13l4 7c1.6 0 2.4-1 2.1-2.6l-.6-3.4H18a2 2 0 0 0 2-2.3l-1.2-6A2 2 0 0 0 16.8 4H7"/>',
  sort: '<path d="M7 4v16M3.5 16.5 7 20l3.5-3.5M17 20V4M13.5 7.5 17 4l3.5 3.5"/>', coin: '<circle cx="12" cy="12" r="8.5"/><path d="M14.8 9.2c-.5-1-1.5-1.5-2.8-1.5-1.7 0-2.8.9-2.8 2.1 0 2.9 5.8 1.4 5.8 4.4 0 1.2-1.2 2.1-3 2.1-1.4 0-2.5-.6-3-1.6M12 6v1.7M12 16.3V18"/>',
  trash: '<path d="M5 7h14M10 4h4M7 7l1 13h8l1-13"/>', warn: '<path d="M12 4 2.8 19.5h18.4zM12 10v4.5M12 17.2v.2"/>', file: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5"/>', leaf: '<path d="M5 19c0-8.5 6-14 15-14 0 9-6 15-14.5 15M5 19l8-8"/>'
};
const SEC_ICON = {
  meat: '<path d="M15.5 4a4.5 4.5 0 0 1 4.5 4.5c0 4.2-5.2 7.5-8.4 7.5l-2.7 2.7a2.2 2.2 0 1 1-3.1-3.1l2.7-2.7C8.5 9.7 11.3 4 15.5 4z"/>',
  veg: '<path d="M12 7.5c-4.4 0-8 2.9-8 6.8S7.6 21 12 21s8-2.8 8-6.7-3.6-6.8-8-6.8zM12 7.5c0-2.2 1.2-3.8 3.3-4.5M9 4.6c1.3.3 2.4 1.3 3 2.9"/>',
  deli: '<path d="M3 16L13 6l8 6v6H3zM3 16h18"/><circle cx="9" cy="13" r="1"/><circle cx="15" cy="14.5" r="1"/>',
  nuts: '<path d="M12 3c4 3 6 7 6 11a6 6 0 0 1-12 0c0-4 2-8 6-11zM12 8v10"/>',
  food: '<path d="M7 3h10v3H7zM6 6h12v14a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1zM6 11h12M6 16h12"/>',
  sweets: '<circle cx="12" cy="12" r="3.5"/><path d="M8.5 12L3 8.5v7zM15.5 12L21 8.5v7z"/>',
  clean: '<path d="M8 9h7v12H8zM9.5 9V5.5h5l2.5 2M17 5h3M17 8.5l2.5 1M10 14h3"/>'
};
const SOC_ICON = {
  instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="#c13584" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="#c13584"/></svg>',
  tiktok: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#111" d="M16.6 3c.4 2.1 1.7 3.6 3.9 3.9v3.2c-1.5 0-2.8-.4-3.9-1.1v6.1A6.1 6.1 0 1 1 10.5 9v3.3a2.9 2.9 0 1 0 2.9 2.9V3z"/></svg>',
  facebook: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#1877f2" d="M14 8.5V6.8c0-.8.5-1 1-1h2V2.5h-2.8C11.1 2.5 10.5 4.7 10.5 6.2v2.3H8V12h2.5v9.5H14V12h2.7l.4-3.5z"/></svg>'
};
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || '') || d; } catch (e) { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

let CAT = { open: true, payments: ['نقداً عند الاستلام'], notice: '', currency: 'د.ع', hours: { from: 8, to: 24 } };
let PROMO = { ads: [], videos: [] };
let cart = load(CART_KEY, {}), cartInfo = load(CARTI_KEY, {}), cartOpt = load(OPT_KEY, {});
let fav = load(FAV_KEY, {}), watch = load(WATCH_KEY, {});
let installEvt = null, catLoaded = false, promoLoaded = false;
const money = n => `${num(n)} ${CAT.currency || ''}`.trim();
const plural = n => n > 2 && n < 11 ? 'أصناف' : 'صنف';
const season = () => window.AlmayaSeason ? window.AlmayaSeason.get({ on: CAT.seasonsOn !== false, shift: CAT.seasonShift || 0 }) : null;
function baghdadHour() { try { return Number(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hour12: false, timeZone: 'Asia/Baghdad' }).format(new Date())) % 24; } catch (e) { return new Date().getHours(); } }
const hours = () => ({ from: 8, to: 24, ...(CAT.hours || {}) });
const inHours = () => { const h = baghdadHour(), H = hours(); return H.to > H.from ? h >= H.from && h < H.to : h >= H.from || h < H.to; };
const hourText = h => h === 0 || h === 24 ? '12 ليلاً' : h < 12 ? `${h} صباحاً` : h === 12 ? '12 ظهراً' : `${h - 12} مساءً`;
const round = (q, step) => Math.max(0, Math.round(q / step) * step);
let audioCtx = null;
document.addEventListener('pointerdown', () => { try { if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)(); if (audioCtx.state === 'suspended') audioCtx.resume(); } catch (e) {} }, { passive: true });
function beep() { try { if (!audioCtx) return; const o = audioCtx.createOscillator(), g = audioCtx.createGain(); o.frequency.value = 880; g.gain.setValueAtTime(0.0001, audioCtx.currentTime); g.gain.exponentialRampToValueAtTime(0.2, audioCtx.currentTime + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.3); o.connect(g); g.connect(audioCtx.destination); o.start(); o.stop(audioCtx.currentTime + 0.32); if (navigator.vibrate) navigator.vibrate(120); } catch (e) {} }

/* ---------- الأصناف: أجزاء صغيرة بتنحفظ عالتلفون ---------- */
let refreshT = null;
const refreshSoon = () => { clearTimeout(refreshT); refreshT = setTimeout(() => route(true), 120); };
const store = createCatalog({ db, fs: { doc, getDoc, onSnapshot, writeBatch, deleteField }, onIndex: refreshSoon, onHigh: refreshSoon });
store.start(true);
const worldOfIt = it => worldOf(CAT, it.sec);
const itemOf = id => store.get(id) || cartInfo[id] || null;
const slim = it => ({ id: it.id, pid: it.pid, name: it.name, sec: it.sec, unit: it.unit, price: it.price, step: it.step, offer: it.offer, offerPrice: it.offerPrice, inStock: it.inStock, imgV: it.imgV, options: it.options || '', kit: it.kit || '' });

/* ---------- الصور (بتنحفظ عالتلفون) ---------- */
const IMG = {};
async function imgSrc(coll, id, v) {
  const key = coll + '/' + id + ':' + v; if (IMG[key]) return IMG[key];
  const url = `${location.pathname.replace(/[^/]*$/, '')}__img/${coll}/${encodeURIComponent(id)}?v=${encodeURIComponent(v)}`;
  try { const c = await caches.open('almaya-fresh-img'); const hit = await c.match(url); if (hit) return (IMG[key] = URL.createObjectURL(await hit.blob())); } catch (e) {}
  const d = await getDoc(doc(db, coll, id));
  const data = d.exists() ? d.data().img : null;
  if (!data || !/^data:image\//.test(data)) return null;
  const blob = await (await fetch(data)).blob();
  try { const c = await caches.open('almaya-fresh-img'); await c.put(url, new Response(blob, { headers: { 'Content-Type': blob.type || 'image/jpeg' } })); } catch (e) {}
  return (IMG[key] = URL.createObjectURL(blob));
}
const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); showImg(e.target); } }), { rootMargin: '300px' }) : null;
function putImg(el, src) { if (el.querySelector('img.real')) return; const im = new Image(); im.className = 'real'; im.alt = ''; im.decoding = 'async'; im.src = src; im.onload = () => { el.querySelector('.phi')?.remove(); }; el.prepend(im); }
function showImg(el) { imgSrc(el.dataset.coll || 'productImages', el.dataset.img, el.dataset.v).then(src => { if (src) putImg(el, src); }).catch(() => {}); }
function lazyImages(root) {
  root.querySelectorAll('[data-img]').forEach(el => {
    if (el.querySelector('img.real')) return;
    const key = (el.dataset.coll || 'productImages') + '/' + el.dataset.img + ':' + el.dataset.v;
    if (IMG[key]) putImg(el, IMG[key]); else if (io) io.observe(el); else showImg(el);
  });
}

/* ---------- البيانات ---------- */
onSnapshot(doc(db, 'catalog', 'fresh'), s => {
  CAT = { ...CAT, ...(s.data() || {}) }; catLoaded = true;
  route(true); firstRoute();
}, () => { document.getElementById('page').innerHTML = `<div class="empty" style="margin-top:30vh">تعذّر التحميل. تأكد من اتصالك بالإنترنت ثم حدّث الصفحة.</div>`; });
onSnapshot(doc(db, 'catalog', 'promo'), s => { PROMO = { ads: [], videos: [], ...(s.data() || {}) }; promoLoaded = true; if (curView() === 'home' || curView() === 'ad') route(true); }, () => { promoLoaded = true; });

/* ---------- التنقل ---------- */
const H = () => new URLSearchParams(location.hash.replace(/^#/, ''));
function curView() { const h = H(); return h.has('w') ? 'world' : h.has('d') ? 'disc' : h.has('ad') ? 'ad' : h.has('q') ? 'search' : 'home'; }
let lastView = '', lastKey = '';
function route(soft) {
  if (!catLoaded) return;
  const v = curView(), key = location.hash;
  const same = soft && v === lastView && key === lastKey;
  lastView = v; lastKey = key;
  document.getElementById('bnav').classList.toggle('hide', v !== 'home');
  const y = window.scrollY;
  if (v === 'world') renderWorld(same); else if (v === 'disc') renderDisc(same); else if (v === 'ad') renderAd(same); else if (v === 'search') renderSearch(same); else renderHome(same);
  if (same) window.scrollTo(0, y); else window.scrollTo(0, 0);
  renderCart(); renderNav(); staffPill(); waFab();
}
window.addEventListener('hashchange', () => {
  const h = location.hash;
  if (/^#(o|p|sc)=/.test(h) || h === '#offers' || h === '#spaces' || h === '#videos' || h === '#orders') { routedOnce = false; return firstRoute(); }
  route();
});
let routedOnce = false;
function firstRoute() {
  if (routedOnce || !catLoaded) return; routedOnce = true;
  const h = location.hash, m = h.match(/^#o=([A-Za-z0-9]{10,40})$/);
  const clear = () => history.replaceState(null, '', location.pathname + location.search);
  const pm = h.match(/^#p=([^&]+)(?:&pp=([^&]*))?/), scm = h.match(/^#sc=([A-Za-z0-9]{16,40})$/);
  if (pm) { clear(); route(); const id = decodeURIComponent(pm[1]), pid = decodeURIComponent(pm[2] || ''); store.ensure(pid ? (x => x === pid) : undefined).then(() => openProduct(id)).catch(() => {}); return; }
  if (scm) { clear(); route(); joinShared(scm[1]); return; }
  if (m) { clear(); route(); openTrack(m[1]); }
  else if (h === '#offers') { clear(); route(); openOffers(); }
  else if (h === '#spaces') { clear(); route(); openSpaces(); }
  else if (h === '#videos') { clear(); route(); setTimeout(() => openVideos(0), 300); }
  else if (h === '#orders') { clear(); route(); openMyOrders(); }
}

/* ---------- الهيدر والقائمة السفلية ---------- */
const topBar = () => `<header class="top"><img class="mark" src="mark.png" alt=""><div class="who"><b dir="ltr">AL-MAYA</b><small>المايا أونلاين</small></div>
  <button class="bell ${notifOn() ? 'on' : ''}" id="bellBtn" aria-label="الإشعارات">${ic(I.bell)}${!notifOn() && notifPossible() ? '<i></i>' : ''}</button></header>`;
function renderNav() {
  const n = cartLines().filter(l => l.it.inStock).length;
  document.getElementById('bnav').innerHTML = `<a href="#" class="on">${ic(I.home)}الرئيسية</a><a href="#d=all">${ic(I.tag)}العروض</a><a href="#" id="navCart">${ic(I.cart)}<i class="${n ? '' : 'zero'}">${n}</i>السلة</a><a href="#" id="navOrders">${ic(I.receipt)}طلباتي</a>`;
  const nb = document.getElementById('bnav');
  nb.querySelector('#navCart').onclick = e => { e.preventDefault(); cartLines().filter(l => l.it.inStock).length ? openCart() : emptyCart(); };
  nb.querySelector('#navOrders').onclick = e => { e.preventDefault(); openMyOrders(); };
  nb.querySelector('a.on').onclick = e => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); };
}
function staffPill() {
  if (new URLSearchParams(location.search).get('staff') === '1') sessionStorage.setItem('almaya-staff', '1');
  if (sessionStorage.getItem('almaya-staff') !== '1' || document.querySelector('.staffpill')) return;
  document.documentElement.classList.add('staff');
  const a = document.createElement('a'); a.className = 'staffpill'; a.href = 'index.html'; a.innerHTML = `<span>أنت فاتح الصفحة كزبون</span><b>${ic(I.back)} رجوع لحسابي</b>`;
  a.onclick = () => sessionStorage.removeItem('almaya-staff');
  document.body.appendChild(a);
}
const creditHTML = () => `<footer class="credit" dir="ltr"><a class="pw" href="${ALBARO_URL}" target="_blank" rel="noopener"><img src="albaro.png" alt="">Powered by <b>ALBARO</b></a>
  <a class="url" href="${ALBARO_URL}" target="_blank" rel="noopener">albaro-accounting-26c06.web.app</a>
  <span>© 2026 <b>ALBARO Software</b> / Ali Baroud. All rights reserved.</span></footer>`;
function socialHTML() {
  const S2 = { ...SOCIAL_DEFAULT, ...(CAT.social || {}) };
  const handle = u => { try { const p = new URL(u).pathname.replace(/^\/+|\/+$/g, ''); return p ? (p.startsWith('@') ? p : '@' + p) : u; } catch (e) { return u; } };
  const links = ['instagram', 'tiktok', 'facebook'].filter(k => S2[k]).map(k => `<a href="${esc(S2[k])}" target="_blank" rel="noopener" aria-label="${k}">${SOC_ICON[k]}<span>${esc(handle(S2[k]))}</span></a>`);
  return links.length ? `<div class="social">${links.join('')}</div>` : '';
}

/* ---------- بطاقة الصنف ---------- */
function priceHTML(it) {
  return it.offer && it.offerPrice && it.inStock ? `${esc(money(it.offerPrice))} <small>/ ${esc(it.unit)}</small><s>${esc(num(it.price))}</s>` : `${esc(money(it.price))} <small>/ ${esc(it.unit)}</small>`;
}
// صورة الصنف، أو بطاقة بلون قسمه مع اسمه إذا ما إله صورة
function phAttr(it) { return it.imgV ? `data-img="${esc(it.id)}" data-v="${esc(it.imgV)}"` : ''; }
function phInner(it) { return it.imgV ? `<span class="phi">${ic(SEC_ICON[it.sec] || I.cart)}</span>` : `<span class="nmbig">${esc(it.name)}</span><span class="phi sm">${ic(SEC_ICON[it.sec] || I.cart)}</span>`; }
const phClass = it => it.imgV ? 'ph' : `ph noimg s-${esc(it.sec)} w-${worldOfIt(it)}`;
function badgeHTML(it) {
  const d = disc(it);
  return (d ? `<span class="ribbon pct">-${d}%</span>` : it.offer ? '<span class="ribbon">عرض</span>' : '')
    + (it.kit ? '<span class="bdg kit">سلة جاهزة</span>' : isNew(it) ? '<span class="bdg new">جديد</span>' : it.featured ? '<span class="bdg top">الأكثر طلباً</span>' : '');
}
const qStep = (it, q) => `<div class="qstep"><button data-dec="${esc(it.id)}" aria-label="إنقاص">${q <= (Number(it.step) || 1) ? ic(I.trash) : '−'}</button><span>${esc(num(q))}<small>${esc(it.unit)}</small></span><button data-inc="${esc(it.id)}" aria-label="زيادة">+</button></div>`;
function qaHTML(it) {
  const q = cart[it.id] || 0, can = it.inStock && CAT.open !== false;
  return q > 0 && it.inStock ? qStep(it, q) : `<button class="plus" data-add="${esc(it.id)}" ${can ? '' : 'disabled'} aria-label="إضافة ${esc(it.name)}">${ic(I.plus)}</button>`;
}
function card(it) {
  const op = cartOpt[it.id];
  return `<div class="pc ${it.inStock ? '' : 'out'}" data-id="${esc(it.id)}">
    <div class="${phClass(it)}" ${phAttr(it)}>${phInner(it)}${badgeHTML(it)}${it.inStock ? '' : '<span class="soldout">نفد مؤقتاً</span>'}<div class="qa">${qaHTML(it)}</div></div>
    <div class="bd"><b class="nm">${esc(it.name)}</b>${op && cart[it.id] ? `<span class="opt">${esc(op)}</span>` : it.desc ? `<span class="ds">${esc(it.desc)}</span>` : ''}<div class="pr">${priceHTML(it)}</div></div></div>`;
}
function mini(it) {
  return `<div class="mini" data-id="${esc(it.id)}"><div class="${phClass(it)}" ${phAttr(it)}>${phInner(it)}${badgeHTML(it)}<div class="qa">${qaHTML(it)}</div></div>
    <b>${esc(it.name)}</b><div class="mp"><span>${esc(num(priceOf(it)))} <small style="font-weight:600;color:var(--mute)">${esc(CAT.currency || '')}</small>${it.offer ? `<s>${esc(num(it.price))}</s>` : ''}</span></div></div>`;
}
const stepper = (it, q) => `<div class="step"><button data-dec="${esc(it.id)}" aria-label="إنقاص">−</button><input data-q="${esc(it.id)}" inputmode="decimal" value="${esc(num(q))}" aria-label="الكمية"><span class="u">${esc(it.unit)}</span><button data-inc="${esc(it.id)}" aria-label="زيادة">+</button></div>`;
// الترتيب: المتوفر أول، وبالافتراضي المصوّر أول
const sortItems = (list, mode = '') => list.sort((a, b) => (b.inStock - a.inStock)
  || (mode === 'low' ? priceOf(a) - priceOf(b) : mode === 'high' ? priceOf(b) - priceOf(a) : mode === 'off' ? (disc(b) - disc(a)) || ((b.offer ? 1 : 0) - (a.offer ? 1 : 0)) : (!!b.imgV - !!a.imgV) || ((b.offer ? 1 : 0) - (a.offer ? 1 : 0)))
  || a.name.localeCompare(b.name, 'ar'));

function bump() {
  document.querySelectorAll('#openCart, #navCart, .pp-cart').forEach(el => { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); });
  try { navigator.vibrate && navigator.vibrate(12); } catch (e) {}
}
function setQty(id, q, opt) {
  const it = itemOf(id); if (!it) return;
  const before = cart[id] || 0;
  q = round(q, Number(it.step) || 1);
  if (opt !== undefined) { if (opt) cartOpt[id] = opt; else delete cartOpt[id]; }
  if (q > 0) { cart[id] = q; cartInfo[id] = slim(it); } else { delete cart[id]; delete cartInfo[id]; delete cartOpt[id]; }
  save(CART_KEY, cart); save(CARTI_KEY, cartInfo); save(OPT_KEY, cartOpt);
  sharedPush(id);
  redrawItem(id);
  renderCart(); renderNav();
  if (q > before) bump();
}
function redrawItem(id) {
  const it = itemOf(id); if (!it) return;
  document.querySelectorAll(`.pc[data-id="${CSS.escape(id)}"]`).forEach(el => {
    const tmp = document.createElement('div'); tmp.innerHTML = card(it); const nw = tmp.firstElementChild;
    const oldImg = el.querySelector('.ph img.real');
    if (oldImg) { nw.querySelector('.phi')?.remove(); nw.querySelector('.ph').prepend(oldImg); }
    el.replaceWith(nw); if (!oldImg) lazyImages(nw);
  });
  document.querySelectorAll(`.mini[data-id="${CSS.escape(id)}"] .qa`).forEach(b => { b.innerHTML = qaHTML(it); });
}
function onQtyClick(e) {
  const a = e.target.closest('[data-add]'), inc = e.target.closest('[data-inc]'), dec = e.target.closest('[data-dec]');
  if (a) {
    const it = itemOf(a.dataset.add); if (!it) return;
    if (optGroups(it).length && !cartOpt[it.id]) return openProduct(it.id, { needOpt: true });
    setQty(it.id, cart[it.id] ? cart[it.id] + (Number(it.step) || 1) : (Number(it.step) || 1) < 1 ? 1 : (Number(it.step) || 1));
    return;
  }
  if (inc) { const it = itemOf(inc.dataset.inc); if (it) setQty(it.id, (cart[it.id] || 0) + (Number(it.step) || 1)); return; }
  if (dec) { const it = itemOf(dec.dataset.dec); if (it) setQty(it.id, (cart[it.id] || 0) - (Number(it.step) || 1)); return; }
  const c = e.target.closest('.pc[data-id], .mini[data-id]');
  if (c && !e.target.closest('input,button,a')) openProduct(c.dataset.id);
}
function onQtyInput(e) {
  const t = e.target.closest('[data-q]'); if (!t) return;
  clearTimeout(t._t);
  t._t = setTimeout(() => { const v = parseFloat(latin(t.value).replace(/[٫,]/g, '.')); if (isFinite(v)) setQty(t.dataset.q, v); }, 700);
}
function bindGrid(root) { root.addEventListener('click', onQtyClick); root.addEventListener('input', onQtyInput); }
const skel = n => `<div class="grid sk">${'<div class="pc skc"><div class="ph"></div><div class="bd"><i></i><i class="s"></i></div></div>'.repeat(n)}</div>`;

/* ---------- الصفحة الرئيسية ---------- */
const today = () => dayKey();
function activeFlyers() { const until = CAT.flyersUntil; if (until && until < dayKey()) return []; return CAT.flyers || []; }
function adsList() {
  const list = (PROMO.ads || []).filter(a => a.on !== false && (!a.until || a.until >= today()));
  if (list.length) return list;
  const out = [];
  if (activeFlyers().length) out.push({ id: '_flyers', title: 'عروض المايا', sub: 'شوف صفحات العروض كاملة', cta: 'شوف العروض', href: '#offers' });
  const sz = season(), k = sz && sz.key;
  const xmas = k === 'xmas' || k === 'newyear';
  out.push({ id: '_welcome', title: k === 'ramadan' ? 'عروض رمضان' : /eid/.test(k || '') ? 'عروض العيد' : xmas ? 'عروض الكريسماس' : 'أهلاً فيك بالمايا', sub: k === 'ramadan' ? 'كل سفرة رمضان من مكان واحد، لباب بيتك' : 'اطلب فريش والصالة ومنوصّلك لبابك', cta: 'تسوّق الآن', href: '#w=fresh', tree: xmas, art: !xmas && sz ? sz.svg : '' });
  if (!out.some(a => a.id === '_flyers')) out.push({ id: '_hall', title: 'الصالة صارت أونلاين', sub: 'غذائية، حلويات ومنظفات بطلب واحد', cta: 'ادخل على الصالة', href: '#w=hall', green: true });
  return out;
}
// الإعلان بلا صورة: خلفية مصمّمة + صورة أول صنف فيه
function adCard(a) {
  const href = a.href || `#ad=${encodeURIComponent(a.id)}`, text = a.text !== false || !a.imgV;
  const prod = !a.imgV && (a.items || []).map(id => store.get(id)).find(it => it && it.imgV);
  const snow = '<svg class="snow" viewBox="0 0 320 170" fill="#fff" aria-hidden="true"><circle cx="40" cy="22" r="2"/><circle cx="96" cy="40" r="1.5"/><circle cx="150" cy="18" r="2.4"/><circle cx="20" cy="96" r="1.6"/><circle cx="120" cy="120" r="1.4"/><circle cx="70" cy="150" r="2"/><circle cx="300" cy="150" r="1.6"/><circle cx="180" cy="160" r="1.4"/></svg>';
  return `<a class="ad ${a.green ? 'green' : ''} ${a.imgV ? '' : 'noimg'}" href="${href}" aria-label="${esc(a.title || 'إعلان')}">
    ${a.imgV ? `<span class="adimg" data-coll="media" data-img="${esc(a.id)}" data-v="${esc(a.imgV)}"><span class="phi"></span></span>` : `<span class="adbg"></span>${a.tree || a.art ? '' : snow}`}
    ${a.tree ? '<img class="tree" src="xmas-tree.webp" alt="">' : ''}${a.art ? `<span class="sart">${a.art}</span>` : ''}
    ${prod ? `<span class="adprod" data-img="${esc(prod.id)}" data-v="${esc(prod.imgV)}"><span class="phi"></span></span>` : !a.imgV && !a.tree && !a.art ? `<span class="adico">${ic(a.green ? I.bag : I.tag)}</span>` : ''}
    ${text ? `${a.imgV ? '<span class="shade"></span>' : ''}<span class="atx">${a.video ? `<span class="atag">${ic(I.play)}فيديو</span>` : ''}${a.title ? `<h3>${esc(a.title)}</h3>` : ''}${a.sub ? `<p>${esc(a.sub)}</p>` : ''}<span class="acta">${esc(a.cta || 'شوف الإعلان')}</span></span>` : ''}</a>`;
}
let carouselTimer = null, carouselPause = 0;
function setupCarousel(box) {
  clearInterval(carouselTimer);
  const slides = [...box.querySelectorAll('.ad')], dots = document.getElementById('adDots');
  if (!slides.length) return;
  const cur = () => { const c = box.getBoundingClientRect(), mid = c.left + c.width / 2; let best = 0, bd = 1e9; slides.forEach((s, i) => { const r = s.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - mid); if (d < bd) { bd = d; best = i; } }); return best; };
  const mark = () => { const i = cur(); dots && [...dots.children].forEach((d, k) => d.classList.toggle('on', k === i)); };
  box.addEventListener('scroll', () => { clearTimeout(box._t); box._t = setTimeout(mark, 60); }, { passive: true });
  ['pointerdown', 'touchstart'].forEach(ev => box.addEventListener(ev, () => { carouselPause = Date.now() + 8000; }, { passive: true }));
  mark();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (slides.length < 2 || reduce) return;
  carouselTimer = setInterval(() => {
    if (document.hidden || Date.now() < carouselPause || !document.body.contains(box)) return;
    const r = box.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
    const next = slides[(cur() + 1) % slides.length];
    const c = box.getBoundingClientRect(), s = next.getBoundingClientRect();
    box.scrollBy({ left: (s.left + s.width / 2) - (c.left + c.width / 2), behavior: 'smooth' });
  }, 5000);
}
function homeNotices() {
  const closed = CAT.open === false, night = !closed && !inHours(), Hh = hours();
  return (closed ? '<div class="closed">استقبال الطلبات متوقف حالياً. يمكنك تصفح الأصناف والطلب لاحقاً.</div>' : '')
    + (night ? `<div class="hours">${ic(I.clock)}<span>يمكنك الطلب الآن، وسيبدأ تجهيز طلبك الساعة ${esc(hourText(Hh.from))} والتوصيل بعد الساعة ${esc(hourText(Hh.from))}.</span></div>` : '')
    + (CAT.notice ? `<div class="notice">${esc(CAT.notice)}</div>` : '');
}
const highList = () => Object.values(store.S.high || {});
const band = (b, d) => b === 'all' ? d > 0 : b === '25' ? d > 0 && d <= 25 : b === '50' ? d > 25 && d <= 50 : d > 50;
const secImg = k => DEFAULT_SECS.some(d => d.k === k) ? `sec-${k}.jpg` : '';
function secCircles(list, cur, hrefOf, allHref, allLabel) {
  return `${allHref ? `<a class="sc ${cur ? '' : 'on'}" href="${allHref}"><span class="ci all">${ic(I.bag)}</span><b>${esc(allLabel || 'الكل')}</b></a>` : ''}${list.map(x => `<a class="sc ${cur === x.k ? 'on' : ''}" href="${hrefOf(x)}"><span class="ci">${secImg(x.k) ? `<img src="${secImg(x.k)}" alt="" loading="lazy">` : ic(SEC_ICON[x.k] || I.bag)}</span><b>${esc(x.n)}</b></a>`).join('')}`;
}
const favList = () => Object.keys(fav).map(id => store.get(id) || fav[id]).filter(Boolean);
const recipes = () => (PROMO.recipes || []).filter(r => r.on !== false && (r.items || []).length);
function renderHome(soft) {
  const P = document.getElementById('page');
  const ads = adsList(), vids = (PROMO.videos || []).filter(v => v.on !== false && v.yt);
  const high = highList(), withImg = it => it.imgV && it.inStock;
  const feat = sortItems(high.filter(it => it.featured && withImg(it))).slice(0, 14);
  const offers = sortItems(high.filter(it => it.offer && withImg(it))).slice(0, 14);
  const row = feat.length >= 6 ? feat : feat.concat(offers.filter(it => !feat.includes(it))).slice(0, 14);
  const kits = sortItems(high.filter(it => it.kit && it.inStock)).slice(0, 12);
  const favs = favList().slice(0, 14), recs = recipes();
  const cnt = b => high.filter(it => band(b, disc(it))).length;
  const keepScroll = soft && P.querySelector('#ads') ? P.querySelector('#ads').scrollLeft : null;
  const sz = season();
  P.className = 'home';
  P.innerHTML = `${topBar()}${sz ? `<div class="garland" style="background:${sz.garland}"></div>` : ''}<div class="wrap">
    <button class="qsearch" id="qsBtn">${ic(I.search)}<span>ابحث عن صنف…</span>${SR ? `<i class="qmic">${ic(I.mic)}</i>` : ''}</button>
    <div class="ads" id="ads">${ads.map(adCard).join('')}</div>
    ${ads.length > 1 ? `<div class="dots" id="adDots">${ads.map(() => '<i></i>').join('')}</div>` : ''}
    <div id="orderBanner"></div><div id="watchBox"></div>
    ${homeNotices()}
    <h2 class="h2">تسوّق حسب القسم</h2>
    <div class="tiles2">
      <a class="wt" href="#w=fresh"><img src="home-fresh.jpg" alt="لحوم طازة" loading="lazy"><span class="shade"></span><span class="badge">طازة كل يوم</span><b>فريش</b><small>${esc(secsOf(CAT).filter(s => s.w === 'fresh').map(s => s.n).join(' · '))}</small><span class="go">ادخل ${ic(I.chev)}</span></a>
      <a class="wt hall" href="#w=hall"><img src="home-hall.jpg" alt="رفوف الصالة" loading="lazy"><span class="shade"></span><span class="badge">كل أقسام الهايبر</span><b>الصالة</b><small>${esc(secsOf(CAT).filter(s => s.w === 'hall').map(s => s.n).join(' · '))}</small><span class="go">ادخل ${ic(I.chev)}</span></a>
    </div>
    <div class="secs">${secCircles(secsOf(CAT), null, x => `#w=${x.w}&s=${encodeURIComponent(x.k)}`)}</div>
    <div class="h2row"><h2>خصومات</h2><a href="#d=all">كل العروض</a></div>
    <div class="discs">${['25', '50', '75'].map(b => `<a class="dc d${b}" href="#d=${b}"><small>خصومات حتى</small><b>${b}%</b><span>${store.S.highReady ? (cnt(b) ? cnt(b) + ' صنف' : 'قريباً') : '…'}</span></a>`).join('')}</div>
    <div class="tools"><button data-tool="write"><span>${ic(I.list)}</span><b>اكتب قائمتك</b><small>ومنلاقيلك الأصناف</small></button><button data-tool="photo"><span>${ic(I.camera)}</span><b>صوّر قائمتك</b><small>ورقة بخط إيدك</small></button><button data-tool="family"><span>${ic(I.users)}</span><b>سلة العيلة</b><small>${sharedOn() ? 'إنت فيها الآن' : 'كل واحد بيزيد'}</small></button></div>
    <div id="loyBox"></div>
    ${canInstall() ? `<button class="installbar" id="installBtn" style="margin-top:14px">${ic(I.install)}<span><b>ثبّت تطبيق المايا</b><small>اطلب أسرع من أيقونة على شاشتك</small></span></button>`
      : !notifOn() && notifPossible() ? `<button class="notifbar" id="notifBar">${ic(I.bell)}<span><b>فعّل الإشعارات</b><small>كرمال يوصلك وين صار طلبك والعروض الجديدة</small></span>${ic(I.chev)}</button>` : ''}
    ${favs.length ? `<div class="h2row"><h2>مفضّلتك ${ic(I.heart)}</h2></div><div class="hrow" id="favrow">${favs.map(mini).join('')}</div>` : ''}
    ${recs.length ? `<div class="h2row"><h2>وصفات من المايا</h2></div><div class="hrow" id="recrow">${recs.map(r => `<button class="rc" data-rec="${esc(r.id)}">${r.imgV ? `<span class="rimg" data-coll="media" data-img="${esc(r.id)}" data-v="${esc(r.imgV)}"><span class="phi">${ic(I.pot)}</span></span>` : `<span class="rimg none">${ic(I.pot)}</span>`}<b>${esc(r.title)}</b><small>${(r.items || []).length} مكوّن · كبسة وحدة للسلة</small></button>`).join('')}</div>` : ''}
    ${kits.length ? `<div class="h2row"><h2>سلال جاهزة بسعر خاص</h2></div><div class="hrow" id="kitrow">${kits.map(mini).join('')}</div>` : ''}
    ${vids.length ? `<div class="h2row"><h2>شاهد إعلانات المايا</h2></div><div class="hrow" id="vrow">${vids.map((v, i) => `<button class="vc" data-vi="${i}"><img src="https://i.ytimg.com/vi/${esc(v.yt)}/hqdefault.jpg" alt="" loading="lazy"><span class="pl">${ic(I.play)}</span>${v.title ? `<b>${esc(v.title)}</b>` : ''}</button>`).join('')}</div>` : ''}
    ${row.length ? `<div class="h2row"><h2>${feat.length ? 'الأكثر طلباً' : 'عروض اليوم'}</h2><a href="#d=all">الكل</a></div><div class="hrow" id="frow">${row.map(mini).join('')}</div>` : ''}
    <button class="spacecard" id="spBtn"><span class="si">${ic(I.building)}</span><span><b>فرص الاستثمار داخل المايا هايبر</b><small>مساحات للإيجار والاستثمار والإعلان</small></span>${ic(I.chev)}</button>
    <button class="spacecard about" id="abBtn"><span class="si">${ic(I.info)}</span><span><b>عن المايا</b><small>العنوان، الخريطة وأوقات الدوام</small></span>${ic(I.chev)}</button>
    ${socialHTML()}
    ${creditHTML()}</div>`;
  lazyImages(P);
  const box = P.querySelector('#ads'); if (keepScroll != null) box.scrollLeft = keepScroll; setupCarousel(box);
  P.querySelector('#qsBtn').onclick = e => { if (e.target.closest('.qmic')) { location.hash = 'q='; setTimeout(() => document.getElementById('sMic')?.click(), 250); } else location.hash = 'q='; };
  P.querySelector('#bellBtn').onclick = enableNotif;
  P.querySelector('#notifBar')?.addEventListener('click', enableNotif);
  P.querySelector('#installBtn')?.addEventListener('click', install);
  P.querySelector('#spBtn').onclick = openSpaces;
  P.querySelector('#abBtn').onclick = openAbout;
  P.querySelector('.tools').onclick = e => { const b = e.target.closest('[data-tool]'); if (!b) return; ({ write: openWriteList, photo: openPhotoList, family: openShared })[b.dataset.tool](); };
  P.querySelector('#vrow')?.addEventListener('click', e => { const b = e.target.closest('[data-vi]'); if (b) openVideos(Number(b.dataset.vi)); });
  P.querySelector('#recrow')?.addEventListener('click', e => { const b = e.target.closest('[data-rec]'); if (b) openRecipe(b.dataset.rec); });
  ['#frow', '#favrow', '#kitrow'].forEach(k => { const r = P.querySelector(k); if (r) bindGrid(r); });
  renderOrderBanner(true); drawLoyalty(); checkWatch();
}

/* ---------- صفحة فريش / الصالة ---------- */
let pageItems = [], pageShown = 0, pageIO = null;
function mountGrid(container, items, emptyText) {
  pageItems = items; pageShown = 0;
  container.innerHTML = items.length ? '<div class="grid" id="grid"></div><div class="loadmore" id="more"></div>' : `<div class="empty">${emptyText}</div>`;
  const grid = container.querySelector('#grid'); if (!grid) return;
  bindGrid(grid);
  const more = () => { const next = pageItems.slice(pageShown, pageShown + 40); if (!next.length) return; const tmp = document.createElement('div'); tmp.innerHTML = next.map(card).join(''); const frag = document.createDocumentFragment(); [...tmp.children].forEach(c => frag.appendChild(c)); grid.appendChild(frag); pageShown += next.length; lazyImages(grid); };
  more();
  pageIO && pageIO.disconnect();
  if ('IntersectionObserver' in window) { pageIO = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) more(); }, { rootMargin: '600px' }); pageIO.observe(container.querySelector('#more')); }
  else while (pageShown < pageItems.length) more();
}
const SORTS = [['', 'الأنسب'], ['low', 'الأرخص'], ['high', 'الأغلى'], ['off', 'العروض أول']];
const sortMode = () => sessionStorage.getItem('almaya-sort') || '';
function renderWorld(soft) {
  const h = H(), w = h.get('w') === 'hall' ? 'hall' : 'fresh', sec = h.get('s') || '';
  const secs = secsOf(CAT).filter(s => s.w === w), P = document.getElementById('page');
  const ready = store.S.index && Object.keys(store.S.index).filter(pid => store.S.index[pid].w === w).every(pid => store.S.parts[pid] && store.S.parts[pid].v === store.S.index[pid].v);
  if (!soft || !P.querySelector('#wbody')) {
    P.className = '';
    P.innerHTML = `<header class="wtop ${w}"><button class="tb" id="wBack" aria-label="رجوع">${ic(I.back)}</button><span class="tt"><b>${esc(WORLDS[w])}</b><small>${w === 'fresh' ? 'طازة كل يوم · منوصّله لبابك' : 'كل أقسام الهايبر · بطلب واحد'}</small></span><button class="tb" id="wSearch" aria-label="بحث">${ic(I.search)}</button></header>
      <nav class="wsecs ${w}" aria-label="الأقسام">${secCircles(secs, sec, x => `#w=${w}&s=${encodeURIComponent(x.k)}`, `#w=${w}`, 'الكل')}</nav>
      <div class="wbody" id="wbody">${skel(6)}</div>`;
    P.querySelector('#wBack').onclick = () => { location.hash = ''; };
    P.querySelector('#wSearch').onclick = () => { location.hash = `q=&w=${w}`; };
    P.querySelector('.wsecs .on')?.scrollIntoView({ inline: 'center', block: 'nearest' });
  }
  const body = P.querySelector('#wbody');
  if (!ready) {
    store.ensureWorld(w).then(() => { if (curView() === 'world') renderWorld(true); }).catch(() => { body.innerHTML = '<div class="empty">تعذّر تحميل الأصناف. تأكد من الإنترنت.</div>'; });
    if (!store.list(it => worldOfIt(it) === w).length) return;
  }
  const items = sortItems(store.list(it => worldOfIt(it) === w && (!sec || it.sec === sec)), sortMode());
  if (soft && body.querySelector('#grid') && items.length === pageItems.length && items.every((it, i) => it === pageItems[i])) return;
  const head = `<div class="countrow"><p class="count">${items.length} ${plural(items.length)}${sec ? ' · ' + esc((secByKey(CAT, sec) || {}).n || '') : ''}</p><label class="sortsel">${ic(I.sort)}<select id="srt" aria-label="الترتيب">${SORTS.map(([k, l]) => `<option value="${k}" ${k === sortMode() ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div>`;
  body.innerHTML = head + '<div id="wgrid"></div>';
  body.querySelector('#srt').onchange = e => { sessionStorage.setItem('almaya-sort', e.target.value); pageItems = []; renderWorld(true); };
  mountGrid(body.querySelector('#wgrid'), items, 'ما في أصناف بهالقسم حالياً. عاود زيارتنا قريباً.');
}

/* ---------- الخصومات والعروض ---------- */
function renderDisc() {
  const b = H().get('d') || 'all', P = document.getElementById('page');
  const items = sortItems(highList().filter(it => band(b, disc(it))));
  const title = b === 'all' ? 'كل العروض' : `خصومات حتى ${b}%`;
  P.className = '';
  P.innerHTML = `<header class="wtop hall"><button class="tb" id="wBack" aria-label="رجوع">${ic(I.back)}</button><span class="tt"><b>${esc(title)}</b><small>${b === 'all' ? 'كل الأصناف المخفّضة من فريش والصالة' : b === '25' ? 'خصم لحد 25%' : b === '50' ? 'خصم من 26% لحد 50%' : 'خصم أكتر من 50%'}</small></span></header>
    <nav class="wchips hall">${['all', '25', '50', '75'].map(k => `<a href="#d=${k}" class="${k === b ? 'on' : ''}">${k === 'all' ? 'الكل' : 'حتى ' + k + '%'}</a>`).join('')}</nav>
    <div class="wbody">${activeFlyers().length ? `<button class="installbar" id="flyBtn" style="margin-bottom:12px">${ic(I.file)}<span><b>صفحات العروض (الفلاير)</b><small>${activeFlyers().length} صفحة${CAT.flyersUntil ? ' · لغاية ' + esc(CAT.flyersUntil.split('-').reverse().join('/')) : ''}</small></span></button>` : ''}<p class="count">${items.length} ${plural(items.length)}</p><div id="dgrid"></div></div>`;
  P.querySelector('#wBack').onclick = () => { location.hash = ''; };
  P.querySelector('#flyBtn')?.addEventListener('click', openOffers);
  if (!store.S.highReady) { P.querySelector('#dgrid').innerHTML = skel(4); return; }
  mountGrid(P.querySelector('#dgrid'), items, 'ما في أصناف بهالخصم حالياً. تابعنا، العروض بتتجدد.');
}

/* ---------- صفحة الإعلان ---------- */
function renderAd() {
  const id = H().get('ad'), a = (PROMO.ads || []).find(x => x.id === id), P = document.getElementById('page');
  if (!a) { P.className = ''; P.innerHTML = `<header class="wtop plain"><button class="tb" id="wBack">${ic(I.back)}</button><span class="tt"><b>الإعلان</b></span></header><div class="wbody">${promoLoaded ? '<div class="empty">هالإعلان خلص أو انشال</div>' : '<div class="spin"></div>'}</div>`; P.querySelector('#wBack').onclick = () => { location.hash = ''; }; return; }
  const ids = a.items || [], missing = ids.filter(x => !store.get(x));
  if (missing.length) { const pids = new Set(Object.values(a.ip || {})); store.ensure(pids.size ? (pid => pids.has(pid)) : undefined).then(() => { if (curView() === 'ad') renderAd(); }).catch(() => {}); }
  const items = ids.map(x => store.get(x)).filter(Boolean);
  P.className = '';
  P.innerHTML = `<div class="adhero"><div class="media">${a.imgV ? `<span class="adimg" data-coll="media" data-img="${esc(a.id)}" data-v="${esc(a.imgV)}" style="position:absolute;inset:0"><span class="phi"></span></span>` : a.video ? `<img src="https://i.ytimg.com/vi/${esc(a.video)}/hqdefault.jpg" alt="">` : ''}</div>
      ${a.video ? `<button class="play" id="adPlay" aria-label="تشغيل الفيديو">${ic(I.play)}</button>` : ''}
      <button class="hb r" id="wBack" aria-label="رجوع">${ic(I.back)}</button><button class="hb l" id="adShare" aria-label="مشاركة">${ic(I.share)}</button></div>
    <div class="adbody"><span class="tg">إعلان</span><h1>${esc(a.title || 'إعلان المايا')}</h1>
      ${a.until ? `<span class="until">${ic(I.cal)}العرض ساري لغاية ${esc(a.until.split('-').reverse().join('/'))}</span>` : ''}
      ${a.sub || a.desc ? `<p class="ds">${esc(a.desc || a.sub)}</p>` : ''}
      <div class="adbtns2">${a.flyer && activeFlyers().length ? `<button class="btn" id="adFly">${ic(I.file)} الفلاير كامل</button>` : ''}<button class="btn line" id="adShare2">${ic(I.share)} شارك مع حدا</button></div>
      ${items.length ? `<h2 class="h2">أصناف بالإعلان</h2><div id="agrid"></div>` : missing.length ? '<div class="spin"></div>' : ''}</div>`;
  P.querySelectorAll('.adimg img').forEach(i => i.style.objectFit = 'cover');
  lazyImages(P);
  if (items.length) mountGrid(P.querySelector('#agrid'), items, '');
  P.querySelector('#wBack').onclick = () => { location.hash = ''; };
  const share = () => { const url = location.origin + location.pathname + '#ad=' + encodeURIComponent(a.id), text = `${a.title || 'إعلان المايا'} — المايا هايبر ماركت`; if (navigator.share) navigator.share({ title: text, url }).catch(() => {}); else { navigator.clipboard?.writeText(url); toast('تم نسخ الرابط'); } };
  P.querySelector('#adShare').onclick = share; P.querySelector('#adShare2').onclick = share;
  P.querySelector('#adFly')?.addEventListener('click', openOffers);
  P.querySelector('#adPlay')?.addEventListener('click', () => { P.querySelector('.media').innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${esc(a.video)}?autoplay=1&playsinline=1&rel=0&modestbranding=1" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen title="فيديو الإعلان"></iframe>`; P.querySelector('#adPlay').remove(); });
}

/* ---------- البحث: اقتراحات، آخر عمليات البحث، وبالصوت ---------- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
function listen(btn, onText) {
  if (!SR) return toast('البحث بالصوت مش مدعوم على هالمتصفح');
  try {
    const r = new SR(); r.lang = 'ar-IQ'; r.interimResults = false; r.maxAlternatives = 1;
    btn.classList.add('rec');
    r.onresult = e => { const t = (e.results[0] && e.results[0][0] && e.results[0][0].transcript) || ''; if (t) onText(t); };
    r.onerror = e => { if (e.error === 'not-allowed') toast('اسمح للتطبيق باستعمال المايك'); };
    r.onend = () => btn.classList.remove('rec');
    r.start();
  } catch (e) { btn.classList.remove('rec'); }
}
const stripAl = w => w.length > 3 && w.startsWith('ال') ? w.slice(2) : w;
const toks = q => norm(q).split(' ').filter(Boolean).map(stripAl);
function matchScore(it, q, T) {
  const n = norm(it.name), words = n.split(' ').map(stripAl).join(' ');
  if (it.barcode && q.length >= 4 && it.barcode.includes(q)) return 100;
  if (!T.every(t => words.includes(t) || norm(it.desc).includes(t))) return 0;
  return (n.startsWith(q) ? 50 : n.includes(q) ? 30 : 10) + (it.imgV ? 3 : 0) + (it.inStock ? 5 : 0);
}
function searchItems(qRaw, w) {
  const q = norm(qRaw), T = toks(qRaw); if (!q) return [];
  return store.list(it => !w || worldOfIt(it) === w).map(it => [it, matchScore(it, q, T)]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1] || a[0].name.localeCompare(b[0].name, 'ar')).map(x => x[0]);
}
const addRecent = q => { q = String(q || '').trim(); if (q.length < 2) return; const r = load(RECENT_KEY, []).filter(x => x !== q); r.unshift(q); save(RECENT_KEY, r.slice(0, 8)); };
function renderSearch(soft) {
  const h = H(), q0 = h.get('q') || '', w = h.get('w') || '', P = document.getElementById('page');
  if (!soft || !P.querySelector('#sq')) {
    P.className = '';
    P.innerHTML = `<header class="wtop plain"><button class="tb" id="wBack" aria-label="رجوع">${ic(I.back)}</button><input class="tsearch" id="sq" type="search" placeholder="${w ? 'ابحث بـ' + esc(WORLDS[w] || '') : 'ابحث بكل المايا'}…" value="${esc(q0)}" autocomplete="off" enterkeyhint="search">${SR ? `<button class="tb" id="sMic" aria-label="بحث بالصوت">${ic(I.mic)}</button>` : ''}</header><div class="wbody" id="sbody"></div>`;
    P.querySelector('#wBack').onclick = () => { location.hash = w ? `w=${w}` : ''; };
    const inp = P.querySelector('#sq');
    const setQ = v => { inp.value = v; history.replaceState(null, '', `#q=${encodeURIComponent(v)}${w ? '&w=' + w : ''}`); lastKey = location.hash; drawResults(); };
    inp.oninput = () => { clearTimeout(inp._t); inp._t = setTimeout(() => setQ(inp.value), 220); clearTimeout(inp._r); inp._r = setTimeout(() => { if (P.querySelector('#qgrid .pc')) addRecent(inp.value); }, 2000); };
    inp.onkeydown = e => { if (e.key === 'Enter') { addRecent(inp.value); inp.blur(); } };
    P.querySelector('#sMic')?.addEventListener('click', e => listen(e.currentTarget, t => { setQ(t); addRecent(t); }));
    P.querySelector('#sbody').addEventListener('click', e => { const c = e.target.closest('[data-sq]'); if (c) { setQ(c.dataset.sq); addRecent(c.dataset.sq); } if (e.target.closest('.pc')) addRecent(inp.value); });
    setTimeout(() => inp.focus(), 50);
  }
  drawResults();
  function drawResults() {
    const body = P.querySelector('#sbody'), raw = P.querySelector('#sq').value, q = norm(raw);
    if (!q) {
      const rec = load(RECENT_KEY, []), pop = sortItems(highList().filter(it => it.featured && it.inStock)).slice(0, 8);
      body.innerHTML = (rec.length ? `<p class="shd">آخر شي بحثت عنه</p><div class="qchips">${rec.map(x => `<button data-sq="${esc(x)}">${ic(I.clock)}${esc(x)}</button>`).join('')}</div>` : '')
        + (pop.length ? `<p class="shd">الأكثر طلباً</p><div class="qchips">${pop.map(it => `<button data-sq="${esc(it.name)}">${ic(I.search)}${esc(it.name)}</button>`).join('')}</div>` : '')
        + (!rec.length && !pop.length ? '<div class="empty">اكتب اسم الصنف أو الباركود</div>' : '');
      if (!store.loadedAll()) store.ensureAll().catch(() => {});
      return;
    }
    if (!store.loadedAll()) {
      if (!body.querySelector('.sk') && !body.querySelector('#grid')) body.innerHTML = `<p class="mute" style="text-align:center;margin:4px 0 10px">جاري تحميل الأصناف… مرة وحدة بس، وبعدين بتنحفظ عتلفونك</p>${skel(4)}`;
      store.ensureAll().then(() => { if (curView() === 'search') drawResults(); }).catch(() => {});
      if (!store.list().length) return;
    }
    const items = searchItems(raw, w);
    const sugg = [...new Set(items.slice(0, 30).map(it => it.name))].filter(n => norm(n) !== q).slice(0, 5);
    body.innerHTML = (sugg.length && q.length >= 2 ? `<div class="sugg">${sugg.map(n => `<button data-sq="${esc(n)}">${ic(I.search)}<span>${esc(n)}</span></button>`).join('')}</div>` : '') + `<p class="count">${items.length} نتيجة</p><div id="qgrid"></div>`;
    mountGrid(body.querySelector('#qgrid'), items, 'ما في أصناف بهالاسم. جرّب كلمة تانية أو اكتبها بطريقة تانية.');
  }
}

/* ---------- الفيديوهات ---------- */
function openVideos(start = 0) {
  const vids = (PROMO.videos || []).filter(v => v.on !== false && v.yt); if (!vids.length) return;
  const box = document.createElement('div'); box.className = 'vplayer';
  box.innerHTML = `<div class="vtop"><b>شاهد إعلانات المايا</b><button id="vX" aria-label="إغلاق">${ic(I.x)}</button></div>
    <div class="vlist" id="vl">${vids.map((v, i) => `<div class="vslide" data-i="${i}"><img src="https://i.ytimg.com/vi/${esc(v.yt)}/hqdefault.jpg" alt=""><button class="play" aria-label="تشغيل">${ic(I.play)}</button>${v.title ? `<div class="vt">${esc(v.title)}</div>` : ''}</div>`).join('')}</div>`;
  document.body.appendChild(box); document.body.style.overflow = 'hidden';
  const list = box.querySelector('#vl'), slides = [...list.children];
  const play = i => slides.forEach((s, k) => {
    const v = vids[k];
    if (k === i && !s.querySelector('iframe')) s.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${esc(v.yt)}?autoplay=1&playsinline=1&rel=0&modestbranding=1&loop=1&playlist=${esc(v.yt)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen title="${esc(v.title || 'فيديو')}"></iframe>${v.title ? `<div class="vt">${esc(v.title)}</div>` : ''}`;
    if (k !== i && s.querySelector('iframe')) s.innerHTML = `<img src="https://i.ytimg.com/vi/${esc(v.yt)}/hqdefault.jpg" alt=""><button class="play" aria-label="تشغيل">${ic(I.play)}</button>${v.title ? `<div class="vt">${esc(v.title)}</div>` : ''}`;
  });
  list.onclick = e => { const s = e.target.closest('.vslide'); if (s && e.target.closest('.play')) play(Number(s.dataset.i)); };
  let curI = start;
  list.addEventListener('scroll', () => { clearTimeout(list._t); list._t = setTimeout(() => { const i = Math.round(list.scrollTop / list.clientHeight); if (i !== curI) { curI = i; play(i); } }, 150); }, { passive: true });
  requestAnimationFrame(() => { list.scrollTop = start * list.clientHeight; play(start); });
  const close = () => { box.remove(); document.body.style.overflow = ''; };
  box.querySelector('#vX').onclick = close;
}

/* ---------- السلة والطلب ---------- */
const cartLines = () => Object.entries(cart).map(([id, q]) => ({ it: itemOf(id), q })).filter(l => l.it && l.q > 0);
const cartTotal = () => cartLines().filter(l => l.it.inStock).reduce((a, l) => a + priceOf(l.it) * l.q, 0);
function renderCart() {
  const slot = document.getElementById('cartSlot');
  if (curView() === 'home') { slot.innerHTML = ''; return; }
  const lines = cartLines().filter(l => l.it.inStock);
  if (!lines.length) { slot.innerHTML = ''; return; }
  slot.innerHTML = `<button class="cartbar" id="openCart"><span class="cnt">${lines.length}</span><span class="main"><b>عرض السلة</b><small>${lines.length} ${plural(lines.length)}</small></span><span class="sum">${esc(money(cartTotal()))}</span></button>`;
  document.getElementById('openCart').onclick = openCart;
}
function sheet(html, cls = '') {
  const b = document.createElement('div'); b.className = 'back ' + cls;
  b.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">${html}</div>`;
  document.body.appendChild(b);
  let onClose = null;
  const close = () => { b.remove(); onClose && onClose(); };
  b.addEventListener('click', e => { if (e.target === b || e.target.closest('[data-close]')) close(); });
  return { el: b.firstElementChild, close, set onClose(f) { onClose = f; } };
}
const head = t => `<div class="sheet-h"><h3>${esc(t)}</h3><button class="x" data-close aria-label="إغلاق">${ic(I.x)}</button></div>`;
function emptyCart() {
  sheet(`${head('سلة الطلب')}<div class="done" style="padding:20px 10px"><span class="ok" style="background:var(--red-s);color:var(--red)">${ic(I.cart)}</span><h1 style="font-size:20px">السلة فارغة</h1>
    <p style="color:var(--mute)">اختر الأصناف من فريش أو الصالة بالضغط على «إضافة»، ثم ارجع إلى السلة لإتمام الطلب.</p><button class="btn" data-close>تصفّح الأصناف</button></div>`);
}
function pickThanks() {
  const list = CAT.thanks && CAT.thanks.length ? CAT.thanks : DEFAULT_THANKS;
  let used = load(THANKS_KEY, []).filter(i => i < list.length);
  let pool = list.map((_, i) => i).filter(i => !used.includes(i));
  if (!pool.length) { used = []; pool = list.map((_, i) => i); }
  const i = pool[Math.floor(Math.random() * pool.length)];
  used.push(i); save(THANKS_KEY, used.slice(-Math.max(1, Math.min(20, list.length - 1))));
  return list[i];
}
async function refreshCartItems() {
  // نتأكد من الأسعار والمتوفر قبل الطلب (بس الأجزاء اللي فيها أصناف السلة)
  const pids = new Set(Object.keys(cart).map(id => (cartInfo[id] || {}).pid).filter(Boolean));
  if (!pids.size) return;
  try { await store.ensure(pid => pids.has(pid)); } catch (e) { return; }
  Object.keys(cart).forEach(id => {
    const it = store.get(id);
    if (it) cartInfo[id] = slim(it);
    else if (cartInfo[id] && store.S.parts[cartInfo[id].pid]) { delete cart[id]; delete cartInfo[id]; }
  });
  save(CART_KEY, cart); save(CARTI_KEY, cartInfo);
}
const DEFAULT_SLOTS = ['بأقرب وقت', 'الصبح (9 - 12)', 'الظهر (12 - 4)', 'المسا (4 - 9)'];
const areasList = () => (CAT.areas || []).filter(a => a && a.n);
const payAccs = () => (CAT.payAccounts || []).filter(a => a && a.n && a.acc);
const loy = () => (CAT.loyalty && CAT.loyalty.on ? { per: 1000, val: 10, ref: 0, ...CAT.loyalty } : null);
const isTransfer = p => /تحويل/.test(String(p || ''));
async function openCart(opts = {}) {
  const info = load(INFO_KEY, {}), L = loy(), listImg = opts.listImg || null;
  const pays = [...(CAT.payments && CAT.payments.length ? CAT.payments : ['نقداً عند الاستلام']).filter(p => !payAccs().some(a => p === 'تحويل ' + a.n)), ...payAccs().map(a => 'تحويل ' + a.n)];
  const night = !inHours(), Hh = hours(), areas = areasList(), slots = (CAT.slots && CAT.slots.length ? CAT.slots : DEFAULT_SLOTS);
  const addrs = load(ADDR_KEY, []), firstOrder = !load(ORDERS_KEY, []).length;
  let loc = info.loc || null, balance = 0, myCode = '';
  const s = sheet(`${head(listImg ? 'طلب بصورة قائمة' : 'سلة الطلب')}${sharedOn() ? `<div class="scbar">${ic(I.users)}<span>هاي سلة العيلة المشتركة. أي حدا معه الرابط بيشوفها وبيزيد عليها.</span></div>` : ''}
    ${listImg ? `<div class="listprev"><img src="${listImg}" alt="صورة القائمة"><span><b>صورة قائمتك</b><small>المجهز بيجهّز الأصناف منها، وبنبعتلك المجموع قبل التوصيل.</small></span></div>` : ''}
    <div id="cl">${listImg && !cartLines().length ? '' : '<div class="spin"></div>'}</div>
    ${night ? `<div class="hours" style="margin-top:12px">${ic(I.clock)}<span>طلبك سيُستقبل الآن، ويبدأ تجهيزه الساعة ${esc(hourText(Hh.from))} والتوصيل بعد الساعة ${esc(hourText(Hh.from))}.</span></div>` : ''}
    <form id="fo" novalidate style="margin-top:14px">
      <label class="check gift"><input type="checkbox" name="gf">${ic(I.gift)} هدية لشخص تاني (منوصّلها باسمه مع بطاقة)</label>
      <div id="giftBox" class="hide"><label class="f"><span>اسم المستلم</span><input class="in" name="gn"></label><label class="f"><span>رقم المستلم</span><input class="in" name="gp" type="tel" inputmode="tel" dir="ltr" style="text-align:right" placeholder="07xx xxx xxxx"></label><label class="f"><span>كلمات البطاقة</span><textarea class="in" name="gm" rows="2" maxlength="200" placeholder="مثلاً: رمضان كريم، من أهلك بالبصرة"></textarea></label></div>
      <label class="f"><span id="nmL">الاسم</span><input class="in" name="n" value="${esc(info.name)}" autocomplete="name"></label>
      <label class="f"><span>رقم الهاتف</span><input class="in" name="p" type="tel" inputmode="tel" dir="ltr" style="text-align:right" value="${esc(info.phone)}" placeholder="07xx xxx xxxx" autocomplete="tel"></label>
      ${addrs.length ? `<div class="achips">${addrs.map((a, i) => `<button type="button" data-ad="${i}">${ic(I.home)}${esc(a.l)}</button>`).join('')}</div>` : ''}
      ${areas.length ? `<label class="f"><span>المنطقة</span><select class="in" name="ar"><option value="">اختار منطقتك…</option>${areas.map((a, i) => `<option value="${i}" ${info.area === a.n ? 'selected' : ''}>${esc(a.n)} · توصيل ${esc(a.fee ? money(a.fee) : 'مجاني')}</option>`).join('')}</select></label>` : ''}
      <label class="f"><span id="adL">العنوان بالتفصيل</span><input class="in" name="a" value="${esc(info.address)}" placeholder="المنطقة، الشارع، أقرب نقطة دالة" autocomplete="street-address"></label>
      <div class="locrow"><button type="button" class="btn sm line" id="locB">${ic(I.pin)} ${loc ? 'تم تحديد موقعك ✓' : 'حدد موقعي عالخريطة'}</button><label class="check sm"><input type="checkbox" name="sv">احفظ العنوان باسم</label><select class="in sm" name="svl"><option>البيت</option><option>الشغل</option><option>بيت الأهل</option></select></div>
      <label class="f"><span>وقت التوصيل</span><select class="in" name="sl">${slots.map(x => `<option ${info.slot === x ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></label>
      <label class="f"><span>ملاحظة على الطلب (اختياري)</span><textarea class="in" name="t" rows="2" placeholder="مثلاً: الخضار طازجة، البيت الطابق التاني">${esc(load(NOTE_KEY, ''))}</textarea></label>
      <p style="font-weight:700;font-size:14px;margin:0 0 6px">طريقة الدفع</p>
      <div class="pays">${pays.map((p, i) => `<label><input type="radio" name="pay" value="${esc(p)}" ${(info.pay ? info.pay === p : i === 0) ? 'checked' : ''}>${esc(p)}</label>`).join('')}</div>
      <div id="accBox"></div>
      <div id="loyF"></div>
      ${L && L.ref && firstOrder ? `<label class="f"><span>كود صديق (اختياري)</span><input class="in ltr" name="rf" maxlength="10" placeholder="مثلاً K7Q2MX9A" style="text-transform:uppercase"></label>` : ''}
      <div id="feeLine"></div>
      <div class="err" id="oe" role="alert"></div>
      <button class="btn" id="ob">${ic(I.check)} تأكيد الطلب</button></form>`);
  const f = s.el.querySelector('#fo');
  const area = () => { const v = f.ar ? f.ar.value : ''; return v === '' ? null : areas[Number(v)]; };
  const ptsVal = () => (L && f.up && f.up.checked ? Math.min(balance * L.val, cartTotal()) : 0);
  const drawFee = () => {
    const a = area(), t = cartTotal(), disc2 = ptsVal();
    s.el.querySelector('#feeLine').innerHTML = a ? `<div class="feebox"><div><span>مجموع الأصناف</span><b>${esc(money(t))}</b></div><div><span>التوصيل لـ${esc(a.n)}</span><b>${esc(a.fee ? money(a.fee) : 'مجاني')}</b></div>${disc2 ? `<div><span>خصم النقاط</span><b>−${esc(money(disc2))}</b></div>` : ''}<div class="big"><span>الإجمالي</span><b>${esc(money(t + (Number(a.fee) || 0) - disc2))}</b></div></div>`
      : `<p class="mute" style="font-size:13px;margin:0 0 10px">${areas.length ? 'اختار منطقتك لتعرف رسوم التوصيل.' : listImg ? 'بنبعتلك مجموع الأصناف ورسوم التوصيل لتوافق قبل التجهيز.' : 'رسوم التوصيل تُحدَّد حسب عنوانك، وسنعرضها عليك لتوافق عليها قبل تجهيز الطلب.'}</p>`;
  };
  const drawAcc = () => {
    const p = (f.querySelector('input[name=pay]:checked') || {}).value, a = payAccs().find(x => p === 'تحويل ' + x.n);
    s.el.querySelector('#accBox').innerHTML = a ? `<div class="accbox"><span>حوّل على <b>${esc(a.n)}</b>${a.name ? ' باسم ' + esc(a.name) : ''}</span><b class="ltr">${esc(a.acc)}</b><button type="button" class="btn sm line" data-copy="${esc(a.acc)}">${ic(I.copy)} نسخ</button><small>بعد ما يتأكد المجموع، ارفع صورة الإيصال من صفحة طلبك.</small></div>` : '';
  };
  const drawLines = () => {
    const lines = cartLines();
    s.el.querySelector('#cl').innerHTML = lines.length ? lines.map(l => `<div class="ci ${l.it.inStock ? '' : 'bad'}"><div class="info"><b>${esc(l.it.name)}</b><small>${esc(money(priceOf(l.it)))} / ${esc(l.it.unit)}${cartOpt[l.it.id] ? ' · ' + esc(cartOpt[l.it.id]) : ''}${worldOf(CAT, l.it.sec) === 'hall' ? ' · الصالة' : ''}${l.it.inStock ? '' : ' · نفد، لن يُضاف للطلب'}</small></div>
      ${stepper(l.it, l.q)}<span class="lt">${esc(num(priceOf(l.it) * l.q))}</span></div>`).join('') + `<div class="tot"><span>مجموع الأصناف</span><b>${esc(money(cartTotal()))}</b></div>` : '';
    if (!listImg && !lines.filter(l => l.it.inStock).length) s.close();
    drawFee();
  };
  if (cartLines().length) await refreshCartItems();
  drawLines(); drawAcc(); renderCart(); renderNav();
  if (L && info.phone) lcode(info.phone).then(async c => { myCode = c; const d = await getDoc(doc(db, 'loyalty', c)).catch(() => null); balance = d && d.exists() ? Math.max(0, Math.floor(Number(d.data().pts) || 0)) : 0; if (balance > 0) { s.el.querySelector('#loyF').innerHTML = `<label class="check loyc"><input type="checkbox" name="up">${ic(I.coin)} استعمل نقاطي: ${esc(num(balance))} نقطة = ${esc(money(balance * L.val))}</label>`; f.up.onchange = drawFee; } });
  const cl = s.el.querySelector('#cl');
  cl.onclick = e => { onQtyClick(e); drawLines(); };
  cl.oninput = e => { const t = e.target.closest('[data-q]'); if (!t) return; clearTimeout(t._t); t._t = setTimeout(() => { const v = parseFloat(latin(t.value).replace(/[٫,]/g, '.')); if (isFinite(v)) { setQty(t.dataset.q, v); drawLines(); } }, 700); };
  f.gf.onchange = () => { s.el.querySelector('#giftBox').classList.toggle('hide', !f.gf.checked); s.el.querySelector('#nmL').textContent = f.gf.checked ? 'اسمك (المرسل)' : 'الاسم'; s.el.querySelector('#adL').textContent = f.gf.checked ? 'عنوان المستلم بالتفصيل' : 'العنوان بالتفصيل'; };
  if (f.ar) f.ar.onchange = drawFee;
  f.querySelectorAll('input[name=pay]').forEach(r => r.onchange = drawAcc);
  s.el.addEventListener('click', e => { const c = e.target.closest('[data-copy]'); if (c) { navigator.clipboard?.writeText(c.dataset.copy); toast('تم النسخ'); } });
  s.el.querySelector('.achips')?.addEventListener('click', e => { const b = e.target.closest('[data-ad]'); if (!b) return; const a = addrs[Number(b.dataset.ad)]; f.a.value = a.a || ''; if (f.ar && a.area) { const k = areas.findIndex(x => x.n === a.area); if (k >= 0) f.ar.value = String(k); } if (a.loc) { loc = a.loc; s.el.querySelector('#locB').innerHTML = `${ic(I.pin)} تم تحديد موقعك ✓`; } drawFee(); });
  s.el.querySelector('#locB').onclick = e => {
    const b = e.currentTarget; if (!navigator.geolocation) return toast('هالتلفون ما بيدعم تحديد الموقع');
    b.disabled = true; b.innerHTML = `${ic(I.pin)} عم نحدد موقعك…`;
    navigator.geolocation.getCurrentPosition(p => { loc = { lat: Math.round(p.coords.latitude * 1e6) / 1e6, lng: Math.round(p.coords.longitude * 1e6) / 1e6, acc: Math.round(p.coords.accuracy) }; b.disabled = false; b.innerHTML = `${ic(I.pin)} تم تحديد موقعك ✓ (دقة ${loc.acc} م)`; },
      () => { b.disabled = false; b.innerHTML = `${ic(I.pin)} حدد موقعي عالخريطة`; toast('ما قدرنا نحدد موقعك. اسمح بالموقع أو اكتب العنوان بالتفصيل'); }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 });
  };
  f.onsubmit = async e => {
    e.preventDefault();
    const err = f.querySelector('#oe'), b = f.querySelector('#ob'); err.textContent = '';
    if (CAT.open === false) return err.textContent = 'استقبال الطلبات متوقف حالياً';
    const name = f.n.value.trim(), phone = latin(f.p.value).replace(/[^\d+]/g, ''), address = f.a.value.trim(), note = f.t.value.trim(), payment = (f.querySelector('input[name=pay]:checked') || {}).value || pays[0];
    const gift = f.gf.checked ? { name: f.gn.value.trim().slice(0, 80), phone: latin(f.gp.value).replace(/[^\d+]/g, '').slice(0, 20), msg: f.gm.value.trim().slice(0, 200) } : null;
    if (!name) return err.textContent = 'يرجى كتابة الاسم';
    if (phone.replace(/\D/g, '').length < 7) return err.textContent = 'يرجى كتابة رقم هاتف صحيح';
    if (gift && !gift.name) return err.textContent = 'اكتب اسم المستلم';
    if (areas.length && !area()) return err.textContent = 'اختار منطقتك';
    if (!address) return err.textContent = 'يرجى كتابة العنوان';
    const lines = cartLines().filter(l => l.it.inStock);
    if (!lines.length && !listImg) return err.textContent = 'السلة فارغة';
    if (lines.length > 150) return err.textContent = 'الطلب الواحد لحد 150 صنف، قسّمه على طلبين';
    const items = lines.map(l => ({ id: l.it.id, pid: l.it.pid || '', sec: l.it.sec || '', name: l.it.name, unit: l.it.unit, qty: l.q, price: priceOf(l.it), total: Math.round(priceOf(l.it) * l.q * 100) / 100, offer: !!(l.it.offer && l.it.offerPrice), w: worldOf(CAT, l.it.sec), ...(cartOpt[l.it.id] ? { opt: cartOpt[l.it.id] } : {}) }));
    const total = items.reduce((a, x) => a + x.total, 0);
    const code = String(Math.floor(10000 + Math.random() * 90000));
    const ref = doc(collection(db, 'freshOrders'));
    const sub = load(SUB_KEY, null), a = area(), slot = f.sl.value;
    const usePts = L && f.up && f.up.checked ? Math.min(balance, Math.ceil(total / Math.max(1, L.val))) : 0;
    const rcode = f.rf ? f.rf.value.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10) : '';
    b.disabled = true; b.textContent = 'جارٍ إرسال الطلب...';
    try {
      const lc = L ? (myCode || await lcode(phone)) : '';
      const data = { status: 'new', createdAt: serverTimestamp(), day: dayKey(), code, items, total, name: name.slice(0, 80), phone: phone.slice(0, 20), address: address.slice(0, 300), note: note.slice(0, 500), payment: String(payment).slice(0, 80), preorder: night,
        slot: String(slot).slice(0, 40), ...(sub && notifOn() ? { push: sub } : {}), ...(a ? { area: String(a.n).slice(0, 60), deliveryFee: Number(a.fee) || 0, feeAuto: true } : {}), ...(loc ? { loc } : {}), ...(gift ? { gift } : {}),
        ...(listImg ? { hasList: true } : {}), ...(lc ? { lc } : {}), ...(usePts ? { usePts } : {}), ...(rcode && rcode !== lc ? { ref: rcode } : {}) };
      await setDoc(ref, data);
      if (listImg) { const bt = writeBatch(db); bt.set(doc(collection(db, 'freshOrders', ref.id, 'msgs')), { from: 'customer', name: name.slice(0, 80), text: 'صورة قائمتي', kind: 'list', img: listImg, at: serverTimestamp() }); bt.update(ref, { lastMsgAt: serverTimestamp(), lastMsgFrom: 'customer', lastMsgKind: 'list' }); await bt.commit().catch(() => {}); }
      pushNotify('order-new', ref.id);
      const prev = load(ORDERS_KEY, []);
      save(INFO_KEY, { ...info, name, phone, address: gift ? info.address || '' : address, pay: payment, area: a ? a.n : info.area, slot, loc: gift ? info.loc : loc });
      if (f.sv.checked && !gift) { const l = f.svl.value, list = load(ADDR_KEY, []).filter(x => x.l !== l); list.unshift({ l, a: address, area: a ? a.n : '', loc }); save(ADDR_KEY, list.slice(0, 4)); }
      save(ORDERS_KEY, [{ id: ref.id, code, at: Date.now() }, ...prev].slice(0, 10));
      save(NOTE_KEY, '');
      if (sharedOn()) sharedOrdered();
      cart = {}; cartInfo = {}; cartOpt = {}; save(CART_KEY, cart); save(CARTI_KEY, cartInfo); save(OPT_KEY, cartOpt);
      const sz = season(), first = shortName(name), acc = payAccs().find(x => payment === 'تحويل ' + x.n);
      s.el.innerHTML = `<div class="done"><span class="ok">${ic(I.check)}</span>
        ${sz ? `<p class="sgreet">${esc(sz.greet)}</p>` : ''}<h1>شكراً يا ${esc(first)}</h1>
        <p class="thanks">${esc(pickThanks())}</p>
        <p style="color:var(--mute);margin:10px 0 0">رقم الطلب</p><div class="code" dir="ltr">#${esc(code)}</div>
        <p style="color:var(--mute)">${listImg ? 'طلب بصورة قائمة' : `${items.length} ${plural(items.length)} · ${esc(money(total))}`}${a ? ` + توصيل ${esc(a.fee ? money(a.fee) : 'مجاني')}` : ''}<br>${night ? `سيبدأ تجهيز طلبك الساعة ${esc(hourText(Hh.from))}، و` : ''}${a && !listImg ? 'رح نبلّش التجهيز أول ما يستلمه المجهز.' : 'سنرسل لك رسوم التوصيل لتوافق عليها قبل التجهيز.'}</p>
        ${acc ? `<div class="accbox"><span>الدفع بتحويل <b>${esc(acc.n)}</b></span><b class="ltr">${esc(acc.acc)}</b><small>حوّل بعد ما يتأكد المجموع، وارفع صورة الإيصال من صفحة الطلب.</small></div>` : ''}
        ${!notifOn() && notifPossible() ? `<button class="btn line" id="okNotif" style="margin-top:12px">${ic(I.bell)} بلّغني وين صار طلبي</button>` : ''}
        <button class="btn" id="trackNow" style="margin-top:10px">تابع طلبك</button>
        <button class="btn line" data-close style="margin-top:8px">العودة إلى الأصناف</button></div>`;
      s.el.querySelector('#trackNow').onclick = () => { s.close(); openTrack(ref.id); };
      s.el.querySelector('#okNotif')?.addEventListener('click', enableNotif);
      route(true);
    } catch (x) {
      console.warn(x);
      b.disabled = false; b.innerHTML = `${ic(I.check)} تأكيد الطلب`;
      err.textContent = /unavailable|network/.test(x.code || '') ? 'لا يوجد اتصال بالإنترنت، حاول مرة أخرى' : 'تعذّر إرسال الطلب، حاول مرة أخرى';
    }
  };
}

/* ---------- متابعة الطلب والمحادثة والتقييم ---------- */
const STATUS = { new: 'بانتظار استلام طلبك', awaiting: 'بانتظار موافقتك على رسوم التوصيل', preparing: 'يتم تجهيز طلبك', done: 'تم تجهيز طلبك وخرج للتوصيل', canceled: 'تم إلغاء الطلب' };
let bannerUnsub = null, bannerId = null, bannerLast = null;
function recentOrder() { const o = load(ORDERS_KEY, [])[0]; return o && Date.now() - o.at < 3 * 864e5 ? o : null; }
function drawBanner(o, d) {
  const box = document.getElementById('orderBanner'); if (!box) return;
  if (!d) { box.innerHTML = ''; return; }
  const done = d.status === 'canceled' || (d.status === 'done' && d.rating);
  const unread = d.lastMsgFrom === 'staff' && (toMs(d.lastMsgAt) > (load('almaya-fresh-seen-' + o.id, 0)));
  box.innerHTML = done ? '' : `<button class="obanner ${d.status === 'awaiting' ? 'hot' : ''}" id="obOpen" style="margin-top:12px"><span class="dotst"></span><span class="main"><b>طلبك <span dir="ltr">#${esc(d.code)}</span>: ${esc(d.status === 'done' && !d.rating ? 'قيّم طلبك' : STATUS[d.status] || '')}</b>
    <small>${d.status === 'awaiting' ? 'اضغط لعرض رسوم التوصيل والموافقة' : unread ? 'لديك رسالة جديدة من فريق المايا' : 'اضغط لمتابعة الطلب'}</small></span>${unread ? '<i class="mdot"></i>' : ''}${ic(I.chev)}</button>`;
  box.querySelector('#obOpen')?.addEventListener('click', () => openTrack(o.id));
}
let bannerData = null;
function renderOrderBanner(redraw) {
  const o = recentOrder();
  if (!o) { bannerData = null; drawBanner(null, null); return; }
  if (bannerId !== o.id) {
    bannerUnsub && bannerUnsub(); bannerId = o.id; bannerLast = null;
    bannerUnsub = onSnapshot(doc(db, 'freshOrders', o.id), s => {
      if (!s.exists()) { bannerData = null; drawBanner(o, null); return; }
      const d = s.data();
      if (bannerLast && bannerLast !== d.status) { beep(); localNotify(`طلبك #${d.code}`, STATUS[d.status] || '', '#o=' + o.id); }
      bannerLast = d.status; bannerData = d; drawBanner(o, d);
    }, () => drawBanner(o, null));
  } else if (redraw && bannerData) drawBanner(o, bannerData);
}
const toMs = t => t && t.toMillis ? t.toMillis() : 0;
function openMyOrders() {
  const list = load(ORDERS_KEY, []);
  const s = sheet(`${head('طلباتي')}${list.length ? `<div class="olist">${list.map(o => `<div class="orow"><button data-o="${esc(o.id)}">${ic(I.receipt)}<b>طلب ${o.code ? '<span dir="ltr">#' + esc(o.code) + '</span>' : ''}</b><span class="mute" style="font-size:13px">${esc(new Date(o.at).toLocaleDateString('ar-IQ-u-nu-latn'))}</span>${ic(I.chev)}</button><button class="again" data-re="${esc(o.id)}">${ic(I.cart)} اطلب نفسه</button></div>`).join('')}</div>`
    : `<div class="done" style="padding:30px 10px"><span class="ok" style="background:var(--red-s);color:var(--red)">${ic(I.receipt)}</span><h1 style="font-size:20px">ما في طلبات بعد</h1><p style="color:var(--mute)">بس تطلب، بيطلع طلبك هون وبتتابعه خطوة بخطوة.</p><button class="btn" data-close>تسوّق الآن</button></div>`}`);
  s.el.onclick = e => { const b = e.target.closest('[data-o]'); if (b) { s.close(); openTrack(b.dataset.o); } const r = e.target.closest('[data-re]'); if (r) reorder(r.dataset.re, r); };
}
// «اطلب نفس طلبك السابق» بكبسة وحدة
async function reorder(id, btn) {
  btn.disabled = true; btn.innerHTML = '<span class="spin" style="width:18px;height:18px;margin:0"></span>';
  try {
    const d = await getDoc(doc(db, 'freshOrders', id)); if (!d.exists()) throw 0;
    const items = d.data().items || [];
    const pids = new Set(items.map(x => x.pid).filter(Boolean));
    await (pids.size === items.length ? store.ensure(pid => pids.has(pid)) : store.ensureAll());
    let added = 0, missing = [];
    for (const x of items) { const it = store.get(x.id); if (it && it.inStock) { if (x.opt) cartOpt[it.id] = x.opt; cart[it.id] = Math.max(cart[it.id] || 0, Number(x.qty) || 1); cartInfo[it.id] = slim(it); added++; } else missing.push(x.name); }
    save(CART_KEY, cart); save(CARTI_KEY, cartInfo); save(OPT_KEY, cartOpt); Object.keys(cart).forEach(sharedPush);
    document.querySelector('.back')?.remove(); renderCart(); renderNav(); bump();
    toast(added ? `انضاف ${added} ${plural(added)} للسلة${missing.length ? ` · ${missing.length} خالص حالياً` : ''}` : 'أصناف هالطلب خالصة حالياً');
    if (added) openCart();
  } catch (e) { btn.disabled = false; btn.innerHTML = `${ic(I.cart)} اطلب نفسه`; toast('تعذّر تحميل الطلب'); }
}
// صورة من الكاميرا أو المعرض، مصغّرة ومضغوطة
async function shrink(file, max = 1100, maxLen = 380000) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    let k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight)), q = 0.82, out = '';
    for (let t = 0; t < 8; t++) {
      const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
      out = c.toDataURL('image/jpeg', q); if (out.length < maxLen) break;
      if (q > 0.6) q -= 0.08; else k *= 0.85;
    }
    return out;
  } finally { URL.revokeObjectURL(url); }
}
function pickPhoto(cb, capture = true) {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; if (capture) inp.capture = 'environment';
  inp.onchange = async () => { const f = inp.files[0]; if (!f) return; try { cb(await shrink(f)); } catch (e) { toast('ما قدرنا نقرأ الصورة'); } };
  inp.click();
}
// المجموع بعد البدائل (متل حساب المجهز)
function adjTotal(o) {
  const items = o.items || [], subs = o.subs || {}, ans = o.subAns || {};
  let t = Number(o.total) || 0;
  for (const k in subs) { const it = items[Number(k)]; if (!it) continue; t -= Number(it.total) || 0; if (!subs[k].none && ans[k] === 'ok') t += Math.round((Number(subs[k].qty) || 0) * (Number(subs[k].price) || 0) * 100) / 100; }
  return Math.max(0, Math.round(t * 100) / 100);
}
const TL_ICON = { sent: I.receipt, fee: I.coin, prep: I.bag, photo: I.camera, out: I.truck };
function openTrack(id) {
  const s = sheet(`<div id="tk"><div class="spin"></div></div>`, 'full');
  let ord = null, msgs = [], lastStatus = null, lastCount = -1;
  const un1 = onSnapshot(doc(db, 'freshOrders', id), d => {
    if (!d.exists()) { s.el.querySelector('#tk').innerHTML = `${head('متابعة الطلب')}<div class="empty">لم يتم العثور على الطلب</div>`; return; }
    ord = d.data();
    if (lastStatus && lastStatus !== ord.status) beep();
    lastStatus = ord.status; draw();
  }, () => { s.el.querySelector('#tk').innerHTML = `${head('متابعة الطلب')}<div class="empty">تعذّر تحميل الطلب</div>`; });
  const un2 = onSnapshot(query(collection(db, 'freshOrders', id, 'msgs'), orderBy('at'), limit(200)), q => {
    msgs = q.docs.map(x => ({ id: x.id, ...x.data({ serverTimestamps: 'estimate' }) }));
    const last = msgs[msgs.length - 1];
    if (lastCount >= 0 && msgs.length > lastCount && last.from === 'staff') { beep(); localNotify(last.kind === 'photo' ? 'صوّرنالك طلبك 📸' : 'رسالة من فريق المايا', last.text, '#o=' + id); }
    const photosChanged = lastCount >= 0 && msgs.filter(m => m.kind === 'photo').length !== (s._ph || 0);
    s._ph = msgs.filter(m => m.kind === 'photo').length;
    lastCount = msgs.length; if (photosChanged && ord) draw(); else drawChat();
  }, () => {});
  s.onClose = () => { un1(); un2(); renderOrderBanner(true); };
  const known = load(ORDERS_KEY, []);
  if (!known.some(o => o.id === id)) save(ORDERS_KEY, [{ id, code: '', at: Date.now() }, ...known].slice(0, 10));
  const tm = t => { const ms = toMs(t); return ms ? new Date(ms).toLocaleTimeString('ar-IQ-u-nu-latn', { hour: 'numeric', minute: '2-digit' }) : ''; };
  function timeline(o) {
    const st = o.status, photos = msgs.filter(m => m.kind === 'photo');
    const rows = [['sent', 'استلمنا طلبك', o.createdAt, true]];
    if (!o.feeAuto) rows.push(['fee', st === 'awaiting' ? 'بانتظار موافقتك على التوصيل' : 'رسوم التوصيل', o.claimedAt, ['awaiting', 'preparing', 'done'].includes(st)]);
    rows.push(['prep', st === 'new' ? 'بانتظار المجهز يستلم طلبك' : o.claimedName ? `قيد التجهيز · ${o.claimedName}` : 'قيد التجهيز', o.feeAuto ? o.claimedAt : o.customerAt || o.updatedAt, ['preparing', 'done'].includes(st)]);
    if (photos.length) rows.push(['photo', 'صوّرنالك طلبك', photos[photos.length - 1].at, true]);
    rows.push(['out', 'خرج للتوصيل', o.doneAt, st === 'done']);
    const curIdx = rows.findIndex(r => !r[3]);
    return `<ol class="tline">${rows.map((r, i) => `<li class="${r[3] ? 'ok' : i === curIdx ? 'cur' : ''}"><span class="tdot">${ic(TL_ICON[r[0]])}</span><b>${esc(r[1])}</b>${r[3] && tm(r[2]) ? `<small>${esc(tm(r[2]))}</small>` : ''}</li>`).join('')}</ol>`;
  }
  function draw() {
    const o = ord, fee = Number(o.deliveryFee) || 0, itemsTot = adjTotal(o), grand = itemsTot + fee;
    const box = s.el.querySelector('#tk');
    const keepChat = box.querySelector('#chatIn')?.value || '';
    const photos = msgs.filter(m => m.kind === 'photo' && /^data:image\//.test(m.img || ''));
    const subs = o.subs || {}, ans = o.subAns || {}, items = o.items || [];
    const pend = Object.keys(subs).filter(k => !ans[k]);
    const acc = payAccs().find(x => o.payment === 'تحويل ' + x.n);
    const fresh = items.map((it, i) => [it, i]).filter(([it]) => (it.w || 'fresh') === 'fresh');
    box.innerHTML = `${head('طلب #' + (o.code || ''))}
      ${o.status === 'canceled' ? `<div class="closed">تم إلغاء الطلب${o.cancelReason ? ': ' + esc(o.cancelReason) : ''}</div>` : timeline(o)}
      ${o.preorder && o.status === 'new' ? `<div class="hours">${ic(I.clock)}<span>طلبك مسبق، وسيبدأ تجهيزه مع بداية الدوام.</span></div>` : ''}
      ${pend.length && ['awaiting', 'preparing'].includes(o.status) ? `<div class="subcard"><b>${ic(I.warn)} خلص صنف من طلبك، اختار البديل</b>${pend.map(k => { const it = items[Number(k)] || {}, x = subs[k]; return `<div class="subrow"><div><s>${esc(it.name || '')}</s><span>البديل: <b>${esc(x.name)}</b> · ${esc(num(x.qty))} ${esc(x.unit || '')} × ${esc(num(x.price))}</span></div><div class="row"><button class="btn sm" data-sa="${esc(k)}" data-v="ok">${ic(I.check)} موافق</button><button class="btn sm line" data-sa="${esc(k)}" data-v="no">بلا بديل</button></div></div>`; }).join('')}</div>` : ''}
      ${o.status === 'awaiting' ? `<div class="feecard"><p>${o.hasList ? 'جهّزنا قائمتك، وهيدا المجموع مع التوصيل' : 'حدّد فريق المايا رسوم التوصيل إلى عنوانك'}</p>${o.hasList ? `<div class="feerow"><span>مجموع الأصناف</span><b>${esc(money(o.total))}</b></div>` : ''}<div class="feerow"><span>رسوم التوصيل</span><b>${esc(money(fee))}</b></div><div class="feerow big"><span>الإجمالي مع التوصيل</span><b>${esc(money(grand))}</b></div>
        <button class="btn" id="tkOk">${ic(I.check)} موافق، جهّزوا طلبي</button><button class="btn line" id="tkNo" style="margin-top:8px">إلغاء الطلب</button></div>` : ''}
      ${photos.length ? `<div class="ophotos"><b>${ic(I.camera)} صورة طلبك قبل ما يطلع</b><div class="oprow">${photos.map(m => `<img src="${esc(m.img)}" alt="صورة الطلب" data-zoom>`).join('')}</div><small>صوّرها ${esc(photos[photos.length - 1].name || 'فريق المايا')}</small></div>` : ''}
      ${acc && !['canceled'].includes(o.status) ? `<div class="accbox">${o.paidOk ? `<span>${ic(I.check)} وصلنا مبلغ التحويل، شكراً</span>` : o.paidClaim ? `<span>${ic(I.clock)} وصلنا إيصالك، عم نتأكد منه</span>` : ['preparing', 'done'].includes(o.status) ? `<span>الدفع بتحويل <b>${esc(acc.n)}</b> · ${esc(money(Math.max(0, grand - (Number(o.ptsUsed) || Number(o.usePts) || 0) * ((loy() || {}).val || 0))))}</span><b class="ltr">${esc(acc.acc)}</b><button class="btn sm" id="tkRc">${ic(I.camera)} ارفع صورة الإيصال</button>` : `<span>الدفع بتحويل <b>${esc(acc.n)}</b>. رح يطلع المبلغ النهائي هون بعد ما يستلم المجهز طلبك، وبعدين بترفع صورة الإيصال.</span>`}</div>` : ''}
      <p class="tkstatus">${esc(STATUS[o.status] || '')}</p>
      ${o.gift ? `<div class="giftcard">${ic(I.gift)}<span>هدية لـ<b>${esc(o.gift.name)}</b>${o.gift.msg ? ` · «${esc(o.gift.msg)}»` : ''}</span></div>` : ''}
      ${o.slot ? `<p class="mute" style="font-size:13px;margin:-6px 0 10px">${ic(I.clock)} وقت التوصيل: ${esc(o.slot)}${o.area ? ' · ' + esc(o.area) : ''}</p>` : ''}
      ${!notifOn() && notifPossible() && !['done', 'canceled'].includes(o.status) ? `<button class="notifbar" id="tkNotif" style="margin:0 0 12px">${ic(I.bell)}<span><b>بلّغني بكل جديد عن طلبي</b><small>إشعار عالتلفون لما تتغيّر الحالة أو توصلك رسالة</small></span></button>` : ''}
      ${o.status === 'done' ? (o.rating ? `<div class="rated">${'★'.repeat(o.rating)}${'☆'.repeat(5 - o.rating)}<span>شكراً لتقييمك</span></div>` : `<div class="rate"><b>كيف كانت تجربتك مع هذا الطلب؟</b><div class="stars" id="stars">${[1, 2, 3, 4, 5].map(n => `<button data-r="${n}" aria-label="${n} من 5">${ic(I.star)}</button>`).join('')}</div>
        ${fresh.length ? `<p class="mute" style="font-size:13px;margin:8px 0 4px">كيف كانت طزاجة الفريش؟</p><div class="irates">${fresh.slice(0, 12).map(([it, i]) => `<div class="ir" data-i="${i}"><span>${esc(it.name)}</span><button data-ir="1" aria-label="طازة">${ic(I.up)}</button><button data-ir="-1" aria-label="مش طازة">${ic(I.down)}</button></div>`).join('')}</div>` : ''}
        <textarea class="in" id="rNote" rows="2" maxlength="300" placeholder="ملاحظتك (اختياري)"></textarea><button class="btn" id="rSend" disabled>إرسال التقييم</button></div>`) : ''}
      ${o.status === 'done' && !o.issue ? `<button class="btn line" id="tkIssue" style="margin-bottom:12px">${ic(I.warn)} بلّغ عن مشكلة بالطلب</button>` : o.issue ? `<p class="mute" style="font-size:13px">${ic(I.warn)} وصلنا بلاغك، وفريق المايا رح يتواصل معك.</p>` : ''}
      <details class="tkitems"><summary>${o.hasList && !items.length ? 'طلب بصورة قائمة' : `${items.length} ${plural(items.length)} · ${esc(money(itemsTot))}`}${fee ? ` + توصيل ${esc(money(fee))}` : ''}</summary>
        ${items.map((it, i) => `<div class="ci"><div class="info"><b>${subs[i] && ans[i] === 'ok' ? `<s>${esc(it.name)}</s> ← ${esc(subs[i].name)}` : esc(it.name)}</b><small>${esc(num(it.qty))} ${esc(it.unit)} × ${esc(num(it.price))}${it.opt ? ' · ' + esc(it.opt) : ''}${subs[i] && ans[i] === 'no' ? ' · بلا بديل' : ''}</small></div><span class="lt">${esc(num(it.total))}</span></div>`).join('')}
        ${o.ptsUsed ? `<div class="ci"><div class="info"><b>خصم نقاط</b><small>${esc(num(o.ptsUsed))} نقطة</small></div></div>` : ''}${o.ptsEarned ? `<p class="mute" style="font-size:13px">${ic(I.coin)} ربحت ${esc(num(o.ptsEarned))} نقطة من هالطلب</p>` : ''}</details>
      ${o.status !== 'canceled' ? `<div class="chat"><h4>${ic(I.chat)} محادثة مع فريق المايا</h4><div class="msgs" id="msgs"></div>
        <form class="composer" id="chatF"><input class="in" id="chatIn" maxlength="500" placeholder="اكتب رسالتك..." value="${esc(keepChat)}"><button class="btn" aria-label="إرسال">${ic(I.send)}</button></form></div>` : ''}
      ${o.status === 'new' ? '<button class="btn line" id="tkCancel" style="margin-top:14px">إلغاء الطلب</button>' : ''}`;
    box.querySelector('#tkOk')?.addEventListener('click', e => act(e.target.closest('button'), { status: 'preparing', customerAt: serverTimestamp(), lastCust: 'agree' }, 'تم تأكيد طلبك'));
    const cancel = async e => { const btn = e.target.closest('button'); if (!(await confirmBox('هل تريد إلغاء الطلب؟'))) return; act(btn, { status: 'canceled', customerAt: serverTimestamp(), canceledByCustomer: true, lastCust: 'cancel' }, 'تم إلغاء الطلب'); };
    box.querySelector('#tkNo')?.addEventListener('click', cancel);
    box.querySelector('#tkCancel')?.addEventListener('click', cancel);
    box.querySelector('#tkNotif')?.addEventListener('click', enableNotif);
    box.querySelectorAll('[data-sa]').forEach(b => b.onclick = () => act(b, { subAns: { ...ans, [b.dataset.sa]: b.dataset.v }, customerAt: serverTimestamp(), lastCust: 'sub' }, b.dataset.v === 'ok' ? 'وافقت على البديل' : 'تمام، بلا بديل'));
    box.querySelector('#tkRc')?.addEventListener('click', e => pickPhoto(img => sendWithImage(e.target.closest('button'), 'receipt', 'إيصال الدفع', img, { paidClaim: true, lastCust: 'paid' }, 'وصلنا الإيصال'), false));
    box.querySelector('#tkIssue')?.addEventListener('click', () => issueSheet());
    box.querySelectorAll('[data-zoom]').forEach(im => im.onclick = () => { const z = sheet(`<img src="${im.src}" alt="" style="width:100%;border-radius:14px">`, 'viewer'); z.el.onclick = () => z.close(); });
    let rating = 0; const rates = {};
    box.querySelector('#stars')?.addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (!b) return; rating = Number(b.dataset.r); box.querySelectorAll('#stars button').forEach(x => x.classList.toggle('on', Number(x.dataset.r) <= rating)); box.querySelector('#rSend').disabled = false; });
    box.querySelector('.irates')?.addEventListener('click', e => { const b = e.target.closest('[data-ir]'); if (!b) return; const row = b.closest('[data-i]'); rates[row.dataset.i] = Number(b.dataset.ir); row.querySelectorAll('[data-ir]').forEach(x => x.classList.toggle('on', x === b)); });
    box.querySelector('#rSend')?.addEventListener('click', e => act(e.target.closest('button'), { rating, ratingNote: box.querySelector('#rNote').value.trim().slice(0, 300), ratedAt: serverTimestamp(), ...(Object.keys(rates).length ? { itemRates: rates } : {}) }, 'شكراً لتقييمك'));
    const cf = box.querySelector('#chatF');
    if (cf) cf.onsubmit = e => {
      e.preventDefault();
      const inp = box.querySelector('#chatIn'), text = inp.value.trim(); if (!text) return;
      inp.value = '';
      const b = writeBatch(db);
      b.set(doc(collection(db, 'freshOrders', id, 'msgs')), { from: 'customer', name: String(o.name || '').slice(0, 80), text: text.slice(0, 500), at: serverTimestamp() });
      b.update(doc(db, 'freshOrders', id), { lastMsgAt: serverTimestamp(), lastMsgFrom: 'customer', lastMsgKind: 'text' });
      b.commit().then(() => pushNotify('msg', id)).catch(() => { inp.value = text; toast('تعذّر إرسال الرسالة'); });
    };
    drawChat();
  }
  function issueSheet() {
    let img = '';
    const z = sheet(`${head('بلّغ عن مشكلة')}<p class="mute" style="margin:-4px 0 10px">احكيلنا شو صار، وإذا فيك صوّر المشكلة. فريق المايا رح يتواصل معك.</p>
      <textarea class="in" id="isT" rows="3" maxlength="400" placeholder="مثلاً: اللحم مش طازة، أو ناقص صنف"></textarea>
      <div class="row" style="margin:10px 0"><button class="btn line" id="isP">${ic(I.camera)} أضف صورة</button><span id="isI"></span></div><button class="btn" id="isS">إرسال البلاغ</button>`);
    z.el.querySelector('#isP').onclick = () => pickPhoto(x => { img = x; z.el.querySelector('#isI').innerHTML = `<img src="${x}" alt="" style="height:54px;border-radius:10px">`; }, false);
    z.el.querySelector('#isS').onclick = e => { const t = z.el.querySelector('#isT').value.trim(); if (!t && !img) return toast('اكتب شو المشكلة'); sendWithImage(e.target, 'issue', '⚠️ مشكلة بالطلب: ' + (t || 'بالصورة'), img, { issue: true, lastCust: 'issue' }, 'وصلنا بلاغك').then(ok => ok && z.close()); };
  }
  async function sendWithImage(btn, kind, text, img, orderFields, okMsg) {
    btn.disabled = true;
    try {
      const b = writeBatch(db);
      b.set(doc(collection(db, 'freshOrders', id, 'msgs')), { from: 'customer', name: String(ord.name || '').slice(0, 80), text: text.slice(0, 500), kind, ...(img ? { img } : {}), at: serverTimestamp() });
      b.update(doc(db, 'freshOrders', id), { ...orderFields, customerAt: serverTimestamp(), lastMsgAt: serverTimestamp(), lastMsgFrom: 'customer', lastMsgKind: kind });
      await b.commit(); pushNotify('order', id); toast(okMsg); return true;
    } catch (x) { btn.disabled = false; toast('تعذّر الإرسال، حاول مرة أخرى'); return false; }
  }
  function drawChat() {
    const box = s.el.querySelector('#msgs'); if (!box) return;
    box.innerHTML = msgs.length ? msgs.map(m => `<div class="msg ${m.from === 'customer' ? 'me' : ''}">${m.from === 'staff' ? `<b>${esc(m.name || 'فريق المايا')}</b>` : ''}${/^data:image\//.test(m.img || '') ? `<img src="${esc(m.img)}" alt="" class="mimg">` : ''}<span>${esc(m.text)}</span></div>`).join('') : '<p class="mute" style="text-align:center;font-size:13px;margin:8px 0">لديك سؤال عن طلبك؟ اكتب لنا هنا.</p>';
    box.scrollTop = box.scrollHeight;
    if (ord && ord.lastMsgAt) save('almaya-fresh-seen-' + id, toMs(ord.lastMsgAt));
  }
  async function act(btn, data, okMsg) {
    btn.disabled = true;
    try { await updateDoc(doc(db, 'freshOrders', id), data); pushNotify('order', id); toast(okMsg); }
    catch (x) { btn.disabled = false; toast('تعذّر تنفيذ العملية، حاول مرة أخرى'); }
  }
}
function confirmBox(t, yes = 'نعم، إلغاء الطلب') {
  return new Promise(res => {
    let ok = false;
    const s = sheet(`<h3 style="font-size:19px;margin:0 0 14px">${esc(t)}</h3><button class="btn" id="cbY">${esc(yes)}</button><button class="btn line" data-close style="margin-top:8px">تراجع</button>`);
    s.onClose = () => res(ok);
    s.el.querySelector('#cbY').onclick = () => { ok = true; s.close(); };
  });
}
function toast(t) { document.querySelector('.toast')?.remove(); const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 3000); }

/* ---------- صفحات العروض (الفلاير) ---------- */
function openOffers() {
  const fl = activeFlyers();
  const s = sheet(`<div class="vhead"><h3>عروض المايا</h3><span class="vcount" id="vc" dir="ltr">${fl.length ? `1 / ${fl.length}` : ''}</span>${fl.length ? `<button class="x" id="vz" aria-label="تكبير">${ic(I.zoom)}</button>` : ''}<button class="x" data-close aria-label="إغلاق">${ic(I.x)}</button></div>
    ${fl.length ? `<div class="slides" id="sl">${fl.map(f => `<div class="slide"><div class="simg" data-coll="media" data-img="${esc(f.id)}" data-v="${esc(f.v)}"><span class="phi"><span class="spin"></span></span></div></div>`).join('')}</div>
      ${CAT.flyersUntil ? `<p class="vuntil">العروض سارية حتى ${esc(CAT.flyersUntil.split('-').reverse().join('/'))}</p>` : ''}`
      : `<div class="done" style="padding:60px 16px"><span class="ok" style="background:var(--red-s);color:var(--red)">${ic(I.tag)}</span><h1 style="font-size:22px">لا توجد عروض حالياً</h1><p style="color:var(--mute)">تابعنا، العروض الجديدة تظهر هنا أولاً.</p></div>`}`, 'viewer');
  const sl = s.el.querySelector('#sl');
  if (sl) {
    sl.querySelectorAll('[data-img]').forEach(showImg);
    sl.onscroll = () => { const i = Math.round(Math.abs(sl.scrollLeft) / sl.clientWidth); s.el.querySelector('#vc').textContent = `${Math.min(fl.length, i + 1)} / ${fl.length}`; };
    s.el.querySelector('#vz').onclick = () => s.el.classList.toggle('zoomed');
  }
}

/* ---------- فرص الاستثمار ---------- */
function openSpaces() {
  const sp = (CAT.spaces || []).slice().sort((a, b) => (a.status === 'booked') - (b.status === 'booked'));
  const wa = latin(CAT.waNumber || '').replace(/\D/g, '');
  const s = sheet(`${head('فرص الاستثمار في المايا')}<p class="mute" style="margin:-4px 0 12px">مساحات للإيجار والاستثمار والإعلان داخل AL-MAYA Hyper Market.</p>
    ${sp.length ? sp.map(x => `<div class="space ${x.status === 'booked' ? 'res' : ''}">
      ${x.imgV ? `<div class="spimg" data-coll="media" data-img="${esc(x.imgId || x.id)}" data-v="${esc(x.imgV)}"><span class="phi">${ic(I.building)}</span></div>` : ''}
      <div class="spbd"><div class="sph"><b>${esc(x.title)}</b><span class="st ${x.status === 'booked' ? 'r' : 'a'}">${x.status === 'booked' ? 'محجوز' : 'متاح'}</span></div>
      <div class="sptags">${x.type ? `<span>${esc(x.type)}</span>` : ''}${x.area ? `<span>${esc(num(x.area))} م²</span>` : ''}${x.fit ? `<span>يناسب: ${esc(x.fit)}</span>` : ''}</div>
      ${x.desc ? `<p>${esc(x.desc)}</p>` : ''}<p class="spprice">${x.price ? esc(money(x.price)) + (x.period ? ' / ' + esc(x.period) : '') : 'السعر عند التواصل'}</p>
      ${x.status === 'booked' ? '' : `<div class="spact">${wa ? `<a class="btn wa" href="https://wa.me/${esc(wa)}?text=${encodeURIComponent('مرحباً، أنا مهتم بـ «' + x.title + '» في المايا هايبر ماركت، أرجو تزويدي بالتفاصيل.')}" target="_blank" rel="noopener">${ic(I.wa)} واتساب</a>` : ''}<button class="btn line" data-lead="${esc(x.id)}">سجّل اهتمامك</button></div>`}</div></div>`).join('')
      : `<div class="done" style="padding:40px 16px"><span class="ok" style="background:var(--red-s);color:var(--red)">${ic(I.building)}</span><h1 style="font-size:20px">لا توجد مساحات متاحة حالياً</h1><p style="color:var(--mute)">تابعنا، نعلن هنا عن أي مساحة جديدة.</p></div>`}`, 'full');
  s.el.querySelectorAll('[data-img]').forEach(el => io ? io.observe(el) : showImg(el));
  s.el.onclick = e => { const b = e.target.closest('[data-lead]'); if (b) { const x = sp.find(y => y.id === b.dataset.lead); if (x) leadForm(x); } };
}
function leadForm(x) {
  const info = load(INFO_KEY, {});
  const s = sheet(`${head('سجّل اهتمامك')}<p class="mute" style="margin:-4px 0 12px">${esc(x.title)}</p><form id="lf" novalidate>
    <label class="f"><span>الاسم</span><input class="in" name="n" value="${esc(info.name)}"></label>
    <label class="f"><span>رقم الهاتف</span><input class="in" name="p" type="tel" dir="ltr" style="text-align:right" value="${esc(info.phone)}"></label>
    <label class="f"><span>نوع النشاط</span><input class="in" name="b" placeholder="مثلاً: صيدلية، مطعم، ملابس"></label>
    <label class="f"><span>ملاحظة (اختياري)</span><textarea class="in" name="t" rows="2"></textarea></label>
    <div class="err" id="le"></div><button class="btn">إرسال</button></form>`);
  const f = s.el.querySelector('#lf');
  f.onsubmit = async e => {
    e.preventDefault();
    const err = f.querySelector('#le'), name = f.n.value.trim(), phone = latin(f.p.value).replace(/[^\d+]/g, '');
    if (!name) return err.textContent = 'يرجى كتابة الاسم';
    if (phone.replace(/\D/g, '').length < 7) return err.textContent = 'يرجى كتابة رقم هاتف صحيح';
    try {
      await setDoc(doc(collection(db, 'leads')), { spaceId: x.id, spaceTitle: String(x.title).slice(0, 120), name: name.slice(0, 80), phone: phone.slice(0, 20), business: f.b.value.trim().slice(0, 120), note: f.t.value.trim().slice(0, 500), status: 'new', createdAt: serverTimestamp() });
      s.el.innerHTML = `<div class="done"><span class="ok">${ic(I.check)}</span><h1 style="font-size:22px">وصلنا اهتمامك</h1><p style="color:var(--mute)">ستتواصل معك إدارة المايا قريباً.</p><button class="btn" data-close>حسناً</button></div>`;
    } catch (x2) { err.textContent = 'تعذّر الإرسال، حاول مرة أخرى'; }
  };
}

/* ---------- التثبيت كتطبيق ---------- */
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isAndroid = /android/i.test(navigator.userAgent);
const canInstall = () => !standalone() && (installEvt || isIOS || isAndroid);
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; if (curView() === 'home') route(true); });
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
function install() {
  if (installEvt) { installEvt.prompt(); installEvt.userChoice.finally(() => { installEvt = null; route(true); }); return; }
  location.href = 'install.html';
}

/* ---------- الإشعارات ---------- */
const notifOn = () => 'Notification' in window && Notification.permission === 'granted';
const notifPossible = () => ('Notification' in window && Notification.permission !== 'denied') || (isIOS && !standalone());
const b64u = s => { s = String(s).replace(/-/g, '+').replace(/_/g, '/'); const raw = atob(s + '='.repeat((4 - s.length % 4) % 4)); return Uint8Array.from(raw, c => c.charCodeAt(0)); };
async function pushCall(path, body) {
  if (!pushReady()) return null;
  try { const r = await fetch(pushURL() + path, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(body), keepalive: true }); return r.ok ? r.json().catch(() => ({})) : null; } catch (e) { return null; }
}
const pushNotify = (type, id) => pushCall('/notify', { type, id });
async function localNotify(title, body, hash) {
  try {
    if (!document.hidden || !notifOn() || !('serviceWorker' in navigator)) return;
    const r = await navigator.serviceWorker.getRegistration(); if (!r) return;
    r.showNotification(title, { body, icon: 'icon-192.png', badge: 'icon-192.png', data: { url: 'fresh.html' + (hash || '') }, dir: 'rtl', lang: 'ar' });
  } catch (e) {}
}
async function enableNotif() {
  if (isIOS && !standalone()) {
    sheet(`${head('الإشعارات على الآيفون')}<p>Apple بتسمح بالإشعارات بس لما يكون تطبيق المايا مضاف عالشاشة الرئيسية.</p>
      <ol class="howto"><li>ثبّت التطبيق عالشاشة الرئيسية.</li><li>افتحه من الأيقونة الجديدة.</li><li>اكبس على الجرس وفعّل الإشعارات.</li></ol>
      <a class="btn" href="install.html" style="text-decoration:none">${ic(I.install)} كيف بثبّت التطبيق؟</a>`);
    return;
  }
  if (!('Notification' in window)) return toast('هالمتصفح ما بيدعم الإشعارات');
  const p = await Notification.requestPermission();
  if (p !== 'granted') { toast('ما تم السماح بالإشعارات. فيك تفعّلها من إعدادات التلفون'); return route(true); }
  toast('تم تفعيل الإشعارات');
  if (pushReady() && 'serviceWorker' in navigator) {
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = (await reg.pushManager.getSubscription()) || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(PUSH.vapid) });
      const js = sub.toJSON(), slimSub = { endpoint: js.endpoint, keys: js.keys };
      save(SUB_KEY, slimSub);
      await pushCall('/subscribe', { kind: 'customer', sub: slimSub });
      // نربط الطلبات الحالية بالإشعارات
      for (const o of load(ORDERS_KEY, []).filter(o => Date.now() - o.at < 3 * 864e5)) updateDoc(doc(db, 'freshOrders', o.id), { push: slimSub }).catch(() => {});
    } catch (e) { console.warn('push', e); }
  }
  route(true);
}

/* ---------- صفحة الصنف ---------- */
const favToggle = it => { if (fav[it.id]) delete fav[it.id]; else fav[it.id] = slim(it); save(FAV_KEY, fav); };
function openProduct(id, o = {}) {
  let it = itemOf(id); if (!it) return;
  const groups = optGroups(it);
  let chosen = (cartOpt[id] || '').split(' · ').filter(Boolean);
  if (chosen.length !== groups.length) chosen = groups.map(() => '');
  let q = cart[id] || ((Number(it.step) || 1) < 1 ? 1 : (Number(it.step) || 1));
  const s = sheet(`<div id="pp"></div>`, 'full ppsheet');
  const draw = () => {
    it = itemOf(id) || it;
    const d = disc(it), inCart = !!cart[id], w = watch[id];
    const sim = sortItems(store.list(x => x.sec === it.sec && x.id !== id && x.inStock)).slice(0, 12);
    s.el.querySelector('#pp').innerHTML = `<div class="ppimg ${phClass(it)}" ${phAttr(it)}>${phInner(it)}${badgeHTML(it)}
        <button class="hb r" data-close aria-label="إغلاق">${ic(I.x)}</button><button class="hb l ${fav[id] ? 'on' : ''}" id="ppFav" aria-label="المفضلة">${ic(I.heart)}</button><button class="hb l2" id="ppShare" aria-label="مشاركة">${ic(I.share)}</button></div>
      <div class="ppbd"><h1>${esc(it.name)}</h1>
        <div class="pppr">${it.offer && it.offerPrice ? `<b>${esc(money(it.offerPrice))}</b><s>${esc(money(it.price))}</s>${d ? `<span class="pct">-${d}%</span>` : ''}` : `<b>${esc(money(it.price))}</b>`}<small>/ ${esc(it.unit)}</small></div>
        ${it.desc ? `<p class="ppds">${esc(it.desc)}</p>` : ''}
        ${it.kit ? `<div class="kitbox"><b>${ic(I.bag)} شو بالسلة</b><ul>${String(it.kit).split(/\n|،|,/).map(x => x.trim()).filter(Boolean).map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
        ${groups.map((g, gi) => `<div class="optg"><b>${gi === 0 && it.sec === 'meat' ? 'طريقة التقطيع' : gi === 1 && it.sec === 'meat' ? 'الدهن' : 'اختار'}</b><div class="optc">${g.map(x => `<button data-og="${gi}" data-ov="${esc(x)}" class="${chosen[gi] === x ? 'on' : ''}">${esc(x)}</button>`).join('')}</div></div>`).join('')}
        ${it.inStock ? `<div class="ppq">${stepper(it, q)}<button class="btn pp-cart" id="ppAdd" ${CAT.open === false ? 'disabled' : ''}>${ic(I.cart)}<span class="ppb"><b>${inCart ? 'تحديث السلة' : 'أضف للسلة'}</b><small>${esc(money(priceOf(it) * q))}</small></span></button></div>${inCart ? `<button class="btn line sm" id="ppDel" style="margin-top:8px">${ic(I.trash)} شيل من السلة</button>` : ''}`
          : `<div class="closed" style="margin:10px 0">نفد مؤقتاً</div>`}
        <button class="btn line" id="ppWatch" style="margin-top:10px">${ic(I.bell)} ${w ? 'رح نبلّغك ✓ (اكبس لتلغي)' : it.inStock ? 'نبّهني إذا نزل سعره' : 'نبّهني لما يرجع'}</button>
        ${sim.length ? `<h2 class="h2">أصناف مشابهة</h2><div class="hrow" id="ppSim">${sim.map(mini).join('')}</div>` : ''}</div>`;
    lazyImages(s.el);
    const P = s.el.querySelector('#pp');
    P.querySelector('#ppFav').onclick = e => { favToggle(it); e.currentTarget.classList.toggle('on', !!fav[id]); toast(fav[id] ? 'انضاف للمفضّلة' : 'انشال من المفضّلة'); if (curView() === 'home') route(true); };
    P.querySelector('#ppShare').onclick = () => { const url = location.origin + location.pathname + `#p=${encodeURIComponent(id)}&pp=${encodeURIComponent(it.pid || '')}`; if (navigator.share) navigator.share({ title: it.name, text: `${it.name} — ${money(priceOf(it))} بالمايا`, url }).catch(() => {}); else { navigator.clipboard?.writeText(url); toast('تم نسخ الرابط'); } };
    P.querySelectorAll('[data-og]').forEach(b => b.onclick = () => { chosen[Number(b.dataset.og)] = b.dataset.ov; draw(); });
    const st = P.querySelector('.ppq .step');
    if (st) {
      st.onclick = e => { const sp = Number(it.step) || 1; if (e.target.closest('[data-inc]')) q = round(q + sp, sp); if (e.target.closest('[data-dec]')) q = Math.max(sp, round(q - sp, sp)); draw(); };
      st.oninput = e => { const t = e.target.closest('[data-q]'); clearTimeout(t._t); t._t = setTimeout(() => { const v = parseFloat(latin(t.value).replace(/[٫,]/g, '.')); if (isFinite(v) && v > 0) { q = v; draw(); } }, 600); };
    }
    P.querySelector('#ppAdd')?.addEventListener('click', () => {
      if (groups.length && chosen.some(x => !x)) { toast(it.sec === 'meat' ? 'اختار طريقة التقطيع أول' : 'اختار من الخيارات أول'); P.querySelector('.optg')?.classList.add('need'); return; }
      setQty(id, q, groups.length ? chosen.join(' · ') : undefined); toast(inCart ? 'تحدّثت السلة' : 'انضاف للسلة'); s.close();
    });
    P.querySelector('#ppDel')?.addEventListener('click', () => { setQty(id, 0); s.close(); });
    P.querySelector('#ppWatch').onclick = () => { toggleWatch(it); draw(); };
    const simEl = P.querySelector('#ppSim'); if (simEl) simEl.addEventListener('click', e => { const c = e.target.closest('.mini[data-id]'); if (c && !e.target.closest('button')) { s.close(); openProduct(c.dataset.id); } else onQtyClick(e); });
    if (o.needOpt) { P.querySelector('.optg')?.classList.add('need'); o.needOpt = false; }
  };
  draw();
  if (!store.S.parts || !Object.keys(store.S.index || {}).filter(pid => store.S.index[pid].c === it.sec).every(pid => store.S.parts[pid])) store.ensureSec(it.sec).then(() => { if (document.body.contains(s.el)) draw(); }).catch(() => {});
}
// «نبّهني» : بيشتغل عالتلفون دايماً، وبإشعار إذا الإشعارات مفعّلة
function toggleWatch(it) {
  if (watch[it.id]) { delete watch[it.id]; save(WATCH_KEY, watch); toast('لغينا التنبيه'); return; }
  watch[it.id] = { pid: it.pid || '', name: it.name, out: !it.inStock, price: priceOf(it), at: Date.now() };
  save(WATCH_KEY, watch);
  const sub = load(SUB_KEY, null);
  if (sub && notifOn()) pushCall('/watch', { id: it.id, sub });
  toast(it.inStock ? 'رح نبلّغك إذا نزل سعره' : 'رح نبلّغك لما يرجع');
  if (!notifOn() && notifPossible()) setTimeout(() => toast('فعّل الإشعارات ليوصلك التنبيه حتى والتطبيق مسكّر'), 3200);
}
let watchLoaded = false;
function checkWatch() {
  const ids = Object.keys(watch); if (!ids.length) return;
  if (!watchLoaded) { watchLoaded = true; const pids = new Set(ids.map(id => watch[id].pid).filter(Boolean)); store.ensure(pid => pids.has(pid)).then(() => { if (curView() === 'home') checkWatch(); }).catch(() => {}); }
  const hits = ids.map(id => [id, store.get(id), watch[id]]).filter(([, it, w]) => it && it.inStock && (w.out || priceOf(it) < w.price));
  const box = document.getElementById('watchBox'); if (!box || !hits.length) return;
  box.innerHTML = hits.map(([id, it, w]) => `<button class="wnote" data-wid="${esc(id)}">${ic(I.bell)}<span><b>${w.out ? 'رجع متوفر' : 'نزل سعره'}: ${esc(it.name)}</b><small>${esc(money(priceOf(it)))}${!w.out ? ` بدل ${esc(money(w.price))}` : ''}</small></span>${ic(I.chev)}</button>`).join('');
  box.onclick = e => { const b = e.target.closest('[data-wid]'); if (!b) return; const id = b.dataset.wid; delete watch[id]; save(WATCH_KEY, watch); b.remove(); openProduct(id); };
}

/* ---------- عن المايا + واتساب ---------- */
const waNum = () => latin(CAT.waNumber || '').replace(/\D/g, '');
function waFab() {
  document.querySelector('.wafab')?.remove();
  if (curView() !== 'home' || !waNum()) return;
  const a = document.createElement('a'); a.className = 'wafab'; a.target = '_blank'; a.rel = 'noopener'; a.setAttribute('aria-label', 'واتساب المايا');
  a.href = `https://wa.me/${waNum()}?text=${encodeURIComponent('مرحباً المايا، عندي سؤال')}`; a.innerHTML = ic(I.wa);
  document.body.appendChild(a);
}
function openAbout() {
  const A = CAT.about || {}, Hh = hours(), wa = waNum();
  const s = sheet(`${head('عن المايا')}<div class="about"><img src="mark.png" alt="" class="abmark"><h2 dir="ltr">AL-MAYA Hyper Market</h2><p class="mute">${esc(A.text || 'هايبر ماركت المايا: فريش طازة كل يوم، وكل أقسام الهايبر، لباب بيتك.')}</p>
    <div class="abrows">${A.address ? `<div>${ic(I.pin)}<span><b>العنوان</b>${esc(A.address)}</span></div>` : ''}
      <div>${ic(I.clock)}<span><b>أوقات التوصيل</b>من ${esc(hourText(Hh.from))} لـ ${esc(hourText(Hh.to))}${A.hours ? '<br>' + esc(A.hours) : ''}</span></div>
      ${A.phone ? `<div>${ic(I.chat)}<span><b>الهاتف</b><a href="tel:${esc(latin(A.phone).replace(/[^\d+]/g, ''))}" dir="ltr">${esc(A.phone)}</a></span></div>` : ''}</div>
    <div class="abbtns">${A.map ? `<a class="btn" href="${esc(A.map)}" target="_blank" rel="noopener">${ic(I.pin)} افتح عالخريطة</a>` : ''}${wa ? `<a class="btn wa" href="https://wa.me/${esc(wa)}" target="_blank" rel="noopener">${ic(I.wa)} واتساب</a>` : ''}</div>
    ${socialHTML()}${creditHTML()}</div>`, 'full');
}

/* ---------- اكتب قائمتك: منلاقيلك الأصناف ---------- */
const NUMW = { 'نص': 0.5, 'نصف': 0.5, 'ربع': 0.25, 'واحد': 1, 'وحده': 1, 'حبه': 1, 'اثنين': 2, 'ثنين': 2, 'تنين': 2, 'كيلوين': 2, 'ثلاث': 3, 'ثلاثه': 3, 'تلات': 3, 'تلاته': 3, 'اربع': 4, 'اربعه': 4, 'خمس': 5, 'خمسه': 5, 'ست': 6, 'سته': 6, 'سبع': 7, 'سبعه': 7, 'ثمان': 8, 'ثمانيه': 8, 'تسع': 9, 'تسعه': 9, 'عشر': 10, 'عشره': 10 };
const UNITW = /^(كيلو|كيلوات|كغ|كيلوغرام|كيلوين|غرام|غم|علبه|علب|كيس|اكياس|حبات|قطعه|قطع|باكيت|باكيتات|كرتونه|كراتين|لتر|ربطه|حزمه|صحن|درزن|دزينه|من|و)$/;
function parseLine(line) {
  let words = norm(latin(line)).replace(/[×x*:\-–]/g, ' ').split(' ').filter(Boolean), q = null;
  words = words.filter(w => { const n = parseFloat(w.replace(/[٫,]/g, '.')); if (isFinite(n) && /^[\d.,٫]+$/.test(w) && q === null) { q = n; return false; } if (NUMW[w] != null && q === null) { q = NUMW[w]; if (w === 'كيلوين') return false; return false; } return true; });
  if (words.includes('كيلوين')) q = q || 2;
  const name = words.filter(w => !UNITW.test(w)).join(' ');
  return { q: q || 1, name };
}
function openWriteList() {
  const s = sheet(`${head('اكتب قائمتك')}<p class="mute" style="margin:-4px 0 10px">كل صنف بسطر، متل ما بتكتبها عالورقة. مثلاً:<br><b>2 كيلو طماطة</b> · <b>نص كيلو جبنة عكاوي</b> · <b>3 علب معجون</b></p>
    <div class="wlbox"><textarea class="in" id="wlT" rows="6" placeholder="2 كيلو طماطة&#10;خيار&#10;نص كيلو لحم مفروم&#10;رز"></textarea>${SR ? `<button class="tb" id="wlM" aria-label="بالصوت">${ic(I.mic)}</button>` : ''}</div>
    <button class="btn" id="wlGo" style="margin-top:10px">${ic(I.search)} لاقيلي الأصناف</button><div id="wlOut"></div>`, 'full');
  const T = s.el.querySelector('#wlT'), out = s.el.querySelector('#wlOut');
  T.value = sessionStorage.getItem('almaya-wl') || '';
  T.oninput = () => sessionStorage.setItem('almaya-wl', T.value);
  s.el.querySelector('#wlM')?.addEventListener('click', e => listen(e.currentTarget, t => { T.value = (T.value ? T.value.trim() + '\n' : '') + t.replace(/ و /g, '\n'); T.oninput(); }));
  s.el.querySelector('#wlGo').onclick = async () => {
    const lines = T.value.split(/\n|،|,/).map(x => x.trim()).filter(Boolean).slice(0, 60);
    if (!lines.length) return toast('اكتب صنف واحد على الأقل');
    out.innerHTML = `<p class="mute" style="text-align:center">عم نلاقي الأصناف…</p>${skel(2)}`;
    try { await store.ensureAll(); } catch (e) { out.innerHTML = '<div class="empty">تعذّر تحميل الأصناف. تأكد من الإنترنت.</div>'; return; }
    const rows = lines.map(l => { const p = parseLine(l); const m = p.name ? searchItems(p.name).filter(it => it.inStock).slice(0, 4) : []; return { l, ...p, m, pick: m.length ? 0 : -1, on: m.length > 0 }; });
    const drawR = () => {
      const ok = rows.filter(r => r.on && r.pick >= 0), miss = rows.filter(r => r.pick < 0);
      out.innerHTML = `<div class="wlres">${rows.map((r, i) => `<div class="wlr ${r.pick < 0 ? 'miss' : ''}"><label class="check"><input type="checkbox" data-wi="${i}" ${r.on ? 'checked' : ''} ${r.pick < 0 ? 'disabled' : ''}><span class="wll">${esc(r.l)}</span></label>
        ${r.pick >= 0 ? `<select class="in sm" data-ws="${i}">${r.m.map((it, k) => `<option value="${k}" ${k === r.pick ? 'selected' : ''}>${esc(it.name)} · ${esc(num(priceOf(it)))}</option>`).join('')}</select>` : '<span class="mute" style="font-size:13px">ما لقينا، رح نحطه ملاحظة للمجهز</span>'}</div>`).join('')}</div>
        <button class="btn" id="wlAdd" ${ok.length || miss.length ? '' : 'disabled'}>${ic(I.cart)} أضف ${ok.length} ${plural(ok.length)} للسلة${miss.length ? ` + ${miss.length} ملاحظة` : ''}</button>`;
      out.querySelector('#wlAdd').onclick = () => {
        ok.forEach(r => { const it = r.m[r.pick], sp = Number(it.step) || 1; const qq = /كيلو/.test(it.unit) ? r.q : Math.max(1, Math.round(r.q)); cart[it.id] = round(Math.max(sp, (cart[it.id] || 0) + qq), sp); cartInfo[it.id] = slim(it); sharedPush(it.id); });
        save(CART_KEY, cart); save(CARTI_KEY, cartInfo);
        if (miss.length) { const n0 = load(NOTE_KEY, ''); save(NOTE_KEY, (n0 ? n0 + '\n' : '') + 'كمان بدي: ' + miss.map(r => r.l).join('، ')); }
        sessionStorage.removeItem('almaya-wl'); renderCart(); renderNav(); bump(); s.close();
        toast(`انضاف ${ok.length} ${plural(ok.length)} للسلة`); if (ok.length || miss.length) openCart();
      };
    };
    out.onchange = e => { const c = e.target.closest('[data-wi]'), sel = e.target.closest('[data-ws]'); if (c) rows[Number(c.dataset.wi)].on = c.checked; if (sel) rows[Number(sel.dataset.ws)].pick = Number(sel.value); drawR(); };
    drawR();
  };
}

/* ---------- صوّر قائمتك ---------- */
function openPhotoList() {
  const s = sheet(`${head('صوّر قائمتك')}<div class="done" style="padding:10px 6px"><span class="ok" style="background:var(--red-s);color:var(--red)">${ic(I.camera)}</span>
    <p>اكتب أغراضك عورقة متل العادة وصوّرها. المجهز بيقرأها وبيجهّز طلبك، وبنبعتلك المجموع لتوافق قبل التوصيل.</p>
    <button class="btn" id="plCam">${ic(I.camera)} صوّر الورقة</button><button class="btn line" id="plGal" style="margin-top:8px">اختار صورة من التلفون</button></div>`);
  const go = img => { s.close(); openCart({ listImg: img }); };
  s.el.querySelector('#plCam').onclick = () => pickPhoto(go, true);
  s.el.querySelector('#plGal').onclick = () => pickPhoto(go, false);
}

/* ---------- سلة العيلة المشتركة ---------- */
let SC = load(SC_KEY, null), scUnsub = null, scPending = {}, scTimer = null, scApplying = false;
const sharedOn = () => !!(SC && SC.id);
const rid = n => { const A = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789', b = crypto.getRandomValues(new Uint8Array(n)); return [...b].map(x => A[x % A.length]).join(''); };
const scEntry = id => { const it = itemOf(id); if (!it || !cart[id]) return null; return { q: cart[id], n: it.name, p: it.price, op: it.offerPrice || 0, o: !!it.offer, u: it.unit, c: it.sec, pid: it.pid || '', iv: it.imgV || 0, s: Number(it.step) || 1, ...(cartOpt[id] ? { opt: cartOpt[id] } : {}) }; };
function sharedPush(id) {
  if (!sharedOn() || scApplying) return;
  scPending[id] = true; clearTimeout(scTimer);
  scTimer = setTimeout(() => {
    const upd = { updatedAt: serverTimestamp() };
    Object.keys(scPending).forEach(k => { const e = scEntry(k); upd['items.' + k] = e || deleteField(); });
    scPending = {};
    updateDoc(doc(db, 'sharedCarts', SC.id), upd).catch(() => toast('ما قدرنا نحدّث سلة العيلة'));
  }, 450);
}
function sharedListen() {
  scUnsub && scUnsub(); scUnsub = null;
  if (!sharedOn()) return;
  scUnsub = onSnapshot(doc(db, 'sharedCarts', SC.id), d => {
    if (!d.exists()) { leaveShared(true); return; }
    const items = d.data().items || {};
    scApplying = true;
    const next = {}, nextOpt = {};
    for (const id in items) { const e = items[id]; next[id] = Number(e.q) || 0; if (e.opt) nextOpt[id] = e.opt; if (!store.get(id)) cartInfo[id] = { id, pid: e.pid, name: e.n, sec: e.c, unit: e.u, price: e.p, step: e.s || 1, offer: !!e.o, offerPrice: e.op || 0, inStock: true, imgV: e.iv || null }; }
    cart = next; cartOpt = { ...nextOpt }; save(CART_KEY, cart); save(OPT_KEY, cartOpt); save(CARTI_KEY, cartInfo);
    Object.keys(items).forEach(redrawItem); document.querySelectorAll('.pc[data-id], .mini[data-id]').forEach(el => { if (!items[el.dataset.id]) redrawItem(el.dataset.id); });
    renderCart(); renderNav(); scApplying = false;
  }, () => {});
}
async function openShared() {
  const link = () => location.origin + location.pathname + '#sc=' + SC.id;
  if (sharedOn()) {
    const s = sheet(`${head('سلة العيلة')}<p>إنت هلق بسلة مشتركة. أي حدا بيفتح الرابط بيشوف نفس السلة وبيزيد عليها، والطلب بيعمله واحد بس.</p>
      <div class="sclink ltr">${esc(link())}</div><button class="btn wa" id="scWa">${ic(I.wa)} ابعت الرابط عواتساب</button><button class="btn line" id="scCp" style="margin-top:8px">${ic(I.copy)} نسخ الرابط</button><button class="btn line" id="scLv" style="margin-top:8px;color:var(--red)">اطلع من السلة المشتركة</button>`);
    s.el.querySelector('#scWa').onclick = () => window.open(`https://wa.me/?text=${encodeURIComponent('زيد اللي بدك ياه على سلة المايا تبعنا 🛒\n' + link())}`, '_blank', 'noopener');
    s.el.querySelector('#scCp').onclick = () => { navigator.clipboard?.writeText(link()); toast('تم نسخ الرابط'); };
    s.el.querySelector('#scLv').onclick = () => { leaveShared(); s.close(); };
    return;
  }
  const s = sheet(`${head('سلة العيلة')}<div class="done" style="padding:10px 6px"><span class="ok" style="background:var(--red-s);color:var(--red)">${ic(I.users)}</span>
    <p>اعمل سلة مشتركة وابعت رابطها للعيلة. كل واحد بيزيد اللي بدو ياه من تلفونه، وبتشوفوا نفس السلة سوا لحظة بلحظة.</p><button class="btn" id="scNew">${ic(I.users)} اعمل سلة العيلة</button></div>`);
  s.el.querySelector('#scNew').onclick = async e => {
    e.target.disabled = true;
    const id = rid(20), items = {}; Object.keys(cart).forEach(k => { const x = scEntry(k); if (x) items[k] = x; });
    try { await setDoc(doc(db, 'sharedCarts', id), { items, updatedAt: serverTimestamp(), by: String(load(INFO_KEY, {}).name || '').slice(0, 40) }); SC = { id, at: Date.now() }; save(SC_KEY, SC); sharedListen(); s.close(); openShared(); route(true); }
    catch (x) { e.target.disabled = false; toast('تعذّر إنشاء السلة المشتركة'); }
  };
}
async function joinShared(id) {
  if (!/^[A-Za-z0-9]{16,40}$/.test(id) || (SC && SC.id === id)) return;
  if (!(await confirmBox('انضم لسلة العيلة المشتركة؟ الأصناف اللي بسلتك رح تنضاف عليها.', 'انضم'))) return;
  try {
    const upd = { updatedAt: serverTimestamp() }; Object.keys(cart).forEach(k => { const x = scEntry(k); if (x) upd['items.' + k] = x; });
    await updateDoc(doc(db, 'sharedCarts', id), upd);
    SC = { id, at: Date.now() }; save(SC_KEY, SC); sharedListen(); toast('صرت بسلة العيلة'); route(true);
  } catch (e) { toast('هالرابط مش شغّال أو انحذفت السلة'); }
}
function leaveShared(silent) { scUnsub && scUnsub(); scUnsub = null; SC = null; save(SC_KEY, null); if (!silent) toast('طلعت من السلة المشتركة'); route(true); }
function sharedOrdered() { if (!sharedOn()) return; updateDoc(doc(db, 'sharedCarts', SC.id), { items: {}, updatedAt: serverTimestamp() }).catch(() => {}); leaveShared(true); }

/* ---------- وصفات ---------- */
function openRecipe(rid2) {
  const r = recipes().find(x => x.id === rid2); if (!r) return;
  const s = sheet(`<div id="rcp"></div>`, 'full ppsheet');
  const pids = new Set(Object.values(r.ip || {}));
  const draw = () => {
    const rows = (r.items || []).map(x => ({ x, it: store.get(x.id) })), ok = rows.filter(y => y.it && y.it.inStock);
    const tot = ok.reduce((a, y) => a + priceOf(y.it) * (Number(y.x.q) || 1), 0);
    s.el.querySelector('#rcp').innerHTML = `<div class="ppimg ${r.imgV ? 'ph' : 'ph noimg'}" ${r.imgV ? `data-coll="media" data-img="${esc(r.id)}" data-v="${esc(r.imgV)}"` : ''}><span class="phi">${ic(I.pot)}</span><button class="hb r" data-close aria-label="إغلاق">${ic(I.x)}</button></div>
      <div class="ppbd"><h1>${esc(r.title)}</h1>${r.sub ? `<p class="ppds">${esc(r.sub)}</p>` : ''}
        <h2 class="h2">المكوّنات</h2><div class="rlist">${rows.map(y => `<div class="ci ${y.it && y.it.inStock ? '' : 'bad'}"><div class="info"><b>${esc(y.it ? y.it.name : y.x.n || '…')}</b><small>${esc(num(y.x.q || 1))} ${esc(y.it ? y.it.unit : '')}${y.it ? ' × ' + esc(num(priceOf(y.it))) : ''}${y.it && !y.it.inStock ? ' · خالص حالياً' : ''}</small></div></div>`).join('')}</div>
        <button class="btn pp-cart" id="rcAdd" ${ok.length && CAT.open !== false ? '' : 'disabled'}>${ic(I.cart)} حط كل المكوّنات بالسلة · ${esc(money(tot))}</button>
        ${r.steps ? `<h2 class="h2">طريقة التحضير</h2><ol class="rsteps">${String(r.steps).split('\n').map(x => x.trim()).filter(Boolean).map(x => `<li>${esc(x)}</li>`).join('')}</ol>` : ''}</div>`;
    lazyImages(s.el);
    s.el.querySelector('#rcAdd').onclick = () => {
      ok.forEach(y => { const it = y.it, g = optGroups(it); if (g.length && !cartOpt[it.id]) cartOpt[it.id] = g.map(x => x[0]).join(' · '); cart[it.id] = Math.max(cart[it.id] || 0, Number(y.x.q) || 1); cartInfo[it.id] = slim(it); sharedPush(it.id); });
      save(CART_KEY, cart); save(CARTI_KEY, cartInfo); save(OPT_KEY, cartOpt); renderCart(); renderNav(); bump(); s.close();
      toast(`انضافت ${ok.length} مكوّنات للسلة${ok.some(y => optGroups(y.it).length) ? '، وفيك تغيّر التقطيع من صفحة الصنف' : ''}`);
    };
  };
  draw();
  store.ensure(pids.size ? (pid => pids.has(pid)) : undefined).then(() => { if (document.body.contains(s.el)) draw(); }).catch(() => {});
}

/* ---------- نقاط الولاء وكود الصديق ---------- */
const normPhone = p => { let d = latin(p).replace(/\D/g, ''); if (d.startsWith('00')) d = d.slice(2); if (d.startsWith('964')) d = '0' + d.slice(3); if (d.length === 10 && d[0] === '7') d = '0' + d; return d; };
async function lcode(phone) {
  const h = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('almaya:' + normPhone(phone))));
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; return [...h.slice(0, 8)].map(b => A[b % 32]).join('');
}
let loyCache = null;
async function drawLoyalty() {
  const L = loy(), box = document.getElementById('loyBox'), info = load(INFO_KEY, {});
  if (!box || !L) return;
  if (!info.phone) { box.innerHTML = `<div class="loycard">${ic(I.coin)}<span><b>اجمع نقاط مع كل طلب</b><small>كل ${esc(money(L.per))} = نقطة، وكل نقطة = ${esc(money(L.val))} خصم</small></span></div>`; return; }
  try {
    if (!loyCache || loyCache.phone !== info.phone || Date.now() - loyCache.at > 120000) { const c = await lcode(info.phone); const d = await getDoc(doc(db, 'loyalty', c)); loyCache = { phone: info.phone, code: c, at: Date.now(), pts: d.exists() ? Math.floor(Number(d.data().pts) || 0) : 0 }; }
    const b2 = document.getElementById('loyBox'); if (!b2) return;
    b2.innerHTML = `<div class="loycard">${ic(I.coin)}<span><b>نقاطك: ${esc(num(loyCache.pts))} نقطة${loyCache.pts ? ` = ${esc(money(loyCache.pts * L.val))}` : ''}</b><small>${L.ref ? `كودك <b class="ltr">${esc(loyCache.code)}</b> · صديقك بياخد ${esc(num(L.ref))} نقطة وإنت كمان` : `كل ${esc(money(L.per))} = نقطة`}</small></span>${L.ref ? `<button class="btn sm line" id="loyShare">${ic(I.share)} شارك</button>` : ''}</div>`;
    b2.querySelector('#loyShare')?.addEventListener('click', () => { const t = `نزّل تطبيق المايا واطلب فريش والصالة لباب بيتك 🛒\nاكتب كودي ${loyCache.code} بأول طلب وخود ${L.ref} نقطة هدية\n${location.origin + location.pathname.replace(/[^/]*$/, '')}install.html`; if (navigator.share) navigator.share({ text: t }).catch(() => {}); else window.open(`https://wa.me/?text=${encodeURIComponent(t)}`, '_blank', 'noopener'); });
  } catch (e) {}
}

/* ---------- الاسم المختصر للترحيب: «أم حسين» و«أبو علي» تبقى كاملة ---------- */
function shortName(n) {
  const w = String(n || '').trim().split(/\s+/);
  return /^(أم|ام|أبو|ابو|أبي|حجي|الحجي|حاج|الحاج|حجية|الحجية|ست|الست|أستاذ|استاذ|الأستاذ|دكتور|الدكتور|د\.?|عبد|عبدال)$/.test(w[0]) && w[1] ? w[0] + ' ' + w[1] : w[0];
}
staffPill();
sharedListen();
