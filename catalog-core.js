// AL-MAYA — تخزين الأصناف: كل قسم مقسوم لأجزاء صغيرة + فهرس بالإصدارات + نسخة على الجهاز
// يستعمله تطبيق الموظفين وصفحة الزبائن · Powered by ALBARO Software
export const MAX_PER_PART = 300;
export const WORLDS = { fresh: 'فريش', hall: 'الصالة' };
export const DEFAULT_SECS = [
  { k: 'meat', n: 'لحوم', w: 'fresh' }, { k: 'veg', n: 'خضار', w: 'fresh' }, { k: 'deli', n: 'دلي', w: 'fresh' }, { k: 'nuts', n: 'كرزات', w: 'fresh' },
  { k: 'food', n: 'غذائية', w: 'hall' }, { k: 'sweets', n: 'حلويات', w: 'hall' }, { k: 'clean', n: 'منظفات', w: 'hall' }
];
const NAME2KEY = { 'لحوم': 'meat', 'خضار': 'veg', 'خضرة': 'veg', 'دلي': 'deli', 'ديلي': 'deli', 'كرزات': 'nuts', 'غذائية': 'food', 'المواد الغذائية': 'food', 'حلويات': 'sweets', 'منظفات': 'clean' };
export const secsOf = cat => (cat && Array.isArray(cat.secs) && cat.secs.length ? cat.secs : DEFAULT_SECS);
export const secByKey = (cat, k) => secsOf(cat).find(s => s.k === k) || null;
export const worldOf = (cat, k) => (secByKey(cat, k) || {}).w || 'fresh';
export const norm = s => String(s || '').toLowerCase().replace(/[پ]/g, 'ب').replace(/[چ]/g, 'ج').replace(/[گک]/g, 'ك').replace(/[ڤ]/g, 'ف').replace(/[ی]/g, 'ي').replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[أإآا]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/[\u064B-\u0652ـ]/g, '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\s+/g, ' ').trim();
export function secKeyFromName(cat, name) {
  const n = norm(name); if (!n) return '';
  const s = secsOf(cat).find(x => norm(x.n) === n || x.k === n); if (s) return s.k;
  return NAME2KEY[String(name).trim()] || '';
}
export const disc = it => it && it.offer && it.price > 0 && it.offerPrice > 0 && it.offerPrice < it.price ? Math.round((1 - it.offerPrice / it.price) * 100) : 0;
export const priceOf = it => (it.offer && it.offerPrice > 0 ? Number(it.offerPrice) : Number(it.price)) || 0;

