// AL-MAYA Fresh — صفحة طلبات الزبائن · Powered by ALBARO Software
import { initializeApp, initializeFirestore, memoryLocalCache, doc, onSnapshot, setDoc, collection, serverTimestamp } from './firebase-sdk-13.js';

const CFG = window.APP_CONFIG || {};
const app = initializeApp(CFG.firebase);
const db = initializeFirestore(app, { localCache: memoryLocalCache() });

const CATS = ['لحوم', 'كرزات', 'ديلي', 'خضار'];
const CART_KEY = 'almaya-fresh-cart', INFO_KEY = 'almaya-fresh-info';
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const latin = s => String(s ?? '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
const num = n => (Number(n) || 0).toLocaleString('en-US', { maximumFractionDigits: 2 });
const pad = n => String(n).padStart(2, '0');
const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const ic = p => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const I = { plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', cart: '<path d="M3 4h2l2.4 11h10.2L20 8H6.2"/><circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/>' };
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || '') || d; } catch (e) { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

let CAT = { items: [], open: true, payments: ['نقداً عند الاستلام'], notice: '', currency: 'د.ع' };
let cart = load(CART_KEY, {});
let activeCat = null;
const priceOf = it => it.offer && it.offerPrice ? Number(it.offerPrice) : Number(it.price);
const money = n => `${num(n)} ${CAT.currency || ''}`.trim();
const byId = id => CAT.items.find(x => x.id === id);
const cartLines = () => Object.entries(cart).map(([id, q]) => ({ it: byId(id), q })).filter(l => l.it && l.q > 0);
const cartTotal = () => cartLines().filter(l => l.it.inStock).reduce((a, l) => a + priceOf(l.it) * l.q, 0);
const round = (q, step) => Math.max(0, Math.round(q / step) * step);

onSnapshot(doc(db, 'catalog', 'fresh'), s => {
  CAT = { ...CAT, ...(s.data() || {}) };
  render();
}, e => { document.getElementById('list').innerHTML = `<div class="empty">تعذّر تحميل الأصناف. تأكد من اتصالك بالإنترنت ثم حدّث الصفحة.</div>`; });

function render() {
  document.getElementById('notice').innerHTML = (CAT.open === false ? '<div class="closed">استقبال الطلبات متوقف حالياً. يمكنك تصفح الأصناف والطلب لاحقاً.</div>' : '') + (CAT.notice ? `<div class="notice">${esc(CAT.notice)}</div>` : '');
  const items = CAT.items.slice().sort((a, b) => (b.inStock - a.inStock) || a.name.localeCompare(b.name, 'ar'));
  const groups = [];
  const offers = items.filter(it => it.offer && it.inStock);
  if (offers.length) groups.push(['العروض', offers, 'offers']);
  CATS.forEach((c, i) => { const g = items.filter(it => it.cat === c); if (g.length) groups.push([c, g, 'c' + i]); });
  const cats = document.getElementById('cats');
  cats.innerHTML = groups.map(([t, , id]) => `<button data-go="${id}" class="${activeCat === id ? 'on' : ''}">${esc(t)}</button>`).join('');
  cats.onclick = e => { const b = e.target.closest('[data-go]'); if (!b) return; activeCat = b.dataset.go; document.getElementById('sec-' + activeCat)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); cats.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); };
  const list = document.getElementById('list');
  list.innerHTML = groups.length ? groups.map(([t, g, id]) => `<section class="sec" id="sec-${id}"><h2>${esc(t)} <span class="n">${g.length} صنف</span></h2>${g.map(card).join('')}</section>`).join('')
    : '<div class="empty">لا توجد أصناف متاحة حالياً. عاود زيارتنا قريباً.</div>';
  list.oninput = onQtyInput; list.onclick = onQtyClick;
  renderCart();
}

function card(it) {
  const q = cart[it.id] || 0, can = it.inStock && CAT.open !== false;
  const price = it.offer && it.offerPrice ? `${esc(money(it.offerPrice))} <small>/ ${esc(it.unit)}</small><s>${esc(num(it.price))}</s>` : `${esc(money(it.price))} <small>/ ${esc(it.unit)}</small>`;
  return `<div class="p ${it.inStock ? '' : 'out'}" data-id="${esc(it.id)}"><div class="info"><b class="nm">${esc(it.name)}${it.offer && it.inStock ? '<span class="tag">عرض</span>' : ''}${it.inStock ? '' : '<span class="tag gray">نفد مؤقتاً</span>'}</b>
    ${it.desc ? `<div class="ds">${esc(it.desc)}</div>` : ''}<div class="pr">${price}</div></div>
    ${q > 0 && it.inStock ? stepper(it, q) : `<button class="add" data-add="${esc(it.id)}" ${can ? '' : 'disabled'} aria-label="إضافة ${esc(it.name)}">${ic(I.plus)} إضافة</button>`}</div>`;
}
const stepper = (it, q) => `<div class="step"><button data-dec="${esc(it.id)}" aria-label="إنقاص">−</button><input data-q="${esc(it.id)}" inputmode="decimal" value="${esc(num(q))}" aria-label="الكمية"><span class="u">${esc(it.unit)}</span><button data-inc="${esc(it.id)}" aria-label="زيادة">+</button></div>`;

