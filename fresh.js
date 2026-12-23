// AL-MAYA Fresh — صفحة طلبات الزبائن · Powered by ALBARO Software
import { initializeApp, initializeFirestore, memoryLocalCache, doc, getDoc, onSnapshot, setDoc, updateDoc, collection, query, orderBy, limit, serverTimestamp, writeBatch } from './firebase-sdk-13.js';

const CFG = window.APP_CONFIG || {};
const app = initializeApp(CFG.firebase);
const db = initializeFirestore(app, { localCache: memoryLocalCache() });
const ALBARO_URL = 'https://albaro-accounting-26c06.web.app';

const CATS = ['لحوم', 'كرزات', 'دلي', 'خضار'];
const CART_KEY = 'almaya-fresh-cart', INFO_KEY = 'almaya-fresh-info', ORDERS_KEY = 'almaya-fresh-orders', THANKS_KEY = 'almaya-fresh-thanks';
const DEFAULT_THANKS = window.ALMAYA_THANKS || ['شكراً لاختيارك المايا.'];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const latin = s => String(s ?? '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
const norm = s => String(s || '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').toLowerCase();
const num = n => (Number(n) || 0).toLocaleString('en-US', { maximumFractionDigits: 2 });
const pad = n => String(n).padStart(2, '0');
const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const ic = p => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const I = {
  plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  cart: '<path d="M3 4h2l2.4 11h10.2L20 8H6.2"/><circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/>',
  tag: '<path d="M3.5 12.5V4h8.5l8.5 8.5-8.5 8.5z"/><circle cx="8" cy="8.5" r="1.5"/>', building: '<path d="M4 21V5l8-2v18M12 8l8 2v11M3 21h18M7 8v.5M7 12v.5M7 16v.5M16 13v.5M16 17v.5"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>', install: '<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M12 7v7M9 11l3 3 3-3"/>',
  chat: '<path d="M20 11.5a8 8 0 0 1-11.8 7L4 20l1.4-4A8 8 0 1 1 20 11.5z"/>', send: '<path d="M21 3 10 14"/><path d="M21 3l-6.5 18-4.5-7-7-4.5z"/>',
  wa: '<path d="M4 20l1.3-4A8 8 0 1 1 8.6 19z"/><path d="M9 9.5c.2 2.4 2.6 4.8 5 5l1.3-1.3-1.8-1-.9.8c-.9-.4-1.7-1.2-2.1-2.1l.8-.9-1-1.8z"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', zoom: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2M11 8v6M8 11h6"/>',
  chev: '<path d="M15 6l-6 6 6 6"/>', star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/>'
};
const CAT_ICON = {
  'لحوم': '<path d="M15.5 3.5a5 5 0 0 1 0 7L12 14l-2-2 3.5-3.5a5 5 0 0 1 2-5z"/><path d="M10 12l-4.5 4.5a2 2 0 1 0 2 2L12 14"/>',
  'كرزات': '<ellipse cx="12" cy="12" rx="6" ry="8.5"/><path d="M12 3.5v17M8.5 8c1 .8 2.2 1.2 3.5 1.2M8.5 15c1-.8 2.2-1.2 3.5-1.2"/>',
  'دلي': '<path d="M3 17l9-11 9 11z"/><path d="M3 17v3h18v-3"/><circle cx="10" cy="14.5" r="1"/><circle cx="14.5" cy="16.5" r="1"/>',
  'خضار': '<path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15"/><path d="M5 19 13 11"/>'
};
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || '') || d; } catch (e) { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

let CAT = { items: [], open: true, payments: ['نقداً عند الاستلام'], notice: '', currency: 'د.ع', hours: { from: 8, to: 24 } };
let cart = load(CART_KEY, {});
let activeCat = null, searchQ = '', installEvt = null, catLoaded = false;
const priceOf = it => it.offer && it.offerPrice ? Number(it.offerPrice) : Number(it.price);
const money = n => `${num(n)} ${CAT.currency || ''}`.trim();
const byId = id => CAT.items.find(x => x.id === id);
const cartLines = () => Object.entries(cart).map(([id, q]) => ({ it: byId(id), q })).filter(l => l.it && l.q > 0);
const cartTotal = () => cartLines().filter(l => l.it.inStock).reduce((a, l) => a + priceOf(l.it) * l.q, 0);
const round = (q, step) => Math.max(0, Math.round(q / step) * step);
const plural = n => n > 2 && n < 11 ? 'أصناف' : 'صنف';
const season = () => window.AlmayaSeason ? window.AlmayaSeason.get({ on: CAT.seasonsOn !== false, shift: CAT.seasonShift || 0 }) : null;
function baghdadHour() { try { return Number(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hour12: false, timeZone: 'Asia/Baghdad' }).format(new Date())) % 24; } catch (e) { return new Date().getHours(); } }
const hours = () => ({ from: 8, to: 24, ...(CAT.hours || {}) });
const inHours = () => { const h = baghdadHour(), H = hours(); return H.to > H.from ? h >= H.from && h < H.to : h >= H.from || h < H.to; };
const hourText = h => h === 0 || h === 24 ? '12 ليلاً' : h < 12 ? `${h} صباحاً` : h === 12 ? '12 ظهراً' : `${h - 12} مساءً`;
let audioCtx = null;
document.addEventListener('pointerdown', () => { try { if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)(); if (audioCtx.state === 'suspended') audioCtx.resume(); } catch (e) {} }, { passive: true });
function beep() { try { if (!audioCtx) return; const o = audioCtx.createOscillator(), g = audioCtx.createGain(); o.frequency.value = 880; g.gain.setValueAtTime(0.0001, audioCtx.currentTime); g.gain.exponentialRampToValueAtTime(0.2, audioCtx.currentTime + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.3); o.connect(g); g.connect(audioCtx.destination); o.start(); o.stop(audioCtx.currentTime + 0.32); if (navigator.vibrate) navigator.vibrate(120); } catch (e) {} }