// الصنف بالشكل المخزّن (مفاتيح قصيرة لتصغير الحجم)
export function pack(it) {
  const o = { n: String(it.name || '').slice(0, 120), c: it.sec, u: it.unit || 'قطعة', p: Number(it.price) || 0 };
  if (Number(it.step) && Number(it.step) !== 1) o.s = Number(it.step);
  if (it.desc) o.d = String(it.desc).slice(0, 160);
  if (it.inStock === false) o.x = 1;
  if ((it.offer || it.offerFrom || it.offerUntil) && Number(it.offerPrice) > 0 && Number(it.offerPrice) < o.p) o.op = Number(it.offerPrice);
  if (it.imgV) o.iv = it.imgV;
  if (it.barcode) o.bc = String(it.barcode).slice(0, 40);
  if (it.featured) o.f = 1;
  if (Number(it.created)) o.t = Number(it.created);
  if (it.options) o.o = String(it.options).slice(0, 160);
  if (it.kit) o.k = String(it.kit).slice(0, 400);
  if (Number(it.slaughter)) o.sd = Number(it.slaughter);
  if (it.origin) o.og = String(it.origin).slice(0, 30);
  if (it.qty != null && it.qty !== '' && isFinite(Number(it.qty))) o.qn = Math.max(0, Number(it.qty));
  if (Number(it.weight)) o.wt = Number(it.weight);
  if (Number(it.expiry)) o.ex = Number(it.expiry);
  if (o.op && Number(it.offerFrom)) o.os = Number(it.offerFrom);
  if (o.op && Number(it.offerUntil)) o.oe = Number(it.offerUntil);
  if (Number(it.tags)) o.ft = Number(it.tags) & 1023;
  if (it.nutri) o.nu = String(it.nutri).slice(0, 200);
  if (Number(it.arrived)) o.ar = Number(it.arrived);
  if (Number(it.qa) > 0) o.qa = Math.min(99, Number(it.qa));
  if (Number(it.rv) > 0) o.rv = Math.min(999, Number(it.rv));
  return o;
}
export function unpack(id, o, pid) {
  // العرض بتاريخ: قبل البداية أو بعد النهاية بيرجع السعر العادي لحاله
  const td = dayNum(), offOn = Number(o.op) > 0 && !(o.os && td < o.os) && !(o.oe && td > o.oe);
  return { id, pid: pid || o.pid || '', name: o.n || '', sec: o.c || '', unit: o.u || 'قطعة', price: Number(o.p) || 0, step: Number(o.s) || 1, desc: o.d || '',
    inStock: !o.x, offer: offOn, offerPrice: Number(o.op) || 0, imgV: o.iv || null, barcode: o.bc || '', featured: !!o.f,
    created: Number(o.t) || 0, options: o.o || '', kit: o.k || '',
    slaughter: Number(o.sd) || 0, origin: o.og || '', qty: o.qn != null ? Number(o.qn) : null, weight: Number(o.wt) || 0, expiry: Number(o.ex) || 0, offerFrom: Number(o.os) || 0, offerUntil: Number(o.oe) || 0,
    tags: Number(o.ft) || 0, nutri: o.nu || '', arrived: Number(o.ar) || 0, qa: Number(o.qa) || 0, rv: Number(o.rv) || 0 };
}
// علامات الصحة والحساسية (تحديث 14): كل وحدة إلها رقم ثابت
export const NUT_TAGS = [['nosugar', 'بلا سكر'], ['gf', 'بلا غلوتين'], ['veg', 'نباتي'], ['lowfat', 'قليل الدسم'], ['nolac', 'بلا لاكتوز'], ['org', 'عضوي'], ['diet', 'دايت'], ['nuts', 'فيه مكسرات'], ['spicy', 'حار']];
export const tagsOf = it => NUT_TAGS.map((t, i) => (Number(it && it.tags) & (1 << i)) ? t : null).filter(Boolean);
export const hasTag = (it, k) => { const i = NUT_TAGS.findIndex(t => t[0] === k); return i >= 0 && !!(Number(it && it.tags) & (1 << i)); };
// اليوم كرقم (لشارة «جديد»)
// اليوم حسب ساعة التلفون (بغداد)، مش حسب غرينتش: بين 12 و3 بالليل كان يطلع اليوم اللي قبل
export const dayNum = (t = Date.now()) => Math.floor((t - new Date(t).getTimezoneOffset() * 6e4) / 864e5);
export const isNew = (it, days = 14) => !!it.created && dayNum() - it.created <= days;
// خيارات التقطيع: مجموعات مفصولة بـ ; وكل خيار بـ |
export const DEFAULT_OPTS = { meat: 'مفروم|قطع|شرائح|كباب|كامل;مع دهن|بلا دهن' };
export const optGroups = it => String((it && (it.options || DEFAULT_OPTS[it.sec])) || '').split(';').map(g => g.split('|').map(x => x.trim()).filter(Boolean)).filter(g => g.length > 1);
export const newItemId = () => 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

