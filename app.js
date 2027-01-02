// AL-MAYA Delivery — نظام إدارة طلبات التوصيل · Powered by ALBARO Software
import {
  initializeApp, getAuth, initializeAuth, inMemoryPersistence,
  signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, onAuthStateChanged,
  updatePassword, reauthenticateWithCredential, EmailAuthProvider, deleteUser,
  initializeFirestore, persistentLocalCache, persistentMultipleTabManager,
  doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, collection, query, where, orderBy, limit,
  onSnapshot, writeBatch, serverTimestamp, increment, Timestamp, deleteField,
  getAggregateFromServer, getCountFromServer, count as fcount, sum as fsum, getDocsFromCache
} from './firebase-sdk-13.js';
import { createCatalog, secsOf, secByKey, worldOf, secKeyFromName, norm, disc, newItemId, WORLDS, priceOf, optGroups, DEFAULT_OPTS, dayNum, NUT_TAGS, tagsOf } from './catalog-core.js';

const CFG = window.APP_CONFIG || {};
const SHOP = CFG.shopName || 'AL-MAYA Hyper Market';
const $app = document.getElementById('app');

/* ---------------- helpers ---------------- */
const ICONS = {
  gift: '<path d="M4 10h16v4H4zM5.5 14h13v7h-13zM12 10v11M12 10c-1.5-3.6-6-4.2-6-1.4 0 1.4 3 1.4 6 1.4zm0 0c1.5-3.6 6-4.2 6-1.4 0 1.4-3 1.4-6 1.4z"/>',
  alert: '<path d="M12 4 2.8 19.5h18.4zM12 10v4.5M12 17.2v.2"/>', pin: '<path d="M12 21s-6.5-6.1-6.5-11a6.5 6.5 0 0 1 13 0c0 4.9-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>', coin: '<circle cx="12" cy="12" r="8.5"/><path d="M14.8 9.2c-.5-1-1.5-1.5-2.8-1.5-1.7 0-2.8.9-2.8 2.1 0 2.9 5.8 1.4 5.8 4.4 0 1.2-1.2 2.1-3 2.1-1.4 0-2.5-.6-3-1.6M12 6v1.7M12 16.3V18"/>',
  pot: '<path d="M4 10h16v3a7 7 0 0 1-7 7h-2a7 7 0 0 1-7-7zM2.5 10h19M9 6.5c0-1 1-1 1-2M14 6.5c0-1 1-1 1-2"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  video: '<rect x="3" y="6" width="13" height="12" rx="2.5"/><path d="m16 10.5 5-3v9l-5-3z"/>',
  barcode: '<path d="M4 5v14M7.5 5v14M10 5v14M13.5 5v14M17 5v14M20 5v14"/>',
  print: '<path d="M7 9V3.5h10V9"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v6.5H7z"/>',
  file: '<path d="M14 3.5H6.5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V9z"/><path d="M14 3.5V9h5.5M8.5 13h7M8.5 16.5h7"/>',
  qr: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4z"/><path d="M14 14h2v2h-2zM18 14h2M14 18v2M17 17h3v3h-3"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5L5 20"/>',
  star: '<path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>',
  store: '<path d="M4 9.5 5.5 4h13L20 9.5"/><path d="M4 9.5a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0"/><path d="M5 11.5V20h14v-8.5M10 20v-5h4v5"/>',
  up: '<path d="m6 15 6-6 6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  home: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
  receipt: '<path d="M6 3h12v18l-2-1.3-2 1.3-2-1.3-2 1.3-2-1.3-2 1.3z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
  chart: '<path d="M4 20h16"/><path d="M7 16v-5M12 16V6M17 16v-8"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.5-3.6 3.2-5.5 6.5-5.5s6 1.9 6.5 5.5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18.5 14.8c1.7.8 2.8 2.5 3 5.2"/>',
  chat: '<path d="M20 11.5a8 8 0 0 1-11.8 7L4 20l1.4-4A8 8 0 1 1 20 11.5z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c.6-4 3.8-6 8-6s7.4 2 8 6"/>',
  userPlus: '<circle cx="10" cy="8" r="4"/><path d="M3 21c.6-4 3.6-6 7-6 1.4 0 2.7.3 3.8.9M18 14v6M15 17h6"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  camera: '<path d="M3 8.5h4l1.8-3h6.4l1.8 3h4V19H3z"/><circle cx="12" cy="13" r="3.5"/>',
  phone: '<path d="M6.6 3.5h3l1.5 4.2-2 1.3a11 11 0 0 0 5.9 5.9l1.3-2 4.2 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  send: '<path d="M21 3 10 14"/><path d="M21 3l-6.5 18-4.5-7-7-4.5z"/>',
  download: '<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>',
  upload: '<path d="M12 20V9M7 13.5l5-5 5 5M5 4h14"/>',
  share: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.4M8.2 13.2l7.6 4.4"/>',
  sliders: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
  logout: '<path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/><path d="M9 16l-4-4 4-4M5 12h11"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
  trash: '<path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13M10 11v5.5M14 11v5.5"/>',
  edit: '<path d="M4 20h4.5L19.5 9 15 4.5 4 15.5z"/><path d="M13 6.5l4.5 4.5"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  install: '<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M12 7v7M9 11l3 3 3-3"/>',
  snow: '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/>',
  truck: '<path d="M2.5 6h11v10h-11zM13.5 9.5h4l3 3.5V16h-7"/><circle cx="6.5" cy="17.5" r="1.8"/><circle cx="16.5" cy="17.5" r="1.8"/>',
  note: '<path d="M5 3.5h10l4 4V20.5H5z"/><path d="M15 3.5v4h4M8.5 12h7M8.5 16h5"/>',
  chevron: '<path d="M15 6l-6 6 6 6"/>',
  basket: '<path d="M3 9.5h18l-1.8 9.2a2 2 0 0 1-2 1.6H6.8a2 2 0 0 1-2-1.6z"/><path d="M8 9.5 11 4M16 9.5 13 4M9 13.5v3M15 13.5v3M12 13.5v3"/>',
  box: '<path d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5z"/><path d="M3.5 7.5 12 12l8.5-4.5M12 12v9"/>',
  tag: '<path d="M3.5 12.5V4h8.5l8.5 8.5-8.5 8.5z"/><circle cx="8" cy="8.5" r="1.5"/>',
  link: '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/>',
  wa: '<path d="M4 20l1.3-4A8 8 0 1 1 8.6 19z"/><path d="M9 9.5c.2 2.4 2.6 4.8 5 5l1.3-1.3-1.8-1-.9.8c-.9-.4-1.7-1.2-2.1-2.1l.8-.9-1-1.8z"/>'
};
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`;
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const latin = s => String(s ?? '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
const normPhone = s => { let p = latin(s).replace(/\D/g, ''); if (p.startsWith('00')) p = p.slice(2); return p; };
const keyPhone = s => { let x = normPhone(s); const cc = normPhone(S.settings.countryCode); if (cc && x.startsWith(cc) && x.length - cc.length >= 8) x = '0' + x.slice(cc.length); return x; };
const parseAmount = s => { const n = parseFloat(latin(s).replace(/٫/g, '.').replace(/[٬,\s]/g, '')); return isFinite(n) ? Math.round(n * 100) / 100 : NaN; };
const pad = n => String(n).padStart(2, '0');
const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const monthKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
const MONTHS = ['كانون الثاني', 'شباط', 'آذار', 'نيسان', 'أيار', 'حزيران', 'تموز', 'آب', 'أيلول', 'تشرين الأول', 'تشرين الثاني', 'كانون الأول'];
const WDAYS = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const WSHORT = ['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];
const DAY = 864e5;
const toDate = t => (t && t.toDate) ? t.toDate() : (t instanceof Date ? t : null);
const tsOf = o => toDate(o.invoiceAt) || toDate(o.createdAt) || toDate(o.localAt) || new Date();
const fmtTime = d => d ? `${pad(d.getHours())}:${pad(d.getMinutes())}` : '';
const fmtDate = d => d ? `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}` : '';
const keyToDate = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d || 1); };
const fmtDayLong = k => { const d = keyToDate(k); return `${WDAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`; };
const fmtMonth = k => { const d = keyToDate(k); return `${MONTHS[d.getMonth()]} ${d.getFullYear()}`; };
const fmtShort = d => `${d.getDate()} ${MONTHS[d.getMonth()]}`;
const sod = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const daysAgo = d => Math.round((sod(new Date()) - sod(d)) / DAY);
const dayWord = n => n === 1 ? 'يوم' : n === 2 ? 'يومين' : n <= 10 ? `${n} أيام` : `${n} يوم`;
const relDay = d => { const n = daysAgo(d); return n <= 0 ? 'اليوم' : n === 1 ? 'أمس' : `قبل ${dayWord(n)}`; };
const num = n => (Number(n) || 0).toLocaleString('en-US', { maximumFractionDigits: 2 });
const money = n => S.settings.currency ? `${num(n)} ${S.settings.currency}` : num(n);
const compact = n => { n = Number(n) || 0; if (Math.abs(n) >= 1e6) return `${(n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace(/\.0$/, '')} مليون`; if (Math.abs(n) >= 1e4) return `${Math.round(n / 1e3)} ألف`; return num(n); };
const sum = rows => rows.reduce((a, o) => a + (Number(o.amount) || 0), 0);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const greet = () => { const h = new Date().getHours(); return h < 12 ? 'صباح الخير' : 'مساء الخير'; };
const ROLE = { owner: 'المطوّر', admin: 'إدارة', driver: 'مجهّز', stock: 'مسؤول المخزن', offers: 'مسؤول العروض' };
const PERMS = [
  ['reports', 'عرض التقارير والمبيعات'],
  ['orders', 'عرض جميع الفواتير وصورها'],
  ['customers', 'عرض مبالغ الزبائن وتقييمهم'],
  ['importExport', 'استيراد وتصدير الزبائن (Excel)'],
  ['stock', 'إدارة منتجات الفريش والمخزون'],
  ['spaces', 'إدارة فرص الاستثمار والمهتمين'],
  ['offers', 'صانع العروض (الفلايرات وكشوف الأسعار)'],
  ['recv', 'استلام الأصناف الجديدة (باركود وصورة، بدون أسعار)'],
  ['editOrders', 'تعديل الفواتير وحذفها'],
  ['users', 'إضافة حسابات المجهّزين وتجميدها'],
  ['chatMod', 'حذف الرسائل من المحادثة']
];
const LEVELS = { 1: ['ممتاز', 'lv1'], 2: ['جيد', 'lv2'], 3: ['متوسط', 'lv3'], 4: ['ضعيف', 'lv4'], 5: ['ضعيف جداً', 'lv5'] };
const levelTag = (lv, cnt) => cnt === 0 ? '<span class="lv lv0">لم يطلب بعد</span>' : LEVELS[lv] ? `<span class="lv ${LEVELS[lv][1]}">${LEVELS[lv][0]}</span>` : '<span class="lv lv0">جديد</span>';
const DEFAULTS = { currency: 'د.ع', countryCode: '964', overdueFactor: 1.5, singleDays: 30, requirePhoto: true, requireCourier: true, couriers: [] };
const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const DEV_NAME = 'Ali Baroud';
const CREDIT = `© 2026 ALBARO Software / ${DEV_NAME}. All rights reserved.`;
const ALBARO_URL = 'https://albaro-accounting-26c06.web.app';
const creditHTML = () => `<div class="credit-wrap" dir="ltr"><a class="powered blue" href="${ALBARO_URL}" target="_blank" rel="noopener"><img src="albaro.png" alt="ALBARO"><span>Powered by <b>ALBARO</b></span></a>
  <a class="albaro-url" href="${ALBARO_URL}" target="_blank" rel="noopener">albaro-accounting-26c06.web.app</a>
  <p class="credit">© 2026 <b>ALBARO Software</b> / ${esc(DEV_NAME)}. All rights reserved.</p></div>`;
const poweredChip = (full = false) => full
  ? `<a class="powered" dir="ltr" href="${ALBARO_URL}" target="_blank" rel="noopener"><img src="albaro.png" alt="ALBARO"><span>Powered by <b>ALBARO</b> Software</span></a>`
  : `<a class="powered stack" dir="ltr" href="${ALBARO_URL}" target="_blank" rel="noopener"><img src="albaro.png" alt="ALBARO"><span><small>Powered by</small><b>ALBARO</b></span></a>`;

const S = {
  user: null, profile: null, settings: { ...DEFAULTS }, tab: null, shellKey: null,
  unsubs: [], unsubProfile: null, messages: [], myToday: [], allToday: null,
  users: {}, usersAt: 0, customers: null, customersAt: 0, draftPhoto: null, cust: null,
  mineMode: 'today', repMode: 'day', custMode: 'late', custLevel: 0, installEvt: null, refresh: null, agg: null
};
const can = p => !!S.profile && (S.profile.role === 'owner' || (['admin', 'driver', 'stock', 'offers'].includes(S.profile.role) && !!(S.profile.perms || {})[p]) || (p === 'stock' && S.profile.role === 'stock') || (p === 'offers' && S.profile.role === 'offers'));
const isOwner = () => S.profile?.role === 'owner';
const isStaffAdmin = () => S.profile && !['driver', 'stock', 'offers'].includes(S.profile.role);
const driverName = o => S.users[o.driverUid]?.name || o.driverName || '—';
const waLink = (phone, text) => {
  let p = normPhone(phone); const cc = normPhone(S.settings.countryCode);
  if (cc && p.startsWith('0')) p = cc + p.replace(/^0+/, '');
  return `https://wa.me/${p}${text ? '?text=' + encodeURIComponent(text) : ''}`;
};

function errMsg(e) {
  const c = (e && e.code) || '';
  if (/invalid-credential|wrong-password|user-not-found|invalid-email|invalid-login/.test(c)) return 'اسم المستخدم أو كلمة المرور غير صحيحة';
  if (/too-many-requests/.test(c)) return 'محاولات كثيرة، يرجى الانتظار قليلاً ثم المحاولة مجدداً';
  if (/network-request-failed|unavailable|offline/.test(c)) return 'لا يوجد اتصال بالإنترنت';
  if (/email-already-in-use/.test(c)) return 'اسم المستخدم مستخدم مسبقاً، يرجى اختيار اسم آخر';
  if (/weak-password/.test(c)) return 'يجب ألا تقل كلمة المرور عن 6 أحرف';
  if (/requires-recent-login/.test(c)) return 'يرجى تسجيل الخروج ثم الدخول مجدداً وإعادة المحاولة';
  if (/permission-denied/.test(c)) return 'لا تملك صلاحية تنفيذ هذه العملية';
  if (/operation-not-allowed/.test(c)) return 'يجب تفعيل Email/Password في Firebase Authentication';
  return 'حدث خطأ: ' + (c || (e && e.message) || 'غير معروف');
}

function toast(msg, kind = '') {
  document.querySelector('.toast')?.remove();
  const t = document.createElement('div');
  t.className = 'toast ' + kind; t.textContent = msg; t.setAttribute('role', 'status');
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 3400);
}

function sheet(html, onClose) {
  const b = document.createElement('div');
  b.className = 'back';
  b.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">${html}</div>`;
  document.body.appendChild(b);
  let closed = false;
  const close = () => { if (closed) return; closed = true; b.remove(); onClose && onClose(); };
  b.addEventListener('click', e => { if (e.target === b || e.target.closest('[data-close]')) close(); });
  return { el: b.firstElementChild, close };
}

function ask(text, okLabel = 'تأكيد', sub = '') {
  return new Promise(res => {
    let ok = false;
    const s = sheet(`<h3>${esc(text)}</h3>${sub ? `<p class="mute" style="margin-top:-4px">${esc(sub)}</p>` : ''}
      <div class="actions"><button class="btn" data-ok>${esc(okLabel)}</button><button class="btn line" data-close>إلغاء</button></div>`,
      () => res(ok));
    s.el.querySelector('[data-ok]').onclick = () => { ok = true; s.close(); };
  });
}

const sheetHead = t => `<div class="sheet-h"><h3>${esc(t)}</h3><button class="icon-btn" data-close aria-label="إغلاق">${ic('x')}</button></div>`;
const pwField = (id, label, ac = 'current-password') => `<label class="f"><span>${label}</span><div class="pw"><input class="in ltr" id="${id}" type="password" autocomplete="${ac}" required><button type="button" data-eye="${id}" aria-label="إظهار كلمة المرور">${ic('eye')}</button></div></label>`;
function bindEyes(root) {
  root.querySelectorAll('[data-eye]').forEach(b => b.onclick = () => {
    const i = root.querySelector('#' + b.dataset.eye); i.type = i.type === 'password' ? 'text' : 'password';
  });
}
const secH = (title, action = '') => `<div class="sec-h"><h3>${esc(title)}</h3>${action}</div>`;
/* ---------------- firebase ---------------- */
const configured = !!(CFG.firebase && CFG.firebase.apiKey && !String(CFG.firebase.apiKey).startsWith('PASTE'));
let fbApp, auth, db, creatorAuth;
if (configured) {
  fbApp = initializeApp(CFG.firebase);
  auth = getAuth(fbApp);
  try { db = initializeFirestore(fbApp, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) }); }
  catch (e) { db = initializeFirestore(fbApp, {}); }
}
const emailOf = u => `${u.trim().toLowerCase()}@${CFG.loginDomain || 'almaya-staff.app'}`;
const validUser = u => /^[a-z0-9._-]{3,24}$/.test(u);
function getCreatorAuth() {
  if (!creatorAuth) creatorAuth = initializeAuth(initializeApp(CFG.firebase, 'creator'), { persistence: inMemoryPersistence });
  return creatorAuth;
}

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); S.installEvt = e; });

/* ---------------- auth screens ---------------- */
const splash = () => `<div class="splash"><div><img src="logo.png" alt="${esc(SHOP)}"><div class="spin"></div></div></div>`;
const authWrap = inner => `<div class="auth"><img class="logo" src="logo.png" alt="${esc(SHOP)}">${inner}<div class="auth-foot">${creditHTML()}</div></div>`;

function renderNotConfigured() {
  $app.innerHTML = authWrap(`<form><h1>التطبيق غير مرتبط بعد</h1>
    <p class="lead">يرجى إدخال بيانات مشروع Firebase في ملف <b class="ltr">config.js</b> ثم إعادة رفعه وفتح الرابط.</p></form>`);
}

function renderNeedsRules() {
  $app.innerHTML = authWrap(`<form><h1>بقيت خطوة واحدة</h1>
    <p class="lead">يجب إضافة قواعد الأمان: افتح Firebase، ثم Firestore Database، ثم Rules، والصق محتوى ملف <b class="ltr">firestore.rules</b> كاملاً واضغط Publish، ثم حدّث هذه الصفحة.</p>
    <button type="button" class="btn full" onclick="location.reload()">تحديث</button></form>`);
}

function renderBlocked(title, text) {
  $app.innerHTML = authWrap(`<form><h1>${esc(title)}</h1><p class="lead">${esc(text)}</p>
    <button type="button" class="btn line full" id="bOut">${ic('logout')} تسجيل الخروج</button></form>`);
  document.getElementById('bOut').onclick = () => logout();
}

async function renderAuthEntry() {
  $app.innerHTML = splash();
  let exists = true;
  try { exists = (await getDoc(doc(db, 'meta', 'setup'))).exists(); }
  catch (e) { if (/permission-denied/.test(e.code || '')) return renderNeedsRules(); }
  exists ? renderLogin() : renderSetup();
}

function renderLogin() {
  $app.innerHTML = authWrap(`<form id="fLogin" novalidate>
    <h1>تسجيل الدخول</h1><p class="lead">نظام إدارة التوصيل</p>
    <label class="f"><span>اسم المستخدم</span><input class="in ltr" id="lU" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" required></label>
    ${pwField('lP', 'كلمة المرور')}
    <div class="err" id="lErr" role="alert"></div>
    <button class="btn full" id="lBtn">دخول</button>
    <p class="mute" style="text-align:center;font-size:13px;margin:14px 0 0">نسيت كلمة المرور؟ تواصل مع الإدارة</p></form>`);
  const f = document.getElementById('fLogin'); bindEyes(f);
  f.onsubmit = async e => {
    e.preventDefault();
    const u = f.lU.value.trim().toLowerCase(), p = f.lP.value, err = f.querySelector('#lErr'), b = f.querySelector('#lBtn');
    err.textContent = '';
    if (!u || !p) return err.textContent = 'يرجى إدخال اسم المستخدم وكلمة المرور';
    b.disabled = true; b.textContent = 'جارٍ الدخول...';
    try { await signInWithEmailAndPassword(auth, emailOf(u), p); }
    catch (x) { err.textContent = validUser(u) ? errMsg(x) : 'اسم المستخدم أو كلمة المرور غير صحيحة'; b.disabled = false; b.textContent = 'دخول'; }
  };
}

function renderSetup() {
  $app.innerHTML = authWrap(`<form id="fSetup" novalidate>
    <h1>مرحباً بك</h1><p class="lead">هذا هو التشغيل الأول للتطبيق. أنشئ الحساب الرئيسي، وهو الحساب الذي يملك جميع الصلاحيات.</p>
    <label class="f"><span>الاسم</span><input class="in" id="sN" required></label>
    <label class="f"><span>اسم المستخدم (بأحرف إنجليزية)</span><input class="in ltr" id="sU" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="admin" required></label>
    ${pwField('sP', 'كلمة المرور', 'new-password')}
    ${pwField('sP2', 'تأكيد كلمة المرور', 'new-password')}
    <div class="grid2">
      <label class="f"><span>العملة</span><input class="in" id="sC" value="د.ع"></label>
      <label class="f"><span>مفتاح الدولة</span><input class="in ltr" id="sCC" inputmode="numeric" value="964"></label>
    </div>
    <div class="err" id="sErr" role="alert"></div>
    <button class="btn full" id="sBtn">إنشاء الحساب الرئيسي</button></form>`);
  const f = document.getElementById('fSetup'); bindEyes(f);
  f.onsubmit = async e => {
    e.preventDefault();
    const name = f.sN.value.trim(), u = f.sU.value.trim().toLowerCase(), p = f.sP.value, err = f.querySelector('#sErr'), b = f.querySelector('#sBtn');
    err.textContent = '';
    if (!name) return err.textContent = 'يرجى إدخال الاسم';
    if (!validUser(u)) return err.textContent = 'يجب أن يتكون اسم المستخدم من 3 أحرف إنجليزية أو أرقام على الأقل';
    if (p.length < 6) return err.textContent = 'يجب ألا تقل كلمة المرور عن 6 أحرف';
    if (p !== f.sP2.value) return err.textContent = 'كلمتا المرور غير متطابقتين';
    b.disabled = true; b.textContent = 'جارٍ الإعداد...';
    S.bootstrapping = true;
    try {
      const cred = await createUserWithEmailAndPassword(auth, emailOf(u), p);
      const uid = cred.user.uid;
      const batch = writeBatch(db);
      batch.set(doc(db, 'users', uid), { name, username: u, role: 'owner', active: true, createdAt: serverTimestamp() });
      batch.set(doc(db, 'meta', 'setup'), { ownerUid: uid, shopName: SHOP, createdAt: serverTimestamp() });
      await batch.commit();
      await setDoc(doc(db, 'meta', 'settings'), { ...DEFAULTS, currency: f.sC.value.trim(), countryCode: normPhone(f.sCC.value) });
      S.bootstrapping = false;
      onAuth(cred.user);
    } catch (x) {
      err.textContent = errMsg(x); b.disabled = false; b.textContent = 'إنشاء الحساب الرئيسي';
      const cu = auth.currentUser;
      if (cu) { toast(errMsg(x), 'bad'); await deleteUser(cu).catch(() => signOut(auth).catch(() => {})); }
      S.bootstrapping = false;
      if (cu) onAuth(auth.currentUser);
    }
  };
}

/* ---------------- session ---------------- */
function stopData() { S.unsubs.forEach(u => { try { u(); } catch (e) {} }); S.unsubs = []; if (S.cat) { S.cat.stop(); S.cat = null; } S._stockWatch = false; S._flagWatch = false; S._q14 = false; if (S._delivUn) { S._delivUn(); S._delivUn = null; } }
function stopSession() {
  stopData();
  stopOfferSub(); S.offerSet = null; S.offerData = null;
  if (S.unsubProfile) { S.unsubProfile(); S.unsubProfile = null; }
  Object.assign(S, { agg: null, fresh: [], freshSeen: null, catalog: null, prefill: null, profile: null, shellKey: null, tab: null, messages: [], myToday: [], allToday: null, users: {}, usersAt: 0, customers: null, customersAt: 0, draftPhoto: null, settings: { ...DEFAULTS }, settingsLoaded: false });
}

function onAuth(u) {
  if (S.bootstrapping) return;
  stopSession();
  S.user = u;
  if (!u) return renderAuthEntry();
  $app.innerHTML = splash();
  S.unsubProfile = onSnapshot(doc(db, 'users', u.uid), onProfile, e => renderBlocked('تعذّر فتح الحساب', errMsg(e)));
}

function onProfile(snap) {
  if (!snap.exists()) {
    if (snap.metadata.fromCache) return;
    stopData(); S.shellKey = null;
    return renderBlocked('هذا الحساب غير مسجّل', 'يرجى التواصل مع الإدارة.');
  }
  S.profile = { id: snap.id, ...snap.data() };
  if (!S.profile.active || S.profile.deleted) {
    stopData(); S.shellKey = null;
    return renderBlocked('حسابك موقوف', 'يرجى التواصل مع الإدارة لإعادة تفعيل الحساب.');
  }
  const key = S.profile.role + '|' + JSON.stringify(S.profile.perms || {});
  try { localStorage.setItem('almaya-staff', '1'); } catch (e) {}
  if (S.shellKey !== key) { S.shellKey = key; startData(); renderShell(); if (!checkIdle()) setTimeout(showLock, 50); }
  else updateTop();
}

function startData() {
  stopData();
  const uid = S.user.uid, today = dayKey();
  S.todayKey = today;
  setTimeout(() => { if (S.user) honorLoad(); }, 1500);
  S.unsubs.push(onSnapshot(doc(db, 'meta', 'settings'), s => {
    const first = !S.settingsLoaded;
    S.settings = { ...DEFAULTS, ...(s.data() || {}) }; S.settingsLoaded = true;
    if (first && S.tab && !['new', 'chat', 'settings'].includes(S.tab)) renderTab();
  }, () => {}));
  S.unsubs.push(onSnapshot(query(collection(db, 'messages'), orderBy('at', 'desc'), limit(150)), s => {
    S.messages = s.docs.map(d => ({ id: d.id, ...d.data({ serverTimestamps: 'estimate' }), _pending: d.metadata.hasPendingWrites })).reverse();
    onMessages();
  }, e => console.warn('chat', e)));
  S.unsubs.push(onSnapshot(query(collection(db, 'orders'), where('driverUid', '==', uid), where('day', '==', today)), s => {
    S.myToday = rowsOf(s); onMyToday();
  }, e => console.warn('mine', e)));
  if (can('reports') || can('orders')) {
    S.unsubs.push(onSnapshot(query(collection(db, 'orders'), where('day', '==', today)), s => {
      S.allToday = rowsOf(s);
      if (S.tab === 'home' || (S.tab === 'orders' && S.ordersDate === today)) renderTab(true);
    }, e => console.warn('today', e)));
  }
  if (can('users') || can('reports') || can('orders')) loadUsers().then(() => { if (S.tab === 'home') renderTab(true); });
  S.unsubs.push(onSnapshot(doc(db, 'catalog', 'fresh'), s => { S.catalog = catalogOf(s.data()); maybeMigrate(); if (S.tab === 'stock') renderTab(true); }, e => console.warn('catalog', e)));
  if (can('stock') || can('offers')) startCatalog();
  if (can('offers')) S.unsubs.push(onSnapshot(doc(db, 'catalog', 'promo'), s => { S.promo = { ads: [], videos: [], ...(s.data() || {}) }; if (S.tab === 'promo' && !document.querySelector('.back')) renderTab(true); }, e => console.warn('promo', e)));
  S.unsubs.push(onSnapshot(query(collection(db, 'freshOrders'), where('status', 'in', ['new', 'awaiting', 'preparing'])), s => onFresh(rowsOf(s)), e => console.warn('fresh', e)));
  watchFlags(); watchPendingStock(); watchInbox14();
}

const rowsOf = s => s.docs.map(d => ({ id: d.id, ...d.data({ serverTimestamps: 'estimate' }), _pending: d.metadata.hasPendingWrites }));

setInterval(() => {
  if (S.profile && S.shellKey && S.todayKey && S.todayKey !== dayKey()) { startData(); if (S.tab !== 'chat' && S.tab !== 'new') renderTab(); }
}, 60000);

async function loadUsers(force) {
  if (!force && Date.now() - S.usersAt < 120000) return S.users;
  try {
    const s = await getDocs(collection(db, 'users'));
    S.users = {}; s.docs.forEach(d => S.users[d.id] = { id: d.id, ...d.data() }); S.usersAt = Date.now(); syncDrivers(S.users);
  } catch (e) { console.warn('users', e); }
  return S.users;
}



/* ---------------- shell ---------------- */
const TAB_INFO = {
  home: ['الرئيسية', 'home'], new: ['فاتورة', 'plus'], mine: ['فواتيري', 'receipt'], orders: ['الفواتير', 'receipt'],
  reports: ['التقارير', 'chart'], customers: ['الزبائن', 'users'], chat: ['المحادثة', 'chat'], account: ['حسابي', 'user'],
  fresh: ['الطلبات', 'basket'], stock: ['المخزون', 'box'], spaces: ['فرص الاستثمار', 'store'], offers: ['صانع العروض', 'tag'], arrivals: ['وصلنا جديد', 'star'], recv: ['استلام جديد', 'camera'], promo: ['الإعلانات', 'video'], dash: ['لوحة المايا', 'chart'], deliv: ['توصيلاتي', 'truck'], screen: ['شاشة القسم', 'store']
};
function tabCandidates() {
  const T = [];
  const viewAll = can('reports') || can('orders');
  if (S.profile.role === 'offers') {
    T.push('offers', 'arrivals', 'promo', 'chat');
    if (viewAll) T.push('home');
    if (can('reports')) T.push('reports');
    if (can('stock')) T.push('stock');
    if (can('spaces')) T.push('spaces');
    T.push('account');
  } else if (S.profile.role === 'stock') {
    T.push('stock', 'fresh', 'chat');
    if (viewAll) T.push('home');
    if (can('reports')) T.push('reports');
    T.push('customers');
    if (can('offers')) T.push('offers', 'arrivals', 'promo');
    if (can('spaces')) T.push('spaces');
    T.push('account');
  } else if (S.profile.role === 'driver') {
    T.push('new', 'fresh', 'deliv', 'chat', 'mine', 'customers');
    if (viewAll) T.push('home');
    if (can('orders')) T.push('orders');
    if (can('reports')) T.push('reports');
    if (can('stock')) T.push('stock');
    if (can('offers')) T.push('offers', 'arrivals', 'promo');
    if (can('spaces')) T.push('spaces');
    T.push('account');
  } else {
    if (viewAll) T.push('home');
    T.push('fresh');
    if (can('reports')) T.push('reports');
    T.push('customers', 'chat');
    if (isOwner() || S.profile.role === 'admin' || can('reports')) T.push('dash');
    T.push('deliv');
    if (can('orders')) T.push('orders');
    if (can('stock')) T.push('stock');
    if (can('offers')) T.push('offers', 'arrivals', 'promo');
    if (can('spaces')) T.push('spaces');
    T.push('new', 'mine', 'account');
  }
  if (can('recv') && !can('offers')) T.splice(T.includes('account') ? T.indexOf('account') : T.length, 0, 'recv');
  if (T.includes('fresh') && T.includes('account')) T.splice(T.indexOf('account'), 0, 'screen');
  return T;
}
const navTabs = () => tabCandidates().slice(0, 5);

function renderShell() {
  const tabs = navTabs();
  $app.innerHTML = `
  <header class="top"><img class="mark" src="mark.png" alt=""><div class="who"><b dir="ltr">${esc(SHOP.split(' ')[0])}</b><small id="whoLine"></small></div>
    <span style="flex:1"></span>
    <button class="hoff" id="offBtn" aria-label="العروض">${ic('tag')}<span>العروض</span></button>
    <button class="icon-btn" id="menuBtn" aria-label="القائمة">${ic('menu')}</button></header>
  <main id="view"></main>
  <footer class="app-foot" id="appFoot"><a class="btn line ascust" href="${custLink()}">${ic('store')} ادخل كزبون</a>${creditHTML()}</footer>
  <nav class="nav">${tabs.map(t => `<button data-tab="${t}"><span class="pill">${ic(TAB_INFO[t][1])}</span><span>${TAB_INFO[t][0]}</span>${t === 'chat' ? '<i class="dot hide" id="chatDot"></i>' : ''}${t === 'fresh' ? '<i class="badge hide" id="freshBadge"></i>' : ''}</button>`).join('')}</nav>`;
  updateTop();
  document.querySelector('.nav').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) go(b.dataset.tab); });
  if (S.honor) honorRibbon();
  document.getElementById('menuBtn').onclick = openMenu;
  document.getElementById('offBtn').onclick = openOffersStaff;
  const all = tabCandidates().concat(['users', 'settings']);
  go(S.tab && all.includes(S.tab) ? S.tab : tabs[0]);
  onMessages(); updateFreshBadge();
}

function updateTop() {
  const w = document.getElementById('whoLine');
  if (w && S.profile) w.textContent = `${S.profile.name} · ${ROLE[S.profile.role] || ''}`;
}

function openMenu() {
  const inNav = navTabs();
  const items = tabCandidates().filter(t => !inNav.includes(t) && t !== 'account').map(t => [t, TAB_INFO[t][1], t === 'new' ? 'فاتورة جديدة' : TAB_INFO[t][0]]);
  if (can('users')) items.push(['users', 'users', 'الموظفون والحسابات']);
  if (isOwner()) items.push(['settings', 'sliders', 'الإعدادات']);
  items.push(['account', 'user', 'حسابي وكلمة المرور']);
  if (!isStandalone()) items.push(['install', 'install', 'تثبيت التطبيق على الشاشة']);
  items.push(['logout', 'logout', 'تسجيل الخروج']);
  const s = sheet(`${sheetHead('القائمة')}<div class="menu">${items.map(i => `<button data-m="${i[0]}">${ic(i[1])}${esc(i[2])}</button>`).join('')}</div>${creditHTML()}`);
  s.el.addEventListener('click', async e => {
    const b = e.target.closest('[data-m]'); if (!b) return;
    s.close();
    const m = b.dataset.m;
    if (m === 'logout') { if (await ask('هل تريد تسجيل الخروج؟', 'تسجيل الخروج')) signOut(auth); }
    else if (m === 'install') installHelp();
    else go(m);
  });
}

function go(tab) {
  S.tab = tab; S.refresh = null;
  document.querySelectorAll('.nav [data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
  renderTab();
  window.scrollTo(0, 0);
}

const VIEWS = {};
function renderTab(soft) {
  const v = document.getElementById('view'); if (!v || !S.profile) return;
  if (S.tab !== 'screen' && document.body.classList.contains('scrmode')) leaveScreen();
  v.className = S.tab === 'chat' ? 'chatmode' : '';
  document.getElementById('appFoot')?.classList.toggle('chatfoot', S.tab === 'chat');
  const y = window.scrollY;
  (VIEWS[S.tab] || VIEWS.account)(v, soft);
  if (soft) window.scrollTo(0, y);
}

function installHelp() {
  if (S.installEvt) { S.installEvt.prompt(); S.installEvt = null; return; }
  sheet(`${sheetHead('ثبّت التطبيق')}
    ${isIOS ? `<p>على iPhone: افتح الرابط في <b>Safari</b>، واضغط زر المشاركة (المربع والسهم للأعلى)، ثم اختر <b>إضافة إلى الشاشة الرئيسية</b>.</p>`
      : `<p>على Android: افتح الرابط في <b>Chrome</b>، واضغط النقاط الثلاث في الأعلى، ثم اختر <b>إضافة إلى الشاشة الرئيسية</b> أو <b>تثبيت التطبيق</b>.</p>`}
    <p class="mute">ستظهر أيقونة AL-MAYA على شاشتك، ويعمل التطبيق كأي تطبيق آخر.</p>
    <button class="btn full" data-close>حسناً</button>`);
}

/* ---------------- orders: save / show / edit ---------------- */
async function compressImage(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    let max = 1100, q = 0.6, out = '';
    for (let t = 0; t < 10; t++) {
      const r = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.round(img.naturalWidth * r), h = Math.round(img.naturalHeight * r);
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.drawImage(img, 0, 0, w, h);
      out = c.toDataURL('image/jpeg', q);
      if (out.length < 420000) break;
      if (q > 0.41) q -= 0.1; else max = Math.round(max * 0.8);
    }
    return out;
  } finally { URL.revokeObjectURL(url); }
}

const COURIER_KEY = 'almaya-couriers';
function courierList() {
  let local = []; try { local = JSON.parse(localStorage.getItem(COURIER_KEY) || '[]'); } catch (e) {}
  return [...new Set([...(S.settings.couriers || []), ...local].map(x => String(x).trim()).filter(Boolean))];
}
function rememberCourier(name) {
  if (!name) return;
  try { const l = JSON.parse(localStorage.getItem(COURIER_KEY) || '[]').filter(x => x !== name); l.unshift(name); localStorage.setItem(COURIER_KEY, JSON.stringify(l.slice(0, 15))); } catch (e) {}
}

async function saveOrder({ phone, name, address, amount, note, courier, custNote, img, freshId, invDay }) {
  const uid = S.user.uid, now = new Date();
  const ref = doc(collection(db, 'orders'));
  // فاتورة بتاريخ سابق: تُحسب في يومها الصحيح بالتقارير
  const back = invDay && invDay < dayKey(now);
  const when = back ? (() => { const d = keyToDate(invDay); d.setHours(now.getHours(), now.getMinutes(), now.getSeconds()); return d; })() : now;
  S.lastOrderId = ref.id;
  const b = writeBatch(db);
  b.set(ref, {
    driverUid: uid, driverName: S.profile.name, customerPhone: phone, customerName: name, address, amount, note, courier,
    hasPhoto: !!img, day: dayKey(when), month: monthKey(when), createdAt: serverTimestamp(), localAt: Timestamp.fromDate(now),
    ...(back ? { invoiceAt: Timestamp.fromDate(when), backdated: true } : {}),
    ...(freshId ? { source: 'fresh', freshId } : {})
  });
  if (freshId) b.update(doc(db, 'freshOrders', freshId), { status: 'done', invoiceId: ref.id, doneAt: serverTimestamp(), updatedAt: serverTimestamp() });
  if (img) b.set(doc(db, 'photos', ref.id), { img, driverUid: uid, day: dayKey(when), createdAt: serverTimestamp() });
  if (!back) b.set(doc(db, 'customerStats', phone), { phone, name, count: increment(1), lastAt: serverTimestamp(), updatedAt: serverTimestamp() }, { merge: true });
  b.set(doc(db, 'customerTotals', phone), { total: increment(amount), updatedAt: serverTimestamp() }, { merge: true });
  const commit = b.commit();
  if (freshId) commit.then(() => { pushNotify('order', freshId); loyaltyOnDone(freshId); statsOnDone(freshId); stockOnDone(freshId); }).catch(() => {});
  if (S.profile.role === 'driver') commit.then(() => honorBump(monthKey(when), uid, S.profile.name, 1, amount)).catch(() => {});
  if (back) commit.then(() => backStats(phone, name, when)).catch(() => {});
  upsertCustomer(phone, name, address, custNote).catch(e => console.warn('customer', e));
  rememberCourier(courier);
  const r = await Promise.race([commit.then(() => 'ok'), sleep(7000).then(() => 'pending')]);
  if (r === 'pending') commit.catch(e => toast(`لم تُحفظ فاتورة ${name}: ${errMsg(e)}`, 'bad'));
  S.customersAt = 0; S.agg = null;
  return r;
}

async function backStats(phone, name, when) {
  const ref = doc(db, 'customerStats', phone);
  let old = null; try { const s = await getDoc(ref); old = s.exists() ? s.data() : false; } catch (e) {}
  if (old === null) return;
  const prev = old ? toDate(old.lastAt) : null;
  await setDoc(ref, { phone, name, count: increment(1), ...(!prev || prev < when ? { lastAt: Timestamp.fromDate(when) } : {}), updatedAt: serverTimestamp() }, { merge: true }).catch(e => console.warn('stats', e));
}

async function upsertCustomer(phone, name, address, custNote) {
  const ref = doc(db, 'customers', phone), uid = S.user.uid;
  let c = S.cust && S.cust.phone === phone && S.cust.exists !== null ? S.cust : null;
  if (!c) { try { const s = await getDoc(ref); c = { exists: s.exists(), data: s.data() }; } catch (e) { c = null; } }
  if (c && c.exists) {
    const d = c.data || {}, addr = address || d.address || '';
    const upd = {};
    if (d.name !== name) upd.name = name;
    if ((d.address || '') !== addr) upd.address = addr;
    if (custNote !== undefined && (d.note || '') !== custNote) upd.note = custNote;
    if (!d.firstAt) upd.firstAt = serverTimestamp();
    if (Object.keys(upd).length) await updateDoc(ref, { ...upd, updatedAt: serverTimestamp(), updatedBy: uid });
  } else {
    await setDoc(ref, { phone, name, address, note: custNote || '', source: 'order', firstAt: serverTimestamp(), createdBy: uid, updatedAt: serverTimestamp() }, { merge: !c });
  }
}

function orderItem(o, { driver = false, date = false } = {}) {
  const d = tsOf(o);
  const sub = [date || o.backdated ? fmtDate(d) + ' ' + fmtTime(d) : fmtTime(d)];
  if (driver) sub.push(esc(driverName(o)));
  if (o.courier) sub.push(`${ic('truck')}${esc(o.courier)}`);
  return `<button class="item" data-oid="${esc(o.id)}"><span class="avatar">${ic('receipt')}</span>
    <span class="main"><span class="t">${esc(o.customerName || o.customerPhone)}</span>
    <span class="s"><span class="ltr">${esc(sub[0])}</span>${sub.slice(1).map(x => ' · ' + x).join('')}${o.backdated ? ' · <span class="tag">فاتورة سابقة</span>' : ''}${o._pending ? ' · <span class="tag warn">قيد الإرسال</span>' : ''}</span></span>
    <span class="amt">${esc(money(o.amount))}</span></button>`;
}

function bindOrderList(root, rows) {
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-oid]'); if (!b) return;
    const o = rows().find(r => r.id === b.dataset.oid); if (o) orderDetail(o);
  });
}

function contactButtons(phone, name) {
  const text = `مرحباً ${name || ''}، معك ${SHOP}. نودّ الاطمئنان عليك، ونحن جاهزون لخدمتك وتوصيل طلبك في أي وقت.`;
  return `<a class="btn sm line" href="tel:${esc(normPhone(phone))}">${ic('phone')} اتصال</a>
    <a class="btn sm wa" href="${esc(waLink(phone, text))}" target="_blank" rel="noopener">${ic('wa')} واتساب</a>`;
}

function orderDetail(o) {
  const d = tsOf(o), mine = o.driverUid === S.user.uid;
  const canPhoto = o.hasPhoto && (mine || can('orders'));
  const s = sheet(`${sheetHead('تفاصيل الفاتورة')}
    ${canPhoto ? '<div id="phBox" class="photo" style="cursor:default"><div class="spin"></div></div>' : (o.hasPhoto ? '' : '<p class="mute">لا توجد صورة لهذه الفاتورة</p>')}
    <dl class="kv">
      <dt>الزبون</dt><dd>${esc(o.customerName)}</dd>
      <dt>الهاتف</dt><dd class="ltr" style="text-align:start">${esc(o.customerPhone)}</dd>
      ${o.address ? `<dt>العنوان</dt><dd>${esc(o.address)}</dd>` : ''}
      <dt>القيمة</dt><dd>${esc(money(o.amount))}</dd>
      <dt>المجهّز</dt><dd>${esc(driverName(o))}</dd>
      <dt>السوّاق</dt><dd>${esc(o.courier || '—')}</dd>
      <dt>${o.backdated ? 'تاريخ الفاتورة' : 'الوقت'}</dt><dd><span class="ltr">${esc(fmtDate(d))}${o.backdated ? '' : ' ' + esc(fmtTime(d))}</span>${o.backdated ? ' <span class="tag">فاتورة سابقة</span>' : ''}</dd>
      ${o.backdated && toDate(o.createdAt || o.localAt) ? `<dt>أُدخلت في</dt><dd><span class="ltr">${esc(fmtDate(toDate(o.createdAt || o.localAt)))} ${esc(fmtTime(toDate(o.createdAt || o.localAt)))}</span></dd>` : ''}
      ${o.note ? `<dt>ملاحظة</dt><dd>${esc(o.note)}</dd>` : ''}
      ${o.editedAt ? `<dt>تعديل</dt><dd class="mute">عُدّلت من قبل الإدارة</dd>` : ''}
    </dl>
    <div class="actions">${contactButtons(o.customerPhone, o.customerName)}</div>
    ${can('editOrders') ? `<div class="actions"><button class="btn sm ghost" data-a="edit">${ic('edit')} تعديل</button><button class="btn sm line" data-a="del" style="color:var(--red)">${ic('trash')} حذف</button></div>` : ''}`);
  if (canPhoto) {
    getDoc(doc(db, 'photos', o.id)).then(p => {
      const box = s.el.querySelector('#phBox'); if (!box) return;
      if (p.exists() && /^data:image\//.test(p.data().img || '')) {
        const im = document.createElement('img'); im.className = 'inv'; im.alt = 'صورة الفاتورة'; im.src = p.data().img;
        box.replaceWith(im);
      } else box.outerHTML = '<p class="mute">الصورة غير متوفرة (ربما حُذفت)</p>';
    }).catch(e => { const box = s.el.querySelector('#phBox'); if (box) box.outerHTML = `<p class="mute">${esc(errMsg(e))}</p>`; });
  }
  s.el.addEventListener('click', async e => {
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (a === 'edit') { s.close(); editOrder(o); }
    if (a === 'del') {
      if (!(await ask('هل أنت متأكد من حذف هذه الفاتورة؟', 'حذف', `${o.customerName} · ${money(o.amount)}`))) return;
      try {
        const b = writeBatch(db); b.delete(doc(db, 'orders', o.id)); b.delete(doc(db, 'photos', o.id)); await b.commit();
        if (o.driverUid && (o.month || o.day)) honorBump(o.month || String(o.day).slice(0, 7), o.driverUid, '', -1, -(Number(o.amount) || 0));
        updateDoc(doc(db, 'customerStats', o.customerPhone), { count: increment(-1), updatedAt: serverTimestamp() }).catch(() => {});
        updateDoc(doc(db, 'customerTotals', o.customerPhone), { total: increment(-(Number(o.amount) || 0)), updatedAt: serverTimestamp() }).catch(() => {});
        s.close(); toast('تم حذف الفاتورة', 'good'); S.agg = null; S.refresh && S.refresh();
      } catch (x) { toast(errMsg(x), 'bad'); }
    }
  });
}

function courierInput(name, value = '') {
  return `<input class="in" name="${name}" id="${name}" list="${name}List" autocomplete="off" value="${esc(value)}" placeholder="اختر أو اكتب اسم السوّاق">
    <datalist id="${name}List">${courierList().map(c => `<option value="${esc(c)}"></option>`).join('')}</datalist>`;
}

function editOrder(o) {
  const s = sheet(`${sheetHead('تعديل الفاتورة')}<form id="fE">
    <label class="f"><span>اسم الزبون</span><input class="in" name="n" value="${esc(o.customerName)}"></label>
    <label class="f"><span>العنوان</span><input class="in" name="a" value="${esc(o.address)}"></label>
    <label class="f"><span>القيمة</span><input class="in ltr" name="m" inputmode="decimal" value="${esc(o.amount)}"></label>
    <label class="f"><span>السوّاق</span>${courierInput('eC', o.courier || '')}</label>
    <label class="f"><span>ملاحظة</span><input class="in" name="t" value="${esc(o.note)}"></label>
    <div class="err" id="eErr"></div><button class="btn full">حفظ التعديل</button></form>`);
  const f = s.el.querySelector('#fE');
  f.onsubmit = async e => {
    e.preventDefault();
    const amount = parseAmount(f.m.value);
    if (!(amount >= 0)) return f.querySelector('#eErr').textContent = 'يرجى إدخال قيمة صحيحة';
    try {
      await updateDoc(doc(db, 'orders', o.id), { customerName: f.n.value.trim(), address: f.a.value.trim(), amount, courier: f.eC.value.trim(), note: f.t.value.trim(), editedAt: serverTimestamp(), editedBy: S.user.uid });
      const diff = amount - (Number(o.amount) || 0);
      if (diff) updateDoc(doc(db, 'customerTotals', o.customerPhone), { total: increment(diff), updatedAt: serverTimestamp() }).catch(() => {});
      if (diff && o.driverUid && (o.month || o.day)) honorBump(o.month || String(o.day).slice(0, 7), o.driverUid, '', 0, diff);
      s.close(); toast('تم حفظ التعديل', 'good'); S.agg = null; S.refresh && S.refresh();
    } catch (x) { f.querySelector('#eErr').textContent = errMsg(x); }
  };
}

/* ---------------- view: new invoice ---------------- */
VIEWS.new = v => {
  const st = S.settings;
  v.innerHTML = `${S.profile.role === 'driver' ? seasonBanner() : ''}
  <div class="kpi compact"><div class="kpi-row"><span class="lbl">مبيعاتك اليوم</span><span class="tag" id="tCnt">${S.myToday.length} فاتورة</span></div>
    <div class="kbig" id="tSum">${esc(money(sum(S.myToday)))}</div></div>
  ${S.prefill ? `<div class="banner">${ic('basket')}<span style="flex:1">فاتورة لطلب فريش <b class="ltr">#${esc(S.prefill.code)}</b> · ${esc(S.prefill.name)}</span><button class="btn sm line" id="pfX">إلغاء</button></div>` : ''}
  <form id="fNew" class="card form" autocomplete="off" novalidate>
    <button type="button" class="photo" id="pPick">${S.draftPhoto ? `<img src="${S.draftPhoto}" alt="صورة الفاتورة"><span class="chg">تغيير الصورة</span>` : `${ic('camera')}<span>التقط صورة الفاتورة${st.requirePhoto ? '' : ' (اختياري)'}</span>`}</button>
    <input type="file" id="pFile" accept="image/*" capture="environment" class="hide">
    <label class="f"><span>رقم هاتف الزبون</span><input class="in ltr" id="nPhone" type="tel" inputmode="tel" autocomplete="off" placeholder="07xx xxx xxxx"></label>
    <div class="cust-state" id="cState" aria-live="polite"></div>
    <label class="f"><span>اسم الزبون</span><input class="in" id="nName" autocomplete="off"></label>
    <label class="f"><span>العنوان أو المنطقة</span><input class="in" id="nAddr" autocomplete="off"></label>
    <label class="f"><span>قيمة الفاتورة${st.currency ? ` (${esc(st.currency)})` : ''}</span><input class="in ltr" id="nAmt" inputmode="decimal" placeholder="0"></label>
    <label class="f"><span>السوّاق الذي استلم الطلب${st.requireCourier ? '' : ' (اختياري)'}</span>${courierInput('nCourier')}</label>
    <label class="f"><span>تاريخ الفاتورة</span><input class="in ltr" id="nDate" type="date" value="${dayKey()}" min="${dayKey(addDays(new Date(), -60))}" max="${dayKey()}"></label>
    <div id="nDateHint" class="date-hint"></div>
    <label class="f"><span>ملاحظة على الفاتورة (اختياري)</span><input class="in" id="nNote" autocomplete="off"></label>
    <label class="f"><span>ملاحظة دائمة للزبون (اختياري)</span><textarea class="in" id="nCNote" rows="2" placeholder="مثلاً: الطابق الثالث، الباب الأيسر"></textarea></label>
    <div class="err" id="nErr" role="alert"></div>
    <button class="btn full" id="nSave">${ic('check')} حفظ الفاتورة</button>
  </form>`;
  const f = v.querySelector('#fNew'), q = id => f.querySelector('#' + id);
  const pick = q('pPick'), file = q('pFile'), phone = q('nPhone'), name = q('nName'), addr = q('nAddr'), cs = q('cState'), cnote = q('nCNote');
  S.cust = null;
  const pf = S.prefill;
  if (pf) {
    phone.value = pf.phone || ''; name.value = pf.name || ''; addr.value = pf.address || '';
    q('nAmt').value = pf.total ? String(pf.total) : ''; q('nNote').value = `طلب فريش #${pf.code}${pf.note ? ' · ' + pf.note : ''}`;
    v.querySelector('#pfX').onclick = () => { S.prefill = null; VIEWS.new(v); };
    const p0 = keyPhone(phone.value); if (p0.length >= 7) setTimeout(() => lookup(p0), 50);
  }
  const dIn = q('nDate'), dHint = q('nDateHint');
  dIn.onchange = () => { const k = dIn.value; dHint.innerHTML = k && k < dayKey() ? `<span class="tag warn">فاتورة سابقة</span> ستُسجَّل بتاريخ <b class="ltr">${esc(fmtDate(keyToDate(k)))}</b> وتُحسب في تقارير ذلك اليوم` : ''; };
  pick.onclick = () => file.click();
  file.onchange = async () => {
    const fl = file.files && file.files[0]; if (!fl) return;
    pick.innerHTML = '<div class="spin"></div>';
    try { S.draftPhoto = await compressImage(fl); pick.innerHTML = `<img src="${S.draftPhoto}" alt="صورة الفاتورة"><span class="chg">تغيير الصورة</span>`; }
    catch (e) { S.draftPhoto = null; pick.innerHTML = `${ic('camera')}<span>تعذّرت معالجة الصورة، يرجى المحاولة مجدداً</span>`; }
    file.value = '';
  };
  let t;
  phone.oninput = () => {
    clearTimeout(t); S.cust = null; cs.textContent = '';
    const p = keyPhone(phone.value);
    if (p.length >= 7) t = setTimeout(() => lookup(p), 450);
  };
  [name, addr, cnote].forEach(i => i.oninput = () => delete i.dataset.auto);
  async function lookup(p) {
    cs.innerHTML = '<span class="mute">جارٍ البحث عن الزبون...</span>';
    try {
      const [s, st2] = await Promise.all([getDoc(doc(db, 'customers', p)), getDoc(doc(db, 'customerStats', p)).catch(() => null)]);
      if (keyPhone(phone.value) !== p) return;
      if (s.exists()) {
        const c = s.data(), sd = st2 && st2.exists() ? st2.data() : {};
        S.cust = { phone: p, exists: true, data: c };
        cs.innerHTML = `<div class="found"><span class="tag ok">زبون مسجّل: ${esc(c.name || '')}</span>${levelTag(sd.level, sd.count || 0)}${sd.lastAt ? `<span class="tag">آخر طلب ${esc(relDay(toDate(sd.lastAt)))}</span>` : ''}</div>
          ${c.note ? `<div class="note-box">${ic('note')}<span>${esc(c.note)}</span></div>` : ''}`;
        if (!name.value || name.dataset.auto) { name.value = c.name || ''; name.dataset.auto = '1'; }
        if (!addr.value || addr.dataset.auto) { addr.value = c.address || ''; addr.dataset.auto = '1'; }
        if (!cnote.value || cnote.dataset.auto) { cnote.value = c.note || ''; cnote.dataset.auto = '1'; }
      } else { S.cust = { phone: p, exists: false }; cs.innerHTML = '<span class="tag red">زبون جديد</span>'; }
    } catch (e) { S.cust = { phone: p, exists: null }; cs.textContent = ''; }
  }
  f.onsubmit = async e => {
    e.preventDefault();
    const err = q('nErr'), btn = q('nSave'); err.textContent = '';
    const data = { phone: keyPhone(phone.value), name: name.value.trim(), address: addr.value.trim(), amount: parseAmount(q('nAmt').value), note: q('nNote').value.trim(), courier: q('nCourier').value.trim(), custNote: cnote.value.trim(), img: S.draftPhoto, freshId: S.prefill ? S.prefill.id : null, invDay: dIn.value || dayKey() };
    const minD = dayKey(addDays(new Date(), -60));
    if (data.invDay > dayKey()) return err.textContent = 'لا يمكن اختيار تاريخ في المستقبل';
    if (data.invDay < minD) return err.textContent = 'يمكن تسجيل فاتورة سابقة حتى شهرين فقط';
    if (data.phone.length < 5 || data.phone.length > 20) return err.textContent = 'يرجى إدخال رقم هاتف صحيح';
    if (!data.name) return err.textContent = 'يرجى إدخال اسم الزبون';
    if (!(data.amount > 0)) return err.textContent = 'يرجى إدخال قيمة الفاتورة';
    if (S.settings.requireCourier && !data.courier) return err.textContent = 'يرجى اختيار السوّاق الذي استلم الطلب';
    if (S.settings.requirePhoto && !data.img) return err.textContent = 'يرجى التقاط صورة الفاتورة';
    btn.disabled = true; btn.textContent = 'جارٍ الحفظ...';
    if (data.freshId) {
      try { const fo = await getDoc(doc(db, 'freshOrders', data.freshId)); if (fo.exists() && fo.data().status === 'canceled') { S.prefill = null; btn.disabled = false; btn.innerHTML = `${ic('check')} حفظ الفاتورة`; return err.textContent = 'تم إلغاء طلب الفريش هذا (من الزبون أو الإدارة). احفظ الفاتورة بدون ربطها بالطلب إذا كانت صحيحة.'; } } catch (e) {}
    }
    try {
      const r = await saveOrder(data);
      toast(r === 'pending' ? 'حُفظت على الجهاز، وستُرسل تلقائياً عند عودة الإنترنت' : 'تم حفظ الفاتورة', 'good');
      const wasFresh = !!S.prefill;
      S.draftPhoto = null; S.cust = null; S.prefill = null;
      if (wasFresh) go('fresh'); else if (S.tab === 'new') VIEWS.new(v);
    } catch (x) { err.textContent = errMsg(x); btn.disabled = false; btn.innerHTML = `${ic('check')} حفظ الفاتورة`; }
  };
};

function onMyToday() {
  if (S.tab === 'new') {
    const a = document.getElementById('tSum'), b = document.getElementById('tCnt');
    if (a) a.textContent = money(sum(S.myToday));
    if (b) b.textContent = `${S.myToday.length} فاتورة`;
  }
  if (S.tab === 'mine' && S.mineMode === 'today') renderTab(true);
}

/* ---------------- view: my invoices ---------------- */
VIEWS.mine = async (v, soft) => {
  if (!soft) v.innerHTML = `<div class="page-h"><h2>فواتيري</h2></div>
    <div class="seg" id="mSeg"><button data-k="today">اليوم</button><button data-k="month">هذا الشهر</button></div><div id="mBody"></div>`;
  const seg = v.querySelector('#mSeg'), body = v.querySelector('#mBody');
  seg.querySelectorAll('button').forEach(b => { b.classList.toggle('on', b.dataset.k === S.mineMode); b.onclick = () => { S.mineMode = b.dataset.k; VIEWS.mine(v); }; });
  let rows;
  if (S.mineMode === 'today') rows = S.myToday;
  else {
    if (!soft) body.innerHTML = '<div class="spin"></div>';
    try { rows = rowsOf(await getDocs(query(collection(db, 'orders'), where('driverUid', '==', S.user.uid), where('month', '==', monthKey())))); }
    catch (e) { body.innerHTML = `<div class="empty">${esc(errMsg(e))}</div>`; return; }
    if (S.tab !== 'mine' || S.mineMode !== 'month') return;
  }
  rows = rows.slice().sort((a, b) => tsOf(b) - tsOf(a));
  S.refresh = () => VIEWS.mine(v, true);
  body.innerHTML = `<div class="tiles"><div class="tile"><small>عدد الفواتير</small><b>${rows.length}</b></div><div class="tile"><small>المجموع</small><b>${esc(money(sum(rows)))}</b></div></div>
    <div class="list" id="mList">${rows.map(o => orderItem(o, { date: S.mineMode === 'month' })).join('') || '<div class="empty">لا توجد فواتير بعد</div>'}</div>`;
  bindOrderList(body.querySelector('#mList'), () => rows);
};

/* ---------------- totals & home ---------------- */
async function periodTotals() {
  if (S.agg && Date.now() - S.agg.at < 90000) return S.agg;
  try {
    const now = new Date(), today = sod(now), end = addDays(today, 1);
    const ws = weekStart(now), ms = new Date(now.getFullYear(), now.getMonth(), 1);
    const days = [...Array(7)].map((_, i) => addDays(today, i - 6));
    const res = await Promise.all([aggregate(ws, end), aggregate(ms, end), ...days.map(d => aggregate(d, addDays(d, 1)))]);
    S.agg = { w: res[0], m: res[1], days: res.slice(2).map((r, i) => ({ d: days[i], t: r.t || 0, n: r.n || 0 })), at: Date.now() };
    return S.agg;
  } catch (e) { console.warn('agg', e); return null; }
}

function preparerRows(rows) {
  const by = {};
  Object.values(S.users).filter(u => u.role === 'driver' && u.active && !u.deleted).forEach(u => by[u.id] = { name: u.name, n: 0, t: 0 });
  rows.forEach(o => { const k = o.driverUid; by[k] = by[k] || { name: driverName(o), n: 0, t: 0 }; by[k].n++; by[k].t += Number(o.amount) || 0; });
  const list = Object.values(by).sort((a, b) => b.t - a.t);
  const max = Math.max(1, ...list.map(x => x.t));
  if (!list.length) return '<div class="empty">لا يوجد مجهّزون بعد</div>';
  return list.map(x => `<div class="prow"><span class="avatar round">${esc((x.name || '?').trim().charAt(0))}</span>
    <div class="pmain"><div class="pline"><b>${esc(x.name)}</b><span class="mute">${x.n} فاتورة</span><b class="pamt">${esc(money(x.t))}</b></div>
    <div class="pbar"><i style="width:${(x.t / max * 100).toFixed(1)}%"></i></div></div></div>`).join('');
}

VIEWS.home = v => {
  const rows = (S.allToday || []).slice().sort((a, b) => tsOf(b) - tsOf(a));
  const total = sum(rows), first = (S.profile.name || '').trim().split(/\s+/)[0];
  S.refresh = null;
  v.innerHTML = `${seasonBanner()}
  <p class="greet">${esc(greet())}، ${esc(first)} · ${esc(fmtDayLong(dayKey()))}</p>
  <div class="kpi"><div class="kpi-row"><span class="lbl">مبيعات اليوم</span><span class="tag hide" id="dChg"></span></div>
    <div class="kbig">${S.allToday ? esc(money(total)) : '...'}</div>
    <div class="spark" id="spark" role="img" aria-label="مبيعات آخر 7 أيام">${'<i style="height:8%"></i>'.repeat(7)}</div>
    <div class="spark-x"><span id="sp0"></span><span>اليوم</span></div></div>
  <div class="tiles t3"><div class="tile"><small>فواتير اليوم</small><b>${rows.length}</b></div><div class="tile"><small>هذا الأسبوع</small><b id="wT">...</b></div><div class="tile"><small>هذا الشهر</small><b id="mT">...</b></div></div>
  <button class="alert-row" id="goLate"><span class="aico">${ic('clock')}</span><span class="main"><b>الزبائن المتأخرون</b><span id="lateCnt">جارٍ الحساب...</span></span>${ic('chevron')}</button>
  ${secH('أداء المجهّزين اليوم', can('reports') ? '<button class="link" id="toRep">التقرير</button>' : '')}
  <div class="card plist">${preparerRows(rows)}</div>
  ${secH('آخر الفواتير', can('orders') ? '<button class="link" id="allO">الكل</button>' : '')}
  <div class="list" id="hList">${rows.slice(0, 8).map(o => orderItem(o, { driver: true })).join('') || '<div class="empty">لا توجد فواتير اليوم بعد</div>'}</div>`;
  bindOrderList(v.querySelector('#hList'), () => rows);
  v.querySelector('#allO')?.addEventListener('click', () => go('orders'));
  v.querySelector('#toRep')?.addEventListener('click', () => { S.repMode = 'day'; S.repDay = dayKey(); go('reports'); });
  periodTotals().then(t => {
    if (!t || S.tab !== 'home') return;
    const set = (id, val) => { const el = v.querySelector('#' + id); if (el) el.textContent = val; };
    set('wT', compact(t.w.t || 0)); set('mT', compact(t.m.t || 0));
    const days = t.days.map((d, i) => i === 6 && S.allToday ? { ...d, t: total } : d);
    const mx = Math.max(1, ...days.map(d => d.t));
    const sp = v.querySelector('#spark');
    if (sp) sp.innerHTML = days.map((d, i) => `<i class="${i === 6 ? 'on' : ''}" style="height:${Math.max(6, d.t / mx * 100).toFixed(1)}%" title="${esc(fmtShort(d.d))}: ${esc(money(d.t))}"></i>`).join('');
    set('sp0', WSHORT[days[0].d.getDay()]);
    const y = days[5].t, chg = v.querySelector('#dChg');
    if (chg && y) { const p = Math.round((total - y) / y * 100); chg.textContent = `${p > 0 ? '+' : ''}${p}% عن أمس`; chg.className = 'tag ' + (p >= 0 ? 'ok' : 'red'); }
    v.querySelector('#hAgg')?.remove();
    ['wT', 'mT'].forEach(id => v.querySelector('#' + id)?.closest('.tile')?.addEventListener('click', () => { S.repMode = id === 'wT' ? 'week' : 'month'; go('reports'); }));
  });
  v.querySelector('#goLate').onclick = () => { S.custMode = 'late'; go('customers'); };
  loadCustomers().then(list => { const n = list.filter(c => c.overdue).length; const el = v.querySelector('#lateCnt'); if (el) el.textContent = n ? `${n} زبون تأخروا عن موعد طلبهم المعتاد` : 'لا يوجد زبائن متأخرون'; })
    .catch(() => { const el = v.querySelector('#lateCnt'); if (el) el.textContent = 'اضغط للعرض'; });
};

/* ---------------- customers: sync & levels ---------------- */
async function syncColl(name) {
  const key = 'almaya-sync-' + name;
  let meta = {}; try { meta = JSON.parse(localStorage.getItem(key) || '{}'); } catch (e) {}
  const stamp = docs => docs.reduce((m, d) => { const t = toDate(d.data().updatedAt); return t && t.getTime() > m ? t.getTime() : m; }, meta.at || 0);
  const save = () => { try { localStorage.setItem(key, JSON.stringify(meta)); } catch (e) {} };
  const fullSync = async () => { const s = await getDocs(collection(db, name)); meta = { at: stamp(s.docs), full: Date.now(), n: s.size }; save(); return s.docs; };
  if (!meta.full || Date.now() - meta.full > DAY) return fullSync();
  try {
    const delta = await getDocs(query(collection(db, name), where('updatedAt', '>', Timestamp.fromMillis(meta.at || 0))));
    const cached = await getDocsFromCache(collection(db, name));
    if (cached.size < (meta.n || 0)) return fullSync();
    meta.at = stamp(delta.docs.concat(cached.docs)); meta.n = cached.size; save();
    return cached.docs;
  } catch (e) { return fullSync(); }
}

function loadCustomers(force) {
  if (!force && S.customers && Date.now() - S.customersAt < 180000) return Promise.resolve(S.customers);
  if (S.custPromise) return S.custPromise;
  S.custPromise = loadCustomersNow().finally(() => { S.custPromise = null; });
  return S.custPromise;
}

async function loadCustomersNow() {
  const full = can('customers');
  const [cs, st, tt] = await Promise.all([syncColl('customers'), syncColl('customerStats'), full ? syncColl('customerTotals').catch(() => []) : []]);
  const map = {}, legacy = [];
  cs.forEach(d => map[d.id] = { phone: d.id, ...d.data(), count: 0 });
  st.forEach(d => {
    const x = d.data(), c = map[d.id] = map[d.id] || { phone: d.id, name: x.name };
    c.count = x.count || 0; c.lastAt = x.lastAt; c.level = x.level;
    if (typeof x.total === 'number') { legacy.push([d.id, x.total]); c._legacy = x.total; }
  });
  tt.forEach(d => { if (map[d.id]) map[d.id].total = Number(d.data().total) || 0; });
  const f = Number(S.settings.overdueFactor) || 1.5, single = Number(S.settings.singleDays) || 30, now = Date.now();
  const list = Object.values(map).map(c => {
    const last = toDate(c.lastAt), first = toDate(c.firstAt) || (c.count === 1 ? last : null);
    const since = last ? daysAgo(last) : 0;
    let usual = null, due = single;
    if (c.count >= 2 && first && last && last > first) { usual = Math.max(1, (last - first) / DAY / (c.count - 1)); due = Math.max(usual * f, usual + 2); }
    const contacted = toDate(c.contactedAt);
    const recentContact = contacted && last && contacted > last && (now - contacted) < 7 * DAY;
    const late = Math.round(since - due);
    const total = full ? (c.total || 0) + (c._legacy || 0) : null;
    return { ...c, total, last, first, since, usual, late, overdue: c.count > 0 && late > 0 && !recentContact, contacted, added: toDate(c.addedAt) || first };
  });
  if (full) assignLevels(list);
  if (isOwner() && legacy.length) migrateTotals(legacy);
  S.customers = list; S.customersAt = Date.now();
  return list;
}

function assignLevels(list) {
  const ordered = list.filter(c => c.count > 0);
  ordered.forEach(c => { const start = c.first || c.last || new Date(); c.score = (c.total || 0) / Math.max(1, (Date.now() - start) / (30 * DAY)); });
  ordered.sort((a, b) => b.score - a.score);
  const changed = [];
  ordered.forEach((c, i) => { const lv = Math.min(5, 1 + Math.floor(i * 5 / ordered.length)); if (lv !== c.level) { c.level = lv; changed.push(c); } });
  for (let i = 0; i < changed.length; i += 400) {
    const b = writeBatch(db);
    changed.slice(i, i + 400).forEach(c => b.update(doc(db, 'customerStats', c.phone), { level: c.level, updatedAt: serverTimestamp() }));
    b.commit().catch(e => console.warn('levels', e));
  }
}

function migrateTotals(legacy) {
  for (let i = 0; i < legacy.length; i += 200) {
    const b = writeBatch(db);
    legacy.slice(i, i + 200).forEach(([p, t]) => {
      b.set(doc(db, 'customerTotals', p), { total: increment(t), updatedAt: serverTimestamp() }, { merge: true });
      b.update(doc(db, 'customerStats', p), { total: deleteField(), updatedAt: serverTimestamp() });
    });
    b.commit().catch(e => console.warn('migrate', e));
  }
}

/* ---------------- view: customers ---------------- */
const LV_FILTERS = [[0, 'الكل'], [1, 'ممتاز'], [2, 'جيد'], [3, 'متوسط'], [4, 'ضعيف'], [5, 'ضعيف جداً'], [-1, 'لم يطلب بعد']];
VIEWS.customers = async (v, soft) => {
  const full = can('customers');
  if (!soft) v.innerHTML = `<div class="page-h"><h2>الزبائن</h2><div class="row" style="flex:none;gap:6px">
      ${can('importExport') ? `<button class="btn sm line" id="cXl">${ic('upload')} Excel</button>` : ''}
      <button class="btn sm" id="cAddBtn">${ic('userPlus')} زبون</button></div></div>
    <div class="seg" id="cSeg"><button data-k="late">المتأخرون</button><button data-k="all">جميع الزبائن</button></div>
    <div id="cLv"></div>
    <div class="search">${ic('search')}<input class="in" id="cQ" placeholder="ابحث بالاسم أو الرقم أو المنطقة"></div>
    <div id="cSortBox"></div><div id="cBody"><div class="spin"></div></div>`;
  const body = v.querySelector('#cBody');
  v.querySelector('#cAddBtn').onclick = () => addCustomer(v);
  v.querySelector('#cXl')?.addEventListener('click', () => excelSheet(v));
  let list;
  try { list = await loadCustomers(soft === 'force'); }
  catch (e) { body.innerHTML = `<div class="empty">${esc(errMsg(e))}</div>`; return; }
  if (S.tab !== 'customers') return;
  S.refresh = () => { S.customersAt = 0; VIEWS.customers(v, 'force'); };
  const lateN = list.filter(c => c.overdue).length;
  const seg = v.querySelector('#cSeg');
  seg.innerHTML = `<button data-k="late">المتأخرون (${lateN})</button><button data-k="all">جميع الزبائن (${list.length})</button>`;
  seg.querySelectorAll('button').forEach(b => { b.classList.toggle('on', b.dataset.k === S.custMode); b.onclick = () => { S.custMode = b.dataset.k; VIEWS.customers(v, true); }; });
  const lvBox = v.querySelector('#cLv');
  lvBox.innerHTML = `<div class="chips lvchips">${LV_FILTERS.map(([k, l]) => `<button class="lvf ${k > 0 ? LEVELS[k][1] : k < 0 ? 'lv0' : ''} ${S.custLevel === k ? 'on' : ''}" data-lv="${k}">${esc(l)}</button>`).join('')}</div>`;
  lvBox.onclick = e => { const b = e.target.closest('[data-lv]'); if (!b) return; S.custLevel = Number(b.dataset.lv); VIEWS.customers(v, true); };
  const sb = v.querySelector('#cSortBox');
  sb.innerHTML = S.custMode === 'all' ? `<select class="in sort" id="cSort"><option value="last">ترتيب: آخر طلب</option><option value="level">ترتيب: الأفضل تقييماً</option><option value="count">ترتيب: الأكثر طلبات</option>${full ? '<option value="total">ترتيب: الأعلى قيمة</option>' : ''}<option value="added">ترتيب: الأحدث إضافة</option></select>` : '';
  const sortSel = sb.querySelector('#cSort');
  if (sortSel) { sortSel.value = S.custSort || 'last'; if (!sortSel.value) sortSel.value = 'last'; sortSel.onchange = () => { S.custSort = sortSel.value; draw(); }; }
  const qi = v.querySelector('#cQ'); qi.oninput = () => draw();
  function card(c) {
    const habit = c.count === 0 ? '' : c.usual ? `يطلب كل ${dayWord(Math.round(c.usual))} تقريباً` : 'طلب مرة واحدة';
    return `<div class="ccard">
      <div class="ch"><b>${esc(c.name || 'بدون اسم')}</b>${full || c.level || c.count === 0 ? levelTag(c.level, c.count) : ''}</div>
      <div class="cs"><span dir="ltr">${esc(c.phone)}</span>${c.address ? ` · ${esc(c.address)}` : ''}</div>
      <div class="ctags">${c.overdue ? `<span class="tag warn">متأخر ${esc(dayWord(c.late))}</span>` : (c.contacted && c.last && c.contacted > c.last ? '<span class="tag ok">تم التواصل</span>' : '')}
        ${habit ? `<span class="tag">${esc(habit)}</span>` : ''}${c.last ? `<span class="tag">آخر طلب ${esc(relDay(c.last))}</span>` : ''}
        ${full && c.count ? `<span class="tag">${c.count} طلب · ${esc(money(c.total))}</span>` : (c.count ? `<span class="tag">${c.count} طلب</span>` : '')}</div>
      ${c.note ? `<div class="note-box">${ic('note')}<span>${esc(c.note)}</span></div>` : ''}
      <div class="cact">${contactButtons(c.phone, c.name)}${c.overdue ? `<button class="btn sm ghost" data-contact="${esc(c.phone)}">${ic('check')} تم التواصل</button>` : ''}<button class="btn sm line" data-cd="${esc(c.phone)}">التفاصيل</button></div></div>`;
  }
  function draw() {
    const qt = qi.value.trim(), qp = normPhone(qt);
    let L = S.custMode === 'late' ? list.filter(c => c.overdue).sort((a, b) => b.late - a.late) : list.slice();
    if (S.custMode === 'all') {
      const k = S.custSort || 'last', tv = x => (x && x.getTime ? x.getTime() : 0);
      L.sort((a, b) => k === 'count' ? b.count - a.count : k === 'total' ? (b.total || 0) - (a.total || 0) : k === 'added' ? tv(b.added) - tv(a.added) : k === 'level' ? (a.count ? a.level || 6 : 7) - (b.count ? b.level || 6 : 7) : tv(b.last) - tv(a.last));
    }
    if (S.custLevel > 0) L = L.filter(c => c.count > 0 && c.level === S.custLevel);
    if (S.custLevel < 0) L = L.filter(c => c.count === 0);
    if (qt) L = L.filter(c => (c.name || '').includes(qt) || (c.address || '').includes(qt) || (qp && c.phone.includes(qp)));
    body.innerHTML = L.length ? L.slice(0, 150).map(card).join('') + (L.length > 150 ? `<p class="mute" style="text-align:center">يوجد ${L.length - 150} زبون إضافي، استخدم البحث</p>` : '')
      : `<div class="empty">${S.custMode === 'late' ? 'لا يوجد زبائن متأخرون حالياً' : 'لا يوجد زبائن'}</div>`;
  }
  draw();
  if (!body.dataset.bound) {
    body.dataset.bound = 1;
    body.addEventListener('click', async e => {
      const ct = e.target.closest('[data-contact]'), cd = e.target.closest('[data-cd]');
      if (ct) {
        try { await updateDoc(doc(db, 'customers', ct.dataset.contact), { contactedAt: serverTimestamp(), contactedBy: S.user.uid, updatedAt: serverTimestamp() }); }
        catch (x) { return toast(errMsg(x), 'bad'); }
        const c = (S.customers || []).find(x => x.phone === ct.dataset.contact); if (c) { c.overdue = false; c.contacted = new Date(); }
        toast('تم التسجيل، وسيظهر مجدداً إذا استمر تأخره', 'good'); VIEWS.customers(v, true);
      }
      if (cd) { const c = (S.customers || []).find(x => x.phone === cd.dataset.cd); if (c) customerDetail(c, v); }
    });
  }
};

function customerForm(c = {}) {
  return `<label class="f"><span>الاسم الثلاثي</span><input class="in" name="n" value="${esc(c.name)}" autocomplete="off"></label>
    ${c.phone ? '' : '<label class="f"><span>رقم الهاتف</span><input class="in ltr" name="p" type="tel" inputmode="tel" placeholder="07xx xxx xxxx" autocomplete="off"></label>'}
    <label class="f"><span>العنوان أو المنطقة</span><input class="in" name="a" value="${esc(c.address)}" autocomplete="off"></label>
    <label class="f"><span>ملاحظة دائمة (اختياري)</span><textarea class="in" name="t" rows="2" placeholder="مثلاً: الطابق الثالث، يفضّل الاتصال قبل التوصيل">${esc(c.note)}</textarea></label>`;
}

function addCustomer(v) {
  const s = sheet(`${sheetHead('إضافة زبون')}<form id="fAC" novalidate>${customerForm()}<div class="err" id="acErr" role="alert"></div><button class="btn full" id="acBtn">${ic('check')} حفظ الزبون</button></form>`);
  const f = s.el.querySelector('#fAC');
  f.onsubmit = async e => {
    e.preventDefault();
    const err = f.querySelector('#acErr'), b = f.querySelector('#acBtn'); err.textContent = '';
    const name = f.n.value.trim(), phone = keyPhone(f.p.value);
    if (!name) return err.textContent = 'يرجى إدخال اسم الزبون';
    if (phone.length < 7 || phone.length > 20) return err.textContent = 'يرجى إدخال رقم هاتف صحيح';
    b.disabled = true;
    try {
      const ex = await getDoc(doc(db, 'customers', phone));
      if (ex.exists()) { b.disabled = false; return err.textContent = `هذا الرقم مسجّل مسبقاً باسم «${ex.data().name || ''}»`; }
      await setDoc(doc(db, 'customers', phone), { phone, name, address: f.a.value.trim(), note: f.t.value.trim(), source: 'manual', addedAt: serverTimestamp(), addedBy: S.user.uid, updatedAt: serverTimestamp() });
      s.close(); toast('تمت إضافة الزبون', 'good'); S.customersAt = 0; VIEWS.customers(v, 'force');
    } catch (x) { err.textContent = errMsg(x); b.disabled = false; }
  };
}

function customerDetail(c, v) {
  const showOrders = can('orders') || can('reports'), full = can('customers');
  const s = sheet(`${sheetHead(c.name || c.phone)}
    <div style="margin:-4px 0 8px">${levelTag(c.level, c.count)}</div>
    <dl class="kv"><dt>الهاتف</dt><dd class="ltr" style="text-align:start">${esc(c.phone)}</dd>
      <dt>العنوان</dt><dd>${esc(c.address || '—')}</dd>
      ${c.note ? `<dt>ملاحظة</dt><dd>${esc(c.note)}</dd>` : ''}
      <dt>أول طلب</dt><dd>${esc(c.first ? fmtDate(c.first) : '—')}</dd>
      <dt>آخر طلب</dt><dd>${esc(c.last ? `${fmtDate(c.last)} (${relDay(c.last)})` : '—')}</dd>
      <dt>عدد الطلبات</dt><dd>${c.count}</dd>${full ? `<dt>المجموع</dt><dd>${esc(money(c.total))}</dd>` : ''}
      ${c.usual ? `<dt>معدل الطلب</dt><dd>كل ${esc(dayWord(Math.round(c.usual)))} تقريباً</dd>` : ''}</dl>
    <div class="actions">${contactButtons(c.phone, c.name)}<button class="btn sm ghost" data-a="edit">${ic('edit')} تعديل</button></div>
    ${showOrders ? '<h3 style="font-size:17px;margin:16px 0 8px">آخر الطلبات</h3><div class="list" id="cdList"><div class="spin"></div></div>' : ''}`);
  let rows = [];
  if (showOrders) {
    getDocs(query(collection(db, 'orders'), where('customerPhone', '==', c.phone), limit(60))).then(snap => {
      rows = rowsOf(snap).sort((a, b) => tsOf(b) - tsOf(a)).slice(0, 30);
      const l = s.el.querySelector('#cdList'); if (l) l.innerHTML = rows.map(o => orderItem(o, { driver: true, date: true })).join('') || '<div class="empty">لا توجد طلبات</div>';
    }).catch(e => { const l = s.el.querySelector('#cdList'); if (l) l.innerHTML = `<div class="empty">${esc(errMsg(e))}</div>`; });
    bindOrderList(s.el, () => rows);
  }
  s.el.querySelector('[data-a="edit"]').onclick = () => {
    s.close();
    const e2 = sheet(`${sheetHead('تعديل بيانات الزبون')}<form id="fC">${customerForm(c)}<div class="err" id="cErr"></div><button class="btn full">حفظ</button></form>`);
    const f = e2.el.querySelector('#fC');
    f.onsubmit = async ev => {
      ev.preventDefault();
      const data = { name: f.n.value.trim(), address: f.a.value.trim(), note: f.t.value.trim() };
      try {
        await updateDoc(doc(db, 'customers', c.phone), { ...data, updatedAt: serverTimestamp(), updatedBy: S.user.uid });
        Object.assign(c, data); e2.close(); toast('تم الحفظ', 'good'); VIEWS.customers(v, true);
      } catch (x) { f.querySelector('#cErr').textContent = errMsg(x); }
    };
  };
}

/* ---------------- Excel import / export ---------------- */
function downloadText(text, fname, type = 'text/csv;charset=utf-8') {
  const blob = new Blob(['﻿' + text], { type });
  const url = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = url; a.download = fname; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
const csvq = s => `"${String(s ?? '').replace(/"/g, '""')}"`;

function parseCSV(text) {
  const rows = []; let row = [], cell = '', q = false;
  text = text.replace(/^﻿/, '');
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; }
    else if (ch === '"') q = true;
    else if (ch === ',' || ch === ';' || ch === '\t') { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += ch;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

function loadXlsxReader() {
  if (window.readXlsxFile) return Promise.resolve(window.readXlsxFile);
  return new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'xlsx-reader.js'; s.onload = () => res(window.readXlsxFile); s.onerror = rej; document.head.appendChild(s); });
}

async function readSheet(file) {
  if (/\.csv$|text\/csv/i.test(file.name + ' ' + file.type)) return parseCSV(await file.text());
  const read = await loadXlsxReader();
  const r = await read(file);
  if (Array.isArray(r) && (Array.isArray(r[0]) || r.length === 0)) return r;
  if (Array.isArray(r) && r[0] && Array.isArray(r[0].data)) return r[0].data;
  if (r && Array.isArray(r.rows)) return r.rows;
  return [];
}

function importPhone(v) {
  let p = keyPhone(v == null ? '' : typeof v === 'number' ? String(Math.round(v)) : String(v));
  if (normPhone(S.settings.countryCode) === '964' && /^7\d{9}$/.test(p)) p = '0' + p;
  return p;
}

function mapRows(rows) {
  rows = rows.filter(r => r && r.some(x => String(x ?? '').trim()));
  if (!rows.length) return [];
  const h = rows[0].map(x => String(x ?? '').trim().toLowerCase());
  const find = re => h.findIndex(x => re.test(x));
  let iN = find(/اسم|name/), iP = find(/هاتف|تلفون|تليفون|موبايل|جوال|رقم|phone|mobile|tel/), iA = find(/عنوان|منطقة|address|area/), iT = find(/ملاحظ|note/);
  let start = 1;
  if (iN < 0 && iP < 0) { iN = 0; iP = 1; iA = 2; iT = 3; start = 0; }
  if (iN < 0) iN = iP === 0 ? 1 : 0;
  if (iP < 0) iP = iN === 0 ? 1 : 0;
  return rows.slice(start).map(r => ({ name: String(r[iN] ?? '').trim(), phone: importPhone(r[iP]), address: iA >= 0 ? String(r[iA] ?? '').trim() : '', note: iT >= 0 ? String(r[iT] ?? '').trim() : '' }));
}

function excelSheet(v) {
  const s = sheet(`${sheetHead('الزبائن و Excel')}
    <div class="card" style="box-shadow:none"><h3 style="font-size:16px;margin-bottom:6px">${ic('download')} تصدير</h3>
      <p class="mute" style="margin:0 0 10px">تنزيل جميع الزبائن في ملف يفتح في Excel.</p>
      <button class="btn line full" id="xExp">تنزيل ملف الزبائن</button></div>
    <div class="card" style="box-shadow:none"><h3 style="font-size:16px;margin-bottom:6px">${ic('upload')} استيراد</h3>
      <p class="mute" style="margin:0 0 10px">ارفع ملف Excel أو CSV فيه الأعمدة: الاسم، الهاتف، العنوان (اختياري)، ملاحظة (اختياري).</p>
      <button class="btn sm line" id="xTpl" style="margin-bottom:10px">${ic('download')} تنزيل نموذج فارغ</button>
      <input type="file" id="xFile" class="hide" accept=".xlsx,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv">
      <button class="btn ghost full" id="xPick">${ic('upload')} اختيار الملف</button>
      <label class="check"><input type="checkbox" id="xUpd">تحديث الاسم والعنوان للزبائن المسجّلين مسبقاً</label>
      <div id="xPrev"></div></div>`);
  const q = id => s.el.querySelector('#' + id);
  q('xTpl').onclick = () => downloadText(['الاسم', 'الهاتف', 'العنوان', 'ملاحظة'].map(csvq).join(',') + '\r\n', 'almaya-customers-template.csv');
  q('xExp').onclick = async () => {
    try {
      const list = await loadCustomers(true), full = can('customers');
      const head = ['الاسم', 'الهاتف', 'العنوان', 'ملاحظة', 'التصنيف', 'عدد الطلبات', 'أول طلب', 'آخر طلب', 'الحالة'].concat(full ? ['المجموع'] : []);
      const lines = [head.map(csvq).join(',')].concat(list.sort((a, b) => (a.name || '').localeCompare(b.name || '', 'ar')).map(c => [
        c.name, `="${c.phone}"`, c.address, c.note, c.count ? (LEVELS[c.level] || ['جديد'])[0] : 'لم يطلب بعد', c.count, c.first ? fmtDate(c.first) : '', c.last ? fmtDate(c.last) : '', c.overdue ? `متأخر ${c.late} يوم` : ''
      ].concat(full ? [c.total] : []).map(csvq).join(',')));
      downloadText(lines.join('\r\n'), `almaya-customers-${dayKey()}.csv`);
    } catch (x) { toast(errMsg(x), 'bad'); }
  };
  q('xPick').onclick = () => q('xFile').click();
  q('xFile').onchange = async () => {
    const file = q('xFile').files && q('xFile').files[0]; if (!file) return;
    const prev = q('xPrev'); prev.innerHTML = '<div class="spin"></div>';
    let items;
    try { items = mapRows(await readSheet(file)); await loadCustomers(true); }
    catch (x) { prev.innerHTML = `<p class="err">تعذّرت قراءة الملف. تأكد أنه ملف Excel (.xlsx) أو CSV.</p>`; return; }
    const known = new Set((S.customers || []).map(c => c.phone)), seen = new Set();
    const add = [], upd = [], bad = [];
    items.forEach(it => {
      if (!it.name || it.phone.length < 7 || it.phone.length > 20 || seen.has(it.phone)) { bad.push(it); return; }
      seen.add(it.phone); (known.has(it.phone) ? upd : add).push(it);
    });
    prev.innerHTML = `<div class="tiles t3" style="margin-top:10px"><div class="tile"><small>جديد</small><b>${add.length}</b></div><div class="tile"><small>مسجّل مسبقاً</small><b>${upd.length}</b></div><div class="tile"><small>غير صالح أو مكرر</small><b>${bad.length}</b></div></div>
      <button class="btn full" id="xGo" ${add.length || upd.length ? '' : 'disabled'}>${ic('check')} استيراد</button>`;
    q('xGo').onclick = async () => {
      const go = q('xGo'), withUpd = q('xUpd').checked; go.disabled = true;
      const ops = add.map(it => ['add', it]).concat(withUpd ? upd.map(it => ['upd', it]) : []);
      let done = 0;
      try {
        for (let i = 0; i < ops.length; i += 400) {
          const b = writeBatch(db);
          ops.slice(i, i + 400).forEach(([k, it]) => {
            const ref = doc(db, 'customers', it.phone);
            if (k === 'add') b.set(ref, { phone: it.phone, name: it.name, address: it.address, note: it.note, source: 'import', addedAt: serverTimestamp(), addedBy: S.user.uid, updatedAt: serverTimestamp() });
            else b.update(ref, { name: it.name, ...(it.address ? { address: it.address } : {}), ...(it.note ? { note: it.note } : {}), updatedAt: serverTimestamp(), updatedBy: S.user.uid });
          });
          await b.commit(); done += Math.min(400, ops.length - i); go.textContent = `تم ${done} من ${ops.length}...`;
        }
        s.close(); toast(`تم استيراد ${add.length} زبون${withUpd && upd.length ? ` وتحديث ${upd.length}` : ''}`, 'good');
        S.customersAt = 0; if (S.tab === 'customers') VIEWS.customers(v, 'force');
      } catch (x) { toast(errMsg(x), 'bad'); go.disabled = false; go.textContent = 'إعادة المحاولة'; }
    };
  };
}

/* ---------------- fresh: catalog & orders ---------------- */
const FRESH_CATS = ['لحوم', 'كرزات', 'دلي', 'خضار'];
// الأصناف المحفوظة قبل تصحيح الاسم «ديلي» تتحوّل تلقائياً إلى «دلي»
const fixCat = c => c === 'ديلي' ? 'دلي' : c;
const UNITS = ['كيلو', 'قطعة', 'علبة', 'كيس', 'حزمة', 'باكيت', 'كرتونة', 'لتر', 'غرام'];
const PAYMENTS = ['نقداً عند الاستلام', 'بطاقة عند الاستلام', 'تحويل (زين كاش / آسيا حوالة)'];
const SPACE_TYPES = ['محل للإيجار', 'كشك', 'مساحة استثمار', 'مساحة إعلانية'];
const SOCIAL_DEFAULT = { instagram: 'https://www.instagram.com/almaya.iq', tiktok: 'https://www.tiktok.com/@almaya.iq', facebook: '', whatsapp: '' };
// إعدادات صفحة الزبائن (الأصناف صارت بأجزاء منفصلة catalogParts، والقائمة القديمة items بتنقل لحالها)
const catalogOf = d => { const c = { items: [], open: true, cats: FRESH_CATS, payments: PAYMENTS, notice: '', currency: S.settings.currency || 'د.ع', thanks: [], seasonsOn: true, seasonShift: 0, hours: { from: 8, to: 24 }, waNumber: '', flyers: [], flyersUntil: '', spaces: [], social: SOCIAL_DEFAULT, ...(d || {}) }; c.items = (c.items || []).map(it => it.cat === 'ديلي' ? { ...it, cat: 'دلي' } : it); c.cats = (c.cats || FRESH_CATS).map(fixCat); c.social = { ...SOCIAL_DEFAULT, ...(c.social || {}) }; return c; };
const WORLD_TAG = { fresh: ['فريش', 'ok'], hall: ['الصالة', 'red'] };
const orderWorlds = o => [...new Set((o.items || []).map(it => it.w || 'fresh'))];
const freshLink = () => location.origin + location.pathname.replace(/[^/]*$/, '') + 'fresh.html';
// رابط التوزيع: بيثبّت التطبيق دغري (أندرويد) أو بيدل على الخطوتين (آيفون)
const installLink = () => location.origin + location.pathname.replace(/[^/]*$/, '') + 'install.html';
const qtyText = (q, unit) => `${num(q)} ${unit || ''}`.trim();
const ago = d => { const m = Math.max(0, Math.round((Date.now() - d) / 60000)); return m < 1 ? 'الآن' : m < 60 ? `قبل ${m} د` : m < 1440 ? `قبل ${Math.round(m / 60)} س` : relDay(d); };
const tms = t => t && t.toMillis ? t.toMillis() : 0;
const FSTAT = { new: ['جديد', 'red'], awaiting: ['بانتظار موافقة الزبون', 'warn'], preparing: ['قيد التجهيز', 'warn'], done: ['تمت الفاتورة', 'ok'], canceled: ['ملغي', ''] };
const seenKey2 = id => 'almaya-fchat-' + id;
const chatUnread = o => o.lastMsgFrom === 'customer' && tms(o.lastMsgAt) > (Number(localStorage.getItem(seenKey2(o.id))) || 0);
const curSeason = () => window.AlmayaSeason ? window.AlmayaSeason.get({ on: (S.catalog || {}).seasonsOn !== false, shift: (S.catalog || {}).seasonShift || 0 }) : null;
const seasonBanner = () => { const s = curSeason(); return s ? `<div class="sbanner" style="--garland:${s.garland}"><span class="sart">${s.svg}</span><span><b>${esc(s.title)}</b><small>${esc(s.sub)}</small></span></div>` : ''; };
const stars = n => n ? `<span class="stars-s" aria-label="${n} من 5">${'★'.repeat(n)}<i>${'★'.repeat(5 - n)}</i></span>` : '';

let audioCtx = null;
document.addEventListener('pointerdown', () => { try { if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)(); if (audioCtx.state === 'suspended') audioCtx.resume(); } catch (e) {} }, { passive: true });
function beep() {
  try {
    if (!audioCtx) return;
    [0, 0.22].forEach((t, i) => {
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = 'sine'; o.frequency.value = i ? 1046 : 784;
      g.gain.setValueAtTime(0.0001, audioCtx.currentTime + t); g.gain.exponentialRampToValueAtTime(0.25, audioCtx.currentTime + t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + t + 0.2);
      o.connect(g); g.connect(audioCtx.destination); o.start(audioCtx.currentTime + t); o.stop(audioCtx.currentTime + t + 0.22);
    });
    if (navigator.vibrate) navigator.vibrate([120, 60, 120]);
  } catch (e) {}
}

function onFresh(rows) {
  const fresh = rows.sort((a, b) => tsOf(b) - tsOf(a)), prev = S.freshPrev;
  if (prev) {
    let ding = false;
    fresh.forEach(o => {
      const p = prev[o.id];
      if (!p && o.status === 'new') { ding = true; if (S.tab !== 'fresh') toast('وصل طلب جديد من زبون', 'good'); sysNotify(`طلب جديد #${o.code || ''}`, `${o.name || ''} · ${(o.items || []).length} صنف`, 'index.html#fresh', 'fo-' + o.id); }
      if (p && p.status === 'awaiting' && o.status === 'preparing' && o.claimedBy === S.user.uid) { ding = true; toast(`وافق الزبون على الطلب #${o.code}`, 'good'); }
      if (p && o.lastMsgFrom === 'customer' && tms(o.lastMsgAt) > p.msg && S.chatOpen !== o.id) { ding = true; if (o.claimedBy === S.user.uid || !o.claimedBy) { toast(`رسالة جديدة من ${o.name}`, 'good'); sysNotify(`رسالة من ${o.name || 'زبون'}`, `طلب #${o.code || ''}`, 'index.html#fresh', 'fm-' + o.id); } }
    });
    if (ding) beep();
  }
  S.freshPrev = Object.fromEntries(fresh.map(o => [o.id, { status: o.status, msg: tms(o.lastMsgAt) }]));
  S.fresh = fresh;
  updateFreshBadge(); updateRing();
  if (S.tab === 'fresh' && S.freshMode !== 'done') renderTab(true);
  if (S.tab === 'screen' && S.screenDraw) S.screenDraw();
}
function updateFreshBadge() {
  const b = document.getElementById('freshBadge'); if (!b) return;
  const n = (S.fresh || []).filter(o => o.status === 'new' || chatUnread(o)).length;
  b.textContent = n; b.classList.toggle('hide', !n);
}

function freshCard(o) {
  const d = tsOf(o), mine = o.claimedBy === S.user.uid, items = o.items || [], fee = Number(o.deliveryFee) || 0, st = FSTAT[o.status] || ['', ''];
  const mayAct = mine || can('orders'), unread = chatUnread(o);
  const acts = [];
  if (o.status === 'new') acts.push(`<button class="btn sm" data-fa="claim" data-id="${esc(o.id)}">${ic('check')} استلام الطلب</button>`);
  if (o.status === 'awaiting' && mayAct) acts.push(`<button class="btn sm wa" data-fa="wa" data-id="${esc(o.id)}">${ic('wa')} إرسال للزبون</button>`, `<button class="btn sm ghost" data-fa="agree" data-id="${esc(o.id)}">${ic('check')} الزبون وافق</button>`);
  if (['awaiting', 'preparing'].includes(o.status) && mayAct) acts.push(`<button class="btn sm line" data-fa="pick" data-id="${esc(o.id)}">${ic('list')} قائمة التجهيز</button>`, `<button class="btn sm line" data-fa="photo" data-id="${esc(o.id)}">${ic('camera')} صوّر الطلب</button>`);
  if (o.status === 'preparing' && mayAct) acts.push(`<button class="btn sm" data-fa="invoice" data-id="${esc(o.id)}">${ic('receipt')} تحويل لفاتورة</button>`);
  if (['preparing', 'done'].includes(o.status) && mayAct && !o.pickup && !o.driverUid) acts.push(`<button class="btn sm line" data-fa="hand" data-id="${esc(o.id)}">${ic('truck')} سلّم لسائق</button>`);
  if (o.paidClaim && !o.paidOk && mayAct) acts.push(`<button class="btn sm ghost" data-fa="paid" data-id="${esc(o.id)}">${ic('check')} وصل التحويل</button>`);
  if (o.loc) acts.push(`<a class="btn sm line" href="${esc(mapLink(o))}" target="_blank" rel="noopener">${ic('pin')} الموقع</a>`);
  if (o.status === 'done' && !o.rating && mayAct) acts.push(`<button class="btn sm line" data-fa="rateLink" data-id="${esc(o.id)}">${ic('wa')} طلب تقييم</button>`);
  if (o.status !== 'canceled') acts.push(`<button class="btn sm line chatbtn" data-fa="chat" data-id="${esc(o.id)}">${ic('chat')} محادثة${unread ? '<i class="ubadge"></i>' : ''}</button>`);
  acts.push(`<button class="btn sm line" data-fa="detail" data-id="${esc(o.id)}">التفاصيل</button>`);
  return `<div class="fcard ${o.status === 'new' ? 'is-new' : ''}">
    <div class="fh"><b class="ltr">#${esc(o.code || o.id.slice(0, 5))}</b>${orderWorlds(o).map(w => `<span class="tag wtag ${w}">${esc(WORLD_TAG[w] ? WORLD_TAG[w][0] : w)}</span>`).join('')}<span class="tag ${st[1]}">${esc(st[0])}${o.claimedName && o.status !== 'new' ? ' · ' + esc(o.claimedName) : ''}</span>${o.preorder ? '<span class="tag">طلب مسبق</span>' : ''}${orderTags(o)}<span class="mute fago">${esc(ago(d))}</span></div>
    <div class="fcust"><b>${esc(o.name)}</b> · <span dir="ltr">${esc(o.phone)}</span></div>
    ${o.address ? `<div class="mute" style="font-size:14px">${esc(o.address)}</div>` : ''}
    ${o.hasList && !items.length ? `<div class="note-box">${ic('image')}<span>الزبون بعت صورة قائمة. افتح «محادثة» لتشوفها.</span></div>` : ''}<ul class="fitems">${items.slice(0, 4).map(it => `<li><span>${esc(it.name)}${optX(it) ? ` <small class="opt">${esc(optX(it))}</small>` : ''}</span><b>${esc(qtyText(it.qty, it.unit))}</b></li>`).join('')}${items.length > 4 ? `<li class="mute">و ${items.length - 4} أصناف أخرى</li>` : ''}</ul>${((items[0] || {}).sb || 's') !== 's' ? `<p class="mute" style="margin:6px 0 0;font-size:13px;font-weight:700;color:var(--warn,#b45309)">${ic('info')} ${esc(subPrefOf(o))}</p>` : ''}
    ${o.note ? `<div class="note-box">${ic('note')}<span>${esc(o.note)}</span></div>` : ''}${o.gift ? `<div class="note-box">${ic('gift')}<span>هدية لـ<b>${esc(o.gift.name)}</b>${o.gift.msg ? ` · «${esc(o.gift.msg)}»` : ''}</span></div>` : ''}
    <div class="ffoot"><span class="mute">${esc(o.payment || '')}${o.rating ? ' · ' + stars(o.rating) : ''}</span><b class="famt">${esc(money(o.total))}${fee ? `<small> + توصيل ${esc(num(fee))}</small>` : ''}</b></div>
    <div class="cact">${acts.join('')}</div></div>`;
}

VIEWS.fresh = async (v, soft) => {
  S.freshMode = S.freshMode || 'new';
  const list = S.fresh || [], cat = S.catalog || catalogOf();
  const n = k => list.filter(o => o.status === k).length;
  v.innerHTML = `${seasonBanner()}${dashStrip()}<div id="q14"></div><div class="page-h"><h2>طلبات الزبائن</h2><span class="tag ${cat.open ? 'ok' : 'red'}">${cat.open ? 'الاستقبال مفتوح' : 'الاستقبال متوقف'}</span></div>
    <div class="linkbar"><span class="lbi">${ic('link')}</span><span class="main"><b>رابط صفحة الزبائن</b><span class="ltr">${esc(installLink().replace(/^https?:\/\//, ''))}</span></span>
      <button class="icon-btn" id="fQr" aria-label="الباركود">${ic('qr')}</button><button class="icon-btn" id="fLink" aria-label="مشاركة">${ic('share')}</button></div>
    <div class="seg seg4" id="fSeg"><button data-k="new">جديدة (${n('new')})</button><button data-k="awaiting">بانتظار الزبون (${n('awaiting')})</button><button data-k="preparing">قيد التجهيز (${n('preparing')})</button><button data-k="done">المنتهية</button></div>
    <div id="fBody"></div>`;
  v.querySelector('#fLink').onclick = () => shareText(`نزّل تطبيق ${SHOP} واطلب فريش والصالة لباب بيتك:\n${installLink()}`);
  v.querySelector('#fQr').onclick = qrSheet; inboxChip();
  v.querySelector('#dStrip')?.addEventListener('click', () => go('dash'));
  v.querySelectorAll('#fSeg button').forEach(b => { b.classList.toggle('on', b.dataset.k === S.freshMode); b.onclick = () => { S.freshMode = b.dataset.k; VIEWS.fresh(v); }; });
  const body = v.querySelector('#fBody');
  let rows;
  if (S.freshMode === 'done') {
    body.innerHTML = '<div class="spin"></div>';
    try { rows = rowsOf(await getDocs(query(collection(db, 'freshOrders'), where('day', '>=', dayKey(addDays(new Date(), -2)))))).filter(o => ['done', 'canceled'].includes(o.status)).sort((a, b) => tsOf(b) - tsOf(a)); }
    catch (e) { body.innerHTML = `<div class="empty">${esc(errMsg(e))}</div>`; return; }
    if (S.tab !== 'fresh' || S.freshMode !== 'done') return;
  } else {
    rows = list.filter(o => o.status === S.freshMode);
    if (S.freshMode !== 'new') rows.sort((a, b) => (b.claimedBy === S.user.uid) - (a.claimedBy === S.user.uid));
  }
  S.freshRows = rows;
  S.refresh = () => VIEWS.fresh(v, true);
  const empty = { new: 'لا توجد طلبات جديدة حالياً', awaiting: 'لا توجد طلبات بانتظار موافقة الزبون', preparing: 'لا توجد طلبات قيد التجهيز', done: 'لا توجد طلبات منتهية خلال آخر 3 أيام' };
  body.innerHTML = (S.freshMode === 'done' ? '<p class="mute" style="margin:0 0 8px;font-size:13px">آخر 3 أيام</p>' : '') + (rows.map(freshCard).join('') || `<div class="empty">${empty[S.freshMode]}</div>`);
  body.onclick = e => {
    const b = e.target.closest('[data-fa]'); if (!b) return;
    const o = (S.freshRows || []).concat(S.fresh || []).find(x => x.id === b.dataset.id); if (!o) return;
    const a = b.dataset.fa;
    if (a === 'claim') claimSheet(o);
    else if (a === 'wa') sendFeeWA(o);
    else if (a === 'agree') staffAgree(o, b);
    else if (a === 'invoice') freshToInvoice(o);
    else if (a === 'chat') freshChat(o);
    else if (a === 'rateLink') rateLinkWA(o);
    else if (a === 'detail') freshDetail(o, v);
    else if (a === 'pick') pickList(o);
    else if (a === 'hand') handoff(o);
    else if (a === 'photo') photoOrder(o);
    else if (a === 'paid') confirmPaid(o, b);
  };
};

function claimSheet(o) {
  const areas = ((S.catalog || {}).areas || []), tbl = o.area ? areas.find(a => a.n === o.area) : null;
  const auto = !!o.feeAuto, fee0 = auto ? Number(o.deliveryFee) || 0 : '';
  const s = sheet(`${sheetHead('استلام الطلب #' + (o.code || ''))}
    <p class="mute" style="margin:-4px 0 10px">${esc(o.name)} · ${esc(o.area ? o.area + ' · ' : '')}${esc(o.address || '')}</p>
    ${auto ? `<div class="note-box">${ic('check')}<span>الزبون اختار منطقة <b>${esc(o.area)}</b> ووافق على توصيل ${esc(num(fee0))}. إذا ما غيّرت الرقم، الطلب بيبلّش تجهيز دغري.${tbl && Number(tbl.fee) !== fee0 ? `<br><b style="color:var(--red)">تنبيه: سعر المنطقة بالجدول ${esc(num(tbl.fee))}</b>` : ''}</span></div>` : ''}
    <form id="fCl"><label class="f"><span>قيمة التوصيل (${esc(S.settings.currency || '')})</span><input class="in ltr" name="fee" inputmode="numeric" placeholder="مثلاً 2000" value="${esc(String(fee0))}"></label>
    <div class="chips" style="margin:-4px 0 14px">${[0, 1000, 2000, 3000, 5000].map(x => `<button type="button" class="chip pick" data-fee="${x}">${x ? num(x) : 'مجاني'}</button>`).join('')}</div>
    <p class="fsec" style="margin-top:0">الوقت المتوقع ${o.pickup ? 'للتجهيز' : 'للتوصيل'}</p><div class="chips" id="etaC" style="margin:-4px 0 14px">${[20, 30, 45, 60, 90, 120].map(x => `<button type="button" class="chip pick" data-eta="${x}">${x < 60 ? x + ' د' : x / 60 + ' س'}</button>`).join('')}</div>
    ${o.hasList ? `<label class="f"><span>مجموع الأصناف (تقريبي، اختياري)</span><input class="in ltr" name="tot" inputmode="numeric" placeholder="بيبين للزبون مع الرسوم"></label>` : ''}
    <p class="mute" style="font-size:13px;margin:0 0 12px">إذا وضعت رسوم توصيل، يصل للزبون طلب موافقة. وإذا كان التوصيل مجانياً يبدأ التجهيز مباشرة.</p>
    <div class="err" id="clErr"></div><button class="btn full">${ic('check')} استلام الطلب</button></form>`);
  const f = s.el.querySelector('#fCl');
  s.el.querySelectorAll('[data-fee]').forEach(b => b.onclick = () => { f.fee.value = b.dataset.fee; s.el.querySelectorAll('[data-fee]').forEach(x => x.classList.toggle('on', x === b)); });
  let eta = 0; s.el.querySelectorAll('[data-eta]').forEach(b => b.onclick = () => { eta = Number(b.dataset.eta); s.el.querySelectorAll('[data-eta]').forEach(x => x.classList.toggle('on', x === b)); });
  f.onsubmit = async e => {
    e.preventDefault();
    const fee = parseAmount(f.fee.value === '' ? 'NaN' : f.fee.value), tot = f.tot && f.tot.value.trim() ? parseAmount(f.tot.value) : null;
    if (!(fee >= 0)) return f.querySelector('#clErr').textContent = 'يرجى تحديد قيمة التوصيل (أو اختر «مجاني»)';
    const sameAuto = auto && fee === fee0 && tot == null;
    const status = sameAuto || (fee === 0 && tot == null) ? 'preparing' : 'awaiting';
    f.querySelector('button.btn').disabled = true;
    try {
      await updateDoc(doc(db, 'freshOrders', o.id), { status, deliveryFee: fee, ...(tot != null && tot >= 0 ? { total: tot } : {}), claimedBy: S.user.uid, claimedName: S.profile.name, claimedAt: serverTimestamp(), updatedAt: serverTimestamp(), ...(eta ? { etaAt: Timestamp.fromDate(new Date(Date.now() + eta * 6e4)) } : {}) }); pushNotify('order', o.id);
      ringMuted.add(o.id); updateRing();
      s.close();
      S.freshMode = status;
      if (status === 'awaiting') sendFeeWA({ ...o, deliveryFee: fee, ...(tot != null ? { total: tot } : {}) }, true); else toast(`استلمت الطلب #${o.code}، ابدأ التجهيز`, 'good');
    } catch (x) { toast(/permission/.test(x.code || '') ? 'استلم هذا الطلب شخص آخر' : errMsg(x), 'bad'); s.close(); }
  };
}
async function confirmPaid(o, btn) {
  if (!(await ask('وصل مبلغ التحويل لحساب المايا؟', 'إي، وصل', 'تأكّد من الإيصال بالمحادثة قبل ما تأكّد.'))) return;
  try { await updateDoc(doc(db, 'freshOrders', o.id), { paidOk: true, updatedAt: serverTimestamp() }); pushNotify('order', o.id); toast('تم تأكيد التحويل', 'good'); } catch (x) { toast(errMsg(x), 'bad'); }
}

function sendFeeWA(o, ask) {
  const fee = Number(o.deliveryFee) || 0, total = Number(o.total) || 0;
  const text = `مرحباً ${o.name}، معك ${SHOP}.\nاستلمنا طلبك رقم #${o.code}.\nمجموع الأصناف: ${money(total)}\nرسوم التوصيل: ${money(fee)}\nالإجمالي: ${money(total + fee)}\nللموافقة وبدء تجهيز طلبك اضغط الرابط:\n${freshLink()}#o=${o.id}`;
  const url = waLink(o.phone, text);
  if (!ask) { window.open(url, '_blank', 'noopener'); return; }
  sheet(`${sheetHead('أرسل الرسوم للزبون')}<p>الطلب الآن <b>بانتظار موافقة الزبون</b>. إذا كانت صفحة الزبون مفتوحة سيرى الرسوم مباشرة، وللتأكد أرسل له الرابط عبر واتساب:</p>
    <div class="card" style="box-shadow:none;white-space:pre-line;font-size:14px">${esc(text)}</div>
    <div class="actions"><a class="btn wa" href="${esc(url)}" target="_blank" rel="noopener">${ic('wa')} إرسال عبر واتساب</a><button class="btn line" data-close>لاحقاً</button></div>`);
}
function rateLinkWA(o) {
  window.open(waLink(o.phone, `شكراً لطلبك من ${SHOP} يا ${o.name}.\nيسعدنا رأيك، قيّم طلبك #${o.code} من هنا:\n${freshLink()}#o=${o.id}`), '_blank', 'noopener');
}
async function staffAgree(o, btn) {
  if (!(await ask('هل وافق الزبون على رسوم التوصيل؟', 'نعم، وافق', 'استخدمها إذا وافق الزبون هاتفياً أو عبر واتساب.'))) return;
  try { await updateDoc(doc(db, 'freshOrders', o.id), { status: 'preparing', confirmedByStaff: true, updatedAt: serverTimestamp() }); pushNotify('order', o.id); S.freshMode = 'preparing'; toast('الطلب الآن قيد التجهيز', 'good'); }
  catch (x) { toast(errMsg(x), 'bad'); }
}

async function freshToInvoice(o) {
  const fee = Number(o.deliveryFee) || 0, adj = adjustedTotal(o), pd = await ptsDiscount(o) + ((o.coupon && o.coupon.off) || 0);
  const subsN = Object.keys(subsOf(o)).length;
  S.prefill = { id: o.id, code: o.code || o.id.slice(0, 5), phone: o.phone, name: o.name, address: o.address, total: Math.max(0, adj - pd), note: [o.note, fee ? `توصيل ${num(fee)}` : '', pd ? `خصم ${o.coupon ? 'كوبون ' + o.coupon.code + ' و' : ''}نقاط ${num(pd)}` : '', subsN ? `${subsN} بديل/خالص` : '', o.gift ? `هدية لـ${o.gift.name}` : ''].filter(Boolean).join(' · ') };
  S.draftPhoto = null;
  go('new');
}

function freshChat(o) {
  S.chatOpen = o.id;
  const quick = quickReplies();
  const s = sheet(`${sheetHead('محادثة · ' + o.name)}<p class="mute" style="margin:-6px 0 8px;font-size:13px">طلب <span class="ltr">#${esc(o.code)}</span> · <span dir="ltr">${esc(o.phone)}</span></p>
    <div class="fmsgs" id="fm"><div class="spin"></div></div>
    <div class="chips" style="margin:8px 0">${quick.map(q => `<button type="button" class="chip pick" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div>
    <form class="composer" id="fcF"><input class="in" id="fcT" maxlength="500" placeholder="اكتب رسالة للزبون..."><button class="btn" aria-label="إرسال">${ic('send')}</button></form>`, () => { S.chatOpen = null; un(); updateFreshBadge(); if (S.tab === 'fresh') renderTab(true); });
  const box = s.el.querySelector('#fm');
  const un = onSnapshot(query(collection(db, 'freshOrders', o.id, 'msgs'), orderBy('at'), limit(200)), q => {
    const msgs = q.docs.map(x => x.data({ serverTimestamps: 'estimate' }));
    box.innerHTML = msgs.length ? msgs.map(m => `<div class="msg ${m.from === 'staff' ? 'me' : ''}">${m.from === 'staff' ? `<div class="n" style="color:#fff">${esc(m.name || '')}</div>` : `<div class="n">${esc(m.name || o.name)}</div>`}${/^data:image\//.test(m.img || '') ? `<img src="${esc(m.img)}" alt="" class="mimg" data-zoom>` : ''}<div class="x">${esc(m.text)}</div><div class="tm ltr">${esc(fmtTime(toDate(m.at)))}</div></div>`).join('') : '<div class="empty" style="padding:16px">لا توجد رسائل بعد</div>';
    box.scrollTop = box.scrollHeight;
    box.querySelectorAll('[data-zoom]').forEach(im => im.onclick = () => { const z = sheet(`<img src="${im.src}" alt="" style="width:100%;border-radius:14px">`); z.el.onclick = () => z.close(); });
    try { localStorage.setItem(seenKey2(o.id), String(Date.now())); } catch (e) {}
  }, e => { box.innerHTML = `<div class="empty">${esc(errMsg(e))}</div>`; });
  const send = text => {
    text = text.trim(); if (!text) return;
    const b = writeBatch(db);
    b.set(doc(collection(db, 'freshOrders', o.id, 'msgs')), { from: 'staff', uid: S.user.uid, name: S.profile.name, text: text.slice(0, 500), at: serverTimestamp() });
    b.update(doc(db, 'freshOrders', o.id), { lastMsgAt: serverTimestamp(), lastMsgFrom: 'staff' });
    b.commit().then(() => pushNotify('msg', o.id)).catch(x => toast('لم تُرسل الرسالة: ' + errMsg(x), 'bad'));
  };
  s.el.querySelector('#fcF').onsubmit = e => { e.preventDefault(); const t = s.el.querySelector('#fcT'); send(t.value); t.value = ''; };
  s.el.querySelectorAll('[data-q]').forEach(b => b.onclick = () => send(b.dataset.q));
}

function freshDetail(o, v) {
  const d = tsOf(o), items = o.items || [], mine = o.claimedBy === S.user.uid, fee = Number(o.deliveryFee) || 0;
  const s = sheet(`${sheetHead('طلب فريش #' + (o.code || o.id.slice(0, 5)))}
    <dl class="kv"><dt>الحالة</dt><dd>${esc((FSTAT[o.status] || [''])[0])}${o.preorder ? ' · طلب مسبق' : ''}</dd><dt>الزبون</dt><dd>${esc(o.name)}</dd><dt>الهاتف</dt><dd class="ltr" style="text-align:start">${esc(o.phone)}</dd>
      <dt>العنوان</dt><dd>${esc(o.address || '—')}</dd><dt>الدفع</dt><dd>${esc(o.payment || '—')}</dd>
      <dt>الوقت</dt><dd><span class="ltr">${esc(fmtDate(d))} ${esc(fmtTime(d))}</span></dd>
      ${o.area ? `<dt>المنطقة</dt><dd>${esc(o.area)}${o.feeAuto ? ' · رسوم تلقائية' : ''}</dd>` : ''}${o.slot ? `<dt>وقت التوصيل</dt><dd>${esc(o.slot)}</dd>` : ''}
      ${o.loc ? `<dt>الموقع</dt><dd><a href="${esc(mapLink(o))}" target="_blank" rel="noopener">${ic('pin')} افتح عالخريطة (دقة ${esc(num(o.loc.acc || 0))} م)</a></dd>` : ''}
      ${o.gift ? `<dt>هدية</dt><dd>لـ${esc(o.gift.name)} <span dir="ltr">${esc(o.gift.phone || '')}</span>${o.gift.msg ? `<div class="mute">«${esc(o.gift.msg)}»</div>` : ''}</dd>` : ''}
      ${o.usePts || o.ptsEarned ? `<dt>النقاط</dt><dd>${o.usePts ? 'طلب استعمال ' + esc(num(o.usePts)) : ''}${o.ptsEarned ? ' · ربح ' + esc(num(o.ptsEarned)) : ''}${o.ref ? ' · كود صديق ' + esc(o.ref) : ''}</dd>` : ''}
      ${o.claimedName ? `<dt>المجهّز</dt><dd>${esc(o.claimedName)}</dd>` : ''}${o.cancelReason ? `<dt>سبب الإلغاء</dt><dd>${esc(o.cancelReason)}</dd>` : ''}${o.canceledByCustomer ? '<dt>الإلغاء</dt><dd>ألغاه الزبون</dd>' : ''}
      ${o.rating ? `<dt>التقييم</dt><dd>${stars(o.rating)}${o.ratingNote ? `<div class="mute" style="font-weight:500">${esc(o.ratingNote)}</div>` : ''}</dd>` : ''}</dl>
    ${o.note ? `<div class="note-box">${ic('note')}<span>${esc(o.note)}</span></div>` : ''}${subPrefOf(o) ? `<div class="note-box">${ic('info')}<span>${esc(subPrefOf(o))}</span></div>` : ''}
    <table class="t" style="margin-top:12px"><thead><tr><th>الصنف</th><th>الكمية</th><th>السعر</th><th>المجموع</th></tr></thead><tbody>
      ${items.map((it, ii) => `<tr><td>${esc(it.name)}${optX(it) ? ` <b class="opt">${esc(optX(it))}</b>` : ''}${subsOf(o)[ii] ? ` <span class="tag ${subAnsOf(o)[ii] === 'ok' ? 'ok' : 'warn'}">${subsOf(o)[ii].none || subAnsOf(o)[ii] === 'no' ? 'خالص · انشال' : 'بديل: ' + esc(subsOf(o)[ii].name) + (subAnsOf(o)[ii] === 'ok' ? ' ✓' : ' · بانتظار الزبون')}</span>` : ''}${it.w === 'hall' ? ' <span class="tag wtag hall">الصالة</span>' : ''}${it.offer ? ' <span class="tag red">عرض</span>' : ''}</td><td>${esc(qtyText(it.qty, it.unit))}</td><td>${esc(num(it.price))}</td><td class="n">${esc(num(it.total))}</td></tr>`).join('')}
      <tr><td colspan="3">مجموع الأصناف${Object.keys(subsOf(o)).length ? ' (بعد البدائل)' : ''}</td><td class="n">${esc(num(adjustedTotal(o)))}</td></tr>
      ${fee ? `<tr><td colspan="3">التوصيل</td><td class="n">${esc(num(fee))}</td></tr>` : ''}
      <tr><td colspan="3"><b>الإجمالي</b></td><td class="n">${esc(money(adjustedTotal(o) + fee))}</td></tr></tbody></table>
    <div class="actions">${contactButtons(o.phone, o.name)}<button class="btn line" data-a="file">${ic('user')} ملف الزبون</button><button class="btn line" data-a="print">${ic('receipt')} طباعة</button>${['preparing', 'done'].includes(o.status) && !o.pickup && (mine || can('orders')) ? `<button class="btn line" data-a="hand">${ic('truck')} ${o.driverName ? 'غيّر السائق' : 'سلّم لسائق'}</button>` : ''}</div>
    <div class="actions">
      ${o.status === 'new' ? `<button class="btn" data-a="claim">${ic('check')} استلام الطلب</button>` : ''}
      ${['awaiting', 'preparing'].includes(o.status) && (mine || can('orders')) ? `<button class="btn line" data-a="pick">${ic('list')} قائمة التجهيز</button><button class="btn line" data-a="photo">${ic('camera')} صوّر الطلب</button>` : ''}
      ${o.status === 'preparing' && (mine || can('orders')) ? `<button class="btn" data-a="invoice">${ic('receipt')} تحويل لفاتورة</button>` : ''}
      ${['new', 'awaiting', 'preparing'].includes(o.status) && (o.status === 'new' || mine || can('orders')) ? `<button class="btn line" data-a="cancel" style="color:var(--red)">${ic('x')} إلغاء الطلب</button>` : ''}
    </div>`);
  s.el.addEventListener('click', async e => {
    const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return;
    if (a === 'claim') { s.close(); claimSheet(o); }
    if (a === 'invoice') { s.close(); freshToInvoice(o); }
    if (a === 'pick') { s.close(); pickList(o); }
    if (a === 'file') customerFile(o);
    if (a === 'print') printOrder(o);
    if (a === 'hand') { s.close(); handoff(o); }
    if (a === 'photo') photoOrder(o);
    if (a === 'cancel') {
      s.close();
      const c = sheet(`${sheetHead('إلغاء الطلب #' + (o.code || ''))}<form id="fCx"><label class="f"><span>سبب الإلغاء</span><input class="in" name="r" placeholder="مثلاً: الزبون ألغى، الصنف غير متوفر"></label><button class="btn full">تأكيد الإلغاء</button></form>`);
      c.el.querySelector('#fCx').onsubmit = async ev => {
        ev.preventDefault();
        try {
          await updateDoc(doc(db, 'freshOrders', o.id), { status: 'canceled', cancelReason: c.el.querySelector('[name=r]').value.trim(), canceledBy: S.user.uid, ...(o.claimedBy ? {} : { claimedBy: S.user.uid, claimedName: S.profile.name }), updatedAt: serverTimestamp() }); pushNotify('order', o.id);
          c.close(); toast('تم إلغاء الطلب', 'good');
        } catch (x) { toast(errMsg(x), 'bad'); }
      };
    }
  });
}

/* ---------------- QR & offers viewer ---------------- */
function qrSheet() { labelsSheet(); }
const MEDIA_CACHE = {};
async function mediaSrc(id, v) {
  const k = id + ':' + v; if (MEDIA_CACHE[k]) return MEDIA_CACHE[k];
  const d = await getDoc(doc(db, 'media', id));
  const src = d.exists() && /^data:image\//.test(d.data().img || '') ? d.data().img : null;
  if (src) MEDIA_CACHE[k] = src;
  return src;
}
const mediaIO = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { mediaIO.unobserve(e.target); fillMedia(e.target); } }), { rootMargin: '200px' }) : null;
function fillMedia(el) { mediaSrc(el.dataset.media, el.dataset.v).then(src => { if (!src) return; el.innerHTML = ''; const im = document.createElement('img'); im.alt = ''; im.src = src; el.appendChild(im); }).catch(() => {}); }
const lazyMedia = root => root.querySelectorAll('[data-media]').forEach(el => mediaIO ? mediaIO.observe(el) : fillMedia(el));
function openOffersStaff(which) {
  const cat = S.catalog || catalogOf(), fl = cat.flyersUntil && cat.flyersUntil < dayKey() ? [] : (cat.flyers || []);
  const nw = cat.newUntil && cat.newUntil < dayKey() ? [] : (cat.newFlyers || []);
  const until = k => k ? esc(k.split('-').reverse().join('/')) : '';
  const newPart = nw.length ? `<p class="fsec" style="margin-top:${fl.length && which !== 'new' ? 18 : 0}px">${ic('star')} وصلنا جديد</p><p class="mute" style="margin:-4px 0 10px">${nw.length} صفحة${cat.newUntil ? ` · ظاهرة حتى ${until(cat.newUntil)}` : ''}</p>
    <div class="flyview">${nw.map(f => `<div class="flyimg" data-media="${esc(f.id)}" data-v="${esc(f.v)}"><div class="spin"></div></div>`).join('')}</div>
    <div class="actions"><button class="btn line" id="ofN">${ic('share')} مشاركة رابط وصلنا جديد</button></div>` : '';
  const offPart = fl.length ? `<p class="mute" style="margin:-6px 0 10px">${fl.length} صفحة${cat.flyersUntil ? ` · سارية حتى ${until(cat.flyersUntil)}` : ''}</p>
    <div class="flyview">${fl.map(f => `<div class="flyimg" data-media="${esc(f.id)}" data-v="${esc(f.v)}"><div class="spin"></div></div>`).join('')}</div>
    <div class="actions"><button class="btn line" id="ofS">${ic('share')} مشاركة رابط العروض</button></div>`
    : nw.length ? '' : `<div class="empty">${ic('tag')}<p style="font-weight:800;font-size:18px;margin:8px 0 4px;color:var(--ink)">لا توجد عروض حالياً</p>${can('stock') ? 'أضف صفحات العروض من «المخزون» ← صفحات العروض' : ''}</div>`;
  const s = sheet(`${sheetHead(which === 'new' ? 'وصلنا جديد' : 'عروض المايا')}${which === 'new' ? newPart : offPart + newPart}`);
  lazyMedia(s.el);
  s.el.querySelector('#ofS')?.addEventListener('click', () => shareText(`عروض ${SHOP}:\n${freshLink()}#offers`));
  s.el.querySelector('#ofN')?.addEventListener('click', () => shareText(`وصلنا جديد إلى ${SHOP}:\n${freshLink()}#new`));
}

/* ---------------- stock (products of فريش and الصالة) ---------------- */
// صور WebP: نفس الشكل بالعين وأخف، وإذا التلفون ما بيدعمها بنرجع لـ JPEG
let _webp = null;
const WEBP_OK = () => { if (_webp == null) { try { const c = document.createElement('canvas'); c.width = c.height = 2; _webp = c.toDataURL('image/webp').startsWith('data:image/webp'); } catch (e) { _webp = false; } } return _webp; };
async function drawImage(file, w, h, maxLen, crop = true) {
  // crop: true = قص للمقاس · false = تصغير فقط · 'pad' = الصورة كاملة داخل مربع أبيض بدون قص
  const url = file instanceof Blob ? URL.createObjectURL(file) : null;
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url || file; });
    const nw = img.naturalWidth, nh = img.naturalHeight;
    let sx = 0, sy = 0, sw = nw, sh = nh;
    let dx = 0, dy = 0, dw = w, dh = h;
    if (crop === 'pad') { const k = Math.min(w / nw, h / nh) * 0.94; dw = nw * k; dh = nh * k; dx = (w - dw) / 2; dy = (h - dh) / 2; }
    else if (crop) { const r = w / h; if (nw / nh > r) { sw = nh * r; sx = (nw - sw) / 2; } else { sh = nw / r; sy = (nh - sh) / 2; } }
    else { const k = Math.min(1, w / nw); w = Math.round(nw * k); h = Math.round(nh * k); dw = w; dh = h; }
    let out = '', q = 0.8, sc = 1;
    const fmt = WEBP_OK() ? 'image/webp' : 'image/jpeg';
    for (let t = 0; t < 10; t++) {
      const c = document.createElement('canvas'); c.width = Math.round(w * sc); c.height = Math.round(h * sc);
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, sx, sy, sw, sh, dx * sc, dy * sc, dw * sc, dh * sc);
      out = c.toDataURL(fmt, q);
      if (out.length < maxLen) break;
      if (q > 0.55) q -= 0.08; else sc *= 0.85;
    }
    return out;
  } finally { if (url) URL.revokeObjectURL(url); }
}
// نفس جودة الصور القديمة بالزبط: 480 بكسل، الصورة كاملة على أبيض
const squareImage = (file, size = 480) => drawImage(file, size, size, 90000, 'pad');
const IMG_CACHE = {};
function loadThumbs(root) {
  root.querySelectorAll('[data-thumb]').forEach(el => {
    const id = el.dataset.thumb, key = id + ':' + el.dataset.v;
    const put = src => { el.innerHTML = ''; const im = document.createElement('img'); im.alt = ''; im.src = src; el.appendChild(im); };
    if (IMG_CACHE[key]) return put(IMG_CACHE[key]);
    getDoc(doc(db, 'productImages', id)).then(d => { const src = d.exists() && /^data:image\//.test(d.data().img || '') ? d.data().img : null; if (src) { IMG_CACHE[key] = src; put(src); } }).catch(() => {});
  });
}

const CAT_KEYS = ['open', 'cats', 'payments', 'notice', 'thanks', 'seasonsOn', 'seasonShift', 'hours', 'waNumber', 'flyers', 'flyersUntil', 'spaces', 'social', 'secs', 'pushWorker', 'about', 'areas', 'slots', 'payAccounts', 'loyalty', 'freeOver', 'minOrder', 'pickup', 'iftarOn', 'iftarShift', 'suhoorShift', 'wheel', 'video', 'donate', 'tiers', 'legal', 'newFlyers', 'newUntil', 'newFrom', 'newSetId', 'bday'];
async function saveCatalog(mut) {
  const ref = doc(db, 'catalog', 'fresh');
  let cur, raw = {};
  try { const s = await getDoc(ref); raw = s.data() || {}; cur = catalogOf(raw); } catch (e) { cur = S.catalog || catalogOf(); }
  const next = mut({ ...cur }) || cur;
  // نكتب بس الحقول اللي تغيّرت فعلاً (كرمال صلاحيات كل قسم)
  const data = {};
  CAT_KEYS.forEach(k => { if (next[k] !== undefined && JSON.stringify(next[k]) !== JSON.stringify(raw[k])) data[k] = next[k]; });
  const cur2 = S.settings.currency || next.currency || 'د.ع';
  if (raw.currency !== cur2) data.currency = cur2;
  await setDoc(ref, { ...data, updatedAt: serverTimestamp() }, { merge: true });
  S.catalog = { ...cur, ...next };
}

/* ---------- الأصناف: أجزاء صغيرة لكل قسم ---------- */
const SECS = () => secsOf(S.catalog);
const secName = k => (secByKey(S.catalog, k) || {}).n || k || '—';
const secWorld = k => worldOf(S.catalog, k);
function startCatalog() {
  if (S.cat) S.cat.stop();
  S.cat = createCatalog({ db, fs: { doc, getDoc, onSnapshot, writeBatch, deleteField }, onIndex: onCatIndex });
  S.cat.start(false);
}
let catTimer = null;
function onCatIndex() {
  maybeMigrate();
  // تغييرات موظف تاني بتوصل لحالها (لحظياً) لصفحة المخزون والإعلانات
  clearTimeout(catTimer);
  catTimer = setTimeout(async () => {
    if (!['stock', 'promo'].includes(S.tab)) return;
    try { await S.cat.ensureAll(); } catch (e) {}
    if (['stock', 'promo'].includes(S.tab) && !document.querySelector('.back')) renderTab(true);
  }, 250);
}
let migrating = false;
async function maybeMigrate() {
  if (migrating || !can('stock') || !S.cat || !S.cat.S.index || !S.catalog) return;
  const old = S.catalog.items || [];
  if (!old.length || Object.keys(S.cat.S.index).length) return;
  migrating = true;
  try {
    toast('جارٍ ترقية الأصناف للنظام الجديد...', '');
    await setDoc(doc(db, 'catalogBackup', String(Date.now())), { items: old, at: serverTimestamp(), by: S.user.uid });
    const rows = old.map(it => ({ id: it.id, name: it.name, sec: secKeyFromName(S.catalog, it.cat) || 'meat', unit: it.unit, price: it.price, step: it.step, desc: it.desc, inStock: it.inStock !== false, offer: !!it.offer, offerPrice: it.offerPrice, imgV: it.imgV || null, barcode: it.barcode || '', featured: false }));
    await S.cat.apply(rows, [], secWorld);
    await updateDoc(doc(db, 'catalog', 'fresh'), { items: deleteField(), migratedV: 11 });
    toast(`تمت ترقية ${rows.length} صنف بنجاح`, 'good');
  } catch (e) { console.warn('migrate', e); toast(errMsg(e), 'bad'); }
  finally { migrating = false; }
}
const discOf = it => disc(it);

VIEWS.stock = (v, soft) => {
  if (!can('stock')) return VIEWS.account(v);
  const cat = S.catalog || catalogOf();
  if (!S.cat) startCatalog();
  if (!S.cat.loadedAll()) {
    if (!soft) v.innerHTML = `${seasonBanner()}<div class="page-h"><h2>المخزون والأصناف</h2></div><div class="spin"></div><p class="mute" style="text-align:center">جارٍ تحميل الأصناف...</p>`;
    S.cat.ensureAll().then(() => { if (S.tab === 'stock') VIEWS.stock(v, true); }).catch(e => { v.innerHTML = `<div class="empty">${esc(errMsg(e))}</div>`; });
    if (!soft) return;
  }
  const items = S.cat.list();
  S.stockW = S.stockW || 'all'; S.stockCat = S.stockCat || 'all';
  const q = norm(S.stockQ || '');
  const inW = it => S.stockW === 'all' || secWorld(it.sec) === S.stockW;
  const shown = items.filter(inW)
    .filter(it => S.stockCat === 'all' || (S.stockCat === 'offer' ? it.offer : S.stockCat === 'out' ? !it.inStock : S.stockCat === 'noimg' ? !it.imgV : S.stockCat === 'exp' ? (it.expiry && it.expiry - dayN() <= 7) : S.stockCat === 'arr' ? it.arrived === dayN() : S.stockCat === 'low' ? (it.qty != null && it.qty <= 5) : S.stockCat === 'star' ? it.featured : it.sec === S.stockCat))
    .filter(it => !q || norm(it.name).includes(q) || (it.barcode && it.barcode.includes(q)))
    .sort((a, b) => (SECS().findIndex(s => s.k === a.sec) - SECS().findIndex(s => s.k === b.sec)) || a.name.localeCompare(b.name, 'ar'));
  const nOut = items.filter(it => !it.inStock).length, fl = (cat.flyers || []).length;
  const nW = w => items.filter(it => secWorld(it.sec) === w).length;
  S.stockLimit = S.stockLimit || 60;
  const page = shown.slice(0, S.stockLimit);
  const secChips = SECS().filter(s => S.stockW === 'all' || s.w === S.stockW).map(s => [s.k, s.n]);
  v.innerHTML = `${seasonBanner()}<div class="page-h"><h2>المخزون والأصناف</h2><button class="btn sm" id="sAddI">${ic('plus')} صنف جديد</button></div>
    <div class="card store-card"><div class="row" style="align-items:center"><div><b>استقبال طلبات الزبائن</b><div class="mute" style="font-size:13px">${cat.open ? 'الزبائن يستطيعون الطلب الآن' : 'صفحة الزبائن تعرض «الطلبات متوقفة حالياً»'}</div></div>
      <label class="switch" style="flex:none"><input type="checkbox" id="sOpen" ${cat.open ? 'checked' : ''}><span></span></label></div>
      <div class="sgrid">
        <button class="btn sm line" id="sImp">${ic('upload')} استيراد Excel</button>
        <button class="btn sm line" id="sImgs">${ic('image')} رفع صور كتير</button>
        <button class="btn sm line" id="sSnap">${ic('camera')} تصوير سريع</button>
        <button class="btn sm line" id="sReq">${ic('list')} أصناف طلبها الزبائن</button>
        <button class="btn sm line" id="sBulk">${ic('tag')} تغيير أسعار بنسبة</button>
        <button class="btn sm line" id="sSlg">${ic('check')} ذبح اليوم</button>
        <button class="btn sm line" id="sArr">${ic('truck')} وصل اليوم</button>
        <button class="btn sm line" id="sLab">${ic('qr')} باركودات وملصقات</button>
        <button class="btn sm line" id="sNeed">${ic('image')} صوّر الناقص (${items.filter(it => !it.imgV).length})</button>
        <button class="btn sm line" id="sFly">${ic('tag')} صفحات العروض${fl ? ` (${fl})` : ''}</button>
        <button class="btn sm line" id="sLink">${ic('share')} رابط الزبائن</button>
        <button class="btn sm line" id="sQr">${ic('qr')} الباركود</button>
        <button class="btn sm line" id="sSet">${ic('sliders')} إعدادات الصفحة</button>
        ${can('spaces') ? `<button class="btn sm line" id="sSp">${ic('store')} فرص الاستثمار</button>` : ''}
        ${isOwner() ? `<button class="btn sm line" id="sBak">${ic('download')} نسخة احتياطية</button>` : ''}
      </div></div>
    <div class="tiles t4"><div class="tile"><small>كل الأصناف</small><b>${items.length}</b></div><div class="tile"><small>فريش</small><b>${nW('fresh')}</b></div><div class="tile"><small>الصالة</small><b>${nW('hall')}</b></div><div class="tile"><small>نفد</small><b style="color:var(--red)">${nOut}</b></div></div>
    <div class="seg seg3" id="sW">${[['all', 'الكل'], ['fresh', 'فريش'], ['hall', 'الصالة']].map(([k, l]) => `<button data-w="${k}" class="${S.stockW === k ? 'on' : ''}">${l}</button>`).join('')}</div>
    <div class="chips lvchips" id="sCats">${[['all', 'الكل'], ...secChips, ['offer', 'العروض'], ['star', 'الأكثر طلباً'], ['out', 'النافد'], ['noimg', 'بدون صورة'], ['low', 'كمية قليلة'], ['exp', 'قرب ينتهي'], ['arr', 'وصل اليوم']].map(([k, l]) => `<button class="lvf ${S.stockCat === k ? 'on' : ''}" data-c="${esc(k)}">${esc(l)}</button>`).join('')}</div>
    <div class="search sbar">${ic('search')}<input class="in" id="sQ" placeholder="ابحث بالاسم أو الباركود" value="${esc(S.stockQ || '')}"><button class="icon-btn" id="sScan" aria-label="قراءة باركود">${ic('barcode')}</button></div>
    ${shown.length ? `<div class="row" style="margin-bottom:10px;align-items:center"><span class="mute" style="font-size:13px">${shown.length} صنف</span><span style="flex:1"></span><button class="btn sm ghost" id="sAllIn">${ic('check')} تعليم المعروض متوفر</button></div>` : ''}
    <div class="list" id="sList">${page.map(it => `<div class="prod ${it.inStock ? '' : 'out'}">${it.imgV ? `<span class="thumb" data-thumb="${esc(it.id)}" data-v="${esc(it.imgV)}"></span>` : `<span class="thumb none">${ic('camera')}</span>`}
      <div class="pinfo"><b>${esc(it.name)}</b>${it.offer ? ` <span class="tag red">عرض${discOf(it) ? ' ' + discOf(it) + '%' : ''}</span>` : ''}${it.featured ? ' <span class="tag gold">الأكثر طلباً</span>' : ''}
        <div class="mute" style="font-size:13px">${esc(secName(it.sec))} · ${it.offer && it.offerPrice ? `<s>${esc(num(it.price))}</s> <b style="color:var(--red)">${esc(num(it.offerPrice))}</b>` : esc(num(it.price))} ${esc(cat.currency || '')} / ${esc(it.unit)}${it.barcode ? ` · <span class="ltr">${esc(it.barcode)}</span>` : ''}</div></div>
      <label class="switch" title="متوفر"><input type="checkbox" data-stock="${esc(it.id)}" ${it.inStock ? 'checked' : ''}><span></span></label>
      <button class="icon-btn" data-edit="${esc(it.id)}" aria-label="تعديل ${esc(it.name)}">${ic('edit')}</button></div>`).join('') || `<div class="empty">${items.length ? 'لا توجد أصناف بهذا الفلتر' : 'لا توجد أصناف بعد. اضغط «صنف جديد» أو «استيراد Excel»'}</div>`}
      ${shown.length > page.length ? `<button class="btn line full" id="sMore">عرض المزيد (${shown.length - page.length})</button>` : ''}</div>`;
  loadThumbs(v);
  const on = (id, f) => v.querySelector('#' + id)?.addEventListener('click', f);
  on('sAddI', () => productForm(null, v));
  on('sLink', () => shareText(`نزّل تطبيق ${SHOP} واطلب فريش والصالة لباب بيتك:\n${installLink()}`));
  on('sQr', qrSheet); on('sFly', () => flyersManager()); on('sImp', () => productImport(v)); on('sSet', () => pageSettings(v));
  on('sImgs', () => bulkImages(v)); on('sSnap', () => quickPhoto(v)); on('sNeed', () => quickPhoto(v, { queue: true })); on('sReq', requestsSheet); on('sBulk', () => bulkPrice(v)); on('sSlg', () => slaughterToday(v)); on('sArr', () => arrivedToday(v)); on('sLab', labelsSheet); on('sBak', backupSheet);
  on('sSp', () => go('spaces'));
  on('sMore', () => { S.stockLimit += 120; VIEWS.stock(v, true); });
  on('sScan', () => scanSheet('اقرأ باركود الصنف', code => { S.stockQ = code; S.stockW = 'all'; S.stockCat = 'all'; const it = S.cat.byBarcode(code); VIEWS.stock(v, true); if (it) productForm(it, v); else toast('ما في صنف بهالباركود، فيك تضيفه كصنف جديد', ''); }));
  v.querySelector('#sOpen').onchange = e => saveCatalog(c => ({ ...c, open: e.target.checked })).then(() => toast(e.target.checked ? 'تم فتح استقبال الطلبات' : 'تم إيقاف استقبال الطلبات', 'good')).catch(x => toast(errMsg(x), 'bad'));
  v.querySelector('#sW').onclick = e => { const b = e.target.closest('[data-w]'); if (b) { S.stockW = b.dataset.w; S.stockCat = 'all'; S.stockLimit = 60; VIEWS.stock(v); } };
  v.querySelector('#sCats').onclick = e => { const b = e.target.closest('[data-c]'); if (b) { S.stockCat = b.dataset.c; S.stockLimit = 60; VIEWS.stock(v); } };
  const sq = v.querySelector('#sQ'); sq.oninput = () => { S.stockQ = sq.value.trim(); S.stockLimit = 60; clearTimeout(S.stockT); S.stockT = setTimeout(() => { VIEWS.stock(v, true); const n = v.querySelector('#sQ'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 300); };
  v.querySelector('#sAllIn')?.addEventListener('click', async () => {
    const rows = shown.filter(it => !it.inStock).map(it => ({ ...it, inStock: true }));
    if (!rows.length) return toast('كل الأصناف المعروضة متوفرة', '');
    try { await S.cat.apply(rows, [], secWorld); toast(`تم تعليم ${rows.length} صنف متوفر`, 'good'); VIEWS.stock(v, true); } catch (x) { toast(errMsg(x), 'bad'); }
  });
  v.querySelector('#sList').onchange = async e => {
    const t = e.target.closest('[data-stock]'); if (!t) return;
    const id = t.dataset.stock, on2 = t.checked;
    t.closest('.prod').classList.toggle('out', !on2);
    try { await S.cat.patch(id, { inStock: on2 }); if (on2) notifyWatchers(S.cat.get(id), 'back'); }
    catch (x) { toast(errMsg(x), 'bad'); t.checked = !on2; }
  };
  v.querySelector('#sList').onclick = e => { const b = e.target.closest('[data-edit]'); if (!b) return; const it = S.cat.get(b.dataset.edit); if (it) productForm(it, v); };
};
function productForm(it, v, preset = {}) {
  const edit = !!it;
  const defSec = S.stockCat && SECS().some(s => s.k === S.stockCat) ? S.stockCat : (S.stockW === 'hall' ? 'food' : 'meat');
  it = it || { name: '', sec: defSec, unit: 'كيلو', price: '', step: 0.5, inStock: true, offer: false, offerPrice: '', desc: '', barcode: '', featured: false, ...preset };
  let newImg = preset.img || null, removeImg = false, lastFile = null;
  const opts = w => SECS().filter(s => s.w === w).map(s => `<option value="${esc(s.k)}" ${s.k === it.sec ? 'selected' : ''}>${esc(s.n)}</option>`).join('');
  const s = sheet(`${sheetHead(edit ? 'تعديل صنف' : 'صنف جديد')}<form id="fP" novalidate>
    <div class="pimg-row"><button type="button" class="pimg" id="pImgBtn">${newImg ? `<img src="${newImg}" alt="">` : it.imgV ? `<span data-thumb="${esc(it.id)}" data-v="${esc(it.imgV)}" class="thumb big"></span>` : `${ic('camera')}<span>صورة الصنف</span>`}</button>
      <div class="pimg-txt"><b>صورة الصنف</b><span class="mute">صوّر واجهة الصنف أو اختر صورة. الصورة بتطلع كاملة بدون قص.</span><button type="button" class="btn sm line" id="pImgWhite" style="margin-top:6px;align-self:flex-start" ${newImg || it.imgV ? '' : 'hidden'}>✨ خلّي الخلفية بيضا</button>${it.imgV ? '<button type="button" class="link" id="pImgDel" style="padding:4px 0;color:var(--red)">إزالة الصورة</button>' : ''}</div></div>
    <input type="file" id="pImgFile" accept="image/*" class="hide">
    <label class="f"><span>اسم الصنف</span><input class="in" name="n" value="${esc(it.name)}" placeholder="مثلاً: لحم غنم بدون عظم"></label>
    <label class="f"><span>الباركود (اختياري)</span><div class="sbar inrow"><input class="in ltr" name="bc" inputmode="numeric" value="${esc(it.barcode)}" placeholder="امسح أو اكتب الباركود"><button type="button" class="icon-btn" id="pScan" aria-label="قراءة باركود">${ic('barcode')}</button></div></label>
    <div class="grid2"><label class="f"><span>القسم</span><select class="in" name="c"><optgroup label="فريش">${opts('fresh')}</optgroup><optgroup label="الصالة">${opts('hall')}</optgroup></select></label>
      <label class="f"><span>الوحدة</span><select class="in" name="u">${UNITS.map(u => `<option ${u === it.unit ? 'selected' : ''}>${esc(u)}</option>`).join('')}</select></label></div>
    <div class="grid2"><label class="f"><span>السعر للوحدة</span><input class="in ltr" name="p" inputmode="decimal" value="${esc(it.price)}"></label>
      <label class="f"><span>أقل زيادة بالكمية</span><select class="in" name="s">${[0.25, 0.5, 1].map(x => `<option value="${x}" ${Number(it.step) === x ? 'selected' : ''}>${x === 0.25 ? 'ربع' : x === 0.5 ? 'نص' : 'واحد'} (${x})</option>`).join('')}</select></label></div>
    <label class="f"><span>وصف قصير (اختياري)</span><input class="in" name="d" value="${esc(it.desc)}" placeholder="مثلاً: طازج يومياً"></label>
    <label class="check"><input type="checkbox" name="i" ${it.inStock ? 'checked' : ''}>متوفر في المخزون</label>
    <label class="check"><input type="checkbox" name="o" ${it.offer || it.offerFrom || it.offerUntil ? 'checked' : ''}>عليه عرض (خصم)</label>
    <div class="${it.offer || it.offerFrom || it.offerUntil ? '' : 'hide'}" id="opWrap"><label class="f"><span>سعر العرض</span><input class="in ltr" name="op" inputmode="decimal" value="${esc(it.offerPrice || '')}"></label>
      <div class="grid2"><label class="f"><span>يبلّش (اختياري)</span><input class="in" type="date" name="of" value="${esc(dayToDate(it.offerFrom))}"></label><label class="f"><span>بيخلص (اختياري)</span><input class="in" type="date" name="ou" value="${esc(dayToDate(it.offerUntil))}"></label></div><p class="mute" id="opPct" style="margin:-6px 0 10px;font-size:13px"></p></div>
    <label class="check"><input type="checkbox" name="f" ${it.featured ? 'checked' : ''}>يطلع بـ«الأكثر طلباً» بالصفحة الرئيسية</label>
    <div class="grid2"><label class="f"><span>المنشأ (اختياري)</span><input class="in" name="og" list="ogL" value="${esc(it.origin || '')}" placeholder="عراقي"><datalist id="ogL"><option>عراقي</option><option>تركي</option><option>إيراني</option><option>سعودي</option><option>أردني</option><option>هندي</option><option>برازيلي</option></datalist></label>
      <label class="f"><span>الوزن/الحجم بالغرام أو مل</span><input class="in ltr" name="wt" inputmode="numeric" value="${esc(it.weight || '')}" placeholder="مثلاً 900"></label></div>
    <div class="grid2"><label class="f"><span>الكمية بالمخزن (اختياري)</span><input class="in ltr" name="qn" inputmode="decimal" value="${it.qty != null ? esc(it.qty) : ''}" placeholder="فاضي = بلا عدّ"></label>
      <label class="f"><span>تاريخ الانتهاء (اختياري)</span><input class="in" type="date" name="ex" value="${esc(dayToDate(it.expiry))}"></label></div>
    ${it.sec === 'meat' || !edit ? `<label class="f"><span>تاريخ الذبح (للحوم)</span><input class="in" type="date" name="sd" value="${esc(dayToDate(it.slaughter))}"></label>` : ''}
    <div class="f"><span>علامات الصحة والحساسية (اختياري)</span><div class="chips" id="ntg">${NUT_TAGS.map(([k, l], i) => `<label class="chip pick ${(Number(it.tags) & (1 << i)) ? 'on' : ''}"><input type="checkbox" name="tg" value="${i}" ${(Number(it.tags) & (1 << i)) ? 'checked' : ''} hidden>${esc(l)}</label>`).join('')}</div></div>
    <label class="f"><span>المكوّنات والقيم الغذائية (اختياري)</span><textarea class="in" name="nu" rows="2" maxlength="200" placeholder="مثلاً: 100 غرام = 350 سعرة · سكر 2غ">${esc(it.nutri || '')}</textarea></label>
    <label class="f"><span>تاريخ الوصول (للخضرة والفواكه)</span><input class="in" type="date" name="ar" value="${esc(dayToDate(it.arrived))}"></label>
    <label class="f" id="optWrap"><span>خيارات للزبون (اختياري)</span><input class="in" name="op2" value="${esc(it.options || '')}" placeholder="${esc(DEFAULT_OPTS.meat)}"><small class="mute" style="display:block;margin-top:4px">كل مجموعة بتنفصل بـ <b>;</b> وكل خيار بـ <b>|</b>. للحوم بيطلع تلقائياً: مفروم، قطع، شرائح، كباب، كامل + مع دهن أو بلا.</small></label>
    <label class="check"><input type="checkbox" name="k" ${it.kit ? 'checked' : ''}>هاد سلة جاهزة بسعر خاص (رمضان، شوي، فطور...)</label>
    <div class="${it.kit ? '' : 'hide'}" id="kitWrap"><label class="f"><span>شو بالسلة (كل صنف بسطر)</span><textarea class="in" name="kt" rows="4" placeholder="رز 5 كغ&#10;زيت 1 لتر × 2&#10;سكر 2 كغ">${esc(it.kit || '')}</textarea></label></div>
    <div class="err" id="pErr"></div>
    <button class="btn full">${ic('check')} حفظ</button>
    ${edit ? `<button type="button" class="btn line full" id="pDel" style="margin-top:8px;color:var(--red)">${ic('trash')} حذف الصنف</button>` : ''}</form>`);
  const f = s.el.querySelector('#fP');
  f.querySelector('#ntg')?.addEventListener('change', e => { const l = e.target.closest('label'); if (l) l.classList.toggle('on', e.target.checked); });
  loadThumbs(s.el);
  const imgBtn = s.el.querySelector('#pImgBtn'), imgFile = s.el.querySelector('#pImgFile');
  imgBtn.onclick = () => imgFile.click();
  imgFile.onchange = async () => {
    const fl = imgFile.files && imgFile.files[0]; if (!fl) return;
    imgBtn.innerHTML = '<div class="spin" style="margin:0"></div>';
    try { newImg = await squareImage(fl); removeImg = false; imgBtn.innerHTML = `<img src="${newImg}" alt="">`; lastFile = fl; const wb = s.el.querySelector('#pImgWhite'); if (wb) wb.hidden = false; }
    catch (e) { imgBtn.innerHTML = `${ic('camera')}<span>تعذّرت قراءة الصورة</span>`; }
    imgFile.value = '';
  };
  // صورة الصنف على خلفية بيضا: نفس أداة «وصلنا جديد»، بتشتغل عالتلفون وبلا نت زيادة
  s.el.querySelector('#pImgWhite')?.addEventListener('click', async e => {
    const b = e.currentTarget, el = imgBtn.querySelector('img'); if (!el || b.disabled) return toast('اختار صورة أول', 'bad');
    b.disabled = true; const txt = b.textContent; b.textContent = 'عم شيل الخلفية…';
    try {
      // إذا الصورة لسا مختارة هلّق، منشتغل عالأصل بدقته الكاملة (أدق بكتير من النسخة الصغيرة)
      let c0 = lastFile ? await fileCanvas(lastFile, 2000).catch(() => null) : null;
      if (!c0) { if (!el.complete) await new Promise(r => { el.onload = r; el.onerror = r; }); c0 = document.createElement('canvas'); c0.width = el.naturalWidth; c0.height = el.naturalHeight; c0.getContext('2d').drawImage(el, 0, 0); }
      const w = await cutOutWhite(c0); if (!w) throw new Error('NOOBJ');
      let out = '', px = 480, q = 0.85;
      for (let t = 0; t < 8; t++) { const c = document.createElement('canvas'); c.width = c.height = px; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(w, 0, 0, px, px); out = c.toDataURL('image/jpeg', q); if (out.length < 90000) break; if (q > 0.55) q -= 0.08; else px = Math.round(px * 0.88); }
      newImg = out; removeImg = false; imgBtn.innerHTML = `<img src="${newImg}" alt="">`; toast('صارت الخلفية بيضا ✓ اكبس «حفظ»', 'good');
    } catch (x) { toast(x && x.message === 'NOOBJ' ? 'ما قدرت لاقي الصنف بالصورة، جرّب صورة أوضح' : bgWhy(x), 'bad'); }
    b.disabled = false; b.textContent = txt;
  });
  s.el.querySelector('#pImgDel')?.addEventListener('click', e => { removeImg = true; newImg = null; imgBtn.innerHTML = `${ic('camera')}<span>صورة الصنف</span>`; e.target.remove(); });
  s.el.querySelector('#pScan').onclick = () => scanSheet('اقرأ باركود الصنف', code => { f.bc.value = code; });
  f.u.onchange = () => { f.s.value = f.u.value === 'كيلو' ? '0.5' : '1'; };
  const pct = () => { const p = parseAmount(f.p.value), o = parseAmount(f.op.value); s.el.querySelector('#opPct').textContent = p > 0 && o > 0 && o < p ? `نسبة الخصم: ${Math.round((1 - o / p) * 100)}%` : ''; };
  f.o.onchange = () => { s.el.querySelector('#opWrap').classList.toggle('hide', !f.o.checked); pct(); };
  f.op.oninput = pct; f.p.oninput = pct; pct();
  f.k.onchange = () => s.el.querySelector('#kitWrap').classList.toggle('hide', !f.k.checked);
  f.onsubmit = async e => {
    e.preventDefault();
    const err = f.querySelector('#pErr');
    const data = { ...(edit ? it : {}), name: f.n.value.trim(), barcode: latin(f.bc.value).replace(/\s/g, ''), sec: f.c.value, unit: f.u.value, price: parseAmount(f.p.value), step: Number(f.s.value) || 1, desc: f.d.value.trim(), inStock: f.i.checked, offer: f.o.checked, offerPrice: f.o.checked ? parseAmount(f.op.value) : 0, featured: f.f.checked };
    if (!data.name) return err.textContent = 'يرجى إدخال اسم الصنف';
    if (!(data.price > 0)) return err.textContent = 'يرجى إدخال سعر صحيح';
    if (data.offer && !(data.offerPrice > 0 && data.offerPrice < data.price)) return err.textContent = 'سعر العرض يجب أن يكون أقل من السعر الأصلي';
    if (data.barcode) { const dup = S.cat.byBarcode(data.barcode); if (dup && dup.id !== it.id) return err.textContent = `هالباركود مستعمل لـ«${dup.name}»`; }
    data.origin = f.og.value.trim().slice(0, 30); data.weight = parseAmount(f.wt.value) || 0;
    data.qty = f.qn.value.trim() === '' ? null : Math.max(0, parseAmount(f.qn.value) || 0); if (data.qty === 0) data.inStock = false;
    data.expiry = dateToDay(f.ex.value); if (f.sd) data.slaughter = dateToDay(f.sd.value);
    data.offerFrom = f.o.checked ? dateToDay(f.of.value) : 0; data.offerUntil = f.o.checked ? dateToDay(f.ou.value) : 0;
    data.tags = [...f.querySelectorAll('[name=tg]:checked')].reduce((a, c) => a | (1 << Number(c.value)), 0);
    data.nutri = f.nu.value.trim().slice(0, 200); data.arrived = dateToDay(f.ar.value);
    data.options = f.op2.value.trim().replace(/\s*([|;])\s*/g, '$1').slice(0, 160);
    data.kit = f.k.checked ? f.kt.value.trim().slice(0, 400) : '';
    if (f.k.checked && !data.kit) return err.textContent = 'اكتب شو بالسلة';
    if (!edit) data.created = dayNum();
    const id = edit ? it.id : newItemId();
    data.id = id;
    const was = edit ? S.cat.get(id) : null;
    const btn = f.querySelector('button.btn.full'); btn.disabled = true;
    try {
      if (newImg) { const ver = Date.now(); await setDoc(doc(db, 'productImages', id), { img: newImg, v: ver }); data.imgV = ver; IMG_CACHE[id + ':' + ver] = newImg; }
      if (removeImg) { data.imgV = null; deleteDoc(doc(db, 'productImages', id)).catch(() => {}); }
      await S.cat.apply([data], [], secWorld);
      audit(edit ? 'تعديل صنف' : 'صنف جديد', data.name, was && was.price !== data.price ? `السعر ${num(was.price)} ← ${num(data.price)}` : was && (was.offerPrice || 0) !== (data.offerPrice || 0) ? `العرض ${num(was.offerPrice || 0)} ← ${num(data.offerPrice || 0)}` : '');
      if (was && data.inStock && !was.inStock) notifyWatchers({ ...was, ...data }, 'back');
      else if (was && data.inStock && priceOf(data) < priceOf(was)) notifyWatchers({ ...was, ...data }, 'price');
      s.close(); toast('تم الحفظ', 'good'); if (v) VIEWS.stock(v, true);
      if (preset.onSaved) preset.onSaved(data);
    } catch (x) { err.textContent = errMsg(x); btn.disabled = false; }
  };
  f.querySelector('#pDel')?.addEventListener('click', async () => {
    if (!(await ask(`حذف «${it.name}»؟`, 'حذف'))) return;
    try { await S.cat.apply([], [it], secWorld); audit('حذف صنف', it.name, ''); if (it.imgV) deleteDoc(doc(db, 'productImages', it.id)).catch(() => {}); s.close(); toast('تم حذف الصنف', 'good'); if (v) VIEWS.stock(v, true); } catch (x) { toast(errMsg(x), 'bad'); }
  });
}

/* ---------------- products import from Excel (آلاف الأصناف دفعة وحدة) ---------------- */
const newId = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
// أسماء الأقسام متل ما بتنكتب بالإكسل (الملحمة، الدلي، الخضرة...)
const SEC_ALIAS = { 'ملحمه': 'meat', 'قصابه': 'meat', 'لحوم': 'meat', 'لحم': 'meat', 'دواجن': 'meat', 'لحوم ودواجن': 'meat', 'اسماك': 'meat', 'دلي': 'deli', 'ديلي': 'deli', 'اجبان': 'deli', 'البان واجبان': 'deli', 'اجبان والبان': 'deli', 'خضار': 'veg', 'خضره': 'veg', 'خضروات': 'veg', 'فواكه': 'veg', 'خضار وفواكه': 'veg', 'كرزات': 'nuts', 'مكسرات': 'nuts', 'حلويات': 'sweets', 'منظفات': 'clean', 'غذائيه': 'food', 'مواد غذائيه': 'food' };
function guessSec(s, name) {
  const direct = secKeyFromName(S.catalog, s); if (direct) return direct;
  const t = norm(s).replace(/^ال/, '').replace(/ ال/g, ' ');
  if (t && SEC_ALIAS[t] && secByKey(S.catalog, SEC_ALIAS[t])) return SEC_ALIAS[t];
  // القسم المكتوب بالملف أهم من اسم المادة (مرتديلا لحم بقسم الدلي بتضل بالدلي)
  return (t && guessSecText(norm(s))) || guessSecText(norm(name));
}
function guessSecText(n) {
  if (!n) return '';
  // مواد معلبة أو مصنّعة اسمها فيه خضرة أو فواكه (معجون طماطم، عصير برتقال) بتروح للغذائية
  if (/معجون|صلصه|معلب|مخلل|كاتشب|مربى|عصير|شراب|نكهه|بودره|مجفف/.test(n)) return 'food';
  if (/لحم|دجاج|ذبيح|غنم|بقر|عجل|سمك|كبد|قيم|كباب|ستيك|meat|chicken/.test(n)) return 'meat';
  if (/كرز|مكسر|فستق|لوز|كاجو|بندق|بزر|جوز|nut/.test(n)) return 'nuts';
  if (/ديلي|دلي|جبن|جبنه|لبنه|قيمر|زيتون|مرتديلا|بسطرم|deli|cheese/.test(n)) return 'deli';
  if (/خضار|خضر|فواكه|فاكه|طماط|خيار|بطاط|بصل|موز|تفاح|برتقال|رمان|عنب|ليمون|بطيخ|ركي|خس|جزر|باذنجان|فلفل|كوسا|بقدونس|نعناع|كرفس|ثوم|فطر|مشمش|خوخ|كيوي|اناناس|فراوله|veg|fruit/.test(n)) return 'veg';
  if (/حلو|شوكولا|شوكلت|بسكويت|كيك|سكاكر|حلقوم|ويفر|علك|جالكسي|candy|choco|biscuit|sweet/.test(n)) return 'sweets';
  if (/منظف|صابون|شامبو|مسحوق|كلور|معقم|مناديل|ورق|فيري|تايد|clean|soap|detergent|tissue/.test(n)) return 'clean';
  if (/غذا|رز|سكر|زيت|معلب|طحين|شاي|حليب|معكرون|عدس|بقول|تونه|صلصه|ملح|بهار|قهوه|مشروب|عصير|مياه|ماء|بيبسي|كولا|سفن اب|ميرندا|خبز|صمون|معجنات|البان|لبن|زبده|بيض|مربى|عسل|food|rice|oil|sugar|drink|juice|water|bread/.test(n)) return 'food';
  return '';
}
function guessUnit(s) {
  const n = norm(s);
  if (!n) return '';
  if (/كيلو|كغم|كغ|kg|كيلوغرام/.test(n)) return 'كيلو';
  if (/قطع|حبه|عدد|pcs|piece/.test(n)) return 'قطعة';
  if (/علب|box|can/.test(n)) return 'علبة';
  if (/كيس|bag/.test(n)) return 'كيس';
  if (/حزم|ربط|bunch/.test(n)) return 'حزمة';
  if (/باكيت|باكت|pack/.test(n)) return 'باكيت';
  if (/كرتون|carton/.test(n)) return 'كرتونة';
  if (/لتر|liter|litre/.test(n)) return 'لتر';
  return UNITS.find(u => norm(u) === n) || '';
}
// تحديث 24: العواميد بتنعرف لحالها (سعر البيع مش الشراء) وفيك تغيّرها قبل الاستيراد
const IMP_COLS = [['n', 'اسم المادة'], ['b', 'كود المادة أو الباركود'], ['p', 'سعر البيع'], ['o', 'سعر العرض'], ['c', 'القسم'], ['u', 'الوحدة']];
const IMP_NOT_PRICE = /عرض|شراء|كلفه|تكلفه|جمله|قديم|ربح|خصم|cost|purchase|buy|wholesale|offer|old|profit/;
const IMP_RULES = {
  n: [h => /^(ال)?اسم/.test(h) && !/مورد|شركه|زبون|عميل|قسم|فئه/.test(h), h => /اسم|صنف|ماده|منتج|بيان|وصف|name|item|product|desc/.test(h) && !/كود|رقم|باركود|code|no\b|قسم|فئه|سعر|price|عدد|كميه|وحده/.test(h)],
  b: [h => /باركود|barcode|ean|upc|gtin/.test(h), h => /^(ال)?(كود|code|رمز)$/.test(h), h => /كود|code|رمز/.test(h) && !/مورد|قسم|فئه|مجموعه/.test(h), h => /^(ال)?رقم (ال)?(ماده|صنف|منتج)/.test(h)],
  p: [h => /(سعر|price)?.*(بيع|مستهلك|مفرد|تجزئه|retail|sale|sell|consumer)/.test(h) && !/عرض|شراء|جمله|offer|cost|purchase|wholesale/.test(h), h => /سعر|price/.test(h) && !IMP_NOT_PRICE.test(h)],
  o: [h => /(سعر|price).*(عرض|offer)|^(ال)?عرض$|offer/.test(h), h => /تخفيض|بعد الخصم|sale price/.test(h)],
  c: [h => /قسم|فئه|تصنيف|مجموعه|category|section|group|dept/.test(h), h => /^(ال)?نوع$|^cat$/.test(h)],
  u: [h => /وحده|unit|uom/.test(h)]
};
function importHeader(rows) {
  // أول 10 صفوف: منلاقي الصف اللي فيه أسماء العواميد (أحياناً فوقه عنوان التقرير)
  let best = -1, bestScore = 0;
  for (let i = 0; i < Math.min(10, rows.length); i++) {
    const h = rows[i].map(x => norm(String(x ?? '')));
    const sc = Object.values(IMP_RULES).filter(rs => h.some(x => x && rs.some(r => r(x)))).length;
    if (sc > bestScore) { bestScore = sc; best = i; }
  }
  return bestScore >= 2 ? best : -1;
}
function guessImportCols(h) {
  const used = new Set(), out = {};
  for (const k of ['b', 'p', 'o', 'n', 'c', 'u']) {
    out[k] = -1;
    for (const r of IMP_RULES[k]) { const i = h.findIndex((x, j) => x && !used.has(j) && r(x)); if (i >= 0) { out[k] = i; used.add(i); break; } }
  }
  return out;
}
function readImportSheet(raw) {
  const rows = raw.filter(r => r && r.some(x => String(x ?? '').trim()));
  if (!rows.length) return null;
  const hi = importHeader(rows), width = Math.max(...rows.slice(0, 50).map(r => r.length));
  if (hi < 0) {
    // ملف بلا أسماء عواميد: نفس ترتيب النموذج
    const heads = Array.from({ length: width }, (_, i) => `العمود ${i + 1}`);
    return { heads, data: rows, cols: { n: 0, b: width > 1 ? 1 : -1, c: width > 2 ? 2 : -1, u: width > 3 ? 3 : -1, p: width > 4 ? 4 : -1, o: width > 5 ? 5 : -1 } };
  }
  const heads = Array.from({ length: width }, (_, i) => String(rows[hi][i] ?? '').trim() || `العمود ${i + 1}`);
  return { heads, data: rows.slice(hi + 1), cols: guessImportCols(heads.map(norm)) };
}
function mapProductRows(data, cols, defSec = '', allSec = '') {
  const cell = (r, k) => cols[k] >= 0 ? r[cols[k]] : '';
  return data.map(r => {
    const name = String(cell(r, 'n') ?? '').replace(/\s+/g, ' ').trim().slice(0, 120);
    const price = parseAmount(String(cell(r, 'p') ?? '')), offerPrice = parseAmount(String(cell(r, 'o') ?? ''));
    const raw = latin(String(cell(r, 'b') ?? '')).trim(), bc = raw.replace(/\s|\.0+$/g, '');
    let sec = allSec || guessSec(cell(r, 'c') ?? '', name), guessed = false;
    if (!sec && defSec) { sec = defSec; guessed = true; }
    return { name, barcode: /^[0-9A-Za-z-]{3,40}$/.test(bc) ? bc : '', sci: /^\d(\.\d+)?e\+\d+$/i.test(bc), sec, guessed, unit: guessUnit(cell(r, 'u') ?? '') || 'قطعة', price: price > 0 ? price : 0, offerPrice: offerPrice > 0 ? offerPrice : 0 };
  }).filter(p => p.name && !/^(المجموع|الاجمالي|total)/.test(norm(p.name)));
}
async function productImport(v) {
  const secList = SECS().map(x => x.n).join('، ');
  const s = sheet(`${sheetHead('استيراد الأصناف من Excel')}
    <p class="mute" style="margin:-4px 0 10px">ارفع ملف Excel أو CSV من برنامجك. البرنامج بيعرف العواميد لحاله: <b>كود المادة (أو الباركود)، اسم المادة، سعر البيع أو المستهلك</b>، وإذا موجودين: سعر العرض، القسم، الوحدة. قبل ما يستورد بيوريك شو اختار، وفيك تغيّر. الأقسام: ${esc(secList)}.</p>
    <button class="btn sm line" id="piTpl" style="margin-bottom:10px">${ic('download')} تنزيل نموذج فارغ</button>
    <input type="file" id="piFile" class="hide" accept=".xlsx,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv">
    <button class="btn ghost full" id="piPick">${ic('upload')} اختيار الملف</button>
    <label class="check"><input type="checkbox" id="piUpd" checked>تحديث السعر للأصناف الموجودة (بنفس الكود أو الاسم)</label>
    <div id="piPrev"></div>`);
  const q = id => s.el.querySelector('#' + id);
  q('piTpl').onclick = () => downloadText(['الاسم,الباركود,القسم,الوحدة,سعر البيع,سعر العرض', 'لحم غنم,1001,لحوم,كيلو,22000,', 'فستق حلبي,1002,كرزات,كيلو,18000,16000', 'جبن عكاوي,1003,دلي,كيلو,9000,', 'رز بسمتي 5 كغم,6281000000001,غذائية,كيس,14000,', 'شوكولاتة جالكسي,5000159407236,حلويات,قطعة,1000,750', 'سائل جلي فيري 1 لتر,8001090000000,منظفات,علبة,3500,'].join('\r\n'), 'AL-MAYA-products.csv');
  q('piPick').onclick = () => q('piFile').click();
  q('piFile').onchange = async () => {
    const file = q('piFile').files[0]; if (!file) return;
    const prev = q('piPrev'); prev.innerHTML = '<div class="spin"></div>';
    let sh;
    try { sh = readImportSheet(await readSheet(file)); await S.cat.ensureAll(); }
    catch (x) { prev.innerHTML = '<p class="err">تعذّرت قراءة الملف. تأكد أنه ملف Excel (.xlsx) أو CSV.</p>'; return; }
    q('piFile').value = '';
    if (!sh || !sh.data.length) { prev.innerHTML = '<p class="err">الملف فاضي</p>'; return; }
    const cols = { ...sh.cols }, secs = SECS();
    let defSec = '', allSec = '';
    const all = S.cat.list(), byName = new Map(all.map(it => [norm(it.name), it])), byBc = new Map(all.filter(it => it.barcode).map(it => [it.barcode, it]));
    const match = p => (p.barcode && byBc.get(p.barcode)) || byName.get(norm(p.name));
    const sample = i => { for (const r of sh.data.slice(0, 20)) { const t = String(r[i] ?? '').trim(); if (t) return t.length > 18 ? t.slice(0, 18) + '…' : t; } return ''; };
    const colSel = (k, l) => `<label class="f impc"><span>${l}</span><select class="in" data-col="${k}"><option value="-1">— ما في —</option>${sh.heads.map((h, i) => `<option value="${i}" ${cols[k] === i ? 'selected' : ''}>${esc(h)}${sample(i) ? ` (${esc(sample(i))})` : ''}</option>`).join('')}</select></label>`;
    let ok = [];
    const draw = () => {
      let list = mapProductRows(sh.data, cols, defSec, allSec);
      const seen = new Set(); list = list.filter(p => { const k = p.barcode || norm(p.name); if (seen.has(k)) return false; seen.add(k); return true; });
      ok = list.filter(p => p.sec && p.price > 0);
      const noPrice = list.filter(p => !(p.price > 0)), noSec = list.filter(p => p.price > 0 && !p.sec), guessed = ok.filter(p => p.guessed).length, sci = list.filter(p => p.sci).length;
      const nNew = ok.filter(p => !match(p)).length, noBc = ok.filter(p => !p.barcode).length;
      const pHead = cols.p >= 0 ? norm(sh.heads[cols.p]) : '';
      q('piRes').innerHTML = `<div class="tiles t3" style="margin-top:12px"><div class="tile"><small>رح يستورد</small><b>${ok.length}</b></div><div class="tile"><small>جديد</small><b>${nNew}</b></div><div class="tile"><small>موجود</small><b>${ok.length - nNew}</b></div></div>
        ${cols.p < 0 ? '<p class="err">اختار عمود «سعر البيع» من فوق</p>' : IMP_NOT_PRICE.test(pHead) ? `<p class="err">انتبه: عمود السعر المختار «${esc(sh.heads[cols.p])}» شكله مش سعر البيع. تأكد قبل ما تكمّل.</p>` : ''}
        ${cols.n < 0 ? '<p class="err">اختار عمود «اسم المادة» من فوق</p>' : ''}
        ${noPrice.length ? `<p class="mute" style="font-size:13px">${noPrice.length} مادة بلا سعر ما رح تنستورد: ${esc(noPrice.slice(0, 4).map(p => p.name).join('، '))}${noPrice.length > 4 ? '...' : ''}</p>` : ''}
        ${noSec.length ? `<p class="err" style="font-size:13px">${noSec.length} مادة ما عرفت قسمها وما رح تنستورد: ${esc(noSec.slice(0, 4).map(p => p.name).join('، '))}${noSec.length > 4 ? '...' : ''}. اختار إلها قسم من فوق.</p>` : ''}
        ${guessed ? `<p class="mute" style="font-size:13px">${guessed} مادة ما عرفت قسمها، رح تنحط بـ«${esc(secName(defSec))}». فيك تنقلها بعدين من المخزون.</p>` : ''}
        ${noBc ? `<p class="mute" style="font-size:13px">${noBc} مادة بلا كود. صورة هيك مادة لازم يكون اسمها نفس اسم المادة بالزبط.</p>` : ''}
        ${sci ? `<p class="err">${sci} كود مكتوب بالإكسل بشكل مختصر (مثل 6.28E+12) وضاع. بالإكسل: حدّد عمود الكود ← تنسيق الخلايا ← رقم بلا فواصل، واحفظ مرة تانية.</p>` : ''}
        ${ok.length ? `<table class="t"><thead><tr><th>المادة</th><th>القسم</th><th>الكود</th><th>السعر</th></tr></thead><tbody>${ok.slice(0, 8).map(p => `<tr><td>${esc(p.name)}</td><td>${esc(secName(p.sec))}${p.guessed ? ' ؟' : ''}</td><td class="ltr" style="font-size:12px">${esc(p.barcode || '—')}</td><td class="n">${esc(num(p.price))}${p.offerPrice > 0 && p.offerPrice < p.price ? `<br><small style="color:var(--red)">${esc(num(p.offerPrice))}</small>` : ''}</td></tr>`).join('')}</tbody></table>
        ${ok.length > 8 ? `<p class="mute" style="font-size:13px">و ${ok.length - 8} مادة تانية</p>` : ''}
        <button class="btn full" id="piGo">${ic('check')} استيراد ${ok.length} مادة</button><div class="vprog hide" id="piBar"><i></i></div>` : '<p class="err">ما في ولا مادة صالحة. تأكد من عواميد الاسم والسعر.</p>'}`;
      q('piGo')?.addEventListener('click', go);
    };
    prev.innerHTML = `<div class="impbox"><b>العواميد اللي اختارها البرنامج</b><span class="mute">${sh.data.length} سطر · <span class="ltr">${esc(file.name)}</span></span>
      <div class="grid2">${IMP_COLS.map(([k, l]) => colSel(k, l)).join('')}</div>
      <label class="f"><span>قسم المواد</span><select class="in" id="piAll"><option value="">كل مادة حسب اسمها (تلقائي)</option>${secs.map(x => `<option value="${esc(x.k)}">كل الملف بقسم «${esc(x.n)}»</option>`).join('')}</select></label>
      <label class="f" id="piDefW"><span>المواد اللي ما بيعرف قسمها</span><select class="in" id="piDef"><option value="">ما تستوردها</option>${secs.map(x => `<option value="${esc(x.k)}">حطها بـ«${esc(x.n)}»</option>`).join('')}</select></label></div><div id="piRes"></div>`;
    prev.querySelectorAll('[data-col]').forEach(sel => sel.onchange = () => {
      const k = sel.dataset.col, i = Number(sel.value);
      // نفس العمود ما بينفع يكون لشغلتين
      if (i >= 0) for (const kk in cols) if (kk !== k && cols[kk] === i) { cols[kk] = -1; const o = prev.querySelector(`[data-col="${kk}"]`); if (o) o.value = '-1'; }
      cols[k] = i; draw();
    });
    q('piDef').onchange = e => { defSec = e.target.value; draw(); };
    q('piAll').onchange = e => { allSec = e.target.value; q('piDefW').classList.toggle('hide', !!allSec); draw(); };
    async function go() {
      const upd = q('piUpd').checked;
      q('piGo').disabled = true; q('piBar').classList.remove('hide');
      try {
        let added = 0, changed = 0; const rows = [];
        ok.forEach(p => {
          const cur = match(p), offer = p.offerPrice > 0 && p.offerPrice < p.price;
          if (!cur) { rows.push({ id: newItemId(), name: p.name, barcode: p.barcode, sec: p.sec, unit: p.unit, price: p.price, step: p.unit === 'كيلو' ? 0.5 : 1, inStock: true, offer, offerPrice: offer ? p.offerPrice : 0, desc: '', featured: false }); added++; }
          else if (upd) {
            // المادة الموجودة: منغيّر السعر، والقسم بس إذا الملف فيه عمود قسم واضح
            const sec = allSec || (cols.c >= 0 && !p.guessed && p.sec ? p.sec : cur.sec), unit = cols.u >= 0 ? p.unit : cur.unit;
            rows.push({ ...cur, sec, unit, price: p.price, barcode: p.barcode || cur.barcode, ...(offer ? { offer: true, offerPrice: p.offerPrice } : cols.o >= 0 && cur.offer ? { offer: false, offerPrice: 0 } : {}) }); changed++;
          }
        });
        // دفعات من 1500 صنف كرمال ما يعلق التلفون
        for (let i = 0; i < rows.length; i += 1500) {
          await S.cat.apply(rows.slice(i, i + 1500), [], secWorld);
          q('piBar').firstElementChild.style.width = Math.round(Math.min(1, (i + 1500) / rows.length) * 100) + '%';
        }
        audit('استيراد Excel', file.name, `${added} جديد · ${changed} تحديث`);
        s.close(); toast(`تمت إضافة ${added} مادة${changed ? ` وتحديث ${changed}` : ''}`, 'good'); VIEWS.stock(v, true);
      } catch (x) { toast(errMsg(x), 'bad'); q('piGo').disabled = false; }
    }
    draw();
  };
}

/* ---------------- customer page settings ---------------- */
function pageSettings(v) {
  const cat = S.catalog || catalogOf();
  let pays = [...(cat.payments || PAYMENTS)];
  const thanks = (cat.thanks && cat.thanks.length ? cat.thanks : (window.ALMAYA_THANKS || [])).join('\n');
  const hrs = cat.hours || { from: 8, to: 24 };
  const hOpt = (sel, from) => Array.from({ length: 25 }, (_, h) => h).filter(h => from ? h < 24 : h > 0).map(h => `<option value="${h}" ${h === sel ? 'selected' : ''}>${h === 24 ? '12 منتصف الليل' : h === 0 ? '12 منتصف الليل' : h === 12 ? '12 ظهراً' : h < 12 ? h + ' صباحاً' : (h - 12) + ' مساءً'}</option>`).join('');
  const sNow = window.AlmayaSeason ? window.AlmayaSeason.get({ on: true, shift: cat.seasonShift || 0 }) : null;
  const s = sheet(`${sheetHead('إعدادات صفحة الزبائن')}<form id="fPS">
    <label class="f"><span>رسالة تظهر للزبائن أعلى الصفحة (اختياري)</span><input class="in" name="n" value="${esc(cat.notice)}" placeholder="مثلاً: التوصيل خلال ساعة داخل المنطقة"></label>
    <p class="fsec">${ic('clock')} أوقات التوصيل</p>
    <div class="row"><label class="f"><span>من الساعة</span><select class="in" name="hf">${hOpt(hrs.from, true)}</select></label><label class="f"><span>إلى الساعة</span><select class="in" name="ht">${hOpt(hrs.to, false)}</select></label></div>
    <p class="mute" style="font-size:13px;margin:-6px 0 12px">خارج هذه الأوقات يستطيع الزبون الطلب، ويظهر له أن التجهيز يبدأ الساعة ${hrs.from} صباحاً ويُعلَّم طلبه «طلب مسبق».</p>
    <p class="fsec">طرق الدفع</p><div class="chips" id="pyL"></div>
    <div class="row" style="margin:10px 0 14px"><input class="in" id="pyN" placeholder="طريقة دفع جديدة"><button type="button" class="btn sm line" id="pyA" style="flex:none">${ic('plus')} إضافة</button></div>
    <p class="fsec">${ic('wa')} رقم واتساب الإدارة (لفرص الاستثمار)</p>
    <label class="f"><input class="in ltr" name="wa" inputmode="tel" value="${esc(cat.waNumber || '')}" placeholder="07xxxxxxxxx"></label>
    <p class="fsec">${ic('share')} حسابات المايا (تطلع تحت كل صفحة للزبائن)</p>
    <label class="f"><span>انستغرام</span><input class="in ltr" name="ig" value="${esc(cat.social.instagram || '')}" placeholder="https://www.instagram.com/..."></label>
    <label class="f"><span>تيك توك</span><input class="in ltr" name="tt" value="${esc(cat.social.tiktok || '')}" placeholder="https://www.tiktok.com/@..."></label>
    <label class="f"><span>فيسبوك (اختياري)</span><input class="in ltr" name="fb" value="${esc(cat.social.facebook || '')}" placeholder="https://www.facebook.com/..."></label>
    <p class="fsec">${ic('store')} عن المايا (صفحة «عن المايا» وزر واتساب)</p>
    <label class="f"><span>العنوان</span><input class="in" name="abA" value="${esc((cat.about || {}).address || '')}" placeholder="مثلاً: البصرة، الجزائر، قرب ساحة..."></label>
    <label class="f"><span>رابط الموقع على خرائط Google</span><input class="in ltr" name="abM" value="${esc((cat.about || {}).map || '')}" placeholder="https://maps.app.goo.gl/..."></label>
    <div class="grid2"><label class="f"><span>هاتف المايا</span><input class="in ltr" name="abP" value="${esc((cat.about || {}).phone || '')}" placeholder="07xx..."></label><label class="f"><span>أوقات الدوام (نص)</span><input class="in" name="abH" value="${esc((cat.about || {}).hours || '')}" placeholder="كل يوم 8 الصبح - 12 بالليل"></label></div>
    <label class="f"><span>نبذة قصيرة</span><input class="in" name="abT" value="${esc((cat.about || {}).text || '')}" placeholder="هايبر ماركت المايا: فريش طازة كل يوم..."></label>
    <p class="fsec">${ic('file')} المعلومات القانونية والسياسات</p>
    <p class="mute" style="font-size:13px;margin:-4px 0 10px">بتطلع بصفحة «عن المايا» وبصفحة السياسات. نص السياسات نموذج عام، راجعوه مع محامي قبل ما تنشروا رابط الزبائن.</p>
    <label class="f"><span>الاسم الرسمي للشركة</span><input class="in" name="lgN" maxlength="100" value="${esc((cat.legal || {}).name || '')}" placeholder="المايا هايبر ماركت (AL-MAYA Hyper Market)"></label>
    <div class="grid2"><label class="f"><span>رقم السجل التجاري</span><input class="in ltr" name="lgC" maxlength="40" value="${esc((cat.legal || {}).cr || '')}"></label><label class="f"><span>رقم ترخيص التجارة الإلكترونية</span><input class="in ltr" name="lgL" maxlength="40" value="${esc((cat.legal || {}).lic || '')}" placeholder="من وزارة التجارة"></label></div>
    <label class="f"><span>بريد التواصل (اختياري)</span><input class="in ltr" name="lgE" type="email" maxlength="80" value="${esc((cat.legal || {}).email || '')}"></label>
    <div class="grid2"><label class="f"><span>إرجاع المغلّف خلال (أيام)</span><input class="in ltr" name="lgR" inputmode="numeric" value="${esc((cat.legal || {}).retDays ?? 3)}"></label><label class="f"><span>تبليغ مشكلة الفريش خلال (ساعات)</span><input class="in ltr" name="lgF" inputmode="numeric" value="${esc((cat.legal || {}).freshHours ?? 24)}"></label></div>
    <label class="f"><span>زيادة على سياسة الخصوصية (اختياري)</span><textarea class="in" name="lgX1" rows="2" maxlength="1500">${esc(((cat.legal || {}).extra || {}).privacy || '')}</textarea></label>
    <label class="f"><span>زيادة على شروط البيع (اختياري)</span><textarea class="in" name="lgX2" rows="2" maxlength="1500">${esc(((cat.legal || {}).extra || {}).terms || '')}</textarea></label>
    <label class="f"><span>زيادة على سياسة الإرجاع (اختياري)</span><textarea class="in" name="lgX3" rows="2" maxlength="1500">${esc(((cat.legal || {}).extra || {}).returns || '')}</textarea></label>
    <div class="polink"><span>رابط سياسة الخصوصية (لـ Google Play):</span><b class="ltr" id="polUrl">${esc(siteBase() + 'privacy.html')}</b><button type="button" class="btn sm line" id="polCp">${ic('share')} نسخ</button></div>
    <p class="fsec">${ic('pin')} مناطق التوصيل والرسوم</p>
    <label class="f"><span>كل منطقة بسطر: الاسم = الرسوم. إذا عبّيتها، الزبون بيختار منطقته وبيعرف الرسوم دغري، والطلب بيبلّش تجهيز بلا انتظار موافقة.</span><textarea class="in" name="ar" rows="4" placeholder="المنصور = 2000&#10;الجادرية = 3000&#10;قريب من المايا = 0">${esc((cat.areas || []).map(a => `${a.n} = ${a.fee}`).join('\n'))}</textarea></label>
    <label class="f"><span>أوقات التوصيل اللي بيختار منها الزبون (كل وقت بسطر)</span><textarea class="in" name="sl" rows="3" placeholder="بأقرب وقت&#10;الصبح (9 - 12)">${esc((cat.slots || []).join('\n'))}</textarea></label>
    <p class="fsec">${ic('coin')} الدفع بالتحويل</p>
    <label class="f"><span>كل حساب بسطر: الاسم | الرقم | اسم صاحب الحساب. بيطلع للزبون كطريقة دفع، وبيرفع صورة الإيصال.</span><textarea class="in" name="pa" rows="3" placeholder="زين كاش | 07801234567 | شركة المايا&#10;مصرف الأول | 1234 5678 | AL-MAYA">${esc((cat.payAccounts || []).map(a => [a.n, a.acc, a.name].filter(Boolean).join(' | ')).join('\n'))}</textarea></label>
    <p class="fsec">${ic('truck')} الطلب والتوصيل</p>
    <div class="grid2"><label class="f"><span>توصيل مجاني فوق (0 = بلا)</span><input class="in ltr" name="fo" inputmode="numeric" value="${esc(cat.freeOver || 0)}"></label><label class="f"><span>الحد الأدنى للطلب (0 = بلا)</span><input class="in ltr" name="mo" inputmode="numeric" value="${esc(cat.minOrder || 0)}"></label></div>
    <label class="check" style="margin-top:0"><input type="checkbox" name="pk" ${cat.pickup !== false ? 'checked' : ''}>خيار «استلام من المحل» للزبون</label>
    <p class="fsec">${ic('gift')} هدية عيد الميلاد</p>
    <label class="check" style="margin-top:0"><input type="checkbox" name="bdOn" ${cat.bday && cat.bday.on ? 'checked' : ''}>الزبون بيحط تاريخ ميلاده، وبيومه بيطلعله كود هدية</label>
    <div class="grid2"><label class="f"><span>كود الخصم (لازم يكون موجود بـ«أكواد الخصم»)</span><input class="in ltr" name="bdCode" maxlength="20" style="text-transform:uppercase" value="${esc((cat.bday && cat.bday.code) || '')}" placeholder="BIRTHDAY"></label><label class="f"><span>شو الهدية (بتطلع للزبون)</span><input class="in" name="bdTxt" maxlength="40" value="${esc((cat.bday && cat.bday.txt) || '')}" placeholder="خصم 10% على طلبك"></label></div>
    <p class="fsec">${ic('calendar')} رمضان: عدّاد الإفطار والسحور</p>
    <label class="check" style="margin-top:0"><input type="checkbox" name="io" ${cat.iftarOn !== false ? 'checked' : ''}>أظهر العدّاد برمضان (توقيت بغداد التقريبي)</label>
    <div class="grid2"><label class="f"><span>تعديل الإفطار (دقائق ±)</span><input class="in ltr" name="is" inputmode="numeric" value="${esc(cat.iftarShift || 0)}"></label><label class="f"><span>تعديل الإمساك (دقائق ±)</span><input class="in ltr" name="ss" inputmode="numeric" value="${esc(cat.suhoorShift || 0)}"></label></div>
    <p class="mute" style="font-size:13px;margin:-6px 0 12px">الإفطار محسوب على غروب الشمس. إذا المعتمد عندكم بعد الغروب بربع ساعة مثلاً، حط 15.</p>
    <p class="fsec">${ic('star')} نقاط الولاء وكود الصديق</p>
    <label class="check" style="margin-top:0"><input type="checkbox" name="lo" ${(cat.loyalty || {}).on ? 'checked' : ''}>شغّل نقاط الولاء (على رقم تلفون الزبون)</label>
    <div class="grid2"><label class="f"><span>كل كم دينار = نقطة</span><input class="in ltr" name="lp" inputmode="numeric" value="${esc((cat.loyalty || {}).per || 1000)}"></label><label class="f"><span>قيمة النقطة بالدينار</span><input class="in ltr" name="lv" inputmode="numeric" value="${esc((cat.loyalty || {}).val || 10)}"></label></div>
    <label class="f"><span>هدية كود الصديق (نقاط للاتنين، 0 = بلا)</span><input class="in ltr" name="lr" inputmode="numeric" value="${esc((cat.loyalty || {}).ref || 0)}"></label>
    <p class="mute" style="font-size:13px;margin:-6px 0 12px" id="loyEx"></p>
    <label class="check" style="margin-top:0"><input type="checkbox" name="wo" ${(cat.wheel || {}).on ? 'checked' : ''}>دولاب الحظ بعد كل طلب (بدو نقاط الولاء مشغّلة)</label>
    <label class="f"><span>جوائز الدولاب بالنقاط (مفصولة بفاصلة، كرّر الرقم ليكثر حظه)</span><input class="in ltr" name="wp" value="${esc(((cat.wheel || {}).prizes || [5, 5, 10, 10, 20, 50]).join(', '))}"></label>
    <p class="fsec">${ic('star')} مستويات الولاء (بتكلّف نقاط زيادة)</p>
    <label class="check" style="margin-top:0"><input type="checkbox" name="to" ${(cat.tiers || {}).on ? 'checked' : ''}>شغّل المستويات: كل ما جمع الزبون نقاط أكتر، بياخد نقاط أكتر على كل طلب</label>
    <div id="tiersF">${((cat.tiers || {}).list || [{ n: 'فضي', min: 0, x: 1 }, { n: 'ذهبي', min: 500, x: 1.25 }, { n: 'ماسي', min: 1500, x: 1.5 }]).slice(0, 3).map((t, i) => `<div class="grid3"><label class="f"><span>اسم المستوى ${i + 1}</span><input class="in" name="tn${i}" value="${esc(t.n)}"></label><label class="f"><span>من كم نقطة</span><input class="in ltr" name="tm${i}" inputmode="numeric" value="${esc(t.min)}"></label><label class="f"><span>ضرب النقاط ×</span><input class="in ltr" name="tx${i}" inputmode="decimal" value="${esc(t.x)}"></label></div>`).join('')}</div>
    <p class="mute" style="font-size:13px;margin:-6px 0 12px">بيتحسب على مجموع النقاط اللي جمعها الزبون من أول طلب. «×1.25» يعني ربع نقاط زيادة.</p>
    <p class="fsec">${ic('video')} التسوّق بالفيديو</p>
    <label class="check" style="margin-top:0"><input type="checkbox" name="vo" ${(cat.video || {}).on ? 'checked' : ''}>زر «تسوّق بالفيديو» (بيفتح واتساب المحل)</label>
    <div class="grid2"><label class="f"><span>من الساعة</span><input class="in ltr" name="vf" inputmode="numeric" value="${esc((cat.video || {}).from ?? 10)}"></label><label class="f"><span>لحد الساعة</span><input class="in ltr" name="vt" inputmode="numeric" value="${esc((cat.video || {}).to ?? 22)}"></label></div>
    <p class="mute" style="font-size:13px;margin:-6px 0 12px">بدّه رقم واتساب المحل يكون محطوط فوق. الساعة بنظام 24 (مثلاً 22 = 10 بالليل).</p>
    <p class="fsec">${ic('gift')} سلة التبرّع</p>
    <label class="check" style="margin-top:0"><input type="checkbox" name="do" ${(cat.donate || {}).on ? 'checked' : ''}>اعرض «تبرّع بسلة» بالصفحة الرئيسية</label>
    <div class="grid2"><label class="f"><span>اسم السلة</span><input class="in" name="dn" value="${esc((cat.donate || {}).name || 'سلة صائم')}"></label><label class="f"><span>سعر السلة</span><input class="in ltr" name="dp" inputmode="numeric" value="${esc((cat.donate || {}).price || 25000)}"></label></div>
    <label class="f"><span>شو فيها (سطر قصير)</span><input class="in" name="dd" maxlength="120" value="${esc((cat.donate || {}).desc || '')}" placeholder="رز، سكر، زيت، عدس، تمر، شاي"></label>
    <label class="f"><span>الجمعية الشريكة (اختياري)</span><input class="in" name="dg" maxlength="60" value="${esc((cat.donate || {}).partner || '')}"></label>
    <p class="fsec">${ic('calendar')} زينة المناسبات</p>
    <label class="check" style="margin-top:0"><input type="checkbox" name="so" ${cat.seasonsOn !== false ? 'checked' : ''}>إظهار زينة المناسبات تلقائياً (رمضان، العيدين، رأس السنة...)</label>
    <label class="f"><span>تعديل التاريخ الهجري (إذا اختلفت رؤية الهلال)</span><select class="in" name="sh">${[[-1, 'يوم قبل'], [0, 'بدون تعديل'], [1, 'يوم بعد']].map(([k, l]) => `<option value="${k}" ${k === (cat.seasonShift || 0) ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
    <p class="mute" style="font-size:13px;margin:-6px 0 12px">${sNow ? `المناسبة الحالية: <b>${esc(sNow.title)}</b>` : 'لا توجد مناسبة حالياً.'}</p>
    <p class="fsec">${ic('star')} عبارات الشكر بعد الطلب</p>
    <label class="f"><span>كل عبارة في سطر. النظام يختار عبارة مختلفة لكل زبون.</span><textarea class="in" name="th" rows="7" style="font-size:14px">${esc(thanks)}</textarea></label>
    <button type="button" class="btn sm ghost" id="thR" style="margin:-6px 0 14px">استرجاع العبارات الافتراضية (30)</button>
    <button class="btn full">${ic('check')} حفظ</button></form>`);
  const L = s.el.querySelector('#pyL');
  const draw = () => L.innerHTML = pays.map((p, i) => `<span class="chip">${esc(p)}<button type="button" data-pi="${i}" aria-label="حذف">${ic('x')}</button></span>`).join('') || '<span class="mute">أضف طريقة دفع واحدة على الأقل</span>';
  draw();
  L.onclick = e => { const b = e.target.closest('[data-pi]'); if (b) { pays.splice(Number(b.dataset.pi), 1); draw(); } };
  s.el.querySelector('#pyA').onclick = () => { const n = s.el.querySelector('#pyN').value.trim(); if (n && !pays.includes(n)) pays.push(n); s.el.querySelector('#pyN').value = ''; draw(); };
  s.el.querySelector('#thR').onclick = () => { s.el.querySelector('[name=th]').value = (window.ALMAYA_THANKS || []).join('\n'); };
  const f = s.el.querySelector('#fPS');
  s.el.querySelector('#polCp')?.addEventListener('click', async () => { const u = siteBase() + 'privacy.html'; try { await navigator.clipboard.writeText(u); toast('انتسخ الرابط', 'good'); } catch (e) { shareText(u); } });
  const loyEx = () => { const per = parseAmount(f.lp.value) || 1000, val = parseAmount(f.lv.value) || 0; s.el.querySelector('#loyEx').textContent = val ? `يعني الزبون اللي بيطلب بـ100,000 بياخد ${num(Math.floor(100000 / per))} نقطة = خصم ${num(Math.floor(100000 / per) * val)} (${(val / per * 100).toFixed(1)}%)` : ''; };
  f.lp.oninput = loyEx; f.lv.oninput = loyEx; loyEx();
  f.onsubmit = async e => {
    e.preventDefault();
    if (!pays.length) return toast('أضف طريقة دفع واحدة على الأقل', 'bad');
    const from = Number(f.hf.value), to = Number(f.ht.value);
    if (to <= from) return toast('وقت نهاية التوصيل يجب أن يكون بعد وقت البداية', 'bad');
    const th = f.th.value.split('\n').map(x => x.trim()).filter(Boolean).slice(0, 60).map(x => x.slice(0, 200));
    const def = (window.ALMAYA_THANKS || []).join('\n');
    try {
      const cleanUrl = u => { u = String(u || '').trim(); if (!u) return ''; if (!/^https?:\/\//.test(u)) u = 'https://' + u.replace(/^\/+/, ''); try { const x = new URL(u); x.search = ''; x.hash = ''; return x.toString().replace(/\/$/, ''); } catch (e) { return ''; } };
      const areas = f.ar.value.split('\n').map(l => l.split(/=|:/)).filter(x => x[0] && x[0].trim()).map(([n, fee]) => ({ n: n.trim().slice(0, 60), fee: Math.max(0, parseAmount(fee || '0') || 0) })).slice(0, 80);
      const slots = f.sl.value.split('\n').map(x => x.trim()).filter(Boolean).slice(0, 10).map(x => x.slice(0, 40));
      const payAccounts = f.pa.value.split('\n').map(l => l.split('|').map(x => x.trim())).filter(x => x[0] && x[1]).map(([n, acc, name]) => ({ n: n.slice(0, 30), acc: acc.slice(0, 40), name: (name || '').slice(0, 60) })).slice(0, 5);
      const loyalty = { on: f.lo.checked, per: Math.max(1, parseAmount(f.lp.value) || 1000), val: Math.max(0, parseAmount(f.lv.value) || 0), ref: Math.max(0, Math.round(parseAmount(f.lr.value) || 0)) };
      const about = { address: f.abA.value.trim().slice(0, 200), map: (u => !u ? '' : /^https?:\/\//.test(u) ? u : 'https://' + u)(f.abM.value.trim()).slice(0, 300), phone: f.abP.value.trim().slice(0, 30), hours: f.abH.value.trim().slice(0, 80), text: f.abT.value.trim().slice(0, 200) };
      const legalNew = { name: f.lgN.value.trim().slice(0, 100), cr: f.lgC.value.trim().slice(0, 40), lic: f.lgL.value.trim().slice(0, 40), email: f.lgE.value.trim().slice(0, 80), retDays: Math.max(0, Math.min(60, Math.round(parseAmount(f.lgR.value) || 0))), freshHours: Math.max(1, Math.min(168, Math.round(parseAmount(f.lgF.value) || 24))), extra: { privacy: f.lgX1.value.trim().slice(0, 1500), terms: f.lgX2.value.trim().slice(0, 1500), returns: f.lgX3.value.trim().slice(0, 1500) } };
      const legalOld = { ...(cat.legal || {}) }; delete legalOld.updated;
      const legal = JSON.stringify(legalNew) === JSON.stringify({ name: legalOld.name || '', cr: legalOld.cr || '', lic: legalOld.lic || '', email: legalOld.email || '', retDays: legalOld.retDays ?? 3, freshHours: legalOld.freshHours ?? 24, extra: { privacy: '', terms: '', returns: '', ...(legalOld.extra || {}) } }) && (cat.legal || {}).updated ? cat.legal : { ...legalNew, updated: new Date().toLocaleDateString('en-GB') };
      const tiers = { on: f.to.checked, list: [0, 1, 2].map(i => ({ n: f['tn' + i].value.trim().slice(0, 20), min: Math.max(0, Math.round(parseAmount(f['tm' + i].value) || 0)), x: Math.max(1, Math.min(5, parseFloat(latin(f['tx' + i].value).replace(',', '.')) || 1)) })).filter(t => t.n) };
      const video = { on: f.vo.checked, from: Math.max(0, Math.min(23, Math.round(parseAmount(f.vf.value) || 0))), to: Math.max(1, Math.min(24, Math.round(parseAmount(f.vt.value) || 0))) };
      const donate = { on: f.do.checked, name: f.dn.value.trim().slice(0, 60) || 'سلة صائم', price: Math.max(0, Math.round(parseAmount(f.dp.value) || 0)), desc: f.dd.value.trim().slice(0, 120), partner: f.dg.value.trim().slice(0, 60) };
      const wheel = { on: f.wo.checked, prizes: f.wp.value.split(/[,،\s]+/).map(x => Math.round(parseAmount(x) || 0)).filter(x => x > 0).slice(0, 12) };
      await saveCatalog(c => ({ ...c, about, legal, areas, slots, payAccounts, loyalty, wheel, tiers, video, donate, bday: { on: f.bdOn.checked && !!f.bdCode.value.trim(), code: f.bdCode.value.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 20), txt: f.bdTxt.value.trim().slice(0, 40) }, freeOver: Math.max(0, parseAmount(f.fo.value) || 0), minOrder: Math.max(0, parseAmount(f.mo.value) || 0), pickup: f.pk.checked, iftarOn: f.io.checked, iftarShift: Math.round(parseAmount(f.is.value) || 0), suhoorShift: Math.round(parseAmount(f.ss.value) || 0), notice: f.n.value.trim(), payments: pays, hours: { from, to }, waNumber: keyPhone(f.wa.value), seasonsOn: f.so.checked, seasonShift: Number(f.sh.value), thanks: th.join('\n') === def ? [] : th, social: { instagram: cleanUrl(f.ig.value), tiktok: cleanUrl(f.tt.value), facebook: cleanUrl(f.fb.value), whatsapp: '' } }));
      audit('إعدادات الصفحة', 'صفحة الزبائن', ''); s.close(); toast('تم الحفظ', 'good'); if (S.tab === 'stock') VIEWS.stock(v, true);
    } catch (x) { toast(errMsg(x), 'bad'); }
  };
}

/* ---------------- offer flyers ---------------- */
function flyersManager() {
  const s = sheet(`${sheetHead('صفحات العروض')}<p class="mute" style="margin:-4px 0 10px">صور صفحات عروض المايا (فلاير). تظهر للزبائن وللموظفين بزر «العروض». الترتيب هنا هو ترتيب العرض.</p>
    <div id="flL"></div>
    <input type="file" id="flF" class="hide" accept="image/*" multiple>
    <button class="btn ghost full" id="flAdd">${ic('image')} إضافة صفحات (صور)</button>
    <label class="f" style="margin-top:14px"><span>العروض سارية حتى (اختياري)</span><input class="in ltr" type="date" id="flU"></label>
    <p class="mute" style="font-size:13px;margin:-6px 0 12px">بعد هذا التاريخ تختفي الصفحات تلقائياً ويظهر «لا توجد عروض حالياً».</p>
    <div class="actions"><button class="btn" id="flSave">${ic('check')} حفظ التاريخ</button><button class="btn line" id="flShare">${ic('share')} رابط العروض</button></div>`);
  const L = s.el.querySelector('#flL'), U = s.el.querySelector('#flU');
  U.value = (S.catalog || catalogOf()).flyersUntil || '';
  const list = () => [...((S.catalog || catalogOf()).flyers || [])];
  const draw = () => {
    const fl = list();
    L.innerHTML = fl.length ? `<div class="flgrid">${fl.map((f, i) => `<div class="flit"><div class="flthumb" data-media="${esc(f.id)}" data-v="${esc(f.v)}"><div class="spin"></div></div>
      <div class="flbar"><b>${i + 1}</b><button class="icon-btn" data-up="${i}" ${i ? '' : 'disabled'} aria-label="تقديم">${ic('up')}</button><button class="icon-btn" data-down="${i}" ${i < fl.length - 1 ? '' : 'disabled'} aria-label="تأخير">${ic('down')}</button><button class="icon-btn" data-del="${i}" aria-label="حذف" style="color:var(--red)">${ic('trash')}</button></div></div>`).join('')}</div>`
      : '<div class="empty" style="padding:18px">لا توجد صفحات عروض بعد</div>';
    lazyMedia(L);
  };
  draw();
  L.onclick = async e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    const fl = list();
    if (b.dataset.up) { const i = +b.dataset.up; [fl[i - 1], fl[i]] = [fl[i], fl[i - 1]]; }
    else if (b.dataset.down) { const i = +b.dataset.down; [fl[i + 1], fl[i]] = [fl[i], fl[i + 1]]; }
    else if (b.dataset.del) {
      if (!(await ask('حذف هذه الصفحة من العروض؟', 'حذف'))) return;
      const [rm] = fl.splice(+b.dataset.del, 1);
      deleteDoc(doc(db, 'media', rm.id)).catch(() => {});
    } else return;
    try { await saveCatalog(c => ({ ...c, flyers: fl })); draw(); } catch (x) { toast(errMsg(x), 'bad'); }
  };
  const F = s.el.querySelector('#flF');
  s.el.querySelector('#flAdd').onclick = () => F.click();
  F.onchange = async () => {
    const files = [...F.files].slice(0, 12); F.value = ''; if (!files.length) return;
    const btn = s.el.querySelector('#flAdd'); btn.disabled = true;
    const added = [];
    try {
      for (let i = 0; i < files.length; i++) {
        btn.innerHTML = `<span class="spin sm"></span> جاري رفع ${i + 1} من ${files.length}`;
        const img = await drawImage(files[i], 1080, 1080, 650000, false);
        const id = newId('f'), vv = Date.now();
        await setDoc(doc(db, 'media', id), { img, v: vv, kind: 'flyer', by: S.user.uid, at: serverTimestamp() });
        added.push({ id, v: vv });
      }
      await saveCatalog(c => ({ ...c, flyers: [...(c.flyers || []), ...added] }));
      toast(`تمت إضافة ${added.length} صفحة`, 'good');
    } catch (x) { toast(errMsg(x), 'bad'); }
    btn.disabled = false; btn.innerHTML = `${ic('image')} إضافة صفحات (صور)`;
    draw();
  };
  s.el.querySelector('#flSave').onclick = async () => {
    try { await saveCatalog(c => ({ ...c, flyersUntil: U.value || '' })); toast('تم الحفظ', 'good'); } catch (x) { toast(errMsg(x), 'bad'); }
  };
  s.el.querySelector('#flShare').onclick = () => shareText(`عروض ${SHOP}:\n${freshLink()}#offers`);
}

/* ---------------- investment spaces & leads ---------------- */
VIEWS.spaces = async (v, soft) => {
  if (!can('spaces')) return VIEWS.account(v);
  S.spMode = S.spMode || 'spaces';
  const cat = S.catalog || catalogOf(), sp = cat.spaces || [];
  v.innerHTML = `<div class="page-h"><h2>فرص الاستثمار</h2>${S.spMode === 'spaces' ? `<button class="btn sm" id="spAdd">${ic('plus')} مساحة جديدة</button>` : ''}</div>
    <div class="seg" id="spSeg"><button data-k="spaces">المساحات (${sp.length})</button><button data-k="leads">المهتمون<span id="ldB" class="segn hide"></span></button></div>
    ${cat.waNumber ? '' : `<div class="note-box" style="margin-bottom:12px">${ic('wa')}<span>أضف رقم واتساب الإدارة من «المخزون» ← «إعدادات الصفحة» حتى يظهر زر واتساب للمهتمين.</span></div>`}
    <div id="spBody"></div>`;
  v.querySelectorAll('#spSeg button').forEach(b => { b.classList.toggle('on', b.dataset.k === S.spMode); b.onclick = () => { S.spMode = b.dataset.k; VIEWS.spaces(v); }; });
  v.querySelector('#spAdd')?.addEventListener('click', () => spaceForm(null, v));
  const body = v.querySelector('#spBody');
  S.refresh = () => VIEWS.spaces(v, true);
  if (S.spMode === 'spaces') {
    body.innerHTML = sp.length ? sp.map(x => `<div class="spcard">${x.imgV ? `<div class="spimg" data-media="${esc(x.imgId)}" data-v="${esc(x.imgV)}"></div>` : `<div class="spimg none">${ic('store')}</div>`}
      <div class="spinfo"><div class="row" style="align-items:center;gap:6px"><b style="flex:1">${esc(x.title)}</b><span class="tag ${x.status === 'booked' ? '' : 'ok'}">${x.status === 'booked' ? 'محجوز' : 'متاح'}</span></div>
      <div class="mute" style="font-size:13px">${esc(x.type)}${x.area ? ` · ${esc(num(x.area))} م²` : ''} · ${x.price ? esc(money(x.price)) + (x.period ? ' / ' + esc(x.period) : '') : 'السعر عند التواصل'}</div>
      ${x.fit ? `<div style="font-size:13px">مناسب لـ: ${esc(x.fit)}</div>` : ''}
      <div class="cact"><button class="btn sm line" data-sp="${esc(x.id)}">${ic('edit')} تعديل</button><button class="btn sm ghost" data-tg="${esc(x.id)}">${x.status === 'booked' ? 'تعليم متاح' : 'تعليم محجوز'}</button></div></div></div>`).join('')
      : `<div class="empty">لا توجد مساحات بعد. أضف المحلات والأكشاك والمساحات الإعلانية المتاحة داخل المايا.</div>`;
    lazyMedia(body);
    body.onclick = async e => {
      const a = e.target.closest('[data-sp]'), t = e.target.closest('[data-tg]');
      if (a) spaceForm(sp.find(x => x.id === a.dataset.sp), v);
      if (t) { try { await saveCatalog(c => ({ ...c, spaces: (c.spaces || []).map(x => x.id === t.dataset.tg ? { ...x, status: x.status === 'booked' ? 'available' : 'booked' } : x) })); VIEWS.spaces(v, true); } catch (x) { toast(errMsg(x), 'bad'); } }
    };
    if (!soft) loadLeadsCount(v);
    return;
  }
  body.innerHTML = '<div class="spin"></div>';
  let rows;
  try { rows = rowsOf(await getDocs(query(collection(db, 'leads'), orderBy('createdAt', 'desc'), limit(200)))); }
  catch (e) { body.innerHTML = `<div class="empty">${esc(errMsg(e))}</div>`; return; }
  if (S.tab !== 'spaces' || S.spMode !== 'leads') return;
  const nNew = rows.filter(r => r.status === 'new').length;
  const b = v.querySelector('#ldB'); if (b) { b.textContent = ` (${nNew} جديد)`; b.classList.toggle('hide', !nNew); }
  body.innerHTML = rows.length ? rows.map(r => `<div class="card lead ${r.status === 'new' ? 'is-new' : ''}">
    <div class="row" style="align-items:center;gap:6px"><b style="flex:1">${esc(r.name)}</b>${r.status === 'new' ? '<span class="tag red">جديد</span>' : '<span class="tag ok">تم التواصل</span>'}</div>
    <div class="mute" style="font-size:13px"><span dir="ltr">${esc(r.phone)}</span> · ${esc(fmtDate(tsOf(r)))}</div>
    <div style="font-size:14px;margin-top:4px">المساحة: <b>${esc(r.spaceTitle || '—')}</b>${r.business ? ` · النشاط: ${esc(r.business)}` : ''}</div>
    ${r.note ? `<div class="note-box" style="margin-top:6px">${ic('note')}<span>${esc(r.note)}</span></div>` : ''}
    <div class="cact"><a class="btn sm line" href="tel:${esc(normPhone(r.phone))}">${ic('phone')} اتصال</a><a class="btn sm wa" target="_blank" rel="noopener" href="${esc(waLink(r.phone, `مرحباً ${r.name}، معك إدارة ${SHOP} بخصوص اهتمامك بـ «${r.spaceTitle || 'مساحة داخل المايا'}».`))}">${ic('wa')} واتساب</a>
      ${r.status === 'new' ? `<button class="btn sm ghost" data-done="${esc(r.id)}">${ic('check')} تم التواصل</button>` : ''}</div></div>`).join('')
    : '<div class="empty">لا يوجد مهتمون بعد. عندما يسجّل أحد اهتمامه من صفحة الزبائن سيظهر هنا.</div>';
  body.onclick = async e => {
    const d = e.target.closest('[data-done]'); if (!d) return;
    try { await updateDoc(doc(db, 'leads', d.dataset.done), { status: 'contacted', contactedBy: S.user.uid, contactedAt: serverTimestamp() }); VIEWS.spaces(v, true); } catch (x) { toast(errMsg(x), 'bad'); }
  };
};
async function loadLeadsCount(v) {
  try {
    const c = await getCountFromServer(query(collection(db, 'leads'), where('status', '==', 'new')));
    const n = c.data().count, b = v.querySelector('#ldB');
    if (b) { b.textContent = ` (${n} جديد)`; b.classList.toggle('hide', !n); }
  } catch (e) {}
}
function spaceForm(x, v) {
  const edit = !!x; x = x || { status: 'available', type: SPACE_TYPES[0] };
  let newImg = null, removeImg = false;
  const s = sheet(`${sheetHead(edit ? 'تعديل المساحة' : 'مساحة جديدة')}<form id="fSp">
    <button type="button" class="spimg-pick" id="spImg">${x.imgV ? `<span data-media="${esc(x.imgId)}" data-v="${esc(x.imgV)}"><span class="spin"></span></span>` : `${ic('camera')}<span>إضافة صورة للمساحة</span>`}</button>
    <input type="file" id="spF" class="hide" accept="image/*">
    ${x.imgV ? `<button type="button" class="btn sm ghost" id="spRm" style="margin:-6px 0 12px;color:var(--red)">${ic('trash')} إزالة الصورة</button>` : ''}
    <label class="f"><span>العنوان</span><input class="in" name="t" required maxlength="80" value="${esc(x.title || '')}" placeholder="مثلاً: محل عند المدخل الرئيسي"></label>
    <div class="row"><label class="f"><span>النوع</span><select class="in" name="ty">${SPACE_TYPES.map(t => `<option ${t === x.type ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
      <label class="f"><span>المساحة (م²)</span><input class="in ltr" name="a" inputmode="decimal" value="${esc(x.area || '')}" placeholder="20"></label></div>
    <label class="f"><span>مناسب لـ</span><input class="in" name="fit" maxlength="120" value="${esc(x.fit || '')}" placeholder="مثلاً: موبايلات، عطور، كافيه، صرافة"></label>
    <div class="row"><label class="f"><span>السعر</span><input class="in ltr" name="p" inputmode="numeric" value="${esc(x.price || '')}" placeholder="اختياري"></label>
      <label class="f"><span>المدة</span><select class="in" name="pe">${['شهرياً', 'سنوياً', 'لمرة واحدة'].map(t => `<option ${t === x.period ? 'selected' : ''}>${t}</option>`).join('')}</select></label></div>
    <p class="mute" style="font-size:13px;margin:-8px 0 12px">إذا تركت السعر فارغاً يظهر للزبون «السعر عند التواصل».</p>
    <label class="f"><span>تفاصيل (اختياري)</span><textarea class="in" name="d" rows="2" maxlength="400">${esc(x.desc || '')}</textarea></label>
    <label class="check" style="margin-top:0"><input type="checkbox" name="bk" ${x.status === 'booked' ? 'checked' : ''}>محجوز</label>
    <div class="err" id="spErr"></div>
    <button class="btn full">${ic('check')} حفظ</button>
    ${edit ? `<button type="button" class="btn line full" id="spDel" style="margin-top:8px;color:var(--red)">${ic('trash')} حذف المساحة</button>` : ''}</form>`);
  lazyMedia(s.el);
  const f = s.el.querySelector('#fSp'), pick = s.el.querySelector('#spImg'), F = s.el.querySelector('#spF');
  pick.onclick = () => F.click();
  F.onchange = async () => { const fl = F.files[0]; if (!fl) return; try { newImg = await drawImage(fl, 960, 720, 260000); removeImg = false; pick.innerHTML = `<img src="${newImg}" alt="">`; } catch (e) { toast('تعذّرت قراءة الصورة', 'bad'); } };
  s.el.querySelector('#spRm')?.addEventListener('click', e => { removeImg = true; newImg = null; pick.innerHTML = `${ic('camera')}<span>إضافة صورة للمساحة</span>`; e.target.closest('button').remove(); });
  f.onsubmit = async e => {
    e.preventDefault();
    const btn = f.querySelector('button.btn.full'); btn.disabled = true;
    try {
      const id = x.id || newId('s');
      const data = { id, title: f.t.value.trim(), type: f.ty.value, area: parseAmount(f.a.value) || 0, fit: f.fit.value.trim(), price: parseAmount(f.p.value) || 0, period: f.pe.value, desc: f.d.value.trim(), status: f.bk.checked ? 'booked' : 'available', imgId: x.imgId || '', imgV: x.imgV || 0 };
      if (newImg) { const mid = x.imgId || newId('m'), vv = Date.now(); await setDoc(doc(db, 'media', mid), { img: newImg, v: vv, kind: 'space', by: S.user.uid, at: serverTimestamp() }); data.imgId = mid; data.imgV = vv; }
      else if (removeImg && x.imgId) { await deleteDoc(doc(db, 'media', x.imgId)).catch(() => {}); data.imgId = ''; data.imgV = 0; }
      await saveCatalog(c => { const sp = [...(c.spaces || [])], i = sp.findIndex(y => y.id === id); if (i >= 0) sp[i] = data; else sp.push(data); return { ...c, spaces: sp }; });
      s.close(); toast('تم الحفظ', 'good'); VIEWS.spaces(v, true);
    } catch (x2) { f.querySelector('#spErr').textContent = errMsg(x2); btn.disabled = false; }
  };
  s.el.querySelector('#spDel')?.addEventListener('click', async () => {
    if (!(await ask('حذف هذه المساحة؟', 'حذف'))) return;
    try {
      if (x.imgId) deleteDoc(doc(db, 'media', x.imgId)).catch(() => {});
      await saveCatalog(c => ({ ...c, spaces: (c.spaces || []).filter(y => y.id !== x.id) }));
      s.close(); toast('تم الحذف', 'good'); VIEWS.spaces(v, true);
    } catch (x2) { toast(errMsg(x2), 'bad'); }
  });
}

/* ---------------- قارئ الباركود (أندرويد وآيفون) ---------------- */
function loadScript(src) {
  return new Promise((res, rej) => { if (document.querySelector(`script[data-src="${src}"]`)) return res(); const s = document.createElement('script'); s.src = src; s.dataset.src = src; s.onload = () => res(); s.onerror = rej; document.head.appendChild(s); });
}
let DETECTOR = null;
async function getDetector() {
  if (DETECTOR) return DETECTOR;
  if ('BarcodeDetector' in window) {
    try {
      const fm = await window.BarcodeDetector.getSupportedFormats();
      const want = ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'code_39', 'itf', 'qr_code'].filter(f => fm.includes(f));
      if (want.length) { const d = new window.BarcodeDetector({ formats: want }); return (DETECTOR = async src => { const r = await d.detect(src); return r && r[0] ? r[0].rawValue : null; }); }
    } catch (e) {}
  }
  // آيفون والمتصفحات اللي ما فيها قارئ: نستعمل ZXing المحفوظ جوّا التطبيق
  await loadScript('zxing.min.js');
  const Z = window.ZXing, hints = new Map();
  hints.set(Z.DecodeHintType.POSSIBLE_FORMATS, [Z.BarcodeFormat.EAN_13, Z.BarcodeFormat.EAN_8, Z.BarcodeFormat.UPC_A, Z.BarcodeFormat.UPC_E, Z.BarcodeFormat.CODE_128, Z.BarcodeFormat.CODE_39, Z.BarcodeFormat.ITF, Z.BarcodeFormat.QR_CODE]);
  hints.set(Z.DecodeHintType.TRY_HARDER, true);
  const reader = new Z.MultiFormatReader(); reader.setHints(hints);
  const cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true });
  return (DETECTOR = async video => {
    const w = video.videoWidth, h = video.videoHeight; if (!w) return null;
    const sc = Math.min(1, 1000 / w); cv.width = Math.round(w * sc); cv.height = Math.round(h * sc);
    cx.drawImage(video, 0, 0, cv.width, cv.height);
    try { return reader.decode(new Z.BinaryBitmap(new Z.HybridBinarizer(new Z.HTMLCanvasElementLuminanceSource(cv)))).getText(); }
    catch (e) { return null; } finally { try { reader.reset(); } catch (e) {} }
  });
}
async function openCam(video) {
  const st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false });
  video.srcObject = st; video.setAttribute('playsinline', ''); video.muted = true; await video.play(); return st;
}
const stopCam = st => { try { st && st.getTracks().forEach(t => t.stop()); } catch (e) {} };
function scanLoop(video, onCode, isDone) {
  let timer = 0;
  getDetector().then(det => {
    const loop = async () => { if (isDone()) return; let c = null; try { c = await det(video); } catch (e) {} if (c && !isDone()) return onCode(latin(String(c)).trim()); timer = setTimeout(loop, 160); };
    loop();
  }).catch(() => {});
  return () => clearTimeout(timer);
}
function scanSheet(title, onCode) {
  let st = null, done = false, stopLoop = () => {};
  const s = sheet(`${sheetHead(title)}<div class="scanbox big"><video playsinline muted></video><i class="scanline"></i><span id="scHint">وجّه الكاميرا نحو الباركود</span></div>
    <div class="sbar inrow" style="margin-top:12px"><input class="in ltr" id="scIn" inputmode="numeric" placeholder="أو اكتب الباركود"><button class="btn sm" id="scOk" style="flex:none">تم</button></div>`, () => { done = true; stopLoop(); stopCam(st); });
  const finish = code => { if (done || !code) return; done = true; beep(); s.close(); onCode(code); };
  const vid = s.el.querySelector('video');
  openCam(vid).then(x => { st = x; if (done) return stopCam(st); stopLoop = scanLoop(vid, finish, () => done); })
    .catch(() => { s.el.querySelector('#scHint').textContent = 'تعذّر فتح الكاميرا، اكتب الباركود يدوياً'; });
  s.el.querySelector('#scOk').onclick = () => finish(latin(s.el.querySelector('#scIn').value).trim());
  s.el.querySelector('#scIn').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); finish(latin(e.target.value).trim()); } };
}

/* ---------------- اختيار صنف بالاسم ---------------- */
function pickItem(title, onPick, multi = null) {
  const chosen = new Set(multi || []);
  const s = sheet(`${sheetHead(title)}<div class="search">${ic('search')}<input class="in" id="pkQ" placeholder="ابحث بالاسم أو الباركود"></div><div class="list" id="pkL"></div>
    ${multi ? `<button class="btn full" id="pkDone" style="margin-top:10px">${ic('check')} تم (<span id="pkN">${chosen.size}</span>)</button>` : ''}`);
  const L = s.el.querySelector('#pkL'), Q = s.el.querySelector('#pkQ');
  const draw = () => {
    const q = norm(Q.value), rows = S.cat.list(it => !q || norm(it.name).includes(q) || (it.barcode && it.barcode.includes(q))).slice(0, 60);
    L.innerHTML = rows.map(it => `<button class="prod pick ${chosen.has(it.id) ? 'on' : ''}" data-id="${esc(it.id)}">${it.imgV ? `<span class="thumb" data-thumb="${esc(it.id)}" data-v="${esc(it.imgV)}"></span>` : `<span class="thumb none">${ic('camera')}</span>`}<span class="pinfo"><b>${esc(it.name)}</b><span class="mute" style="font-size:13px">${esc(secName(it.sec))} · ${esc(num(it.offer ? it.offerPrice : it.price))}</span></span>${multi ? `<i class="pk">${chosen.has(it.id) ? ic('check') : ''}</i>` : ''}</button>`).join('') || '<div class="empty">ما في نتائج</div>';
    loadThumbs(L);
  };
  Q.oninput = () => { clearTimeout(Q._t); Q._t = setTimeout(draw, 200); };
  L.onclick = e => {
    const b = e.target.closest('[data-id]'); if (!b) return;
    if (!multi) { s.close(); onPick(S.cat.get(b.dataset.id)); return; }
    chosen.has(b.dataset.id) ? chosen.delete(b.dataset.id) : chosen.add(b.dataset.id); s.el.querySelector('#pkN').textContent = chosen.size; draw();
  };
  s.el.querySelector('#pkDone')?.addEventListener('click', () => { s.close(); onPick([...chosen]); });
  S.cat.ensureAll().then(draw); draw(); setTimeout(() => Q.focus(), 50);
}

async function saveItemImage(it, dataUrl) {
  const ver = Date.now();
  await setDoc(doc(db, 'productImages', it.id), { img: dataUrl, v: ver });
  IMG_CACHE[it.id + ':' + ver] = dataUrl;
  return ver;
}
/* ---------------- رفع صور كتير مرة وحدة (تحديث 24: أسرع، خلفية بيضا، وبيعرف الباركود من اسم الصورة مهما كان) ---------------- */
const BULK_W_KEY = 'almaya-bulk-white', QP_W_KEY = 'almaya-qp-white';
const lsOn = (k, def = false) => { try { const v = localStorage.getItem(k); return v == null ? def : v === '1'; } catch (e) { return def; } };
const lsSet = (k, on) => { try { localStorage.setItem(k, on ? '1' : '0'); } catch (e) {} };
// الصورة على خلفية بيضا بنفس جودة صور الأصناف (480 بكسل، أقل من 90 ألف حرف)
async function whiteJpeg(cv) {
  const w = await cutOutWhite(cv); if (!w) return null;
  let out = '', px = 480, q = 0.85;
  for (let t = 0; t < 8; t++) { const c = document.createElement('canvas'); c.width = c.height = px; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(w, 0, 0, px, px); out = c.toDataURL('image/jpeg', q); if (out.length < 90000) break; if (q > 0.55) q -= 0.08; else px = Math.round(px * 0.9); }
  return out;
}
// اسم الصورة ← الصنف: الباركود كامل، أو بعد شيل (1) و _2 و copy، أو الأرقام اللي فيه، أو اسم الصنف
function imgNameMatcher(all) {
  const byBc = new Map(), byName = new Map();
  for (const it of all) {
    if (it.barcode) { const b = latin(String(it.barcode)).replace(/\s/g, '').toLowerCase(); byBc.set(b, it); const z = b.replace(/^0+/, ''); if (z && z !== b && !byBc.has(z)) byBc.set(z, it); }
    byName.set(norm(it.name), it);
  }
  const bc = t => { t = String(t || '').toLowerCase(); if (t.length < 3) return null; return byBc.get(t) || byBc.get(t.replace(/^0+/, '')) || null; };
  return fileName => {
    const base = latin(fileName.replace(/\.[^.]+$/, '')).trim();
    const flat = base.replace(/\s+/g, '');
    const bare = base.replace(/\s*\(\d+\)\s*$/, '').replace(/\s*(copy|نسخه|نسخة)\s*\d*$/i, '').trim();
    const cut = bare.replace(/[_\s-]+\d{1,2}$/, '');
    let it = bc(flat) || bc(bare.replace(/\s+/g, '')) || bc(cut.replace(/\s+/g, ''));
    if (!it) { const runs = (base.match(/\d{3,}/g) || []).sort((a, b) => b.length - a.length); for (const r of runs) if ((it = bc(r))) break; }
    if (!it) { const nm = t => byName.get(norm(t.replace(/[_-]+/g, ' '))); it = nm(base) || nm(bare) || nm(cut) || null; }
    return it;
  };
}
async function bulkImages(v) {
  const white0 = lsOn(BULK_W_KEY);
  const s = sheet(`${sheetHead('رفع صور كتير مرة وحدة')}
    <p class="mute" style="margin:-4px 0 10px">اختار كل الصور سوا، حتى لو مية أو ألف. سمّي كل صورة <b>كود المادة</b> متل ما هو بالإكسل، أو الباركود (مثلاً 1020001.jpg أو 6281234567890.jpg)، أو <b>اسم المادة</b> متل ما هو بالمخزون. البرنامج بيربطها لحاله، واللي ما بيعرفها بتختار صنفها بكبسة. الجودة نفس الصور العادية.</p>
    <label class="check"><input type="checkbox" id="biW" ${white0 ? 'checked' : ''}>✨ خلّي الخلفية بيضا (أبطأ شوي، ثانية أو تنتين للصورة)</label>
    <label class="check"><input type="checkbox" id="biKeep" checked>ما تبدّل صور الأصناف اللي عندها صورة</label>
    <input type="file" id="biF" class="hide" accept="image/*" multiple>
    <button class="btn ghost full" id="biPick">${ic('image')} اختيار الصور</button><div id="biOut"></div>`, () => { closed = true; });
  let closed = false, running = false;
  const out = s.el.querySelector('#biOut'), q = id => s.el.querySelector('#' + id);
  q('biW').onchange = e => lsSet(BULK_W_KEY, e.target.checked);
  q('biPick').onclick = () => { if (!running) q('biF').click(); };
  q('biF').onchange = async e => {
    const files = [...e.target.files]; e.target.value = ''; if (!files.length) return;
    out.innerHTML = '<div class="spin"></div>';
    await S.cat.ensureAll();
    const find = imgNameMatcher(S.cat.list());
    const rows = files.map(f => ({ f, it: find(f.name), url: '' }));
    // أكتر من صورة لنفس الصنف: منآخد الأخيرة
    const last = new Map(); rows.forEach((r, i) => { if (r.it) { const p = last.get(r.it.id); if (p != null) rows[p].dup = true; last.set(r.it.id, i); } });
    const urlOf = r => r.url || (r.url = URL.createObjectURL(r.f));
    const keep = () => q('biKeep').checked;
    const todoRows = () => rows.filter(r => r.it && !r.done && !r.dup && !(keep() && S.cat.get(r.it.id)?.imgV));
    const draw = () => {
      const todo = todoRows(), u = rows.filter(r => !r.it), d = rows.filter(r => r.done).length, has = rows.filter(r => r.it && !r.done && !r.dup && keep() && S.cat.get(r.it.id)?.imgV).length, dup = rows.filter(r => r.dup).length, bad = rows.filter(r => r.err).length;
      // كرمال ما يتقّل التلفون: منعرض اللي بدها صنف أول، وبعدين 30 صورة بس
      const rest = rows.filter(r => r.it && !r.done && !r.dup), show = [...u.slice(0, 60), ...rest.slice(0, 30)], hidden = u.length + rest.length - show.length;
      out.innerHTML = `<div class="tiles t3" style="margin-top:12px"><div class="tile"><small>جاهزة للرفع</small><b>${todo.length}</b></div><div class="tile"><small>بدها صنف</small><b style="color:${u.length ? 'var(--red)' : 'inherit'}">${u.length}</b></div><div class="tile"><small>انرفعت</small><b style="color:var(--ok)">${d}</b></div></div>
        ${has ? `<p class="mute" style="font-size:13px;margin:6px 0 0">${has} صورة لأصناف عندها صورة أصلاً، ما رح تنرفع (شيل الإشارة فوق إذا بدك تبدّلها).</p>` : ''}
        ${dup ? `<p class="mute" style="font-size:13px;margin:6px 0 0">${dup} صورة مكرّرة لنفس الصنف، أخدت آخر وحدة.</p>` : ''}
        ${bad ? `<p class="err" style="font-size:13px">${bad} صورة ما انرفعت (ملف خربان أو ما في نت). اكبس «رفع» مرة تانية لتنعاد.</p>` : ''}
        ${todo.length ? `<button class="btn full" id="biGo" ${running ? 'disabled' : ''}>${ic('upload')} رفع ${todo.length} صورة</button>` : ''}
        <div class="vprog ${running ? '' : 'hide'}" id="biBar"><i></i></div><p class="mute" id="biTxt" style="text-align:center;font-size:13px;margin:6px 0 0"></p>
        <div class="bigrid">${show.map(r => { const i = rows.indexOf(r); return `<div class="bicell"><img src="${urlOf(r)}" alt="" loading="lazy"><span>${r.it ? esc(r.it.name) + (keep() && S.cat.get(r.it.id)?.imgV ? ' <small class="mute">· عنده صورة</small>' : '') : `<b style="color:var(--red)">بدها صنف</b><br><small class="ltr">${esc(r.f.name)}</small>`}</span><button class="btn sm line" data-as="${i}">${r.it ? 'تغيير' : 'اختر الصنف'}</button></div>`; }).join('')}</div>
        ${hidden > 0 ? `<p class="mute" style="text-align:center;font-size:13px">و ${hidden} صورة تانية</p>` : ''}`;
      q('biGo')?.addEventListener('click', upload);
    };
    q('biKeep').onchange = () => { if (!running) draw(); };
    out.onclick = ev => { const b = ev.target.closest('[data-as]'); if (!b || running) return; const r = rows[Number(b.dataset.as)]; pickItem('اختر صنف هالصورة', it => { if (it) { r.it = it; r.dup = false; draw(); } }); };
    async function upload() {
      const todo = todoRows(); if (!todo.length || running) return;
      running = true; draw();
      const white = q('biW').checked, bar = q('biBar'), txt = q('biTxt');
      let lock = null; try { lock = await navigator.wakeLock?.request('screen'); } catch (x) {}
      let n = 0, okN = 0, pend = [];
      // حفظ بالفهرس دفعة ورا دفعة (مش سوا) كرمال ما يضيع شي
      let chain = Promise.resolve();
      const flush = () => { if (!pend.length) return chain; const p = pend; pend = []; return (chain = chain.then(() => S.cat.apply(p, [], secWorld))); };
      const one = async r => {
        r.err = false;
        try {
          let img = null;
          if (white) { try { img = await whiteJpeg(await fileCanvas(r.f, 2000)); } catch (x) { console.warn(x); } }
          if (!img) img = await squareImage(r.f);
          const ver = await saveItemImage(r.it, img);
          pend.push({ ...S.cat.get(r.it.id), imgV: ver }); r.done = true; okN++;
          if (r.url) { URL.revokeObjectURL(r.url); r.url = ''; }
        } catch (x) { console.warn(x); r.err = true; }
        n++; if (bar) bar.firstElementChild.style.width = Math.round(n / todo.length * 100) + '%';
        if (txt) txt.textContent = `${n} من ${todo.length}${closed ? '' : ' · خلّي الشاشة مفتوحة'}`;
        if (pend.length >= 20) await flush();
      };
      // 3 صور سوا بلا الخلفية البيضا، وحدة وحدة معها (كرمال ذاكرة التلفون)
      const par = white ? 1 : 3; let k = 0;
      await Promise.all(Array.from({ length: par }, async () => { while (k < todo.length) await one(todo[k++]); }));
      try { await flush(); } catch (x) { toast(errMsg(x), 'bad'); }
      try { await lock?.release(); } catch (x) {}
      running = false;
      toast(`تم رفع ${okN} صورة${okN < todo.length ? ` · ${todo.length - okN} ما انرفعت` : ''}`, okN ? 'good' : 'bad');
      if (!closed) draw(); if (S.tab === 'stock') VIEWS.stock(v, true);
    }
    draw();
  };
}

/* ---------------- التصوير السريع: باركود من ورا + صورة الواجهة ---------------- */
async function quickPhoto(v, opts = {}) {
  let st = null, done = false, stopLoop = () => {}, cur = null, saved = 0, busy = false, queue = null, qi = 0;
  const s = sheet(`${sheetHead(opts.queue ? 'صوّر الأصناف الناقصة' : 'التصوير السريع')}
    ${opts.queue ? '<p class="mute" style="margin:-6px 0 8px;font-size:13px">بيطلعلك صنف ورا صنف من اللي ما إلهم صور. حط الصنف جوّا المربع على خلفية فاتحة وصوّر.</p>' : '<ol class="qpsteps"><li id="qp1" class="on">اقرأ باركود الصنف من ورا</li><li id="qp2">اقلب الصنف وصوّر الواجهة</li></ol>'}
    <div class="scanbox big qp"><video playsinline muted></video><i class="scanline" id="qpLine"></i><i class="pframe hide" id="qpFrame"><b></b></i></div>
    <div class="row" style="gap:14px;flex-wrap:wrap"><label class="check sm" style="margin:6px 0 0"><input type="checkbox" id="qpEnh" ${enhanceOn() ? 'checked' : ''}>تفتيح تلقائي للصورة</label><label class="check sm" style="margin:6px 0 0"><input type="checkbox" id="qpW" ${lsOn(QP_W_KEY) ? 'checked' : ''}>✨ خلفية بيضا</label></div>
    <div class="qpinfo" id="qpInfo"><span class="mute">وجّه الكاميرا على الباركود...</span></div>
    <div class="actions"><button class="btn" id="qpShot" disabled>${ic('camera')} صوّر الواجهة</button>${opts.queue ? `<button class="btn line" id="qpSkip2">تخطّي</button>` : `<button class="btn line" id="qpFind">${ic('search')} اختار بالاسم</button>`}</div>
    <p class="mute" id="qpCount" style="text-align:center;font-size:13px;margin:8px 0 0"></p>`, () => { done = true; stopLoop(); stopCam(st); if (saved && S.tab === 'stock') VIEWS.stock(v, true); });
  const vid = s.el.querySelector('video'), q = id => s.el.querySelector('#' + id);
  const counts = () => { const all = S.cat.list(), no = all.filter(it => !it.imgV).length; q('qpCount').textContent = `انحفظت ${saved} صورة · ${no} صنف بعد بلا صورة`; };
  const setStep = n => { q('qp1')?.classList.toggle('on', n === 1); q('qp2')?.classList.toggle('on', n === 2); q('qpLine').classList.toggle('hide', n === 2); q('qpFrame').classList.toggle('hide', n !== 2); q('qpShot').disabled = n !== 2; };
  q('qpEnh').onchange = e => { try { localStorage.setItem(ENH_KEY, e.target.checked ? '1' : '0'); } catch (x) {} };
  q('qpW').onchange = e => lsSet(QP_W_KEY, e.target.checked);
  const choose = it => { cur = it; setStep(2); q('qpInfo').innerHTML = `<b>${esc(it.name)}</b><span class="mute">${esc(secName(it.sec))}${it.barcode ? ' · <span class="ltr">' + esc(it.barcode) + '</span>' : ''}${it.imgV ? ' · عنده صورة، الجديدة رح تبدّلها' : ''}${queue ? ` · ${qi + 1} من ${queue.length}` : ''}</span>`; };
  const nextQ = () => { while (qi < queue.length && S.cat.get(queue[qi].id)?.imgV) qi++; if (qi >= queue.length) { cur = null; setStep(0); q('qpInfo').innerHTML = '<b style="color:var(--ok)">خلصت كل الأصناف الناقصة 👏</b>'; return; } choose(S.cat.get(queue[qi].id) || queue[qi]); };
  const scanAgain = () => { if (queue) { qi++; return nextQ(); } cur = null; setStep(1); q('qpInfo').innerHTML = '<span class="mute">وجّه الكاميرا على باركود الصنف الجاي...</span>'; stopLoop = scanLoop(vid, onCode, () => done || !!cur || busy); };
  const onCode = code => {
    if (cur || done) return; beep();
    const it = S.cat.byBarcode(code);
    if (it) return choose(it);
    busy = true;
    q('qpInfo').innerHTML = `<b class="ltr">${esc(code)}</b><span class="mute">ما في صنف بهالباركود</span><div class="row" style="margin-top:8px"><button class="btn sm" id="qpNew">${ic('plus')} أضفه كصنف جديد</button><button class="btn sm line" id="qpSkip">تخطّي</button></div>`;
    q('qpNew').onclick = () => productForm(null, null, { barcode: code, onSaved: d => { busy = false; choose(S.cat.get(d.id) || d); } });
    q('qpSkip').onclick = () => { busy = false; scanAgain(); };
  };
  q('qpSkip2')?.addEventListener('click', () => { qi++; nextQ(); });
  q('qpFind')?.addEventListener('click', () => pickItem('اختار الصنف', it => { if (it) { stopLoop(); choose(it); } }));
  q('qpShot').onclick = async () => {
    if (!cur || !vid.videoWidth) return;
    const b = q('qpShot'); b.disabled = true; b.innerHTML = '<span class="spin" style="margin:0;width:20px;height:20px"></span>';
    try {
      const c = document.createElement('canvas'); c.width = vid.videoWidth; c.height = vid.videoHeight;
      c.getContext('2d').drawImage(vid, 0, 0);
      if (enhanceOn()) enhance(c);
      let img = null;
      if (q('qpW').checked) { b.innerHTML = '<span class="spin" style="margin:0;width:20px;height:20px"></span> عم بيّض الخلفية'; try { img = await whiteJpeg(c); } catch (x) { console.warn(x); } if (!img) toast('ما قدرت شيل الخلفية، انحفظت الصورة متل ما هي', ''); }
      if (!img) img = await squareImage(c.toDataURL('image/jpeg', 0.95));
      const ver = await saveItemImage(cur, img);
      await S.cat.patch(cur.id, { imgV: ver });
      saved++; toast(`انحفظت صورة «${cur.name}»`, 'good'); counts(); scanAgain();
    } catch (x) { toast(errMsg(x), 'bad'); }
    b.innerHTML = `${ic('camera')} صوّر الواجهة`;
  };
  await S.cat.ensureAll(); counts();
  if (opts.queue) { const order = SECS().map(x => x.k); queue = S.cat.list(it => !it.imgV).sort((a, b) => (order.indexOf(a.sec) - order.indexOf(b.sec)) || a.name.localeCompare(b.name, 'ar')); }
  openCam(vid).then(x => { st = x; if (done) return stopCam(st); if (queue) nextQ(); else scanAgain(); })
    .catch(() => { q('qpInfo').innerHTML = '<span class="err">تعذّر فتح الكاميرا. اسمح للتطبيق باستعمال الكاميرا من إعدادات المتصفح.</span>'; });
}

/* ---------------- نسخة احتياطية (للمالك) ---------------- */
const csvRow = a => a.map(x => { const t = String(x ?? ''); return /[",\n\r]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t; }).join(',');
function backupSheet() {
  const s = sheet(`${sheetHead('نسخة احتياطية')}<p class="mute" style="margin:-4px 0 12px">بتنزل الملفات على تلفونك بصيغة CSV (بتنفتح بـ Excel). اعملها مرة بالأسبوع واحتفظ فيها.</p>
    <div class="actions" style="flex-direction:column"><button class="btn line full" data-bk="products">${ic('box')} الأصناف (فريش والصالة)</button><button class="btn line full" data-bk="customers">${ic('users')} الزبائن</button><button class="btn line full" data-bk="fresh">${ic('basket')} طلبات الزبائن (آخر 90 يوم)</button><button class="btn line full" data-bk="orders">${ic('receipt')} الفواتير (آخر 90 يوم)</button></div>`);
  s.el.onclick = async e => {
    const b = e.target.closest('[data-bk]'); if (!b) return;
    const k = b.dataset.bk, d = dayKey(); b.disabled = true;
    try {
      let lines = [];
      if (k === 'products') { await S.cat.ensureAll(); lines = [csvRow(['الاسم', 'الباركود', 'القسم', 'الوحدة', 'السعر', 'سعر العرض', 'متوفر', 'الأكثر طلباً'])].concat(S.cat.list().map(it => csvRow([it.name, it.barcode, secName(it.sec), it.unit, it.price, it.offer ? it.offerPrice : '', it.inStock ? 'نعم' : 'لا', it.featured ? 'نعم' : '']))); }
      else if (k === 'customers') { const r = rowsOf(await getDocs(collection(db, 'customers'))); lines = [csvRow(['الاسم', 'الهاتف', 'العنوان', 'ملاحظة'])].concat(r.map(c => csvRow([c.name, c.phone, c.address, c.note]))); }
      else if (k === 'fresh') { const r = rowsOf(await getDocs(query(collection(db, 'freshOrders'), where('day', '>=', dayKey(addDays(new Date(), -90)))))); lines = [csvRow(['التاريخ', 'رقم الطلب', 'الحالة', 'الزبون', 'الهاتف', 'العنوان', 'الأصناف', 'المجموع', 'التوصيل'])].concat(r.map(o => csvRow([o.day, o.code, o.status, o.name, o.phone, o.address, (o.items || []).map(i => `${i.name} × ${i.qty}`).join(' | '), o.total, o.deliveryFee || '']))); }
      else { const r = rowsOf(await getDocs(query(collection(db, 'orders'), where('day', '>=', dayKey(addDays(new Date(), -90)))))); lines = [csvRow(['التاريخ', 'الزبون', 'الهاتف', 'المبلغ', 'المجهّز'])].concat(r.map(o => csvRow([o.day, o.customerName, o.customerPhone, o.amount, driverName(o)]))); }
      downloadText('\ufeff' + lines.join('\r\n'), `AL-MAYA-${k}-${d}.csv`);
      toast(`تم تنزيل ${lines.length - 1} سطر`, 'good');
    } catch (x) { toast(errMsg(x), 'bad'); }
    b.disabled = false;
  };
}

/* ---------------- الإعلانات المتحركة والفيديوهات ---------------- */
const ytId = u => { const m = String(u || '').match(/(?:youtu\.be\/|youtube\.com\/(?:shorts\/|watch\?(?:.*&)?v=|embed\/|live\/))([A-Za-z0-9_-]{11})/); return m ? m[1] : (/^[A-Za-z0-9_-]{11}$/.test(String(u || '').trim()) ? String(u).trim() : ''); };
const ytThumb = id => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
const promoRef = () => doc(db, 'catalog', 'promo');
async function savePromo(mut) {
  const snap = await getDoc(promoRef()), cur = { ads: [], videos: [], recipes: [], stories: [], flash: null, ...(snap.data() || {}) };
  const next = mut({ ads: [...cur.ads], videos: [...cur.videos], recipes: [...(cur.recipes || [])], stories: [...(cur.stories || [])], flash: cur.flash || null });
  await setDoc(promoRef(), { ads: next.ads, videos: next.videos, recipes: next.recipes || [], stories: next.stories || [], flash: next.flash || null, updatedAt: serverTimestamp() });
  S.promo = next;
}
const canPromo = () => can('offers');
VIEWS.promo = (v) => {
  if (!canPromo()) return VIEWS.account(v);
  const P = S.promo || { ads: [], videos: [] };
  v.innerHTML = `<div class="page-h"><h2>الإعلانات والفيديو</h2></div>
    <p class="mute" style="margin:-6px 0 12px">كل شي بتغيّره هون بيوصل لحظياً لصفحة الزبائن.</p>
    ${secH('الإعلانات المتحركة (فوق بصفحة الزبائن)', `<button class="btn sm" id="adNew">${ic('plus')} إعلان</button>`)}
    <div class="list" id="adL">${P.ads.map((a, i) => `<div class="adrow ${a.on === false ? 'off' : ''}"><span class="adthumb" ${a.imgV ? `data-media="${esc(a.id)}" data-v="${esc(a.imgV)}"` : ''}>${a.imgV ? '<span class="spin"></span>' : ic('image')}</span>
      <span class="pinfo"><b>${esc(a.title || 'إعلان بدون عنوان')}</b><span class="mute" style="font-size:13px">${a.video ? 'فيديو · ' : ''}${(a.items || []).length ? (a.items || []).length + ' صنف · ' : ''}${a.until ? 'لغاية ' + esc(a.until.split('-').reverse().join('/')) : 'بدون تاريخ'}${a.on === false ? ' · مخفي' : ''}</span></span>
      <span class="adbtns"><button class="icon-btn" data-up="${i}" aria-label="لفوق" ${i ? '' : 'disabled'}>${ic('up')}</button><button class="icon-btn" data-ed="${i}" aria-label="تعديل">${ic('edit')}</button></span></div>`).join('') || '<div class="empty">ما في إعلانات. إذا في فلاير عروض، بيطلع لحاله كإعلان.</div>'}</div>
    ${secH('فيديوهات «شاهد إعلانات المايا»', `<button class="btn sm" id="vdNew">${ic('plus')} فيديو</button>`)}
    <p class="mute" style="font-size:13px;margin:-6px 0 10px">ارفع الفيديو على يوتيوب (Shorts) وحط الرابط هون. الفيديو بيشتغل جوّا تطبيق المايا.</p>
    <div class="vdgrid">${P.videos.map((x, i) => `<div class="vdcell ${x.on === false ? 'off' : ''}"><img src="${x.yt ? ytThumb(x.yt) : 'logo.png'}" alt=""><b>${esc(x.title || 'فيديو')}</b>
      <span class="adbtns"><button class="icon-btn" data-vup="${i}" ${i ? '' : 'disabled'} aria-label="لقدّام">${ic('up')}</button><button class="icon-btn" data-vtg="${i}" aria-label="إخفاء/إظهار">${ic(x.on === false ? 'eye' : 'check')}</button><button class="icon-btn" data-vdel="${i}" aria-label="حذف">${ic('trash')}</button></span></div>`).join('') || '<div class="empty">ما في فيديوهات بعد</div>'}</div>
    ${recipesBlock(P)}
    ${promoExtras(P)}`;
  lazyMedia(v);
  v.querySelector('#rcNew').onclick = () => recipeForm(null);
  bindPromoExtras(v, P);
  v.querySelector('#rcL').onclick = e => { const b = e.target.closest('[data-red]'); if (b) recipeForm((P.recipes || [])[Number(b.dataset.red)]); };
  v.querySelector('#adNew').onclick = () => adForm(null);
  v.querySelector('#vdNew').onclick = videoForm;
  v.querySelector('#adL').onclick = async e => {
    const up = e.target.closest('[data-up]'), ed = e.target.closest('[data-ed]');
    if (ed) adForm(P.ads[Number(ed.dataset.ed)]);
    if (up) { const i = Number(up.dataset.up); try { await savePromo(p => { [p.ads[i - 1], p.ads[i]] = [p.ads[i], p.ads[i - 1]]; return p; }); VIEWS.promo(v); } catch (x) { toast(errMsg(x), 'bad'); } }
  };
  v.querySelector('.vdgrid').onclick = async e => {
    const b = e.target.closest('[data-vup],[data-vtg],[data-vdel]'); if (!b) return;
    const i = Number(b.dataset.vup ?? b.dataset.vtg ?? b.dataset.vdel);
    if (b.dataset.vdel != null && !(await ask('حذف هالفيديو من التطبيق؟', 'حذف'))) return;
    try {
      await savePromo(p => {
        if (b.dataset.vup != null) [p.videos[i - 1], p.videos[i]] = [p.videos[i], p.videos[i - 1]];
        if (b.dataset.vtg != null) p.videos[i] = { ...p.videos[i], on: p.videos[i].on === false };
        if (b.dataset.vdel != null) p.videos.splice(i, 1);
        return p;
      });
      VIEWS.promo(v);
    } catch (x) { toast(errMsg(x), 'bad'); }
  };
};
function adForm(ad) {
  const edit = !!ad; ad = ad || { id: 'ad' + Date.now().toString(36), title: '', sub: '', desc: '', video: '', until: '', items: [], on: true, text: true, flyer: false };
  let img = null, items = [...(ad.items || [])];
  const s = sheet(`${sheetHead(edit ? 'تعديل الإعلان' : 'إعلان جديد')}<form id="fAd" novalidate>
    <button type="button" class="adpick" id="adImg">${ad.imgV ? `<span data-media="${esc(ad.id)}" data-v="${esc(ad.imgV)}"><span class="spin"></span></span>` : `${ic('image')}<span>صورة الإعلان (بالعرض)</span>`}</button>
    <input type="file" id="adF" class="hide" accept="image/*">
    <label class="f"><span>العنوان</span><input class="in" name="t" maxlength="40" value="${esc(ad.title)}" placeholder="مثلاً: عروض الكريسماس"></label>
    <label class="f"><span>سطر تحت العنوان (اختياري)</span><input class="in" name="s" maxlength="60" value="${esc(ad.sub)}" placeholder="مثلاً: أسعار خاصة لفترة محدودة"></label>
    <label class="check" style="margin-top:0"><input type="checkbox" name="tx" ${ad.text !== false ? 'checked' : ''}>اكتب العنوان فوق الصورة (شيلها إذا الصورة فيها كتابة)</label>
    <label class="f"><span>رابط فيديو يوتيوب (اختياري)</span><input class="in ltr" name="vd" value="${esc(ad.video ? 'https://youtu.be/' + ad.video : '')}" placeholder="https://youtube.com/shorts/..."></label>
    <label class="f"><span>وصف بصفحة الإعلان (اختياري)</span><textarea class="in" name="d" rows="2" maxlength="300">${esc(ad.desc)}</textarea></label>
    <div class="grid2"><label class="f"><span>لغاية تاريخ (اختياري)</span><input class="in" type="date" name="u" value="${esc(ad.until || '')}"></label>
      <label class="check" style="align-self:end"><input type="checkbox" name="fl" ${ad.flyer ? 'checked' : ''}>زر «الفلاير كامل»</label></div>
    <p class="fsec">أصناف بالإعلان</p><div class="chips" id="adIt"></div>
    <button type="button" class="btn sm line" id="adAddIt" style="margin:8px 0 12px">${ic('plus')} اختار أصناف</button>
    <label class="check"><input type="checkbox" name="on" ${ad.on !== false ? 'checked' : ''}>ظاهر للزبائن</label>
    <label class="check"><input type="checkbox" name="nt">ابعت إشعار للزبائن عن هالإعلان</label>
    <div class="err" id="adErr"></div>
    <button class="btn full">${ic('check')} حفظ</button>
    ${edit ? `<button type="button" class="btn line full" id="adDel" style="margin-top:8px;color:var(--red)">${ic('trash')} حذف الإعلان</button>` : ''}</form>`);
  lazyMedia(s.el);
  const f = s.el.querySelector('#fAd'), q = id => s.el.querySelector('#' + id);
  const drawIt = () => { q('adIt').innerHTML = items.map(id => { const it = S.cat && S.cat.get(id); return `<span class="chip">${esc(it ? it.name : 'صنف محذوف')}<button type="button" data-rm="${esc(id)}" aria-label="حذف">${ic('x')}</button></span>`; }).join('') || '<span class="mute">ما في أصناف</span>'; };
  if (!S.cat) startCatalog();
  S.cat.ensureAll().then(drawIt); drawIt();
  q('adIt').onclick = e => { const b = e.target.closest('[data-rm]'); if (b) { items = items.filter(x => x !== b.dataset.rm); drawIt(); } };
  q('adAddIt').onclick = () => pickItem('اختار أصناف الإعلان', ids => { items = ids; drawIt(); }, items);
  q('adImg').onclick = () => q('adF').click();
  q('adF').onchange = async () => {
    const fl = q('adF').files[0]; if (!fl) return;
    q('adImg').innerHTML = '<div class="spin" style="margin:0"></div>';
    // صورة عريضة بجودة عالية (تحت حد التخزين)
    try { img = await drawImage(fl, 1280, 683, 850000, true); q('adImg').innerHTML = `<img src="${img}" alt="">`; } catch (e) { toast('تعذّرت قراءة الصورة', 'bad'); }
    q('adF').value = '';
  };
  f.onsubmit = async e => {
    e.preventDefault();
    const vid = ytId(f.vd.value);
    if (f.vd.value.trim() && !vid) return q('adErr').textContent = 'رابط الفيديو لازم يكون من يوتيوب';
    if (!img && !ad.imgV && !f.t.value.trim()) return q('adErr').textContent = 'حط صورة أو عنوان للإعلان';
    const btn = f.querySelector('button.btn.full'); btn.disabled = true;
    try {
      const next = { ...ad, title: f.t.value.trim(), sub: f.s.value.trim(), desc: f.d.value.trim(), video: vid, until: f.u.value || '', items, ip: Object.fromEntries(items.map(id => [id, (S.cat.get(id) || {}).pid]).filter(x => x[1])), on: f.on.checked, text: f.tx.checked, flyer: f.fl.checked };
      if (img) { const ver = Date.now(); await setDoc(doc(db, 'media', ad.id), { img, v: ver }); next.imgV = ver; MEDIA_CACHE[ad.id + ':' + ver] = img; }
      await savePromo(p => { const i = p.ads.findIndex(x => x.id === ad.id); if (i >= 0) p.ads[i] = next; else p.ads.unshift(next); return p; });
      if (f.nt.checked) pushBroadcast(next.title || 'إعلان جديد من المايا', next.sub || 'شوف الإعلان بالتطبيق', 'fresh.html#ad=' + ad.id);
      s.close(); toast('تم حفظ الإعلان', 'good'); if (S.tab === 'promo') renderTab(true);
    } catch (x) { q('adErr').textContent = errMsg(x); btn.disabled = false; }
  };
  q('adDel')?.addEventListener('click', async () => {
    if (!(await ask('حذف هالإعلان؟', 'حذف'))) return;
    try { await savePromo(p => { p.ads = p.ads.filter(x => x.id !== ad.id); return p; }); deleteDoc(doc(db, 'media', ad.id)).catch(() => {}); s.close(); toast('تم الحذف', 'good'); if (S.tab === 'promo') renderTab(true); } catch (x) { toast(errMsg(x), 'bad'); }
  });
}
function videoForm() {
  const s = sheet(`${sheetHead('فيديو جديد')}<form id="fVd" novalidate>
    <label class="f"><span>رابط يوتيوب</span><input class="in ltr" name="u" placeholder="https://youtube.com/shorts/..." autofocus></label>
    <div id="vdPrev"></div>
    <label class="f"><span>عنوان قصير (اختياري)</span><input class="in" name="t" maxlength="40" placeholder="مثلاً: عروض الملحمة"></label>
    <label class="check"><input type="checkbox" name="nt">ابعت إشعار للزبائن عن الفيديو</label>
    <div class="err" id="vdErr"></div><button class="btn full">${ic('check')} إضافة</button></form>`);
  const f = s.el.querySelector('#fVd');
  f.u.oninput = () => { const id = ytId(f.u.value); s.el.querySelector('#vdPrev').innerHTML = id ? `<img class="vdprev" src="${ytThumb(id)}" alt="">` : ''; };
  f.onsubmit = async e => {
    e.preventDefault();
    const id = ytId(f.u.value); if (!id) return s.el.querySelector('#vdErr').textContent = 'حط رابط فيديو يوتيوب صحيح';
    try {
      await savePromo(p => { p.videos.unshift({ id: 'v' + Date.now().toString(36), yt: id, title: f.t.value.trim(), on: true }); return p; });
      if (f.nt.checked) pushBroadcast('فيديو جديد من المايا', f.t.value.trim() || 'شوف الفيديو بالتطبيق', 'fresh.html#videos');
      s.close(); toast('تمت إضافة الفيديو', 'good'); if (S.tab === 'promo') renderTab(true);
    } catch (x) { s.el.querySelector('#vdErr').textContent = errMsg(x); }
  };
}

/* ---------------- الإشعارات ---------------- */
const PUSH = CFG.push || {};
const pushURL = () => String(PUSH.worker || (S.catalog || {}).pushWorker || '').trim().replace(/\/$/, '');
const pushReady = () => !!(pushURL() && PUSH.vapid);
const b64u = s => { s = String(s).replace(/-/g, '+').replace(/_/g, '/'); const raw = atob(s + '='.repeat((4 - s.length % 4) % 4)); return Uint8Array.from(raw, c => c.charCodeAt(0)); };
async function sysNotify(title, body, url, tag) {
  try {
    if (!document.hidden || !('Notification' in window) || Notification.permission !== 'granted' || !('serviceWorker' in navigator)) return;
    const r = await navigator.serviceWorker.getRegistration(); if (!r) return;
    r.showNotification(title, { body, tag, icon: 'icon-192.png', badge: 'icon-192.png', data: { url }, dir: 'rtl', lang: 'ar', renotify: true });
  } catch (e) {}
}
async function idToken() { try { return S.user && typeof S.user.getIdToken === 'function' ? await S.user.getIdToken() : ''; } catch (e) { return ''; } }
async function pushCall(path, body) {
  if (!pushReady()) return null;
  try { const r = await fetch(pushURL() + path, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(body), keepalive: true }); return r.ok ? r.json().catch(() => ({})) : null; } catch (e) { return null; }
}
const pushNotify = (type, id) => pushCall('/notify', { type, id });
async function pushBroadcast(title, body, url, seg = '') {
  if (!pushReady()) return;
  const token = await idToken(); let cursor = '', sent = 0;
  for (let i = 0; i < 200; i++) {
    const r = await pushCall('/notify', { type: 'broadcast', token, title, body, url, cursor, seg });
    if (!r) break; sent += r.sent || 0; if (!r.cursor) break; cursor = r.cursor;
  }
  if (sent) toast(`انبعت الإشعار لـ ${sent} جهاز`, 'good');
}
const notifState = () => !('Notification' in window) ? 'none' : Notification.permission;
async function enableStaffPush() {
  if (!('Notification' in window) || !('serviceWorker' in navigator)) {
    return toast(isIOS && !isStandalone() ? 'على الآيفون: ثبّت التطبيق عالشاشة الرئيسية وافتحه من الأيقونة، وبعدين فعّل الإشعارات' : 'هالجهاز ما بيدعم الإشعارات', 'bad');
  }
  const p = await Notification.requestPermission();
  if (p !== 'granted') return toast('ما تم السماح بالإشعارات. فعّلها من إعدادات التلفون', 'bad');
  if (!pushReady()) { toast('تم تفعيل الإشعارات والتطبيق مفتوح. والتلفون مسكّر بتشتغل بعد ربط Cloudflare', 'good'); renderTab(true); return; }
  try {
    const reg = await navigator.serviceWorker.ready;
    const sub = (await reg.pushManager.getSubscription()) || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(PUSH.vapid) });
    const r = await pushCall('/subscribe', { kind: 'staff', token: await idToken(), sub: sub.toJSON() });
    toast(r ? 'تم تفعيل الإشعارات على هالجهاز' : 'تعذّر ربط الإشعارات، حاول بعد شوي', r ? 'good' : 'bad');
  } catch (e) { toast('تعذّر تفعيل الإشعارات: ' + (e.message || ''), 'bad'); }
  renderTab(true);
}
const notifCard = () => `<div class="card"><div class="row" style="align-items:center"><span class="lbi">${ic('bell')}</span><div style="flex:1"><b>إشعارات هالجهاز</b><div class="mute" style="font-size:13px">${notifState() === 'granted' ? (pushReady() ? 'مفعّلة · بتوصلك حتى والتطبيق مسكّر' : 'مفعّلة والتطبيق مفتوح · والتلفون مسكّر بعد ربط Cloudflare') : 'طلب جديد، رسالة، وكل شي بيخص شغلك'}</div></div>
  <button class="btn sm ${notifState() === 'granted' ? 'line' : ''}" id="nfOn" style="flex:none">${notifState() === 'granted' ? 'إعادة الربط' : 'تفعيل'}</button></div>
  ${notifState() === 'granted' && pushReady() ? `<button class="btn line sm" id="nfTest" style="margin-top:10px">${ic('bell')} جرّب إشعار على هالجهاز</button>` : ''}
  ${ringRole() ? `<label class="check sm" style="margin-top:10px"><input type="checkbox" id="nfRing" ${ringOn() ? 'checked' : ''}>رنّة بتتكرر كل 7 ثواني لحد ما حدا يستلم الطلب الجديد</label>` : ''}
  ${S.profile && S.profile.role === 'owner' ? `<form id="fPushW" novalidate style="margin-top:12px"><label class="f"><span>رابط خادم الإشعارات (Cloudflare)</span><input class="in ltr" name="w" dir="ltr" inputmode="url" placeholder="https://almaya-push.xxxx.workers.dev" value="${esc((S.catalog || {}).pushWorker || '')}"></label><button class="btn sm">حفظ الرابط</button></form>` : ''}</div>`;
function bindNotifCard(v) {
  v.querySelector('#nfRing')?.addEventListener('change', e => { try { localStorage.setItem(RING_KEY, e.target.checked ? '1' : '0'); } catch (x) {} updateRing(); });
  v.querySelector('#nfOn')?.addEventListener('click', enableStaffPush);
  v.querySelector('#nfTest')?.addEventListener('click', async e => {
    const b = e.currentTarget; b.disabled = true;
    const r = await pushCall('/notify', { type: 'test', token: await idToken() });
    b.disabled = false;
    toast(r && r.sent ? 'انبعت. سكّر التطبيق أو اقفل الشاشة وشوف إذا وصلك' : 'ما في جهاز مربوط. اكبس «إعادة الربط» أول', r && r.sent ? 'good' : 'bad');
  });
  const f = v.querySelector('#fPushW'); if (!f) return;
  f.onsubmit = async e => {
    e.preventDefault();
    const w = f.w.value.trim().replace(/\/$/, '');
    if (w && !/^https:\/\/[a-z0-9.-]+\.workers\.dev$/i.test(w)) return toast('الرابط لازم يكون متل: https://almaya-push.xxxx.workers.dev', 'bad');
    if (w) { try { const t = await (await fetch(w)).text(); if (!/KV OK/.test(t)) return toast(/SUBS/.test(t) ? 'الخادم شغّال بس ناقصه ربط SUBS (الخطوة 5)' : 'الرابط ما رد. تأكد إنك عملت Deploy', 'bad'); } catch (x) { return toast('الرابط ما رد. تأكد إنه صحيح وإنك عملت Deploy', 'bad'); } }
    try { await saveCatalog(c => ({ ...c, pushWorker: w })); toast(w ? 'تم ربط الإشعارات ✓ اكبس «إعادة الربط»' : 'تم إلغاء الرابط', 'good'); setTimeout(() => renderTab(true), 400); } catch (x) { toast(errMsg(x), 'bad'); }
  };
}
// تسجيل خروج: هالجهاز ما عاد يوصله إشعارات الشغل
async function pushOff() {
  try { if (!('serviceWorker' in navigator)) return; const r = await navigator.serviceWorker.getRegistration(); const s = r && await r.pushManager.getSubscription(); if (s) await s.unsubscribe(); } catch (e) {}
}
const logout = async () => { await Promise.race([pushOff(), new Promise(r => setTimeout(r, 1500))]); return signOut(auth); };

/* ---------------- ادخل كزبون ---------------- */
const custLink = () => 'fresh.html?staff=1';
/* ---------------- تحديث 12: لوحة المدير، التقارير، قائمة التجهيز، صورة الطلب، البديل، النقاط، الرنّة ---------------- */

/* ---- رنّة بتضل تتكرر لحد ما حدا يستلم الطلب الجديد ---- */
const RING_KEY = 'almaya-ring';
const ringOn = () => localStorage.getItem(RING_KEY) !== '0';
let ringTimer = null, ringMuted = new Set();
const ringRole = () => S.profile && ['owner', 'admin', 'driver', 'stock'].includes(S.profile.role);
function updateRing() {
  const waiting = (S.fresh || []).filter(o => o.status === 'new' && !ringMuted.has(o.id));
  if (waiting.length && ringRole() && ringOn()) {
    if (!ringTimer) ringTimer = setInterval(() => {
      const w = (S.fresh || []).filter(o => o.status === 'new' && !ringMuted.has(o.id));
      if (!w.length || !ringOn()) return stopRing();
      if (!document.hidden) beep();
    }, 7000);
    drawRingBar(waiting.length);
  } else stopRing();
}
function stopRing() { clearInterval(ringTimer); ringTimer = null; document.getElementById('ringBar')?.remove(); }
function drawRingBar(n) {
  let bar = document.getElementById('ringBar');
  if (!bar) { bar = document.createElement('button'); bar.id = 'ringBar'; bar.className = 'ringbar'; document.body.appendChild(bar); }
  bar.innerHTML = `${ic('bell')}<span><b>${n === 1 ? 'في طلب جديد' : `في ${n} طلبات جديدة`} ما حدا استلمه</b><small>اكبس لتفتح الطلبات · الرنّة بتوقف لما ينستلم</small></span><i data-mute>إسكات</i>`;
  bar.onclick = e => {
    if (e.target.closest('[data-mute]')) { (S.fresh || []).filter(o => o.status === 'new').forEach(o => ringMuted.add(o.id)); stopRing(); return; }
    S.freshMode = 'new'; go('fresh');
  };
}

/* ---- أدوات مشتركة ---- */
const itemSec = it => it.sec || ((S.cat && S.cat.get(it.id)) || {}).sec || '';
const subsOf = o => o.subs || {};
// ردّ الزبون عالبديل: من التطبيق، أو اللي سجّله المجهّز بعد ما حكاه عالتلفون (تحديث 24)
const subAnsOf = o => { const a = { ...(o.subAns || {}) }, s = subsOf(o); for (const k in s) if (s[k] && (s[k].ph === 'ok' || s[k].ph === 'no')) a[k] = s[k].ph; return a; };
// المجموع بعد البدائل: الصنف الخالص بينشال، والبديل بينحسب إذا وافق الزبون
function adjustedTotal(o) {
  const items = o.items || [], subs = subsOf(o), ans = subAnsOf(o);
  let t = Number(o.total) || 0;
  for (const k in subs) {
    const it = items[Number(k)]; if (!it) continue;
    t -= Number(it.total) || 0;
    if (!subs[k].none && ans[k] === 'ok') t += Math.round((Number(subs[k].qty) || 0) * (Number(subs[k].price) || 0) * 100) / 100;
  }
  return Math.max(0, Math.round(t * 100) / 100);
}
const loyCfg = () => { const L = (S.catalog || {}).loyalty; return L && L.on ? { per: 1000, val: 10, ref: 0, ...L } : null; };
const mapLink = o => o.loc ? `https://maps.google.com/?q=${o.loc.lat},${o.loc.lng}` : '';
function orderTags(o) {
  const t = [];
  if (o.hasList) t.push('<span class="tag gold">صورة قائمة</span>');
  if (o.gift) t.push('<span class="tag pink">هدية</span>');
  if (o.feeAuto && !o.pickup) t.push(`<span class="tag">${esc(o.area || 'منطقة')}</span>`);
  if (o.slot && o.slot !== 'بأقرب وقت') t.push(`<span class="tag">${esc(o.slot)}</span>`);
  if (/تحويل/.test(o.payment || '')) t.push(o.paidOk ? '<span class="tag ok">التحويل وصل</span>' : o.paidClaim ? '<span class="tag warn">إيصال تحويل · تأكّد</span>' : '<span class="tag">تحويل</span>');
  if (o.issue) t.push('<span class="tag red">بلاغ مشكلة</span>');
  const subs = subsOf(o), ans = subAnsOf(o), pend = Object.keys(subs).filter(k => !subs[k].none && !ans[k]).length;
  if (pend) t.push('<span class="tag warn">بديل بانتظار الزبون</span>');
  else if (Object.keys(ans).length) t.push('<span class="tag ok">الزبون ردّ عالبديل</span>');
  if (o.usePts) t.push(`<span class="tag gold">نقاط ${num(o.usePts)}</span>`);
  if (o.donate) t.push(`<span class="tag ok">تبرّع × ${num(o.donate)}</span>`);
  if (o.pickup && !o.donate) t.push('<span class="tag">استلام من المحل</span>');
  if ((o.items || []).some(x => x.amt)) t.push('<span class="tag gold">بالمبلغ</span>');
  if (o.forDay && o.forDay !== dayKey()) t.push(`<span class="tag warn">ليوم ${esc(o.forDay.split('-').reverse().slice(0, 2).join('/'))}</span>`);
  if (o.edited) t.push('<span class="tag warn">عدّله الزبون</span>');
  if (o.coupon) t.push(`<span class="tag gold">كوبون ${esc(o.coupon.code)}</span>`);
  if (o.wheel) t.push(`<span class="tag gold">دولاب ${num(o.wheel)}</span>`);
  if (o.driverName) t.push(`<span class="tag ${o.deliveredAt ? 'ok' : ''}">${o.deliveredAt ? 'وصل' : 'مع'} ${esc(o.driverName)}</span>`);
  const fl = flagOf(o.phone); if (fl && fl.vip) t.push('<span class="tag gold">VIP</span>'); if (fl && fl.blocked) t.push('<span class="tag red">رقم محظور</span>');
  return t.join('');
}

/* ---- قائمة التجهيز مرتّبة حسب الأقسام ---- */
function pickList(o) {
  const items = (o.items || []).map((it, i) => ({ ...it, i, sec: itemSec(it) }));
  const order = secsOf(S.catalog).map(s => s.k);
  const wOrder = it => (it.w || secWorld(it.sec)) === 'hall' ? 1 : 0;
  items.sort((a, b) => wOrder(a) - wOrder(b) || (order.indexOf(a.sec) - order.indexOf(b.sec)) || a.name.localeCompare(b.name, 'ar'));
  const key = 'almaya-pick-' + o.id;
  let done = {}; try { done = JSON.parse(localStorage.getItem(key) || '{}'); } catch (e) {}
  const mayAct = o.claimedBy === S.user.uid || can('orders');
  const s = sheet(`<div id="pkW"></div>`);
  const draw = () => {
    const cur = (S.fresh || []).find(x => x.id === o.id) || o, subs = subsOf(cur), ans = subAnsOf(cur);
    Object.keys(cur.prepDone || {}).forEach(k => { if (cur.prepDone[k]) done[k] = true; });
    const n = items.length, d = items.filter(it => done[it.i]).length;
    let lastSec = null;
    s.el.querySelector('#pkW').innerHTML = `${sheetHead('قائمة تجهيز #' + (o.code || ''))}
      ${subPrefOf(o) ? `<div class="note-box" style="margin-bottom:8px">${ic('info')}<span>${esc(subPrefOf(o))}</span></div>` : ''}<div class="pkhead"><div class="vprog"><i style="width:${n ? Math.round(d / n * 100) : 0}%"></i></div><b>${d} / ${n}</b></div>
      ${cur.gift ? `<div class="note-box">${ic('gift')}<span>هدية لـ<b>${esc(cur.gift.name)}</b> <span dir="ltr">${esc(cur.gift.phone || '')}</span>${cur.gift.msg ? `<br>بطاقة: «${esc(cur.gift.msg)}»` : ''}</span></div>` : ''}
      ${cur.note ? `<div class="note-box">${ic('note')}<span>${esc(cur.note)}</span></div>` : ''}
      ${cur.hasList ? `<button class="btn sm line full" id="pkList" style="margin-bottom:10px">${ic('image')} شوف صورة قائمة الزبون</button>` : ''}
      <div class="pklist">${items.map(it => {
        const head = it.sec !== lastSec ? `<p class="pksec">${esc(WORLDS[it.w || secWorld(it.sec)] || '')} · ${esc(secName(it.sec))}</p>` : ''; lastSec = it.sec;
        const sb = subs[it.i];
        return `${head}<div class="pkrow ${done[it.i] ? 'done' : ''} ${sb ? 'sub' : ''}"><label><input type="checkbox" data-pk="${it.i}" ${done[it.i] ? 'checked' : ''}><span><b>${esc(it.name)}</b><small>${esc(qtyText(it.qty, it.unit))}${optX(it) ? ` · <b class="opt">${esc(optX(it))}</b>` : ''}</small>
          ${sb ? `<small class="sbs">${sb.none ? 'خالص · انشال من الطلب' : `البديل: ${esc(sb.name)} ${esc(qtyText(sb.qty, sb.unit))} · ${ans[it.i] === 'ok' ? (sb.ph === 'ok' ? (sb.pf ? '✓ معتمد (الزبون اختار «بدّلوه»)' : '✓ وافق عالتلفون') : '✓ وافق') : ans[it.i] === 'no' ? '✗ ما بدو بديل' : 'بانتظار الزبون'}`}</small>` : ''}</span></label>
          ${mayAct && ['awaiting', 'preparing'].includes(cur.status) && !sb ? `<button class="btn sm line" data-miss="${it.i}">خالص؟ بدّله</button>` : ''}</div>
          ${mayAct && ['awaiting', 'preparing'].includes(cur.status) && sb && !sb.none && !ans[it.i] ? `<div class="pkph"><span>حكيت الزبون عالتلفون؟</span><a class="btn sm line" href="tel:${esc(cur.phone || '')}">${ic('phone')} اتصل</a><button class="btn sm" data-ph="ok" data-i="${it.i}">وافق</button><button class="btn sm line" data-ph="no" data-i="${it.i}">رفض</button></div>` : ''}`;
      }).join('')}</div>
      <div class="actions">${mayAct && ['awaiting', 'preparing'].includes(cur.status) ? `<button class="btn" id="pkPhoto">${ic('camera')} صوّر الطلب للزبون</button>` : ''}<button class="btn line" id="pkShare">${ic('share')} مشاركة القائمة</button></div>`;
  };
  draw();
  s.el.addEventListener('change', e => { const c = e.target.closest('[data-pk]'); if (!c) return; done[c.dataset.pk] = c.checked; if (!c.checked) delete done[c.dataset.pk]; try { localStorage.setItem(key, JSON.stringify(done)); } catch (x) {} draw(); });
  s.el.addEventListener('click', e => {
    const m = e.target.closest('[data-miss]'); if (m) { const it = (o.items || [])[Number(m.dataset.miss)]; missingItem(o, Number(m.dataset.miss), it, draw); return; }
    const ph = e.target.closest('[data-ph]'); if (ph) { phoneAnswer(o, Number(ph.dataset.i), ph.dataset.ph, draw, ph); return; }
    if (e.target.closest('#pkPhoto')) photoOrder(o);
    if (e.target.closest('#pkList')) freshChat(o);
    if (e.target.closest('#pkShare')) shareText(`قائمة تجهيز طلب #${o.code}\n${items.map(it => `${done[it.i] ? '✓' : '☐'} ${it.name} · ${qtyText(it.qty, it.unit)}${it.opt ? ' · ' + it.opt : ''}`).join('\n')}`);
  });
}

/* ---- صنف خالص: بديل بموافقة الزبون ---- */
function missingItem(o, idx, it, after) {
  const s = sheet(`${sheetHead('خلص «' + (it ? it.name : '') + '»')}<p class="mute" style="margin:-4px 0 12px">اقترح بديل والزبون بيوافق أو بيرفض من التطبيق، أو شيله من الطلب.</p>
    <button class="btn full" id="msSub">${ic('search')} اختار صنف بديل</button><button class="btn line full" id="msNone" style="margin-top:8px">شيله بلا بديل</button>`);
  const saveSub = async x => {
    try {
      const cur = (S.fresh || []).find(y => y.id === o.id) || o;
      await updateDoc(doc(db, 'freshOrders', o.id), { subs: { ...subsOf(cur), [idx]: x }, subsAt: serverTimestamp(), updatedAt: serverTimestamp() });
      pushNotify('order', o.id); toast(x.none ? 'انشال الصنف من الطلب' : x.ph === 'ok' ? 'تبدّل الصنف بالطلب ✓' : 'انبعت البديل للزبون', 'good'); after && setTimeout(after, 300);
    } catch (e) { toast(errMsg(e), 'bad'); }
  };
  s.el.querySelector('#msNone').onclick = () => { s.close(); saveSub({ none: true, name: '' }); };
  s.el.querySelector('#msSub').onclick = () => { s.close(); pickItem('اختار البديل', async p => {
    if (!p) return;
    const pref = subPrefKey(o) === 's' ? '<div class="note-box" style="margin-bottom:10px">' + ic('info') + '<span>الزبون اختار «بدّلوه بشي مشابه»، فيك تعتمد البديل مباشرة.</span></div>' : '';
    const q = sheet(`${sheetHead('كمية البديل')}<p><b>${esc(p.name)}</b> · ${esc(num(priceOf(p)))} / ${esc(p.unit)}</p>${pref}<form id="fSq"><label class="f"><span>الكمية (${esc(p.unit)})</span><input class="in ltr" name="q" inputmode="decimal" value="${esc(num((it && it.qty) || 1))}"></label>
      <button class="btn full" name="go" value="ok">${ic('check')} ${subPrefKey(o) === 's' ? 'اعتمد البديل' : 'الزبون وافق (حكيته عالتلفون)'}</button><button class="btn line full" name="go" value="ask" style="margin-top:8px">${ic('send')} ابعت للزبون يوافق من التطبيق</button>
      <a class="btn line full" href="tel:${esc(o.phone || '')}" style="margin-top:8px">${ic('phone')} اتصل بالزبون</a></form>`);
    q.el.querySelector('#fSq').onsubmit = ev => { ev.preventDefault(); const qty = parseAmount(q.el.querySelector('[name=q]').value); if (!(qty > 0)) return toast('اكتب الكمية', 'bad'); const ok = (ev.submitter || {}).value === 'ok'; q.close(); saveSub({ id: p.id, name: p.name, unit: p.unit, qty, price: priceOf(p), ...(ok ? { ph: 'ok', ...(subPrefKey(o) === 's' ? { pf: 1 } : {}) } : {}) }); };
  }); };
}

// المجهّز حكى الزبون عالتلفون: منسجّل ردّه عالبديل بدل ما نستنّى التطبيق
async function phoneAnswer(o, idx, v, after, btn) {
  const cur = (S.fresh || []).find(y => y.id === o.id) || o, subs = subsOf(cur), sb = subs[idx]; if (!sb) return;
  if (btn) btn.disabled = true;
  try {
    await updateDoc(doc(db, 'freshOrders', o.id), { subs: { ...subs, [idx]: { ...sb, ph: v } }, subsAt: serverTimestamp(), updatedAt: serverTimestamp() });
    pushNotify('order', o.id); toast(v === 'ok' ? 'تبدّل الصنف بالطلب ✓' : 'انشال الصنف من الطلب', 'good'); after && setTimeout(after, 300);
  } catch (e) { toast(errMsg(e), 'bad'); if (btn) btn.disabled = false; }
}

/* ---- صورة الطلب الحقيقي قبل ما يطلع ---- */
function photoOrder(o) {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.capture = 'environment';
  inp.onchange = async () => {
    const f = inp.files[0]; if (!f) return;
    toast('عم نرفع الصورة...');
    try {
      const img = await drawImage(f, 1000, 1000, 330000, false);
      const b = writeBatch(db);
      b.set(doc(collection(db, 'freshOrders', o.id, 'msgs')), { from: 'staff', uid: S.user.uid, name: S.profile.name, text: 'صوّرنالك طلبك قبل ما يطلع 📸', kind: 'photo', img, at: serverTimestamp() });
      b.update(doc(db, 'freshOrders', o.id), { lastMsgAt: serverTimestamp(), lastMsgFrom: 'staff', lastMsgKind: 'photo', photoAt: serverTimestamp() });
      await b.commit(); pushNotify('msg', o.id); toast('انبعتت الصورة للزبون', 'good');
    } catch (x) { toast(errMsg(x), 'bad'); }
  };
  inp.click();
}

/* ---- نقاط الولاء: بتنحسب لما تتحول الفاتورة ---- */
const normPhoneS = p => { let d = latin(p).replace(/\D/g, ''); if (d.startsWith('00')) d = d.slice(2); if (d.startsWith('964')) d = '0' + d.slice(3); if (d.length === 10 && d[0] === '7') d = '0' + d; return d; };
async function lcodeS(phone) { const h = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('almaya:' + normPhoneS(phone)))); const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; return [...h.slice(0, 8)].map(b => A[b % 32]).join(''); }
async function loyaltyOnDone(freshId) {
  const L = loyCfg(); if (!L) return;
  try {
    const ref = doc(db, 'freshOrders', freshId);
    const os = await getDoc(ref); if (!os.exists()) return;
    const o = os.data(); if (o.ptsDone || o.status !== 'done') return;
    const lc = o.lc || await lcodeS(o.phone);
    const lref = doc(db, 'loyalty', lc), ls = await getDoc(lref), cur = ls.exists() ? ls.data() : null;
    const bal = cur ? Math.max(0, Number(cur.pts) || 0) : 0, used = Math.min(bal, Number(o.usePts) || 0);
    const base = adjustedTotal(o) - used * L.val, mult = tierMult(cur ? Number(cur.earned) || 0 : 0), earned = Math.floor(Math.max(0, base) / Math.max(1, L.per) * mult);
    const W = (S.catalog || {}).wheel, wp = W && W.on && o.wheel ? wheelPrizeS(freshId, W) : 0;
    let bonus = 0, rref = null;
    if (!cur && o.ref && L.ref && o.ref !== lc) { rref = doc(db, 'loyalty', o.ref); const rs = await getDoc(rref); if (rs.exists()) bonus = Number(L.ref) || 0; else rref = null; }
    const add = earned + bonus + wp, b = writeBatch(db);
    b.set(lref, { pts: increment(add - used), earned: increment(add), used: increment(used), orders: increment(1), phoneTail: normPhoneS(o.phone).slice(-4), updatedAt: serverTimestamp(), ...(cur ? {} : { createdAt: serverTimestamp(), ...(bonus ? { refBy: o.ref } : {}) }) }, { merge: true });
    if (rref && bonus) b.set(rref, { pts: increment(bonus), earned: increment(bonus), refs: increment(1), updatedAt: serverTimestamp() }, { merge: true });
    b.update(ref, { ptsDone: true, ptsEarned: add, ptsUsed: used, updatedAt: serverTimestamp() });
    await b.commit();
    if (add || used) toast(`نقاط الزبون: +${num(add)}${used ? ` · استعمل ${num(used)}` : ''}`, 'good');
  } catch (e) { console.warn('loyalty', e); }
}
// جائزة الدولاب: نفس حساب صفحة الزبون (من رقم الطلب)
function wheelPrizeS(id, W) { const P = (W.prizes || []).map(Number).filter(n => n > 0); if (!P.length) return 0; let h = 0; for (const ch of String(id)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return P[h % P.length]; }
// قيمة خصم النقاط وقت الفاتورة (قراءة وحدة)
async function ptsDiscount(o) {
  const L = loyCfg(); if (!L || !o.usePts) return 0;
  try { const d = await getDoc(doc(db, 'loyalty', o.lc || await lcodeS(o.phone))); const bal = d.exists() ? Math.max(0, Number(d.data().pts) || 0) : 0; return Math.min(bal, Number(o.usePts) || 0) * L.val; } catch (e) { return 0; }
}

/* ---- «نبّهني»: لما يرجع صنف أو ينزل سعره ---- */
async function notifyWatchers(it, kind) {
  if (!pushReady()) return;
  pushCall('/notify', { type: 'item', id: it.id, token: await idToken(), title: kind === 'back' ? 'رجع متوفر بالمايا 🎉' : 'نزل سعر صنف بمفضّلتك', body: `${it.name} · ${num(priceOf(it))} ${(S.catalog || {}).currency || ''}`.trim(), url: `fresh.html#p=${encodeURIComponent(it.id)}&pp=${encodeURIComponent(it.pid || '')}` });
}

/* ---- تفتيح تلقائي لصور الأصناف (نفس الجودة، بس ضو أحلى) ---- */
const ENH_KEY = 'almaya-enhance';
const enhanceOn = () => localStorage.getItem(ENH_KEY) !== '0';
function enhance(c) {
  try {
    const x = c.getContext('2d'), W = c.width, H = c.height, d = x.getImageData(0, 0, W, H), p = d.data;
    const hist = [new Uint32Array(256), new Uint32Array(256), new Uint32Array(256)];
    const step = Math.max(1, Math.floor((W * H) / 40000)) * 4;
    let n = 0; for (let i = 0; i < p.length; i += step) { hist[0][p[i]]++; hist[1][p[i + 1]]++; hist[2][p[i + 2]]++; n++; }
    const pct = (h, q) => { let a = 0, t = n * q; for (let v = 0; v < 256; v++) { a += h[v]; if (a >= t) return v; } return 255; };
    const lo = Math.min(pct(hist[0], .01), pct(hist[1], .01), pct(hist[2], .01)), hi = Math.max(pct(hist[0], .99), pct(hist[1], .99), pct(hist[2], .99));
    if (hi - lo < 40) return;
    const lut = new Uint8Array(256);
    for (let v = 0; v < 256; v++) { const s = Math.min(255, Math.max(0, (v - lo) * 255 / (hi - lo))); const lift = 255 * Math.pow(s / 255, 0.9); lut[v] = Math.round(v * 0.35 + lift * 0.65); }
    for (let i = 0; i < p.length; i += 4) { p[i] = lut[p[i]]; p[i + 1] = lut[p[i + 1]]; p[i + 2] = lut[p[i + 2]]; }
    x.putImageData(d, 0, 0);
  } catch (e) {}
}

/* ---- لوحة المدير + تقارير أونلاين ---- */
VIEWS.dash = async (v) => {
  S.dashRange = S.dashRange || 1;
  const N = S.dashRange, cat = S.catalog || catalogOf();
  if (!S.cat && can('stock')) startCatalog();
  const idx = (S.cat && S.cat.S.index) || {};
  const ent = Object.values(idx), total = ent.reduce((a, e) => a + (e.n || 0), 0);
  const hasStats = ent.length && ent.every(e => 'i' in e);
  const noImg = hasStats ? total - ent.reduce((a, e) => a + (e.i || 0), 0) : null, out = hasStats ? ent.reduce((a, e) => a + (e.x || 0), 0) : null;
  v.innerHTML = `${seasonBanner()}<div id="q14"></div><div class="page-h"><h2>لوحة المايا</h2></div>
    <div class="seg seg3" id="dR">${[[1, 'اليوم'], [7, '7 أيام'], [30, '30 يوم']].map(([k, l]) => `<button data-r="${k}" class="${N === k ? 'on' : ''}">${l}</button>`).join('')}</div>
    <div id="dBody"><div class="spin"></div></div>
    ${can('stock') ? `<h3 class="dsec">صحة الأصناف</h3><div class="tiles t3"><div class="tile"><small>كل الأصناف</small><b>${num(total)}</b></div><div class="tile"><small>بلا صور</small><b style="color:${noImg ? 'var(--red)' : 'inherit'}">${noImg == null ? '—' : num(noImg)}</b></div><div class="tile"><small>خالصة</small><b>${out == null ? '—' : num(out)}</b></div></div>
      <div class="sgrid" style="margin-top:10px"><button class="btn sm" id="dPh">${ic('camera')} صوّر الأصناف الناقصة</button><button class="btn sm line" id="dOut">${ic('box')} الأصناف الخالصة</button></div>` : ''}`;
  v.querySelectorAll('#dR button').forEach(b => b.onclick = () => { S.dashRange = Number(b.dataset.r); VIEWS.dash(v); }); inboxChip();
  v.querySelector('#dPh')?.addEventListener('click', () => quickPhoto(v, { queue: true }));
  v.querySelector('#dOut')?.addEventListener('click', () => { S.stockCat = 'out'; S.stockW = 'all'; go('stock'); });
  let rows;
  try { rows = rowsOf(await getDocs(query(collection(db, 'freshOrders'), where('day', '>=', dayKey(addDays(new Date(), -(N - 1))))))); }
  catch (e) { v.querySelector('#dBody').innerHTML = `<div class="empty">${esc(errMsg(e))}</div>`; return; }
  if (S.tab !== 'dash') return;
  S.dashRows = rows;
  const done = rows.filter(o => o.status === 'done'), canc = rows.filter(o => o.status === 'canceled'), act = rows.filter(o => ['new', 'awaiting', 'preparing'].includes(o.status));
  const rev = done.reduce((a, o) => a + adjustedTotal(o) + (Number(o.deliveryFee) || 0), 0);
  const rated = done.filter(o => o.rating), avgR = rated.length ? rated.reduce((a, o) => a + o.rating, 0) / rated.length : 0;
  const ms = t => t && t.toMillis ? t.toMillis() : 0;
  const preps = {}; done.forEach(o => { const k = o.claimedName || '—'; const p = preps[k] || (preps[k] = { n: 0, t: 0, c: 0 }); p.n++; const d = ms(o.doneAt) - ms(o.claimedAt); if (d > 0 && d < 864e5) { p.t += d; p.c++; } });
  const items = {}; done.forEach(o => (o.items || []).forEach((it, i) => { if (subsOf(o)[i]) return; const k = it.name; const x = items[k] || (items[k] = { q: 0, v: 0, n: 0, up: 0, dn: 0 }); x.q += Number(it.qty) || 0; x.v += Number(it.total) || 0; x.n++; const r = (o.itemRates || {})[i]; if (r === 1) x.up++; if (r === -1) x.dn++; }));
  const top = Object.entries(items).sort((a, b) => b[1].v - a[1].v).slice(0, 10);
  const bad = Object.entries(items).filter(([, x]) => x.dn).sort((a, b) => b[1].dn - a[1].dn).slice(0, 6);
  const hours = new Array(24).fill(0); rows.forEach(o => { const t = ms(o.createdAt); if (t) hours[Number(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hour12: false, timeZone: 'Asia/Baghdad' }).format(new Date(t))) % 24]++; });
  const hmax = Math.max(1, ...hours);
  const areas = {}; rows.forEach(o => { const a = o.area || String(o.address || '').split(/[،,\-\s]/).filter(Boolean)[0] || '—'; areas[a] = (areas[a] || 0) + 1; });
  const topA = Object.entries(areas).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const issues = rows.filter(o => o.issue);
  v.querySelector('#dBody').innerHTML = `<div class="tiles t4"><div class="tile"><small>الطلبات</small><b>${rows.length}</b></div><div class="tile"><small>تمّت</small><b style="color:var(--ok)">${done.length}</b></div><div class="tile"><small>شغّالة</small><b>${act.length}</b></div><div class="tile"><small>ملغية</small><b>${canc.length}</b></div></div>
    <div class="tiles t3" style="margin-top:8px"><div class="tile"><small>المبيعات</small><b>${esc(num(rev))}</b></div><div class="tile"><small>متوسط الطلب</small><b>${esc(num(done.length ? Math.round(rev / done.length) : 0))}</b></div><div class="tile"><small>التقييم</small><b>${avgR ? avgR.toFixed(1) + ' ★' : '—'}</b></div></div>
    ${issues.length ? `<div class="note-box" style="margin-top:10px">${ic('alert')}<span>${issues.length} بلاغ مشكلة: ${issues.slice(0, 6).map(o => '#' + esc(o.code)).join('، ')}</span></div>` : ''}
    <h3 class="dsec">ساعات الذروة</h3><div class="hbars">${hours.map((n, h) => `<i style="height:${Math.round(n / hmax * 100)}%" title="${h}:00 · ${n}"><span>${h % 3 === 0 ? h : ''}</span></i>`).join('')}</div>
    <h3 class="dsec">أكتر الأصناف مبيعاً</h3>${top.length ? `<table class="t"><thead><tr><th>الصنف</th><th>الكمية</th><th>المبيع</th></tr></thead><tbody>${top.map(([k, x]) => `<tr><td>${esc(k)}</td><td>${esc(num(x.q))}</td><td class="n">${esc(num(x.v))}</td></tr>`).join('')}</tbody></table>` : '<div class="empty">ما في مبيعات بهالفترة</div>'}
    ${bad.length ? `<h3 class="dsec">أصناف اشتكوا من طزاجتها</h3><table class="t"><tbody>${bad.map(([k, x]) => `<tr><td>${esc(k)}</td><td>👎 ${x.dn}</td><td>👍 ${x.up}</td></tr>`).join('')}</tbody></table>` : ''}
    <h3 class="dsec">أكتر المناطق طلباً</h3><table class="t"><tbody>${topA.map(([k, n]) => `<tr><td>${esc(k)}</td><td class="n">${n}</td></tr>`).join('') || '<tr><td>—</td></tr>'}</tbody></table>
    <h3 class="dsec">المجهزين</h3><table class="t"><thead><tr><th>المجهز</th><th>طلبات</th><th>متوسط التجهيز</th></tr></thead><tbody>${Object.entries(preps).sort((a, b) => b[1].n - a[1].n).map(([k, p]) => `<tr><td>${esc(k)}</td><td>${p.n}</td><td>${p.c ? Math.round(p.t / p.c / 60000) + ' دقيقة' : '—'}</td></tr>`).join('') || '<tr><td>—</td></tr>'}</tbody></table>
    <button class="btn line full" id="dCsv" style="margin-top:12px">${ic('download')} تصدير Excel للطلبات</button>
    <button class="btn line full" id="dMon" style="margin-top:8px">${ic('file')} التقرير الشهري PDF</button>`;
  v.querySelector('#dMon')?.addEventListener('click', monthlyReportSheet);
  dashExtras(v, rows);
  v.querySelector('#dCsv').onclick = () => {
    const head = ['الرقم', 'التاريخ', 'الحالة', 'الزبون', 'الهاتف', 'المنطقة', 'الأصناف', 'المجموع', 'التوصيل', 'الدفع', 'المجهز', 'التقييم'];
    const lines = rows.map(o => [o.code, o.day, (FSTAT[o.status] || [''])[0], o.name, o.phone, o.area || '', (o.items || []).length, adjustedTotal(o), Number(o.deliveryFee) || 0, o.payment, o.claimedName || '', o.rating || '']);
    const blob = new Blob(['\ufeff' + [head, ...lines].map(csvRow).join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `AL-MAYA-orders-${dayKey()}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  };
};
// ملخص صغير فوق صفحة الطلبات للمالك والإدارة
function dashStrip() {
  if (!(isOwner() || S.profile.role === 'admin' || can('reports'))) return '';
  const today = (S.fresh || []).filter(o => o.day === dayKey());
  return `<button class="dstrip" id="dStrip">${ic('chart')}<span><b>اليوم: ${today.length} طلب</b><small>اكبس لتفتح لوحة المايا والتقارير</small></span>${ic('chevron')}</button>`;
}

/* ---- الوصفات (لمسؤول العروض) ---- */
function recipesBlock(P) {
  const R = P.recipes || [];
  return `${secH('وصفات من المايا', `<button class="btn sm" id="rcNew">${ic('plus')} وصفة</button>`)}
    <p class="mute" style="font-size:13px;margin:-6px 0 10px">الزبون بيشوف الوصفة وبيحط كل مكوّناتها بالسلة بكبسة وحدة.</p>
    <div class="list" id="rcL">${R.map((r, i) => `<div class="adrow ${r.on === false ? 'off' : ''}"><span class="adthumb" ${r.imgV ? `data-media="${esc(r.id)}" data-v="${esc(r.imgV)}"` : ''}>${r.imgV ? '<span class="spin"></span>' : ic('image')}</span><span class="pinfo"><b>${esc(r.title)}</b><span class="mute" style="font-size:13px">${(r.items || []).length} مكوّن${r.on === false ? ' · مخفية' : ''}</span></span><span class="adbtns"><button class="icon-btn" data-red="${i}" aria-label="تعديل">${ic('edit')}</button></span></div>`).join('') || '<div class="empty">ما في وصفات بعد</div>'}</div>`;
}
function recipeForm(r) {
  const edit = !!r; r = r || { id: 'rc' + Date.now().toString(36), title: '', sub: '', steps: '', items: [], on: true };
  let img = null, items = (r.items || []).map(x => ({ ...x }));
  const s = sheet(`${sheetHead(edit ? 'تعديل الوصفة' : 'وصفة جديدة')}<form id="fRc" novalidate>
    <button type="button" class="adpick" id="rcImg">${r.imgV ? `<span data-media="${esc(r.id)}" data-v="${esc(r.imgV)}"><span class="spin"></span></span>` : `${ic('image')}<span>صورة الطبخة</span>`}</button><input type="file" id="rcF" class="hide" accept="image/*">
    <label class="f"><span>اسم الوصفة</span><input class="in" name="t" maxlength="50" value="${esc(r.title)}" placeholder="مثلاً: دولمة عراقية"></label>
    <label class="f"><span>سطر تعريف (اختياري)</span><input class="in" name="s" maxlength="90" value="${esc(r.sub)}" placeholder="مثلاً: لـ6 أشخاص · ساعتين"></label>
    <p class="fsec">المكوّنات من أصناف المايا</p><div id="rcIt"></div><button type="button" class="btn sm line" id="rcAdd" style="margin:8px 0 12px">${ic('plus')} اختار المكوّنات</button>
    <label class="f"><span>طريقة التحضير (كل خطوة بسطر)</span><textarea class="in" name="st" rows="5">${esc(r.steps)}</textarea></label>
    <label class="check"><input type="checkbox" name="on" ${r.on !== false ? 'checked' : ''}>ظاهرة للزبائن</label>
    <div class="err" id="rcErr"></div><button class="btn full">${ic('check')} حفظ</button>
    ${edit ? `<button type="button" class="btn line full" id="rcDel" style="margin-top:8px;color:var(--red)">${ic('trash')} حذف الوصفة</button>` : ''}</form>`);
  lazyMedia(s.el);
  const f = s.el.querySelector('#fRc'), q = id => s.el.querySelector('#' + id);
  const drawIt = () => { q('rcIt').innerHTML = items.map((x, i) => { const it = S.cat && S.cat.get(x.id); return `<div class="row rcrow"><span style="flex:1">${esc(it ? it.name : x.n || 'صنف محذوف')}</span><input class="in ltr" data-rq="${i}" value="${esc(num(x.q || 1))}" inputmode="decimal" style="width:70px"><span class="mute">${esc(it ? it.unit : '')}</span><button type="button" class="icon-btn" data-rrm="${i}">${ic('x')}</button></div>`; }).join('') || '<span class="mute">ما في مكوّنات</span>'; };
  if (!S.cat) startCatalog(); S.cat.ensureAll().then(drawIt); drawIt();
  q('rcIt').oninput = e => { const t = e.target.closest('[data-rq]'); if (t) items[Number(t.dataset.rq)].q = parseAmount(t.value) || 1; };
  q('rcIt').onclick = e => { const b = e.target.closest('[data-rrm]'); if (b) { items.splice(Number(b.dataset.rrm), 1); drawIt(); } };
  q('rcAdd').onclick = () => pickItem('اختار المكوّنات', ids => { const keep = new Map(items.map(x => [x.id, x])); items = ids.map(id => keep.get(id) || { id, q: 1 }); drawIt(); }, items.map(x => x.id));
  q('rcImg').onclick = () => q('rcF').click();
  q('rcF').onchange = async () => { const fl = q('rcF').files[0]; if (!fl) return; q('rcImg').innerHTML = '<div class="spin" style="margin:0"></div>'; try { img = await drawImage(fl, 1000, 640, 450000, true); q('rcImg').innerHTML = `<img src="${img}" alt="">`; } catch (e) { toast('تعذّرت قراءة الصورة', 'bad'); } };
  f.onsubmit = async e => {
    e.preventDefault();
    if (!f.t.value.trim()) return q('rcErr').textContent = 'اكتب اسم الوصفة';
    if (!items.length) return q('rcErr').textContent = 'اختار مكوّن واحد على الأقل';
    const btn = f.querySelector('button.btn.full'); btn.disabled = true;
    try {
      const next = { ...r, title: f.t.value.trim(), sub: f.s.value.trim(), steps: f.st.value.trim().slice(0, 2000), items: items.map(x => ({ id: x.id, q: Number(x.q) || 1, n: (S.cat.get(x.id) || {}).name || x.n || '' })), ip: Object.fromEntries(items.map(x => [x.id, (S.cat.get(x.id) || {}).pid]).filter(x => x[1])), on: f.on.checked };
      if (img) { const ver = Date.now(); await setDoc(doc(db, 'media', r.id), { img, v: ver }); next.imgV = ver; MEDIA_CACHE[r.id + ':' + ver] = img; }
      await savePromo(p => { const L = p.recipes || (p.recipes = []); const i = L.findIndex(x => x.id === r.id); if (i >= 0) L[i] = next; else L.unshift(next); return p; });
      s.close(); toast('تم حفظ الوصفة', 'good'); if (S.tab === 'promo') renderTab(true);
    } catch (x) { q('rcErr').textContent = errMsg(x); btn.disabled = false; }
  };
  q('rcDel')?.addEventListener('click', async () => { if (!(await ask('حذف هالوصفة؟', 'حذف'))) return; try { await savePromo(p => { p.recipes = (p.recipes || []).filter(x => x.id !== r.id); return p; }); deleteDoc(doc(db, 'media', r.id)).catch(() => {}); s.close(); if (S.tab === 'promo') renderTab(true); } catch (x) { toast(errMsg(x), 'bad'); } });
}
/* ---------------- تحديث 13: السائقين، الكاش، المخزون، السجل، ملف الزبون، الشكاوى، الطباعة، القفل ---------------- */
const dayN = () => dayNum();
const dateToDay = v => v ? Math.floor(new Date(v + 'T12:00:00').getTime() / 864e5) : 0;
const dayToDate = n => n ? new Date(n * 864e5).toISOString().slice(0, 10) : '';

/* ---- 79 سجل التعديلات ---- */
function audit(action, target, detail) {
  try { setDoc(doc(collection(db, 'audit')), { uid: S.user.uid, name: S.profile.name, action: String(action).slice(0, 40), target: String(target || '').slice(0, 120), detail: String(detail || '').slice(0, 300), at: serverTimestamp() }).catch(() => {}); } catch (e) {}
}

/* ---- 60/85 إحصاءات اليوم (الأكثر طلباً + عدد الطلبات) ---- */
async function statsOnDone(freshId) {
  try {
    const os = await getDoc(doc(db, 'freshOrders', freshId)); if (!os.exists()) return;
    const o = os.data(), subs = o.subs || {}, ans = subAnsOf(o), items = {};
    (o.items || []).forEach((it, i) => {
      if (String(it.id || '')[0] === '_') return;
      const sb = subs[i]; if (sb && (sb.none || ans[i] !== 'ok')) return;
      const id = sb ? sb.id : it.id, cur = S.cat && S.cat.get(id);
      items[id] = { q: increment(Number(sb ? sb.qty : it.qty) || 1), n: (sb ? sb.name : it.name).slice(0, 120), u: sb ? sb.unit || '' : it.unit || '', p: Number(sb ? sb.price : it.price) || 0, pid: (cur && cur.pid) || it.pid || '', c: (cur && cur.sec) || it.sec || '', iv: (cur && cur.imgV) || 0, s: (cur && cur.step) || 1 };
    });
    await setDoc(doc(db, 'stats', o.day || dayKey()), { orders: increment(1), items, ...(o.donate ? { donate: increment(Number(o.donate) || 0) } : {}), updatedAt: serverTimestamp() }, { merge: true });
    if (o.donate) setDoc(doc(db, 'stats', 'donate'), { n: increment(Number(o.donate) || 0), updatedAt: serverTimestamp() }, { merge: true }).catch(() => {});
    if (o.coupon && o.coupon.code) updateDoc(doc(db, 'coupons', o.coupon.code), { used: increment(1) }).catch(() => {});
  } catch (e) { console.warn('stats', e); }
}

/* ---- 76 كميات المخزون: بتنقص مع الفاتورة ---- */
async function applyStock(o) {
  if (!S.cat) startCatalog();
  await S.cat.ensureAll();
  const subs = o.subs || {}, ans = subAnsOf(o), rows = [];
  (o.items || []).forEach((it, i) => {
    const sb = subs[i]; if (sb && (sb.none || ans[i] !== 'ok')) return;
    const cur = S.cat.get(sb ? sb.id : it.id); if (!cur || cur.qty == null) return;
    const q = Math.max(0, Math.round((cur.qty - (Number(sb ? sb.qty : it.qty) || 0)) * 100) / 100);
    rows.push({ ...cur, qty: q, inStock: q > 0 ? cur.inStock : false });
  });
  if (rows.length) await S.cat.apply(rows, [], secWorld);
  return rows.length;
}
async function stockOnDone(freshId) {
  try {
    if (can('stock')) { const os = await getDoc(doc(db, 'freshOrders', freshId)); if (!os.exists() || os.data().stockDone) return; await applyStock(os.data()); await updateDoc(doc(db, 'freshOrders', freshId), { stockDone: true, updatedAt: serverTimestamp() }); }
    else await updateDoc(doc(db, 'freshOrders', freshId), { stockPending: true, updatedAt: serverTimestamp() });
  } catch (e) { console.warn('stock', e); }
}
// تطبيق المخزن بيخلّص الخصم المعلّق لما يكون مفتوح
let stockBusy = false;
function watchPendingStock() {
  if (!can('stock') || S._stockWatch) return;
  S._stockWatch = true;
  S.unsubs.push(onSnapshot(query(collection(db, 'freshOrders'), where('stockPending', '==', true)), async s => {
    if (stockBusy || !s.size) return; stockBusy = true;
    for (const d of s.docs) { try { await applyStock(d.data()); await updateDoc(d.ref, { stockPending: deleteField(), stockDone: true, updatedAt: serverTimestamp() }); } catch (e) { console.warn('pending stock', e); } }
    stockBusy = false;
  }, () => {}));
}

/* ---- 80 ملف الزبون (VIP / حظر / ملاحظة) ---- */
function watchFlags() {
  if (S._flagWatch) return; S._flagWatch = true;
  S.unsubs.push(onSnapshot(collection(db, 'custFlags'), s => { S.flags = {}; s.docs.forEach(d => S.flags[d.id] = d.data()); if (S.tab === 'fresh') renderTab(true); }, () => {}));
}
const flagOf = phone => (S.flags || {})[keyPhone(phone || '')] || null;
async function customerFile(o) {
  const ph = keyPhone(o.phone), fl = flagOf(o.phone) || {};
  const s = sheet(`${sheetHead('ملف الزبون')}<div id="cfB"><div class="spin"></div></div>`);
  let rows = [];
  try { rows = rowsOf(await getDocs(query(collection(db, 'freshOrders'), where('phone', '==', o.phone), limit(60)))).sort((a, b) => tsOf(b) - tsOf(a)); } catch (e) {}
  const done = rows.filter(x => x.status === 'done'), spent = done.reduce((a, x) => a + adjustedTotal(x), 0), rated = done.filter(x => x.rating);
  s.el.querySelector('#cfB').innerHTML = `<h3 style="margin:0 0 4px">${esc(o.name)} ${fl.vip ? '<span class="tag gold">VIP</span>' : ''}${fl.blocked ? '<span class="tag red">محظور</span>' : ''}</h3><p class="mute ltr" style="text-align:start;margin:0 0 10px">${esc(o.phone)}</p>
    <div class="tiles t3"><div class="tile"><small>الطلبات</small><b>${rows.length}</b></div><div class="tile"><small>صرف</small><b>${esc(num(spent))}</b></div><div class="tile"><small>التقييم</small><b>${rated.length ? (rated.reduce((a, x) => a + x.rating, 0) / rated.length).toFixed(1) : '—'}</b></div></div>
    <form id="cfF" style="margin-top:12px"><label class="check"><input type="checkbox" name="v" ${fl.vip ? 'checked' : ''}>زبون VIP (بيطلع بنجمة عند الطلب)</label><label class="check"><input type="checkbox" name="b" ${fl.blocked ? 'checked' : ''}>رقم مزعج / محظور (بيطلع تنبيه أحمر)</label>
      <label class="f"><span>ملاحظة عن الزبون</span><input class="in" name="n" value="${esc(fl.note || '')}" maxlength="200" placeholder="مثلاً: بيحب اللحم بلا دهن"></label><button class="btn full">${ic('check')} حفظ</button></form>
    <p class="fsec">آخر الطلبات</p>${rows.slice(0, 12).map(x => `<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line2)"><b class="ltr">#${esc(x.code || '')}</b><span class="mute" style="flex:1">${esc(x.day || '')} · ${esc((FSTAT[x.status] || [''])[0])}</span><b>${esc(num(adjustedTotal(x)))}</b></div>`).join('') || '<div class="empty">ما في طلبات</div>'}`;
  s.el.querySelector('#cfF').onsubmit = async e => {
    e.preventDefault(); const f = e.target;
    try { await setDoc(doc(db, 'custFlags', ph), { vip: f.v.checked, blocked: f.b.checked, note: f.n.value.trim().slice(0, 200), name: String(o.name || '').slice(0, 80), by: S.profile.name, updatedAt: serverTimestamp() }); audit('ملف زبون', o.phone, `${f.v.checked ? 'VIP ' : ''}${f.b.checked ? 'محظور' : ''}`); s.close(); toast('تم الحفظ', 'good'); } catch (x) { toast(errMsg(x), 'bad'); }
  };
}

/* ---- 69/70 تسليم لسائق + صفحة السائق ---- */
function handoff(o) {
  const L = (S.settings.driversList || []).filter(d => d.uid !== S.user.uid);
  const s = sheet(`${sheetHead('سلّم الطلب #' + (o.code || '') + ' لسائق')}<div class="list">${[{ uid: S.user.uid, name: S.profile.name + ' (أنا)' }, ...L].map(d => `<button class="prod pick" data-du="${esc(d.uid)}" data-dn="${esc(d.name.replace(' (أنا)', ''))}"><span class="thumb none">${ic('truck')}</span><span class="pinfo"><b>${esc(d.name)}</b></span></button>`).join('')}</div>${L.length ? '' : '<p class="mute" style="font-size:13px">قائمة السوّاقين بتتحدّث لحالها لما المالك يفتح صفحة «الموظفون».</p>'}`);
  s.el.onclick = async e => {
    const b = e.target.closest('[data-du]'); if (!b) return;
    try { await updateDoc(doc(db, 'freshOrders', o.id), { driverUid: b.dataset.du, driverName: b.dataset.dn, driverOpen: b.dataset.du, outAt: serverTimestamp(), updatedAt: serverTimestamp() }); pushNotify('order', o.id); s.close(); toast(`انسلّم الطلب لـ${b.dataset.dn}`, 'good'); }
    catch (x) { toast(errMsg(x), 'bad'); }
  };
}
const grandOf = o => Math.max(0, adjustedTotal(o) + (Number(o.deliveryFee) || 0) - ((o.coupon && o.coupon.off) || 0) - (Number(o.ptsUsed) || 0) * ((loyCfg() || {}).val || 0));
VIEWS.deliv = (v) => {
  if (S._delivUn) S._delivUn();
  v.innerHTML = `${seasonBanner()}<div class="page-h"><h2>توصيلاتي</h2></div><div id="dvB"><div class="spin"></div></div><div id="dvT"></div>`;
  S._delivUn = onSnapshot(query(collection(db, 'freshOrders'), where('driverOpen', '==', S.user.uid)), s => {
    if (S.tab !== 'deliv') return;
    const rows = rowsOf(s).sort((a, b) => String(a.area || a.address).localeCompare(String(b.area || b.address), 'ar'));
    const B = v.querySelector('#dvB'); if (!B) return;
    B.innerHTML = rows.map(o => `<div class="fcard"><div class="fh"><b class="ltr">#${esc(o.code)}</b>${o.area ? `<span class="tag">${esc(o.area)}</span>` : ''}${o.nearAt ? '<span class="tag ok">بلّغت إنك قرّبت</span>' : ''}</div>
      <div class="fcust"><b>${esc(o.gift ? o.gift.name + ' (هدية)' : o.name)}</b> · <span dir="ltr">${esc(o.gift && o.gift.phone ? o.gift.phone : o.phone)}</span></div><div class="mute" style="font-size:14px">${esc(o.address || '')}</div>
      <div class="ffoot"><span class="mute">${esc(o.payment || '')}</span><b class="famt">${esc(money(grandOf(o)))}</b></div>
      <div class="cact">${contactButtons(o.gift && o.gift.phone ? o.gift.phone : o.phone, o.name)}${o.loc ? `<a class="btn sm line" href="${esc(mapLink(o))}" target="_blank" rel="noopener">${ic('pin')} الموقع</a>` : ''}<button class="btn sm line" data-near="${esc(o.id)}">${ic('bell')} قرّبت</button><button class="btn sm" data-dlv="${esc(o.id)}">${ic('check')} تم التسليم</button></div></div>`).join('') || '<div class="empty">ما في طلبات معك هلق</div>';
    B.onclick = e => {
      const n = e.target.closest('[data-near]'), d = e.target.closest('[data-dlv]'), o = rows.find(x => x.id === (n || d || {}).dataset?.near || x.id === (n || d || {}).dataset?.dlv);
      if (n && o) updateDoc(doc(db, 'freshOrders', o.id), { nearAt: serverTimestamp(), updatedAt: serverTimestamp() }).then(() => { pushNotify('order', o.id); toast('بلّغنا الزبون إنك قرّبت', 'good'); }).catch(x => toast(errMsg(x), 'bad'));
      if (d && o) deliverSheet(o);
    };
  }, e => { const B = v.querySelector('#dvB'); if (B) B.innerHTML = `<div class="empty">${esc(errMsg(e))}</div>`; });
  getDocs(query(collection(db, 'freshOrders'), where('cashBy', '==', S.user.uid), where('day', '==', dayKey()))).then(s => {
    const r = rowsOf(s), sum = r.reduce((a, o) => a + (Number(o.cashIn) || 0), 0), T = v.querySelector('#dvT');
    if (T) T.innerHTML = `<div class="card" style="margin-top:12px"><b>اليوم: ${r.length} توصيلة</b><div class="mute">الكاش معك: <b style="color:var(--ink)">${esc(money(sum))}</b></div></div>`;
  }).catch(() => {});
};
function deliverSheet(o) {
  let img = null; const cash = /نقد|كاش/.test(o.payment || '') || !/تحويل|بطاقة/.test(o.payment || '');
  const s = sheet(`${sheetHead('تسليم الطلب #' + (o.code || ''))}<button type="button" class="adpick" id="dlI">${ic('camera')}<span>صورة الطلب عند الباب (اختياري)</span></button>
    <form id="dlF"><label class="f"><span>المبلغ اللي استلمته كاش</span><input class="in ltr" name="c" inputmode="numeric" value="${cash ? esc(String(grandOf(o))) : '0'}"></label><button class="btn full">${ic('check')} تم التسليم</button></form>`);
  s.el.querySelector('#dlI').onclick = () => { const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.capture = 'environment'; inp.onchange = async () => { const f = inp.files[0]; if (!f) return; img = await drawImage(f, 1000, 1000, 330000, false); s.el.querySelector('#dlI').innerHTML = `<img src="${img}" alt="">`; }; inp.click(); };
  s.el.querySelector('#dlF').onsubmit = async e => {
    e.preventDefault(); const c = parseAmount(e.target.c.value) || 0;
    try {
      const b = writeBatch(db), r = doc(db, 'freshOrders', o.id);
      if (img) b.set(doc(collection(db, 'freshOrders', o.id, 'msgs')), { from: 'staff', uid: S.user.uid, name: S.profile.name, text: 'وصل طلبك ✓ شكراً لثقتك بالمايا', kind: 'delivered', img, at: serverTimestamp() });
      b.update(r, { deliveredAt: serverTimestamp(), driverOpen: deleteField(), cashIn: c, cashBy: S.user.uid, updatedAt: serverTimestamp(), ...(img ? { lastMsgAt: serverTimestamp(), lastMsgFrom: 'staff', lastMsgKind: 'delivered' } : {}) });
      await b.commit(); pushNotify(img ? 'msg' : 'order', o.id); s.close(); toast('تم التسليم ✓', 'good');
    } catch (x) { toast(errMsg(x), 'bad'); }
  };
}
// قائمة السوّاقين (بيحدّثها المالك لحاله)
function syncDrivers(users) {
  if (!isOwner() || !users) return;
  const list = Object.values(users).filter(u => u.active && !u.deleted && ['driver', 'admin', 'stock', 'owner'].includes(u.role)).map(u => ({ uid: u.id, name: u.name })).sort((a, b) => a.name.localeCompare(b.name, 'ar'));
  if (JSON.stringify(list) !== JSON.stringify(S.settings.driversList || [])) setDoc(doc(db, 'meta', 'settings'), { driversList: list }, { merge: true }).catch(() => {});
}

/* ---- 84 طباعة فاتورة حرارية 80 ملم ---- */
function printOrder(o) {
  const subs = o.subs || {}, ans = subAnsOf(o), fee = Number(o.deliveryFee) || 0, off = (o.coupon && o.coupon.off) || 0;
  const rows = (o.items || []).map((it, i) => subs[i] ? (subs[i].none || ans[i] !== 'ok' ? '' : `<tr><td>${esc(subs[i].name)}</td><td>${esc(num(subs[i].qty))}</td><td>${esc(num(subs[i].qty * subs[i].price))}</td></tr>`) : `<tr><td>${esc(it.name)}${optX(it) ? '<br><small>' + esc(optX(it)) + '</small>' : ''}</td><td>${esc(num(it.qty))}</td><td>${esc(num(it.total))}</td></tr>`).join('');
  const w = window.open('', '_blank'); if (!w) return toast('اسمح بالنوافذ المنبثقة للطباعة', 'bad');
  w.document.write(`<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>#${esc(o.code)}</title><style>@page{size:80mm auto;margin:3mm}body{width:74mm;margin:0;font-family:Tahoma,Arial,sans-serif;font-size:12px;color:#000}h1{font-size:16px;text-align:center;margin:4px 0}p{margin:2px 0}table{width:100%;border-collapse:collapse}td{padding:3px 0;border-bottom:1px dashed #999;vertical-align:top}td:nth-child(2),td:nth-child(3){text-align:left;white-space:nowrap;padding-right:4px}.t td{border:0;font-weight:bold}.c{text-align:center}</style></head><body>
    <h1>AL-MAYA Hyper Market</h1><p class="c">طلب #${esc(o.code)} · ${esc(o.day || '')}</p><p>الزبون: ${esc(o.name)} · <span dir="ltr">${esc(o.phone)}</span></p><p>${o.pickup ? 'استلام من المحل' : 'العنوان: ' + esc(o.address || '')}${o.area ? ' · ' + esc(o.area) : ''}</p>${o.gift ? `<p>هدية لـ${esc(o.gift.name)}: «${esc(o.gift.msg || '')}»</p>` : ''}${o.note ? `<p>ملاحظة: ${esc(o.note)}</p>` : ''}
    <table>${rows}</table><table class="t"><tr><td>المجموع</td><td>${esc(num(adjustedTotal(o)))}</td></tr>${fee ? `<tr><td>التوصيل</td><td>${esc(num(fee))}</td></tr>` : ''}${off ? `<tr><td>خصم</td><td>-${esc(num(off))}</td></tr>` : ''}<tr><td>الإجمالي</td><td>${esc(num(adjustedTotal(o) + fee - off))}</td></tr></table>
    <p class="c">${esc(o.payment || '')}</p><p class="c">شكراً لاختياركم المايا</p><p class="c" style="font-size:10px">Powered by ALBARO</p><script>setTimeout(()=>{print();},300)<\/script></body></html>`);
  w.document.close();
}

/* ---- 78 تغيير أسعار قسم بنسبة ---- */
function bulkPrice(v) {
  const s = sheet(`${sheetHead('تغيير أسعار قسم بنسبة')}<form id="bpF">
    <label class="f"><span>القسم</span><select class="in" name="c"><option value="">كل الأصناف</option>${SECS().map(x => `<option value="${esc(x.k)}">${esc(x.n)}</option>`).join('')}</select></label>
    <div class="grid2"><label class="f"><span>النسبة % (سالب للتنزيل)</span><input class="in ltr" name="p" inputmode="decimal" placeholder="مثلاً 10 أو -5"></label><label class="f"><span>تقريب لأقرب</span><select class="in" name="r"><option value="250">250</option><option value="500">500</option><option value="1000">1000</option><option value="50">50</option></select></label></div>
    <label class="check"><input type="checkbox" name="o">غيّر أسعار العروض كمان</label><p class="mute" id="bpP"></p><button class="btn full">${ic('check')} طبّق</button></form>`);
  const f = s.el.querySelector('#bpF');
  const calc = () => { const p = parseFloat(latin(f.p.value).replace(',', '.')), r = Number(f.r.value) || 250; const L = S.cat.list(it => !f.c.value || it.sec === f.c.value); const rnd = x => Math.max(r, Math.round(x / r) * r); return { p, L, rows: isFinite(p) && p ? L.map(it => ({ ...it, price: rnd(it.price * (1 + p / 100)), offerPrice: f.o.checked && it.offerPrice ? rnd(it.offerPrice * (1 + p / 100)) : it.offerPrice })).map(it => ({ ...it, offer: it.offer && it.offerPrice < it.price, offerPrice: it.offerPrice < it.price ? it.offerPrice : 0 })) : [] }; };
  f.oninput = () => { const c = calc(); s.el.querySelector('#bpP').textContent = c.rows.length ? `رح يتغيّر سعر ${c.rows.length} صنف. مثال: ${c.L[0].name}: ${num(c.L[0].price)} ← ${num(c.rows[0].price)}` : ''; };
  f.onsubmit = async e => {
    e.preventDefault(); const c = calc(); if (!c.rows.length) return toast('اكتب النسبة', 'bad');
    if (!(await ask(`تغيير سعر ${c.rows.length} صنف بنسبة ${c.p}%؟`, 'طبّق'))) return;
    try { for (let i = 0; i < c.rows.length; i += 1500) await S.cat.apply(c.rows.slice(i, i + 1500), [], secWorld); audit('تغيير أسعار بنسبة', f.c.value ? secName(f.c.value) : 'كل الأصناف', `${c.p}% · ${c.rows.length} صنف`); s.close(); toast('تم تغيير الأسعار', 'good'); VIEWS.stock(v, true); } catch (x) { toast(errMsg(x), 'bad'); }
  };
}

/* ---- 64 «ذبح اليوم» بكبسة ---- */
function slaughterToday(v) {
  pickItem('اختار اللحوم اللي انذبحت اليوم', async ids => {
    if (!ids || !ids.length) return;
    const rows = ids.map(id => S.cat.get(id)).filter(Boolean).map(it => ({ ...it, slaughter: dayN() }));
    try { await S.cat.apply(rows, [], secWorld); audit('ذبح اليوم', `${rows.length} صنف`, ''); toast(`تعلّم ${rows.length} صنف «ذبح اليوم»`, 'good'); VIEWS.stock(v, true); } catch (x) { toast(errMsg(x), 'bad'); }
  }, S.cat.list(it => it.slaughter === dayN()).map(it => it.id));
}

/* ---- 46 طلبات الزبائن لأصناف مش موجودة ---- */
async function requestsSheet() {
  const s = sheet(`${sheetHead('أصناف طلبها الزبائن')}<div id="rqL"><div class="spin"></div></div>`);
  const draw = async () => {
    let rows = []; try { rows = rowsOf(await getDocs(query(collection(db, 'requests'), orderBy('at', 'desc'), limit(100)))); } catch (e) { s.el.querySelector('#rqL').innerHTML = `<div class="empty">${esc(errMsg(e))}</div>`; return; }
    s.el.querySelector('#rqL').innerHTML = rows.map(r => `<div class="prod ${r.status === 'done' ? 'out' : ''}"><span class="pinfo"><b>${esc(r.name)}</b><span class="mute" style="font-size:13px">${esc(r.note || '')}${r.phone ? ` · <span dir="ltr">${esc(r.phone)}</span>` : ''} · ${esc(fmtDate(toDate(r.at)))}</span></span>${r.status === 'done' ? '<span class="tag ok">تم</span>' : `<button class="btn sm line" data-rq="${esc(r.id)}">تم</button>`}${r.phone ? `<a class="icon-btn" href="${esc(waLink(r.phone, `مرحباً، معك ${SHOP}. الصنف اللي طلبته «${r.name}» صار متوفر 🎉`))}" target="_blank" rel="noopener">${ic('wa')}</a>` : ''}</div>`).join('') || '<div class="empty">ما في طلبات</div>';
  };
  s.el.onclick = async e => { const b = e.target.closest('[data-rq]'); if (!b) return; try { await updateDoc(doc(db, 'requests', b.dataset.rq), { status: 'done', by: S.profile.name }); draw(); } catch (x) { toast(errMsg(x), 'bad'); } };
  draw();
}

/* ---- 81 الشكاوى + تعويض بنقاط ---- */
function resolveIssue(o, after) {
  const L = loyCfg();
  const s = sheet(`${sheetHead('حل بلاغ #' + (o.code || ''))}<form id="isF"><label class="f"><span>شو عملتوا؟ (بيشوفها الزبون)</span><input class="in" name="n" maxlength="200" placeholder="مثلاً: بدّلنا الطماطة، واعتذار منك"></label>
    ${L && (o.lc || o.phone) ? `<label class="f"><span>تعويض بنقاط (اختياري)</span><input class="in ltr" name="p" inputmode="numeric" placeholder="مثلاً 50"></label>` : ''}<button class="btn full">${ic('check')} البلاغ انحل</button></form>`);
  s.el.querySelector('#isF').onsubmit = async e => {
    e.preventDefault(); const f = e.target, pts = f.p ? Math.max(0, Math.round(parseAmount(f.p.value) || 0)) : 0;
    try {
      if (pts) { const lc = o.lc || await lcodeS(o.phone); await setDoc(doc(db, 'loyalty', lc), { pts: increment(pts), earned: increment(pts), updatedAt: serverTimestamp() }, { merge: true }); }
      await updateDoc(doc(db, 'freshOrders', o.id), { issueState: 'done', issueNote: f.n.value.trim().slice(0, 200), compPts: pts, updatedAt: serverTimestamp() });
      pushNotify('order', o.id); audit('حل بلاغ', '#' + o.code, f.n.value.trim() + (pts ? ` · تعويض ${pts} نقطة` : '')); s.close(); toast('تم', 'good'); after && after();
    } catch (x) { toast(errMsg(x), 'bad'); }
  };
}

/* ---- 83 ردود جاهزة بيعدّلها المالك ---- */
const DEFAULT_QUICK = ['طلبك قيد التجهيز الآن', 'السوّاق في الطريق إليك', 'أحد الأصناف غير متوفر، هل نستبدله بصنف مشابه؟', 'شكراً لك، طلبك جاهز'];
const quickReplies = () => (S.settings.quickReplies && S.settings.quickReplies.length ? S.settings.quickReplies : DEFAULT_QUICK);
function editQuick() {
  const s = sheet(`${sheetHead('الردود الجاهزة')}<form id="qrF"><label class="f"><span>كل رد بسطر</span><textarea class="in" name="t" rows="7">${esc(quickReplies().join('\n'))}</textarea></label><button class="btn full">${ic('check')} حفظ</button></form>`);
  s.el.querySelector('#qrF').onsubmit = async e => { e.preventDefault(); const L = e.target.t.value.split('\n').map(x => x.trim()).filter(Boolean).slice(0, 12).map(x => x.slice(0, 120)); try { await setDoc(doc(db, 'meta', 'settings'), { quickReplies: L }, { merge: true }); s.close(); toast('تم الحفظ', 'good'); } catch (x) { toast(errMsg(x), 'bad'); } };
}

/* ---- 86/87 قفل برمز PIN + خروج تلقائي ---- */
const PIN_KEY = 'almaya-pin', IDLE_KEY = 'almaya-idle', ACT_KEY = 'almaya-active';
const sha = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('almaya-pin:' + t)))].map(b => b.toString(16).padStart(2, '0')).join('');
let lockShown = false, hiddenAt = 0;
function showLock() {
  if (lockShown || !localStorage.getItem(PIN_KEY) || !S.user) return; lockShown = true;
  const box = document.createElement('div'); box.className = 'pinlock';
  box.innerHTML = `<img src="mark.png" alt=""><h2>أدخل رمز القفل</h2><input class="in ltr" id="pinIn" type="password" inputmode="numeric" maxlength="6" autocomplete="off"><p class="err" id="pinE"></p><button class="btn" id="pinGo">فتح</button><button class="btn line" id="pinOut" style="margin-top:8px">نسيت الرمز؟ تسجيل خروج</button>`;
  document.body.appendChild(box); setTimeout(() => box.querySelector('#pinIn').focus(), 100);
  const go = async () => { if ((await sha(box.querySelector('#pinIn').value)) === localStorage.getItem(PIN_KEY)) { box.remove(); lockShown = false; touchActive(); } else { box.querySelector('#pinE').textContent = 'الرمز غلط'; box.querySelector('#pinIn').value = ''; } };
  box.querySelector('#pinGo').onclick = go; box.querySelector('#pinIn').onkeydown = e => { if (e.key === 'Enter') go(); };
  box.querySelector('#pinOut').onclick = () => { localStorage.removeItem(PIN_KEY); box.remove(); lockShown = false; logout(); };
}
const touchActive = () => { try { localStorage.setItem(ACT_KEY, String(Date.now())); } catch (e) {} };
function checkIdle() {
  const h = Number(localStorage.getItem(IDLE_KEY)) || 0, last = Number(localStorage.getItem(ACT_KEY)) || Date.now();
  if (h && S.user && Date.now() - last > h * 36e5) { toast('انسجّل خروجك لأن التطبيق انترك فترة طويلة'); logout(); return true; }
  return false;
}
document.addEventListener('visibilitychange', () => { if (document.hidden) { hiddenAt = Date.now(); touchActive(); } else if (S.user) { if (checkIdle()) return; if (hiddenAt && Date.now() - hiddenAt > 60000) showLock(); } });
['pointerdown', 'keydown'].forEach(ev => document.addEventListener(ev, () => { if (!touchActive._t || Date.now() - touchActive._t > 30000) { touchActive._t = Date.now(); touchActive(); } }, { passive: true }));
const lockCard = () => `<div class="card"><b>${ic('lock')} أمان هالتلفون</b>
  <div class="row" style="margin-top:10px;align-items:center"><span style="flex:1">${localStorage.getItem(PIN_KEY) ? 'قفل برمز مفعّل' : 'قفل التطبيق برمز PIN'}</span><button class="btn sm ${localStorage.getItem(PIN_KEY) ? 'line' : ''}" id="pinSet" style="flex:none">${localStorage.getItem(PIN_KEY) ? 'إلغاء القفل' : 'فعّل'}</button></div>
  <label class="f" style="margin-top:10px"><span>خروج تلقائي إذا ما انستعمل التطبيق</span><select class="in" id="idleSel">${[[0, 'أبداً'], [4, '4 ساعات'], [8, '8 ساعات'], [12, '12 ساعة'], [24, 'يوم']].map(([k, l]) => `<option value="${k}" ${Number(localStorage.getItem(IDLE_KEY) || 0) === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
  ${isOwner() ? `<button class="btn sm line" id="qrEd" style="margin-top:6px">${ic('chat')} تعديل الردود الجاهزة للمحادثة</button>` : ''}</div>`;
function bindLockCard(v) {
  v.querySelector('#pinSet')?.addEventListener('click', async () => {
    if (localStorage.getItem(PIN_KEY)) { localStorage.removeItem(PIN_KEY); toast('لغيت القفل'); return renderTab(true); }
    const s = sheet(`${sheetHead('رمز القفل')}<form id="pnF"><label class="f"><span>رمز من 4 لـ6 أرقام</span><input class="in ltr" name="a" type="password" inputmode="numeric" maxlength="6"></label><label class="f"><span>أعد الرمز</span><input class="in ltr" name="b" type="password" inputmode="numeric" maxlength="6"></label><button class="btn full">حفظ</button></form>`);
    s.el.querySelector('#pnF').onsubmit = async e => { e.preventDefault(); const a = latin(e.target.a.value), b = latin(e.target.b.value); if (!/^\d{4,6}$/.test(a)) return toast('الرمز لازم يكون 4 لـ6 أرقام', 'bad'); if (a !== b) return toast('الرمزين مش متل بعض', 'bad'); localStorage.setItem(PIN_KEY, await sha(a)); s.close(); toast('تفعّل القفل ✓', 'good'); renderTab(true); };
  });
  v.querySelector('#idleSel')?.addEventListener('change', e => { localStorage.setItem(IDLE_KEY, e.target.value); touchActive(); toast('تم'); });
  v.querySelector('#qrEd')?.addEventListener('click', editQuick);
}

/* ---- 88 شريط التحديث + 89 سجل الأعطال ---- */
if ('serviceWorker' in navigator) {
  let had = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (!had) { had = true; return; } if (document.querySelector('.updbar')) return; const b = document.createElement('button'); b.className = 'updbar'; b.innerHTML = `${ic('star')} في نسخة جديدة من التطبيق · اكبس لتحدّث`; b.onclick = () => location.reload(); document.body.appendChild(b); });
  setInterval(() => navigator.serviceWorker.getRegistration().then(r => r && r.update()).catch(() => {}), 30 * 6e4);
}
let errN = 0;
function logErr(msg, src) { if (errN++ >= 5 || location.hostname === 'localhost') return; setDoc(doc(collection(db, 'errors')), { msg: String(msg || '').slice(0, 300), src: String(src || '').slice(0, 200), page: 'staff', uid: (S.user && S.user.uid) || '', ua: navigator.userAgent.slice(0, 160), at: serverTimestamp() }).catch(() => {}); }
window.addEventListener('error', e => logErr(e.message, `${e.filename || ''}:${e.lineno || ''}`));
window.addEventListener('unhandledrejection', e => logErr(e.reason && (e.reason.message || e.reason), 'promise'));

/* ---- 54/55/56/61 ستوريات، عرض الساعة، كوبونات، إشعار لفئة (بصفحة الإعلانات) ---- */
function promoExtras(P) {
  const st = (P.stories || []).filter(x => Date.now() - (Number(x.at) || 0) < 864e5), F = P.flash;
  return `${secH('ستوريات (بتختفي بعد 24 ساعة)', `<button class="btn sm" id="stNew">${ic('plus')} ستوري</button>`)}
    <div class="vdgrid">${st.map(x => `<div class="vdcell"><span class="adthumb" data-media="${esc(x.id)}" data-v="${esc(x.imgV)}" style="width:100%;height:120px"><span class="spin"></span></span><b>${esc(x.title || 'ستوري')}</b><span class="adbtns"><button class="icon-btn" data-stdel="${esc(x.id)}">${ic('trash')}</button></span></div>`).join('') || '<div class="empty">ما في ستوريات اليوم</div>'}</div>
    ${secH('عرض الساعة (مع عدّاد)', `<button class="btn sm" id="flNew">${ic('plus')} ${F && F.until > Date.now() ? 'تعديل' : 'عرض جديد'}</button>`)}
    <p class="mute" style="font-size:13px;margin:-6px 0 10px">${F && F.until > Date.now() && F.on !== false ? `شغّال: «${esc(F.title)}» لغاية ${esc(new Date(F.until).toLocaleString('ar-IQ-u-nu-latn', { timeStyle: 'short', dateStyle: 'short' }))} · ${(F.items || []).length} صنف` : 'ما في عرض ساعة شغّال. حط أسعار العرض على الأصناف من «المخزون»، وبعدين اختارها هون.'}</p>
    ${secH('كوبونات الخصم', `<button class="btn sm" id="cpNew">${ic('plus')} كوبون</button>`)}<div class="list" id="cpL"><div class="spin"></div></div>
    ${secH('إشعار لفئة من الزبائن', '')}<form id="sgF" class="card"><label class="f"><span>لمين؟</span><select class="in" name="g"><option value="">كل الزبائن</option>${SECS().map(x => `<option value="${esc(x.k)}">اللي بيشتروا ${esc(x.n)}</option>`).join('')}</select></label><label class="f"><span>العنوان</span><input class="in" name="t" maxlength="60" placeholder="مثلاً: لحم غنم طازة اليوم"></label><label class="f"><span>النص</span><input class="in" name="b" maxlength="140" placeholder="مثلاً: خصم 15% لغاية المسا"></label><button class="btn full">${ic('send')} ابعت الإشعار</button></form>`;
}
function bindPromoExtras(v, P) {
  lazyMedia(v);
  v.querySelector('#stNew').onclick = () => storyForm();
  v.querySelector('#flNew').onclick = () => flashForm(P.flash);
  v.querySelector('#cpNew').onclick = () => couponForm();
  v.querySelectorAll('[data-stdel]').forEach(b => b.onclick = async () => { if (!(await ask('حذف هالستوري؟', 'حذف'))) return; await savePromo(p => { p.stories = (p.stories || []).filter(x => x.id !== b.dataset.stdel); return p; }); deleteDoc(doc(db, 'media', b.dataset.stdel)).catch(() => {}); renderTab(true); });
  v.querySelector('#sgF').onsubmit = async e => { e.preventDefault(); const f = e.target; if (!f.t.value.trim()) return toast('اكتب العنوان', 'bad'); if (!pushReady()) return toast('لازم تربط Cloudflare أول (حسابي ← الإشعارات)', 'bad'); await pushBroadcast(f.t.value.trim(), f.b.value.trim(), 'fresh.html', f.g.value); audit('إشعار لفئة', f.g.value || 'الكل', f.t.value.trim()); f.reset(); };
  getDocs(collection(db, 'coupons')).then(s => { const L = v.querySelector('#cpL'); if (!L) return; L.innerHTML = rowsOf(s).map(c => `<div class="prod ${c.on === false ? 'out' : ''}"><span class="pinfo"><b class="ltr" style="text-align:start">${esc(c.id)}</b><span class="mute" style="font-size:13px">${c.type === 'amt' ? esc(num(c.v)) + ' د.ع' : esc(c.v) + '%'}${c.min ? ' · فوق ' + esc(num(c.min)) : ''}${c.until ? ' · لغاية ' + esc(c.until) : ''} · استُعمل ${c.used || 0}${c.max ? '/' + c.max : ''}</span></span><button class="icon-btn" data-cpt="${esc(c.id)}" data-on="${c.on === false ? 1 : 0}">${ic(c.on === false ? 'eye' : 'check')}</button></div>`).join('') || '<div class="empty">ما في كوبونات</div>'; L.onclick = async e => { const b = e.target.closest('[data-cpt]'); if (!b) return; await updateDoc(doc(db, 'coupons', b.dataset.cpt), { on: b.dataset.on === '1' }); renderTab(true); }; }).catch(() => {});
}
function storyForm() {
  let img = null;
  const s = sheet(`${sheetHead('ستوري جديدة')}<button type="button" class="adpick tall" id="sfI">${ic('image')}<span>صورة بالطول</span></button><input type="file" id="sfF" class="hide" accept="image/*">
    <form id="sfX"><label class="f"><span>عنوان قصير</span><input class="in" name="t" maxlength="30" placeholder="مثلاً: لحم طازة اليوم"></label><label class="f"><span>زر «شوف العرض» يروح على (اختياري)</span><select class="in" name="l"><option value="">بلا زر</option><option value="#d=all">كل العروض</option><option value="#w=fresh">فريش</option><option value="#w=hall">الصالة</option></select></label><button class="btn full">${ic('check')} نشر الستوري</button></form>`);
  s.el.querySelector('#sfI').onclick = () => s.el.querySelector('#sfF').click();
  s.el.querySelector('#sfF').onchange = async () => { const f = s.el.querySelector('#sfF').files[0]; if (!f) return; img = await drawImage(f, 720, 1280, 600000, true); s.el.querySelector('#sfI').innerHTML = `<img src="${img}" alt="">`; };
  s.el.querySelector('#sfX').onsubmit = async e => {
    e.preventDefault(); if (!img) return toast('اختار صورة', 'bad');
    const id = 'st' + Date.now().toString(36), ver = Date.now();
    try { await setDoc(doc(db, 'media', id), { img, v: ver }); MEDIA_CACHE[id + ':' + ver] = img; await savePromo(p => { p.stories = [{ id, imgV: ver, title: e.target.t.value.trim(), link: e.target.l.value, at: Date.now() }, ...(p.stories || []).filter(x => Date.now() - (Number(x.at) || 0) < 864e5)].slice(0, 15); return p; }); s.close(); toast('انتشرت الستوري', 'good'); renderTab(true); } catch (x) { toast(errMsg(x), 'bad'); }
  };
}
function flashForm(F) {
  F = F && F.until > Date.now() ? F : { title: 'عرض الساعة', items: [], on: true };
  let items = [...(F.items || [])];
  const s = sheet(`${sheetHead('عرض الساعة')}<form id="ffF"><label class="f"><span>العنوان</span><input class="in" name="t" maxlength="40" value="${esc(F.title || '')}"></label>
    <label class="f"><span>كم ساعة؟</span><select class="in" name="h">${[1, 2, 3, 6, 12, 24].map(h => `<option value="${h}">${h} ساعة</option>`).join('')}</select></label>
    <p class="fsec">الأصناف (لازم يكون عليها سعر عرض)</p><div class="chips" id="ffIt"></div><button type="button" class="btn sm line" id="ffAdd" style="margin:8px 0 12px">${ic('plus')} اختار أصناف</button>
    <label class="check"><input type="checkbox" name="n">ابعت إشعار للزبائن</label><button class="btn full">${ic('check')} شغّل العرض</button>${F.until ? `<button type="button" class="btn line full" id="ffStop" style="margin-top:8px;color:var(--red)">وقّف العرض</button>` : ''}</form>`);
  const draw = () => { s.el.querySelector('#ffIt').innerHTML = items.map(id => { const it = S.cat && S.cat.get(id); return `<span class="chip">${esc(it ? it.name : '…')}${it && !it.offer ? ' ⚠' : ''}</span>`; }).join('') || '<span class="mute">ما في أصناف</span>'; };
  if (!S.cat) startCatalog(); S.cat.ensureAll().then(draw); draw();
  s.el.querySelector('#ffAdd').onclick = () => pickItem('أصناف عرض الساعة', ids => { items = ids; draw(); }, items);
  s.el.querySelector('#ffF').onsubmit = async e => {
    e.preventDefault(); if (!items.length) return toast('اختار أصناف', 'bad');
    const f = e.target, until = Date.now() + Number(f.h.value) * 36e5, next = { title: f.t.value.trim() || 'عرض الساعة', until, items, ip: Object.fromEntries(items.map(id => [id, (S.cat.get(id) || {}).pid]).filter(x => x[1])), on: true };
    try { await savePromo(p => { p.flash = next; return p; }); if (f.n.checked) pushBroadcast(`⏰ ${next.title}`, `لغاية ${f.h.value} ساعة بس`, 'fresh.html'); audit('عرض الساعة', next.title, `${items.length} صنف · ${f.h.value} ساعة`); s.close(); toast('اشتغل العرض', 'good'); renderTab(true); } catch (x) { toast(errMsg(x), 'bad'); }
  };
  s.el.querySelector('#ffStop')?.addEventListener('click', async () => { await savePromo(p => { p.flash = null; return p; }); s.close(); renderTab(true); });
}
function couponForm() {
  const s = sheet(`${sheetHead('كوبون خصم')}<form id="cfX"><label class="f"><span>الكود (أحرف إنكليزي وأرقام)</span><input class="in ltr" name="c" maxlength="20" placeholder="MAYA10" style="text-transform:uppercase"></label>
    <div class="grid2"><label class="f"><span>النوع</span><select class="in" name="t"><option value="pct">نسبة %</option><option value="amt">مبلغ ثابت</option></select></label><label class="f"><span>القيمة</span><input class="in ltr" name="v" inputmode="numeric" placeholder="10"></label></div>
    <div class="grid2"><label class="f"><span>لطلب فوق (اختياري)</span><input class="in ltr" name="m" inputmode="numeric"></label><label class="f"><span>لغاية (اختياري)</span><input class="in" type="date" name="u"></label></div>
    <label class="f"><span>أقصى عدد مرات (اختياري)</span><input class="in ltr" name="x" inputmode="numeric"></label><button class="btn full">${ic('check')} حفظ</button></form>`);
  s.el.querySelector('#cfX').onsubmit = async e => {
    e.preventDefault(); const f = e.target, code = f.c.value.trim().toUpperCase().replace(/[^A-Z0-9]/g, ''), v = parseAmount(f.v.value);
    if (code.length < 3) return toast('الكود لازم يكون 3 أحرف على الأقل', 'bad'); if (!(v > 0) || (f.t.value === 'pct' && v > 90)) return toast('القيمة مش صحيحة', 'bad');
    try { await setDoc(doc(db, 'coupons', code), { type: f.t.value, v, min: parseAmount(f.m.value) || 0, until: f.u.value || '', max: Math.round(parseAmount(f.x.value) || 0), used: 0, on: true, by: S.profile.name, at: serverTimestamp() }); audit('كوبون', code, `${v}${f.t.value === 'pct' ? '%' : ''}`); s.close(); toast('انحفظ الكوبون', 'good'); renderTab(true); } catch (x) { toast(errMsg(x), 'bad'); }
  };
}

/* ---- لوحة المايا: كاش السائقين، الشكاوى، السجل، الأعطال، لوحة الشرف، نسب الرضا ---- */
async function dashExtras(v, rows) {
  const box = document.createElement('div'); box.id = 'dX'; v.querySelector('#dBody').appendChild(box);
  const ms = t => t && t.toMillis ? t.toMillis() : 0;
  const drivers = {}; rows.filter(o => o.cashBy).forEach(o => { const k = o.cashBy, d = drivers[k] || (drivers[k] = { name: o.driverName || '—', n: 0, cash: 0, r: 0, rc: 0 }); d.n++; d.cash += Number(o.cashIn) || 0; if (o.driverRating) { d.r += o.driverRating; d.rc++; } });
  const preps = {}; rows.filter(o => o.status === 'done' && o.claimedName).forEach(o => { const p = preps[o.claimedName] || (preps[o.claimedName] = { n: 0, r: 0, rc: 0 }); p.n++; if (o.rating) { p.r += o.rating; p.rc++; } });
  const star = Object.entries(preps).sort((a, b) => (b[1].n + (b[1].rc ? b[1].r / b[1].rc : 0)) - (a[1].n + (a[1].rc ? a[1].r / a[1].rc : 0)))[0];
  let settled = {}; if (S.dashRange === 1) { try { const s = await getDocs(query(collection(db, 'cash'), where('day', '==', dayKey()))); s.docs.forEach(d => settled[d.data().uid] = d.data()); } catch (e) {} }
  box.innerHTML = `${star ? `<div class="honor">${ic('star')}<span><small>لوحة الشرف · ${S.dashRange === 1 ? 'اليوم' : S.dashRange + ' يوم'}</small><b>${esc(star[0])}</b><small>${star[1].n} طلب${star[1].rc ? ' · ★ ' + (star[1].r / star[1].rc).toFixed(1) : ''}</small></span></div>` : ''}
    ${Object.keys(drivers).length ? `<h3 class="dsec">كاش السائقين</h3><table class="t"><thead><tr><th>السائق</th><th>توصيلات</th><th>الكاش</th><th>تقييم</th><th></th></tr></thead><tbody>${Object.entries(drivers).map(([uid, d]) => `<tr><td>${esc(d.name)}</td><td>${d.n}</td><td class="n">${esc(num(d.cash))}</td><td>${d.rc ? '★ ' + (d.r / d.rc).toFixed(1) : '—'}</td><td>${S.dashRange === 1 && isOwner() ? (settled[uid] ? '<span class="tag ok">استلمت</span>' : `<button class="btn sm line" data-cash="${esc(uid)}" data-amt="${d.cash}" data-nm="${esc(d.name)}">استلمت</button>`) : ''}</td></tr>`).join('')}</tbody></table>` : ''}
    <h3 class="dsec">الشكاوى</h3><div id="dIss"><div class="spin"></div></div>
    ${can('stock') ? `<h3 class="dsec">صلاحية قربت تخلص (7 أيام)</h3><div id="dExp"></div>` : ''}
    ${isOwner() || S.profile.role === 'admin' ? `<h3 class="dsec">سجل التعديلات</h3><div id="dAud"><div class="spin"></div></div>` : ''}
    ${isOwner() ? `<h3 class="dsec">سجل الأعطال</h3><div id="dErr"></div>` : ''}`;
  box.onclick = async e => { const b = e.target.closest('[data-cash]'); if (!b) return; if (!(await ask(`استلمت ${num(b.dataset.amt)} من ${b.dataset.nm}؟`, 'إي استلمت'))) return; await setDoc(doc(db, 'cash', `${dayKey()}_${b.dataset.cash}`), { day: dayKey(), uid: b.dataset.cash, name: b.dataset.nm, amount: Number(b.dataset.amt), by: S.profile.name, at: serverTimestamp() }); audit('استلام كاش', b.dataset.nm, num(b.dataset.amt)); VIEWS.dash(v); };
  // نسب الرضا: بتنتشر لحالها من آخر 30 يوم
  if (S.dashRange === 30 && can('stock')) { const R = {}; rows.forEach(o => Object.entries(o.itemRates || {}).forEach(([i, r]) => { const it = (o.items || [])[Number(i)]; if (!it || !it.id) return; const x = R[it.id] || (R[it.id] = [0, 0]); if (r === 1) x[0]++; if (r === -1) x[1]++; })); if (Object.keys(R).length) setDoc(doc(db, 'stats', 'rates'), { items: R, updatedAt: serverTimestamp() }).catch(() => {}); }
  getDocs(query(collection(db, 'freshOrders'), where('issue', '==', true), limit(40))).then(s => {
    const L = rowsOf(s).sort((a, b) => (a.issueState === 'done') - (b.issueState === 'done') || tsOf(b) - tsOf(a)), el = box.querySelector('#dIss'); if (!el) return;
    el.innerHTML = L.map(o => `<div class="prod ${o.issueState === 'done' ? 'out' : ''}"><span class="pinfo"><b>#${esc(o.code)} · ${esc(o.name)}</b><span class="mute" style="font-size:13px">${o.issueState === 'done' ? 'انحل' + (o.compPts ? ' · تعويض ' + o.compPts + ' نقطة' : '') : 'مفتوح'} · ${esc(o.day || '')}</span></span><button class="btn sm line" data-chat="${esc(o.id)}">${ic('chat')}</button>${o.issueState === 'done' ? '' : `<button class="btn sm" data-res="${esc(o.id)}">حل</button>`}</div>`).join('') || '<div class="empty">ما في شكاوى 👏</div>';
    el.onclick = e => { const r = e.target.closest('[data-res]'), c = e.target.closest('[data-chat]'), o = L.find(x => x.id === (r || c || {}).dataset?.res || x.id === (r || c || {}).dataset?.chat); if (r && o) resolveIssue(o, () => VIEWS.dash(v)); if (c && o) freshChat(o); };
  }).catch(e => { const el = box.querySelector('#dIss'); if (el) el.innerHTML = `<div class="empty">${esc(errMsg(e))}</div>`; });
  const ex = box.querySelector('#dExp'); if (ex && S.cat) { const L = S.cat.list(it => it.expiry && it.expiry - dayN() <= 7).sort((a, b) => a.expiry - b.expiry).slice(0, 30); ex.innerHTML = L.map(it => `<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line2)"><span style="flex:1">${esc(it.name)}</span><b style="color:${it.expiry < dayN() ? 'var(--red)' : 'inherit'}">${esc(dayToDate(it.expiry))}</b></div>`).join('') || '<div class="empty">ما في شي قرب يخلص</div>'; }
  const au = box.querySelector('#dAud'); if (au) getDocs(query(collection(db, 'audit'), orderBy('at', 'desc'), limit(40))).then(s => { au.innerHTML = rowsOf(s).map(a => `<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line2);font-size:13px"><b>${esc(a.name)}</b><span style="flex:1">${esc(a.action)}: ${esc(a.target)} ${a.detail ? '· ' + esc(a.detail) : ''}</span><span class="mute ltr">${esc(fmtTime(toDate(a.at)))}</span></div>`).join('') || '<div class="empty">فاضي</div>'; }).catch(() => { au.innerHTML = ''; });
  const er = box.querySelector('#dErr'); if (er) getDocs(query(collection(db, 'errors'), orderBy('at', 'desc'), limit(15))).then(s => { er.innerHTML = rowsOf(s).map(a => `<div style="padding:6px 0;border-bottom:1px solid var(--line2);font-size:12px" class="ltr"><b>${esc(a.page)}</b> ${esc(a.msg)} <span class="mute">${esc(a.src)}</span></div>`).join('') || '<div class="empty">ما في أعطال 👏</div>'; }).catch(() => { er.innerHTML = ''; });
}

/* ===================== تحديث 14 (الموظفين) ===================== */
const siteBase = () => location.origin + location.pathname.replace(/[^/]*$/, '');
const optX = it => [it.opt, it.amt ? 'بـ ' + num(it.amt) + ' د.ع' : '', it.nt ? '✎ ' + it.nt : ''].filter(Boolean).join(' · ');
// شو بدّو الزبون إذا صنف خلص (بيختاره وقت الطلب)
const SUBP_TXT = { s: 'إذا صنف خلص: بدّلوه بشي مشابه', c: 'إذا صنف خلص: اتصلوا بالزبون أول', r: 'إذا صنف خلص: شيلوه من الطلب' };
const subPrefKey = o => ((o.items || [])[0] || {}).sb || '';
const subPrefOf = o => SUBP_TXT[subPrefKey(o)] || '';
async function qrSvg(text, cell = 6) {
  if (!window.qrcode) await loadScript('qr.js');
  const q = window.qrcode(0, 'M'); q.addData(text); q.make();
  return q.createSvgTag({ cellSize: cell, margin: 2, scalable: true });
}
// نافذة طباعة: بتنفتح فوراً (كرمال ما يمنعها المتصفح) وبعدين منعبّيها
function printOpen(title) {
  const w = window.open('', '_blank'); if (!w) { toast('اسمح بالنوافذ المنبثقة للطباعة', 'bad'); return null; }
  w.document.write(`<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>${esc(title)}</title></head><body style="font-family:Tahoma,Arial,sans-serif;text-align:center;padding:40px">جاري التحضير…</body></html>`);
  return w;
}
function printFill(w, title, css, body) {
  if (!w || w.closed) return;
  w.document.open();
  w.document.write(`<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Tajawal:wght@500;800;900&display=swap"><style>*{box-sizing:border-box}body{margin:0;font-family:Tajawal,Tahoma,Arial,sans-serif;color:#1f1715}${css}
    .pbar{position:sticky;top:0;display:flex;gap:8px;justify-content:center;padding:10px;background:#fff;border-bottom:1px solid #eee;z-index:9}.pbar button{font:inherit;font-weight:800;padding:8px 18px;border-radius:10px;border:0;background:#a61314;color:#fff}
    @media print{.pbar{display:none}}</style></head><body><div class="pbar"><button onclick="print()">🖨️ طباعة / حفظ PDF</button></div>${body}</body></html>`);
  w.document.close();
}

/* ---- 99/100: باركودات، بوسترات، ملصقات أسعار ---- */
function labelsSheet() {
  const cat = S.catalog || catalogOf(), secs = secsOf(cat), base = siteBase();
  if (!S.cat && can('stock')) startCatalog();
  const s = sheet(`${sheetHead('باركودات وملصقات للطباعة')}
    <div class="seg seg3" id="lbT"><button data-t="shop" class="on">بوستر المحل</button><button data-t="sec">بوستر قسم</button><button data-t="lab">ملصقات أسعار</button></div>
    <div id="lbB" style="margin-top:12px"></div>`);
  const B = s.el.querySelector('#lbB');
  const tabs = {
    async shop() {
      B.innerHTML = `<div style="text-align:center"><div class="qrbox" id="lbQ"><div class="spin"></div></div><p class="ltr mute" style="font-size:13px;word-break:break-all;margin:8px 0">${esc(base)}</p>
        <p class="mute" style="font-size:13px;margin:0 0 12px">الرابط القصير: بيفتح صفحة الزبائن، والموظفين بيفتحلهم تطبيقهم.</p></div>
        <div class="actions"><button class="btn" id="lbP">${ic('print')} اطبع بوستر A4</button><button class="btn line" id="lbS">${ic('share')} مشاركة الرابط</button></div>`;
      try { B.querySelector('#lbQ').innerHTML = await qrSvg(base, 8); } catch (e) { B.querySelector('#lbQ').textContent = 'ما قدرنا نحمّل مولّد الباركود'; }
      B.querySelector('#lbS').onclick = () => shareText(`اطلب من ${SHOP} لباب بيتك:\n${base}`);
      B.querySelector('#lbP').onclick = async () => { const w = printOpen('بوستر المايا'); const q = await qrSvg(base, 10); printFill(w, 'بوستر المايا', POSTER_CSS, posterPage({ title: 'اطلب من المايا أونلاين', sub: 'امسح الباركود بكاميرا تلفونك، واطلب فريش والصالة لباب بيتك', img: base + 'home-hall.jpg', qr: q, link: base })); };
    },
    sec() {
      B.innerHTML = `<p class="mute" style="font-size:13px;margin:0 0 8px">اختار الأقسام. كل قسم بيطلع بصفحة لحاله، حطها عند القسم بالمحل.</p>
        <div class="chips" id="lbS">${secs.map(x => `<button class="chip pick on" data-k="${esc(x.k)}">${esc(x.n)}</button>`).join('')}</div>
        <button class="btn full" id="lbP" style="margin-top:12px">${ic('print')} اطبع البوسترات</button>`;
      B.querySelector('#lbS').onclick = e => { const c = e.target.closest('[data-k]'); if (c) c.classList.toggle('on'); };
      B.querySelector('#lbP').onclick = async () => {
        const ks = [...B.querySelectorAll('#lbS .on')].map(x => x.dataset.k); if (!ks.length) return toast('اختار قسم واحد عالأقل');
        const w = printOpen('بوسترات الأقسام'); let html = '';
        for (const k of ks) {
          const x = secs.find(y => y.k === k); if (!x) continue;
          const url = `${base}fresh.html#w=${x.w || 'fresh'}&s=${encodeURIComponent(k)}`;
          html += posterPage({ title: `${x.n} من المايا أونلاين`, sub: `امسح الباركود واطلب ${x.n} لباب بيتك`, img: DEFAULT_SECS_KEYS.includes(k) ? `${base}sec-${k}.jpg` : base + 'home-fresh.jpg', qr: await qrSvg(url, 10), link: url, tag: WORLDS[x.w || 'fresh'] || '' });
        }
        printFill(w, 'بوسترات الأقسام', POSTER_CSS, html);
      };
    },
    lab() {
      B.innerHTML = `<label class="f"><span>القسم</span><select class="in" id="lbC"><option value="">كل الأقسام</option>${secs.map(x => `<option value="${esc(x.k)}">${esc(x.n)}</option>`).join('')}</select></label>
        <div class="chips" style="margin-bottom:10px"><label class="check sm" style="margin:0"><input type="checkbox" id="lbO"> العروض بس</label><label class="check sm" style="margin:0"><input type="checkbox" id="lbI" checked> المتوفر بس</label></div>
        <div class="seg" id="lbZ"><button data-z="s" class="on">صغير · 24 بالورقة</button><button data-z="b">كبير · 8 بالورقة</button></div>
        <p class="mute" id="lbN" style="font-size:13px;margin:10px 0"></p>
        <div class="actions"><button class="btn" id="lbP">${ic('print')} اطبع الملصقات</button><button class="btn line" id="lbPick">${ic('list')} اختار أصناف معيّنة</button></div>`;
      let size = 's', picked = null;
      const list = () => {
        if (!S.cat) return [];
        if (picked) return picked.map(id => S.cat.get(id)).filter(Boolean);
        const c = B.querySelector('#lbC').value, off = B.querySelector('#lbO').checked, ins = B.querySelector('#lbI').checked;
        return S.cat.list(it => (!c || it.sec === c) && (!off || (it.offer && it.offerPrice)) && (!ins || it.inStock)).slice(0, 240);
      };
      const cnt = () => { const n = list().length; B.querySelector('#lbN').textContent = S.cat ? `${picked ? 'اخترت' : 'رح ينطبع'} ${num(n)} ملصق${n >= 240 ? ' (أول 240، صفّي بالقسم)' : ''}` : 'عم نحمّل الأصناف…'; };
      cnt(); if (!S.cat) setTimeout(cnt, 1500);
      B.querySelector('#lbC').onchange = () => { picked = null; cnt(); }; B.querySelector('#lbO').onchange = () => { picked = null; cnt(); }; B.querySelector('#lbI').onchange = () => { picked = null; cnt(); };
      B.querySelector('#lbZ').onclick = e => { const b = e.target.closest('[data-z]'); if (!b) return; size = b.dataset.z; B.querySelectorAll('#lbZ button').forEach(x => x.classList.toggle('on', x === b)); };
      B.querySelector('#lbPick').onclick = () => pickItem('اختار الأصناف للملصقات', ids => { picked = ids && ids.length ? ids : null; cnt(); }, picked || []);
      B.querySelector('#lbP').onclick = async () => {
        const L = list(); if (!L.length) return toast('ما في أصناف بهالاختيار');
        const w = printOpen('ملصقات الأسعار'); let html = '';
        for (const it of L) html += await labelHTML(it, size, base);
        printFill(w, 'ملصقات الأسعار', LABEL_CSS, `<div class="sheet ${size}">${html}</div>`);
        audit('طباعة ملصقات', `${L.length} صنف`, '');
      };
    }
  };
  s.el.querySelector('#lbT').onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; s.el.querySelectorAll('#lbT button').forEach(x => x.classList.toggle('on', x === b)); tabs[b.dataset.t](); };
  tabs.shop();
}
const DEFAULT_SECS_KEYS = ['meat', 'veg', 'deli', 'nuts', 'food', 'sweets', 'clean'];
const POSTER_CSS = `@page{size:A4;margin:0}.pg{width:210mm;height:296mm;margin:0 auto;display:flex;flex-direction:column;align-items:center;text-align:center;page-break-after:always;overflow:hidden;background:#fff}
  .pg .ph{width:100%;height:92mm;position:relative}.pg .ph img{width:100%;height:100%;object-fit:cover}.pg .ph:after{content:"";position:absolute;inset:auto 0 0;height:40mm;background:linear-gradient(transparent,#fff)}
  .pg .lg{width:34mm;margin-top:-16mm;position:relative}.pg .tg{display:inline-block;margin-top:4mm;padding:1.5mm 6mm;border-radius:99px;background:#fbeceb;color:#a61314;font-weight:800;font-size:13pt}
  .pg h1{font-size:34pt;font-weight:900;color:#a61314;margin:4mm 12mm 0;line-height:1.2}.pg p{font-size:16pt;margin:3mm 18mm 0;color:#3a2d2a}
  .pg .qr{width:88mm;height:88mm;margin-top:8mm;padding:3mm;border:2.5mm solid #a61314;border-radius:6mm}.pg .qr svg{width:100%;height:100%}
  .pg .lk{direction:ltr;font-size:10pt;color:#6e625e;margin-top:3mm;word-break:break-all;padding:0 20mm}.pg .ft{margin-top:auto;margin-bottom:8mm;font-size:9pt;color:#9a8f8b}
  @media screen{body{background:#eee}.pg{margin:10px auto;box-shadow:0 4px 20px rgba(0,0,0,.12)}}`;
function posterPage(o) {
  const base = siteBase();
  return `<div class="pg"><div class="ph"><img src="${esc(o.img)}" alt=""></div><img class="lg" src="${base}logo.png" alt="AL-MAYA">${o.tag ? `<span class="tg">${esc(o.tag)}</span>` : ''}
    <h1>${esc(o.title)}</h1><p>${esc(o.sub)}</p><div class="qr">${o.qr}</div><div class="lk">${esc(o.link.replace(/^https?:\/\//, ''))}</div><div class="ft">Powered by ALBARO</div></div>`;
}
const LABEL_CSS = `@page{size:A4;margin:8mm}.sheet{display:grid;gap:2mm}.sheet.s{grid-template-columns:repeat(3,1fr)}.sheet.b{grid-template-columns:repeat(2,1fr)}
  .lb{border:1px solid #bbb;border-radius:2mm;padding:2.5mm 3mm;display:flex;gap:2mm;align-items:stretch;break-inside:avoid;overflow:hidden;background:#fff}
  .sheet.s .lb{height:33mm}.sheet.b .lb{height:66mm;padding:4mm}
  .lb .t{flex:1;display:flex;flex-direction:column;min-width:0}.lb b.n{font-size:10.5pt;line-height:1.25;font-weight:800;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
  .sheet.b .lb b.n{font-size:17pt}.lb .p{margin-top:auto;display:flex;align-items:baseline;gap:1.5mm;flex-wrap:wrap}.lb .p strong{font-size:17pt;font-weight:900;color:#a61314;line-height:1}
  .sheet.b .lb .p strong{font-size:34pt}.lb .p s{font-size:9pt;color:#777}.sheet.b .lb .p s{font-size:14pt}.lb .p small{font-size:8pt;color:#555}.sheet.b .lb .p small{font-size:12pt}
  .lb .k{font-size:7.5pt;color:#555}.sheet.b .lb .k{font-size:11pt}.lb .o{align-self:flex-start;font-size:7.5pt;font-weight:800;color:#fff;background:#a61314;border-radius:1mm;padding:0 1.5mm}.sheet.b .lb .o{font-size:12pt}
  .lb .q{width:21mm;display:flex;flex-direction:column;align-items:center;justify-content:space-between}.sheet.b .lb .q{width:34mm}.lb .q svg{width:21mm;height:21mm}.sheet.b .lb .q svg{width:34mm;height:34mm}
  .lb .q i{font-style:normal;font-size:6.5pt;font-weight:800;color:#a61314}.sheet.b .lb .q i{font-size:10pt}
  @media screen{body{background:#eee}.sheet{max-width:210mm;margin:10px auto;background:#fff;padding:8mm}}`;
async function labelHTML(it, size, base) {
  const off = it.offer && it.offerPrice > 0 && it.offerPrice < it.price, pr = off ? it.offerPrice : it.price;
  const kg = it.weight > 0 && !/كيلو/.test(it.unit || '') ? Math.round(pr / it.weight * 1000 / 50) * 50 : 0;
  const url = `${base}fresh.html#p=${encodeURIComponent(it.id)}&pp=${encodeURIComponent(it.pid || '')}`;
  return `<div class="lb"><div class="t">${off ? '<span class="o">عرض</span>' : ''}<b class="n">${esc(it.name)}</b>${kg ? `<span class="k">الكيلو تقريباً ${esc(num(kg))} د.ع</span>` : ''}
    <div class="p"><strong>${esc(num(pr))}</strong><small>د.ع / ${esc(it.unit || '')}</small>${off ? `<s>${esc(num(it.price))}</s>` : ''}</div></div>
    <div class="q">${await qrSvg(url, size === 'b' ? 4 : 3)}<i>اطلب أونلاين</i></div></div>`;
}

/* ---- 137: وصل اليوم ---- */
function arrivedToday(v) {
  pickItem('اختار الأصناف اللي وصلت اليوم الصبح', async ids => {
    if (!ids || !ids.length) return;
    const rows = ids.map(id => S.cat.get(id)).filter(Boolean).map(it => ({ ...it, arrived: dayN() }));
    try { await S.cat.apply(rows, [], secWorld); audit('وصل اليوم', `${rows.length} صنف`, ''); toast(`تعلّم ${rows.length} صنف «وصل اليوم»`, 'good'); VIEWS.stock(v, true); } catch (x) { toast(errMsg(x), 'bad'); }
  }, S.cat.list(it => it.arrived === dayN()).map(it => it.id));
}

/* ---- 112/113: أسئلة الزبائن وصور التقييم ---- */
function watchInbox14() {
  if (S._q14 || !(isOwner() || can('orders') || can('stock') || can('offers'))) return; S._q14 = true;
  S.unsubs.push(onSnapshot(query(collection(db, 'questions'), where('st', '==', 'new'), limit(50)), s => { S.qNew = rowsOf(s); inboxChip(); }, e => console.warn('q14', e)));
  S.unsubs.push(onSnapshot(query(collection(db, 'reviews'), where('st', '==', 'pending'), limit(20)), s => { S.rvNew = rowsOf(s); inboxChip(); }, e => console.warn('rv14', e)));
}
function inboxChip() {
  const box = document.getElementById('q14'); if (!box) return;
  const q = (S.qNew || []).length, r = (S.rvNew || []).length;
  box.innerHTML = q || r ? `<div class="inbx">${q ? `<button id="q14q">${ic('chat')}<b>${num(q)}</b> ${q === 1 ? 'سؤال زبون' : 'أسئلة زبائن'}</button>` : ''}${r ? `<button id="q14r">${ic('image')}<b>${num(r)}</b> صور تقييم للموافقة</button>` : ''}</div>` : '';
  box.querySelector('#q14q')?.addEventListener('click', questionsSheet);
  box.querySelector('#q14r')?.addEventListener('click', reviewsSheet);
}
const QUICK_A = ['إي متوفر وطازة اليوم', 'الوزن تقريباً كيلو', 'بنقدر نقطّعه متل ما بدك', 'رح يوصل بكرا إن شاء الله'];
function questionsSheet() {
  const s = sheet(`${sheetHead('أسئلة الزبائن')}<div id="qsL"></div>`);
  const draw = () => {
    const L = (S.qNew || []).slice().sort((a, b) => tms(a.at) - tms(b.at));
    s.el.querySelector('#qsL').innerHTML = L.length ? L.map(q => `<div class="qcard" data-q="${esc(q.id)}"><div class="qh"><b>${esc(q.iname || '')}</b><small>${esc(q.name || 'زبون')} · ${esc(ago(tms(q.at)))}</small></div>
      <p class="qq">${esc(q.q || '')}</p><div class="chips">${QUICK_A.map(t => `<button type="button" class="chip" data-qa="${esc(t)}">${esc(t)}</button>`).join('')}</div>
      <textarea class="in" rows="2" maxlength="400" placeholder="اكتب الجواب…"></textarea>
      <label class="check sm"><input type="checkbox" checked data-pub> انشر السؤال والجواب على صفحة الصنف</label>
      <div class="actions"><button class="btn sm" data-ans>${ic('send')} جاوب</button><button class="btn sm line" data-del>${ic('trash')} احذف</button></div></div>`).join('') : '<div class="empty">ما في أسئلة جديدة 👌</div>';
  };
  draw();
  s.el.addEventListener('click', async e => {
    const card = e.target.closest('[data-q]'); if (!card) return;
    const q = (S.qNew || []).find(x => x.id === card.dataset.q); if (!q) return;
    const ta = card.querySelector('textarea');
    const c = e.target.closest('[data-qa]'); if (c) { ta.value = ta.value ? ta.value + ' ' + c.dataset.qa : c.dataset.qa; ta.focus(); return; }
    if (e.target.closest('[data-del]')) { try { await deleteDoc(doc(db, 'questions', q.id)); card.remove(); toast('انحذف السؤال'); } catch (x) { toast(errMsg(x), 'bad'); } return; }
    const ab = e.target.closest('[data-ans]'); if (!ab) return;
    const a = ta.value.trim(); if (a.length < 2) return toast('اكتب الجواب أول');
    const pub = card.querySelector('[data-pub]').checked; ab.disabled = true;
    try {
      const b = writeBatch(db);
      b.update(doc(db, 'questions', q.id), { st: 'ans', a: a.slice(0, 400), aBy: S.user.uid, aName: S.profile.name || '', aAt: serverTimestamp() });
      if (pub && q.item) {
        const r = doc(db, 'qa', q.item), cur = await getDoc(r);
        const list = [{ q: String(q.q || '').slice(0, 200), a: a.slice(0, 400), at: Date.now() }, ...((cur.exists() && cur.data().list) || [])].slice(0, 20);
        b.set(r, { list, iname: String(q.iname || '').slice(0, 120), updatedAt: serverTimestamp() });
        b.set(doc(db, 'pub', 'idx'), { qa: { [q.item]: increment(1) }, updatedAt: serverTimestamp() }, { merge: true });
      }
      await b.commit(); pushNotify('qa', q.id); audit('جواب سؤال زبون', q.iname || '', a.slice(0, 60));
      card.remove(); toast('انبعت الجواب ✓', 'good');
      if (!s.el.querySelector('[data-q]')) draw();
    } catch (x) { ab.disabled = false; toast(errMsg(x), 'bad'); }
  });
}
function reviewsSheet() {
  const s = sheet(`${sheetHead('صور تقييم الزبائن')}<p class="mute" style="font-size:13px;margin:0 0 10px">وافق على الصور المناسبة لتنزل على صفحة الصنف. الصور المخالفة احذفها.</p><div id="rvL"></div>`);
  const draw = () => {
    const L = (S.rvNew || []).slice().sort((a, b) => tms(a.at) - tms(b.at));
    s.el.querySelector('#rvL').innerHTML = L.length ? L.map(r => `<div class="rvcard" data-r="${esc(r.id)}">${/^data:image\/(jpeg|png|webp);base64,/.test(r.img || '') ? `<img src="${r.img}" alt="">` : '<div class="noimg">بلا صورة</div>'}
      <div class="rvt"><b>${esc(r.iname || '')}</b><small>${'★'.repeat(Math.max(1, Math.min(5, r.stars || 5)))} · ${esc(r.name || 'زبون')} · ${esc(ago(tms(r.at)))}</small>${r.text ? `<p>${esc(r.text)}</p>` : ''}
      <div class="actions"><button class="btn sm" data-ok>${ic('check')} وافق</button><button class="btn sm line" data-no>${ic('trash')} احذف</button></div></div></div>`).join('') : '<div class="empty">ما في صور جديدة 👌</div>';
  };
  draw();
  s.el.addEventListener('click', async e => {
    const card = e.target.closest('[data-r]'); if (!card) return;
    const r = (S.rvNew || []).find(x => x.id === card.dataset.r); if (!r) return;
    try {
      if (e.target.closest('[data-ok]')) {
        const b = writeBatch(db);
        b.update(doc(db, 'reviews', r.id), { st: 'ok', okBy: S.user.uid, okAt: serverTimestamp() });
        b.set(doc(db, 'pub', 'idx'), { rv: { [r.item]: increment(1) }, updatedAt: serverTimestamp() }, { merge: true });
        await b.commit(); audit('موافقة صورة تقييم', r.iname || '', ''); card.remove(); toast('نزلت على صفحة الصنف ✓', 'good');
      } else if (e.target.closest('[data-no]')) { await deleteDoc(doc(db, 'reviews', r.id)); card.remove(); toast('انحذفت'); }
      else return;
      if (!s.el.querySelector('[data-r]')) draw();
    } catch (x) { toast(errMsg(x), 'bad'); }
  });
}

/* ---- 133: شاشة القسم (القصّاب وغيره) ---- */
const SCR_KEY = 'almaya-screen-secs';
let scrWake = null, scrSeen = null;
VIEWS.screen = async (v) => {
  const secs = secsOf(S.catalog || catalogOf()), pick = new Set((localStorage.getItem(SCR_KEY) || 'meat').split(',').filter(Boolean));
  document.body.classList.add('scrmode');
  try { if (navigator.wakeLock && !scrWake) scrWake = await navigator.wakeLock.request('screen'); } catch (e) {}
  const lines = o => (o.items || []).map((it, i) => ({ it, i })).filter(({ it, i }) => pick.has(it.sec) && !((o.subs || {})[i] && (o.subs[i].none || subAnsOf(o)[i] === 'no')));
  const draw = () => {
    if (S.tab !== 'screen') return;
    const rows = (S.fresh || []).filter(o => ['new', 'awaiting', 'preparing'].includes(o.status) && lines(o).length)
      .map(o => ({ o, L: lines(o), done: lines(o).every(({ i }) => (o.prepDone || {})[i]) }))
      .sort((a, b) => (a.done - b.done) || (a.o.status === 'preparing' ? 0 : 1) - (b.o.status === 'preparing' ? 0 : 1) || tsOf(a.o) - tsOf(b.o));
    const ids = new Set(rows.map(r => r.o.id));
    if (scrSeen && [...ids].some(id => !scrSeen.has(id))) beep();
    scrSeen = ids;
    v.querySelector('#scrB').innerHTML = rows.length ? rows.map(({ o, L, done }) => `<div class="scard ${done ? 'done' : ''} st-${o.status}">
      <div class="sch"><b>#${esc(o.code || '')}</b><span>${esc(/^(أبو|ابو|أم|ام)$/.test((o.name || '').split(' ')[0]) ? (o.name || '').split(' ').slice(0, 2).join(' ') : (o.name || '').split(' ')[0])}</span><span class="tag ${o.status === 'preparing' ? 'warn' : 'red'}">${o.status === 'preparing' ? 'قيد التجهيز' : o.status === 'new' ? 'جديد' : 'بانتظار الزبون'}</span><small>${esc(ago(tsOf(o)))}</small></div>
      ${L.map(({ it, i }) => { const sb = (o.subs || {})[i], d = (o.prepDone || {})[i]; return `<button class="sline ${d ? 'ok' : ''}" data-o="${esc(o.id)}" data-i="${i}"><span class="sq">${esc(num(sb ? sb.qty : it.qty))}<small>${esc(sb ? sb.unit || '' : it.unit || '')}</small></span><span class="sn"><b>${esc(sb ? sb.name : it.name)}</b>${optX(it) ? `<em>${esc(optX(it))}</em>` : ''}</span><span class="sk">${d ? ic('check') : ''}</span></button>`; }).join('')}
      ${o.note ? `<p class="snote">${ic('note')} ${esc(o.note)}</p>` : ''}</div>`).join('') : `<div class="sempty">${ic('check')}<b>ما في طلبات لهالقسم هلّق</b><small>أول ما يوصل طلب بيطلع هون مع صوت</small></div>`;
  };
  v.innerHTML = `<div class="scr"><div class="scrh"><b>${ic('store')} شاشة القسم</b><div class="chips" id="scrS">${secs.map(x => `<button class="chip pick ${pick.has(x.k) ? 'on' : ''}" data-s="${esc(x.k)}">${esc(x.n)}</button>`).join('')}</div>
    <span class="scrb"><button class="btn sm line" id="scrF">ملء الشاشة</button><button class="btn sm" id="scrX">${ic('x')} خروج</button></span></div><div id="scrB"></div></div>`;
  v.querySelector('#scrS').onclick = e => { const b = e.target.closest('[data-s]'); if (!b) return; b.classList.toggle('on'); pick.clear(); v.querySelectorAll('#scrS .on').forEach(x => pick.add(x.dataset.s)); localStorage.setItem(SCR_KEY, [...pick].join(',')); scrSeen = null; draw(); };
  v.querySelector('#scrF').onclick = () => { try { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); } catch (e) {} };
  v.querySelector('#scrX').onclick = () => { leaveScreen(); go('fresh'); };
  v.querySelector('#scrB').onclick = async e => {
    const b = e.target.closest('.sline'); if (!b) return;
    const o = (S.fresh || []).find(x => x.id === b.dataset.o); if (!o) return;
    const i = b.dataset.i, on = !(o.prepDone || {})[i];
    b.classList.toggle('ok', on);
    try { await updateDoc(doc(db, 'freshOrders', o.id), { [`prepDone.${i}`]: on ? true : deleteField(), updatedAt: serverTimestamp() }); } catch (x) { b.classList.toggle('ok', !on); toast(errMsg(x), 'bad'); }
  };
  S.screenDraw = draw; scrSeen = null; draw();
};
function leaveScreen() {
  document.body.classList.remove('scrmode'); S.screenDraw = null;
  try { if (scrWake) { scrWake.release(); scrWake = null; } if (document.fullscreenElement) document.exitFullscreen(); } catch (e) {}
}

/* ---- 155: التقرير الشهري ---- */
function monthlyReportSheet() {
  const now = new Date();
  const months = [...Array(12)].map((_, i) => { const d = new Date(now.getFullYear(), now.getMonth() - i, 1); return [`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`, `${IQ_MONTHS[d.getMonth()]} ${d.getFullYear()}`]; });
  const s = sheet(`${sheetHead('التقرير الشهري')}<label class="f"><span>الشهر</span><select class="in" id="mrM">${months.map(([k, l]) => `<option value="${k}">${esc(l)}</option>`).join('')}</select></label>
    <p class="mute" style="font-size:13px;margin:0 0 12px">بيفتح التقرير بصفحة جاهزة. من «طباعة» اختار «حفظ كـ PDF» لتبعته للإدارة.</p><button class="btn full" id="mrGo">${ic('download')} طلّع التقرير</button>`);
  s.el.querySelector('#mrGo').onclick = async () => {
    const k = s.el.querySelector('#mrM').value, label = months.find(m => m[0] === k)[1], w = printOpen('تقرير ' + label);
    try { const rows = rowsOf(await getDocs(query(collection(db, 'freshOrders'), where('day', '>=', k + '-01'), where('day', '<=', k + '-31')))); printFill(w, 'تقرير ' + label, REPORT_CSS, reportHTML(rows, k, label)); audit('تقرير شهري', label, `${rows.length} طلب`); }
    catch (e) { if (w) w.close(); toast(errMsg(e), 'bad'); }
  };
}
const REPORT_CSS = `@page{size:A4;margin:12mm}body{font-size:11pt}.rp{max-width:190mm;margin:0 auto;padding:6mm 0}.rh{display:flex;align-items:center;gap:6mm;border-bottom:2px solid #a61314;padding-bottom:4mm}.rh img{width:24mm}
  .rh h1{margin:0;font-size:20pt;color:#a61314}.rh p{margin:1mm 0 0;color:#6e625e;font-size:10pt}h2{font-size:13pt;margin:7mm 0 3mm;color:#a61314;break-after:avoid}
  .k{display:grid;grid-template-columns:repeat(4,1fr);gap:3mm}.k div{border:1px solid #eadfdc;border-radius:3mm;padding:3mm}.k small{display:block;color:#6e625e;font-size:9pt}.k b{font-size:15pt}
  table{width:100%;border-collapse:collapse;font-size:10pt}td,th{padding:1.6mm 2mm;border-bottom:1px solid #eee;text-align:right}th{background:#faf5f4;font-weight:800}td.n,th.n{text-align:left;direction:ltr}
  .two{display:grid;grid-template-columns:1fr 1fr;gap:6mm}.ch{width:100%;height:42mm}.ft{margin-top:8mm;padding-top:3mm;border-top:1px solid #eee;font-size:9pt;color:#9a8f8b;display:flex;justify-content:space-between}
  .sec{break-inside:avoid}@media screen{body{background:#eee}.rp{background:#fff;padding:10mm;margin:10px auto;box-shadow:0 4px 20px rgba(0,0,0,.1)}}`;
function reportHTML(rows, k, label) {
  const base = siteBase(), done = rows.filter(o => o.status === 'done'), canc = rows.filter(o => o.status === 'canceled');
  const sum = (L, f) => L.reduce((a, o) => a + (Number(f(o)) || 0), 0), avg = (L, f) => L.length ? sum(L, f) / L.length : 0;
  const sales = sum(done, o => adjustedTotal(o)), fees = sum(done, o => o.deliveryFee), phones = {};
  rows.forEach(o => { const p = String(o.phone || '').replace(/\D/g, '').slice(-9); if (p) phones[p] = (phones[p] || 0) + 1; });
  const days = {}, hours = Array(24).fill(0), items = {}, secs = {}, drivers = {}, preps = {}, coupons = {}, areas = {}, reasons = {};
  rows.forEach(o => { const h = tsOf(o) ? new Date(tsOf(o)).getHours() : null; if (h != null) hours[h]++; });
  done.forEach(o => {
    const d = (o.day || '').slice(8, 10); days[d] = days[d] || { n: 0, s: 0 }; days[d].n++; days[d].s += adjustedTotal(o);
    (o.items || []).forEach(it => { if (String(it.id || '')[0] === '_') return; const x = items[it.name] = items[it.name] || { q: 0, s: 0, u: it.unit || '' }; x.q += Number(it.qty) || 0; x.s += Number(it.total) || 0; secs[it.sec] = (secs[it.sec] || 0) + (Number(it.total) || 0); });
    if (o.driverName) { const x = drivers[o.driverName] = drivers[o.driverName] || { n: 0, c: 0, r: [] }; if (o.deliveredAt) x.n++; x.c += Number(o.cashIn) || 0; if (o.driverRating) x.r.push(o.driverRating); }
    if (o.claimedName) { const x = preps[o.claimedName] = preps[o.claimedName] || { n: 0, m: [] }; x.n++; const a = o.claimedAt && o.claimedAt.toMillis ? o.claimedAt.toMillis() : 0, b = o.doneAt && o.doneAt.toMillis ? o.doneAt.toMillis() : 0; if (a && b > a) x.m.push((b - a) / 60000); }
    if (o.coupon && o.coupon.code) { const x = coupons[o.coupon.code] = coupons[o.coupon.code] || { n: 0, off: 0 }; x.n++; x.off += Number(o.coupon.off) || 0; }
    if (o.area) areas[o.area] = (areas[o.area] || 0) + 1;
  });
  canc.forEach(o => { const r = (o.cancelReason || 'بلا سبب').slice(0, 40); reasons[r] = (reasons[r] || 0) + 1; });
  const rated = done.filter(o => o.rating), issues = rows.filter(o => o.issue), fix = issues.filter(o => o.issueState === 'done');
  const top = Object.entries(items).sort((a, b) => b[1].s - a[1].s).slice(0, 15);
  const T = (head, body) => `<table><tr>${head.map(h => `<th class="${h[1] || ''}">${esc(h[0])}</th>`).join('')}</tr>${body}</table>`;
  const bars = (vals, labels) => { const mx = Math.max(1, ...vals), bw = 100 / vals.length; return `<svg class="ch" viewBox="0 0 100 44" preserveAspectRatio="none">${vals.map((v, i) => `<rect x="${(i * bw + bw * .15).toFixed(2)}" y="${(38 - v / mx * 34).toFixed(2)}" width="${(bw * .7).toFixed(2)}" height="${(v / mx * 34).toFixed(2)}" fill="#a61314" rx=".4"/>`).join('')}${labels.map((l, i) => l ? `<text x="${(i * bw + bw / 2).toFixed(2)}" y="43" font-size="2.6" text-anchor="middle" fill="#6e625e">${l}</text>` : '').join('')}</svg>`; };
  const nDays = new Date(Number(k.slice(0, 4)), Number(k.slice(5, 7)), 0).getDate(), dv = [...Array(nDays)].map((_, i) => (days[String(i + 1).padStart(2, '0')] || {}).n || 0);
  return `<div class="rp"><div class="rh"><img src="${base}logo.png" alt=""><div><h1>تقرير ${esc(label)}</h1><p>طلبات الزبائن أونلاين · ${esc(SHOP)} · طلّعه ${esc(S.profile.name || '')} بتاريخ ${esc(new Date().toLocaleDateString('ar-IQ-u-nu-latn'))}</p></div></div>
    <h2>الأرقام الأساسية</h2><div class="k"><div><small>طلبات تمّت</small><b>${num(done.length)}</b></div><div><small>المبيعات</small><b>${num(Math.round(sales))}</b></div><div><small>متوسط الطلب</small><b>${num(Math.round(done.length ? sales / done.length : 0))}</b></div><div><small>رسوم التوصيل</small><b>${num(Math.round(fees))}</b></div>
      <div><small>طلبات ملغية</small><b>${num(canc.length)}</b></div><div><small>زبائن مختلفين</small><b>${num(Object.keys(phones).length)}</b></div><div><small>زبائن رجعوا طلبوا</small><b>${num(Object.values(phones).filter(n => n > 1).length)}</b></div><div><small>تقييم الزبائن</small><b>${rated.length ? avg(rated, o => o.rating).toFixed(1) + ' ★' : '—'}</b></div>
      <div><small>استلام من المحل</small><b>${num(done.filter(o => o.pickup).length)}</b></div><div><small>شكاوى (انحلّت)</small><b>${num(issues.length)} (${num(fix.length)})</b></div><div><small>نقاط انعطت</small><b>${num(sum(done, o => o.ptsEarned))}</b></div><div><small>سلال تبرّع</small><b>${num(sum(done, o => o.donate))}</b></div></div>
    <div class="sec"><h2>الطلبات حسب اليوم</h2>${bars(dv, dv.map((_, i) => (i + 1) % 5 === 1 ? String(i + 1) : ''))}</div>
    <div class="sec"><h2>ساعات الذروة</h2>${bars(hours, hours.map((_, i) => i % 3 === 0 ? String(i) : ''))}</div>
    <div class="sec"><h2>أكثر 15 صنف مبيعاً</h2>${T([['الصنف'], ['الكمية', 'n'], ['المبيعات', 'n']], top.map(([n, x]) => `<tr><td>${esc(n)}</td><td class="n">${esc(num(Math.round(x.q * 100) / 100))} ${esc(x.u)}</td><td class="n">${esc(num(Math.round(x.s)))}</td></tr>`).join('') || '<tr><td colspan="3">—</td></tr>')}</div>
    <div class="two"><div class="sec"><h2>المبيعات حسب القسم</h2>${T([['القسم'], ['المبيعات', 'n']], Object.entries(secs).sort((a, b) => b[1] - a[1]).map(([c, v]) => `<tr><td>${esc(secName(c) || c)}</td><td class="n">${esc(num(Math.round(v)))}</td></tr>`).join('') || '<tr><td colspan="2">—</td></tr>')}</div>
      <div class="sec"><h2>أكثر المناطق</h2>${T([['المنطقة'], ['طلبات', 'n']], Object.entries(areas).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([a, n]) => `<tr><td>${esc(a)}</td><td class="n">${num(n)}</td></tr>`).join('') || '<tr><td colspan="2">—</td></tr>')}</div></div>
    <div class="two"><div class="sec"><h2>السائقين</h2>${T([['السائق'], ['توصيلات', 'n'], ['كاش', 'n'], ['تقييم', 'n']], Object.entries(drivers).map(([n, x]) => `<tr><td>${esc(n)}</td><td class="n">${num(x.n)}</td><td class="n">${num(Math.round(x.c))}</td><td class="n">${x.r.length ? (x.r.reduce((a, b) => a + b, 0) / x.r.length).toFixed(1) : '—'}</td></tr>`).join('') || '<tr><td colspan="4">—</td></tr>')}</div>
      <div class="sec"><h2>المجهّزين</h2>${T([['الموظف'], ['طلبات', 'n'], ['متوسط التجهيز', 'n']], Object.entries(preps).sort((a, b) => b[1].n - a[1].n).map(([n, x]) => `<tr><td>${esc(n)}</td><td class="n">${num(x.n)}</td><td class="n">${x.m.length ? Math.round(x.m.reduce((a, b) => a + b, 0) / x.m.length) + ' د' : '—'}</td></tr>`).join('') || '<tr><td colspan="3">—</td></tr>')}</div></div>
    <div class="two"><div class="sec"><h2>الكوبونات</h2>${T([['الكود'], ['استعمال', 'n'], ['خصم', 'n']], Object.entries(coupons).map(([c, x]) => `<tr><td class="n">${esc(c)}</td><td class="n">${num(x.n)}</td><td class="n">${num(x.off)}</td></tr>`).join('') || '<tr><td colspan="3">—</td></tr>')}</div>
      <div class="sec"><h2>أسباب الإلغاء</h2>${T([['السبب'], ['عدد', 'n']], Object.entries(reasons).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([r, n]) => `<tr><td>${esc(r)}</td><td class="n">${num(n)}</td></tr>`).join('') || '<tr><td colspan="2">—</td></tr>')}</div></div>
    <div class="ft"><span>${esc(SHOP)} · ${esc(label)}</span><span>Powered by ALBARO</span></div></div>`;
}

/* ---- 121: مستويات الولاء (للفاتورة) ---- */
function tierMult(earnedBefore) {
  const T = (S.catalog || {}).tiers || {}; if (!T.on || !Array.isArray(T.list)) return 1;
  let x = 1; T.list.map(t => ({ min: Number(t.min) || 0, x: Number(t.x) || 1 })).sort((a, b) => a.min - b.min).forEach(t => { if (earnedBefore >= t.min) x = t.x; });
  return Math.max(1, Math.min(5, x));
}
/* ---------- الموظف المثالي للشهر (للمجهّزين) ----------
   العدّ من فواتير المجهّزين (مجموعة orders): كل فاتورة بتزيد عدّاد صاحبها بـ stats/prep-YYYY-MM (عدد + مبيعات).
   أول ما يبلش الشهر، صاحب أكتر طلبات بالشهر اللي قبله هو «الموظف المثالي»:
   اسمه بيطلع فوق عند كل الموظفين، وهو بتطلعله رسالة تهانينا مرة وحدة. */
const HONOR_MONTHS = ['كانون الثاني', 'شباط', 'آذار', 'نيسان', 'أيار', 'حزيران', 'تموز', 'آب', 'أيلول', 'تشرين الأول', 'تشرين الثاني', 'كانون الأول'];
const honorKey = (d = new Date()) => 'prep-' + (typeof d === 'string' ? d : monthKey(d));
const honorPrevDate = () => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - 1); return d; };
const honorMonthName = m => { const [y, mm] = String(m || '').split('-'); return (HONOR_MONTHS[Number(mm) - 1] || '') + (y ? ' ' + y : ''); };
const honorRank = d => Object.entries((d && d.c) || {}).map(([uid, x]) => ({ uid, name: x.nm || '—', n: Number(x.n) || 0, a: Number(x.a) || 0 })).filter(x => x.n > 0).sort((a, b) => b.n - a.n || b.a - a.a || a.name.localeCompare(b.name));
// بيتنادى لما المجهّز يحفظ فاتورة (+1)، أو يحذفها (-1)، أو يعدّل مبلغها (فرق المبلغ بس)
function honorBump(month, uid, name, dn, da) {
  if (!uid || !month) return;
  setDoc(doc(db, 'stats', honorKey(month)), { month, c: { [uid]: { n: increment(dn), a: increment(Number(da) || 0), ...(name ? { nm: String(name).slice(0, 40) } : {}) } }, updatedAt: serverTimestamp() }, { merge: true }).catch(() => {});
}
// مرة وحدة لكل شهر: منحسب فواتير الشهر كلها من الأول (صاحب المحل أو المدير بس)، والمجهّزين بس (مش الإدارة)
async function honorBackfill(d) {
  const key = honorKey(d), ref = doc(db, 'stats', key), s = await getDoc(ref).catch(() => null);
  if (s && s.exists() && s.data().bf) return s.data();
  // بالأيام متل التقارير (بتشمل الفواتير القديمة كمان)
  const start = monthKey(d) + '-01', end = monthKey(new Date(d.getFullYear(), d.getMonth() + 1, 1)) + '-01';
  const rows = rowsOf(await getDocs(query(collection(db, 'orders'), where('day', '>=', start), where('day', '<', end))));
  let roles = null; try { roles = {}; (await getDocs(collection(db, 'users'))).docs.forEach(u => { roles[u.id] = u.data().role; }); } catch (e) { roles = null; }
  const c = {}; rows.filter(o => o.driverUid && (!roles || !roles[o.driverUid] || roles[o.driverUid] === 'driver')).forEach(o => { const x = c[o.driverUid] || (c[o.driverUid] = { n: 0, a: 0, nm: String(o.driverName || '').slice(0, 40) }); x.n++; x.a += Number(o.amount) || 0; });
  const data = { month: monthKey(d), bf: true, c, updatedAt: serverTimestamp() };
  await setDoc(ref, data); return data;
}
async function honorLoad() {
  try {
    const mgr = isOwner() || S.profile.role === 'admin';
    let prev = null, cur = null, cfg = null;
    if (mgr) { prev = await honorBackfill(honorPrevDate()).catch(() => null); cur = await honorBackfill(new Date()).catch(() => null); }
    const [p, c, g] = await Promise.all([getDoc(doc(db, 'stats', honorKey(honorPrevDate()))), getDoc(doc(db, 'stats', honorKey())), getDoc(doc(db, 'stats', 'honor-cfg'))].map(x => x.catch(() => null)));
    prev = p && p.exists() ? p.data() : prev; cur = c && c.exists() ? c.data() : cur; cfg = g && g.exists() ? g.data() : {};
    S.honor = { prev, cur, target: Number(cfg.target) || 0 };
    honorRibbon(); honorCongrats();
  } catch (e) { console.warn('honor', e); }
}
function honorWinner() { const h = S.honor; if (!h || !h.prev) return null; const r = honorRank(h.prev); return r[0] || null; }
// شريط فوق عند كل الموظفين: اسم الموظف المثالي للشهر اللي راح
function honorRibbon() {
  let el = document.getElementById('honorBar'); const w = honorWinner();
  if (!w) { el && el.remove(); return; }
  const head = document.querySelector('header.top'); if (!head) return;
  if (!el) { el = document.createElement('button'); el.id = 'honorBar'; el.className = 'honorbar'; head.insertAdjacentElement('afterend', el); el.onclick = honorSheet; }
  const me = w.uid === S.user.uid, mine = honorRank(S.honor.cur).find(x => x.uid === S.user.uid), t = S.honor.target;
  el.innerHTML = `<span class="hb-i">🏆</span><span class="hb-t"><small>الموظف المثالي لشهر ${esc(honorMonthName(S.honor.prev.month))}</small><b>${me ? 'إنت! ' : ''}${esc(w.name)} · ${num(w.n)} طلب</b></span>${S.profile.role === 'driver' && (mine || t) ? `<span class="hb-me">${mine ? num(mine.n) : 0}${t ? ' / ' + num(t) : ''}<small>إنت هالشهر</small></span>` : ''}`;
}
// رسالة تهانينا للفايز، مرة وحدة بالشهر
function honorCongrats() {
  const w = honorWinner(); if (!w || w.uid !== S.user.uid) return;
  const k = 'almaya-prep-seen-' + S.honor.prev.month; try { if (localStorage.getItem(k)) return; localStorage.setItem(k, '1'); } catch (e) {}
  const t = S.honor.target, pct = t ? Math.round(w.n / t * 100) : 0;
  const s = sheet(`<div class="congrats"><div class="cg-conf" aria-hidden="true">${Array.from({ length: 28 }, (_, i) => `<i style="--x:${(i * 37) % 100}%;--d:${(i % 7) * 0.18}s;--c:${['#a61314', '#d6a834', '#17663a', '#2563eb'][i % 4]}"></i>`).join('')}</div>
    <div class="cg-cup">🏆</div><h2>تهانينا يا ${esc(w.name.split(' ')[0])}!</h2>
    <p>إنت <b>الموظف المثالي</b> لشهر ${esc(honorMonthName(S.honor.prev.month))}</p>
    <p class="cg-n">${num(w.n)} طلب · ${esc(money(w.a))}${t && pct >= 100 ? '<br>حققت التارجت 🎯' : ''}</p>
    <p class="mute">اسمك طالع فوق عند كل الفريق هالشهر كله. شكراً لتعبك 💛</p>
    <button class="btn" data-close>شكراً!</button></div>`);
  try { navigator.vibrate && navigator.vibrate([80, 60, 120]); } catch (e) {}
}
// السباق هالشهر: كل مجهّز ووين وصل من التارجت
function honorSheet() {
  const h = S.honor || {}, r = honorRank(h.cur), t = h.target, w = honorWinner(), mgr = isOwner() || S.profile.role === 'admin';
  const s = sheet(`<div class="sheet-h"><h3>🏆 الموظف المثالي</h3><button class="icon-btn" data-close aria-label="إغلاق">${ic('x')}</button></div>
    ${w ? `<div class="honor" style="margin-bottom:12px">${ic('star')}<span><small>الموظف المثالي لشهر ${esc(honorMonthName(h.prev.month))}</small><b>${esc(w.name)}</b><small>${num(w.n)} طلب · ${esc(money(w.a))}</small></span></div>` : ''}
    <p class="fsec" style="margin-top:4px">السباق لشهر ${esc(honorMonthName(monthKey()))}${t ? ` · التارجت ${t} طلب` : ''}</p>
    ${r.length ? r.map((x, i) => { const pct = t ? Math.min(100, Math.round(x.n / t * 100)) : Math.round(x.n / (r[0].n || 1) * 100);
      return `<div class="hrow2 ${x.uid === S.user.uid ? 'me' : ''}"><span class="hr-k">${i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1}</span><span class="hr-b"><b>${esc(x.name)}${x.uid === S.user.uid ? ' (إنت)' : ''}</b><span class="hr-bar"><i style="width:${pct}%"></i></span></span><span class="hr-n">${num(x.n)}<small>${t ? Math.round(x.n / t * 100) + '% · ' : ''}${esc(money(x.a))}</small></span></div>`; }).join('')
      : '<div class="empty">لسا ما في فواتير هالشهر</div>'}
    <p class="mute" style="font-size:13px;margin-top:10px">العدّ: كل فاتورة بيعملها المجهّز = طلب. اللي بيمشّي أكتر طلبات بالشهر بيصير الموظف المثالي للشهر الجاي (وإذا تعادلوا، الأعلى مبيعات).</p>
    ${mgr ? `<form id="hgF" class="row" style="gap:8px;margin-top:8px"><label class="f" style="flex:1;margin:0"><span>تارجت الشهر لكل مجهّز (عدد طلبات، 0 = بلا)</span><input class="in ltr" name="t" inputmode="numeric" value="${t || 0}"></label><button class="btn" style="align-self:flex-end">حفظ</button></form>` : ''}`);
  s.el.querySelector('#hgF')?.addEventListener('submit', async e => { e.preventDefault(); const v = Math.max(0, Math.round(parseAmount(e.target.t.value) || 0)); try { await setDoc(doc(db, 'stats', 'honor-cfg'), { target: v, by: S.profile.name, at: serverTimestamp() }, { merge: true }); S.honor.target = v; toast('انحفظ التارجت', 'good'); s.close(); honorRibbon(); } catch (x) { toast(errMsg(x), 'bad'); } });
}

/* ---------------- offers maker (صانع العروض) ---------------- */
const OSEC = [
  ['meat', 'الملحمة', 'لحوم طازجة يومياً', '#fbf1ec'],
  ['veg', 'الخضار', 'خضار وفواكه طازجة', '#eef5e8'],
  ['deli', 'الدلي', 'أجبان وألبان ولحوم باردة', '#fcf4df'],
  ['nuts', 'الكرزات', 'مكسرات وكرزات محمّصة', '#f6eee4'],
  ['sweets', 'الحلويات والسناكات', 'حلويات وشوكولاتة وبسكويت', '#fbeef2'],
  ['breakfast', 'الفطور والحبوب', 'حبوب فطور وجرانولا وبذور', '#f8f1e4'],
  ['coffee', 'القهوة والشاي', 'قهوة وشاي ومشروبات ساخنة', '#f3ece6'],
  ['milk', 'الحليب والكريمة', 'حليب وكريمة ومشروبات', '#eef3f8'],
  ['sauces', 'الصلصات والدبس', 'صلصات ودبس ونكهات', '#fbefe9'],
  ['canned', 'المعلبات والمخللات', 'معلبات ومحاشي ومخللات', '#eff4ea'],
  ['food', 'المواد الغذائية', 'مواد غذائية وبقالة', '#f5f1ec'],
  ['clean', 'المنظفات', 'منظفات ومواد تنظيف', '#ecf3f8']
];
// عبارة كل قسم بصفحات «وصلنا جديد»
const NEW_SUB = { meat: 'طازج وجديد بانتظاركم', veg: 'طازج وجديد بانتظاركم', deli: 'جديد الدلي بانتظاركم', nuts: 'كرزات جديدة لسهراتكم', sweets: 'لحظاتكم الحلوة صار إلها جديد', breakfast: 'صباحكم أطيب مع الجديد', coffee: 'فنجانكم الجديد بانتظاركم', milk: 'خيارات جديدة بطعم مميز', sauces: 'نكهات جديدة تكمّل سفرتكم', canned: 'جاهزة لسفرتكم بأي وقت', food: 'كل جديد لمطبخكم', clean: 'بيتكم أنظف مع الجديد' };
const OSEC_MAP = Object.fromEntries(OSEC.map((s, i) => [s[0], { key: s[0], name: s[1], sub: s[2], tint: s[3], i }]));
const OUNITS = ['كغم', 'قطعة', 'علبة', 'كيس', 'حزمة', 'لتر', 'باكيت', 'كارتون'];
const OTHEMES = [['auto', 'تلقائي حسب تاريخ العرض'], ['xmas', 'عيد الميلاد (كريسماس)'], ['newyear', 'رأس السنة'], ['ramadan', 'رمضان'], ['eid', 'العيد'], ['national', 'اليوم الوطني'], ['none', 'بدون زينة']];
const IQ_MONTHS = ['كانون الثاني', 'شباط', 'آذار', 'نيسان', 'أيار', 'حزيران', 'تموز', 'آب', 'أيلول', 'تشرين الأول', 'تشرين الثاني', 'كانون الأول'];
const iqDate = k => { const d = keyToDate(k); return `${d.getDate()} ${IQ_MONTHS[d.getMonth()]}`; };
const discPct = (a, b) => a > 0 ? Math.round((a - b) / a * 100) : 0;
const okBarcode = s => /^[0-9A-Za-z-]{3,30}$/.test(s);

function offerTheme(set) {
  if (set.theme && set.theme !== 'auto') return set.theme;
  const s = window.AlmayaSeason ? window.AlmayaSeason.get({ on: true, shift: (S.catalog || {}).seasonShift || 0, date: keyToDate(set.from || dayKey()) }) : null;
  if (!s) return 'none';
  if (s.key === 'xmas') return 'xmas';
  if (s.key === 'newyear') return 'newyear';
  if (s.key === 'ramadan') return 'ramadan';
  if (s.key === 'eidfitr' || s.key === 'eidadha') return 'eid';
  if (s.key === 'national') return 'national';
  return 'none';
}
const THEME_TEXT = {
  xmas: ['عروض الأعياد', 'عيد ميلاد مجيد · وكل عام وأنتم بخير'],
  ramadan: ['عروض رمضان', 'رمضان كريم · تقبّل الله صيامكم'],
  eid: ['عروض العيد', 'عيدكم مبارك · وكل عام وأنتم بخير'],
  national: ['عروض اليوم الوطني', 'كل عام والعراق بخير'],
  none: ['عروض الأسبوع', 'أسعار مميّزة لفترة محدودة']
};
const NEW_LABEL = { xmas: 'بمناسبة عيد الميلاد', newyear: 'بمناسبة رأس السنة', ramadan: 'بمناسبة رمضان', eid: 'بمناسبة العيد', national: 'بمناسبة اليوم الوطني', none: 'تشكيلة جديدة' };
const themeText = set => { const th = offerTheme(set); return th === 'newyear' ? ['عروض رأس السنة', `سنة ${nyYear(set)} سعيدة · وكل عام وأنتم بخير`] : THEME_TEXT[th] || THEME_TEXT.none; };
const setLabel = set => set.label || (isNewSet(set) ? NEW_LABEL[offerTheme(set)] || NEW_LABEL.none : themeText(set)[0]);
const setSub = set => set.sub || themeText(set)[1];
const setTitle = set => isNewSet(set) ? 'وصلنا جديد' : 'عروض المايا';

/* images (one per barcode, reused in later offers) */
const OIMG = {};
async function offerImg(bc, v) {
  if (!bc || !v) return null;
  const k = bc + ':' + v;
  if (OIMG[k]) return OIMG[k];
  const d = await getDoc(doc(db, 'offerImages', bc)).catch(() => null);
  const src = d && d.exists() && /^data:image\//.test(d.data().img || '') ? d.data().img : null;
  if (src) OIMG[k] = src;
  return src;
}
function offerThumbs(root) {
  root.querySelectorAll('[data-oimg]').forEach(el => offerImg(el.dataset.oimg, el.dataset.v).then(src => { if (src) { el.innerHTML = ''; const im = document.createElement('img'); im.alt = ''; im.src = src; el.appendChild(im); } }));
}

/* ---------- two tabs share this engine: صانع العروض (offerSets) و وصلنا جديد (newSets) ---------- */
const OMODES = {
  offers: { tab: 'offers', col: 'offerSets', fresh: false, icon: 'tag', title: 'صانع العروض', newBtn: 'عرض جديد', hint: 'أدخل أصناف العرض بالباركود والأسعار، ثم اطبع الفلاير وكشف تغيير الأسعار.', empty: 'لا توجد عروض بعد', emptyHint: 'اضغط «عرض جديد» وابدأ بإدخال الأصناف.', back: 'كل العروض' },
  arrivals: { tab: 'arrivals', col: 'newSets', fresh: true, icon: 'star', title: 'وصلنا جديد', newBtn: 'دفعة جديدة', hint: 'صوّر الأصناف ورا بعض أو اختار صورهن من المعرض: كل صورة بتصير على خلفية بيضاء. بلا أسعار وبلا كود. وبعدين اطبع الفلاير وانشره مع فيديو.', empty: 'لا توجد أصناف جديدة بعد', emptyHint: 'اضغط «دفعة جديدة» وابدأ بإضافة الأصناف اللي وصلت.', back: 'كل الدفعات' }
};
const OM = () => OMODES[S.oMode] || OMODES.offers;
function enterOfferMode(m) { if (S.oMode !== m) { stopOfferSub(); S.offerSet = null; S.offerData = null; S.oMode = m; } }
VIEWS.offers = (v, soft) => { enterOfferMode('offers'); return offerListView(v, soft); };
VIEWS.arrivals = (v, soft) => { enterOfferMode('arrivals'); return offerListView(v, soft); };
async function offerListView(v, soft) {
  if (!can('offers')) return VIEWS.account(v);
  if (S.offerSet) return offerSetView(v, soft);
  const M = OM();
  v.innerHTML = `<div class="page-h"><h2>${M.title}</h2><button class="btn sm" id="oNew">${ic('plus')} ${M.newBtn}</button></div>
    <p class="mute" style="margin:-6px 0 12px">${M.hint}</p>${M.fresh ? `<button class="btn full rvgo" id="oBurst2" style="margin:0 0 8px">${ic('camera')} صوّر الأصناف</button><div class="row" style="gap:8px;margin:0 0 12px"><button class="btn line full" id="oBulk2" style="margin:0">${ic('image')} صور من المعرض</button><button class="btn line full" id="oReady2" style="margin:0">${ic('upload')} صور جاهزة من برا</button></div>` + arrivalsLiveCard() : ''}<div id="oList"><div class="spin"></div></div>`;
  v.querySelector('#oNew').onclick = () => offerSetForm(null, v);
  v.querySelector('#nlView')?.addEventListener('click', () => openOffersStaff('new'));
  v.querySelector('#oRecv')?.addEventListener('click', () => recvSheet(v));
  v.querySelector('#oBulk2')?.addEventListener('click', () => bulkPhotos(v));
  v.querySelector('#oBurst2')?.addEventListener('click', () => burstCamera(v));
  v.querySelector('#oReady2')?.addEventListener('click', () => bulkPhotos(v, null, true));

  v.querySelector('#nlHide')?.addEventListener('click', async () => {
    if (!(await ask('إخفاء «وصلنا جديد» عن الزبائن؟', 'إخفاء', 'الدفعة بتضل محفوظة عندك وفيك تنشرها مرة تانية.'))) return;
    const old = ((S.catalog || {}).newFlyers || []).map(f => f.id);
    try { await saveCatalog(c => ({ ...c, newFlyers: [], newUntil: '', newFrom: '', newSetId: '' })); old.forEach(id => deleteDoc(doc(db, 'media', id)).catch(() => {})); toast('تم الإخفاء', 'good'); VIEWS[M.tab](v); } catch (x) { toast(errMsg(x), 'bad'); }
  });
  let rows;
  try { rows = rowsOf(await getDocs(query(collection(db, M.col), orderBy('createdAt', 'desc'), limit(30)))); }
  catch (e) { v.querySelector('#oList').innerHTML = `<div class="empty">${esc(errMsg(e))}</div>`; return; }
  if (S.tab !== M.tab || S.offerSet) return;
  const today = dayKey();
  if (M.fresh) rows.forEach(r => { r.kind = 'new'; });
  const liveId = activeNew().length ? (S.catalog || {}).newSetId : null;
  const st = s => M.fresh ? (s.id === liveId ? ['ظاهر للزبون', 'ok'] : s.publishedAt ? ['منشور سابقاً', ''] : ['غير منشور', 'warn']) : s.to < today ? ['منتهي', ''] : s.from > today ? ['قادم', 'warn'] : ['ساري الآن', 'ok'];
  v.querySelector('#oList').innerHTML = rows.length ? `<div class="list">${rows.map(s => `<button class="item" data-set="${esc(s.id)}"><span class="avatar" style="background:${M.fresh ? '#fbf3d9' : 'var(--red-s)'};color:${M.fresh ? '#a8790a' : 'var(--red)'}">${ic(M.icon)}</span>
    <span class="main"><span class="t">${esc(M.fresh ? (s.name || setLabel(s)) : setLabel(s) + (s.name ? ' · ' + s.name : ''))}</span><span class="s">${M.fresh ? newDates(s) : `من ${esc(iqDate(s.from))} لغاية ${esc(iqDate(s.to))}`} · ${num(s.count || 0)} صنف</span></span>
    <span class="tag ${st(s)[1]}">${st(s)[0]}</span></button>`).join('')}</div>`
    : `<div class="empty">${ic(M.icon)}<p style="font-weight:800;font-size:18px;margin:8px 0 4px;color:var(--ink)">${M.empty}</p>${M.emptyHint}</div>`;
  v.querySelector('#oList').onclick = e => { const b = e.target.closest('[data-set]'); if (b) { S.offerSet = b.dataset.set; S.offerSec = 'all'; VIEWS[M.tab](v); } };
}
const newDates = s => [s.from ? `متوفر من ${esc(iqDate(s.from))}` : 'بدون تاريخ', s.to ? `يختفي بعد ${esc(iqDate(s.to))}` : ''].filter(Boolean).join(' · ');
function activeNew(cat) { cat = cat || S.catalog || {}; return cat.newUntil && cat.newUntil < dayKey() ? [] : (cat.newFlyers || []); }
function arrivalsLiveCard() {
  const fl = activeNew();
  return fl.length ? `<div class="nlwrap"><button class="card nlive" id="nlView">${ic('eye')}<span><b>منشور للزبائن هلّق: ${fl.length} صفحة</b><small>${(S.catalog || {}).newUntil ? 'بيختفي لحاله بعد ' + esc(iqDate(S.catalog.newUntil)) : 'بيضل ظاهر لحد ما تخفيه'}</small></span></button><button class="btn sm line" id="nlHide">${ic('x')} إخفاء</button></div>` : '';
}

function offerSetForm(set, v) {
  const edit = !!set, today = dayKey(), M = OM();
  set = set || (M.fresh ? { from: '', to: '', theme: 'auto', showLogo: true, kind: 'new' } : { from: today, to: dayKey(addDays(new Date(), 7)), theme: 'auto', showLogo: true });
  const s = sheet(`${sheetHead(edit ? (M.fresh ? 'تعديل الدفعة' : 'تعديل العرض') : M.newBtn)}<form id="fOS">
    <label class="f"><span>${M.fresh ? 'اسم الدفعة (للموظفين، لا يُطبع)' : 'اسم داخلي (اختياري، لا يُطبع)'}</span><input class="in" name="nm" maxlength="60" value="${esc(set.name || '')}" placeholder="${M.fresh ? 'مثلاً: وصل جديد رأس السنة' : 'مثلاً: عروض الأسبوع الأول'}"></label>
    <div class="row"><label class="f"><span>${M.fresh ? 'متوفر من (اختياري)' : 'من تاريخ'}</span><input class="in ltr" type="date" name="fr" value="${esc(set.from || '')}" ${M.fresh ? '' : 'required'}></label><label class="f"><span>${M.fresh ? 'يختفي عن الزبون بعد (اختياري)' : 'لغاية تاريخ'}</span><input class="in ltr" type="date" name="to" value="${esc(set.to || '')}" ${M.fresh ? '' : 'required'}></label></div>
    ${M.fresh ? '<p class="mute" style="font-size:12.5px;margin:-6px 0 10px">إذا تركت «متوفر من» فاضي، ما بينطبع تاريخ على الفلاير. وإذا تركت التاريخ التاني فاضي، بيضل ظاهر للزبون لحد ما تخفيه أو تنشر دفعة جديدة.</p>' : ''}
    <label class="f"><span>زينة الفلاير والفيديو</span><select class="in" name="th">${OTHEMES.map(([k, l]) => `<option value="${k}" ${k === (set.theme || 'auto') ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
    <label class="f"><span>العنوان الصغير فوق «${setTitle(set)}»</span><input class="in" name="lb" maxlength="30" value="${esc(set.label || '')}" placeholder="${esc(setLabel(set))}"></label>
    <label class="f"><span>سطر التهنئة</span><input class="in" name="sb" maxlength="60" value="${esc(set.sub || '')}" placeholder="${esc(setSub(set))}"></label>
    <label class="check" style="margin-top:0"><input type="checkbox" name="lg" ${set.showLogo !== false ? 'checked' : ''}>إظهار شعار المايا في كل الصفحات</label>
    <div class="err" id="osErr"></div><button class="btn full">${ic('check')} ${edit ? 'حفظ' : M.fresh ? 'إنشاء الدفعة' : 'إنشاء العرض'}</button>
    ${edit ? `<button type="button" class="btn line full" id="osDel" style="margin-top:8px;color:var(--red)">${ic('trash')} ${M.fresh ? 'حذف الدفعة' : 'حذف العرض'}</button>` : ''}</form>`);
  const f = s.el.querySelector('#fOS');
  f.onsubmit = async e => {
    e.preventDefault();
    const data = { ...(M.fresh ? { kind: 'new' } : {}), name: f.nm.value.trim(), from: f.fr.value, to: f.to.value, theme: f.th.value, label: f.lb.value.trim(), sub: f.sb.value.trim(), showLogo: f.lg.checked, updatedAt: serverTimestamp() };
    if (M.fresh ? (data.from && data.to && data.to < data.from) : (!data.from || !data.to || data.to < data.from)) return f.querySelector('#osErr').textContent = 'تاريخ النهاية يجب أن يكون بعد تاريخ البداية';
    try {
      if (edit) await updateDoc(doc(db, OM().col, set.id), data);
      else { const ref = doc(collection(db, OM().col)); await setDoc(ref, { ...data, count: 0, createdBy: S.user.uid, createdByName: S.profile.name, createdAt: serverTimestamp() }); S.offerSet = ref.id; S.offerSec = 'all'; }
      s.close(); VIEWS[M.tab](v);
    } catch (x) { f.querySelector('#osErr').textContent = errMsg(x); }
  };
  s.el.querySelector('#osDel')?.addEventListener('click', async () => {
    if (!(await ask(M.fresh ? 'حذف هالدفعة وكل أصنافها؟' : 'حذف هذا العرض وكل أصنافه؟', 'حذف', 'لا يمكن التراجع. صور الأصناف تبقى محفوظة للمرات القادمة.'))) return;
    try {
      const its = await getDocs(collection(db, OM().col, set.id, 'items'));
      for (let i = 0; i < its.docs.length; i += 400) { const b = writeBatch(db); its.docs.slice(i, i + 400).forEach(d => b.delete(d.ref)); await b.commit(); }
      await deleteDoc(doc(db, OM().col, set.id));
      s.close(); S.offerSet = null; toast('تم الحذف', 'good'); VIEWS[M.tab](v);
    } catch (x) { toast(errMsg(x), 'bad'); }
  });
}

/* ---------- one offer set ---------- */
function stopOfferSub() { if (S.offerUnsub) { S.offerUnsub(); S.offerUnsub = null; } }
async function offerSetView(v, soft) {
  const id = S.offerSet;
  if (!S.offerData || S.offerData.id !== id) {
    stopOfferSub();
    S.offerData = { id, set: null, items: [] };
    v.innerHTML = '<div class="spin"></div>';
    const d0 = S.offerData;
    let gotItems = false, drawn = false;
    const redraw = () => { if (S.tab === OM().tab && S.offerSet === id && d0.set && gotItems) { drawOfferSet(document.getElementById('view') || v, drawn); drawn = true; } };
    const u1 = onSnapshot(doc(db, OM().col, id), s => { if (!s.exists()) { stopOfferSub(); S.offerSet = null; S.offerData = null; if (S.tab === OM().tab) VIEWS[OM().tab](v); return; } d0.set = { id, ...s.data(), ...(OM().fresh ? { kind: 'new' } : {}) }; redraw(); }, e => toast(errMsg(e), 'bad'));
    const u2 = onSnapshot(collection(db, OM().col, id, 'items'), q => { d0.items = rowsOf(q); gotItems = true; redraw(); }, e => toast(errMsg(e), 'bad'));
    S.offerUnsub = () => { u1(); u2(); };
    return;
  }
  if (S.offerData.set) drawOfferSet(v, soft);
}
// المجموعة من رمز الصنف (IMG-ALPRO-…): الأصناف اللي بتشبه بعض بيجوا ورا بعض
const grpOf = it => (/^IMG-([A-Z0-9]{1,12})-/.exec(it.barcode || '') || [])[1] || '~';
const secIdx = it => (OSEC_MAP[it.sec] || OSEC_MAP.food || { i: 9 }).i;
function sortedItems(items) {
  return [...items].sort((a, b) => (secIdx(a) - secIdx(b)) || (a.nobc && b.nobc ? grpOf(a).localeCompare(grpOf(b)) : 0) || ((a.addedAt || 0) - (b.addedAt || 0)));
}
function drawOfferSet(v, soft) {
  const { set, items } = S.offerData;
  if (!set) return;
  const y = window.scrollY;
  const all = sortedItems(items), sec = S.offerSec || 'all';
  const shown = all.filter(it => sec === 'all' || (sec === 'warn' ? it.offer >= it.price || (it.cost && it.offer <= it.cost) : it.sec === sec));
  const warn = all.filter(it => it.offer >= it.price || (it.cost && it.offer <= it.cost));
  const avg = all.length ? Math.round(all.reduce((a, it) => a + discPct(it.price, it.offer), 0) / all.length) : 0;
  const counts = Object.fromEntries(OSEC.map(s => [s[0], all.filter(it => it.sec === s[0]).length]));
  if ((set.count || 0) !== all.length) updateDoc(doc(db, OM().col, set.id), { count: all.length }).catch(() => {});
  const M = OM(), fresh = M.fresh, withImg = all.filter(it => it.imgV).length;
  v.innerHTML = `<button class="back-link" id="oBack">${ic('chevron')} ${M.back}</button>
    <div class="ohead"><div style="flex:1;min-width:0"><b>${esc(fresh ? (set.name || 'وصلنا جديد') : setLabel(set))}</b><span>${fresh ? newDates(set) : `من ${esc(iqDate(set.from))} لغاية ${esc(iqDate(set.to))}${set.name ? ' · ' + esc(set.name) : ''}`}</span></div><button class="icon-btn" id="oEdit" aria-label="تعديل">${ic('sliders')}</button></div>
    ${fresh ? `<div class="tiles t3"><div class="tile"><small>الأصناف</small><b>${all.length}</b></div><div class="tile"><small>بالصور</small><b style="color:${withImg < all.length ? 'var(--red)' : 'inherit'}">${withImg}</b></div><div class="tile"><small>الأقسام</small><b>${new Set(all.map(it => it.sec)).size}</b></div></div>`
    : `<div class="tiles t3"><div class="tile"><small>الأصناف</small><b>${all.length}</b></div><div class="tile"><small>متوسط الخصم</small><b>${avg}%</b></div><div class="tile"><small>تنبيهات</small><b style="color:${warn.length ? 'var(--red)' : 'inherit'}">${warn.length}</b></div></div>`}
    <button class="btn full oadd" id="oAdd">${ic(fresh ? 'camera' : 'barcode')} ${fresh ? 'صوّر الأصناف' : 'إضافة صنف'}</button>${fresh ? `<div class="row" style="gap:8px;margin-top:8px"><button class="btn line full" id="oBulk" style="margin:0">${ic('image')} صور من المعرض</button><button class="btn line full" id="oReady" style="margin:0">${ic('upload')} صور جاهزة من برا</button></div>` : ''}
    <div class="chips lvchips" id="oSec"><button class="lvf ${sec === 'all' ? 'on' : ''}" data-s="all">الكل (${all.length})</button>${OSEC.map(s => `<button class="lvf ${sec === s[0] ? 'on' : ''}" data-s="${s[0]}">${s[1]} (${counts[s[0]]})</button>`).join('')}${warn.length ? `<button class="lvf ${sec === 'warn' ? 'on' : ''}" data-s="warn" style="color:var(--red)">تنبيهات (${warn.length})</button>` : ''}</div>
    <div class="list" id="oItems">${shown.map(it => {
      const bad = !fresh && it.offer >= it.price, loss = !fresh && it.cost && it.offer <= it.cost, margin = it.cost ? (fresh ? it.price : it.offer) - it.cost : null;
      return `<button class="oitem ${bad || loss ? 'bad' : ''}" data-it="${esc(it.id)}">${it.imgV ? `<span class="thumb" data-oimg="${esc(it.barcode)}" data-v="${esc(it.imgV)}"></span>` : `<span class="thumb none">${ic('camera')}</span>`}
        <span class="main"><span class="t">${it.hero ? `<span class="hero-star" aria-label="من أهم العروض">${ic('star')}</span>` : ''}${esc(it.name)}</span>
        <span class="s">${it.nobc ? '' : `<span class="ltr">${esc(it.barcode)}</span> · `}${esc((OSEC_MAP[it.sec] || {}).name || '')}${fresh ? '' : ' · ' + esc(it.unit)}</span>
        <span class="s">${fresh ? `${it.byName && it.recv ? 'صوّره ' + esc(it.byName) : ''}${!it.imgV ? ' · <span style="color:var(--red)">بدون صورة</span>' : ''}` : `<s>${num(it.price)}</s> ← <b style="color:var(--red)">${num(it.offer)}</b> · خصم ${discPct(it.price, it.offer)}%`}${!fresh && margin != null ? ` · ربح ${num(margin)}` : ''}</span>
        ${bad ? '<span class="s" style="color:var(--red);font-weight:700">سعر العرض ليس أقل من السعر العادي</span>' : loss ? '<span class="s" style="color:var(--red);font-weight:700">سعر العرض أقل من سعر الشراء أو يساويه</span>' : ''}</span></button>`;
    }).join('') || `<div class="empty">${all.length ? 'لا توجد أصناف في هذا القسم' : 'لا توجد أصناف بعد. اضغط «إضافة صنف»'}</div>`}</div>
    ${all.length && fresh ? `<div class="card oout"><h3>${ic('star')} الفلاير والفيديو والنشر</h3>
      <button class="btn full" id="oFly">${ic('image')} فلاير وصلنا جديد: معاينة وتنزيل PDF</button>
      <button class="btn full line" id="oVid" style="margin-top:8px">${ic('video')} فيديو وصلنا جديد مع موسيقى</button>
      <div class="sgrid"><button class="btn sm" id="oPub">${ic('upload')} نشر للزبائن</button><button class="btn sm line" id="oXls">${ic('download')} القائمة Excel</button></div></div>`
    : all.length ? `<div class="card oout"><h3>${ic('print')} الطباعة والتصدير</h3>
      <button class="btn full" id="oFly">${ic('image')} الفلاير: معاينة وتنزيل PDF</button>
      <button class="btn full line" id="oVid" style="margin-top:8px">${ic('video')} فيديو العروض مع موسيقى</button>
      <div class="sgrid"><button class="btn sm line" id="oChg">${ic('file')} كشف تغيير الأسعار</button><button class="btn sm line" id="oRst">${ic('file')} كشف إرجاع الأسعار</button>
      <button class="btn sm line" id="oXls">${ic('download')} الأسعار Excel</button><button class="btn sm line" id="oPub">${ic('upload')} نشر بصفحة العروض</button></div></div>` : ''}`;
  if (soft) window.scrollTo(0, y);
  offerThumbs(v);
  S.refresh = () => drawOfferSet(v, true);
  v.querySelector('#oBack').onclick = () => { stopOfferSub(); S.offerSet = null; S.offerData = null; VIEWS[OM().tab](v); };
  v.querySelector('#oEdit').onclick = () => offerSetForm(set, v);
  v.querySelector('#oAdd').onclick = () => fresh ? burstCamera(v, set.id) : offerItemForm(null, v);
  v.querySelector('#oBulk')?.addEventListener('click', () => bulkPhotos(v, set.id));
  v.querySelector('#oReady')?.addEventListener('click', () => bulkPhotos(v, set.id, true));
  v.querySelector('#oSec').onclick = e => { const b = e.target.closest('[data-s]'); if (b) { S.offerSec = b.dataset.s; drawOfferSet(v, true); } };
  v.querySelector('#oItems').onclick = e => { const b = e.target.closest('[data-it]'); if (b) { const it = items.find(x => x.id === b.dataset.it); if (it) fresh ? recvSheet(v, null, set.id, it) : offerItemForm(it, v); } };
  v.querySelector('#oFly')?.addEventListener('click', () => flyerPreview(set, all));
  v.querySelector('#oChg')?.addEventListener('click', () => priceListPdf(set, all, 'change'));
  v.querySelector('#oRst')?.addEventListener('click', () => priceListPdf(set, all, 'restore'));
  v.querySelector('#oXls')?.addEventListener('click', () => priceCsv(set, all));
  v.querySelector('#oPub')?.addEventListener('click', () => publishFlyer(set, all));
  v.querySelector('#oVid')?.addEventListener('click', () => videoSheet(set, all));
}

/* ---------- item form ---------- */
function offerItemForm(it, v, keep) {
  const edit = !!it, set = S.offerData.set, fresh = OM().fresh;
  it = it || { sec: keep?.sec || 'meat', unit: keep?.unit || 'كغم' };
  let img = null, imgV = it.imgV || 0, removeImg = false, loaded = edit ? it.barcode : '';
  const canScan = !!navigator.mediaDevices?.getUserMedia;
  const s = sheet(`${sheetHead(edit ? 'تعديل الصنف' : 'إضافة صنف')}<form id="fOI" novalidate>
    <label class="f"><span>الباركود</span><div class="row" style="gap:8px"><input class="in ltr" name="bc" inputmode="numeric" autocomplete="off" value="${esc(it.barcode || '')}" ${edit ? 'readonly' : ''} placeholder="امسح أو اكتب الباركود">${canScan && !edit ? `<button type="button" class="btn line" id="oiScan" style="flex:none" aria-label="مسح بالكاميرا">${ic('camera')}</button>` : ''}</div></label>
    <div id="oiHint" class="date-hint"></div>
    <label class="f"><span>اسم الصنف (كما يُطبع)</span><input class="in" name="nm" maxlength="40" value="${esc(it.name || '')}" placeholder="مثلاً: لحم غنم بدون عظم"></label>
    <p class="fsec" style="margin-top:4px">القسم</p>
    <div class="chips" id="oiSec">${OSEC.map(x => `<button type="button" class="chip pick ${x[0] === it.sec ? 'on' : ''}" data-sec="${x[0]}">${x[1]}</button>`).join('')}</div>
    <label class="f" style="margin-top:12px"><span>الوحدة</span><select class="in" name="un">${OUNITS.map(u => `<option ${u === it.unit ? 'selected' : ''}>${u}</option>`).join('')}</select></label>
    ${fresh ? `<div class="row"><label class="f"><span>سعر الشراء (اختياري)</span><input class="in ltr" name="co" inputmode="decimal" value="${esc(it.cost || '')}" placeholder="لا يُطبع"></label>
      <label class="f"><span>السعر (اختياري)</span><input class="in ltr" name="pr" inputmode="decimal" value="${esc(it.price || '')}" placeholder="بدون سعر"></label></div><input type="hidden" name="of" value="">`
    : `<div class="row3"><label class="f"><span>سعر الشراء</span><input class="in ltr" name="co" inputmode="decimal" value="${esc(it.cost || '')}" placeholder="لا يُطبع"></label>
      <label class="f"><span>سعر المبيع</span><input class="in ltr" name="pr" inputmode="decimal" value="${esc(it.price || '')}"></label>
      <label class="f"><span>سعر العرض</span><input class="in ltr" name="of" inputmode="decimal" value="${esc(it.offer || '')}" style="border-color:var(--red)"></label></div>`}
    <div id="oiCalc" class="oicalc"></div>
    <button type="button" class="oimg-pick" id="oiImg">${it.imgV ? `<span data-oimg="${esc(it.barcode)}" data-v="${esc(it.imgV)}"><span class="spin"></span></span>` : `${ic('camera')}<span>صورة الصنف</span>`}</button>
    <input type="file" id="oiFile" class="hide" accept="image/*">
    <label class="check" style="margin-top:0"><input type="checkbox" name="hr" ${it.hero ? 'checked' : ''}>${ic('star')} ${fresh ? 'من أهم الأصناف الجديدة' : 'من أهم العروض'} (يظهر أولاً بالفيديو، 4 كحد أقصى)</label>
    <div class="err" id="oiErr"></div>
    <div class="actions" style="margin-top:4px">${edit ? `<button class="btn" data-go="save">${ic('check')} حفظ</button><button type="button" class="btn line" id="oiDel" style="color:var(--red)">${ic('trash')} حذف</button>`
      : `<button class="btn" data-go="next">${ic('plus')} حفظ والتالي</button><button class="btn line" data-go="save">حفظ وإغلاق</button>`}</div></form>`, () => stopScan());
  const f = s.el.querySelector('#fOI'), q = id => s.el.querySelector('#' + id);
  if (edit) offerThumbs(s.el);
  let sec = it.sec;
  q('oiSec').onclick = e => { const b = e.target.closest('[data-sec]'); if (!b) return; sec = b.dataset.sec; q('oiSec').querySelectorAll('[data-sec]').forEach(x => x.classList.toggle('on', x === b)); };
  const calc = () => {
    const co = parseAmount(f.co.value), pr = parseAmount(f.pr.value), of = parseAmount(f.of.value), out = q('oiCalc');
    if (fresh) { out.classList.remove('bad'); out.innerHTML = pr > 0 && co > 0 ? `ربحك <b>${num(pr - co)}</b> د.ع (${Math.round((pr - co) / pr * 100)}%)${pr <= co ? '<div style="color:var(--red);font-weight:800;margin-top:4px">تنبيه: السعر أقل من سعر الشراء أو يساويه</div>' : ''}` : ''; return; }
    if (!(pr > 0 && of > 0)) { out.innerHTML = ''; return; }
    const parts = [`خصم <b>${discPct(pr, of)}%</b> · يوفّر الزبون ${num(pr - of)} د.ع`];
    if (co > 0) parts.push(`ربحك بالعرض <b>${num(of - co)}</b> د.ع (${Math.round((of - co) / of * 100)}%)`);
    const bad = of >= pr ? 'سعر العرض ليس أقل من سعر المبيع' : co > 0 && of <= co ? 'تنبيه: سعر العرض أقل من سعر الشراء أو يساويه' : '';
    out.innerHTML = parts.join('<br>') + (bad ? `<div style="color:var(--red);font-weight:800;margin-top:4px">${bad}</div>` : '');
    out.classList.toggle('bad', !!bad);
  };
  ['co', 'pr', 'of'].forEach(n => f[n].addEventListener('input', calc)); calc();
  const lookup = async () => {
    const bc = latin(f.bc.value).trim();
    if (edit || !bc || bc === loaded || !okBarcode(bc)) return;
    loaded = bc;
    const dup = S.offerData.items.find(x => x.barcode === bc);
    if (dup) { q('oiHint').innerHTML = `هذا الباركود موجود في العرض: <b>${esc(dup.name)}</b>. سيتم تحديثه عند الحفظ.`; fill(dup); return; }
    try {
      const d = await getDoc(doc(db, 'offerProducts', bc));
      if (d.exists()) { fill(d.data()); q('oiHint').textContent = 'تمت تعبئة البيانات من آخر مرة. عدّل سعر العرض فقط إذا لزم.'; }
      else q('oiHint').textContent = '';
    } catch (e) {}
  };
  const fill = p => {
    if (p.name) f.nm.value = p.name;
    if (p.unit) f.un.value = p.unit;
    if (p.cost) f.co.value = p.cost;
    if (p.price) f.pr.value = p.price;
    if (p.offer && !f.of.value && !fresh) f.of.value = p.offer;
    if (p.sec && OSEC_MAP[p.sec]) { sec = p.sec; q('oiSec').querySelectorAll('[data-sec]').forEach(x => x.classList.toggle('on', x.dataset.sec === sec)); }
    if (p.imgV && !img) { imgV = p.imgV; q('oiImg').innerHTML = `<span data-oimg="${esc(f.bc.value.trim())}" data-v="${esc(p.imgV)}"><span class="spin"></span></span>`; offerThumbs(q('oiImg')); }
    calc();
  };
  f.bc.addEventListener('change', lookup); f.bc.addEventListener('blur', lookup);
  f.bc.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); lookup().then(() => f.nm.value ? f.of.focus() : f.nm.focus()); } });
  q('oiImg').onclick = () => q('oiFile').click();
  q('oiFile').onchange = async () => {
    const fl = q('oiFile').files[0]; if (!fl) return;
    try { img = await drawImage(fl, 1080, 1080, 520000, 'pad'); removeImg = false; q('oiImg').innerHTML = `<img src="${img}" alt="">`; } catch (e) { toast('تعذّرت قراءة الصورة', 'bad'); }
  };
  let scanStream = null, scanTimer = 0;
  function stopScan() { clearInterval(scanTimer); if (scanStream) scanStream.getTracks().forEach(t => t.stop()); scanStream = null; s.el.querySelector('.scanbox')?.remove(); }
  q('oiScan')?.addEventListener('click', async () => {
    if (scanStream) return stopScan();
    try {
      const det = await getDetector();
      scanStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } } });
      const box = document.createElement('div'); box.className = 'scanbox';
      box.innerHTML = '<video playsinline muted></video><span>وجّه الكاميرا نحو الباركود</span>';
      q('oiHint').after(box);
      const vid = box.querySelector('video'); vid.srcObject = scanStream; await vid.play();
      let busyScan = false;
      scanTimer = setInterval(async () => {
        if (busyScan) return; busyScan = true;
        try { const c = await det(vid); if (c) { f.bc.value = latin(String(c)).trim(); stopScan(); beep(); lookup().then(() => f.nm.value ? f.of.focus() : f.nm.focus()); } } catch (e) {}
        busyScan = false;
      }, 220);
    } catch (e) { stopScan(); toast('لم نتمكن من فتح الكاميرا. اكتب الباركود يدوياً.', 'bad'); }
  });
  let go = 'save';
  f.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { go = b.dataset.go; });
  f.onsubmit = async e => {
    e.preventDefault();
    const err = q('oiErr'); err.textContent = '';
    const bc = latin(f.bc.value).trim(), name = f.nm.value.trim(), co = parseAmount(f.co.value), pr = parseAmount(f.pr.value), of = parseAmount(f.of.value);
    if (!okBarcode(bc)) return err.textContent = 'يرجى إدخال باركود صحيح (أرقام أو حروف إنجليزية، 3 خانات على الأقل)';
    if (!name) return err.textContent = 'يرجى إدخال اسم الصنف';
    if (!fresh && !(pr > 0)) return err.textContent = 'يرجى إدخال سعر المبيع';
    if (!fresh && !(of > 0)) return err.textContent = 'يرجى إدخال سعر العرض';
    const heroes = S.offerData.items.filter(x => x.hero && x.barcode !== bc).length;
    if (f.hr.checked && heroes >= 4) return err.textContent = 'يوجد 4 أصناف مميّزة. ألغِ واحداً منها أولاً.';
    if (fresh && !imgV && !img && !(await ask('ما في صورة للصنف. تحفظه بدون صورة؟', 'حفظ بدون صورة', 'الصنف الجديد بينعرض أحلى مع صورة.'))) return;
    const btns = f.querySelectorAll('button.btn'); btns.forEach(b => b.disabled = true);
    try {
      const b = writeBatch(db);
      if (img) { imgV = Date.now(); b.set(doc(db, 'offerImages', bc), { img, v: imgV, by: S.user.uid, at: serverTimestamp() }); OIMG[bc + ':' + imgV] = img; }
      const prev = S.offerData.items.find(x => x.barcode === bc);
      const item = { barcode: bc, name, sec, unit: f.un.value, cost: co > 0 ? co : 0, price: pr > 0 ? pr : 0, ...(fresh ? {} : { offer: of }), imgV: imgV || 0, hero: f.hr.checked, addedAt: prev?.addedAt || it.addedAt || Date.now(), by: S.user.uid, updatedAt: serverTimestamp() };
      b.set(doc(db, OM().col, set.id, 'items', bc), item);
      b.set(doc(db, 'offerProducts', bc), { barcode: bc, name, sec, unit: item.unit, cost: item.cost, ...(pr > 0 ? { price: pr } : {}), ...(fresh ? {} : { offer: of }), imgV: item.imgV, updatedAt: serverTimestamp() }, { merge: true });
      b.update(doc(db, OM().col, set.id), { updatedAt: serverTimestamp() });
      await b.commit();
      s.close();
      toast(`تم حفظ ${name}`, 'good');
      if (go === 'next') offerItemForm(null, v, { sec, unit: item.unit });
    } catch (x) { err.textContent = errMsg(x); btns.forEach(b => b.disabled = false); }
  };
  q('oiDel')?.addEventListener('click', async () => {
    if (!(await ask(`حذف ${it.name} من العرض؟`, 'حذف'))) return;
    try { await deleteDoc(doc(db, OM().col, set.id, 'items', it.id)); s.close(); toast('تم الحذف', 'good'); } catch (x) { toast(errMsg(x), 'bad'); }
  });
  if (!edit) setTimeout(() => { if (!f.contains(document.activeElement)) f.bc.focus(); }, 250);
}

/* ---------- drawing (style 1: classic AL-MAYA) ---------- */
const FR = { RED: '#a61314', GOLD: '#e8b923', BG: '#f8f4ef', INK: '#1d1a19', GRAY: '#6b5f5b', LINE: '#ece3dc', W: 794, H: 1123 };
let fontsReady = null;
function loadFlyerFonts() {
  if (fontsReady) return fontsReady;
  const AR = 'U+0600-06FF, U+0750-077F, U+FB50-FDFF, U+FE70-FEFF', LA = 'U+0000-00FF, U+2000-206F, U+2212';
  const faces = [500, 700, 800, 900].flatMap(w => [new FontFace('TJF', `url(tj-ar-${w}.woff2)`, { weight: String(w), unicodeRange: AR }), new FontFace('TJF', `url(tj-la-${w}.woff2)`, { weight: String(w), unicodeRange: LA })]);
  fontsReady = Promise.all(faces.map(f => f.load().then(x => document.fonts.add(x)).catch(() => null))).then(() => document.fonts.ready);
  return fontsReady;
}
const loadImg = src => new Promise(res => { if (!src) return res(null); const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
function rr(c, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function txt(c, s, x, y, size, weight, color, align = 'right', maxW) {
  c.font = `${weight} ${size}px TJF, Tajawal, sans-serif`; c.fillStyle = color; c.textAlign = align; c.textBaseline = 'middle'; c.direction = 'rtl';
  if (maxW) { let z = size; while (z > size * 0.7 && c.measureText(s).width > maxW) { z -= 1; c.font = `${weight} ${z}px TJF, Tajawal, sans-serif`; } if (c.measureText(s).width > maxW) { while (s.length > 2 && c.measureText(s + '…').width > maxW) s = s.slice(0, -1); s += '…'; } }
  c.fillText(s, x, y);
}
const tw = (c, s, size, weight) => { c.font = `${weight} ${size}px TJF, Tajawal, sans-serif`; return c.measureText(s).width; };
function drawContain(c, im, x, y, w, h, cover) {
  const r = cover ? Math.max(w / im.width, h / im.height) : Math.min(w / im.width, h / im.height);
  const dw = im.width * r, dh = im.height * r;
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.drawImage(im, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh); c.restore();
}
function decor(c, theme, bandH, side) {
  const G = FR.GOLD;
  const sides = side === 'left' ? [0] : [0, 1];
  if (theme === 'xmas') {
    const balls = [[30, 96, 17, '#fff', FR.RED], [66, 58, 14, G, null], [102, 128, 19, '#1f6b3a', G]];
    sides.forEach(sd => balls.forEach(([x, len, r, col, band]) => {
      const X = sd ? FR.W - x : x;
      c.strokeStyle = G; c.lineWidth = 1.5; c.beginPath(); c.moveTo(X, 0); c.lineTo(X, len); c.stroke();
      c.fillStyle = G; c.fillRect(X - 5, len - 2, 10, 7);
      c.fillStyle = col; c.beginPath(); c.arc(X, len + 5 + r, r, 0, Math.PI * 2); c.fill();
      if (band) { c.strokeStyle = band; c.lineWidth = 2.5; c.beginPath(); c.moveTo(X - r + 5, len + r + 2); c.quadraticCurveTo(X, len + r - 4, X + r - 5, len + r + 2); c.stroke(); }
      c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(X - r * 0.35, len + 5 + r * 0.6, r * 0.22, 0, Math.PI * 2); c.fill();
    }));
    c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = 2; c.lineCap = 'round';
    const flakes = side === 'left' ? [[170, 70, 10], [185, 140, 8]] : [[200, 105, 15], [600, 312, 12], [230, 310, 10], [560, 80, 10], [120, 258, 8], [680, 208, 8]];
    flakes.filter(f => f[1] < bandH - 10).forEach(([x, y, r]) => { c.beginPath(); c.moveTo(x, y - r); c.lineTo(x, y + r); c.moveTo(x - r, y); c.lineTo(x + r, y); c.stroke(); });
  } else if (theme === 'ramadan' || theme === 'eid') {
    sides.forEach(sd => [[34, 70, 1], [84, 40, 0.8], [130, 100, 1.1]].forEach(([x, len, k]) => {
      const X = sd ? FR.W - x : x;
      c.strokeStyle = G; c.lineWidth = 1.5; c.beginPath(); c.moveTo(X, 0); c.lineTo(X, len); c.stroke();
      c.save(); c.translate(X, len); c.scale(k, k);
      c.fillStyle = G; c.beginPath(); c.moveTo(-9, 0); c.lineTo(9, 0); c.lineTo(6, 6); c.lineTo(-6, 6); c.fill();
      c.fillStyle = '#7d0e0f'; c.beginPath(); c.moveTo(-8, 6); c.lineTo(8, 6); c.lineTo(12, 22); c.lineTo(8, 40); c.lineTo(-8, 40); c.lineTo(-12, 22); c.closePath(); c.fill();
      c.fillStyle = '#ffd98a'; c.beginPath(); c.moveTo(-5, 11); c.lineTo(5, 11); c.lineTo(7, 22); c.lineTo(5, 35); c.lineTo(-5, 35); c.lineTo(-7, 22); c.closePath(); c.fill();
      c.fillStyle = G; c.fillRect(-8, 40, 16, 5); c.restore();
    }));
    if (side !== 'left') {
      c.fillStyle = G; c.beginPath(); c.arc(200, 90, 26, 0, Math.PI * 2); c.fill();
      c.fillStyle = FR.RED; c.beginPath(); c.arc(212, 82, 23, 0, Math.PI * 2); c.fill();
      c.fillStyle = 'rgba(255,255,255,.35)'; [[600, 300], [240, 300], [560, 70], [680, 210]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 2.5, 0, Math.PI * 2); c.fill(); });
    }
  } else if (theme === 'newyear') {
    const stars = [[30, 92, 15, NY.G2], [64, 54, 11, '#fff'], [100, 128, 18, NY.G1], [136, 76, 9, NY.G2]];
    sides.forEach(sd => stars.forEach(([x, len, r, col]) => { if (len + r * 2 < bandH - 6 || !side) hangStar(c, sd ? FR.W - x : x, len, r, col); }));
    if (side === 'left') { burst(c, 250, 70, 46, NY.G1, 0.72, 22, 3); burst(c, 330, 120, 30, '#ffffff', 0.7, 18, 4); }
    confetti(c, side === 'left' ? 420 : FR.W, 10, bandH - 12, side === 'left' ? 16 : 30, 9);
  } else if (theme === 'national') {
    const cols = ['#ce1126', '#ffffff', '#1f1715'];
    for (let i = 0; i < (side === 'left' ? 4 : 14); i++) { const x = 12 + i * 56; c.fillStyle = cols[i % 3]; c.beginPath(); c.moveTo(x, 8); c.lineTo(x + 40, 8); c.lineTo(x + 20, 34); c.closePath(); c.fill(); }
  }
}
function logoTile(c, logo, x, y, w, h) {
  c.save(); c.shadowColor = 'rgba(0,0,0,.2)'; c.shadowBlur = 18; c.shadowOffsetY = 6; c.fillStyle = '#fff'; rr(c, x, y, w, h, 20); c.fill(); c.restore();
  if (logo) drawContain(c, logo, x + 6, y + 6, w - 12, h - 12);
}
// بيقصّ الأبيض اللي حوالين الصنف لحتى يبين أقرب وأكبر بالبطاقة (بدون ما يصغّر الصورة)
function trimWhite(im) {
  if (!im) return im;
  const W = im.width || im.naturalWidth, H = im.height || im.naturalHeight, k = Math.min(1, 220 / Math.max(W, H)), w = Math.max(1, Math.round(W * k)), h = Math.max(1, Math.round(H * k));
  const t = document.createElement('canvas'); t.width = w; t.height = h; const tc = t.getContext('2d', { willReadFrequently: true });
  tc.fillStyle = '#fff'; tc.fillRect(0, 0, w, h); tc.drawImage(im, 0, 0, w, h);
  const d = tc.getImageData(0, 0, w, h).data; let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (d[i] < 236 || d[i + 1] < 236 || d[i + 2] < 236) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
  if (x1 < 0) return im;
  const m = Math.round(Math.max(x1 - x0, y1 - y0) * 0.04);
  x0 = Math.max(0, x0 - m); y0 = Math.max(0, y0 - m); x1 = Math.min(w - 1, x1 + m); y1 = Math.min(h - 1, y1 + m);
  if ((x1 - x0 + 1) * (y1 - y0 + 1) > w * h * 0.9) return im;
  const sx = x0 / k, sy = y0 / k, sw = (x1 - x0 + 1) / k, sh = (y1 - y0 + 1) / k, o = document.createElement('canvas');
  o.width = Math.round(sw); o.height = Math.round(sh); const oc = o.getContext('2d'); oc.fillStyle = '#fff'; oc.fillRect(0, 0, o.width, o.height); oc.imageSmoothingQuality = 'high'; oc.drawImage(im, sx, sy, sw, sh, 0, 0, o.width, o.height);
  return o;
}
async function itemImages(items) {
  const out = {};
  await Promise.all(items.map(async it => { if (it.imgV) out[it.barcode] = trimWhite(await loadImg(await offerImg(it.barcode, it.imgV))); }));
  return out;
}
function noPhoto(c, mark, x, y, w, h) {
  if (!mark) return;
  const z = Math.min(w, h) * 0.42;
  c.save(); c.globalAlpha = 0.16; drawContain(c, mark, x + (w - z) / 2, y + (h - z) / 2, z, z); c.restore();
}
function discBadge(c, it, cx, cy, r) {
  const p = discPct(it.price, it.offer); if (p <= 0) return;
  c.fillStyle = FR.RED; c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fill();
  txt(c, p + '%', cx, cy - r * 0.2, r * 0.64, 900, '#fff', 'center'); txt(c, 'خصم', cx, cy + r * 0.44, r * 0.4, 700, '#fff', 'center');
}
function priceRow(c, it, xl, xr, py, s) {
  txt(c, 'السعر العادي', xr, py - 10 * s, 11 * s, 500, FR.GRAY, 'right');
  const old = num(it.price), os = 15 * s; txt(c, old, xr, py + 8 * s, os, 700, FR.GRAY, 'right');
  const ow = tw(c, old, os, 700); c.strokeStyle = FR.GRAY; c.lineWidth = 1.2 * s; c.beginPath(); c.moveTo(xr - ow, py + 8 * s); c.lineTo(xr, py + 8 * s); c.stroke();
  const ps = 24 * s, cs = 11 * s, nw = tw(c, num(it.offer), ps, 900), cw = tw(c, 'د.ع', cs, 700);
  const tagW = nw + cw + 28 * s, tagH = 36 * s, ty = py - tagH / 2 + 1;
  c.fillStyle = FR.RED; rr(c, xl, ty, tagW, tagH, 9 * s); c.fill();
  txt(c, num(it.offer), xl + tagW - 11 * s, ty + tagH / 2 + 1, ps, 900, '#fff', 'right');
  txt(c, 'د.ع', xl + 10 * s, ty + tagH / 2 + 3 * s, cs, 700, '#fff', 'left');
}
function cardBase(c, x, y, w, h, flat) {
  // «وصلنا جديد»: بطاقة نظيفة بلا خيال، بإطار ذهبي خفيف
  if (flat) { c.save(); c.fillStyle = '#fff'; c.strokeStyle = 'rgba(214,168,52,.45)'; c.lineWidth = 1.5; rr(c, x, y, w, h, 16); c.fill(); c.stroke(); c.restore(); return; }
  c.save(); c.shadowColor = 'rgba(60,20,10,.08)'; c.shadowBlur = 16; c.shadowOffsetY = 5; c.fillStyle = '#fff'; rr(c, x, y, w, h, 16); c.fill(); c.restore();
}
// بطاقة عمودية: الصورة فوق والسعر تحت (s = حجم الخط)
function priceCard(c, it, im, x, y, w, h, s, mark) {
  const bh = (it._new && !it.name ? 58 : 85) * s, ih = h - bh, pad = 12 * s;
  cardBase(c, x, y, w, h, it._new);
  c.save(); rr(c, x, y, w, h, 16); c.clip();
  c.fillStyle = (OSEC_MAP[it.sec] || {}).tint || '#f7f2ee'; c.fillRect(x, y, w, ih);
  if (im) { c.fillStyle = '#fff'; c.fillRect(x, y, w, ih); drawContain(c, im, x + 4, y + 4, w - 8, ih - 8, false); }
  else noPhoto(c, mark, x, y, w, ih);
  c.restore();
  c.strokeStyle = FR.LINE; c.lineWidth = 1; rr(c, x + 0.5, y + 0.5, w - 1, h - 1, 16); c.stroke();
  if (it._new) newBadge(c, x + 12 + 27 * s, y + 12 + 27 * s, 27 * s, -0.18); else discBadge(c, it, x + 10 + 25 * s, y + 10 + 25 * s, 25 * s);
  const ny = y + ih + 24 * s, uw = tw(c, it.unit, 13 * s, 500);
  if (!it._new || it.price > 0) txt(c, it.unit, x + pad, ny + 2, 13 * s, 500, FR.GRAY, 'left');
  txt(c, it.name, x + w - pad, ny, 19 * s, 800, FR.INK, 'right', w - pad * 2 - uw - 8);
  (it._new ? newPriceRow : priceRow)(c, it, x + pad, x + w - pad, y + h - 29 * s, s);
}
// بطاقة أفقية: الصورة على اليمين والتفاصيل على اليسار (للصفحات قليلة الأصناف)
function priceCardH(c, it, im, x, y, w, h, s, mark) {
  const pad = 18 * s, iw = Math.min(h, w * 0.46);
  cardBase(c, x, y, w, h, it._new);
  c.save(); rr(c, x, y, w, h, 16); c.clip();
  c.fillStyle = (OSEC_MAP[it.sec] || {}).tint || '#f7f2ee'; c.fillRect(x + w - iw, y, iw, h);
  if (im) { c.fillStyle = '#fff'; c.fillRect(x + w - iw, y, iw, h); drawContain(c, im, x + w - iw + 5, y + 5, iw - 10, h - 10, false); } else noPhoto(c, mark, x + w - iw, y, iw, h);
  c.restore();
  c.strokeStyle = FR.LINE; c.lineWidth = 1; rr(c, x + 0.5, y + 0.5, w - 1, h - 1, 16); c.stroke();
  if (it._new) newBadge(c, x + w - iw + 12 + 27 * s, y + 12 + 27 * s, 27 * s, -0.18); else discBadge(c, it, x + w - iw + 10 + 25 * s, y + 10 + 25 * s, 25 * s);
  const xr = x + w - iw - pad, xl = x + pad, tw0 = xr - xl;
  txt(c, it.name, xr, y + pad + 16 * s, 24 * s, 800, FR.INK, 'right', tw0);
  if (!it._new || it.price > 0) txt(c, it.unit, xr, y + pad + 44 * s, 14 * s, 500, FR.GRAY, 'right');
  const save = it.price - it.offer;
  if (it._new) txt(c, 'جديد بالمايا', xr, y + h / 2 + 10 * s, 17 * s, 800, FR.RED, 'right');
  else if (save > 0) txt(c, `وفّر ${num(save)} د.ع`, xr, y + h / 2 + 10 * s, 17 * s, 800, FR.RED, 'right');
  (it._new ? newPriceRow : priceRow)(c, it, xl, xr, y + h - pad - 22 * s, s * 1.15);
}
// توزيع الأصناف على الصفحة حسب عددها حتى لا تبقى الصفحة فارغة
function pageLayout(n) {
  const X = 48, W = FR.W - 96, Y = 192, H = 853, g = 14, out = [];
  const grid = (cols, rows, s) => {
    const w = (W - g * (cols - 1)) / cols, h = (H - g * (rows - 1)) / rows, lastRow = Math.floor((n - 1) / cols), inLast = n - lastRow * cols;
    for (let i = 0; i < n; i++) { const r = Math.floor(i / cols), shift = r === lastRow ? (cols - inLast) * (w + g) / 2 : 0; out.push({ x: X + W - w - (i % cols) * (w + g) - shift, y: Y + r * (h + g), w, h, s, hz: false }); }
  };
  if (n === 1) out.push({ x: X, y: Y, w: W, h: H, s: 1.9, hz: false });
  else if (n <= 3) { const h = (H - g * (n - 1)) / n; for (let i = 0; i < n; i++) out.push({ x: X, y: Y + i * (h + g), w: W, h, s: n === 2 ? 1.45 : 1.2, hz: true }); }
  else if (n === 4) grid(2, 2, 1.35);
  else if (n <= 6) grid(3, 2, 1.08);
  else grid(3, 3, 1);
  return out;
}
// شارة Powered by ALBARO (بالأزرق مع شعار B) — ترجع عرضها
function poweredPill(c, logo, x, cy, s = 1) {
  const f1 = 10.5 * s, f2 = 12 * s, ls = 17 * s, h = 26 * s, gap = 4 * s;
  const w1 = tw(c, 'Powered by', f1, 500), w2 = tw(c, 'ALBARO', f2, 900), w = 5 * s + ls + 6 * s + w1 + gap + w2 + 11 * s;
  c.fillStyle = '#fff'; rr(c, x, cy - h / 2, w, h, h / 2); c.fill();
  if (logo) drawContain(c, logo, x + 5 * s, cy - ls / 2, ls, ls);
  let tx = x + 5 * s + ls + 6 * s;
  txt(c, 'Powered by', tx, cy + 1, f1, 500, '#4b5f86', 'left'); tx += w1 + gap;
  txt(c, 'ALBARO', tx, cy + 1, f2, 900, '#1d4ed8', 'left');
  return w;
}
function footerBar(c, set, h, page, albaro) {
  c.fillStyle = FR.RED; c.fillRect(0, FR.H - h, FR.W, h);
  const y = FR.H - h / 2;
  txt(c, 'AL-MAYA Hyper Market', FR.W - 48, y, 17, 800, '#fff', 'right');
  const bw = tw(c, 'AL-MAYA Hyper Market', 17, 800);
  let lx = 48 + poweredPill(c, albaro, 48, y, 1) + 12;
  if (page) { c.fillStyle = '#fff'; c.beginPath(); c.arc(lx + 17, y, 17, 0, Math.PI * 2); c.fill(); txt(c, String(page), lx + 17, y + 1, 17, 900, FR.RED, 'center'); lx += 34 + 12; }
  const tr = FR.W - 48 - bw - 20;
  const ft = isNewSet(set) ? (page ? 'تعالوا شوفوا الجديد بالمايا هايبر ماركت' : 'وصلنا جديد · تعالوا شوفوه بالمايا هايبر ماركت') : page ? 'الأسعار سارية حتى نفاد الكمية' : `العروض لغاية ${iqDate(set.to)} · الأسعار سارية حتى نفاد الكمية`;
  txt(c, ft, tr, y + 1, 14, 500, '#fbe3d6', 'right', tr - lx);
}
function newPage(k) {
  const cv = document.createElement('canvas'); cv.width = FR.W * k; cv.height = FR.H * k;
  const c = cv.getContext('2d'); c.scale(k, k); c.fillStyle = FR.BG; c.fillRect(0, 0, FR.W, FR.H);
  return [cv, c];
}
function flyerPlan(items, fresh) {
  const pages = [];
  if (fresh) {
    // كل قسم بصفحاته لحاله (حلويات لحال، صلصات لحال…)، وجوّا القسم المتشابه ورا بعضه
    const list = sortedItems(items), cap = list.length > 12 ? 9 : 6;
    OSEC.forEach(([key]) => {
      const sl = list.filter(it => (OSEC_MAP[it.sec] ? it.sec : 'food') === key); if (!sl.length) return;
      const parts = Math.max(1, Math.ceil(sl.length / cap)), base = Math.floor(sl.length / parts), extra = sl.length % parts;
      for (let k = 0, i = 0; k < parts; k++) { const n = base + (k < extra ? 1 : 0); pages.push({ sec: key, items: sl.slice(i, i + n), part: k + 1, parts }); i += n; }
    });
  } else OSEC.forEach(([key]) => {
    const list = items.filter(it => it.sec === key); if (!list.length) return;
    const parts = Math.ceil(list.length / 9), per = Math.ceil(list.length / parts);
    for (let i = 0, k = 1; i < list.length; i += per, k++) pages.push({ sec: key, items: list.slice(i, i + per), part: k, parts });
  });
  let heroes = items.filter(it => it.hero).slice(0, 4);
  if (heroes.length < 4) {
    const rest = items.filter(it => !heroes.includes(it)).sort((a, b) => (discPct(b.price, b.offer) || 0) - (discPct(a.price, a.offer) || 0));
    const bySec = new Set(heroes.map(h => h.sec));
    rest.filter(it => !bySec.has(it.sec) && (bySec.add(it.sec), true)).concat(rest).forEach(it => { if (heroes.length < 4 && !heroes.includes(it)) heroes.push(it); });
  }
  return { pages, heroes };
}
async function renderFlyer(set, items, k = 2) {
  await loadFlyerFonts();
  const theme = offerTheme(set), logo = set.showLogo !== false ? await loadImg('logo.png') : null, mark = await loadImg('mark.png'), albaro = await loadImg('albaro.png');
  const fresh = isNewSet(set);
  if (fresh) items = items.map(it => ({ ...it, _new: true, price: 0, offer: 0 }));
  const imgs = await itemImages(items);
  const { pages, heroes } = flyerPlan(items, fresh);
  const out = [];
  // cover: صفحة افتتاحية بدون أصناف — مشهد المناسبة (بابا نويل والعربة والغزلان، الشجرة والهدايا)
  {
    const [cv, c] = newPage(k);
    const ny = theme === 'newyear';
    if (ny) { nightBg(c, FR.W, FR.H); nightStars(c, FR.W, FR.H * 0.75, 9, 0, 110); }
    else { const bg = c.createLinearGradient(0, 0, 0, FR.H); bg.addColorStop(0, '#b0161a'); bg.addColorStop(1, '#7d0e0f'); c.fillStyle = bg; c.fillRect(0, 0, FR.W, FR.H); }
    if (theme === 'xmas' || theme === 'none') snowfall(c, FR.W, FR.H - 64, 0, 23, 1, [120, 170, 674, 360]);
    decor(c, theme, 404);
    let y = 40;
    if (logo) { logoTile(c, logo, FR.W / 2 - 40, y, 80, 86); y += 86; } else y += 20;
    const lb = setLabel(set), lw = tw(c, lb, 17, 800) + 34;
    c.fillStyle = FR.GOLD; rr(c, FR.W / 2 - lw / 2, y + 14, lw, 30, 6); c.fill(); txt(c, lb, FR.W / 2, y + 30, 17, 800, ny ? NY.N1 : FR.RED, 'center');
    txt(c, setTitle(set), FR.W / 2, y + 100, 88, 900, '#fff', 'center');
    let yy = y + 162;
    if (fresh) { txt(c, 'إلى المايا هايبر ماركت', FR.W / 2, yy - 4, 34, 800, NY.G1, 'center'); yy += 44; }
    txt(c, setSub(set), FR.W / 2, yy, 22, 500, '#fbe3d6', 'center', 640);
    const dt = fresh ? (set.from ? `متوفر من ${iqDate(set.from)}` : '') : `من ${iqDate(set.from)} لغاية ${iqDate(set.to)}`, dw = tw(c, dt, 19, 800) + 48;
    if (dt) { c.fillStyle = '#fff'; rr(c, FR.W / 2 - dw / 2, yy + 24, dw, 42, 21); c.fill(); txt(c, dt, FR.W / 2, yy + 46, 19, 800, FR.RED, 'center'); } else yy -= 40;
    if (ny) nyCoverScene(c, set, FR.W, yy + 96, FR.H - 64);
    else coverScene(c, theme, FR.W, yy + 88, 840, FR.H - 64, null, await scenePhotos());
    footerBar(c, set, 64, 0, albaro);
    out.push(cv);
  }
  // section pages
  pages.forEach((pg, pi) => {
    const [cv, c] = newPage(k), S0 = fresh && pg.sec ? { name: OSEC_MAP[pg.sec].name, sub: 'وصلنا جديد · ' + (NEW_SUB[pg.sec] || 'إلى المايا هايبر ماركت') } : pg.sec ? OSEC_MAP[pg.sec] : { name: 'وصلنا جديد', sub: 'إلى المايا هايبر ماركت' };
    if (theme === 'newyear') { nightBg(c, FR.W, 176); nightStars(c, FR.W, 176, 13 + pi, 0, 40); } else { c.fillStyle = FR.RED; c.fillRect(0, 0, FR.W, 176); }
    c.fillStyle = FR.GOLD; c.fillRect(0, 176, FR.W, 4);
    decor(c, theme, 176, 'left');
    let tx = FR.W - 48;
    if (logo) { logoTile(c, logo, FR.W - 48 - 78, 40, 78, 84); tx -= 96; }
    const showBox = !fresh || !!set.from, dl = fresh ? 'متوفر من' : 'العروض لغاية', dv = showBox ? iqDate(fresh ? set.from : set.to) : '', bw = showBox ? Math.max(tw(c, dv, 18, 900), tw(c, dl, 12, 700)) + 32 : 0, bx = showBox ? 200 : 170, tmax = Math.min(showBox ? 380 : 440, tx - bx - bw - 24);
    const tm2 = fresh && pg.sec ? Math.min(tmax, tx - 372) : tmax; // ما يوصل للزينة اللي عالشمال
    const subT = S0.sub + (pg.parts > 1 ? ` · ${pg.part}/${pg.parts}` : '');
    let f1 = fresh && pg.sec ? 48 : 58, f2 = fresh && pg.sec ? 17 : 19;
    if (fresh && pg.sec) { while (f1 > 30 && tw(c, S0.name, f1, 900) > tm2) f1 -= 2; while (f2 > 12 && tw(c, subT, f2, 500) > tm2) f2 -= 1; }
    txt(c, S0.name, tx, 80, f1, 900, '#fff', 'right', tm2);
    txt(c, subT, tx, 132, f2, 500, '#fbe3d6', 'right', tm2);
    if (showBox) { c.fillStyle = '#fff'; rr(c, bx, 62, bw, 54, 14); c.fill();
      txt(c, dl, bx + bw / 2, 78, 12, 700, FR.RED, 'center'); txt(c, dv, bx + bw / 2, 100, 18, 900, FR.RED, 'center'); }
    pageLayout(pg.items.length).forEach((L, i) => (L.hz ? priceCardH : priceCard)(c, pg.items[i], imgs[pg.items[i].barcode], L.x, L.y, L.w, L.h, L.s, mark));
    footerBar(c, set, 58, pi + 2, albaro);
    out.push(cv);
  });
  return out;
}

/* ---------- PDF (pages as JPEG images) ---------- */
async function canvasJpeg(cv, q = 0.9) {
  const blob = await new Promise(r => cv.toBlob(r, 'image/jpeg', q));
  return { bytes: new Uint8Array(await blob.arrayBuffer()), w: cv.width, h: cv.height };
}
function pdfFromJpegs(pages) {
  const enc = new TextEncoder(), parts = [], offs = [];
  let len = 0;
  const push = x => { const b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); len += b.length; };
  const W = 595.28, H = 841.89, n = pages.length;
  push('%PDF-1.4\n%\u00e2\u00e3\u00cf\u00d3\n');
  const obj = (id, fn) => { offs[id] = len; push(`${id} 0 obj\n`); fn(); push('\nendobj\n'); };
  obj(1, () => push('<< /Type /Catalog /Pages 2 0 R >>'));
  obj(2, () => push(`<< /Type /Pages /Count ${n} /Kids [${pages.map((_, i) => `${3 + 3 * i} 0 R`).join(' ')}] >>`));
  pages.forEach((p, i) => {
    const pid = 3 + 3 * i, cid = pid + 1, iid = pid + 2, cs = `q ${W} 0 0 ${H} 0 0 cm /Im${i} Do Q`;
    obj(pid, () => push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Im${i} ${iid} 0 R >> >> /Contents ${cid} 0 R >>`));
    obj(cid, () => push(`<< /Length ${cs.length} >>\nstream\n${cs}\nendstream`));
    obj(iid, () => { push(`<< /Type /XObject /Subtype /Image /Width ${p.w} /Height ${p.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.bytes.length} >>\nstream\n`); push(p.bytes); push('\nendstream'); });
  });
  const xref = len, total = 3 + 3 * n;
  push(`xref\n0 ${total}\n0000000000 65535 f \n`);
  for (let i = 1; i < total; i++) push(String(offs[i]).padStart(10, '0') + ' 00000 n \n');
  push(`trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
  return new Blob(parts, { type: 'application/pdf' });
}
function saveBlob(blob, name) {
  const url = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
async function shareBlobs(files, title) {
  if (navigator.canShare && navigator.canShare({ files })) { try { await navigator.share({ files, title }); return true; } catch (e) { return e.name === 'AbortError'; } }
  return false;
}
const fileStamp = set => `${set.from || dayKey()}`;
const filePre = set => isNewSet(set) ? 'AL-MAYA-new' : 'AL-MAYA-offers';
const shareTitle = set => isNewSet(set) ? 'وصلنا جديد إلى المايا' : 'عروض المايا';

async function flyerPreview(set, items) {
  const s = sheet(`${sheetHead(isNewSet(set) ? 'فلاير وصلنا جديد' : 'الفلاير')}<p class="mute" style="margin:-6px 0 10px">${items.length} صنف · يتم التجهيز...</p><div class="flyprev" id="fpv"><div class="spin"></div></div>
    <div class="actions" id="fpa" style="display:none"><button class="btn" id="fpPdf">${ic('download')} تنزيل PDF</button><button class="btn line" id="fpImg">${ic('share')} الصور (واتساب)</button></div>`);
  let pages;
  try { pages = await renderFlyer(set, items, 2); }
  catch (e) { s.el.querySelector('#fpv').innerHTML = `<div class="empty">${esc(errMsg(e))}</div>`; return; }
  s.el.querySelector('.mute').textContent = `${pages.length} صفحة · ${isNewSet(set) ? 'الغلاف ثم الأصناف الجديدة' : 'الغلاف ثم الأقسام بالترتيب'}`;
  const box = s.el.querySelector('#fpv'); box.innerHTML = '';
  pages.forEach((cv, i) => { const im = document.createElement('img'); im.alt = `صفحة ${i + 1}`; im.src = cv.toDataURL('image/jpeg', 0.7); box.appendChild(im); });
  s.el.querySelector('#fpa').style.display = '';
  s.el.querySelector('#fpPdf').onclick = async e => {
    const b = e.currentTarget; b.disabled = true;
    try { const pdf = pdfFromJpegs(await Promise.all(pages.map(cv => canvasJpeg(cv, 0.92)))); saveBlob(pdf, `${filePre(set)}-${fileStamp(set)}.pdf`); }
    finally { b.disabled = false; }
  };
  s.el.querySelector('#fpImg').onclick = async e => {
    const b = e.currentTarget; b.disabled = true;
    try {
      const files = await Promise.all(pages.map(async (cv, i) => new File([await new Promise(r => cv.toBlob(r, 'image/jpeg', 0.9))], `${filePre(set)}-${i + 1}.jpg`, { type: 'image/jpeg' })));
      if (!(await shareBlobs(files, shareTitle(set)))) files.forEach((fl, i) => setTimeout(() => saveBlob(fl, fl.name), i * 400));
    } finally { b.disabled = false; }
  };
}

/* ---------- price lists ---------- */
async function priceListPdf(set, items, kind) {
  await loadFlyerFonts();
  const logo = await loadImg('logo.png');
  const change = kind === 'change';
  const cols = change
    ? [['#', 30], ['الباركود', 118], ['الصنف', 190], ['القسم', 82], ['الوحدة', 50], ['سعر الشراء', 72], ['السعر الحالي', 76], ['سعر العرض', 80]]
    : [['#', 30], ['الباركود', 128], ['الصنف', 230], ['القسم', 92], ['الوحدة', 56], ['سعر العرض', 80], ['يرجع إلى', 82]];
  const rowsPer = 32, pages = [], list = sortedItems(items);
  for (let i = 0; i < list.length; i += rowsPer) pages.push(list.slice(i, i + rowsPer));
  const title = change ? 'كشف تغيير الأسعار' : 'كشف إرجاع الأسعار', when = change ? `يُطبّق من ${iqDate(set.from)}` : `يُطبّق بعد انتهاء العرض (بعد ${iqDate(set.to)})`;
  const out = pages.map((rows, pi) => {
    const [cv, c] = newPage(2);
    c.fillStyle = '#fff'; c.fillRect(0, 0, FR.W, FR.H);
    if (logo) drawContain(c, logo, FR.W - 48 - 56, 36, 56, 60);
    txt(c, title, FR.W - 48 - 70, 56, 26, 900, FR.INK, 'right');
    txt(c, `${setLabel(set)}${set.name ? ' · ' + set.name : ''} · ${when}`, FR.W - 48 - 70, 86, 14, 500, FR.GRAY, 'right', 520);
    txt(c, `صفحة ${pi + 1} من ${pages.length}`, 48, 56, 13, 700, FR.GRAY, 'left');
    txt(c, `طُبع: ${fmtDate(new Date())}`, 48, 80, 12, 500, FR.GRAY, 'left');
    let y = 118, x = FR.W - 48;
    c.fillStyle = FR.RED; c.fillRect(48, y, FR.W - 96, 30);
    cols.forEach(([h, w]) => { txt(c, h, x - w / 2, y + 16, 12, 800, '#fff', 'center'); x -= w; });
    y += 30;
    rows.forEach((it, ri) => {
      const n = pi * rowsPer + ri + 1, loss = it.cost && it.offer <= it.cost;
      if (ri % 2) { c.fillStyle = '#f7f2ee'; c.fillRect(48, y, FR.W - 96, 28); }
      const vals = change ? [n, it.barcode, it.name, (OSEC_MAP[it.sec] || {}).name, it.unit, it.cost ? num(it.cost) : '—', num(it.price), num(it.offer)]
        : [n, it.barcode, it.name, (OSEC_MAP[it.sec] || {}).name, it.unit, num(it.offer), num(it.price)];
      x = FR.W - 48;
      vals.forEach((val, ci) => {
        const w = cols[ci][1], strong = change ? ci === 7 : ci === 6;
        txt(c, String(val ?? ''), x - w / 2, y + 15, ci === 2 ? 13 : 12.5, strong ? 900 : ci === 2 ? 700 : 500, strong ? FR.RED : loss && change && ci === 5 ? FR.RED : FR.INK, 'center', w - 8);
        x -= w;
      });
      c.fillStyle = '#e8dfd8'; c.fillRect(48, y + 28, FR.W - 96, 1);
      y += 28;
    });
    if (pi === pages.length - 1) {
      y += 24;
      txt(c, `عدد الأصناف: ${list.length}`, FR.W - 48, y, 14, 800, FR.INK, 'right');
      txt(c, 'التوقيع: ....................................', 48, y, 14, 500, FR.GRAY, 'left');
    }
    return cv;
  });
  saveBlob(pdfFromJpegs(await Promise.all(out.map(cv => canvasJpeg(cv, 0.9)))), `AL-MAYA-${change ? 'price-change' : 'price-restore'}-${fileStamp(set)}.pdf`);
  toast(change ? 'تم تنزيل كشف تغيير الأسعار' : 'تم تنزيل كشف إرجاع الأسعار', 'good');
}
function priceCsv(set, items) {
  if (isNewSet(set)) {
    const r = [['الباركود', 'الصنف', 'القسم', 'صورة'].map(csvq).join(',')]
      .concat(sortedItems(items).map(it => [it.barcode, it.name, (OSEC_MAP[it.sec] || {}).name, it.imgV ? 'نعم' : 'لا'].map(csvq).join(',')));
    return downloadText(r.join('\r\n'), `AL-MAYA-new-items-${fileStamp(set)}.csv`);
  }
  const rows = [['الباركود', 'الصنف', 'القسم', 'الوحدة', 'سعر الشراء', 'سعر المبيع', 'سعر العرض', 'نسبة الخصم'].map(csvq).join(',')]
    .concat(sortedItems(items).map(it => [it.barcode, it.name, (OSEC_MAP[it.sec] || {}).name, it.unit, it.cost || '', it.price, it.offer, discPct(it.price, it.offer) + '%'].map(csvq).join(',')));
  downloadText(rows.join('\r\n'), `AL-MAYA-offer-prices-${fileStamp(set)}.csv`);
}

/* ---------- publish to the customers' offers pages ---------- */
async function publishFlyer(set, items) {
  const fresh = isNewSet(set);
  if (!(await ask(fresh ? 'نشر «وصلنا جديد» للزبائن؟' : 'نشر الفلاير بصفحة العروض؟', 'نشر', fresh ? 'بيطلع للزبون قسم «وصلنا جديد» لحاله (العروض الحالية ما بتتغيّر)' + (set.to ? '، وبيختفي تلقائياً بعد ' + iqDate(set.to) + '.' : '، وبيضل ظاهر لحد ما تخفيه أو تنشر دفعة جديدة.') : 'ستُستبدل صفحات العروض الحالية بصفحات هذا العرض، وتختفي تلقائياً بعد ' + iqDate(set.to) + '.'))) return;
  const t = sheet(`${sheetHead('جاري النشر')}<p id="pubT">تجهيز الصفحات...</p><div class="spin"></div>`);
  try {
    const pages = await renderFlyer(set, items, 2);
    const added = [];
    for (let i = 0; i < pages.length; i++) {
      t.el.querySelector('#pubT').textContent = `رفع صفحة ${i + 1} من ${pages.length}...`;
      let cv = pages[i], q = 0.9, img = cv.toDataURL('image/jpeg', q);
      for (let t = 0; img.length > 960000 && t < 12; t++) {
        if (q > 0.62) q -= 0.07; else { const sm = document.createElement('canvas'); sm.width = Math.round(cv.width * 0.88); sm.height = Math.round(cv.height * 0.88); const sc = sm.getContext('2d'); sc.imageSmoothingQuality = 'high'; sc.drawImage(cv, 0, 0, sm.width, sm.height); cv = sm; q = 0.8; }
        img = cv.toDataURL('image/jpeg', q);
      }
      const id = newId('f'), v = Date.now();
      await setDoc(doc(db, 'media', id), { img, v, kind: 'flyer', by: S.user.uid, at: serverTimestamp() });
      added.push({ id, v });
    }
    const old = ((S.catalog || {})[fresh ? 'newFlyers' : 'flyers'] || []).map(f => f.id);
    if (fresh) await saveCatalog(c => ({ ...c, newFlyers: added, newUntil: set.to || '', newFrom: set.from || '', newSetId: set.id }));
    else await saveCatalog(c => ({ ...c, flyers: added, flyersUntil: set.to }));
    old.forEach(id => deleteDoc(doc(db, 'media', id)).catch(() => {}));
    await updateDoc(doc(db, fresh ? 'newSets' : 'offerSets', set.id), { publishedAt: serverTimestamp() }).catch(() => {});
    t.close(); toast(fresh ? 'تم نشر «وصلنا جديد» للزبائن' : 'تم نشر العروض للزبائن والموظفين', 'good');
    if (fresh) pushBroadcast('وصلنا جديد إلى المايا', `${items.length} صنف جديد وصل. شوفهم بالتطبيق`, 'fresh.html#new');
    else pushBroadcast(`عروض المايا: ${setLabel(set)}`, 'شوف العروض الجديدة بالتطبيق', 'fresh.html#offers');
    videoSheet(set, items, true);
  } catch (x) { t.close(); toast(errMsg(x), 'bad'); }
}

/* ---------------- cover art (رسومات الغلاف حسب المناسبة) ---------------- */
// عربة بابا نويل مع الغزلان (ظل بلون واحد) — المقدّمة لليسار
function drawSleigh(c, x, y, s, col, deer = 3) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = col; c.strokeStyle = col; c.lineCap = 'round'; c.lineJoin = 'round';
  // العربة
  c.lineWidth = 4; c.beginPath(); c.moveTo(122, 44); c.lineTo(2, 44); c.quadraticCurveTo(-16, 44, -14, 28); c.stroke();
  c.lineWidth = 3; c.beginPath(); c.moveTo(22, 44); c.lineTo(22, 33); c.moveTo(96, 44); c.lineTo(96, 33); c.stroke();
  c.beginPath(); c.moveTo(6, 33); c.lineTo(116, 33); c.quadraticCurveTo(126, 18, 122, -2); c.quadraticCurveTo(104, 10, 84, 8); c.lineTo(34, 8); c.quadraticCurveTo(12, 8, 6, 33); c.fill();
  // كيس الهدايا وبابا نويل
  c.beginPath(); c.arc(110, -6, 15, 0, Math.PI * 2); c.fill(); c.fillRect(106, -24, 8, 8);
  c.beginPath(); c.ellipse(84, -2, 15, 17, 0, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.arc(84, -26, 9, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.moveTo(75, -31); c.lineTo(93, -31); c.lineTo(104, -47); c.closePath(); c.fill();
  c.beginPath(); c.arc(105, -48, 4, 0, Math.PI * 2); c.fill();
  c.lineWidth = 4; c.beginPath(); c.moveTo(74, -6); c.lineTo(52, -10); c.stroke();
  // اللجام
  c.lineWidth = 1.6; c.beginPath(); c.moveTo(52, -10); c.quadraticCurveTo(10, 4, -46, 8); c.stroke();
  // الغزلان
  for (let i = 0; i < deer; i++) {
    const cx = -62 - i * 74, cy = 10 - i * 6, ph = i % 2 ? 1 : 0;
    c.beginPath(); c.ellipse(cx, cy, 23, 9, -0.05, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.moveTo(cx - 14, cy - 4); c.lineTo(cx - 24, cy - 18); c.lineTo(cx - 17, cy - 21); c.lineTo(cx - 8, cy - 7); c.closePath(); c.fill();
    c.beginPath(); c.ellipse(cx - 28, cy - 21, 9, 5, -0.35, 0, Math.PI * 2); c.fill();
    c.lineWidth = 2.2;
    c.beginPath(); c.moveTo(cx - 22, cy - 25); c.lineTo(cx - 18, cy - 38); c.moveTo(cx - 19, cy - 33); c.lineTo(cx - 26, cy - 36); c.moveTo(cx - 18, cy - 38); c.lineTo(cx - 12, cy - 41); c.stroke();
    c.lineWidth = 3.2;
    c.beginPath();
    c.moveTo(cx - 14, cy + 5); c.lineTo(cx - 28 - ph * 4, cy + 14); c.lineTo(cx - 36, cy + 10);
    c.moveTo(cx - 8, cy + 6); c.lineTo(cx - 20, cy + 17); c.lineTo(cx - 24, cy + 24);
    c.moveTo(cx + 14, cy + 4); c.lineTo(cx + 28, cy + 14 + ph * 3); c.lineTo(cx + 38, cy + 12);
    c.moveTo(cx + 18, cy + 4); c.lineTo(cx + 30, cy + 8); c.lineTo(cx + 40, cy + 4);
    c.stroke();
    c.beginPath(); c.moveTo(cx + 21, cy - 4); c.lineTo(cx + 29, cy - 9); c.lineTo(cx + 24, cy + 1); c.fill();
    if (i) { c.lineWidth = 1.4; c.beginPath(); c.moveTo(cx + 22, cy); c.lineTo(cx + 52, cy + 4); c.stroke(); }
  }
  c.restore();
}
function drawTree(c, x, base, h) {
  const w = h * 0.62;
  c.fillStyle = '#6b3b1f'; c.fillRect(x - h * 0.05, base - h * 0.1, h * 0.1, h * 0.1);
  [[0.0, 1.0, '#17573a'], [0.28, 0.78, '#1f6b3a'], [0.52, 0.56, '#24804a']].forEach(([o, k, col], i) => {
    const top = base - h * 0.1 - h * (0.42 + o), bw = w * k;
    c.fillStyle = col; c.beginPath(); c.moveTo(x, top); c.lineTo(x + bw / 2, base - h * 0.1 - h * o * 0.98); c.quadraticCurveTo(x, base - h * 0.06 - h * o * 0.98, x - bw / 2, base - h * 0.1 - h * o * 0.98); c.closePath(); c.fill();
  });
  const tip = base - h * 0.1 - h * 0.94;
  c.strokeStyle = '#f3d36b'; c.lineWidth = Math.max(1.5, h * 0.012);
  [[0.25, 0.2], [0.5, 0.42], [0.72, 0.62]].forEach(([a, b]) => { c.beginPath(); c.moveTo(x - w * a * 0.7, base - h * (0.1 + a * 0.5)); c.quadraticCurveTo(x, base - h * (0.1 + a * 0.38), x + w * a * 0.62, base - h * (0.1 + b * 0.72)); c.stroke(); });
  const balls = [[-0.22, 0.2, '#e3242b'], [0.18, 0.26, '#f3d36b'], [-0.05, 0.42, '#fff'], [0.2, 0.5, '#e3242b'], [-0.16, 0.58, '#f3d36b'], [0.06, 0.7, '#e3242b'], [-0.27, 0.12, '#fff'], [0.28, 0.1, '#e3242b']];
  balls.forEach(([dx, dy, col]) => { c.fillStyle = col; c.beginPath(); c.arc(x + dx * w, base - h * (0.12 + dy * 0.85), h * 0.028, 0, Math.PI * 2); c.fill(); });
  starShape(c, x, tip, h * 0.07, '#f3d36b');
}
function starShape(c, x, y, r, col) {
  c.fillStyle = col; c.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr2 = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); }
  c.closePath(); c.fill();
}
function drawGift(c, x, y, w, h, col, rib) {
  c.fillStyle = col; rr(c, x, y, w, h, 4); c.fill();
  c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(x, y, w, h * 0.16);
  c.fillStyle = rib; c.fillRect(x + w / 2 - w * 0.07, y, w * 0.14, h); c.fillRect(x, y + h * 0.28, w, h * 0.12);
  c.beginPath(); c.ellipse(x + w / 2 - w * 0.16, y - h * 0.08, w * 0.16, h * 0.1, -0.5, 0, Math.PI * 2); c.ellipse(x + w / 2 + w * 0.16, y - h * 0.08, w * 0.16, h * 0.1, 0.5, 0, Math.PI * 2); c.fill();
}
function snowGround(c, W, y0, H) {
  c.fillStyle = '#e9eef5'; c.beginPath(); c.moveTo(0, y0 + 30); c.quadraticCurveTo(W * 0.25, y0 - 30, W * 0.55, y0 + 10); c.quadraticCurveTo(W * 0.8, y0 + 40, W, y0 - 10); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fill();
  c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, y0 + 55); c.quadraticCurveTo(W * 0.3, y0 + 10, W * 0.6, y0 + 45); c.quadraticCurveTo(W * 0.82, y0 + 70, W, y0 + 30); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fill();
}
function drawMosque(c, x, base, w, col) {
  const h = w * 0.55;
  c.fillStyle = col;
  c.fillRect(x - w * 0.36, base - h * 0.42, w * 0.72, h * 0.42);
  c.beginPath(); c.arc(x, base - h * 0.42, w * 0.2, Math.PI, 0); c.fill();
  c.fillRect(x - w * 0.006, base - h * 0.42 - w * 0.2 - w * 0.07, w * 0.012, w * 0.07);
  c.beginPath(); c.arc(x, base - h * 0.42 - w * 0.29, w * 0.018, 0, Math.PI * 2); c.fill();
  [-1, 1].forEach(sd => {
    const mx = x + sd * w * 0.44;
    c.fillRect(mx - w * 0.03, base - h * 1.05, w * 0.06, h * 1.05);
    c.beginPath(); c.arc(mx, base - h * 1.05, w * 0.03, Math.PI, 0); c.fill();
    c.beginPath(); c.moveTo(mx - w * 0.03, base - h * 1.05); c.lineTo(mx, base - h * 1.22); c.lineTo(mx + w * 0.03, base - h * 1.05); c.fill();
    c.fillRect(mx - w * 0.045, base - h * 0.78, w * 0.09, h * 0.03);
    c.beginPath(); c.arc(x + sd * w * 0.24, base - h * 0.42, w * 0.08, Math.PI, 0); c.fill();
  });
  c.fillStyle = 'rgba(255,217,138,.55)';
  for (let i = -2; i <= 2; i++) { const ax = x + i * w * 0.12; c.beginPath(); c.moveTo(ax - w * 0.03, base - h * 0.04); c.lineTo(ax - w * 0.03, base - h * 0.2); c.arc(ax, base - h * 0.2, w * 0.03, Math.PI, 0); c.lineTo(ax + w * 0.03, base - h * 0.04); c.fill(); }
}
function drawCrescent(c, x, y, r, col, bg) {
  c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
  c.fillStyle = bg; c.beginPath(); c.arc(x + r * 0.42, y - r * 0.22, r * 0.86, 0, Math.PI * 2); c.fill();
}
function moonGlow(c, x, y, r) {
  const g = c.createRadialGradient(x, y, r * 0.8, x, y, r * 1.6); g.addColorStop(0, 'rgba(255,240,200,.35)'); g.addColorStop(1, 'rgba(255,240,200,0)');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 1.6, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#fbeacb'; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
  c.fillStyle = 'rgba(214,190,150,.35)'; [[-0.35, -0.2, 0.16], [0.25, 0.3, 0.12], [0.3, -0.35, 0.08], [-0.15, 0.4, 0.07]].forEach(([a, b, k]) => { c.beginPath(); c.arc(x + a * r, y + b * r, r * k, 0, Math.PI * 2); c.fill(); });
}
function confetti(c, W, y0, y1, n, seed = 7) {
  let s = seed; const R = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const cols = ['#e8b923', '#fff', '#f6c7c3', '#ffd98a'];
  for (let i = 0; i < n; i++) { c.fillStyle = cols[i % cols.length]; c.save(); c.translate(R() * W, y0 + R() * (y1 - y0)); c.rotate(R() * 3); c.fillRect(-4, -1.5, 8, 3); c.restore(); }
}
// المشهد الكامل لمنطقة الصورة في الغلاف (x,y,w,h)، و photo صورة المايا إن وُجدت
function coverScene(c, theme, W, top, groundY, H, photo, photos) {
  if (photo) {
    const px = 70, pw = W - 140, ph = Math.min(groundY - top + 40, pw * 0.62), py = top;
    c.save(); c.shadowColor = 'rgba(0,0,0,.3)'; c.shadowBlur = 24; c.shadowOffsetY = 8; c.fillStyle = '#fff'; rr(c, px - 9, py - 9, pw + 18, ph + 18, 24); c.fill(); c.restore();
    c.save(); rr(c, px, py, pw, ph, 16); c.clip(); drawContain(c, photo, px, py, pw, ph, true); c.restore();
  } else if (theme === 'xmas') {
    const mx = W / 2, my = top + (groundY - top) * 0.46, r = Math.min(150, (groundY - top) * 0.42);
    moonGlow(c, mx, my, r);
    drawSleigh(c, mx + r * 0.32, my - r * 0.12, r / 150 * 1.05, '#7d0e0f');
  } else if (theme === 'ramadan' || theme === 'eid') {
    const my = top + (groundY - top) * 0.4;
    const g = c.createRadialGradient(W / 2, my, 20, W / 2, my, 220); g.addColorStop(0, 'rgba(255,230,160,.35)'); g.addColorStop(1, 'rgba(255,230,160,0)'); c.fillStyle = g; c.fillRect(0, top - 40, W, groundY - top + 80);
    drawCrescent(c, W / 2 + 10, my, 95, '#f3d36b', FR.RED);
    [[W / 2 - 170, my - 60, 10], [W / 2 + 190, my + 20, 8], [W / 2 - 120, my + 90, 6], [W / 2 + 140, my - 90, 7]].forEach(([x, y, r]) => starShape(c, x, y, r, '#f3d36b'));
  } else {
    confetti(c, W, top, groundY, 70);
    starShape(c, W / 2, top + (groundY - top) * 0.45, 70, '#e8b923');
  }
  // الأرض
  if (theme === 'xmas') {
    snowGround(c, W, groundY, H);
    const ph = photos || {}, base = H - 22;
    if (ph.tree) drawPhotoOnGround(c, ph.tree, W - 40, base, Math.min(420, base - groundY + 260), 'right');
    else drawTree(c, W - 160, base, 330);
    if (ph.gifts) drawPhotoOnGround(c, ph.gifts, 40, base, Math.min(190, base - groundY + 40), 'left');
    else if (!ph.tree) { drawGift(c, 60, base - 92, 100, 86, '#e3242b', '#f3d36b'); drawGift(c, 172, base - 64, 78, 60, '#1f6b3a', '#fff'); drawGift(c, 92, base - 148, 62, 54, '#f3d36b', '#e3242b'); }
  } else if (theme === 'ramadan' || theme === 'eid') {
    c.fillStyle = '#7d0e0f'; c.beginPath(); c.moveTo(0, groundY + 40); c.quadraticCurveTo(W / 2, groundY - 10, W, groundY + 40); c.lineTo(W, H); c.lineTo(0, H); c.fill();
    drawMosque(c, W / 2, groundY + 40, 420, '#5e0a0b');
  } else {
    c.fillStyle = 'rgba(0,0,0,.12)'; c.beginPath(); c.moveTo(0, groundY + 40); c.quadraticCurveTo(W / 2, groundY - 10, W, groundY + 40); c.lineTo(W, H); c.lineTo(0, H); c.fill();
    drawGift(c, W / 2 - 150, groundY - 30, 120, 100, '#fff', FR.GOLD); drawGift(c, W / 2 - 20, groundY - 70, 150, 140, FR.GOLD, '#fff'); drawGift(c, W / 2 + 140, groundY - 10, 90, 80, '#fff', FR.RED);
  }
}

// تلج نازل: طبقات (بعيد صغير، متوسط ناعم، قريب كبير ضبابي، وبلورات) — t للحركة بالفيديو
function snowfall(c, W, H, t = 0, seed = 11, k = 1, avoid) {
  let s = seed;
  const hide = (x, y) => avoid && x > avoid[0] && x < avoid[2] && y > avoid[1] && y < avoid[3]; const R = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const fall = (y0, v) => ((y0 + v * t) % (H + 40)) - 20;
  c.save();
  for (let i = 0; i < 140 * k; i++) { const x = R() * W, y = fall(R() * H, 30 + R() * 30), r = 1 + R() * 1.6; if (hide(x, y)) continue; c.globalAlpha = 0.55 + R() * 0.35; c.fillStyle = '#fff'; c.beginPath(); c.arc(x + Math.sin(t + i) * 6, y, r, 0, Math.PI * 2); c.fill(); }
  for (let i = 0; i < 55 * k; i++) {
    const x = R() * W + Math.sin(t * 0.8 + i) * 10, y = fall(R() * H, 55 + R() * 40), r = 3 + R() * 2.5; if (hide(x, y)) continue;
    const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.6, 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.globalAlpha = 1; c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
    c.globalAlpha = 0.18; c.strokeStyle = '#fff'; c.lineWidth = r * 0.9; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 1.5, y - r * 3.2); c.lineTo(x, y - r * 0.8); c.stroke();
  }
  for (let i = 0; i < 16 * k; i++) {
    const x = R() * W, y = fall(R() * H, 90 + R() * 50), r = 8 + R() * 7;
    const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.globalAlpha = 1; c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
  }
  c.strokeStyle = '#fff'; c.lineCap = 'round';
  for (let i = 0; i < 12 * k; i++) {
    const x = R() * W, y = fall(R() * H, 45 + R() * 30), r = 7 + R() * 8, a0 = R() + t * 0.5; if (hide(x, y)) continue;
    c.globalAlpha = 0.75; c.lineWidth = 1.6;
    for (let j = 0; j < 6; j++) {
      const a = a0 + j * Math.PI / 3, ex = x + Math.cos(a) * r, ey = y + Math.sin(a) * r, mx = x + Math.cos(a) * r * 0.55, my = y + Math.sin(a) * r * 0.55;
      c.beginPath(); c.moveTo(x, y); c.lineTo(ex, ey);
      c.moveTo(mx, my); c.lineTo(mx + Math.cos(a + 0.7) * r * 0.3, my + Math.sin(a + 0.7) * r * 0.3);
      c.moveTo(mx, my); c.lineTo(mx + Math.cos(a - 0.7) * r * 0.3, my + Math.sin(a - 0.7) * r * 0.3); c.stroke();
    }
  }
  c.restore();
}
// صور حقيقية للشجرة والهدايا (ملفات ثابتة داخل البرنامج) — إذا ما كانت موجودة نرجع للرسم
let SCENE_PHOTOS = null;
async function scenePhotos() {
  if (!SCENE_PHOTOS) SCENE_PHOTOS = Promise.all([loadImg('xmas-tree.webp'), loadImg('xmas-gifts.webp')]).then(([tree, gifts]) => ({ tree, gifts }));
  return SCENE_PHOTOS;
}
function drawPhotoOnGround(c, im, x, base, h, align) {
  const w = im.width * h / im.height, dx = align === 'right' ? x - w : align === 'center' ? x - w / 2 : x;
  c.save(); const g = c.createRadialGradient(dx + w / 2, base - 6, 2, dx + w / 2, base - 6, w * 0.4); g.addColorStop(0, 'rgba(60,30,30,.22)'); g.addColorStop(1, 'rgba(60,30,30,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(dx + w / 2, base - 6, w * 0.4, h * 0.03, 0, 0, Math.PI * 2); c.fill(); c.restore();
  c.drawImage(im, dx, base - h, w, h);
}

/* ---------------- offers video (فيديو العروض) ---------------- */
// موسيقى مولّدة داخل البرنامج (لحن Jingle Bells تراثي وملكية عامة، والباقي ألحان أصلية)
const VW = 720, VH = 1280;
const clamp01 = x => Math.max(0, Math.min(1, x));
const ease = x => 1 - Math.pow(1 - clamp01(x), 3);
const easeBack = x => { x = clamp01(x); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const seg = (t, a, b) => clamp01((t - a) / (b - a));

/* --- music --- */
const NOTE_I = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
const freq = n => { const m = n.match(/^([A-G][#b]?)(\d)$/); return 440 * Math.pow(2, (NOTE_I[m[1]] + (Number(m[2]) - 4) * 12 - 9) / 12); };
function noiseBuf(ctx) { const b = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; }
const INST = {
  bell(ctx, out, t, f, dur, v = 0.22) {
    [[1, 1], [2, 0.32], [3.01, 0.12], [4.2, 0.05]].forEach(([k, a]) => {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = f * k;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v * a, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.5, dur * 1.6) / (k > 2 ? 2 : 1));
      o.connect(g); g.connect(out); o.start(t); o.stop(t + 2);
    });
  },
  pluck(ctx, out, t, f, dur, v = 0.16) {
    const o = ctx.createOscillator(), g = ctx.createGain(), lp = ctx.createBiquadFilter(); o.type = 'triangle'; o.frequency.value = f;
    lp.type = 'lowpass'; lp.frequency.setValueAtTime(4000, t); lp.frequency.exponentialRampToValueAtTime(700, t + 0.3);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + Math.min(0.6, dur + 0.25));
    o.connect(lp); lp.connect(g); g.connect(out); o.start(t); o.stop(t + 0.8);
  },
  bass(ctx, out, t, f, dur, v = 0.28) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.02); g.gain.setValueAtTime(v, t + dur * 0.8); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.05);
  },
  shaker(ctx, out, t, nb, v = 0.05, hp = 7000, len = 0.07) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = nb; f.type = 'highpass'; f.frequency.value = hp;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + len + 0.02);
  },
  kick(ctx, out, t, v = 0.5) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.14);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28); o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.3);
  },
  tek(ctx, out, t, nb, v = 0.12) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = nb; f.type = 'bandpass'; f.frequency.value = 2600; f.Q.value = 1.2;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09); s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + 0.1);
  }
};
const MELODY = {
  // Jingle Bells (James Lord Pierpont, 1857: ملكية عامة)
  xmas: { bpm: 168, inst: 'bell', oct: 1, notes: 'E4 1,E4 1,E4 2,E4 1,E4 1,E4 2,E4 1,G4 1,C4 1.5,D4 .5,E4 4,F4 1,F4 1,F4 1.5,F4 .5,F4 1,E4 1,E4 1,E4 .5,E4 .5,E4 1,D4 1,D4 1,E4 1,D4 2,G4 2,E4 1,E4 1,E4 2,E4 1,E4 1,E4 2,E4 1,G4 1,C4 1.5,D4 .5,E4 4,F4 1,F4 1,F4 1.5,F4 .5,F4 1,E4 1,E4 1,E4 .5,E4 .5,G4 1,G4 1,F4 1,D4 1,C4 4',
    chords: 'C C C C F C D G C C C C F C G C' },
  // Auld Lang Syne (لحن اسكتلندي تراثي، ملكية عامة) — لحن رأس السنة
  newyear: { bpm: 100, inst: 'bell', oct: 1, notes: 'C4 1.5,C4 .5,C4 1,E4 1,D4 1.5,C4 .5,D4 1,E4 1,C4 1.5,C4 .5,E4 1,G4 1,A4 3,A4 1,G4 1.5,E4 .5,E4 1,C4 1,D4 1.5,C4 .5,D4 1,E4 1,C4 1.5,A3 .5,A3 1,G3 1,C4 3,A4 1,G4 1.5,E4 .5,E4 1,C4 1,D4 1.5,C4 .5,D4 1,A4 1,G4 1.5,E4 .5,E4 1,G4 1,A4 3,C5 1,G4 1.5,E4 .5,E4 1,C4 1,D4 1.5,C4 .5,D4 1,E4 1,C4 1.5,A3 .5,A3 1,G3 1,C4 3,G3 1',
    chords: 'C G C F C G Am C C G C F C G Am C' },
  // لحن أصلي على مقام الحجاز
  ramadan: { bpm: 96, inst: 'pluck', oct: 0, notes: 'D4 .5,Eb4 .5,F#4 1,G4 .5,F#4 .5,Eb4 1,D4 2,A4 .5,G4 .5,F#4 1,G4 .5,A4 .5,Bb4 1,A4 2,Bb4 .5,A4 .5,G4 .5,F#4 .5,G4 1,Eb4 1,F#4 .5,Eb4 .5,D4 1,D4 2,D4 .5,F#4 .5,A4 1,Bb4 .5,A4 .5,G4 1,F#4 1,G4 .5,F#4 .5,Eb4 1,D4 1,Eb4 .5,F#4 .5,G4 1,F#4 .5,Eb4 .5,D4 3',
    chords: 'D D G D G D D D' },
  // لحن أصلي حماسي
  pop: { bpm: 118, inst: 'bell', oct: 1, notes: 'E4 .5,G4 .5,C5 1,B4 .5,G4 .5,A4 1,G4 .5,E4 .5,D4 1,E4 1,G4 2,E4 .5,G4 .5,C5 1,D5 .5,C5 .5,A4 1,G4 .5,A4 .5,G4 1,E4 1,C4 2,F4 .5,A4 .5,C5 1,B4 .5,A4 .5,G4 1,E4 .5,G4 .5,A4 1,G4 1,E4 2,D4 .5,E4 .5,G4 1,A4 .5,G4 .5,E4 1,D4 .5,E4 .5,C4 1,D4 1,C4 2',
    chords: 'C Am F G C Am F C' }
};
const CHORD_ROOT = { C: ['C2', 'G2'], F: ['F2', 'C3'], G: ['G2', 'D3'], D: ['D2', 'A2'], Am: ['A2', 'E3'], 'D7': ['D2', 'A2'] };
const CHORD_TONES = { C: ['C4', 'E4', 'G4'], F: ['F4', 'A4', 'C5'], G: ['G4', 'B4', 'D5'], D: ['D4', 'F#4', 'A4'], Am: ['A4', 'C5', 'E5'] };
async function renderMusic(kind, T) {
  const sr = 44100, ctx = new OfflineAudioContext(2, Math.ceil(sr * (T + 0.5)), sr);
  const master = ctx.createGain(); master.gain.value = 0.9;
  master.gain.setValueAtTime(0.9, Math.max(0, T - 1.8)); master.gain.linearRampToValueAtTime(0.0001, T);
  const comp = ctx.createDynamicsCompressor(); master.connect(comp); comp.connect(ctx.destination);
  if (kind === 'off') return ctx.startRendering();
  const M = MELODY[kind] || MELODY.pop, beat = 60 / M.bpm, nb = noiseBuf(ctx);
  const notes = M.notes.split(',').map(s => { const [n, d] = s.trim().split(' '); return [n, Number(d)]; });
  const loopBeats = notes.reduce((a, n) => a + n[1], 0), chords = M.chords.split(' '), barBeats = loopBeats / chords.length;
  const shift = n => n.replace(/\d/, d => String(Number(d) + M.oct));
  for (let start = 0.15; start < T; start += loopBeats * beat) {
    let b = 0;
    notes.forEach(([n, d]) => { const t = start + b * beat; if (t < T) INST[M.inst](ctx, master, t, freq(shift(n)), d * beat); b += d; });
    chords.forEach((ch, i) => {
      const t0 = start + i * barBeats * beat, root = CHORD_ROOT[ch] || CHORD_ROOT.C, tones = CHORD_TONES[ch] || CHORD_TONES.C;
      for (let k = 0; k < barBeats; k++) {
        const t = t0 + k * beat; if (t >= T) break;
        if (kind === 'ramadan') {
          if (k % 4 === 0) INST.bass(ctx, master, t, freq(root[0]), beat * 1.8, 0.24);
          if (k % 4 === 0 || k % 4 === 2) INST.kick(ctx, master, t, 0.35);
          INST.tek(ctx, master, t + beat / 2, nb, 0.1); if (k % 2 === 1) INST.tek(ctx, master, t, nb, 0.07);
        } else {
          INST.bass(ctx, master, t, freq(root[k % 2]), beat * 0.9, 0.22);
          if (k % 2 === 1) tones.forEach(n => INST.pluck(ctx, master, t, freq(n), beat * 0.5, 0.05));
          if (kind === 'newyear') { if (k % 2 === 0) INST.kick(ctx, master, t, 0.32); else INST.tek(ctx, master, t, nb, 0.1); INST.shaker(ctx, master, t + beat / 2, nb, 0.035); if (k % 4 === 3) INST.bell(ctx, master, t + beat / 2, freq(tones[2].replace(/\d/, d => String(Number(d) + 1))), beat * 0.5, 0.05); }
          else if (kind === 'xmas') { INST.shaker(ctx, master, t, nb, k % 2 ? 0.07 : 0.04); INST.shaker(ctx, master, t + beat / 2, nb, 0.03); }
          else { if (k % 2 === 0) INST.kick(ctx, master, t, 0.45); else INST.tek(ctx, master, t, nb, 0.14); INST.shaker(ctx, master, t + beat / 2, nb, 0.03); }
        }
      }
    });
  }
  return ctx.startRendering();
}

/* --- scenes --- */
// عربة بابا نويل بيضاء بظل غامق مع ذيل لمعة ذهبي
function flySleigh(c, x, y, s, t) {
  c.fillStyle = 'rgba(243,211,107,.9)';
  for (let i = 0; i < 14; i++) { const tx = x + 140 * s + i * 16 * s, ty = y + 20 * s + Math.sin(t * 9 + i) * 6 * s, r = (3.2 - i * 0.2) * s * 1.6; if (r > 0) { c.globalAlpha = 1 - i / 14; c.beginPath(); c.arc(tx, ty, r, 0, Math.PI * 2); c.fill(); } }
  c.globalAlpha = 1;
  c.save(); c.shadowColor = 'rgba(94,10,11,.95)'; c.shadowOffsetX = 2.5 * s * 2; c.shadowOffsetY = 2.5 * s * 2; c.shadowBlur = 0;
  drawSleigh(c, x, y, s, '#ffffff'); c.restore();
}
function vidScene(c, theme, lt, d, which, photos, set) {
  const groundY = 1035;
  if (theme === 'newyear') {
    const Y = nyYear(set), q = easeBack(seg(lt, 0.2, 0.9));
    withScale(c, VW / 2, 900, q, () => yearText(c, Y, VW / 2, 900, 210, ((lt * 0.45) % 1.6) / 1.2, 0.8 + 0.2 * Math.sin(lt * 4)));
    skyline(c, VW, VH, 170, 4);
  } else if (theme === 'xmas') {
    moonGlow(c, 360, 865, 135);
    const p = lt / d, x = VW + 260 - (VW + 760) * p, y = 860 + Math.sin(lt * 3) * 14 - 40 * Math.sin(p * Math.PI);
    flySleigh(c, x, y, 1.05, lt);
    snowGround(c, VW, groundY, VH);
    const ph = photos || {}, base = VH - 40;
    if (ph.tree) drawPhotoOnGround(c, ph.tree, VW - 20, base, 380, 'right');
    else drawTree(c, VW - 130, base, 330);
    if (ph.gifts) drawPhotoOnGround(c, ph.gifts, 20, base, 170, 'left');
    else if (!ph.tree) { drawGift(c, 40, base - 86, 96, 80, '#e3242b', '#f3d36b'); drawGift(c, 148, base - 60, 74, 56, '#1f6b3a', '#fff'); drawGift(c, 70, base - 136, 58, 50, '#f3d36b', '#e3242b'); }
  } else if (theme === 'ramadan' || theme === 'eid') {
    const g = c.createRadialGradient(VW / 2, 830, 20, VW / 2, 830, 240); g.addColorStop(0, 'rgba(255,230,160,.35)'); g.addColorStop(1, 'rgba(255,230,160,0)'); c.fillStyle = g; c.fillRect(0, 600, VW, 500);
    drawCrescent(c, VW / 2 + 10, 830, 100 + Math.sin(lt * 2) * 3, '#f3d36b', FR.RED);
    [[VW / 2 - 190, 760, 11], [VW / 2 + 200, 850, 9], [VW / 2 - 130, 930, 7], [VW / 2 + 150, 730, 8]].forEach(([x, y, r], i) => { c.globalAlpha = 0.6 + 0.4 * Math.sin(lt * 4 + i); starShape(c, x, y, r, '#f3d36b'); c.globalAlpha = 1; });
    c.fillStyle = '#7d0e0f'; c.beginPath(); c.moveTo(0, groundY + 60); c.quadraticCurveTo(VW / 2, groundY, VW, groundY + 60); c.lineTo(VW, VH); c.lineTo(0, VH); c.fill();
    drawMosque(c, VW / 2, groundY + 150, 440, '#5e0a0b');
  } else {
    c.fillStyle = 'rgba(0,0,0,.12)'; c.beginPath(); c.moveTo(0, groundY + 60); c.quadraticCurveTo(VW / 2, groundY, VW, groundY + 60); c.lineTo(VW, VH); c.lineTo(0, VH); c.fill();
    const b = Math.abs(Math.sin(lt * 3)) * 10;
    drawGift(c, VW / 2 - 170, groundY - 10 - b, 120, 100, '#fff', FR.GOLD); drawGift(c, VW / 2 - 40, groundY - 60, 150, 140, FR.GOLD, '#fff'); drawGift(c, VW / 2 + 120, groundY + 10 - b, 90, 80, '#fff', FR.RED);
  }
}
function vidPlan(set, items) {
  // «وصلنا جديد» بكميات كبيرة: كل الأصناف، 4 بالمشهد، سريع ومحمّس
  if (isNewSet(set) && items.length > 12) {
    // كل قسم لحاله: مشاهد 4 أصناف، والمتشابه ورا بعضه
    const list = sortedItems(items), sc = [{ kind: 'intro', d: 3.4 }]; let k = 0;
    OSEC.forEach(([key]) => {
      const sl = list.filter(it => (OSEC_MAP[it.sec] ? it.sec : 'food') === key); if (!sl.length) return;
      const parts = Math.ceil(sl.length / 4), base = Math.floor(sl.length / parts), extra = sl.length % parts;
      for (let p = 0, i = 0; p < parts; p++) { const n = base + (p < extra ? 1 : 0); sc.push({ kind: 'grid', its: sl.slice(i, i + n), sec: key, k: k++, d: 2.4 }); i += n; }
    });
    sc.push({ kind: 'outro', d: 4 });
    let t = 0; sc.forEach(x => { x.t = t; t += x.d; });
    return { scenes: sc, T: t };
  }
  const { heroes } = flyerPlan(items);
  const rest = sortedItems(items).filter(it => !heroes.includes(it)).sort((a, b) => (discPct(b.price, b.offer) || 0) - (discPct(a.price, a.offer) || 0));
  const pick = heroes.concat(rest).slice(0, 12);
  pick.sort((a, b) => (heroes.includes(b) - heroes.includes(a)) || ((OSEC_MAP[a.sec] || { i: 9 }).i - (OSEC_MAP[b.sec] || { i: 9 }).i));
  const sc = [{ kind: 'intro', d: 3.8 }].concat(pick.map(it => ({ kind: 'item', it, d: 2.9 }))).concat([{ kind: 'outro', d: 4.2 }]);
  let t = 0; sc.forEach(s => { s.t = t; t += s.d; });
  return { scenes: sc, T: t };
}
function snowLayer(c, t, flakes, maxY, color = 'rgba(255,255,255,.75)') {
  c.fillStyle = color;
  flakes.forEach(f => { const y = (f.y + f.v * t) % (maxY + 20) - 10, x = f.x + Math.sin(t * f.w + f.p) * 14; c.beginPath(); c.arc(x, y, f.r, 0, Math.PI * 2); c.fill(); });
}
function swingDecor(c, theme, t, side) {
  const G = FR.GOLD, list = theme === 'xmas' ? [[50, 150, 26, '#fff'], [105, 90, 20, G], [160, 200, 30, '#1f6b3a']] : theme === 'ramadan' || theme === 'eid' ? [[55, 120, 1.4], [120, 70, 1.1], [180, 170, 1.6]] : theme === 'newyear' ? [[48, 140, 24, NY.G2], [100, 80, 17, '#fff'], [150, 190, 27, NY.G1]] : [];
  const sides = side === 'left' ? [0] : [0, 1];
  sides.forEach(sd => list.forEach((d, i) => {
    const X = sd ? VW - d[0] : d[0], len = d[1], a = Math.sin(t * 1.8 + i * 1.3 + sd) * 0.07;
    c.save(); c.translate(X, 0); c.rotate(a);
    c.strokeStyle = G; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, len); c.stroke();
    if (theme === 'newyear') hangStar(c, 0, len, d[2], d[3]);
    else if (theme === 'xmas') {
      const r = d[2]; c.fillStyle = G; c.fillRect(-8, len - 3, 16, 10);
      c.fillStyle = d[3]; c.beginPath(); c.arc(0, len + 7 + r, r, 0, Math.PI * 2); c.fill();
      c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.arc(-r * 0.35, len + 7 + r * 0.6, r * 0.22, 0, Math.PI * 2); c.fill();
    } else {
      const k = d[2]; c.translate(0, len); c.scale(k, k);
      c.fillStyle = G; c.beginPath(); c.moveTo(-10, 0); c.lineTo(10, 0); c.lineTo(7, 7); c.lineTo(-7, 7); c.fill();
      c.fillStyle = '#7d0e0f'; c.beginPath(); c.moveTo(-9, 7); c.lineTo(9, 7); c.lineTo(13, 25); c.lineTo(9, 45); c.lineTo(-9, 45); c.lineTo(-13, 25); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,217,138,' + (0.75 + 0.25 * Math.sin(t * 6 + i)) + ')'; c.beginPath(); c.moveTo(-6, 13); c.lineTo(6, 13); c.lineTo(8, 25); c.lineTo(6, 40); c.lineTo(-6, 40); c.lineTo(-8, 25); c.closePath(); c.fill();
      c.fillStyle = G; c.fillRect(-9, 45, 18, 6);
    }
    c.restore();
  }));
}
function pill(c, text, cx, cy, size, weight, bg, fg, padX = 26, h) {
  const w = tw(c, text, size, weight) + padX * 2; h = h || size * 1.9;
  c.fillStyle = bg; rr(c, cx - w / 2, cy - h / 2, w, h, h / 2); c.fill(); txt(c, text, cx, cy + 1, size, weight, fg, 'center');
}
function withScale(c, cx, cy, s, fn) { if (s <= 0.001) return; c.save(); c.translate(cx, cy); c.scale(s, s); c.translate(-cx, -cy); fn(); c.restore(); }
function withAlpha(c, a, fn) { if (a <= 0.001) return; c.save(); c.globalAlpha *= a; fn(); c.restore(); }

function drawScene(c, V, s, lt) {
  const { set, theme, logo, mark, imgs, flakes, accent } = V;
  if (s.kind === 'intro' || s.kind === 'outro') {
    const ny = theme === 'newyear', fresh = isNewSet(set);
    if (ny) { nightBg(c, VW, VH); nightStars(c, VW, VH * 0.8, 9, lt + s.t, 120); const ft = lt + s.t + (s.kind === 'outro' ? 7 : 0); fireworkShow(c, VW, 1150, ft, 5, 2, [40, 70, 150, 330], 0.62); fireworkShow(c, VW, 1150, ft + 1.1, 6, 2, [570, 70, 680, 330], 0.62); fireworkShow(c, VW, 1150, ft + 0.5, 7, 3, [100, 800, 620, 812], 0.55); }
    else {
      c.fillStyle = FR.RED; c.fillRect(0, 0, VW, VH);
      const g = c.createRadialGradient(VW / 2, VH * 0.42, 50, VW / 2, VH * 0.42, VH * 0.7); g.addColorStop(0, 'rgba(255,255,255,.10)'); g.addColorStop(1, 'rgba(0,0,0,.18)'); c.fillStyle = g; c.fillRect(0, 0, VW, VH);
    }
    swingDecor(c, theme, lt + s.t);
    // مشهد المناسبة: القمر وعربة بابا نويل الطايرة، والأرض بالتلج والشجرة والهدايا (أو الهلال والجامع برمضان والعيد)
    vidScene(c, theme, lt, s.d, s.kind === 'intro' ? 0 : 1, V.photos, set);
    if (theme === 'xmas' || theme === 'none') snowfall(c, VW, VH, lt + s.t, 31, 0.9);
    if (ny) confettiFall(c, VW, VH, lt + s.t, 21, 55);
    if (s.kind === 'intro') {
      withScale(c, VW / 2, 225, easeBack(seg(lt, 0.1, 0.6)), () => { if (logo) logoTile(c, logo, VW / 2 - 75, 145, 150, 160); });
      withAlpha(c, ease(seg(lt, 0.5, 0.9)), () => pill(c, setLabel(set), VW / 2, 370, 28, 800, FR.GOLD, ny ? NY.N1 : FR.RED, 28));
      withAlpha(c, ease(seg(lt, 0.75, 1.2)), () => txt(c, setTitle(set), VW / 2, 480 + 40 * (1 - ease(seg(lt, 0.75, 1.2))), 112, 900, '#fff', 'center', 660));
      if (fresh) {
        withAlpha(c, ease(seg(lt, 1.05, 1.45)), () => txt(c, 'إلى المايا هايبر ماركت', VW / 2, 578, 44, 800, NY.G1, 'center', 660));
        withScale(c, VW / 2, 668, easeBack(seg(lt, 1.5, 1.95)), () => pill(c, setSub(set), VW / 2, 668, 26, 700, '#fff', FR.RED, 26));
      } else {
        withAlpha(c, ease(seg(lt, 1.15, 1.6)), () => txt(c, setSub(set), VW / 2, 585, 32, 500, '#fbe3d6', 'center', 640));
        withScale(c, VW / 2, 665, easeBack(seg(lt, 1.5, 1.95)), () => pill(c, `من ${iqDate(set.from)} لغاية ${iqDate(set.to)}`, VW / 2, 665, 30, 800, '#fff', FR.RED, 28));
      }
    } else {
      withScale(c, VW / 2, 225, easeBack(seg(lt, 0.1, 0.6)), () => { if (logo) logoTile(c, logo, VW / 2 - 75, 145, 150, 160); });
      withAlpha(c, ease(seg(lt, 0.4, 0.9)), () => txt(c, 'المايا هايبر ماركت', VW / 2, 390, 70, 900, '#fff', 'center', 660));
      withAlpha(c, ease(seg(lt, 0.6, 1.0)), () => txt(c, 'AL-MAYA Hyper Market', VW / 2, 455, 28, 700, '#fbe3d6', 'center'));
      withScale(c, VW / 2, 545, easeBack(seg(lt, 0.9, 1.4)), () => pill(c, fresh ? 'تعالوا شوفوا الجديد' : `العروض سارية لغاية ${iqDate(set.to)}`, VW / 2, 545, 32, 800, '#fff', FR.RED, 30));
      withAlpha(c, ease(seg(lt, 1.3, 1.8)), () => txt(c, fresh ? 'وصل جديد لعندنا · لا يفوتكم' : 'الأسعار سارية حتى نفاد الكمية', VW / 2, 625, 27, 500, '#fbe3d6', 'center'));
      withAlpha(c, ease(seg(lt, 1.7, 2.2)), () => txt(c, setSub(set), VW / 2, 700, 36, 800, accent, 'center', 640));
    }
    withAlpha(c, ease(seg(lt, 0.3, 0.8)), () => poweredPill(c, V.albaro, 36, VH - 56, 1.7));
    return;
  }
  if (s.kind === 'grid') return drawGridScene(c, V, s, lt);
  // product scene
  const it = s.it, S0 = OSEC_MAP[it.sec] || { name: '', tint: '#f7f2ee' }, im = imgs[it.barcode];
  c.fillStyle = FR.BG; c.fillRect(0, 0, VW, VH);
  const fresh = !!it._new;
  if (theme === 'newyear') {
    nightBg(c, VW, 250); nightStars(c, VW, 250, 13, lt + s.t, 40);
    c.save(); c.beginPath(); c.rect(0, 0, VW, 250); c.clip(); fireworkShow(c, 300, 300, lt + s.t, 9, 2, [180, 60, 245, 125], 0.36); confettiFall(c, VW, 250, lt + s.t, 41, 18); c.restore();
  } else c.fillStyle = FR.RED, c.fillRect(0, 0, VW, 250);
  c.fillStyle = FR.GOLD; c.fillRect(0, 250, VW, 6);
  if (theme === 'xmas' || theme === 'none') { c.save(); c.beginPath(); c.rect(0, 0, VW, 250); c.clip(); snowfall(c, VW, 250, lt + s.t, 41, 0.25); c.restore(); }
  swingDecor(c, theme, lt + s.t, 'left');
  if (theme === 'xmas') flySleigh(c, VW + 120 - (VW + 520) * (lt / s.d), 212 + Math.sin(lt * 4) * 6, 0.42, lt);
  if (logo) logoTile(c, logo, VW - 40 - 92, 62, 92, 98);
  txt(c, fresh ? 'وصلنا جديد' : S0.name, VW - 40 - 92 - 22, 108, 62, 900, '#fff', 'right', 360);
  txt(c, fresh ? S0.name + ' · ' + setLabel(set) : setLabel(set), VW - 40 - 92 - 22, 168, 26, 500, fresh ? NY.G1 : '#fbe3d6', 'right', 380);
  // card + photo (Ken Burns)
  const cx = 60, cy = 296, cw = 600, ch = 560, ap = ease(seg(lt, 0, 0.45));
  withAlpha(c, ap, () => {
    c.save(); c.translate(0, 40 * (1 - ap));
    c.save(); c.shadowColor = 'rgba(60,20,10,.14)'; c.shadowBlur = 30; c.shadowOffsetY = 10; c.fillStyle = '#fff'; rr(c, cx, cy, cw, ch, 32); c.fill(); c.restore();
    c.save(); rr(c, cx + 18, cy + 18, cw - 36, ch - 36, 24); c.clip(); c.fillStyle = S0.tint; c.fillRect(cx, cy, cw, ch);
    if (im) { c.fillStyle = '#fff'; c.fillRect(cx, cy, cw, ch); const z = 0.94 + 0.06 * (lt / s.d), w = (cw - 36) * z, h = (ch - 36) * z; drawContain(c, im, cx + 18 + (cw - 36 - w) / 2, cy + 18 + (ch - 36 - h) / 2, w, h, false); }
    else noPhoto(c, mark, cx + 18, cy + 18, cw - 36, ch - 36);
    c.restore(); c.restore();
  });
  const p = fresh ? 0 : discPct(it.price, it.offer);
  if (fresh) withScale(c, cx + 70, cy + 70, easeBack(seg(lt, 0.35, 0.75)), () => newBadge(c, cx + 70, cy + 70, 70, -0.2 - 0.6 * (1 - seg(lt, 0.35, 0.75))));
  else if (p > 0) withScale(c, cx + 64, cy + 64, easeBack(seg(lt, 0.35, 0.7)), () => { c.save(); c.translate(cx + 64, cy + 64); c.rotate(-0.25 * (1 - seg(lt, 0.35, 0.7))); c.translate(-cx - 64, -cy - 64); discBadge(c, it, cx + 64, cy + 64, 64); c.restore(); });
  withAlpha(c, ease(seg(lt, 0.25, 0.6)), () => txt(c, it.name, VW / 2, 935 + 30 * (1 - ease(seg(lt, 0.25, 0.6))), 58, 900, FR.INK, 'center', 640));
  if (!fresh) withAlpha(c, ease(seg(lt, 0.45, 0.8)), () => {
    const old = num(it.price), lab = 'بدلاً من ', unit = ` د.ع / ${it.unit}`;
    const wl = tw(c, lab, 30, 500), wo = tw(c, old, 32, 700), wu = tw(c, unit, 26, 500), x0 = VW / 2 + (wl + wo + wu) / 2;
    txt(c, lab, x0, 1005, 30, 500, FR.GRAY, 'right'); txt(c, old, x0 - wl, 1005, 32, 700, FR.GRAY, 'right'); txt(c, unit, x0 - wl - wo, 1007, 26, 500, FR.GRAY, 'right');
    c.strokeStyle = FR.RED; c.lineWidth = 3; c.beginPath(); c.moveTo(x0 - wl - wo - 4, 1007); c.lineTo(x0 - wl + 4, 1003); c.stroke();
  });
  const noPrice = fresh && !(it.price > 0);
  withScale(c, VW / 2, 1100, easeBack(seg(lt, 0.65, 1.05)), () => {
    if (noPrice) { const t = 'تعالوا شوفوه', tw0 = tw(c, t, 76, 900), W = tw0 + 90, H = 124; c.fillStyle = FR.RED; rr(c, VW / 2 - W / 2, 1100 - H / 2, W, H, 24); c.fill(); txt(c, t, VW / 2, 1104, 76, 900, '#fff', 'center'); return; }
    const pr = num(fresh ? it.price : it.offer), pw = tw(c, pr, 92, 900), cwid = tw(c, 'د.ع', 32, 800), W = pw + cwid + 74, H = 124;
    c.fillStyle = FR.RED; rr(c, VW / 2 - W / 2, 1100 - H / 2, W, H, 24); c.fill();
    txt(c, pr, VW / 2 + W / 2 - 30, 1103, 92, 900, '#fff', 'right'); txt(c, 'د.ع', VW / 2 - W / 2 + 26, 1112, 32, 800, '#fff', 'left');
  });
  if (fresh) {
    if (!noPrice) withAlpha(c, ease(seg(lt, 0.45, 0.8)), () => txt(c, `السعر لكل ${it.unit}`, VW / 2, 1005, 30, 500, FR.GRAY, 'center'));
    withAlpha(c, ease(seg(lt, 1.1, 1.45)), () => pill(c, cheerOf(it).join(' · '), VW / 2, 1206, 30, 800, FR.GOLD, '#5e0a0b', 26, 60));
  } else {
    const save = it.price - it.offer;
    if (save > 0) withAlpha(c, ease(seg(lt, 1.1, 1.45)), () => pill(c, `وفّر ${num(save)} د.ع`, VW / 2, 1206, 32, 800, FR.GOLD, '#5e0a0b', 28, 60));
  }
}
// مشهد 4 أصناف مع بعض (لما الأصناف كتير)
function drawGridScene(c, V, s, lt) {
  const { theme, logo, mark, imgs, set } = V;
  c.fillStyle = FR.BG; c.fillRect(0, 0, VW, VH);
  if (theme === 'newyear') {
    nightBg(c, VW, 250); nightStars(c, VW, 250, 13, lt + s.t, 40);
    c.save(); c.beginPath(); c.rect(0, 0, VW, 250); c.clip(); fireworkShow(c, 300, 300, lt + s.t, 9, 2, [180, 60, 245, 125], 0.36); confettiFall(c, VW, 250, lt + s.t, 41, 18); c.restore();
  } else { c.fillStyle = FR.RED; c.fillRect(0, 0, VW, 250); }
  c.fillStyle = FR.GOLD; c.fillRect(0, 250, VW, 6);
  if (theme === 'xmas' || theme === 'none') { c.save(); c.beginPath(); c.rect(0, 0, VW, 250); c.clip(); snowfall(c, VW, 250, lt + s.t, 41, 0.25); c.restore(); }
  swingDecor(c, theme, lt + s.t, 'left');
  if (logo) logoTile(c, logo, VW - 40 - 92, 62, 92, 98);
  const ch = NEW_CHEERS[s.k % NEW_CHEERS.length];
  txt(c, 'وصلنا جديد', VW - 40 - 92 - 22, 108, 62, 900, '#fff', 'right', 360);
  txt(c, s.sec && OSEC_MAP[s.sec] ? OSEC_MAP[s.sec].name : 'إلى المايا هايبر ماركت', VW - 40 - 92 - 22, 168, 30, 800, NY.G1, 'right', 380);
  const g = 22, X = 40, Y = 292, cw = (VW - X * 2 - g) / 2, chh = 392;
  s.its.forEach((it, j) => {
    const col = j % 2, row = Math.floor(j / 2), x = VW - X - cw - col * (cw + g), y = Y + row * (chh + g), q = easeBack(seg(lt, 0.08 + j * 0.13, 0.5 + j * 0.13)), im = imgs[it.barcode];
    withScale(c, x + cw / 2, y + chh / 2, q, () => {
      c.save(); c.fillStyle = '#fff'; c.strokeStyle = 'rgba(214,168,52,.35)'; c.lineWidth = 2; rr(c, x, y, cw, chh, 26); c.fill(); c.stroke(); c.restore();
      c.save(); rr(c, x + 10, y + 10, cw - 20, chh - 20, 20); c.clip(); c.fillStyle = '#fff'; c.fillRect(x, y, cw, chh);
      if (im) { const z = 0.96 + 0.05 * (lt / s.d); drawContain(c, im, x + 10 + (cw - 20) * (1 - z) / 2, y + 10 + (chh - 20) * (1 - z) / 2, (cw - 20) * z, (chh - 20) * z, false); } else noPhoto(c, mark, x + 10, y + 10, cw - 20, chh - 20);
      c.restore();
      newBadge(c, x + 44, y + 44, 34, -0.2);
    });
  });
  withAlpha(c, ease(seg(lt, 0.7, 1.05)), () => pill(c, (s.sec && NEW_SUB[s.sec]) || ch.join(' · '), VW / 2, 1150, 34, 900, FR.RED, '#fff', 30, 60));
  withAlpha(c, ease(seg(lt, 0.9, 1.25)), () => txt(c, 'تعالوا شوفوا الجديد بالمايا هايبر ماركت', VW / 2, 1222, 24, 600, FR.GRAY, 'center', 640));
}
function drawVideoFrame(c, V, t, bufA, bufB) {
  const sc = V.scenes;
  let i = sc.findIndex(s => t < s.t + s.d); if (i < 0) i = sc.length - 1;
  const s = sc[i], lt = t - s.t, TR = 0.45;
  if (i > 0 && lt < TR) {
    const prev = sc[i - 1], p = ease(lt / TR), a = bufA.getContext('2d'), b = bufB.getContext('2d');
    drawScene(a, V, prev, prev.d); drawScene(b, V, s, lt);
    const style = V.styles[i % V.styles.length];
    c.save();
    if (style === 'slide') { c.drawImage(bufA, VW * p, 0); c.drawImage(bufB, -VW * (1 - p), 0); }
    else if (style === 'zoom') { c.drawImage(bufA, 0, 0); c.globalAlpha = p; withScale(c, VW / 2, VH / 2, 0.85 + 0.15 * p, () => c.drawImage(bufB, 0, 0)); }
    else { c.drawImage(bufA, 0, 0); c.beginPath(); c.arc(VW / 2, VH / 2, p * Math.hypot(VW, VH) / 2 + 1, 0, Math.PI * 2); c.clip(); c.drawImage(bufB, 0, 0); }
    c.restore();
  } else drawScene(c, V, s, lt);
}
async function prepVideo(set, items) {
  await loadFlyerFonts();
  const theme = offerTheme(set), logo = await loadImg('logo.png'), mark = await loadImg('mark.png'), albaro = await loadImg('albaro.png');
  if (isNewSet(set)) items = items.map(it => ({ ...it, _new: true, price: 0, offer: 0 }));
  const { scenes, T } = vidPlan(set, items);
  const imgs = await itemImages(scenes.flatMap(s => s.it ? [s.it] : s.its || []));
  const R = Math.random, styleSets = [['slide'], ['zoom'], ['circle'], ['slide', 'zoom'], ['circle', 'slide'], ['zoom', 'circle', 'slide']];
  const flakes = Array.from({ length: 70 }, () => ({ x: R() * VW, y: R() * VH, v: 40 + R() * 70, r: 2 + R() * 4, w: 0.6 + R(), p: R() * 6 }));
  const photos = await scenePhotos();
  return { set, theme, logo, mark, albaro, photos, imgs, scenes, T, flakes, styles: styleSets[Math.floor(R() * styleSets.length)], accent: R() < 0.5 ? FR.GOLD : '#ffffff' };
}
function pickMime() {
  // H.264 في MP4 أولاً لأنه يشتغل على واتساب والآيفون
  const list = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1.4D401F,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp8,opus', 'video/webm;codecs=vp9,opus', 'video/webm'];
  return list.find(m => window.MediaRecorder && MediaRecorder.isTypeSupported(m)) || '';
}
async function recordVideo(V, music, cv, onProgress) {
  const buf = await renderMusic(music, V.T);
  const ac = new (window.AudioContext || window.webkitAudioContext)();
  await ac.resume();
  const dest = ac.createMediaStreamDestination(), src = ac.createBufferSource(); src.buffer = buf; src.connect(dest);
  const c = cv.getContext('2d'), bufA = document.createElement('canvas'), bufB = document.createElement('canvas');
  bufA.width = bufB.width = VW; bufA.height = bufB.height = VH;
  drawVideoFrame(c, V, 0, bufA, bufB);
  const vs = cv.captureStream(30), mime = pickMime();
  const stream = new MediaStream([...vs.getVideoTracks(), ...dest.stream.getAudioTracks()]);
  const rec = new MediaRecorder(stream, { ...(mime ? { mimeType: mime } : {}), videoBitsPerSecond: 3500000, audioBitsPerSecond: 128000 });
  const chunks = []; rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
  const done = new Promise(r => { rec.onstop = r; });
  rec.start(500);
  const t0 = ac.currentTime + 0.15; src.start(t0);
  await new Promise(res => {
    const tick = () => {
      const t = ac.currentTime - t0;
      if (t >= V.T) { drawVideoFrame(c, V, V.T - 0.001, bufA, bufB); return res(); }
      drawVideoFrame(c, V, Math.max(0, t), bufA, bufB); onProgress && onProgress(clamp01(t / V.T));
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  await new Promise(r => setTimeout(r, 250));
  rec.stop(); await done; ac.close().catch(() => {});
  const type = (rec.mimeType || mime || 'video/webm').split(';')[0];
  return new Blob(chunks, { type });
}

function videoSheet(set, items, afterPublish) {
  const ok = !!(window.MediaRecorder && HTMLCanvasElement.prototype.captureStream && (window.AudioContext || window.webkitAudioContext));
  const auto = { xmas: 'xmas', newyear: 'newyear', ramadan: 'ramadan', eid: 'ramadan' }[offerTheme(set)] || 'pop';
  const s = sheet(`${sheetHead(isNewSet(set) ? 'فيديو وصلنا جديد' : 'فيديو العروض')}
    ${afterPublish ? '<p class="mute" style="margin:-6px 0 8px">تم النشر. اصنع فيديو للعروض لتشاركه على الواتساب والسوشال ميديا.</p>' : ''}
    ${ok ? `<p class="mute" style="margin:0 0 10px;font-size:13px">فيديو عمودي (ستوري وريلز) بموسيقى، يعرض أهم ${Math.min(12, items.length)} صنف مع أسعارها. كل مرة يطلع بتصميم مختلف. خلّي الشاشة مفتوحة أثناء التجهيز (حوالي ${Math.round(vidPlan(set, items).T)} ثانية).</p>
    <label class="f"><span>الموسيقى</span><select class="in" id="vMus"><option value="newyear" ${auto === 'newyear' ? 'selected' : ''}>رأس السنة (Auld Lang Syne)</option><option value="xmas" ${auto === 'xmas' ? 'selected' : ''}>كريسماس (Jingle Bells)</option><option value="ramadan" ${auto === 'ramadan' ? 'selected' : ''}>رمضان والعيد</option><option value="pop" ${auto === 'pop' ? 'selected' : ''}>حماسية</option><option value="off">بدون موسيقى</option></select></label>
    <div class="vstage" id="vStage"></div>
    <div class="vprog hide" id="vProg"><i></i></div>
    <div class="actions" id="vAct"><button class="btn full" id="vGo">${ic('video')} اصنع الفيديو</button></div>`
    : '<div class="empty">المتصفح على هذا الجهاز لا يدعم صنع الفيديو. جرّب من Chrome على أندرويد أو Safari حديث على الآيفون.</div>'}`, () => { s.closed = true; });
  if (!ok) return;
  const stage = s.el.querySelector('#vStage'), prog = s.el.querySelector('#vProg'), act = s.el.querySelector('#vAct');
  let url = null;
  const run = async () => {
    act.innerHTML = '<p class="mute" style="margin:0;text-align:center;width:100%">جاري تجهيز الفيديو... لا تسكّر الشاشة</p>';
    if (url) { URL.revokeObjectURL(url); url = null; }
    let V;
    try { V = await prepVideo(set, items); } catch (e) { act.innerHTML = `<p class="err">${esc(errMsg(e))}</p>`; return; }
    const cv = document.createElement('canvas'); cv.width = VW; cv.height = VH; cv.className = 'vcanvas';
    stage.innerHTML = ''; stage.appendChild(cv); prog.classList.remove('hide');
    let blob;
    try { blob = await recordVideo(V, s.el.querySelector('#vMus').value, cv, x => { prog.firstChild.style.width = Math.round(x * 100) + '%'; }); }
    catch (e) { act.innerHTML = `<p class="err">تعذّر صنع الفيديو: ${esc(e.message || String(e))}</p><button class="btn full" id="vGo">إعادة المحاولة</button>`; act.querySelector('#vGo').onclick = run; return; }
    if (s.closed) return;
    prog.classList.add('hide');
    url = URL.createObjectURL(blob);
    const ext = blob.type.includes('mp4') ? 'mp4' : 'webm', name = `${filePre(set)}-video-${fileStamp(set)}.${ext}`;
    stage.innerHTML = `<video class="vcanvas" src="${url}" controls playsinline></video>`;
    act.innerHTML = `<button class="btn" id="vShare">${ic('share')} مشاركة (واتساب)</button><button class="btn line" id="vSave">${ic('download')} تنزيل</button><button class="btn ghost" id="vAgain">${ic('video')} تصميم آخر</button>`;
    act.querySelector('#vSave').onclick = () => saveBlob(blob, name);
    act.querySelector('#vShare').onclick = async () => { if (!(await shareBlobs([new File([blob], name, { type: blob.type })], shareTitle(set)))) saveBlob(blob, name); };
    act.querySelector('#vAgain').onclick = run;
  };
  s.el.querySelector('#vGo').onclick = run;
}

/* ---------------- رأس السنة + وصلنا جديد (رسومات) ---------------- */
const NY = { N1: '#150c21', N2: '#2a0f2b', WINE: '#5c0b1c', G1: '#f7dc85', G2: '#e8b923', G3: '#a8790a' };
const NY_COLS = ['#f7dc85', '#ffffff', '#ff7a7a', '#e8b923', '#ffc2cf'];
const nyYear = set => { const d = keyToDate((set && set.from) || dayKey()); return d.getMonth() === 11 ? d.getFullYear() + 1 : d.getFullYear(); };
const isNewSet = set => !!set && set.kind === 'new';
const rng = seed => { let s = Math.abs(Math.floor(seed)) % 233280 || 1; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); };
const hexA = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${Math.max(0, Math.min(1, a))})`; };

// سماء الليل: بنفسجي غامق ← خمري (لون المايا) تحت
function nightBg(c, W, H, y0 = 0) {
  const g = c.createLinearGradient(0, y0, 0, y0 + H); g.addColorStop(0, NY.N1); g.addColorStop(0.55, NY.N2); g.addColorStop(1, NY.WINE);
  c.fillStyle = g; c.fillRect(0, y0, W, H);
}
function nightStars(c, W, H, seed = 9, t = 0, n = 90, y0 = 0) {
  const R = rng(seed);
  c.save(); c.fillStyle = '#fff';
  for (let i = 0; i < n; i++) { const x = R() * W, y = y0 + R() * H, r = 0.6 + R() * 1.3, base = 0.25 + R() * 0.5; c.globalAlpha = base * (0.65 + 0.35 * Math.sin(t * 3 + i * 1.7)); c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); }
  c.restore();
}
// انفجار ألعاب نارية. p من 0 (بداية) إلى 1 (نهاية)، والرسم الثابت بالفلاير p≈0.7
function burst(c, x, y, r, col, p = 0.7, n = 28, seed = 3) {
  if (p <= 0 || p >= 1.3) return;
  const R = rng(seed), e = ease(Math.min(1, p / 0.8)), fade = p < 0.6 ? 1 : Math.max(0, 1 - (p - 0.6) / 0.7);
  c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
  const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, hexA(col, 0.12 * fade)); g.addColorStop(1, hexA(col, 0)); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2 + R() * 0.15, k = 0.78 + R() * 0.26, d = r * e * k, drop = r * 0.22 * p * p;
    const x1 = x + Math.cos(a) * d, y1 = y + Math.sin(a) * d + drop, d0 = Math.max(0, d - r * 0.42), x0 = x + Math.cos(a) * d0, y0 = y + Math.sin(a) * d0 + drop * 0.55;
    const lg = c.createLinearGradient(x0, y0, x1, y1); lg.addColorStop(0, hexA(col, 0)); lg.addColorStop(1, hexA(col, 0.95 * fade));
    c.strokeStyle = lg; c.lineWidth = 1.4 + r * 0.026; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
    c.fillStyle = hexA('#ffffff', 0.92 * fade); c.beginPath(); c.arc(x1, y1, 1.4 + r * 0.02, 0, Math.PI * 2); c.fill();
    if (i % 2 === 0) { const x2 = x + Math.cos(a + 0.12) * d * 0.6, y2 = y + Math.sin(a + 0.12) * d * 0.6 + drop * 0.35; c.fillStyle = hexA(col, 0.85 * fade); c.beginPath(); c.arc(x2, y2, 0.8 + r * 0.011, 0, Math.PI * 2); c.fill(); }
  }
  c.restore();
}
// عرض ألعاب نارية متحرّك (للفيديو): صاروخ يطلع وبعدين ينفجر، كل مرة بمكان جديد
function fireworkShow(c, W, groundY, t, seed = 5, count = 5, area = [40, 90, W - 40, groundY - 260], rk = 1) {
  for (let i = 0; i < count; i++) {
    const R0 = rng(seed * 17 + i * 101), per = 2.4 + R0() * 1.1, off = R0() * per, k = Math.floor((t + off) / per), lt = (t + off) - k * per;
    const R = rng(seed * 31 + i * 7 + k * 13), x = area[0] + R() * (area[2] - area[0]), y = area[1] + R() * (area[3] - area[1]), r = (70 + R() * 75) * rk, col = NY_COLS[(i + k) % NY_COLS.length], launch = 0.5;
    if (lt < launch) {
      const q = ease(lt / launch), cy = groundY + (y - groundY) * q, sx = x + (1 - q) * (R() - 0.5) * 40;
      c.save(); c.globalCompositeOperation = 'lighter'; const lg = c.createLinearGradient(sx, cy, sx, cy + 70); lg.addColorStop(0, hexA(col, 0.95)); lg.addColorStop(1, hexA(col, 0));
      c.strokeStyle = lg; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(sx, cy); c.lineTo(sx, cy + 70); c.stroke(); c.restore();
    } else burst(c, x, y, r, col, (lt - launch) / 1.6, 24 + (i % 3) * 6, 11 + i + k);
  }
}
// مدينة بالليل (ظل) مع قبّة ومنارة وبرج، وشبابيك مضوية
function skyline(c, W, base, h, seed = 5, col = '#100817') {
  const R = rng(seed); c.fillStyle = col;
  const blds = []; let x = -12;
  while (x < W + 12) { const w = 24 + R() * 44, hh = h * (0.28 + R() * 0.5); blds.push([x, w, hh]); x += w + R() * 3; }
  blds.forEach(([bx, w, hh]) => c.fillRect(bx, base - hh, w, hh + 2));
  const dx = W * 0.27, dr = h * 0.26;
  c.fillRect(dx - dr, base - h * 0.62, dr * 2, h * 0.62); c.beginPath(); c.arc(dx, base - h * 0.62, dr, Math.PI, 0); c.fill();
  c.fillRect(dx - 2, base - h * 0.62 - dr - 16, 4, 16);
  [-1, 1].forEach(sd => { const mx = dx + sd * dr * 1.55; c.fillRect(mx - 6, base - h * 1.28, 12, h * 1.28); c.beginPath(); c.moveTo(mx - 8, base - h * 1.28); c.lineTo(mx, base - h * 1.46); c.lineTo(mx + 8, base - h * 1.28); c.fill(); c.fillRect(mx - 10, base - h * 1.02, 20, 5); });
  const tx = W * 0.75;
  c.fillRect(tx - 7, base - h * 1.4, 14, h * 1.4); c.beginPath(); c.ellipse(tx, base - h * 1.38, 24, 17, 0, 0, Math.PI * 2); c.fill(); c.fillRect(tx - 2, base - h * 1.7, 4, h * 0.3);
  c.fillStyle = 'rgba(247,220,133,.72)';
  blds.forEach(([bx, w, hh]) => { for (let yy = base - hh + 9; yy < base - 8; yy += 13) for (let xx = bx + 5; xx < bx + w - 6; xx += 10) if (R() < 0.26) c.fillRect(xx, yy, 4, 6); });
  c.fillStyle = 'rgba(255,90,90,.9)'; c.beginPath(); c.arc(tx, base - h * 1.7, 3, 0, Math.PI * 2); c.fill();
}
// رقم السنة بالذهبي مع لمعة (shine من 0 لـ 1 بالفيديو، أو -1 بدون)
const YEAR_CACHE = {};
function yearArt(Y, size) {
  const key = Y + ':' + size; if (YEAR_CACHE[key]) return YEAR_CACHE[key];
  const cv = document.createElement('canvas'), c = cv.getContext('2d'), pad = size * 0.35;
  c.font = `900 ${size}px TJF, Tajawal, sans-serif`;
  const w = c.measureText(String(Y)).width; cv.width = Math.ceil(w + pad * 2); cv.height = Math.ceil(size * 1.3 + pad * 2);
  c.font = `900 ${size}px TJF, Tajawal, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'ltr';
  const cx = cv.width / 2, cy = cv.height / 2;
  const g = c.createLinearGradient(0, cy - size * 0.5, 0, cy + size * 0.5); g.addColorStop(0, '#fff6d2'); g.addColorStop(0.42, NY.G1); g.addColorStop(0.58, NY.G2); g.addColorStop(1, NY.G3);
  c.fillStyle = g; c.fillText(String(Y), cx, cy);
  c.lineWidth = Math.max(1.5, size * 0.008); c.strokeStyle = 'rgba(255,250,230,.6)'; c.strokeText(String(Y), cx, cy);
  return (YEAR_CACHE[key] = cv);
}
function yearText(c, Y, cx, cy, size, shine = -1, glow = 1) {
  const art = yearArt(Y, size);
  c.save(); c.shadowColor = `rgba(232,185,35,${0.55 * glow})`; c.shadowBlur = size * 0.2; c.drawImage(art, cx - art.width / 2, cy - art.height / 2); c.restore();
  if (shine >= 0 && shine <= 1) {
    const tmp = yearText.tmp || (yearText.tmp = document.createElement('canvas')); tmp.width = art.width; tmp.height = art.height;
    const t = tmp.getContext('2d'); t.clearRect(0, 0, tmp.width, tmp.height); t.drawImage(art, 0, 0); t.globalCompositeOperation = 'source-atop';
    const bx = -tmp.width * 0.4 + tmp.width * 1.8 * shine, lg = t.createLinearGradient(bx - 60, 0, bx + 60, tmp.height * 0.3);
    lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(0.5, 'rgba(255,255,255,.85)'); lg.addColorStop(1, 'rgba(255,255,255,0)');
    t.fillStyle = lg; t.fillRect(0, 0, tmp.width, tmp.height); t.globalCompositeOperation = 'source-over';
    c.drawImage(tmp, cx - art.width / 2, cy - art.height / 2);
  }
}
// نجوم ذهبية معلّقة (بدل كرات الكريسماس)
function hangStar(c, X, len, r, col) {
  c.strokeStyle = NY.G2; c.lineWidth = 1.5; c.beginPath(); c.moveTo(X, 0); c.lineTo(X, len); c.stroke();
  starShape(c, X, len + r * 0.95, r, col);
  c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(X - r * 0.18, len + r * 0.7, r * 0.13, 0, Math.PI * 2); c.fill();
}
// قصاصات ملوّنة نازلة (بدل التلج)
function confettiFall(c, W, H, t, seed = 21, n = 60, y0 = 0) {
  const R = rng(seed), cols = ['#f7dc85', '#e8b923', '#ffffff', '#ff7a7a', '#ffc2cf'];
  c.save();
  for (let i = 0; i < n; i++) {
    const x0 = R() * W, v = 50 + R() * 60, y = y0 + ((R() * H + v * t) % (H + 30)) - 15, x = x0 + Math.sin(t * (1 + R()) + i) * 16, a = t * (2 + R() * 3) + i, w = 5 + R() * 6;
    c.fillStyle = cols[i % cols.length]; c.globalAlpha = 0.85; c.save(); c.translate(x, y); c.rotate(a); c.scale(1, Math.abs(Math.cos(a * 1.3)) * 0.8 + 0.2); c.fillRect(-w / 2, -2, w, 4); c.restore();
  }
  c.restore();
}
// شارة «جديد»: ختم ذهبي بقلبه دائرة حمراء
function newBadge(c, cx, cy, r, rot = 0) {
  c.save(); c.translate(cx, cy); c.rotate(rot);
  c.save(); c.shadowColor = 'rgba(60,20,10,.25)'; c.shadowBlur = r * 0.3; c.shadowOffsetY = r * 0.08;
  c.fillStyle = NY.G2; c.beginPath(); for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2, q = i % 2 ? r * 0.87 : r; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); c.fill(); c.restore();
  c.fillStyle = FR.RED; c.beginPath(); c.arc(0, 0, r * 0.75, 0, Math.PI * 2); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = Math.max(1, r * 0.035); c.setLineDash([r * 0.07, r * 0.06]); c.beginPath(); c.arc(0, 0, r * 0.65, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
  txt(c, 'جديد', 0, r * 0.03, r * 0.48, 900, '#fff', 'center');
  c.restore();
}
// عبارات تشجيعية بدل السعر (كل صنف إله عبارة مختلفة)
const NEW_CHEERS = [['تعالوا شوفوه', 'بالمايا هايبر ماركت'], ['وصل جديد لعندنا', 'لا يفوتكم'], ['شي جديد وحلو', 'تعالوا اكتشفوه'], ['جرّبوه قبل الكل', 'بالمايا هايبر ماركت'], ['بانتظاركم بالمايا', 'تعالوا شوفوا الجديد'], ['وصل هلّق', 'زورونا وشوفوه']];
const NEW_TAGS = ['زورونا', 'تعالوا', 'لا يفوتكم', 'جديد'];
const cheerIdx = it => { const t = String(it.barcode || it.name || ''); let h = 0; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0; return h; };
const cheerOf = it => NEW_CHEERS[cheerIdx(it) % NEW_CHEERS.length];
// سطر السعر لصنف جديد (سعر واحد بدون شطب)
function newPriceRow(c, it, xl, xr, py, s) {
  const ch = it.price > 0 ? ['وصل حديثاً', 'بالمايا هايبر ماركت'] : cheerOf(it), tagT = NEW_TAGS[cheerIdx(it) % NEW_TAGS.length];
  txt(c, ch[0], xr, py - 9 * s, 13 * s, 800, FR.RED, 'right', xr - xl - 90 * s);
  txt(c, ch[1], xr, py + 10 * s, 11 * s, 500, FR.GRAY, 'right', xr - xl - 90 * s);
  if (!(it.price > 0)) { const t = tagT, ps = 16 * s, tagW = tw(c, t, ps, 900) + 30 * s, tagH = 34 * s, ty = py - tagH / 2 + 1; c.fillStyle = FR.RED; rr(c, xl, ty, tagW, tagH, 9 * s); c.fill(); txt(c, t, xl + tagW / 2, ty + tagH / 2 + 1, ps, 900, '#fff', 'center'); return; }
  const ps = 24 * s, cs = 11 * s, nw = tw(c, num(it.price), ps, 900), tagW = nw + tw(c, 'د.ع', cs, 700) + 28 * s, tagH = 36 * s, ty = py - tagH / 2 + 1;
  c.fillStyle = FR.RED; rr(c, xl, ty, tagW, tagH, 9 * s); c.fill();
  txt(c, num(it.price), xl + tagW - 11 * s, ty + tagH / 2 + 1, ps, 900, '#fff', 'right');
  txt(c, 'د.ع', xl + 10 * s, ty + tagH / 2 + 3 * s, cs, 700, '#fff', 'left');
}
// مشهد رأس السنة بمنطقة الصورة بالغلاف (ثابت)
function nyCoverScene(c, set, W, top, H) {
  const Y = nyYear(set), base = H, sky = base - top;
  [[W * 0.18, top + sky * 0.2, 95, NY_COLS[0], 0.72], [W * 0.82, top + sky * 0.14, 110, NY_COLS[2], 0.7], [W * 0.5, top + sky * 0.08, 70, NY_COLS[1], 0.78], [W * 0.1, top + sky * 0.52, 60, NY_COLS[4], 0.75], [W * 0.9, top + sky * 0.5, 70, NY_COLS[3], 0.72]]
    .forEach(([x, y, r, col, p], i) => burst(c, x, y, r, col, p, 34, 7 + i));
  yearText(c, Y, W / 2, top + sky * 0.46, Math.min(230, sky * 0.42));
  confetti(c, W, top + sky * 0.2, top + sky * 0.75, 40, 5);
  skyline(c, W, base, Math.min(150, sky * 0.26), 4);
}

/* ---------------- استلام الأصناف الجديدة: باركود + صورة بخلفية بيضاء (بدون أسعار) ---------------- */
const canRecv = () => can('recv') || can('offers');

// شيل الخلفية على التلفون نفسه: نموذج U²-Net الصغير (Apache-2.0) عبر ONNX Runtime Web (MIT). بينزل مرة وحدة وبينحفظ.
let BGM = null;
function bgModel() {
  if (!BGM) BGM = (async () => {
    const base = new URL('./', location.href).href;
    const chk = await fetch(base + 'u2netp.onnx', { method: 'HEAD', cache: 'no-store' }).catch(() => null);
    if (chk && chk.status === 404) throw new Error('MISSING');
    const ort = await import('./ort.wasm.min.mjs');
    ort.env.wasm.wasmPaths = base;
    ort.env.wasm.numThreads = 1;
    const sess = await ort.InferenceSession.create(base + 'u2netp.onnx', { executionProviders: ['wasm'], graphOptimizationLevel: 'all' });
    return { ort, sess };
  })().catch(e => { BGM = null; throw e; });
  return BGM;
}
const nextFrame = () => new Promise(r => requestAnimationFrame(() => setTimeout(r, 30)));
async function fileCanvas(file, max = 2000) {
  let src;
  try { src = await createImageBitmap(file, { imageOrientation: 'from-image' }); }
  catch (e) { const url = URL.createObjectURL(file); try { src = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; }); } finally { setTimeout(() => URL.revokeObjectURL(url), 3000); } }
  const w0 = src.width || src.naturalWidth, h0 = src.height || src.naturalHeight, k = Math.min(1, max / Math.max(w0, h0));
  const cv = document.createElement('canvas'); cv.width = Math.round(w0 * k); cv.height = Math.round(h0 * k);
  const c = cv.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(src, 0, 0, cv.width, cv.height); src.close?.();
  return cv;
}
function encodeUnder(cv, maxLen = 520000) {
  const fmt = WEBP_OK() ? 'image/webp' : 'image/jpeg'; let q = 0.92, out = '';
  for (let t = 0; t < 9; t++) { out = cv.toDataURL(fmt, q); if (out.length < maxLen) break; q -= 0.07; }
  return out;
}
// الصورة الأصلية كاملة داخل مربع أبيض (بدون قص)
function padSquare(cv, S2 = 1080) {
  const o = document.createElement('canvas'); o.width = o.height = S2; const c = o.getContext('2d');
  c.fillStyle = '#fff'; c.fillRect(0, 0, S2, S2); const k = Math.min(S2 / cv.width, S2 / cv.height) * 0.94;
  c.imageSmoothingQuality = 'high'; c.drawImage(cv, (S2 - cv.width * k) / 2, (S2 - cv.height * k) / 2, cv.width * k, cv.height * k); return o;
}
// شغّل النموذج على جزء من الصورة: بيرجع قناع 320×320 (0..1) وبكسلات الجزء
async function bgMaskAt(cv, sx, sy, sw, sh) {
  const { ort, sess } = await bgModel(), N = 320;
  const t = document.createElement('canvas'); t.width = t.height = N; const tc = t.getContext('2d', { willReadFrequently: true });
  tc.imageSmoothingQuality = 'high'; tc.drawImage(cv, sx, sy, sw, sh, 0, 0, N, N); const px = tc.getImageData(0, 0, N, N).data;
  let mx = 1; for (let i = 0; i < px.length; i += 4) mx = Math.max(mx, px[i], px[i + 1], px[i + 2]);
  const MEAN = [0.485, 0.456, 0.406], SD = [0.229, 0.224, 0.225], NN = N * N, data = new Float32Array(3 * NN);
  for (let p = 0, i = 0; p < NN; p++, i += 4) for (let ch = 0; ch < 3; ch++) data[ch * NN + p] = (px[i + ch] / mx - MEAN[ch]) / SD[ch];
  const out = await sess.run({ [sess.inputNames[0]]: new ort.Tensor('float32', data, [1, 3, N, N]) });
  const m = out[sess.outputNames[0]].data; let lo = Infinity, hi = -Infinity;
  for (let i = 0; i < NN; i++) { if (m[i] < lo) lo = m[i]; if (m[i] > hi) hi = m[i]; }
  const a = new Float32Array(NN); for (let i = 0; i < NN; i++) a[i] = Math.max(0, Math.min(1, ((m[i] - lo) / (hi - lo + 1e-8) - 0.12) / 0.7));
  return { a, px, N };
}
// القطع الكبيرة بس + سدّ الفراغات اللي جوّا الصنف (الأبيض اللي عالعلبة ما بينشال)
function bgCleanMask(hard, N) {
  const NN = N * N, lab = new Int32Array(NN), sizes = [0]; let n = 0;
  const st = new Int32Array(NN);
  for (let p = 0; p < NN; p++) {
    if (!hard[p] || lab[p]) continue; n++; let top = 0, cnt = 0; st[top++] = p; lab[p] = n;
    while (top) { const q = st[--top]; cnt++; const x = q % N, y = (q / N) | 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= N || yy >= N) continue; const r = yy * N + xx; if (hard[r] && !lab[r]) { lab[r] = n; st[top++] = r; } } }
    sizes.push(cnt);
  }
  if (!n) return null;
  const big = Math.max(...sizes.slice(1)), keep = new Uint8Array(NN);
  for (let p = 0; p < NN; p++) if (lab[p] && sizes[lab[p]] >= big * 0.06) keep[p] = 1;
  // الفراغ يلي ما بيوصل لطرف الصورة بيصير من الصنف
  const out = new Uint8Array(NN); let top = 0; const seen = new Uint8Array(NN);
  for (let i = 0; i < N; i++) for (const p of [i, (N - 1) * N + i, i * N, i * N + N - 1]) if (!keep[p] && !seen[p]) { seen[p] = 1; st[top++] = p; }
  while (top) { const q = st[--top], x = q % N, y = (q / N) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= N || yy >= N) continue; const r = yy * N + xx; if (!keep[r] && !seen[r]) { seen[r] = 1; st[top++] = r; } } }
  for (let p = 0; p < NN; p++) out[p] = seen[p] ? 0 : 1;
  return out;
}
// بيرجع مربع 1080 أبيض والصنف بالنص (بلا خيال)، أو null إذا ما لقى صنف واضح
async function cutOutWhite(cv) {
  const W = cv.width, H = cv.height;
  // 1) مرة على كل الصورة لنعرف وين الصنف
  const r1 = await bgMaskAt(cv, 0, 0, W, H), N = r1.N; let x0 = N, y0 = N, x1 = -1, y1 = -1, on = 0;
  for (let p = 0; p < N * N; p++) if (r1.a[p] > 0.5) { on++; const x = p % N, y = (p / N) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (on < N * N * 0.01) return null;
  // 2) مرة تانية على الصنف بس (أدق، والورق حواليه بيصير خلفية)
  let cx0 = x0 / N * W, cy0 = y0 / N * H, cw = (x1 - x0 + 1) / N * W, ch = (y1 - y0 + 1) / N * H;
  const mgx = cw * 0.12 + 12, mgy = ch * 0.12 + 12; cx0 = Math.max(0, cx0 - mgx); cy0 = Math.max(0, cy0 - mgy);
  cw = Math.min(W - cx0, cw + 2 * mgx); ch = Math.min(H - cy0, ch + 2 * mgy);
  const { a, px } = await bgMaskAt(cv, cx0, cy0, cw, ch), NN = N * N;
  // لون الورق/الطاولة من البكسلات اللي أكيد خلفية
  const L = new Float32Array(NN), C1 = new Float32Array(NN), C2 = new Float32Array(NN), hist = [new Uint32Array(256), new Uint32Array(256), new Uint32Array(256)]; let nb = 0;
  for (let p = 0, i = 0; p < NN; p++, i += 4) { const r = px[i], g = px[i + 1], b = px[i + 2]; L[p] = (r + g + b) / 3; C1[p] = r - g; C2[p] = (r + g) / 2 - b; if (a[p] < 0.05) { hist[0][r]++; hist[1][g]++; hist[2][b]++; nb++; } }
  const med = hh => { let c = 0; for (let v = 0; v < 256; v++) { c += hh[v]; if (c >= nb / 2) return v; } return 255; };
  const hard = new Uint8Array(NN);
  if (nb > NN * 0.05) {
    const pr = med(hist[0]), pg = med(hist[1]), pb = med(hist[2]), pL = (pr + pg + pb) / 3, p1 = pr - pg, p2 = (pr + pg) / 2 - pb;
    // بُعد كل بكسل عن برّا الصنف: الخيال بيكون عالأطراف بس، مش بنص الصنف
    const dist = new Uint16Array(NN).fill(65535), q = new Int32Array(NN); let qh = 0, qt = 0; const D = Math.max(6, Math.round(N * 0.07));
    for (let p = 0; p < NN; p++) if (a[p] <= 0.5) { dist[p] = 0; q[qt++] = p; }
    while (qh < qt) { const c = q[qh++], d = dist[c] + 1; if (d > D) continue; const x = c % N;
      for (const r of [c - 1, c + 1, c - N, c + N]) { if (r < 0 || r >= NN || (r === c - 1 && x === 0) || (r === c + 1 && x === N - 1)) continue; if (dist[r] > d) { dist[r] = d; q[qt++] = r; } } }
    for (let p = 0; p < NN; p++) {
      if (a[p] <= 0.5) continue; const x = p % N, y = (p / N) | 0;
      // الخيال: عالطرف، رمادي أغمق شوي من الورق (مش أسود)، بنفس لونه، وناعم بلا كتابة ولا حواف
      let gr = 0; if (x > 0 && y > 0 && x < N - 1 && y < N - 1) gr = Math.abs(L[p + 1] - L[p - 1]) + Math.abs(L[p + N] - L[p - N]);
      const shadow = dist[p] <= D && Math.abs(C1[p] - p1) + Math.abs(C2[p] - p2) < 16 && L[p] < pL - 6 && L[p] > pL * 0.55 && gr < 22;
      if (!shadow) hard[p] = 1;
    }
  } else for (let p = 0; p < NN; p++) hard[p] = a[p] > 0.5 ? 1 : 0;
  const keep = bgCleanMask(hard, N); if (!keep) return null;
  const t = document.createElement('canvas'); t.width = t.height = N; const tc = t.getContext('2d'); const mask = tc.createImageData(N, N);
  let bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  for (let p = 0; p < NN; p++) if (keep[p]) { mask.data[p * 4 + 3] = 255; const x = p % N, y = (p / N) | 0; if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
  tc.putImageData(mask, 0, 0);
  const cut = document.createElement('canvas'); cut.width = Math.round(cw); cut.height = Math.round(ch);
  const cc = cut.getContext('2d'); cc.drawImage(cv, cx0, cy0, cw, ch, 0, 0, cut.width, cut.height);
  cc.globalCompositeOperation = 'destination-in'; cc.imageSmoothingEnabled = true; cc.imageSmoothingQuality = 'high'; cc.drawImage(t, 0, 0, cut.width, cut.height);
  const bx = bx0 / N * cut.width, by = by0 / N * cut.height, bw = (bx1 - bx0 + 1) / N * cut.width, bh = (by1 - by0 + 1) / N * cut.height;
  const S2 = 1080, o = document.createElement('canvas'); o.width = o.height = S2; const oc = o.getContext('2d');
  oc.fillStyle = '#fff'; oc.fillRect(0, 0, S2, S2);
  const k = Math.min(S2 * 0.86 / bw, S2 * 0.86 / bh, 2.2), dx = S2 / 2 - (bx + bw / 2) * k, dy = S2 / 2 - (by + bh / 2) * k;
  oc.imageSmoothingQuality = 'high'; oc.drawImage(cut, dx, dy, cut.width * k, cut.height * k);
  return o;
}

/* ---------- اسم الصنف لحاله: من أصنافكم ← من العروض السابقة ← قاعدة Open Food Facts المجانية ← من الكتابة بالصورة ---------- */
const NAME_CACHE = {};
async function nameFromCatalog(bc) {
  try {
    if (!S.cat && typeof startCatalog === 'function') startCatalog();
    if (!S.cat) return '';
    await Promise.race([S.cat.ensureAll(), sleep(7000)]);
    const it = S.cat.byBarcode(bc); return it ? it.name || '' : '';
  } catch (e) { return ''; }
}
async function nameFromOFF(bc) {
  if (!/^\d{8,14}$/.test(bc)) return '';
  try {
    const ac = new AbortController(), t = setTimeout(() => ac.abort(), 6000);
    const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${bc}.json?fields=product_name_ar,product_name,product_name_en,brands&app_name=AL-MAYA&app_version=17`, { signal: ac.signal });
    clearTimeout(t); if (!r.ok) return '';
    const j = await r.json(), p = j && j.product; if (!p || j.status === 0) return '';
    let n = (p.product_name_ar || p.product_name || p.product_name_en || '').trim(); const br = String(p.brands || '').split(',')[0].trim();
    if (n && br && !n.toLowerCase().includes(br.toLowerCase())) n = `${n} ${br}`;
    return n.slice(0, 80);
  } catch (e) { return ''; }
}
async function nameForBarcode(bc) {
  if (NAME_CACHE[bc]) return NAME_CACHE[bc];
  let n = await nameFromCatalog(bc), src = 'cat';
  if (!n && can('offers')) { try { const d = await getDoc(doc(db, 'offerProducts', bc)); n = d.exists() ? d.data().name || '' : ''; src = 'off-old'; } catch (e) {} }
  if (!n) { n = await nameFromOFF(bc); src = 'off'; }
  return n ? (NAME_CACHE[bc] = { n, src }) : null;
}
// قراءة الكتابة من الصورة على التلفون نفسه (Tesseract.js، Apache-2.0). الملفات بجذر الموقع وبتنزل مرة وحدة
let OCRW = null;
function ocrWorker() {
  if (!OCRW) OCRW = (async () => {
    const base = new URL('./', location.href).href;
    const chk = await fetch(base + 'eng.traineddata.gz', { method: 'HEAD', cache: 'no-store' }).catch(() => null);
    if (chk && chk.status === 404) throw new Error('OCR_MISSING');
    const T = await import('./tesseract.esm.min.js');
    const w = await (T.default || T).createWorker('eng', 1, { workerPath: base + 'worker.min.js', corePath: base, langPath: base, gzip: true, workerBlobURL: false });
    await w.setParameters({ tessedit_pageseg_mode: '11', user_defined_dpi: '300' }); return w;
  })().catch(e => { OCRW = null; throw e; });
  return OCRW;
}
async function namesFromPhoto(cv) {
  const w = await ocrWorker(), k = Math.min(1.5, 1800 / Math.max(cv.width, cv.height));
  const prep = inv => { const c2 = document.createElement('canvas'); c2.width = Math.round(cv.width * k); c2.height = Math.round(cv.height * k); const x = c2.getContext('2d'); x.filter = `grayscale(1) contrast(1.6)${inv ? ' invert(1)' : ''}`; x.drawImage(cv, 0, 0, c2.width, c2.height); return c2; };
  const clean = t => String(t || '').replace(/[^\u0600-\u06FFa-zA-Z0-9 %.\-]/g, ' ').replace(/\s+/g, ' ').trim();
  const lines = [];
  for (const inv of [false, true]) {
    const { data } = await w.recognize(prep(inv), {}, { blocks: true, text: true });
    (data.blocks || []).forEach(b => (b.paragraphs || []).forEach(p => (p.lines || []).forEach(l => lines.push({ t: clean(l.text), h: l.bbox ? l.bbox.y1 - l.bbox.y0 : 0, c: l.confidence || 0 }))));
  }
  const seen = new Set(), out = [];
  lines.filter(l => { const letters = l.t.replace(/[^\u0600-\u06FFa-zA-Z]/g, '').length; return letters >= 3 && letters / Math.max(1, l.t.replace(/ /g, '').length) >= 0.6 && l.t.length <= 40 && l.c >= 70; })
    .sort((a, b) => b.h * b.c - a.h * a.c)
    .forEach(l => { const key = l.t.toLowerCase(); if (!seen.has(key)) { seen.add(key); out.push(l.t); } });
  return out.slice(0, 4);
}

/* ---------- الفرز: كل صنف بقسمه، وجوّا القسم المتشابه بالشكل بيجي جنب بعضه ---------- */
// لون الصنف الغالب: إذا ما لقينا ماركة، المتشابه بالشكل بيجي جنب بعضه
function hueGroup(cv) {
  const N = 40, t = document.createElement('canvas'); t.width = t.height = N; const c = t.getContext('2d', { willReadFrequently: true }); c.drawImage(cv, 0, 0, N, N);
  const d = c.getImageData(0, 0, N, N).data; let sx = 0, sy = 0, n = 0, dark = 0, tot = 0;
  for (let i = 0; i < d.length; i += 4) { const r = d[i], g = d[i + 1], b = d[i + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b); if (mn > 235) continue; tot++; if (mx < 60) dark++; if (mx - mn < 40) continue;
    let h = mx === r ? (g - b) / (mx - mn) : mx === g ? 2 + (b - r) / (mx - mn) : 4 + (r - g) / (mx - mn); h = h * 60 * Math.PI / 180; sx += Math.cos(h); sy += Math.sin(h); n++; }
  if (tot && dark / tot > 0.45) return 'HDK';
  if (n < 20) return 'HNT';
  const h = (Math.atan2(sy, sx) * 180 / Math.PI + 360) % 360; return 'H' + String(Math.round(h / 30) % 12).padStart(2, '0');
}
// القسم من اسم الملف (الصور الجاهزة اللي بتجي من برا: 01-sweets-003.jpg)
const secFromName = n => { const m = /(?:^|[^a-z])(meat|veg|deli|nuts|sweets|breakfast|coffee|milk|sauces|canned|food|clean)(?:[^a-z]|$)/i.exec(String(n || '')); return m ? m[1].toLowerCase() : ''; };
// آخر قسم اخترته بيضل محفوظ: بتختار «الحلويات» مرة وبتصوّر كل الحلويات ورا بعض
const lastRecvSec = () => { try { const v = localStorage.getItem('almaya-recv-sec'); return OSEC_MAP[v] ? v : 'food'; } catch (e) { return 'food'; } };
const keepRecvSec = v => { try { localStorage.setItem('almaya-recv-sec', v); } catch (e) {} };

/* ---------- الدفعة اللي بينضاف عليها الاستلام: آخر دفعة «وصلنا جديد»، أو دفعة جديدة بلا تواريخ ---------- */
async function recvBatchId(want) {
  if (want) return want;
  if (S.recvSet && Date.now() - S.recvSetAt < 60000) return S.recvSet;
  let id = null;
  try { const r = rowsOf(await getDocs(query(collection(db, 'newSets'), orderBy('createdAt', 'desc'), limit(1)))); id = r[0]?.id; } catch (e) {}
  if (!id) { const ref = doc(collection(db, 'newSets')); await setDoc(ref, { kind: 'new', name: 'وصلنا جديد', from: '', to: '', theme: 'auto', showLogo: true, label: '', sub: '', count: 0, createdBy: S.user.uid, createdByName: S.profile.name || '', createdAt: serverTimestamp() }); id = ref.id; }
  S.recvSet = id; S.recvSetAt = Date.now(); return id;
}

/* ---------- نموذج الاستلام (بدون أسعار) ---------- */
function recvSheet(v, keep, setId, item) {
  const edit = !!item;
  const s = sheet(`${sheetHead(edit ? 'تعديل الصنف' : 'إضافة صنف جديد')}<form id="fRV" novalidate>
    <p class="mute" style="margin:-4px 0 12px;font-size:13px">${edit ? 'فيك تصوّره من جديد (بتصير الصورة على أبيض) أو تغيّر قسمه أو تحذفه.' : 'صوّر الصنف وامسح الكود. البرنامج بيحط الصورة على أبيض وبيجيب الاسم لحاله. بلا أسعار.'}</p>
    <label class="f" ${edit ? 'hidden' : ''}><span>الباركود</span><div class="row" style="gap:8px"><input class="in ltr" name="bc" inputmode="numeric" autocomplete="off" placeholder="${edit ? (item.nobc ? 'بدون كود' : '') : 'امسحه بالكاميرا أو اكتبه'}" value="${esc(item?.nobc ? '' : item?.barcode || '')}" ${edit ? 'readonly' : ''}>${edit ? '' : `<button type="button" class="icon-btn" id="rvScan" aria-label="مسح الباركود">${ic('camera')}</button>`}</div></label>
    <div id="rvHint"></div>
    <div class="rvph" id="rvPh" role="button" tabindex="0"><span class="rvempty">${ic('camera')}<b>صوّر الصنف</b><small>حطّه على طاولة وصوّره من قدّام، لحاله بالصورة</small></span></div>
    <div class="chips rvmode" id="rvMode" hidden><button type="button" class="chip pick on" data-m="w">خلفية بيضاء</button><button type="button" class="chip pick" data-m="o">الصورة الأصلية</button><button type="button" class="chip" data-m="r">${ic('camera')} صوّر من جديد</button></div>
    <input type="file" id="rvFile" class="hide" accept="image/*" capture="environment">
    ${edit ? `<div class="row" style="gap:8px;margin-top:8px"><button type="button" class="btn line" id="rvRot" style="flex:1">↻ تدوير الصورة</button><button type="button" class="btn line" id="rvRot2" style="flex:1">↺ تدوير بالعكس</button></div>` : ''}
    <label class="f" style="margin-top:12px" ${edit ? 'hidden' : ''}><span>اسم الصنف <small class="nmsrc" id="rvSrc"></small></span><input class="in" name="nm" maxlength="80" placeholder="بيطلع لحاله بعد الكود والصورة" value="${esc(item?.name || '')}"></label>
    <div class="chips nmsug" id="rvSug" hidden></div>
    <p class="fsec" style="margin:4px 0 6px;font-size:13px">القسم</p>
    <div class="chips" id="rvSec">${OSEC.map(x => `<button type="button" class="chip pick ${x[0] === (item?.sec || keep?.sec || 'food') ? 'on' : ''}" data-sec="${x[0]}">${x[1]}</button>`).join('')}</div>
    <div class="err" id="rvErr"></div>
    <button class="btn full" id="rvSave" style="margin-top:12px">${ic('check')} ${edit ? 'حفظ' : 'حفظ والصنف التالي'}</button>
    ${edit && can('offers') ? `<button type="button" class="btn line full" id="rvDel" style="margin-top:8px;color:var(--red)">${ic('trash')} حذف من «وصلنا جديد»</button>` : ''}
    ${edit ? '' : '<p class="offnote" dir="ltr">Product names: Open Food Facts (ODbL)</p>'}</form>`);
  const f = s.el.querySelector('#fRV'), q = id => s.el.querySelector('#' + id);
  let sec = item?.sec || keep?.sec || 'food', white = null, orig = null, mode = 'w', busy = false, prev = edit ? item : null, lastCv = null, nameBusy = false, userTyped = edit && !!item.name;
  if (edit && item.imgV) { q('rvPh').innerHTML = `<span data-oimg="${esc(item.barcode)}" data-v="${esc(item.imgV)}"><span class="spin"></span></span>`; offerThumbs(q('rvPh')); }
  f.nm.addEventListener('input', () => { userTyped = !!f.nm.value.trim(); q('rvSrc').textContent = ''; });
  const setName = (n, src) => { if (!n || userTyped) return; f.nm.value = n; q('rvSrc').textContent = { cat: '· من أصنافكم', 'off-old': '· من العروض السابقة', off: '· من قاعدة المنتجات', ocr: '· من الصورة' }[src] || ''; };
  let nameAgain = false;
  async function autoName() {
    if (userTyped) return; if (nameBusy) { nameAgain = true; return; }
    const bc = latin(f.bc.value).trim(); nameAgain = false;
    nameBusy = true; q('rvSrc').textContent = '· عم دوّر على الاسم…';
    try {
      if (okBarcode(bc)) { const r = await nameForBarcode(bc); if (r) { setName(r.n, r.src); return; } }
      if (lastCv) { q('rvSrc').textContent = '· عم اقرا الكتابة بالصورة…'; const c = await namesFromPhoto(lastCv);
        if (c.length) { setName(c[0], 'ocr'); q('rvSug').hidden = c.length < 2; q('rvSug').innerHTML = c.map(t => `<button type="button" class="chip" data-n="${esc(t)}">${esc(t)}</button>`).join(''); } }
    } catch (e) { console.warn('name', e); }
    finally { nameBusy = false; if (nameAgain && !f.nm.value.trim()) { autoName(); return; } if (q('rvSrc').textContent.includes('…')) q('rvSrc').textContent = f.nm.value ? '' : '· ما لقيت الاسم، اكتبه إذا بدك'; }
  }
  q('rvSug').onclick = e => { const b = e.target.closest('[data-n]'); if (!b) return; f.nm.value = b.dataset.n; userTyped = true; q('rvSrc').textContent = '· من الصورة'; };
  const show = () => {
    const src = mode === 'w' && white ? white : orig; if (src) q('rvPh').innerHTML = `<img src="${src}" alt="">`;
    q('rvMode').hidden = !orig; q('rvMode').querySelector('[data-m=w]').disabled = !white;
    q('rvMode').querySelectorAll('[data-m=w],[data-m=o]').forEach(b => b.classList.toggle('on', b.dataset.m === (white ? mode : 'o')));
  };
  q('rvSec').onclick = e => { const b = e.target.closest('[data-sec]'); if (!b) return; sec = b.dataset.sec; q('rvSec').querySelectorAll('[data-sec]').forEach(x => x.classList.toggle('on', x === b)); };
  // الصنف المقلوب أو النايم: كل كبسة بتلفّه ربع دورة، وبينحفظ لما تكبس «حفظ»
  const rotate = async dir => {
    const el = q('rvPh').querySelector('img'); if (!el || busy) return;
    if (!el.complete) await new Promise(r => { el.onload = r; el.onerror = r; });
    const S2 = Math.max(el.naturalWidth, el.naturalHeight) || 1080, o = document.createElement('canvas'); o.width = o.height = S2; const c = o.getContext('2d');
    c.fillStyle = '#fff'; c.fillRect(0, 0, S2, S2); c.translate(S2 / 2, S2 / 2); c.rotate(dir * Math.PI / 2); c.imageSmoothingQuality = 'high';
    c.drawImage(el, -el.naturalWidth / 2, -el.naturalHeight / 2);
    white = encodeUnder(o); orig = white; mode = 'w'; show(); q('rvMode').hidden = true;
  };
  q('rvRot') && (q('rvRot').onclick = () => rotate(1)); q('rvRot2') && (q('rvRot2').onclick = () => rotate(-1));
  const pick = () => { if (!busy) q('rvFile').click(); };
  q('rvPh').onclick = pick; q('rvPh').onkeydown = e => { if (e.key === 'Enter') pick(); };
  q('rvMode').onclick = e => { const b = e.target.closest('[data-m]'); if (!b || b.disabled) return; if (b.dataset.m === 'r') return pick(); mode = b.dataset.m; show(); };
  q('rvFile').onchange = async () => {
    const fl = q('rvFile').files[0]; q('rvFile').value = ''; if (!fl) return;
    busy = true; white = null; orig = null; q('rvSave').disabled = true;
    try {
      const cv = await fileCanvas(fl); lastCv = cv; orig = encodeUnder(padSquare(cv)); mode = 'w';
      q('rvPh').innerHTML = `<img src="${orig}" alt=""><span class="rvbusy"><span class="spin"></span><b>عم شيل الخلفية…</b><small>أول مرة بس بتاخد وقت أطول</small></span>`;
      q('rvMode').hidden = true; await nextFrame();
      try { const o = await cutOutWhite(cv); if (o) white = encodeUnder(o); else { mode = 'o'; toast('ما قدرت أفرز الصنف عن الخلفية. صوّره لحاله أو خلّي الأصلية', 'bad'); } }
      catch (e) { mode = 'o'; console.warn('bg', e); toast(bgWhy(e), 'bad'); }
      show(); if (!f.nm.value.trim()) autoName();
    } catch (e) { toast('تعذّرت قراءة الصورة', 'bad'); q('rvPh').innerHTML = `<span class="rvempty">${ic('camera')}<b>صوّر الصنف</b><small>جرّب مرة تانية</small></span>`; }
    busy = false; q('rvSave').disabled = false;
  };
  let scanStream = null, scanTimer = 0;
  function stopScan() { clearInterval(scanTimer); if (scanStream) scanStream.getTracks().forEach(t => t.stop()); scanStream = null; s.el.querySelector('.scanbox')?.remove(); }
  q('rvScan') && (q('rvScan').onclick = async () => {
    if (scanStream) return stopScan();
    try {
      const det = await getDetector();
      scanStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } } });
      const box = document.createElement('div'); box.className = 'scanbox'; box.innerHTML = '<video playsinline muted></video><span>وجّه الكاميرا نحو الباركود</span>';
      q('rvHint').after(box); const vid = box.querySelector('video'); vid.srcObject = scanStream; await vid.play();
      let bz = false;
      scanTimer = setInterval(async () => { if (bz) return; bz = true; try { const c = await det(vid); if (c) { f.bc.value = latin(String(c)).trim(); stopScan(); beep(); check(); if (!orig) setTimeout(pick, 300); } } catch (e) {} bz = false; }, 220);
    } catch (e) { stopScan(); toast('لم نتمكن من فتح الكاميرا. اكتب الباركود يدوياً.', 'bad'); }
  });
  const origClose = s.close; s.close = () => { stopScan(); origClose(); };
  async function check() {
    if (edit) return;
    const bc = latin(f.bc.value).trim(); prev = null; q('rvHint').innerHTML = '';
    if (!okBarcode(bc)) return;
    try {
      const sid = await recvBatchId(setId), d = await getDoc(doc(db, 'newSets', sid, 'items', bc));
      if (d.exists()) { prev = d.data(); q('rvHint').innerHTML = `<div class="ohint">هالصنف موجود على «وصلنا جديد»${prev.name ? ': <b>' + esc(prev.name) + '</b>' : ''}. الصورة الجديدة بتحل محل القديمة.</div>`;
        if (!f.nm.value && prev.name) { f.nm.value = prev.name; userTyped = true; } if (prev.sec) q('rvSec').querySelector(`[data-sec="${prev.sec}"]`)?.click(); }
    } catch (e) {}
    if (!f.nm.value.trim()) autoName();
  }
  f.bc.addEventListener('change', check); f.bc.addEventListener('blur', check);
  f.onsubmit = async e => {
    e.preventDefault(); const err = q('rvErr'); err.textContent = '';
    const bc = edit ? item.barcode : latin(f.bc.value).trim(), name = f.nm.value.trim().slice(0, 80);
    if (!okBarcode(bc)) return err.textContent = 'امسح الباركود أو اكتبه (أرقام أو حروف إنجليزية، 3 خانات على الأقل)';
    const img = mode === 'w' && white ? white : orig;
    if (!img && !(edit && item.imgV)) return err.textContent = 'صوّر الصنف أول';
    if (busy) return;
    q('rvSave').disabled = true;
    try {
      const sid = await recvBatchId(setId), imgV = img ? Date.now() : item.imgV, b = writeBatch(db);
      if (img) b.set(doc(db, 'offerImages', bc), { img, v: imgV, by: S.user.uid, at: serverTimestamp() });
      b.set(doc(db, 'newSets', sid, 'items', bc), { barcode: bc, ...(item?.nobc ? { nobc: true } : {}), name: name || (edit ? '' : prev?.name || ''), sec, unit: prev?.unit || 'قطعة', imgV, recv: true, by: edit ? item.by || S.user.uid : S.user.uid, byName: edit ? item.byName || '' : S.profile.name || '', addedAt: prev?.addedAt || Date.now(), updatedAt: serverTimestamp() }, { merge: true });
      b.update(doc(db, 'newSets', sid), { updatedAt: serverTimestamp() });
      await b.commit(); if (img) OIMG[bc + ':' + imgV] = img;
      toast(`انحفظ ${name || bc} على «وصلنا جديد» ✓`, 'good'); s.close(); if (!edit) recvSheet(v, { sec }, setId);
      if (S.tab === 'recv') VIEWS.recv(v, true);
    } catch (x) { err.textContent = errMsg(x); q('rvSave').disabled = false; }
  };
  q('rvDel')?.addEventListener('click', async () => {
    if (!(await ask(`حذف ${item.name || item.barcode} من «وصلنا جديد»؟`, 'حذف'))) return;
    try { await deleteDoc(doc(db, 'newSets', await recvBatchId(setId), 'items', item.barcode)); s.close(); toast('تم الحذف', 'good'); } catch (x) { toast(errMsg(x), 'bad'); }
  });
  if (!edit) setTimeout(() => f.bc.focus(), 250);
}

/* ---------- تبويب الموظف اللي بيستلم ---------- */
VIEWS.recv = async (v, soft) => {
  if (!canRecv()) return VIEWS.account(v);
  if (!soft || !v.querySelector('#rvList')) v.innerHTML = `<div class="page-h"><h2>استلام جديد</h2></div>
    <p class="mute" style="margin:-6px 0 12px">لما توصل بضاعة جديدة: صوّر الأصناف ورا بعض. كل صورة بتصير على خلفية بيضاء وبتنضاف لحالها على «وصلنا جديد».</p>
    <button class="btn full rvgo" id="rvGo">${ic('camera')} صوّر الأصناف</button>
    <button class="btn line full" id="rvBulk" style="margin-top:8px">${ic('image')} صور من المعرض</button>
    <p class="fsec" style="margin-top:18px">الأصناف على «وصلنا جديد» هلّق</p><div id="rvList"><div class="spin"></div></div>`;
  v.querySelector('#rvGo').onclick = () => burstCamera(v);
  v.querySelector('#rvBulk').onclick = () => bulkPhotos(v);
  let rows;
  try { const sid = await recvBatchId(); rows = rowsOf(await getDocs(collection(db, 'newSets', sid, 'items'))); }
  catch (e) { v.querySelector('#rvList').innerHTML = `<div class="empty">${esc(errMsg(e))}</div>`; return; }
  if (S.tab !== 'recv') return;
  rows.sort((a, b) => (b.addedAt || 0) - (a.addedAt || 0));
  v.querySelector('#rvList').innerHTML = rows.length ? `<div class="list">${rows.slice(0, 60).map(r => `<div class="item wtrow"><span class="wtimg" data-oimg="${esc(r.barcode)}" data-v="${esc(r.imgV || 0)}"></span>
      <span class="main"><span class="t">${esc(r.name || 'صنف جديد')}</span><span class="s ltr" style="text-align:right">${esc(r.nobc ? '' : r.barcode)}${r.byName ? ' · ' + esc(r.byName) : ''}</span></span></div>`).join('')}</div>`
    : `<div class="empty">${ic('camera')}<p style="font-weight:800;font-size:17px;margin:8px 0 4px;color:var(--ink)">ما في أصناف لهلّق</p>اضغط «استلام صنف» لتبلّش.</div>`;
  offerThumbs(v);
};

/* ---------- صنف من صورة بس: بتصير على أبيض وبتنحفظ على «وصلنا جديد» (بلا اسم ولا سعر) ---------- */
let BG_WARNED = false;
const bgWhy = e => e && e.message === 'MISSING' ? 'أداة الخلفية البيضاء مش مرفوعة على الموقع (ملف u2netp.onnx). ارفع ملفات التحديث.' : !navigator.onLine ? 'ما في نت لتنزل أداة الخلفية البيضاء أول مرة.' : 'ما زبطت أداة الخلفية البيضاء على هالجهاز: ' + String(e && e.message || e).slice(0, 80);
// إذا أطراف الصورة كلها بيضاء، يعني خلفيتها بيضاء من قبل: ما في داعي نعيد نشتغل عليها
function edgesWhite(cv) {
  const N = 64, t = document.createElement('canvas'); t.width = t.height = N; const c = t.getContext('2d', { willReadFrequently: true });
  c.drawImage(cv, 0, 0, N, N); const d = c.getImageData(0, 0, N, N).data; let w = 0, n = 0;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { if (x > 2 && x < N - 3 && y > 2 && y < N - 3) continue; const i = (y * N + x) * 4; n++; if (d[i] > 236 && d[i + 1] > 236 && d[i + 2] > 236) w++; }
  return w / n > 0.92;
}
async function saveWhiteItem(sid, cv, sec, i = 0, ready = false, fname = '') {
  let wc = null;
  if (ready || edgesWhite(cv)) wc = padSquare(cv);
  else try { wc = await cutOutWhite(cv); } catch (e) { console.warn('bg', e); if (!BG_WARNED) { BG_WARNED = true; toast(bgWhy(e), 'bad'); } }
  if (!wc) wc = padSquare(cv);
  const img = encodeUnder(wc);
  const fs = secFromName(fname), grp = fs ? '' : hueGroup(wc);
  if (fs) sec = fs;
  const key = 'IMG-' + (grp ? grp + '-' : '') + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 4).toUpperCase(), imgV = Date.now(), b = writeBatch(db);
  b.set(doc(db, 'offerImages', key), { img, v: imgV, by: S.user.uid, at: serverTimestamp() });
  b.set(doc(db, 'newSets', sid, 'items', key), { barcode: key, nobc: true, name: '', sec, unit: 'قطعة', imgV, recv: true, by: S.user.uid, byName: S.profile.name || '', addedAt: Date.now() + i, updatedAt: serverTimestamp() });
  b.update(doc(db, 'newSets', sid), { updatedAt: serverTimestamp() });
  await b.commit(); OIMG[key + ':' + imgV] = img; return img;
}

/* ---------- كاميرا ورا بعض: صوّر صنف ورا صنف، والشغل بيصير بالخلفية ---------- */
async function burstCamera(v, setId) {
  let stream = null, stop = false, sec = lastRecvSec(), shot = 0, done = 0, queue = [], working = false, sid = null;
  const s = sheet(`${sheetHead('صوّر ورا بعض')}<div class="bcam"><video playsinline muted autoplay></video><span class="bflash"></span><span class="bcount" id="bcC">0</span></div>
    <div class="chips" id="bcSec" style="margin-top:8px">${OSEC.map(x => `<button type="button" class="chip pick ${x[0] === sec ? 'on' : ''}" data-sec="${x[0]}">${x[1]}</button>`).join('')}</div>
    <div class="bcrow"><button type="button" class="bshut" id="bcShot" aria-label="صوّر"><span></span></button></div>
    <p class="mute" id="bcT" style="text-align:center;margin:0 0 6px;font-size:13px">اختار القسم فوق، وصوّر كل أصناف القسم ورا بعض. كل صورة بتتحط على أبيض لحالها.</p>
    <div class="bkgrid" id="bcG"></div>
    <button type="button" class="btn full" id="bcDone" style="margin-top:12px">${ic('check')} خلصت</button>`, () => { stop = true; if (stream) stream.getTracks().forEach(t => t.stop()); });
  const q = id => s.el.querySelector('#' + id), vid = s.el.querySelector('.bcam video');
  q('bcSec').onclick = e => { const b = e.target.closest('[data-sec]'); if (!b) return; sec = b.dataset.sec; keepRecvSec(sec); q('bcSec').querySelectorAll('[data-sec]').forEach(x => x.classList.toggle('on', x === b)); };
  const status = () => { q('bcC').textContent = shot; q('bcT').textContent = shot ? `صوّرت ${shot} · جاهز ${done}${queue.length || working ? ' · عم جهّز الباقي…' : ' ✓'}` : q('bcT').textContent; };
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 2560 }, height: { ideal: 1920 } }, audio: false });
    vid.srcObject = stream; await vid.play();
  } catch (e) { q('bcT').textContent = 'ما قدرت افتح الكاميرا. استعمل «صور كتير» واختار الصور من المعرض.'; q('bcShot').disabled = true; }
  try { sid = await recvBatchId(setId); } catch (e) { q('bcT').textContent = errMsg(e); return; }
  async function work() {
    if (working) return; working = true;
    while (queue.length && !stop) {
      const { cv, i, cell, sc } = queue.shift(); status();
      try { const img = await saveWhiteItem(sid, cv, sc, i); done++; cell.innerHTML = `<img src="${img}" alt="">`; } catch (e) { cell.innerHTML = '<small>ما انحفظت</small>'; console.warn('burst', e); toast('ما انحفظت الصورة: ' + errMsg(e), 'bad'); }
      status(); await nextFrame();
    }
    working = false; status();
  }
  q('bcShot').onclick = () => {
    if (!vid.videoWidth) return;
    const cv = document.createElement('canvas'), k = Math.min(1, 2000 / Math.max(vid.videoWidth, vid.videoHeight)); cv.width = Math.round(vid.videoWidth * k); cv.height = Math.round(vid.videoHeight * k);
    cv.getContext('2d').drawImage(vid, 0, 0, cv.width, cv.height);
    const cell = document.createElement('div'); cell.className = 'bkc'; cell.innerHTML = `<img src="${cv.toDataURL('image/jpeg', 0.5)}" alt="" style="opacity:.45"><span class="spin bkspin"></span>`; q('bcG').prepend(cell);
    s.el.querySelector('.bflash').classList.remove('on'); void s.el.offsetWidth; s.el.querySelector('.bflash').classList.add('on'); try { navigator.vibrate?.(30); } catch (e) {}
    queue.push({ cv, i: shot, cell, sc: sec }); shot++; status(); work();
  };
  q('bcDone').onclick = async () => {
    if (stream) stream.getTracks().forEach(t => t.stop()); stream = null; q('bcShot').disabled = true;
    if (queue.length || working) { q('bcT').textContent = 'لحظة، عم خلّص آخر الصور…'; while ((queue.length || working) && !stop) await sleep(300); }
    s.close(); toast(`انضاف ${done} صنف على «وصلنا جديد» ✓`, 'good');
    if (S.tab === 'recv') VIEWS.recv(v, true); else if (S.tab === 'arrivals' && !S.offerSet) VIEWS.arrivals(v);
  };
}

/* ---------- إضافة صور كتير مرة وحدة: كل صورة بتصير على أبيض وبتنضاف صنف (بلا أسماء ولا أسعار) ---------- */
function bulkPhotos(v, setId, ready = false) {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.multiple = true;
  inp.onchange = () => { const files = [...(inp.files || [])]; if (files.length) bulkRun(v, setId, files, ready); };
  inp.click();
}
async function bulkRun(v, setId, files, ready = false) {
  files = files.slice(0, 150).sort((a, b) => String(a.name).localeCompare(String(b.name), 'en', { numeric: true }));
  let stop = false, done = 0, sec = lastRecvSec();
  const s = sheet(`${sheetHead(ready ? 'إضافة صور جاهزة' : 'إضافة صور كتير')}<p class="mute" id="bkT" style="margin:-4px 0 8px">عم ضيف ${files.length} صورة… خلّي الصفحة مفتوحة.</p>
    <div class="bkbar"><span id="bkP"></span></div>
    <p class="fsec" style="margin:12px 0 6px;font-size:13px">القسم (الصور الجاهزة من برا بتاخد قسمها من اسمها لحالها، وفيك تغيّر قسم أي صنف بعدين)</p>
    <div class="chips" id="bkSec">${OSEC.map(x => `<button type="button" class="chip pick ${x[0] === sec ? 'on' : ''}" data-sec="${x[0]}">${x[1]}</button>`).join('')}</div>
    <div class="bkgrid" id="bkG">${files.map((f, i) => `<div class="bkc" data-i="${i}"><span class="spin"></span></div>`).join('')}</div>
    <button type="button" class="btn line full" id="bkStop" style="margin-top:12px">إيقاف</button>`, () => { stop = true; });
  const q = id => s.el.querySelector('#' + id);
  q('bkSec').onclick = e => { const b = e.target.closest('[data-sec]'); if (!b) return; sec = b.dataset.sec; keepRecvSec(sec); q('bkSec').querySelectorAll('[data-sec]').forEach(x => x.classList.toggle('on', x === b)); };
  q('bkStop').onclick = () => { if (stop || done + 0 >= files.length) return s.close(); stop = true; q('bkStop').textContent = 'تمام'; };
  let sid;
  try { sid = await recvBatchId(setId); } catch (e) { q('bkT').textContent = errMsg(e); return; }
  for (let i = 0; i < files.length && !stop; i++) {
    const cell = s.el.querySelector(`[data-i="${i}"]`);
    try {
      const cv = await fileCanvas(files[i]); const img = await saveWhiteItem(sid, cv, sec, i, ready, files[i].name); done++;
      if (cell) cell.innerHTML = `<img src="${img}" alt="">`;
    } catch (e) { if (cell) cell.innerHTML = `<small>ما انحفظت</small>`; console.warn('bulk', e); toast('ما انحفظت الصورة: ' + errMsg(e), 'bad'); }
    q('bkP').style.width = Math.round((i + 1) / files.length * 100) + '%';
    q('bkT').textContent = `جاهز ${done} من ${files.length}…`;
    await nextFrame();
  }
  q('bkT').textContent = stop && done < files.length ? `وقّفت: انضاف ${done} صنف على «وصلنا جديد».` : `خلصت ✓ انضاف ${done} صنف على «وصلنا جديد».`;
  q('bkStop').textContent = 'تمام'; q('bkStop').classList.remove('line'); stop = true;
  q('bkStop').onclick = () => { s.close(); if (S.tab === 'recv') VIEWS.recv(v, true); else if (S.tab === 'arrivals' && !S.offerSet) VIEWS.arrivals(v); };
  toast(`انضاف ${done} صنف ✓`, 'good');
}
/* ---------------- view: all orders ---------------- */
VIEWS.orders = async (v, soft) => {
  if (!can('orders')) return VIEWS.account(v);
  S.ordersDate = S.ordersDate || dayKey();
  if (!soft) {
    v.innerHTML = `<div class="page-h"><h2>الفواتير</h2></div>
    <div class="filters"><input class="in" type="date" id="oD" value="${esc(S.ordersDate)}" max="${dayKey()}"><select class="in" id="oW"><option value="">جميع المجهّزين</option></select><select class="in" id="oC" style="grid-column:1/-1"><option value="">جميع السوّاقين</option></select></div>
    <div class="search">${ic('search')}<input class="in" id="oQ" placeholder="ابحث باسم الزبون أو رقمه أو السوّاق"></div><div id="oBody"><div class="spin"></div></div>`;
    const sel = v.querySelector('#oW');
    loadUsers().then(us => {
      Object.values(us).filter(u => !u.deleted).forEach(u => { const o = document.createElement('option'); o.value = u.id; o.textContent = u.name; sel.appendChild(o); });
      if (S.ordersDriver) sel.value = S.ordersDriver;
    });
    v.querySelector('#oD').onchange = e => { S.ordersDate = e.target.value || dayKey(); VIEWS.orders(v, true); };
    sel.onchange = () => { S.ordersDriver = sel.value; S.ordersDraw && S.ordersDraw(); };
    v.querySelector('#oQ').oninput = () => S.ordersDraw && S.ordersDraw();
    v.querySelector('#oC').onchange = e => { S.ordersCourier = e.target.value; S.ordersDraw && S.ordersDraw(); };
  }
  const body = v.querySelector('#oBody');
  let rows;
  if (S.ordersDate === dayKey() && S.allToday) rows = S.allToday;
  else {
    body.innerHTML = '<div class="spin"></div>';
    try { rows = rowsOf(await getDocs(query(collection(db, 'orders'), where('day', '==', S.ordersDate)))); }
    catch (e) { body.innerHTML = `<div class="empty">${esc(errMsg(e))}</div>`; return; }
  }
  S.refresh = () => VIEWS.orders(v, true);
  const all = rows.slice().sort((a, b) => tsOf(b) - tsOf(a));
  S.ordersShown = all;
  const cSel = v.querySelector('#oC'), keepC = S.ordersCourier || '';
  cSel.innerHTML = '<option value="">جميع السوّاقين</option>' + [...new Set([...courierList(), ...all.map(o => o.courier).filter(Boolean)])].map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('');
  cSel.value = keepC;
  function draw() {
    const qv = normPhone(v.querySelector('#oQ').value), qt = v.querySelector('#oQ').value.trim();
    const w = v.querySelector('#oW').value, cr = v.querySelector('#oC').value;
    const shown = S.ordersShown = all.filter(o => (!w || o.driverUid === w) && (!cr || o.courier === cr) && (!qt || (o.customerName || '').includes(qt) || (o.courier || '').includes(qt) || (qv && (o.customerPhone || '').includes(qv))));
    body.innerHTML = `<p class="mute" style="margin:0 0 10px">${esc(fmtDayLong(S.ordersDate))} · ${shown.length} فاتورة · <b style="color:var(--ink)">${esc(money(sum(shown)))}</b></p>
      <div class="list" id="oList">${shown.map(o => orderItem(o, { driver: true })).join('') || '<div class="empty">لا توجد فواتير</div>'}</div>`;
  }
  S.ordersDraw = draw; draw();
  if (!body.dataset.bound) { body.dataset.bound = 1; bindOrderList(body, () => S.ordersShown || []); }
};

/* ---------------- view: reports ---------------- */
const WEEK_START = 6; // السبت
const weekStart = d => { const x = sod(d); x.setDate(x.getDate() - ((x.getDay() - WEEK_START + 7) % 7)); return x; };
function lastMonths(n) { const out = [], d = new Date(); d.setDate(1); for (let i = 0; i < n; i++) { out.push(monthKey(d)); d.setMonth(d.getMonth() - 1); } return out; }
function lastWeeks(n) { const out = []; let w = weekStart(new Date()); for (let i = 0; i < n; i++) { out.push(dayKey(w)); w = addDays(w, -7); } return out; }
const weekLabel = k => { const a = keyToDate(k); return `${fmtShort(a)} - ${fmtShort(addDays(a, 6))}`; };
// أيام كاملة: نعتمد تاريخ الفاتورة (day) حتى تُحسب الفواتير السابقة في يومها الصحيح
const rangeQuery = (a, b) => (+sod(a) === +a && +sod(b) === +b)
  ? query(collection(db, 'orders'), where('day', '>=', dayKey(a)), where('day', '<', dayKey(b)))
  : query(collection(db, 'orders'), where('createdAt', '>=', Timestamp.fromDate(a)), where('createdAt', '<', Timestamp.fromDate(b)));
async function aggregate(a, b) {
  const r = await getAggregateFromServer(rangeQuery(a, b), { n: fcount(), t: fsum('amount') });
  return r.data();
}

function reportRange() {
  const m = S.repMode;
  let s, e, label, prev;
  if (m === 'day') { s = keyToDate(S.repDay); e = addDays(s, 1); label = fmtDayLong(S.repDay); prev = { s: addDays(s, -1), name: 'اليوم السابق' }; }
  else if (m === 'week') { s = keyToDate(S.repWeek); e = addDays(s, 7); label = 'أسبوع ' + weekLabel(S.repWeek); prev = { s: addDays(s, -7), name: 'الأسبوع السابق' }; }
  else if (m === 'month') { s = keyToDate(S.repMonth); e = new Date(s.getFullYear(), s.getMonth() + 1, 1); label = fmtMonth(S.repMonth); prev = { s: new Date(s.getFullYear(), s.getMonth() - 1, 1), name: 'الشهر السابق' }; }
  else { s = keyToDate(S.repFrom); e = addDays(keyToDate(S.repTo), 1); label = `من ${fmtDate(s)} إلى ${fmtDate(addDays(e, -1))}`; prev = null; }
  const now = new Date(), running = now >= s && now < e;
  if (prev) {
    prev.e = running ? new Date(prev.s.getTime() + (now - s)) : s;
    if (running) prev.name = 'الفترة نفسها من ' + prev.name;
  }
  return { s, e, label, prev, running, days: Math.round((sod(running ? now : addDays(e, -1)) - s) / DAY) + 1 };
}

function driverTable(rows) {
  const by = {};
  rows.forEach(o => { const k = o.driverUid; by[k] = by[k] || { name: driverName(o), n: 0, t: 0, c: new Set() }; by[k].n++; by[k].t += Number(o.amount) || 0; by[k].c.add(o.customerPhone); });
  const list = Object.values(by).sort((a, b) => b.t - a.t), tot = sum(rows) || 1;
  if (!list.length) return '<div class="empty">لا توجد بيانات</div>';
  return `<table class="t"><thead><tr><th>المجهّز</th><th>الفواتير</th><th>الزبائن</th><th>المجموع</th><th>النسبة</th></tr></thead><tbody>
    ${list.map(x => `<tr><td>${esc(x.name)}</td><td>${x.n}</td><td>${x.c.size}</td><td class="n">${esc(money(x.t))}</td><td>${Math.round(x.t / tot * 100)}%</td></tr>`).join('')}</tbody></table>`;
}

function colsChart(items) {
  const max = Math.max(1, ...items.map(x => x.v));
  const few = items.length <= 10;
  return `<div class="cols" role="img" aria-label="رسم بياني للمبيعات">${items.map(x => `<div class="${x.v ? '' : 'z'}" style="height:${Math.max(1.5, x.v / max * 100).toFixed(1)}%" title="${esc(x.l)}: ${esc(money(x.v))}"></div>`).join('')}</div>
    ${few ? `<div class="cols-l">${items.map(x => `<span>${esc(x.s)}</span>`).join('')}</div>`
      : `<div class="cols-x"><span>${esc(items[0].s)}</span><span>${esc(items[Math.floor(items.length / 2)].s)}</span><span>${esc(items[items.length - 1].s)}</span></div>`}`;
}

function exportCSV(rows, fname) {
  const q = s => `"${String(s ?? '').replace(/"/g, '""')}"`;
  const head = ['التاريخ', 'الوقت', 'المجهّز', 'السوّاق', 'الزبون', 'الهاتف', 'العنوان', 'القيمة', 'ملاحظة'];
  const lines = [head.map(q).join(',')].concat(rows.slice().sort((a, b) => tsOf(a) - tsOf(b)).map(o => {
    const d = tsOf(o);
    return [fmtDate(d), fmtTime(d), driverName(o), o.courier || '', o.customerName, `="${o.customerPhone || ''}"`, o.address, o.amount, o.note].map(q).join(',');
  }));
  const blob = new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = url; a.download = fname; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

async function shareText(text) {
  try { if (navigator.share) { await navigator.share({ text }); return; } }
  catch (e) { if (e && e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(text); toast('تم نسخ الملخص', 'good'); }
  catch (e) { toast('تعذّر نسخ الملخص', 'bad'); }
}

const pct = (a, b) => b ? Math.round((a - b) / b * 100) : null;
function cmpChip(label, cur, prev, fmt) {
  const p = pct(cur, prev), up = cur >= prev;
  return `<div class="stat"><small>${esc(label)}</small><b>${esc(fmt(cur))}</b>
    <span class="tag ${p === null || p === 0 ? '' : up ? 'ok' : 'red'}" style="margin-top:4px">${p === null ? '' : `${p > 0 ? '+' : ''}${p}% · `}السابق: ${esc(fmt(prev))}</span></div>`;
}

VIEWS.reports = async v => {
  if (!can('reports')) return VIEWS.account(v);
  S.repDay = S.repDay || dayKey(); S.repMonth = S.repMonth || monthKey(); S.repWeek = S.repWeek || dayKey(weekStart(new Date()));
  S.repTo = S.repTo || dayKey(); S.repFrom = S.repFrom || dayKey(addDays(new Date(), -29));
  const m = S.repMode;
  const picker = m === 'day' ? `<input class="in" type="date" id="rD" value="${esc(S.repDay)}" max="${dayKey()}">`
    : m === 'week' ? `<select class="in" id="rW">${lastWeeks(26).map((k, i) => `<option value="${k}" ${k === S.repWeek ? 'selected' : ''}>${i === 0 ? 'هذا الأسبوع' : i === 1 ? 'الأسبوع الماضي' : 'أسبوع'} (${esc(weekLabel(k))})</option>`).join('')}</select>`
    : m === 'month' ? `<select class="in" id="rM">${lastMonths(24).map(k => `<option value="${k}" ${k === S.repMonth ? 'selected' : ''}>${esc(fmtMonth(k))}</option>`).join('')}</select>`
    : `<div class="grid2"><label class="f" style="margin:0"><span>من</span><input class="in" type="date" id="rF" value="${esc(S.repFrom)}" max="${dayKey()}"></label><label class="f" style="margin:0"><span>إلى</span><input class="in" type="date" id="rT" value="${esc(S.repTo)}" max="${dayKey()}"></label></div>`;
  v.innerHTML = `<div class="page-h"><h2>التقارير</h2></div>
    <div class="seg" id="rSeg">${[['day', 'يومي'], ['week', 'أسبوعي'], ['month', 'شهري'], ['range', 'فترة']].map(([k, l]) => `<button data-k="${k}" class="${k === m ? 'on' : ''}">${l}</button>`).join('')}</div>
    <div style="margin-bottom:12px">${picker}</div><div id="rBody"><div class="spin"></div></div>`;
  v.querySelectorAll('#rSeg button').forEach(b => b.onclick = () => { S.repMode = b.dataset.k; VIEWS.reports(v); });
  v.querySelector('#rD')?.addEventListener('change', e => { S.repDay = e.target.value || dayKey(); VIEWS.reports(v); });
  v.querySelector('#rW')?.addEventListener('change', e => { S.repWeek = e.target.value; VIEWS.reports(v); });
  v.querySelector('#rM')?.addEventListener('change', e => { S.repMonth = e.target.value; VIEWS.reports(v); });
  ['rF', 'rT'].forEach(id => v.querySelector('#' + id)?.addEventListener('change', () => {
    let a = v.querySelector('#rF').value, b = v.querySelector('#rT').value; if (!a || !b) return;
    if (a > b) [a, b] = [b, a];
    S.repFrom = a; S.repTo = b; VIEWS.reports(v);
  }));
  const body = v.querySelector('#rBody');
  const R = reportRange();
  if (R.days > 400) { body.innerHTML = '<div class="empty">يرجى اختيار فترة لا تزيد عن سنة</div>'; return; }
  await loadUsers();
  const lvMap = {}; try { (await loadCustomers()).forEach(c => lvMap[c.phone] = c); } catch (e) {}
  if (S.tab !== 'reports' || S.repMode !== m) return;
  const custOK = can('customers') || can('orders');
  let rows, prev = null, newCust = null;
  try {
    const [a, b, c] = await Promise.all([
      getDocs(rangeQuery(R.s, R.e)),
      R.prev ? aggregate(R.prev.s, R.prev.e).catch(() => null) : null,
      custOK ? getCountFromServer(query(collection(db, 'customers'), where('firstAt', '>=', Timestamp.fromDate(R.s)), where('firstAt', '<', Timestamp.fromDate(R.e)))).then(x => x.data().count).catch(() => null) : null
    ]);
    rows = rowsOf(a); prev = b; newCust = c;
  } catch (e) { body.innerHTML = `<div class="empty">${esc(errMsg(e))}</div>`; return; }
  if (S.tab !== 'reports' || S.repMode !== m) return;
  S.refresh = () => VIEWS.reports(v);
  const total = sum(rows), n = rows.length;
  const cust = {}; rows.forEach(o => { const k = o.customerPhone; cust[k] = cust[k] || { name: o.customerName, phone: k, n: 0, t: 0 }; cust[k].n++; cust[k].t += Number(o.amount) || 0; });
  const uniq = Object.keys(cust).length;
  const top = Object.values(cust).sort((a, b) => b.t - a.t).slice(0, 10);
  const big = rows.reduce((x, o) => Math.max(x, Number(o.amount) || 0), 0);
  // chart data
  let chartTitle, items;
  if (m === 'day') {
    const h = Array(24).fill(0); rows.forEach(o => h[tsOf(o).getHours()] += Number(o.amount) || 0);
    let lo = h.findIndex(x => x > 0), hi = 23 - [...h].reverse().findIndex(x => x > 0);
    if (lo < 0) { lo = 8; hi = 22; }
    while (hi - lo < 9) { if (lo > 0) lo--; if (hi - lo < 9 && hi < 23) hi++; }
    items = []; for (let i = lo; i <= hi; i++) items.push({ v: h[i], l: `${pad(i)}:00`, s: String(i) });
    chartTitle = 'المبيعات حسب الساعة';
  } else {
    const nd = Math.round((R.e - R.s) / DAY);
    if (nd <= 62) {
      const per = Array(nd).fill(0); rows.forEach(o => { const i = Math.floor((sod(tsOf(o)) - R.s) / DAY); if (i >= 0 && i < nd) per[i] += Number(o.amount) || 0; });
      items = per.map((x, i) => { const d = addDays(R.s, i); return { v: x, l: fmtShort(d), s: m === 'week' ? WSHORT[d.getDay()] : String(d.getDate()) }; });
      chartTitle = 'المبيعات اليومية';
    } else {
      const per = {}; rows.forEach(o => { const k = monthKey(tsOf(o)); per[k] = (per[k] || 0) + (Number(o.amount) || 0); });
      items = []; for (let d = new Date(R.s); d < R.e; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) { const k = monthKey(d); items.push({ v: per[k] || 0, l: fmtMonth(k), s: MONTHS[d.getMonth()] }); }
      chartTitle = 'المبيعات الشهرية';
    }
  }
  const multi = m !== 'day';
  let bestTxt = '—';
  if (multi) { const perDay = {}; rows.forEach(o => { const k = dayKey(tsOf(o)); perDay[k] = (perDay[k] || 0) + (Number(o.amount) || 0); }); const b = Object.entries(perDay).sort((x, y) => y[1] - x[1])[0]; if (b) bestTxt = fmtShort(keyToDate(b[0])); }
  body.innerHTML = `
    <div class="hero" style="margin-bottom:12px"><div class="lbl">${esc(R.label)}</div><div class="big">${esc(money(total))}</div>
      <div class="sub">${n} فاتورة · ${uniq} زبون${R.running ? ' · حتى الآن' : ''}</div></div>
    ${prev ? `<p class="mute" style="margin:0 0 8px;font-size:14px">مقارنة مع ${esc(R.prev.name)}</p>
      <div class="stats">${cmpChip('المبيعات', total, prev.t || 0, money)}${cmpChip('عدد الفواتير', n, prev.n || 0, num)}</div>` : ''}
    <div class="stats">
      <div class="stat"><small>متوسط الفاتورة</small><b>${esc(money(n ? total / n : 0))}</b></div>
      ${newCust !== null ? `<div class="stat"><small>زبائن جدد</small><b>${newCust}</b></div>` : ''}
      <div class="stat"><small>زبائن عائدون</small><b>${newCust !== null ? Math.max(0, uniq - newCust) : uniq}</b></div>
      <div class="stat"><small>أكبر فاتورة</small><b>${esc(money(big))}</b></div>
      ${multi ? `<div class="stat"><small>المعدل اليومي</small><b>${esc(money(total / Math.max(1, R.days)))}</b></div><div class="stat"><small>أفضل يوم</small><b>${esc(bestTxt)}</b></div>` : ''}
    </div>
    <div class="card"><h3 style="font-size:17px;margin-bottom:4px">${chartTitle}</h3>${colsChart(items)}</div>
    <div class="card"><h3 style="font-size:17px;margin-bottom:10px">أداء المجهّزين</h3>${driverTable(rows)}</div>
    <div class="card"><h3 style="font-size:17px;margin-bottom:10px">أكثر الزبائن شراءً</h3>${top.length ? `<table class="t"><thead><tr><th>الزبون</th><th>الطلبات</th><th>المجموع</th></tr></thead><tbody>${top.map(c => `<tr><td>${esc(c.name)} ${levelTag((lvMap[c.phone] || {}).level, 1)}<div class="mute ltr" style="font-size:12px;text-align:start">${esc(c.phone)}</div></td><td>${c.n}</td><td class="n">${esc(money(c.t))}</td></tr>`).join('')}</tbody></table>` : '<div class="empty">لا توجد بيانات</div>'}</div>
    <div class="card" id="rRate"><div class="row" style="align-items:center"><h3 style="font-size:17px;margin:0;flex:1">${ic('star')} طلبات الفريش والتقييمات</h3><button class="btn sm line" id="rRateBtn" style="flex:none">عرض</button></div></div>
    <div class="actions"><button class="btn ghost" id="rCsv">${ic('download')} تنزيل ملف Excel</button><button class="btn line" id="rShare">${ic('share')} مشاركة الملخص</button></div>`;
  const byDrv = Object.values(rows.reduce((acc, o) => { const k = o.driverUid; acc[k] = acc[k] || { name: driverName(o), n: 0, t: 0 }; acc[k].n++; acc[k].t += Number(o.amount) || 0; return acc; }, {}));
  const summary = `تقرير التوصيل - ${SHOP}\n${R.label}\nإجمالي المبيعات: ${money(total)}\nعدد الفواتير: ${n}\nعدد الزبائن: ${uniq}${newCust !== null ? `\nزبائن جدد: ${newCust}` : ''}\n` +
    (prev ? `مقارنة مع ${R.prev.name}: ${money(prev.t || 0)} (${prev.n || 0} فاتورة)\n` : '') +
    byDrv.map(x => `- ${x.name}: ${x.n} فاتورة، ${money(x.t)}`).join('\n');
  body.querySelector('#rCsv').onclick = () => rows.length ? exportCSV(rows, `almaya-${m}-${dayKey(R.s)}.csv`) : toast('لا توجد فواتير للتنزيل');
  body.querySelector('#rShare').onclick = () => shareText(summary);
  body.querySelector('#rRateBtn').onclick = () => freshRatings(body.querySelector('#rRate'), R);
};

async function freshRatings(card, R) {
  card.innerHTML = '<div class="spin"></div>';
  let rows;
  try { rows = rowsOf(await getDocs(query(collection(db, 'freshOrders'), where('day', '>=', dayKey(R.s)), where('day', '<', dayKey(sod(R.e) < R.e ? addDays(sod(R.e), 1) : R.e))))); }
  catch (e) { card.innerHTML = `<div class="empty">${esc(errMsg(e))}</div>`; return; }
  const done = rows.filter(o => o.status === 'done'), canceled = rows.filter(o => o.status === 'canceled'), rated = rows.filter(o => o.rating);
  const avg = l => l.length ? (l.reduce((a, o) => a + o.rating, 0) / l.length) : 0;
  const by = {};
  rows.forEach(o => { if (!o.claimedBy) return; const k = o.claimedBy; by[k] = by[k] || { name: o.claimedName || '—', done: 0, r: [] }; if (o.status === 'done') by[k].done++; if (o.rating) by[k].r.push(o); });
  const list = Object.values(by).sort((a, b) => b.done - a.done);
  const notes = rated.filter(o => o.ratingNote).sort((a, b) => toDate(b.ratedAt) - toDate(a.ratedAt)).slice(0, 8);
  card.innerHTML = `<h3 style="font-size:17px;margin-bottom:10px">${ic('star')} طلبات الفريش والتقييمات</h3>
    <div class="stats"><div class="stat"><small>كل الطلبات</small><b>${rows.length}</b></div><div class="stat"><small>تمت الفاتورة</small><b>${done.length}</b></div>
      <div class="stat"><small>ملغية</small><b>${canceled.length}</b></div><div class="stat"><small>متوسط التقييم</small><b>${rated.length ? avg(rated).toFixed(1) + ' ★' : '—'}</b></div></div>
    ${list.length ? `<table class="t"><thead><tr><th>المجهّز</th><th>طلبات منجزة</th><th>التقييمات</th><th>المتوسط</th></tr></thead><tbody>${list.map(x => `<tr><td>${esc(x.name)}</td><td>${x.done}</td><td>${x.r.length}</td><td>${x.r.length ? avg(x.r).toFixed(1) + ' ★' : '—'}</td></tr>`).join('')}</tbody></table>` : '<div class="empty">لا توجد طلبات فريش في هذه الفترة</div>'}
    ${notes.length ? `<p style="font-weight:700;margin:14px 0 6px">آخر ملاحظات الزبائن</p>${notes.map(o => `<div class="note-box" style="margin-bottom:6px"><span>${stars(o.rating)} <b>${esc(o.name)}</b>: ${esc(o.ratingNote)}${o.claimedName ? ` <span class="mute">(${esc(o.claimedName)})</span>` : ''}</span></div>`).join('')}` : ''}`;
}

/* ---------------- view: chat ---------------- */
const seenKey = () => 'almaya-chat-seen-' + (S.user && S.user.uid);
const msgTime = m => toDate(m.at) || new Date();
function markSeen() {
  const last = S.messages[S.messages.length - 1];
  try { if (last) localStorage.setItem(seenKey(), String(msgTime(last).getTime())); } catch (e) {}
  document.getElementById('chatDot')?.classList.add('hide');
}
function onMessages() {
  if (S.tab === 'chat') { drawMsgs(); markSeen(); return; }
  let seen = 0; try { seen = Number(localStorage.getItem(seenKey())) || 0; } catch (e) {}
  const unread = S.messages.some(m => m.uid !== S.user.uid && msgTime(m).getTime() > seen);
  document.getElementById('chatDot')?.classList.toggle('hide', !unread);
}
function drawMsgs() {
  const box = document.getElementById('msgs'); if (!box) return;
  const nearBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 120 || !box.dataset.drawn;
  let lastDay = '', html = '';
  S.messages.forEach(m => {
    const d = msgTime(m), k = dayKey(d);
    if (k !== lastDay) { lastDay = k; html += `<div class="day-sep">${esc(daysAgo(d) === 0 ? 'اليوم' : daysAgo(d) === 1 ? 'أمس' : fmtDayLong(k))}</div>`; }
    const me = m.uid === S.user.uid;
    html += `<div class="msg ${me ? 'me' : ''}" data-mid="${esc(m.id)}">${me ? '' : `<div class="n">${esc(m.name)}${m.role && m.role !== 'driver' ? ` <span class="tag red">${esc(ROLE[m.role] || '')}</span>` : ''}</div>`}
      <div class="x">${esc(m.text)}</div><div class="tm"><span class="ltr">${esc(fmtTime(d))}</span>${m._pending ? ' · قيد الإرسال' : ''}</div></div>`;
  });
  box.innerHTML = html || '<div class="empty">لا توجد رسائل بعد. ابدأ المحادثة مع الفريق</div>';
  box.dataset.drawn = 1;
  if (nearBottom) box.scrollTop = box.scrollHeight;
}
function sizeChat() {
  const c = document.querySelector('.chat'), nav = document.querySelector('.nav'); if (!c || !nav) return;
  const vh = window.visualViewport ? window.visualViewport.height : window.innerHeight;
  const top = c.getBoundingClientRect().top + window.scrollY, foot = document.getElementById('appFoot')?.offsetHeight || 0;
  c.style.height = Math.max(260, vh - top - nav.offsetHeight - foot - 6) + 'px';
}
window.visualViewport?.addEventListener('resize', () => { if (S.tab === 'chat') { sizeChat(); const b = document.getElementById('msgs'); if (b) b.scrollTop = b.scrollHeight; } });
window.addEventListener('resize', () => { if (S.tab === 'chat') sizeChat(); });

VIEWS.chat = v => {
  v.innerHTML = `<div class="chat"><div class="msgs" id="msgs" aria-live="polite"></div>
    <form class="composer" id="cF"><textarea class="in" id="cT" rows="1" maxlength="1000" placeholder="اكتب رسالة..." aria-label="الرسالة"></textarea>
    <button class="btn" aria-label="إرسال">${ic('send')}</button></form></div>`;
  sizeChat(); drawMsgs(); markSeen();
  const f = v.querySelector('#cF'), t = v.querySelector('#cT');
  t.oninput = () => { t.style.height = '48px'; t.style.height = Math.min(120, t.scrollHeight) + 'px'; };
  f.onsubmit = e => {
    e.preventDefault();
    const text = t.value.trim(); if (!text) return;
    t.value = ''; t.style.height = '48px'; t.focus();
    setDoc(doc(collection(db, 'messages')), { uid: S.user.uid, name: S.profile.name, role: S.profile.role, text, at: serverTimestamp() })
      .then(async () => pushCall('/notify', { type: 'chat', token: await idToken() }))
      .catch(x => toast('لم تُرسل الرسالة: ' + errMsg(x), 'bad'));
  };
  v.querySelector('#msgs').addEventListener('click', async e => {
    const el = e.target.closest('[data-mid]'); if (!el) return;
    const m = S.messages.find(x => x.id === el.dataset.mid); if (!m) return;
    if (m.uid !== S.user.uid && !can('chatMod')) return;
    if (await ask('هل تريد حذف هذه الرسالة؟', 'حذف', m.text.slice(0, 80))) {
      deleteDoc(doc(db, 'messages', m.id)).catch(x => toast(errMsg(x), 'bad'));
    }
  });
};

/* ---------------- view: account ---------------- */
VIEWS.account = v => {
  const p = S.profile;
  v.innerHTML = `<div class="page-h"><h2>حسابي</h2></div>
    ${!isStandalone() ? `<div class="banner">${ic('install')}<span style="flex:1">ثبّت التطبيق على شاشتك ليعمل كأي تطبيق آخر</span><button class="btn sm" id="aInst">كيف؟</button></div>` : ''}
    ${notifCard()}${lockCard()}<div class="card"><dl class="kv" style="margin:0"><dt>الاسم</dt><dd>${esc(p.name)}</dd><dt>اسم المستخدم</dt><dd class="ltr" style="text-align:start">${esc(p.username)}</dd><dt>نوع الحساب</dt><dd>${esc(ROLE[p.role])}</dd></dl></div>
    <form class="card" id="fPw" novalidate><h3 style="font-size:17px;margin-bottom:12px">${ic('lock')} تغيير كلمة المرور</h3>
      ${pwField('pOld', 'كلمة المرور الحالية')}${pwField('pNew', 'كلمة المرور الجديدة', 'new-password')}${pwField('pNew2', 'تأكيد كلمة المرور الجديدة', 'new-password')}
      <div class="err" id="pErr" role="alert"></div><button class="btn full">تغيير كلمة المرور</button></form>
    <button class="btn line full" id="aOut">${ic('logout')} تسجيل الخروج</button>`;
  v.querySelector('#aInst')?.addEventListener('click', installHelp);
  bindNotifCard(v); bindLockCard(v);
  v.querySelector('#aOut').onclick = async () => { if (await ask('هل تريد تسجيل الخروج؟', 'تسجيل الخروج')) logout(); };
  const f = v.querySelector('#fPw'); bindEyes(f);
  f.onsubmit = async e => {
    e.preventDefault();
    const err = f.querySelector('#pErr'), nw = f.pNew.value; err.textContent = '';
    if (nw.length < 6) return err.textContent = 'يجب ألا تقل كلمة المرور عن 6 أحرف';
    if (nw !== f.pNew2.value) return err.textContent = 'كلمتا المرور الجديدتان غير متطابقتين';
    try {
      await reauthenticateWithCredential(auth.currentUser, EmailAuthProvider.credential(auth.currentUser.email, f.pOld.value));
      await updatePassword(auth.currentUser, nw);
      f.reset(); toast('تم تغيير كلمة المرور', 'good');
    } catch (x) { err.textContent = /invalid-credential|wrong-password/.test(x.code || '') ? 'كلمة المرور الحالية غير صحيحة' : errMsg(x); }
  };
};

/* ---------------- view: users ---------------- */
const canManage = u => u.role !== 'owner' && u.id !== S.user.uid && (isOwner() || (can('users') && ['driver', 'offers'].includes(u.role)));

VIEWS.users = async v => {
  if (!can('users')) return VIEWS.account(v);
  v.innerHTML = `<div class="page-h"><h2>الموظفون</h2><button class="btn sm" id="uAdd">${ic('plus')} حساب جديد</button></div><div id="uBody"><div class="spin"></div></div>`;
  v.querySelector('#uAdd').onclick = () => addUser(v);
  await loadUsers(true);
  if (S.tab !== 'users') return;
  const all = Object.values(S.users).filter(u => !u.deleted);
  const order = { owner: 0, admin: 1, stock: 2, offers: 3, driver: 4 };
  all.sort((a, b) => (order[a.role] - order[b.role]) || (a.name || '').localeCompare(b.name || '', 'ar'));
  const item = u => `<button class="item" data-uid="${esc(u.id)}"><span class="avatar">${esc((u.name || '?').trim().charAt(0))}</span>
    <span class="main"><span class="t">${esc(u.name)}</span><span class="s ltr" style="text-align:start">@${esc(u.username)}</span></span>
    <span style="display:flex;flex-direction:column;gap:4px;align-items:flex-end"><span class="tag ${u.role === 'driver' ? '' : 'red'}">${esc(ROLE[u.role])}</span>
    <span class="tag ${u.active ? 'ok' : 'warn'}">${u.active ? 'فعّال' : 'موقوف'}</span>${u.role !== 'admin' && Object.values(u.perms || {}).some(Boolean) ? '<span class="tag">+ صلاحيات</span>' : ''}</span></button>`;
  const body = v.querySelector('#uBody');
  const admins = all.filter(u => u.role !== 'driver'), drivers = all.filter(u => u.role === 'driver');
  body.innerHTML = `<h3 style="font-size:16px;margin:4px 0 8px" class="mute">الإدارة والمخزن والعروض</h3><div class="list">${admins.map(item).join('')}</div>
    <h3 style="font-size:16px;margin:18px 0 8px" class="mute">المجهّزون (${drivers.length})</h3><div class="list">${drivers.map(item).join('') || '<div class="empty">لا يوجد موظفون بعد. اضغط «حساب جديد»</div>'}</div>`;
  body.addEventListener('click', e => { const b = e.target.closest('[data-uid]'); if (b) userSheet(S.users[b.dataset.uid], v); });
};

function permsBoxes(perms = {}) {
  return `<div id="permBox">${PERMS.map(([k, l]) => `<label class="check"><input type="checkbox" name="perm" value="${k}" ${perms[k] ? 'checked' : ''}>${esc(l)}</label>`).join('')}</div>`;
}
const readPerms = root => Object.fromEntries(PERMS.map(([k]) => [k, !!root.querySelector(`input[name=perm][value=${k}]`)?.checked]));

function addUser(v) {
  const s = sheet(`${sheetHead('حساب جديد')}<form id="fU" novalidate>
    <label class="f"><span>الاسم</span><input class="in" name="n" required></label>
    <label class="f"><span>اسم المستخدم (بأحرف إنجليزية)</span><input class="in ltr" name="u" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="ahmad" required></label>
    <label class="f"><span>كلمة المرور</span><input class="in ltr" name="p" type="text" autocomplete="off" required placeholder="6 أحرف على الأقل"></label>
    ${isOwner() ? `<label class="f"><span>نوع الحساب</span><select class="in" name="r"><option value="driver">مجهّز</option><option value="admin">إدارة</option><option value="stock">مسؤول المخزن</option><option value="offers">مسؤول العروض</option></select></label>
      <div id="pWrap"><p class="mute" style="margin:0 0 4px">صلاحيات إضافية (اختياري):</p>${permsBoxes({})}</div>` : `<label class="f"><span>نوع الحساب</span><select class="in" name="r"><option value="driver">مجهّز</option><option value="offers">مسؤول العروض</option></select></label>`}
    <div class="err" id="uErr" role="alert"></div><button class="btn full" id="uBtn">إنشاء الحساب</button></form>`);
  const f = s.el.querySelector('#fU');
  f.r?.addEventListener('change', () => { if (f.r.value === 'admin' && !f.querySelector('input[name=perm]:checked')) ['reports', 'orders', 'customers'].forEach(k => { const x = f.querySelector(`input[name=perm][value=${k}]`); if (x) x.checked = true; }); });
  f.onsubmit = async e => {
    e.preventDefault();
    const name = f.n.value.trim(), u = f.u.value.trim().toLowerCase(), p = f.p.value, role = f.r ? f.r.value : 'driver';
    const err = f.querySelector('#uErr'), btn = f.querySelector('#uBtn'); err.textContent = '';
    if (!name) return err.textContent = 'يرجى إدخال الاسم';
    if (!validUser(u)) return err.textContent = 'يجب أن يتكون اسم المستخدم من 3 أحرف إنجليزية أو أرقام على الأقل';
    if (p.length < 6) return err.textContent = 'يجب ألا تقل كلمة المرور عن 6 أحرف';
    btn.disabled = true; btn.textContent = 'جارٍ الإنشاء...';
    try {
      const ca = getCreatorAuth();
      const cred = await createUserWithEmailAndPassword(ca, emailOf(u), p);
      const uid = cred.user.uid; await signOut(ca).catch(() => {});
      const data = { name, username: u, role, active: true, createdAt: serverTimestamp(), createdBy: S.user.uid };
      if (isOwner()) data.perms = readPerms(f);
      await setDoc(doc(db, 'users', uid), data);
      s.close();
      sheet(`${sheetHead('تم إنشاء الحساب')}<p>أرسل بيانات الدخول إلى <b>${esc(name)}</b>:</p>
        <div class="card"><dl class="kv" style="margin:0"><dt>اسم المستخدم</dt><dd class="ltr" style="text-align:start">${esc(u)}</dd><dt>كلمة المرور</dt><dd class="ltr" style="text-align:start">${esc(p)}</dd><dt>الرابط</dt><dd class="ltr" style="text-align:start;overflow-wrap:anywhere">${esc(location.origin + location.pathname)}</dd></dl></div>
        <div class="actions"><button class="btn" id="shU">${ic('share')} مشاركة</button><button class="btn line" data-close>تمام</button></div>`).el.querySelector('#shU').onclick =
        () => shareText(`مرحباً ${name}، هذه بيانات حسابك في نظام التوصيل الخاص بـ ${SHOP}:\nالرابط: ${location.origin + location.pathname}\nاسم المستخدم: ${u}\nكلمة المرور: ${p}\nيرجى تغيير كلمة المرور من صفحة «حسابي» بعد أول دخول.`);
      S.usersAt = 0; VIEWS.users(v);
    } catch (x) { err.textContent = errMsg(x); btn.disabled = false; btn.textContent = 'إنشاء الحساب'; }
  };
}

function userSheet(u, v) {
  if (!u) return;
  const m = canManage(u), owner = isOwner();
  const s = sheet(`${sheetHead(u.name)}
    <dl class="kv"><dt>اسم المستخدم</dt><dd class="ltr" style="text-align:start">${esc(u.username)}</dd><dt>نوع الحساب</dt><dd>${esc(ROLE[u.role])}</dd>
      <dt>الحالة</dt><dd>${u.active ? '<span class="tag ok">فعّال</span>' : '<span class="tag warn">موقوف</span>'}</dd>
      <dt>تاريخ الإنشاء</dt><dd>${esc(u.createdAt ? fmtDate(toDate(u.createdAt)) : '—')}</dd></dl>
    ${u.role !== 'owner' ? `<p class="mute" style="margin:0 0 6px">الصلاحيات الإضافية:</p><div class="list" style="gap:4px;margin-bottom:10px">${PERMS.filter(([k]) => (u.perms || {})[k]).map(([, l]) => `<span class="tag red" style="align-self:flex-start">${esc(l)}</span>`).join('') || '<span class="mute">لا توجد صلاحيات</span>'}</div>` : ''}
    ${m ? `<div class="actions">
      <button class="btn ${u.active ? 'ghost' : 'ok'}" data-a="toggle">${ic(u.active ? 'snow' : 'check')} ${u.active ? 'تجميد الحساب' : 'تفعيل الحساب'}</button>
      <button class="btn line" data-a="edit">${ic('edit')} تعديل</button></div>
      <div class="actions"><button class="btn line" data-a="del" style="color:var(--red)">${ic('trash')} حذف الحساب</button></div>
      <p class="mute" style="font-size:13px;margin-top:12px">في حال نسيان كلمة المرور: احذف الحساب وأنشئ حساباً جديداً باسم مستخدم مختلف، وتبقى الفواتير السابقة محفوظة في التقارير.</p>`
      : (u.role === 'owner' ? '<p class="mute">هذا الحساب الرئيسي، ولا يمكن لأحد غيرك تعديله.</p>' : '<p class="mute">لا تملك صلاحية تعديل هذا الحساب.</p>')}`);
  s.el.addEventListener('click', async e => {
    const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return;
    try {
      if (a === 'toggle') {
        if (u.active && !(await ask(`تجميد حساب ${u.name}؟`, 'تجميد', 'لن يتمكن من الدخول إلى التطبيق حتى تعيد تفعيله.'))) return;
        await updateDoc(doc(db, 'users', u.id), { active: !u.active, updatedAt: serverTimestamp() });
        if (u.active) idToken().then(token => pushCall('/drop', { token, uid: u.id }));
        toast(u.active ? 'تم تجميد الحساب' : 'تم تفعيل الحساب', 'good');
      } else if (a === 'del') {
        if (!(await ask(`حذف حساب ${u.name}؟`, 'حذف', 'سيُغلق الحساب نهائياً، وتبقى فواتيره محفوظة.'))) return;
        await updateDoc(doc(db, 'users', u.id), { deleted: true, active: false, updatedAt: serverTimestamp() });
        idToken().then(token => pushCall('/drop', { token, uid: u.id }));
        toast('تم حذف الحساب', 'good');
      } else if (a === 'edit') { s.close(); return editUser(u, v); }
      s.close(); S.usersAt = 0; VIEWS.users(v);
    } catch (x) { toast(errMsg(x), 'bad'); }
  });
}

function editUser(u, v) {
  const owner = isOwner();
  const s = sheet(`${sheetHead('تعديل ' + u.name)}<form id="fEU">
    <label class="f"><span>الاسم</span><input class="in" name="n" value="${esc(u.name)}"></label>
    ${owner ? `<label class="f"><span>نوع الحساب</span><select class="in" name="r"><option value="driver" ${u.role === 'driver' ? 'selected' : ''}>مجهّز</option><option value="admin" ${u.role === 'admin' ? 'selected' : ''}>إدارة</option><option value="stock" ${u.role === 'stock' ? 'selected' : ''}>مسؤول المخزن</option><option value="offers" ${u.role === 'offers' ? 'selected' : ''}>مسؤول العروض</option></select></label>
      <div id="pWrap"><p class="mute" style="margin:0 0 4px">الصلاحيات الإضافية (يبقى نوع الحساب كما هو):</p>${permsBoxes(u.perms || {})}</div>` : ''}
    <div class="err" id="euErr"></div><button class="btn full">حفظ</button></form>`);
  const f = s.el.querySelector('#fEU');
  f.onsubmit = async e => {
    e.preventDefault();
    const name = f.n.value.trim(); if (!name) return f.querySelector('#euErr').textContent = 'يرجى إدخال الاسم';
    const data = { name, updatedAt: serverTimestamp() };
    if (owner) { data.role = f.r.value; data.perms = readPerms(f); }
    try { await updateDoc(doc(db, 'users', u.id), data); s.close(); toast('تم الحفظ', 'good'); S.usersAt = 0; VIEWS.users(v); }
    catch (x) { f.querySelector('#euErr').textContent = errMsg(x); }
  };
}

/* ---------------- view: settings (owner) ---------------- */
VIEWS.settings = v => {
  if (!isOwner()) return VIEWS.account(v);
  const st = S.settings, link = location.origin + location.pathname;
  v.innerHTML = `<div class="page-h"><h2>الإعدادات</h2></div>
  <div class="card"><h3 style="font-size:17px;margin-bottom:10px">ملخص عام</h3>
    <div class="tiles" id="sAgg" style="margin-bottom:10px">
      <div class="tile"><small>مبيعات هذا الشهر</small><b data-k="mt">...</b></div><div class="tile"><small>فواتير هذا الشهر</small><b data-k="mn">...</b></div>
      <div class="tile"><small>مبيعات هذا الأسبوع</small><b data-k="wt">...</b></div><div class="tile"><small>فواتير هذا الأسبوع</small><b data-k="wn">...</b></div>
      <div class="tile"><small>إجمالي الزبائن</small><b data-k="c">...</b></div><div class="tile"><small>الحسابات النشطة</small><b data-k="u">...</b></div></div>
    <button class="btn ghost full" id="sRep">${ic('chart')} التقارير التفصيلية</button></div>
  <form class="card" id="fS">
    <div class="grid2"><label class="f"><span>العملة</span><input class="in" name="c" value="${esc(st.currency)}" placeholder="د.ع"></label>
    <label class="f"><span>مفتاح الدولة</span><input class="in ltr" name="cc" inputmode="numeric" value="${esc(st.countryCode)}" placeholder="964"></label></div>
    <label class="f"><span>متى يُعتبر الزبون متأخراً؟</span><select class="in" name="of">
      <option value="1.3">مبكراً: عند تأخر بسيط عن معدله المعتاد</option><option value="1.5">متوسط: عند تأخره بنصف مدته المعتادة</option><option value="2">متساهل: عند مرور ضعف مدته المعتادة</option></select></label>
    <label class="f"><span>بعد كم يوماً يُعتبر الزبون الذي طلب مرة واحدة متأخراً؟</span><input class="in ltr" name="sd" inputmode="numeric" value="${esc(st.singleDays)}"></label>
    <label class="check"><input type="checkbox" name="rp" ${st.requirePhoto ? 'checked' : ''}>صورة الفاتورة إجبارية</label>
    <label class="check"><input type="checkbox" name="rc" ${st.requireCourier ? 'checked' : ''}>اسم السوّاق إجباري في الفاتورة</label>
    <div class="err" id="sErr"></div><button class="btn full">حفظ الإعدادات</button></form>
  <div class="card"><h3 style="font-size:17px;margin-bottom:6px">${ic('truck')} السوّاقون</h3>
    <p class="mute" style="margin:0 0 10px">أسماء السوّاقين تظهر للمجهّز عند حفظ الفاتورة ليختار منها من استلم الطلب.</p>
    <div class="chips" id="cList"></div>
    <div class="row" style="margin-top:10px"><input class="in" id="cNew" placeholder="اسم السوّاق"><button type="button" class="btn" id="cAdd" style="flex:none">${ic('plus')} إضافة</button></div></div>
  <div class="card"><h3 style="font-size:17px;margin-bottom:6px">رابط التطبيق للموظفين</h3><p class="mute ltr" style="text-align:start;overflow-wrap:anywhere;margin:0 0 10px">${esc(link)}</p>
    <button class="btn ghost full" id="sLink">${ic('share')} مشاركة الرابط</button></div>
  <div class="card"><h3 style="font-size:17px;margin-bottom:6px">تنظيف صور الفواتير القديمة</h3>
    <p class="mute" style="margin:0 0 10px">تشغل الصور مساحة التخزين. يمكنك حذف الصور الأقدم من مدة محددة مع بقاء الفواتير نفسها. يُفضّل استخدام شبكة Wi-Fi.</p>
    <div class="row"><select class="in" id="sMo"><option value="3">أقدم من 3 أشهر</option><option value="6" selected>أقدم من 6 أشهر</option><option value="12">أقدم من سنة</option></select>
    <button class="btn line" id="sClean" style="flex:none">${ic('trash')} حذف</button></div></div>`;
  const box = v.querySelector('#sAgg'), put = (k, val) => { const el = box.querySelector(`[data-k="${k}"]`); if (el) el.textContent = val; };
  v.querySelector('#sRep').onclick = () => go('reports');
  periodTotals().then(t => { if (!t) return; put('mt', money(t.m.t || 0)); put('mn', num(t.m.n || 0)); put('wt', money(t.w.t || 0)); put('wn', num(t.w.n || 0)); });
  getCountFromServer(collection(db, 'customers')).then(x => put('c', num(x.data().count))).catch(() => put('c', '—'));
  loadUsers().then(us => put('u', num(Object.values(us).filter(u => u.active && !u.deleted).length)));
  const cl = v.querySelector('#cList'), cNew = v.querySelector('#cNew');
  const drawC = () => { const L = S.settings.couriers || []; cl.innerHTML = L.length ? L.map((c, i) => `<span class="chip">${esc(c)}<button type="button" data-ci="${i}" aria-label="حذف ${esc(c)}">${ic('x')}</button></span>`).join('') : '<span class="mute">لا يوجد سوّاقون بعد</span>'; };
  const saveC = async L => { try { await setDoc(doc(db, 'meta', 'settings'), { couriers: L }, { merge: true }); S.settings.couriers = L; drawC(); } catch (x) { toast(errMsg(x), 'bad'); } };
  drawC();
  v.querySelector('#cAdd').onclick = () => { const n = cNew.value.trim(); if (!n) return; const L = [...(S.settings.couriers || [])]; if (!L.includes(n)) L.push(n); cNew.value = ''; saveC(L); };
  cNew.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); v.querySelector('#cAdd').click(); } };
  cl.onclick = e => { const b = e.target.closest('[data-ci]'); if (!b) return; const L = [...(S.settings.couriers || [])]; L.splice(Number(b.dataset.ci), 1); saveC(L); };
  const f = v.querySelector('#fS');
  f.of.value = String(st.overdueFactor);
  if (!f.of.value) f.of.value = '1.5';
  f.onsubmit = async e => {
    e.preventDefault();
    const sd = parseInt(latin(f.sd.value), 10);
    try {
      await setDoc(doc(db, 'meta', 'settings'), { currency: f.c.value.trim(), countryCode: normPhone(f.cc.value), overdueFactor: Number(f.of.value), singleDays: sd > 0 ? sd : 30, requirePhoto: f.rp.checked, requireCourier: f.rc.checked }, { merge: true });
      S.customersAt = 0; toast('تم حفظ الإعدادات', 'good');
    } catch (x) { f.querySelector('#sErr').textContent = errMsg(x); }
  };
  v.querySelector('#sLink').onclick = () => shareText(`نظام التوصيل الخاص بـ ${SHOP}:\n${link}`);
  v.querySelector('#sClean').onclick = async () => {
    const mo = Number(v.querySelector('#sMo').value);
    if (!(await ask(`حذف صور الفواتير الأقدم من ${mo === 12 ? 'سنة' : mo + ' أشهر'}؟`, 'حذف الصور', 'لا يمكن التراجع عن هذه العملية.'))) return;
    const b = v.querySelector('#sClean'); b.disabled = true; b.textContent = 'جارٍ الحذف...';
    try {
      const cut = new Date(); cut.setMonth(cut.getMonth() - mo);
      let total = 0;
      for (;;) {
        const snap = await getDocs(query(collection(db, 'photos'), where('createdAt', '<', Timestamp.fromDate(cut)), limit(100)));
        if (snap.empty) break;
        const wb = writeBatch(db); snap.docs.forEach(d => wb.delete(d.ref)); await wb.commit();
        total += snap.size; b.textContent = `حُذفت ${total}...`;
        if (snap.size < 100) break;
      }
      toast(total ? `تم حذف ${total} صورة` : 'لا توجد صور قديمة', 'good');
    } catch (x) { toast(errMsg(x), 'bad'); }
    b.disabled = false; b.innerHTML = `${ic('trash')} حذف`;
  };
};

/* ---------------- boot ---------------- */
if (!configured) renderNotConfigured();
else onAuthStateChanged(auth, onAuth);