/* ---------- images (cached on the device) ---------- */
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
function showImg(el) {
  imgSrc(el.dataset.coll || 'productImages', el.dataset.img, el.dataset.v).then(src => { if (!src || el.querySelector('img.real')) return; const im = new Image(); im.className = 'real'; im.alt = ''; im.src = src; im.onload = () => { el.querySelector('.phi')?.remove(); el.prepend(im); }; }).catch(() => {});
}
function lazyImages(root) {
  root.querySelectorAll('[data-img]').forEach(el => {
    if (el.querySelector('img.real')) return;
    const key = (el.dataset.coll || 'productImages') + '/' + el.dataset.img + ':' + el.dataset.v;
    if (IMG[key]) { const im = new Image(); im.className = 'real'; im.alt = ''; im.src = IMG[key]; el.querySelector('.phi')?.remove(); el.prepend(im); }
    else if (io) io.observe(el); else showImg(el);
  });
}

/* ---------- catalog ---------- */
onSnapshot(doc(db, 'catalog', 'fresh'), s => {
  CAT = { ...CAT, ...(s.data() || {}) }; catLoaded = true;
  CAT.items = (CAT.items || []).map(it => it.cat === 'ديلي' ? { ...it, cat: 'دلي' } : it);
  render(); route();
}, e => { document.getElementById('list').innerHTML = `<div class="empty">تعذّر تحميل الأصناف. تأكد من اتصالك بالإنترنت ثم حدّث الصفحة.</div>`; });

