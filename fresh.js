// المايا أونلاين — صفحة الزبائن (فريش والصالة) · Powered by ALBARO Software
import { initializeApp, initializeFirestore, memoryLocalCache, doc, getDoc, onSnapshot, setDoc, updateDoc, collection, query, orderBy, limit, serverTimestamp, writeBatch, deleteField } from './firebase-sdk-13.js';
import { createCatalog, secsOf, secByKey, worldOf, norm, disc, priceOf, WORLDS } from './catalog-core.js';

const CFG = window.APP_CONFIG || {};
const app = initializeApp(CFG.firebase);
const db = initializeFirestore(app, { localCache: memoryLocalCache() });
const ALBARO_URL = 'https://albaro-accounting-26c06.web.app';
const PUSH = CFG.push || {};
const pushURL = () => String(PUSH.worker || CAT.pushWorker || '').trim().replace(/\/$/, '');
const pushReady = () => !!(pushURL() && PUSH.vapid);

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
  cal: '<path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/>', file: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5"/>', leaf: '<path d="M5 19c0-8.5 6-14 15-14 0 9-6 15-14.5 15M5 19l8-8"/>'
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
let cart = load(CART_KEY, {}), cartInfo = load(CARTI_KEY, {});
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
const slim = it => ({ id: it.id, pid: it.pid, name: it.name, sec: it.sec, unit: it.unit, price: it.price, step: it.step, offer: it.offer, offerPrice: it.offerPrice, inStock: it.inStock, imgV: it.imgV });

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
  renderCart(); renderNav(); staffPill();
}
window.addEventListener('hashchange', () => {
  const h = location.hash;
  if (/^#o=/.test(h) || h === '#offers' || h === '#spaces' || h === '#videos' || h === '#orders') { routedOnce = false; return firstRoute(); }
  route();
});
let routedOnce = false;
function firstRoute() {
  if (routedOnce || !catLoaded) return; routedOnce = true;
  const h = location.hash, m = h.match(/^#o=([A-Za-z0-9]{10,40})$/);
  const clear = () => history.replaceState(null, '', location.pathname + location.search);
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
function card(it) {
  const q = cart[it.id] || 0, can = it.inStock && CAT.open !== false, d = disc(it);
  return `<div class="pc ${it.inStock ? '' : 'out'}" data-id="${esc(it.id)}">
    <div class="ph" ${it.imgV ? `data-img="${esc(it.id)}" data-v="${esc(it.imgV)}"` : ''}><span class="phi">${ic(SEC_ICON[it.sec] || I.cart)}</span>${d ? `<span class="ribbon pct">-${d}%</span>` : it.offer ? '<span class="ribbon">عرض</span>' : ''}${it.inStock ? '' : '<span class="soldout">نفد مؤقتاً</span>'}</div>
    <div class="bd"><b class="nm">${esc(it.name)}</b>${it.desc ? `<span class="ds">${esc(it.desc)}</span>` : ''}<div class="pr">${priceHTML(it)}</div>
      <div class="act">${q > 0 && it.inStock ? stepper(it, q) : `<button class="add" data-add="${esc(it.id)}" ${can ? '' : 'disabled'} aria-label="إضافة ${esc(it.name)}">${ic(I.plus)} إضافة</button>`}</div></div></div>`;
}
function mini(it) {
  const d = disc(it), q = cart[it.id] || 0;
  return `<div class="mini" data-id="${esc(it.id)}"><div class="ph" ${it.imgV ? `data-img="${esc(it.id)}" data-v="${esc(it.imgV)}"` : ''}><span class="phi">${ic(SEC_ICON[it.sec] || I.cart)}</span>${d ? `<span class="ribbon pct">-${d}%</span>` : ''}</div>
    <b>${esc(it.name)}</b><div class="mp"><span>${esc(num(priceOf(it)))} <small style="font-weight:600;color:var(--mute)">${esc(CAT.currency || '')}</small>${it.offer ? `<s>${esc(num(it.price))}</s>` : ''}</span>
    <button class="add" data-add="${esc(it.id)}" ${it.inStock && CAT.open !== false ? '' : 'disabled'} aria-label="إضافة ${esc(it.name)}">${q ? `<small style="font-weight:900">${esc(num(q))}</small>` : ic(I.plus)}</button></div></div>`;
}
const stepper = (it, q) => `<div class="step"><button data-dec="${esc(it.id)}" aria-label="إنقاص">−</button><input data-q="${esc(it.id)}" inputmode="decimal" value="${esc(num(q))}" aria-label="الكمية"><span class="u">${esc(it.unit)}</span><button data-inc="${esc(it.id)}" aria-label="زيادة">+</button></div>`;
const sortItems = list => list.sort((a, b) => (b.inStock - a.inStock) || ((b.offer ? 1 : 0) - (a.offer ? 1 : 0)) || a.name.localeCompare(b.name, 'ar'));

function setQty(id, q) {
  const it = itemOf(id); if (!it) return;
  q = round(q, Number(it.step) || 1);
  if (q > 0) { cart[id] = q; cartInfo[id] = slim(it); } else { delete cart[id]; delete cartInfo[id]; }
  save(CART_KEY, cart); save(CARTI_KEY, cartInfo);
  document.querySelectorAll(`.pc[data-id="${CSS.escape(id)}"]`).forEach(el => {
    const tmp = document.createElement('div'); tmp.innerHTML = card(it); const nw = tmp.firstElementChild;
    const oldImg = el.querySelector('.ph img.real');
    if (oldImg) { nw.querySelector('.phi')?.remove(); nw.querySelector('.ph').prepend(oldImg); }
    el.replaceWith(nw); if (!oldImg) lazyImages(nw);
  });
  document.querySelectorAll(`.mini[data-id="${CSS.escape(id)}"] .add`).forEach(b => { b.innerHTML = cart[id] ? `<small style="font-weight:900">${esc(num(cart[id]))}</small>` : ic(I.plus); });
  renderCart(); renderNav();
}
function onQtyClick(e) {
  const a = e.target.closest('[data-add]'), inc = e.target.closest('[data-inc]'), dec = e.target.closest('[data-dec]');
  if (a) { const it = itemOf(a.dataset.add); if (it) setQty(it.id, cart[it.id] ? cart[it.id] + (Number(it.step) || 1) : 1); }
  if (inc) { const it = itemOf(inc.dataset.inc); if (it) setQty(it.id, (cart[it.id] || 0) + (Number(it.step) || 1)); }
  if (dec) { const it = itemOf(dec.dataset.dec); if (it) setQty(it.id, (cart[it.id] || 0) - (Number(it.step) || 1)); }
}
function onQtyInput(e) {
  const t = e.target.closest('[data-q]'); if (!t) return;
  clearTimeout(t._t);
  t._t = setTimeout(() => { const v = parseFloat(latin(t.value).replace(/[٫,]/g, '.')); if (isFinite(v)) setQty(t.dataset.q, v); }, 700);
}
function bindGrid(root) { root.addEventListener('click', onQtyClick); root.addEventListener('input', onQtyInput); }

/* ---------- الصفحة الرئيسية ---------- */
const today = () => dayKey();
function activeFlyers() { const until = CAT.flyersUntil; if (until && until < dayKey()) return []; return CAT.flyers || []; }
function adsList() {
  const list = (PROMO.ads || []).filter(a => a.on !== false && (!a.until || a.until >= today()));
  if (list.length) return list;
  const out = [];
  if (activeFlyers().length) out.push({ id: '_flyers', title: 'عروض المايا', sub: 'شوف صفحات العروض كاملة', cta: 'شوف العروض', href: '#offers' });
  const sz = season();
  out.push({ id: '_welcome', title: sz && /ميلاد|سنة|كريسماس/.test(sz.title) ? 'عروض الكريسماس' : 'أهلاً فيك بالمايا', sub: 'اطلب فريش والصالة ومنوصّلك لبابك', cta: 'تسوّق الآن', href: '#w=fresh', tree: !!(sz && /ميلاد|سنة|كريسماس/.test(sz.title)) });
  if (!out.some(a => a.id === '_flyers')) out.push({ id: '_hall', title: 'الصالة صارت أونلاين', sub: 'غذائية، حلويات ومنظفات بطلب واحد', cta: 'ادخل على الصالة', href: '#w=hall', green: true });
  return out;
}
function adCard(a) {
  const href = a.href || `#ad=${encodeURIComponent(a.id)}`, text = a.text !== false || !a.imgV;
  const snow = '<svg class="snow" viewBox="0 0 320 170" fill="#fff" aria-hidden="true"><circle cx="40" cy="22" r="2"/><circle cx="96" cy="40" r="1.5"/><circle cx="150" cy="18" r="2.4"/><circle cx="20" cy="96" r="1.6"/><circle cx="120" cy="120" r="1.4"/><circle cx="70" cy="150" r="2"/><circle cx="300" cy="150" r="1.6"/><circle cx="180" cy="160" r="1.4"/></svg>';
  return `<a class="ad ${a.green ? 'green' : ''}" href="${href}" aria-label="${esc(a.title || 'إعلان')}">
    ${a.imgV ? `<span class="adimg" data-coll="media" data-img="${esc(a.id)}" data-v="${esc(a.imgV)}"><span class="phi"></span></span>` : snow}
    ${a.tree ? '<img class="tree" src="xmas-tree.webp" alt="">' : ''}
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
function renderHome(soft) {
  const P = document.getElementById('page');
  const ads = adsList(), vids = (PROMO.videos || []).filter(v => v.on !== false && v.yt);
  const high = highList(), feat = sortItems(high.filter(it => it.featured && it.inStock)).slice(0, 14);
  const offers = sortItems(high.filter(it => it.offer && it.inStock)).slice(0, 14);
  const row = feat.length >= 6 ? feat : feat.concat(offers.filter(it => !feat.includes(it))).slice(0, 14);
  const nW = w => store.count(e => e.w === w);
  const cnt = b => high.filter(it => band(b, disc(it))).length;
  const keepScroll = soft && P.querySelector('#ads') ? P.querySelector('#ads').scrollLeft : null;
  P.className = 'home';
  P.innerHTML = `${topBar()}<div class="wrap">
    <button class="qsearch" id="qsBtn">${ic(I.search)}<span>ابحث عن صنف…</span></button>
    <div class="ads" id="ads">${ads.map(adCard).join('')}</div>
    ${ads.length > 1 ? `<div class="dots" id="adDots">${ads.map(() => '<i></i>').join('')}</div>` : ''}
    <div id="orderBanner"></div>
    ${homeNotices()}
    <h2 class="h2">تسوّق حسب القسم</h2>
    <div class="tiles2">
      <a class="wt" href="#w=fresh"><img src="home-fresh.jpg" alt="لحوم طازة" loading="lazy"><span class="shade"></span><span class="badge">طازة كل يوم</span><b>فريش</b><small>${esc(secsOf(CAT).filter(s => s.w === 'fresh').map(s => s.n).join(' · '))}</small><span class="go">ادخل ${ic(I.chev)}</span></a>
      <a class="wt hall" href="#w=hall"><img src="home-hall.jpg" alt="رفوف الصالة" loading="lazy"><span class="shade"></span><span class="badge">كل أقسام الهايبر</span><b>الصالة</b><small>${esc(secsOf(CAT).filter(s => s.w === 'hall').map(s => s.n).join(' · '))}</small><span class="go">ادخل ${ic(I.chev)}</span></a>
    </div>
    <div class="h2row"><h2>خصومات</h2><a href="#d=all">كل العروض</a></div>
    <div class="discs">${['25', '50', '75'].map(b => `<a class="dc d${b}" href="#d=${b}"><small>خصومات حتى</small><b>${b}%</b><span>${store.S.highReady ? (cnt(b) ? cnt(b) + ' صنف' : 'قريباً') : '…'}</span></a>`).join('')}</div>
    ${canInstall() ? `<button class="installbar" id="installBtn" style="margin-top:14px">${ic(I.install)}<span><b>ثبّت تطبيق المايا</b><small>اطلب أسرع من أيقونة على شاشتك</small></span></button>`
      : !notifOn() && notifPossible() ? `<button class="notifbar" id="notifBar">${ic(I.bell)}<span><b>فعّل الإشعارات</b><small>كرمال يوصلك وين صار طلبك والعروض الجديدة</small></span>${ic(I.chev)}</button>` : ''}
    ${vids.length ? `<div class="h2row"><h2>شاهد إعلانات المايا</h2></div><div class="hrow" id="vrow">${vids.map((v, i) => `<button class="vc" data-vi="${i}"><img src="https://i.ytimg.com/vi/${esc(v.yt)}/hqdefault.jpg" alt="" loading="lazy"><span class="pl">${ic(I.play)}</span>${v.title ? `<b>${esc(v.title)}</b>` : ''}</button>`).join('')}</div>` : ''}
    ${row.length ? `<div class="h2row"><h2>${feat.length ? 'الأكثر طلباً' : 'عروض اليوم'}</h2><a href="#d=all">الكل</a></div><div class="hrow" id="frow">${row.map(mini).join('')}</div>` : ''}
    <button class="spacecard" id="spBtn"><span class="si">${ic(I.building)}</span><span><b>فرص الاستثمار داخل المايا هايبر</b><small>مساحات للإيجار والاستثمار والإعلان</small></span>${ic(I.chev)}</button>
    ${socialHTML()}
    ${creditHTML()}</div>`;
  lazyImages(P);
  const box = P.querySelector('#ads'); if (keepScroll != null) box.scrollLeft = keepScroll; setupCarousel(box);
  P.querySelector('#qsBtn').onclick = () => { location.hash = 'q='; };
  P.querySelector('#bellBtn').onclick = enableNotif;
  P.querySelector('#notifBar')?.addEventListener('click', enableNotif);
  P.querySelector('#installBtn')?.addEventListener('click', install);
  P.querySelector('#spBtn').onclick = openSpaces;
  P.querySelector('#vrow')?.addEventListener('click', e => { const b = e.target.closest('[data-vi]'); if (b) openVideos(Number(b.dataset.vi)); });
  const fr = P.querySelector('#frow'); if (fr) bindGrid(fr);
  renderOrderBanner(true);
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
function renderWorld(soft) {
  const h = H(), w = h.get('w') === 'hall' ? 'hall' : 'fresh', sec = h.get('s') || '';
  const secs = secsOf(CAT).filter(s => s.w === w), P = document.getElementById('page');
  const ready = store.S.index && Object.keys(store.S.index).filter(pid => store.S.index[pid].w === w).every(pid => store.S.parts[pid] && store.S.parts[pid].v === store.S.index[pid].v);
  if (!soft || !P.querySelector('#wbody')) {
    P.className = '';
    P.innerHTML = `<header class="wtop ${w}"><button class="tb" id="wBack" aria-label="رجوع">${ic(I.back)}</button><span class="tt"><b>${esc(WORLDS[w])}</b><small>${w === 'fresh' ? 'طازة كل يوم · منوصّله لبابك' : 'كل أقسام الهايبر · بطلب واحد'}</small></span><button class="tb" id="wSearch" aria-label="بحث">${ic(I.search)}</button></header>
      <nav class="wchips ${w}" aria-label="الأقسام"><a href="#w=${w}" class="${sec ? '' : 'on'}">الكل</a>${secs.map(s => `<a href="#w=${w}&s=${esc(s.k)}" class="${sec === s.k ? 'on' : ''}">${esc(s.n)}</a>`).join('')}</nav>
      <div class="wbody" id="wbody"><div class="spin"></div></div>`;
    P.querySelector('#wBack').onclick = () => { location.hash = ''; };
    P.querySelector('#wSearch').onclick = () => { location.hash = `q=&w=${w}`; };
  }
  const body = P.querySelector('#wbody');
  if (!ready) {
    store.ensureWorld(w).then(() => { if (curView() === 'world') renderWorld(true); }).catch(() => { body.innerHTML = '<div class="empty">تعذّر تحميل الأصناف. تأكد من الإنترنت.</div>'; });
    if (!store.list(it => worldOfIt(it) === w).length) return;
  }
  const items = sortItems(store.list(it => worldOfIt(it) === w && (!sec || it.sec === sec)));
  if (soft && body.querySelector('#grid') && items.length === pageItems.length && items.every((it, i) => it === pageItems[i])) return;
  const head = `<p class="count">${items.length} ${plural(items.length)}${sec ? ' · ' + esc((secByKey(CAT, sec) || {}).n || '') : ''}</p>`;
  body.innerHTML = head + '<div id="wgrid"></div>';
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
  mountGrid(P.querySelector('#dgrid'), items, store.S.highReady ? 'ما في أصناف بهالخصم حالياً. تابعنا، العروض بتتجدد.' : '<div class="spin"></div>');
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

/* ---------- البحث ---------- */
function renderSearch(soft) {
  const h = H(), q0 = h.get('q') || '', w = h.get('w') || '', P = document.getElementById('page');
  if (!soft || !P.querySelector('#sq')) {
    P.className = '';
    P.innerHTML = `<header class="wtop plain"><button class="tb" id="wBack" aria-label="رجوع">${ic(I.back)}</button><input class="tsearch" id="sq" type="search" placeholder="${w ? 'ابحث بـ' + esc(WORLDS[w] || '') : 'ابحث بكل المايا'}…" value="${esc(q0)}" autocomplete="off" enterkeyhint="search"></header><div class="wbody" id="sbody"></div>`;
    P.querySelector('#wBack').onclick = () => { location.hash = w ? `w=${w}` : ''; };
    const inp = P.querySelector('#sq');
    inp.oninput = () => { clearTimeout(inp._t); inp._t = setTimeout(() => { history.replaceState(null, '', `#q=${encodeURIComponent(inp.value)}${w ? '&w=' + w : ''}`); lastKey = location.hash; drawResults(); }, 250); };
    setTimeout(() => inp.focus(), 50);
  }
  drawResults();
  function drawResults() {
    const body = P.querySelector('#sbody'), q = norm(P.querySelector('#sq').value);
    if (!store.loadedAll()) {
      if (!body.querySelector('.spin') && !body.querySelector('#grid')) body.innerHTML = '<div class="spin"></div><p class="mute" style="text-align:center">جاري تحميل الأصناف… مرة وحدة بس، وبعدين بتنحفظ عتلفونك</p>';
      store.ensureAll().then(() => { if (curView() === 'search') drawResults(); }).catch(() => {});
      if (!store.list().length) return;
    }
    if (!q) { body.innerHTML = '<div class="empty">اكتب اسم الصنف أو الباركود</div>'; return; }
    const items = sortItems(store.list(it => (!w || worldOfIt(it) === w) && (norm(it.name).includes(q) || norm(it.desc).includes(q) || (it.barcode && it.barcode.includes(q)))));
    body.innerHTML = `<p class="count">${items.length} نتيجة</p><div id="qgrid"></div>`;
    mountGrid(body.querySelector('#qgrid'), items, 'ما في أصناف بهالاسم');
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
async function openCart() {
  const info = load(INFO_KEY, {});
  const pays = CAT.payments && CAT.payments.length ? CAT.payments : ['نقداً عند الاستلام'];
  const night = !inHours(), Hh = hours();
  const s = sheet(`${head('سلة الطلب')}<div id="cl"><div class="spin"></div></div>
    ${night ? `<div class="hours" style="margin-top:12px">${ic(I.clock)}<span>طلبك سيُستقبل الآن، ويبدأ تجهيزه الساعة ${esc(hourText(Hh.from))} والتوصيل بعد الساعة ${esc(hourText(Hh.from))}.</span></div>` : ''}
    <form id="fo" novalidate style="margin-top:14px">
      <label class="f"><span>الاسم</span><input class="in" name="n" value="${esc(info.name)}" autocomplete="name"></label>
      <label class="f"><span>رقم الهاتف</span><input class="in" name="p" type="tel" inputmode="tel" dir="ltr" style="text-align:right" value="${esc(info.phone)}" placeholder="07xx xxx xxxx" autocomplete="tel"></label>
      <label class="f"><span>العنوان بالتفصيل</span><input class="in" name="a" value="${esc(info.address)}" placeholder="المنطقة، الشارع، أقرب نقطة دالة" autocomplete="street-address"></label>
      <label class="f"><span>ملاحظة على الطلب (اختياري)</span><textarea class="in" name="t" rows="2" placeholder="مثلاً: اللحم مفروم، الخضار طازجة"></textarea></label>
      <p style="font-weight:700;font-size:14px;margin:0 0 6px">طريقة الدفع</p>
      <div class="pays">${pays.map((p, i) => `<label><input type="radio" name="pay" value="${esc(p)}" ${(info.pay ? info.pay === p : i === 0) ? 'checked' : ''}>${esc(p)}</label>`).join('')}</div>
      <p class="mute" style="font-size:13px;margin:0 0 10px">رسوم التوصيل تُحدَّد حسب عنوانك، وسنعرضها عليك لتوافق عليها قبل تجهيز الطلب.</p>
      <div class="err" id="oe" role="alert"></div>
      <button class="btn" id="ob">${ic(I.check)} تأكيد الطلب</button></form>`);
  const drawLines = () => {
    const lines = cartLines();
    s.el.querySelector('#cl').innerHTML = lines.map(l => `<div class="ci ${l.it.inStock ? '' : 'bad'}"><div class="info"><b>${esc(l.it.name)}</b><small>${esc(money(priceOf(l.it)))} / ${esc(l.it.unit)}${worldOf(CAT, l.it.sec) === 'hall' ? ' · الصالة' : ''}${l.it.inStock ? '' : ' · نفد، لن يُضاف للطلب'}</small></div>
      ${stepper(l.it, l.q)}<span class="lt">${esc(num(priceOf(l.it) * l.q))}</span></div>`).join('') + `<div class="tot"><span>مجموع الأصناف</span><b>${esc(money(cartTotal()))}</b></div>`;
    if (!lines.filter(l => l.it.inStock).length) s.close();
  };
  await refreshCartItems(); drawLines(); renderCart(); renderNav();
  const cl = s.el.querySelector('#cl');
  cl.onclick = e => { onQtyClick(e); drawLines(); };
  cl.oninput = e => { const t = e.target.closest('[data-q]'); if (!t) return; clearTimeout(t._t); t._t = setTimeout(() => { const v = parseFloat(latin(t.value).replace(/[٫,]/g, '.')); if (isFinite(v)) { setQty(t.dataset.q, v); drawLines(); } }, 700); };
  const f = s.el.querySelector('#fo');
  f.onsubmit = async e => {
    e.preventDefault();
    const err = f.querySelector('#oe'), b = f.querySelector('#ob'); err.textContent = '';
    if (CAT.open === false) return err.textContent = 'استقبال الطلبات متوقف حالياً';
    const name = f.n.value.trim(), phone = latin(f.p.value).replace(/[^\d+]/g, ''), address = f.a.value.trim(), note = f.t.value.trim(), payment = (f.querySelector('input[name=pay]:checked') || {}).value || pays[0];
    if (!name) return err.textContent = 'يرجى كتابة الاسم';
    if (phone.replace(/\D/g, '').length < 7) return err.textContent = 'يرجى كتابة رقم هاتف صحيح';
    if (!address) return err.textContent = 'يرجى كتابة العنوان';
    const lines = cartLines().filter(l => l.it.inStock);
    if (!lines.length) return err.textContent = 'السلة فارغة';
    if (lines.length > 150) return err.textContent = 'الطلب الواحد لحد 150 صنف، قسّمه على طلبين';
    const items = lines.map(l => ({ id: l.it.id, name: l.it.name, unit: l.it.unit, qty: l.q, price: priceOf(l.it), total: Math.round(priceOf(l.it) * l.q * 100) / 100, offer: !!(l.it.offer && l.it.offerPrice), w: worldOf(CAT, l.it.sec) }));
    const total = items.reduce((a, x) => a + x.total, 0);
    const code = String(Math.floor(10000 + Math.random() * 90000));
    const ref = doc(collection(db, 'freshOrders'));
    const sub = load(SUB_KEY, null);
    b.disabled = true; b.textContent = 'جارٍ إرسال الطلب...';
    try {
      await setDoc(ref, { status: 'new', createdAt: serverTimestamp(), day: dayKey(), code, items, total, name: name.slice(0, 80), phone: phone.slice(0, 20), address: address.slice(0, 300), note: note.slice(0, 500), payment: String(payment).slice(0, 80), preorder: night, ...(sub && notifOn() ? { push: sub } : {}) });
      pushNotify('order-new', ref.id);
      const prev = load(ORDERS_KEY, []);
      save(INFO_KEY, { name, phone, address, pay: payment });
      save(ORDERS_KEY, [{ id: ref.id, code, at: Date.now() }, ...prev].slice(0, 10));
      cart = {}; cartInfo = {}; save(CART_KEY, cart); save(CARTI_KEY, cartInfo);
      const sz = season(), first = shortName(name);
      s.el.innerHTML = `<div class="done"><span class="ok">${ic(I.check)}</span>
        ${sz ? `<p class="sgreet">${esc(sz.greet)}</p>` : ''}<h1>شكراً يا ${esc(first)}</h1>
        <p class="thanks">${esc(pickThanks())}</p>
        <p style="color:var(--mute);margin:10px 0 0">رقم الطلب</p><div class="code" dir="ltr">#${esc(code)}</div>
        <p style="color:var(--mute)">${items.length} ${plural(items.length)} · ${esc(money(total))}<br>${night ? `سيبدأ تجهيز طلبك الساعة ${esc(hourText(Hh.from))}، و` : ''}سنرسل لك رسوم التوصيل لتوافق عليها قبل التجهيز.</p>
        ${!notifOn() && notifPossible() ? `<button class="btn line" id="okNotif" style="margin-top:12px">${ic(I.bell)} بلّغني وين صار طلبي</button>` : ''}
        <button class="btn" id="trackNow" style="margin-top:10px">تابع طلبك</button>
        <button class="btn line" data-close style="margin-top:8px">العودة إلى الأصناف</button></div>`;
      s.el.querySelector('#trackNow').onclick = () => { s.close(); openTrack(ref.id); };
      s.el.querySelector('#okNotif')?.addEventListener('click', enableNotif);
      route(true);
    } catch (x) {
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
  const s = sheet(`${head('طلباتي')}${list.length ? `<div class="olist">${list.map(o => `<button data-o="${esc(o.id)}">${ic(I.receipt)}<b>طلب ${o.code ? '<span dir="ltr">#' + esc(o.code) + '</span>' : ''}</b><span class="mute" style="font-size:13px">${esc(new Date(o.at).toLocaleDateString('ar-IQ'))}</span>${ic(I.chev)}</button>`).join('')}</div>`
    : `<div class="done" style="padding:30px 10px"><span class="ok" style="background:var(--red-s);color:var(--red)">${ic(I.receipt)}</span><h1 style="font-size:20px">ما في طلبات بعد</h1><p style="color:var(--mute)">بس تطلب، بيطلع طلبك هون وبتتابعه خطوة بخطوة.</p><button class="btn" data-close>تسوّق الآن</button></div>`}`);
  s.el.onclick = e => { const b = e.target.closest('[data-o]'); if (b) { s.close(); openTrack(b.dataset.o); } };
}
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
    if (lastCount >= 0 && msgs.length > lastCount && msgs[msgs.length - 1].from === 'staff') { beep(); localNotify('رسالة من فريق المايا', msgs[msgs.length - 1].text, '#o=' + id); }
    lastCount = msgs.length; drawChat();
  }, () => {});
  s.onClose = () => { un1(); un2(); renderOrderBanner(true); };
  const known = load(ORDERS_KEY, []);
  if (!known.some(o => o.id === id)) save(ORDERS_KEY, [{ id, code: '', at: Date.now() }, ...known].slice(0, 10));
  function step(n, label, cur) { return `<li class="${n < cur ? 'ok' : n === cur ? 'cur' : ''}"><span>${n < cur ? ic(I.check) : n}</span>${esc(label)}</li>`; }
  function draw() {
    const o = ord, fee = Number(o.deliveryFee) || 0, grand = (Number(o.total) || 0) + fee;
    const cur = o.status === 'new' ? 1 : o.status === 'awaiting' ? 2 : o.status === 'preparing' ? 3 : o.status === 'done' ? 5 : 0;
    const box = s.el.querySelector('#tk');
    const keepChat = box.querySelector('#chatIn')?.value || '';
    box.innerHTML = `${head('طلب #' + (o.code || ''))}
      ${o.status === 'canceled' ? `<div class="closed">تم إلغاء الطلب${o.cancelReason ? ': ' + esc(o.cancelReason) : ''}</div>` : `<ol class="steps">${step(1, 'تم إرسال الطلب', cur)}${step(2, 'رسوم التوصيل', cur)}${step(3, 'قيد التجهيز', cur)}${step(4, 'خرج للتوصيل', cur)}</ol>`}
      ${o.preorder && o.status === 'new' ? `<div class="hours">${ic(I.clock)}<span>طلبك مسبق، وسيبدأ تجهيزه مع بداية الدوام.</span></div>` : ''}
      ${o.status === 'awaiting' ? `<div class="feecard"><p>حدّد فريق المايا رسوم التوصيل إلى عنوانك</p><div class="feerow"><span>رسوم التوصيل</span><b>${esc(money(fee))}</b></div><div class="feerow big"><span>الإجمالي مع التوصيل</span><b>${esc(money(grand))}</b></div>
        <button class="btn" id="tkOk">${ic(I.check)} موافق، جهّزوا طلبي</button><button class="btn line" id="tkNo" style="margin-top:8px">إلغاء الطلب</button></div>` : ''}
      <p class="tkstatus">${esc(STATUS[o.status] || '')}${o.claimedName && ['preparing', 'awaiting'].includes(o.status) ? ` · <span class="mute">يجهّزه ${esc(o.claimedName)}</span>` : ''}</p>
      ${!notifOn() && notifPossible() && !['done', 'canceled'].includes(o.status) ? `<button class="notifbar" id="tkNotif" style="margin:0 0 12px">${ic(I.bell)}<span><b>بلّغني بكل جديد عن طلبي</b><small>إشعار عالتلفون لما تتغيّر الحالة أو توصلك رسالة</small></span></button>` : ''}
      ${o.status === 'done' ? (o.rating ? `<div class="rated">${'★'.repeat(o.rating)}${'☆'.repeat(5 - o.rating)}<span>شكراً لتقييمك</span></div>` : `<div class="rate"><b>كيف كانت تجربتك مع هذا الطلب؟</b><div class="stars" id="stars">${[1, 2, 3, 4, 5].map(n => `<button data-r="${n}" aria-label="${n} من 5">${ic(I.star)}</button>`).join('')}</div><textarea class="in" id="rNote" rows="2" maxlength="300" placeholder="ملاحظتك (اختياري)"></textarea><button class="btn" id="rSend" disabled>إرسال التقييم</button></div>`) : ''}
      <details class="tkitems"><summary>${(o.items || []).length} ${plural((o.items || []).length)} · ${esc(money(o.total))}${fee ? ` + توصيل ${esc(money(fee))}` : ''}</summary>
        ${(o.items || []).map(it => `<div class="ci"><div class="info"><b>${esc(it.name)}</b><small>${esc(num(it.qty))} ${esc(it.unit)} × ${esc(num(it.price))}</small></div><span class="lt">${esc(num(it.total))}</span></div>`).join('')}</details>
      ${o.status !== 'canceled' ? `<div class="chat"><h4>${ic(I.chat)} محادثة مع فريق المايا</h4><div class="msgs" id="msgs"></div>
        <form class="composer" id="chatF"><input class="in" id="chatIn" maxlength="500" placeholder="اكتب رسالتك..." value="${esc(keepChat)}"><button class="btn" aria-label="إرسال">${ic(I.send)}</button></form></div>` : ''}
      ${o.status === 'new' ? '<button class="btn line" id="tkCancel" style="margin-top:14px">إلغاء الطلب</button>' : ''}`;
    box.querySelector('#tkOk')?.addEventListener('click', e => act(e.target.closest('button'), { status: 'preparing', customerAt: serverTimestamp() }, 'تم تأكيد طلبك'));
    const cancel = async e => { const btn = e.target.closest('button'); if (!(await confirmBox('هل تريد إلغاء الطلب؟'))) return; act(btn, { status: 'canceled', customerAt: serverTimestamp(), canceledByCustomer: true }, 'تم إلغاء الطلب'); };
    box.querySelector('#tkNo')?.addEventListener('click', cancel);
    box.querySelector('#tkCancel')?.addEventListener('click', cancel);
    box.querySelector('#tkNotif')?.addEventListener('click', enableNotif);
    let rating = 0;
    box.querySelector('#stars')?.addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (!b) return; rating = Number(b.dataset.r); box.querySelectorAll('#stars button').forEach(x => x.classList.toggle('on', Number(x.dataset.r) <= rating)); box.querySelector('#rSend').disabled = false; });
    box.querySelector('#rSend')?.addEventListener('click', e => act(e.target.closest('button'), { rating, ratingNote: box.querySelector('#rNote').value.trim().slice(0, 300), ratedAt: serverTimestamp() }, 'شكراً لتقييمك'));
    const cf = box.querySelector('#chatF');
    if (cf) cf.onsubmit = e => {
      e.preventDefault();
      const inp = box.querySelector('#chatIn'), text = inp.value.trim(); if (!text) return;
      inp.value = '';
      const b = writeBatch(db);
      b.set(doc(collection(db, 'freshOrders', id, 'msgs')), { from: 'customer', name: String(o.name || '').slice(0, 80), text: text.slice(0, 500), at: serverTimestamp() });
      b.update(doc(db, 'freshOrders', id), { lastMsgAt: serverTimestamp(), lastMsgFrom: 'customer' });
      b.commit().then(() => pushNotify('msg', id)).catch(() => { inp.value = text; toast('تعذّر إرسال الرسالة'); });
    };
    drawChat();
  }
  function drawChat() {
    const box = s.el.querySelector('#msgs'); if (!box) return;
    box.innerHTML = msgs.length ? msgs.map(m => `<div class="msg ${m.from === 'customer' ? 'me' : ''}">${m.from === 'staff' ? `<b>${esc(m.name || 'فريق المايا')}</b>` : ''}<span>${esc(m.text)}</span></div>`).join('') : '<p class="mute" style="text-align:center;font-size:13px;margin:8px 0">لديك سؤال عن طلبك؟ اكتب لنا هنا.</p>';
    box.scrollTop = box.scrollHeight;
    if (ord && ord.lastMsgAt) save('almaya-fresh-seen-' + id, toMs(ord.lastMsgAt));
  }
  async function act(btn, data, okMsg) {
    btn.disabled = true;
    try { await updateDoc(doc(db, 'freshOrders', id), data); pushNotify('order', id); toast(okMsg); }
    catch (x) { btn.disabled = false; toast('تعذّر تنفيذ العملية، حاول مرة أخرى'); }
  }
}
function confirmBox(t) {
  return new Promise(res => {
    let ok = false;
    const s = sheet(`<h3 style="font-size:19px;margin:0 0 14px">${esc(t)}</h3><button class="btn" id="cbY">نعم، إلغاء الطلب</button><button class="btn line" data-close style="margin-top:8px">تراجع</button>`);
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

/* ---------- الاسم المختصر للترحيب: «أم حسين» و«أبو علي» تبقى كاملة ---------- */
function shortName(n) {
  const w = String(n || '').trim().split(/\s+/);
  return /^(أم|ام|أبو|ابو|أبي|حجي|الحجي|حاج|الحاج|حجية|الحجية|ست|الست|أستاذ|استاذ|الأستاذ|دكتور|الدكتور|د\.?|عبد|عبدال)$/.test(w[0]) && w[1] ? w[0] + ' ' + w[1] : w[0];
}
staffPill();