function setQty(id, q) {
  const it = byId(id); if (!it) return;
  q = round(q, Number(it.step) || 1);
  if (q > 0) cart[id] = q; else delete cart[id];
  save(CART_KEY, cart);
  document.querySelectorAll(`[data-id="${CSS.escape(id)}"]`).forEach(el => { el.outerHTML = card(it); });
  renderCart();
}
function onQtyClick(e) {
  const a = e.target.closest('[data-add]'), inc = e.target.closest('[data-inc]'), dec = e.target.closest('[data-dec]');
  if (a) { const it = byId(a.dataset.add); setQty(it.id, Number(it.step) >= 1 ? 1 : 1); }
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
  if (!lines.length) { slot.innerHTML = ''; return; }
  slot.innerHTML = `<button class="cartbar" id="openCart"><span class="cnt">${lines.length}</span><span class="main"><b>عرض السلة</b><small>${lines.length} ${lines.length > 2 && lines.length < 11 ? 'أصناف' : 'صنف'}</small></span><span class="sum">${esc(money(cartTotal()))}</span></button>`;
  document.getElementById('openCart').onclick = openCart;
}

function sheet(html) {
  const b = document.createElement('div'); b.className = 'back';
  b.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">${html}</div>`;
  document.body.appendChild(b);
  const close = () => b.remove();
  b.addEventListener('click', e => { if (e.target === b || e.target.closest('[data-close]')) close(); });
  return { el: b.firstElementChild, close };
}

function openCart() {
  const info = load(INFO_KEY, {});
  const pays = (CAT.payments && CAT.payments.length ? CAT.payments : ['نقداً عند الاستلام']);
  const s = sheet(`<div class="sheet-h"><h3>سلة الطلب</h3><button class="x" data-close aria-label="إغلاق">${ic(I.x)}</button></div>
    <div id="cl"></div>
    <form id="fo" novalidate style="margin-top:14px">
      <label class="f"><span>الاسم</span><input class="in" name="n" value="${esc(info.name)}" autocomplete="name"></label>
      <label class="f"><span>رقم الهاتف</span><input class="in" name="p" type="tel" inputmode="tel" dir="ltr" style="text-align:right" value="${esc(info.phone)}" placeholder="07xx xxx xxxx" autocomplete="tel"></label>
      <label class="f"><span>العنوان بالتفصيل</span><input class="in" name="a" value="${esc(info.address)}" placeholder="المنطقة، الشارع، أقرب نقطة دالة" autocomplete="street-address"></label>
      <label class="f"><span>ملاحظة على الطلب (اختياري)</span><textarea class="in" name="t" rows="2" placeholder="مثلاً: اللحم مفروم، الخضار طازجة"></textarea></label>
      <p style="font-weight:700;font-size:14px;margin:0 0 6px">طريقة الدفع</p>
      <div class="pays">${pays.map((p, i) => `<label><input type="radio" name="pay" value="${esc(p)}" ${(info.pay ? info.pay === p : i === 0) ? 'checked' : ''}>${esc(p)}</label>`).join('')}</div>
      <div class="err" id="oe" role="alert"></div>
      <button class="btn" id="ob">${ic(I.check)} تأكيد الطلب</button></form>`);
  const drawLines = () => {
    const lines = cartLines();
    s.el.querySelector('#cl').innerHTML = lines.map(l => `<div class="ci ${l.it.inStock ? '' : 'bad'}"><div class="info"><b>${esc(l.it.name)}</b><small>${esc(money(priceOf(l.it)))} / ${esc(l.it.unit)}${l.it.inStock ? '' : ' · نفد، لن يُضاف للطلب'}</small></div>
      ${stepper(l.it, l.q)}<span class="lt">${esc(num(priceOf(l.it) * l.q))}</span></div>`).join('') + `<div class="tot"><span>الإجمالي</span><b>${esc(money(cartTotal()))}</b></div>`;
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
    b.disabled = true; b.textContent = 'جارٍ إرسال الطلب...';
    try {
      await setDoc(doc(collection(db, 'freshOrders')), { status: 'new', createdAt: serverTimestamp(), day: dayKey(), code, items, total, name: name.slice(0, 80), phone: phone.slice(0, 20), address: address.slice(0, 300), note: note.slice(0, 500), payment: String(payment).slice(0, 80) });
      save(INFO_KEY, { name, phone, address, pay: payment });
      cart = {}; save(CART_KEY, cart);
      s.el.innerHTML = `<div class="done"><span class="ok">${ic(I.check)}</span><h1>تم استلام طلبك</h1><p style="color:var(--mute);margin:6px 0 0">رقم الطلب</p><div class="code" dir="ltr">#${esc(code)}</div>
        <p style="color:var(--mute)">${items.length} ${items.length > 2 && items.length < 11 ? 'أصناف' : 'صنف'} · ${esc(money(total))}<br>سيتواصل معك فريق الماية قريباً لتأكيد الطلب وموعد التوصيل.</p>
        <button class="btn" data-close style="margin-top:16px">العودة إلى الأصناف</button></div>`;
      render();
    } catch (x) {
      b.disabled = false; b.innerHTML = `${ic(I.check)} تأكيد الطلب`;
      err.textContent = /unavailable|network/.test(x.code || '') ? 'لا يوجد اتصال بالإنترنت، حاول مرة أخرى' : 'تعذّر إرسال الطلب، حاول مرة أخرى';
    }
  };
}