function render() {
  const sz = season();
  document.getElementById('season').innerHTML = sz ? `<section class="season" style="--garland:${sz.garland}"><div class="sart">${sz.svg}</div><div class="stxt"><h1>${esc(sz.title)}</h1><p>${esc(sz.sub)} · من عائلة المايا</p></div></section>` : '';
  document.getElementById('intro').classList.toggle('hide', !!sz);
  const closed = CAT.open === false, night = !closed && !inHours(), H = hours();
  document.getElementById('notice').innerHTML = (closed ? '<div class="closed">استقبال الطلبات متوقف حالياً. يمكنك تصفح الأصناف والطلب لاحقاً.</div>' : '')
    + (night ? `<div class="hours">${ic(I.clock)}<span>يمكنك الطلب الآن، وسيبدأ تجهيز طلبك الساعة ${esc(hourText(H.from))} والتوصيل بعد الساعة ${esc(hourText(H.from))}.</span></div>` : '')
    + (CAT.notice ? `<div class="notice">${esc(CAT.notice)}</div>` : '');
  document.getElementById('installBtn').classList.toggle('hide', !canInstall());
  const q = norm(searchQ.trim());
  const items = CAT.items.slice().sort((a, b) => (b.inStock - a.inStock) || a.name.localeCompare(b.name, 'ar'));
  const groups = [];
  if (q) groups.push(['نتائج البحث', items.filter(it => norm(it.name).includes(q) || norm(it.desc).includes(q)), 'search']);
  else {
    const offers = items.filter(it => it.offer && it.inStock);
    if (offers.length) groups.push(['عروض اليوم', offers, 'offers']);
    CATS.forEach((c, i) => { const g = items.filter(it => it.cat === c); if (g.length) groups.push([c, g, 'c' + i]); });
  }
  const cats = document.getElementById('cats');
  cats.innerHTML = q ? '' : groups.map(([t, , id]) => `<button data-go="${id}" class="${activeCat === id ? 'on' : ''}">${esc(t)}</button>`).join('');
  cats.classList.toggle('hide', !!q);
  cats.onclick = e => { const b = e.target.closest('[data-go]'); if (!b) return; activeCat = b.dataset.go; document.getElementById('sec-' + activeCat)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); cats.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); };
  const list = document.getElementById('list');
  list.innerHTML = groups.length && groups.some(g => g[1].length) ? groups.map(([t, g, id]) => `<section class="sec" id="sec-${id}"><h2>${esc(t)} <span class="n">${g.length} صنف</span></h2>${g.length ? `<div class="grid">${g.map(card).join('')}</div>` : '<div class="empty" style="padding:16px">لا توجد نتائج</div>'}</section>`).join('')
    : `<div class="empty">${q ? 'لا توجد أصناف بهذا الاسم' : 'لا توجد أصناف متاحة حالياً. عاود زيارتنا قريباً.'}</div>`;
  list.oninput = onQtyInput; list.onclick = onQtyClick;
  lazyImages(list);
  renderCart(); renderOrderBanner();
}

function card(it) {
  const q = cart[it.id] || 0, can = it.inStock && CAT.open !== false, off = it.offer && it.offerPrice && it.inStock;
  const price = off ? `${esc(money(it.offerPrice))} <small>/ ${esc(it.unit)}</small><s>${esc(num(it.price))}</s>` : `${esc(money(it.price))} <small>/ ${esc(it.unit)}</small>`;
  return `<div class="pc ${it.inStock ? '' : 'out'}" data-id="${esc(it.id)}">
    <div class="ph" ${it.imgV ? `data-img="${esc(it.id)}" data-v="${esc(it.imgV)}"` : ''}><span class="phi">${ic(CAT_ICON[it.cat] || I.cart)}</span>${off ? '<span class="ribbon">عرض</span>' : ''}${it.inStock ? '' : '<span class="soldout">نفد مؤقتاً</span>'}</div>
    <div class="bd"><b class="nm">${esc(it.name)}</b>${it.desc ? `<span class="ds">${esc(it.desc)}</span>` : ''}<div class="pr">${price}</div>
      <div class="act">${q > 0 && it.inStock ? stepper(it, q) : `<button class="add" data-add="${esc(it.id)}" ${can ? '' : 'disabled'} aria-label="إضافة ${esc(it.name)}">${ic(I.plus)} إضافة</button>`}</div></div></div>`;
}
const stepper = (it, q) => `<div class="step"><button data-dec="${esc(it.id)}" aria-label="إنقاص">−</button><input data-q="${esc(it.id)}" inputmode="decimal" value="${esc(num(q))}" aria-label="الكمية"><span class="u">${esc(it.unit)}</span><button data-inc="${esc(it.id)}" aria-label="زيادة">+</button></div>`;