/* ---------- نسخة على الجهاز (IndexedDB) ---------- */
function idb() {
  return new Promise(res => {
    try {
      const r = indexedDB.open('almaya-catalog', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('parts');
      r.onsuccess = () => res(r.result); r.onerror = () => res(null);
    } catch (e) { res(null); }
  });
}
let _db = null;
const dbp = () => _db || (_db = idb());
async function idbAll() {
  const d = await dbp(); if (!d) return {};
  return new Promise(res => {
    const out = {}; try {
      const t = d.transaction('parts', 'readonly'), s = t.objectStore('parts'), c = s.openCursor();
      c.onsuccess = () => { const cur = c.result; if (cur) { out[cur.key] = cur.value; cur.continue(); } else res(out); };
      c.onerror = () => res(out);
    } catch (e) { res(out); }
  });
}
async function idbPut(k, v) { const d = await dbp(); if (!d) return; try { d.transaction('parts', 'readwrite').objectStore('parts').put(v, k); } catch (e) {} }
async function idbDel(k) { const d = await dbp(); if (!d) return; try { d.transaction('parts', 'readwrite').objectStore('parts').delete(k); } catch (e) {} }

/* ---------- المخزن ---------- */
export function createCatalog({ db, fs, onIndex, onPart, onHigh }) {
  const { doc, getDoc, onSnapshot, writeBatch, deleteField } = fs;
  const S = { index: null, parts: {}, items: new Map(), high: {}, highReady: false, cache: null, inflight: {}, unsubs: [] };
  const indexRef = () => doc(db, 'catalog', 'index');
  const highRef = () => doc(db, 'catalog', 'highlights');
  const partRef = pid => doc(db, 'catalogParts', pid);

  function absorb(pid, data) {
    // احذف أصناف الجزء القديمة ثم أضف الجديدة
    const old = S.parts[pid];
    if (old) for (const id in old.items) { const it = S.items.get(id); if (it && it.pid === pid) S.items.delete(id); }
    S.parts[pid] = { v: data.v, c: data.c, w: data.w, items: data.items || {} };
    for (const id in S.parts[pid].items) S.items.set(id, unpack(id, S.parts[pid].items[id], pid));
  }
  async function loadCache() {
    if (S.cache) return S.cache;
    S.cache = idbAll().then(all => { for (const pid in all) if (!S.parts[pid] && all[pid] && all[pid].items) absorb(pid, all[pid]); });
    return S.cache;
  }
  function start(withHigh) {
    loadCache();
    S.unsubs.push(onSnapshot(indexRef(), async s => {
      await loadCache();
      S.index = (s.exists() && s.data().parts) || {};
      for (const pid in S.parts) if (!S.index[pid]) { absorb(pid, { v: 0, items: {} }); delete S.parts[pid]; idbDel(pid); }
      onIndex && onIndex(S.index);
    }, e => { console.warn('index', e); S.index = S.index || {}; onIndex && onIndex(S.index, e); }));
    if (withHigh) S.unsubs.push(onSnapshot(highRef(), s => {
      const d = (s.exists() && s.data().items) || {};
      S.high = {}; for (const id in d) S.high[id] = unpack(id, d[id], d[id].pid);
      S.highReady = true; onHigh && onHigh(S.high);
    }, e => { console.warn('high', e); S.highReady = true; onHigh && onHigh(S.high); }));
  }
  const stop = () => { S.unsubs.forEach(u => u()); S.unsubs = []; };
  const fresh = pid => S.parts[pid] && S.index && S.index[pid] && S.parts[pid].v === S.index[pid].v;
  async function fetchPart(pid) {
    if (fresh(pid)) return S.parts[pid];
    if (S.inflight[pid]) return S.inflight[pid];
    return (S.inflight[pid] = getDoc(partRef(pid)).then(d => {
      const data = d.exists() ? d.data() : { v: (S.index[pid] || {}).v || 0, items: {} };
      absorb(pid, data); idbPut(pid, S.parts[pid]); onPart && onPart(pid);
      return S.parts[pid];
    }).finally(() => { delete S.inflight[pid]; }));
  }
  // يجلب الأجزاء اللي تغيّرت فقط · filter(pid, entry)
  async function ensure(filter) {
    await loadCache();
    if (!S.index) await new Promise(r => { const t = setInterval(() => { if (S.index) { clearInterval(t); r(); } }, 60); });
    const want = Object.keys(S.index).filter(pid => !filter || filter(pid, S.index[pid]));
    await Promise.all(want.filter(pid => !fresh(pid)).map(fetchPart));
    return want;
  }
  const ensureWorld = w => ensure((pid, e) => e.w === w);
  const ensureSec = k => ensure((pid, e) => e.c === k);
  const ensureAll = () => ensure();
  const loadedAll = () => !!S.index && Object.keys(S.index).every(fresh);
  const list = (pred) => { const out = []; for (const it of S.items.values()) if (!pred || pred(it)) out.push(it); return out; };
  const get = id => S.items.get(id) || S.high[id] || null;
  const byBarcode = bc => { bc = String(bc || '').trim(); if (!bc) return null; for (const it of S.items.values()) if (it.barcode === bc) return it; return null; };
  const count = (pred) => { if (!S.index) return 0; if (!pred) return Object.values(S.index).reduce((a, e) => a + (e.n || 0), 0); return Object.values(S.index).filter(pred).reduce((a, e) => a + (e.n || 0), 0); };

  /* ---------- الكتابة (للموظفين) ---------- */
  // عدد الأصناف المصوّرة والخالصة بكل جزء (للوحة المدير بدون قراءات زيادة)
  const stats = items => { let i = 0, x = 0; for (const id in items) { if (items[id].iv) i++; if (items[id].x) x++; } return { i, x }; };
  async function ensureDocs() {
    const b = writeBatch(db); let need = false;
    const [i, h] = await Promise.all([getDoc(indexRef()), getDoc(highRef())]);
    if (!i.exists()) { b.set(indexRef(), { parts: {}, v: Date.now() }); need = true; }
    if (!h.exists()) { b.set(highRef(), { items: {}, v: Date.now() }); need = true; }
    if (need) await b.commit();
    if (!i.exists() && !S.index) S.index = {};
  }
  // rows: أصناف كاملة (بالـ id أو جديدة) · removes: أصناف للحذف · catOf: k -> w
  async function apply(rows, removes = [], worldOfSec) {
    await ensureDocs();
    await ensureAll();
    const now = Date.now();
    const counts = {}; for (const pid in S.index) counts[pid] = S.index[pid].n || 0;
    const ops = {}; // pid -> { set: {id: packed}, del: Set }
    const meta = {}; // pid -> {c, w, isNew}
    const hiSet = {}, hiDel = new Set();
    const op = pid => ops[pid] || (ops[pid] = { set: {}, del: new Set() });
    const pickPart = sec => {
      let best = null, maxK = 0;
      for (const pid in counts) { const e = S.index[pid] || meta[pid]; if (!e || e.c !== sec) continue; const k = Number(pid.split('-').pop()) || 0; maxK = Math.max(maxK, k); if (counts[pid] < MAX_PER_PART && (!best || k < best.k)) best = { pid, k }; }
      if (best) return best.pid;
      const pid = `${sec}-${maxK + 1}`; counts[pid] = 0; meta[pid] = { c: sec, w: worldOfSec(sec), isNew: true }; return pid;
    };
    for (const it of removes) {
      const cur = S.items.get(it.id); if (!cur) continue;
      op(cur.pid).del.add(cur.id); counts[cur.pid]--; if (cur.offer || cur.featured || cur.kit) hiDel.add(cur.id);
    }
    const out = [];
    for (const row of rows) {
      const id = row.id || newItemId();
      const cur = S.items.get(id);
      let pid = cur && cur.sec === row.sec ? cur.pid : null;
      if (cur && !pid) { op(cur.pid).del.add(id); counts[cur.pid]--; }
      if (!pid) { pid = pickPart(row.sec); counts[pid]++; }
      const packed = pack(row);
      op(pid).set[id] = packed; op(pid).del.delete(id);
      if (packed.op || packed.f || packed.k) hiSet[id] = { ...packed, pid }; else if (cur && (cur.offer || cur.featured || cur.kit)) hiDel.add(id);
      out.push({ ...unpack(id, packed, pid) });
    }
    for (const id in hiSet) hiDel.delete(id);
    // دفعات: كل دفعة بحد أقصى 8 أجزاء
    const pids = Object.keys(ops);
    for (let i = 0; i < Math.max(1, pids.length); i += 8) {
      const chunk = pids.slice(i, i + 8), b = writeBatch(db), idx = {};
      const after = {};
      for (const pid of chunk) {
        const o = ops[pid], prev = S.parts[pid], items = { ...((prev && prev.items) || {}) };
        for (const id in o.set) items[id] = o.set[id];
        o.del.forEach(id => { delete items[id]; });
        after[pid] = items;
      }
      for (const pid of chunk) {
        const o = ops[pid], exists = !!S.index[pid] && !(meta[pid] && meta[pid].isNew);
        const e = S.index[pid] || meta[pid];
        if (!exists) {
          b.set(partRef(pid), { c: e.c, w: e.w, items: o.set, v: now });
        } else {
          const upd = { v: now };
          for (const id in o.set) upd['items.' + id] = o.set[id];
          o.del.forEach(id => { upd['items.' + id] = deleteField(); });
          b.update(partRef(pid), upd);
        }
        idx['parts.' + pid] = { c: e.c, w: e.w, n: Math.max(0, counts[pid]), v: now, ...stats(after[pid]) };
      }
      if (i + 8 >= pids.length) {
        // آخر دفعة: الأبرز (عروض ومميّز)
        const hu = { v: now }; let any = false;
        for (const id in hiSet) { hu['items.' + id] = hiSet[id]; any = true; }
        hiDel.forEach(id => { hu['items.' + id] = deleteField(); any = true; });
        if (any) b.update(highRef(), hu);
      }
      if (Object.keys(idx).length) b.update(indexRef(), { ...idx, v: now });
      await b.commit();
      // نحدّث النسخة المحلية فوراً بدون قراءة جديدة
      for (const pid of chunk) {
        const e = S.index[pid] || meta[pid], items = after[pid];
        S.index[pid] = { c: e.c, w: e.w, n: Math.max(0, counts[pid]), v: now, ...stats(items) };
        absorb(pid, { c: e.c, w: e.w, items, v: now }); idbPut(pid, S.parts[pid]);
      }
    }
    return out;
  }
  // تعديل حقل واحد بسرعة (المتوفر / الصورة)
  async function patch(id, fields) {
    const cur = S.items.get(id); if (!cur) throw Object.assign(new Error('not-found'), { code: 'not-found' });
    const now = Date.now(), b = writeBatch(db), pu = { v: now }, hu = { v: now };
    const map = { inStock: v => ['x', v ? deleteField() : 1], imgV: v => ['iv', v || deleteField()] };
    let inHigh = cur.offer || cur.featured || cur.kit;
    for (const k in fields) { const [f, val] = map[k](fields[k]); pu[`items.${id}.${f}`] = val; hu[`items.${id}.${f}`] = val; }
    b.update(partRef(cur.pid), pu);
    const p0 = S.parts[cur.pid], it0 = { ...((p0 && p0.items[id]) || {}) };
    if ('inStock' in fields) { if (fields.inStock) delete it0.x; else it0.x = 1; }
    if ('imgV' in fields) { if (fields.imgV) it0.iv = fields.imgV; else delete it0.iv; }
    const st = p0 ? stats({ ...p0.items, [id]: it0 }) : null;
    b.update(indexRef(), { [`parts.${cur.pid}.v`]: now, ...(st ? { [`parts.${cur.pid}.i`]: st.i, [`parts.${cur.pid}.x`]: st.x } : {}), v: now });
    if (inHigh) b.update(highRef(), hu);
    await b.commit();
    const p = S.parts[cur.pid];
    if (p) {
      const it = { ...p.items[id] };
      if ('inStock' in fields) { if (fields.inStock) delete it.x; else it.x = 1; }
      if ('imgV' in fields) { if (fields.imgV) it.iv = fields.imgV; else delete it.iv; }
      const items = { ...p.items, [id]: it };
      S.index[cur.pid] = { ...S.index[cur.pid], v: now, ...stats(items) };
      absorb(cur.pid, { c: p.c, w: p.w, items, v: now }); idbPut(cur.pid, S.parts[cur.pid]);
    }
  }
  return { S, start, stop, ensure, ensureWorld, ensureSec, ensureAll, loadedAll, list, get, byBarcode, count, apply, patch, ensureDocs, fetchPart };
}