function setQty(id, q) {
  const it = byId(id); if (!it) return;
  q = round(q, Number(it.step) || 1);
  if (q > 0) cart[id] = q; else delete cart[id];
  save(CART_KEY, cart);
  document.querySelectorAll(`.pc[data-id="${CSS.escape(id)}"]`).forEach(el => {
    const tmp = document.createElement('div'); tmp.innerHTML = card(it); const nw = tmp.firstElementChild;
    const oldImg = el.querySelector('.ph img.real');
    if (oldImg) { nw.querySelector('.phi')?.remove(); nw.querySelector('.ph').prepend(oldImg); }
    el.replaceWith(nw);
    if (!oldImg) lazyImages(nw);
  });
  renderCart();
}
function onQtyClick(e) {
  const a = e.target.closest('[data-add]'), inc = e.target.closest('[data-inc]'), dec = e.target.closest('[data-dec]');
  if (a) setQty(a.dataset.add, 1);
  if (inc) { const it = byId(inc.dataset.inc); setQty(it.id, (cart[it.id] || 0) + (Number(it.step) || 1)); }
  if (dec) { const it = byId(dec.dataset.dec); setQty(it.id, (cart[it.id] || 0) - (Number(it.step) || 1)); }
}
function onQtyInput(e) {
  const t = e.target.closest('[data-q]'); if (!t) return;
  clearTimeout(t._t);
  t._t = setTimeout(() => { const v = parseFloat(latin(t.value).replace(/[٫,]/g, '.')); if (isFinite(v)) setQty(t.dataset.q, v); }, 700);
}

function renderCart() {
  const lines = cartLines().filter(l => l.it.inStock), slot = document.getElementById('cartSlot');
  const cnt = document.getElementById('cartCnt'); if (cnt) { cnt.textContent = lines.length; cnt.classList.toggle('zero', !lines.length); }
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

/* ---------- header buttons ---------- */
document.getElementById('cartBtn').onclick = () => cartLines().filter(l => l.it.inStock).length ? openCart() : emptyCart();
document.getElementById('offersBtn').onclick = () => openOffers();
document.getElementById('offersBtn2').onclick = () => openOffers();
document.getElementById('spacesBtn').onclick = () => openSpaces();
document.getElementById('installBtn').onclick = () => install();
const sIn = document.getElementById('q');
sIn.oninput = () => { clearTimeout(sIn._t); sIn._t = setTimeout(() => { searchQ = sIn.value; render(); }, 250); };
function emptyCart() {
  sheet(`${head('سلة الطلب')}<div class="done" style="padding:20px 10px"><span class="ok" style="background:var(--red-s);color:var(--red)">${ic(I.cart)}</span><h1 style="font-size:20px">السلة فارغة</h1>
    <p style="color:var(--mute)">اختر الأصناف التي تريدها بالضغط على «إضافة»، ثم ارجع إلى السلة لإتمام الطلب.</p><button class="btn" data-close>تصفّح الأصناف</button></div>`);
}

/* ---------- checkout ---------- */
function pickThanks() {
  const list = CAT.thanks && CAT.thanks.length ? CAT.thanks : DEFAULT_THANKS;
  let used = load(THANKS_KEY, []).filter(i => i < list.length);
  let pool = list.map((_, i) => i).filter(i => !used.includes(i));
  if (!pool.length) { used = []; pool = list.map((_, i) => i); }
  const i = pool[Math.floor(Math.random() * pool.length)];
  used.push(i); save(THANKS_KEY, used.slice(-Math.max(1, Math.min(20, list.length - 1))));
  return list[i];
}

function openCart() {
  const info = load(INFO_KEY, {});
  const pays = CAT.payments && CAT.payments.length ? CAT.payments : ['نقداً عند الاستلام'];
  const night = !inHours(), H = hours();
  const s = sheet(`${head('سلة الطلب')}<div id="cl"></div>
    ${night ? `<div class="hours" style="margin-top:12px">${ic(I.clock)}<span>طلبك سيُستقبل الآن، ويبدأ تجهيزه الساعة ${esc(hourText(H.from))} والتوصيل بعد الساعة ${esc(hourText(H.from))}.</span></div>` : ''}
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
    s.el.querySelector('#cl').innerHTML = lines.map(l => `<div class="ci ${l.it.inStock ? '' : 'bad'}"><div class="info"><b>${esc(l.it.name)}</b><small>${esc(money(priceOf(l.it)))} / ${esc(l.it.unit)}${l.it.inStock ? '' : ' · نفد، لن يُضاف للطلب'}</small></div>
      ${stepper(l.it, l.q)}<span class="lt">${esc(num(priceOf(l.it) * l.q))}</span></div>`).join('') + `<div class="tot"><span>مجموع الأصناف</span><b>${esc(money(cartTotal()))}</b></div>`;
    if (!lines.filter(l => l.it.inStock).length) s.close();
  };
  drawLines();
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
    const items = lines.map(l => ({ id: l.it.id, name: l.it.name, unit: l.it.unit, qty: l.q, price: priceOf(l.it), total: Math.round(priceOf(l.it) * l.q * 100) / 100, offer: !!(l.it.offer && l.it.offerPrice) }));
    const total = items.reduce((a, x) => a + x.total, 0);
    const code = String(Math.floor(10000 + Math.random() * 90000));
    const ref = doc(collection(db, 'freshOrders'));
    b.disabled = true; b.textContent = 'جارٍ إرسال الطلب...';
    try {
      await setDoc(ref, { status: 'new', createdAt: serverTimestamp(), day: dayKey(), code, items, total, name: name.slice(0, 80), phone: phone.slice(0, 20), address: address.slice(0, 300), note: note.slice(0, 500), payment: String(payment).slice(0, 80), preorder: night });
      const prev = load(ORDERS_KEY, []);
      save(INFO_KEY, { name, phone, address, pay: payment });
      save(ORDERS_KEY, [{ id: ref.id, code, at: Date.now() }, ...prev].slice(0, 5));
      cart = {}; save(CART_KEY, cart);
      const sz = season(), first = shortName(name);
      s.el.innerHTML = `<div class="done"><span class="ok">${ic(I.check)}</span>
        ${sz ? `<p class="sgreet">${esc(sz.greet)}</p>` : ''}<h1>شكراً يا ${esc(first)}</h1>
        <p class="thanks">${esc(pickThanks())}</p>
        <p style="color:var(--mute);margin:10px 0 0">رقم الطلب</p><div class="code" dir="ltr">#${esc(code)}</div>
        <p style="color:var(--mute)">${items.length} ${plural(items.length)} · ${esc(money(total))}<br>${night ? `سيبدأ تجهيز طلبك الساعة ${esc(hourText(H.from))}، و` : ''}سنرسل لك رسوم التوصيل لتوافق عليها قبل التجهيز.</p>
        <button class="btn" id="trackNow" style="margin-top:14px">تابع طلبك</button>
        <button class="btn line" data-close style="margin-top:8px">العودة إلى الأصناف</button></div>`;
      s.el.querySelector('#trackNow').onclick = () => { s.close(); openTrack(ref.id); };
      render();
    } catch (x) {
      b.disabled = false; b.innerHTML = `${ic(I.check)} تأكيد الطلب`;
      err.textContent = /unavailable|network/.test(x.code || '') ? 'لا يوجد اتصال بالإنترنت، حاول مرة أخرى' : 'تعذّر إرسال الطلب، حاول مرة أخرى';
    }
  };
}

/* ---------- order tracking, confirmation, chat & rating ---------- */
const STATUS = { new: 'بانتظار استلام طلبك', awaiting: 'بانتظار موافقتك على رسوم التوصيل', preparing: 'يتم تجهيز طلبك', done: 'تم تجهيز طلبك وخرج للتوصيل', canceled: 'تم إلغاء الطلب' };
let bannerUnsub = null, bannerId = null;
function recentOrder() { const o = load(ORDERS_KEY, [])[0]; return o && Date.now() - o.at < 3 * 864e5 ? o : null; }
function renderOrderBanner() {
  const o = recentOrder(), box = document.getElementById('orderBanner');
  if (!o) { box.innerHTML = ''; return; }
  if (bannerId !== o.id) {
    bannerUnsub && bannerUnsub(); bannerId = o.id;
    let last = null;
    bannerUnsub = onSnapshot(doc(db, 'freshOrders', o.id), s => {
      if (!s.exists()) { box.innerHTML = ''; return; }
      const d = s.data();
      if (last && last !== d.status && d.status === 'awaiting') beep();
      last = d.status;
      const done = d.status === 'canceled' || (d.status === 'done' && d.rating);
      const unread = d.lastMsgFrom === 'staff' && (toMs(d.lastMsgAt) > (load('almaya-fresh-seen-' + o.id, 0)));
      box.innerHTML = done ? '' : `<button class="obanner ${d.status === 'awaiting' ? 'hot' : ''}" id="obOpen"><span class="dotst"></span><span class="main"><b>طلبك <span dir="ltr">#${esc(d.code)}</span>: ${esc(d.status === 'done' && !d.rating ? 'قيّم طلبك' : STATUS[d.status] || '')}</b>
        <small>${d.status === 'awaiting' ? 'اضغط لعرض رسوم التوصيل والموافقة' : unread ? 'لديك رسالة جديدة من فريق المايا' : 'اضغط لمتابعة الطلب'}</small></span>${unread ? '<i class="mdot"></i>' : ''}${ic(I.chev)}</button>`;
      box.querySelector('#obOpen')?.addEventListener('click', () => openTrack(o.id));
    }, () => { box.innerHTML = ''; });
  }
}
const toMs = t => t && t.toMillis ? t.toMillis() : 0;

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
    if (lastCount >= 0 && msgs.length > lastCount && msgs[msgs.length - 1].from === 'staff') beep();
    lastCount = msgs.length; drawChat();
  }, () => {});
  s.onClose = () => { un1(); un2(); renderOrderBanner(); };
  const known = load(ORDERS_KEY, []);
  if (!known.some(o => o.id === id)) save(ORDERS_KEY, [{ id, code: '', at: Date.now() }, ...known].slice(0, 5));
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
      b.commit().catch(() => { inp.value = text; toast('تعذّر إرسال الرسالة'); });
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
    try { await updateDoc(doc(db, 'freshOrders', id), data); toast(okMsg); }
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

/* ---------- offers flyers ---------- */
function activeFlyers() { const until = CAT.flyersUntil; if (until && until < dayKey()) return []; return CAT.flyers || []; }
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
  s.onClose = () => { if (location.hash === '#offers') history.replaceState(null, '', location.pathname); };
}

/* ---------- investment spaces ---------- */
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

/* ---------- install as an app ---------- */
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isAndroid = /android/i.test(navigator.userAgent);
const canInstall = () => !standalone() && (installEvt || isIOS || isAndroid);
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; document.getElementById('installBtn').classList.remove('hide'); });
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
function install() {
  if (installEvt) { installEvt.prompt(); installEvt = null; render(); return; }
  if (isAndroid) { sheet(`${head('ثبّت تطبيق المايا')}<ol class="howto"><li>اضغط زر القائمة <b>⋮</b> أعلى المتصفح.</li><li>اختر <b>تثبيت التطبيق</b> أو <b>إضافة إلى الشاشة الرئيسية</b>.</li><li>اضغط <b>تثبيت</b>، وستظهر أيقونة المايا على شاشتك.</li></ol><button class="btn" data-close>حسناً</button>`); return; }
  sheet(`${head('ثبّت تطبيق المايا')}<ol class="howto"><li>اضغط زر <b>المشاركة</b> في أسفل Safari (المربع والسهم للأعلى).</li><li>اختر <b>إضافة إلى الشاشة الرئيسية</b>.</li><li>اضغط <b>إضافة</b>، وستظهر أيقونة المايا على شاشتك.</li></ol><button class="btn" data-close>حسناً</button>`);
}

/* ---------- links: #o=<order> #offers #spaces ---------- */
let routed = false;
// الاسم المختصر للترحيب: «أم حسين» و«أبو علي» تبقى كاملة
function shortName(n) {
  const w = String(n || '').trim().split(/\s+/);
  return /^(أم|ام|أبو|ابو|أبي|حجي|الحجي|حاج|الحاج|حجية|الحجية|ست|الست|أستاذ|استاذ|الأستاذ|دكتور|الدكتور|د\.?|عبد|عبدال)$/.test(w[0]) && w[1] ? w[0] + ' ' + w[1] : w[0];
}
function route() {
  if (routed || !catLoaded) return; routed = true;
  const h = location.hash;
  const m = h.match(/^#o=([A-Za-z0-9]{10,40})$/);
  if (m) openTrack(m[1]);
  else if (h === '#offers') openOffers();
  else if (h === '#spaces') openSpaces();
}
window.addEventListener('hashchange', () => { if (!location.hash) return; routed = false; route(); });
