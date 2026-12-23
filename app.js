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

const CFG = window.APP_CONFIG || {};
const SHOP = CFG.shopName || 'AL-MAYA Hyper Market';
const $app = document.getElementById('app');

/* ---------------- helpers ---------------- */
const ICONS = {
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
const tsOf = o => toDate(o.createdAt) || toDate(o.localAt) || new Date();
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
const ROLE = { owner: 'المطوّر', admin: 'إدارة', driver: 'مجهّز', stock: 'مسؤول المخزن' };
const PERMS = [
  ['reports', 'عرض التقارير والمبيعات'],
  ['orders', 'عرض جميع الفواتير وصورها'],
  ['customers', 'عرض مبالغ الزبائن وتقييمهم'],
  ['importExport', 'استيراد وتصدير الزبائن (Excel)'],
  ['stock', 'إدارة منتجات الفريش والمخزون'],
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
const creditHTML = () => `<p class="credit" dir="ltr">© 2026 <b>ALBARO Software</b> / ${esc(DEV_NAME)}. All rights reserved.</p>`;
const poweredChip = (full = false) => `<span class="powered" dir="ltr"><img src="albaro.png" alt="ALBARO"><span>Powered by <b>ALBARO</b>${full ? ' Software' : ''}</span></span>`;

const S = {
  user: null, profile: null, settings: { ...DEFAULTS }, tab: null, shellKey: null,
  unsubs: [], unsubProfile: null, messages: [], myToday: [], allToday: null,
  users: {}, usersAt: 0, customers: null, customersAt: 0, draftPhoto: null, cust: null,
  mineMode: 'today', repMode: 'day', custMode: 'late', custLevel: 0, installEvt: null, refresh: null, agg: null
};
const can = p => !!S.profile && (S.profile.role === 'owner' || (['admin', 'driver', 'stock'].includes(S.profile.role) && !!(S.profile.perms || {})[p]) || (p === 'stock' && S.profile.role === 'stock'));
const isOwner = () => S.profile?.role === 'owner';
const isStaffAdmin = () => S.profile && !['driver', 'stock'].includes(S.profile.role);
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
const authWrap = inner => `<div class="auth"><div class="auth-top">${poweredChip(true)}</div><img class="logo" src="logo.png" alt="${esc(SHOP)}">${inner}<div class="auth-foot">${creditHTML()}</div></div>`;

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
  document.getElementById('bOut').onclick = () => signOut(auth);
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
function stopData() { S.unsubs.forEach(u => { try { u(); } catch (e) {} }); S.unsubs = []; }
function stopSession() {
  stopData();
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
  if (S.shellKey !== key) { S.shellKey = key; startData(); renderShell(); }
  else updateTop();
}

function startData() {
  stopData();
  const uid = S.user.uid, today = dayKey();
  S.todayKey = today;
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
  S.unsubs.push(onSnapshot(doc(db, 'catalog', 'fresh'), s => { S.catalog = catalogOf(s.data()); if (S.tab === 'stock') renderTab(true); }, e => console.warn('catalog', e)));
  S.unsubs.push(onSnapshot(query(collection(db, 'freshOrders'), where('status', 'in', ['new', 'preparing'])), s => onFresh(rowsOf(s)), e => console.warn('fresh', e)));
}

const rowsOf = s => s.docs.map(d => ({ id: d.id, ...d.data({ serverTimestamps: 'estimate' }), _pending: d.metadata.hasPendingWrites }));

setInterval(() => {
  if (S.profile && S.shellKey && S.todayKey && S.todayKey !== dayKey()) { startData(); if (S.tab !== 'chat' && S.tab !== 'new') renderTab(); }
}, 60000);

async function loadUsers(force) {
  if (!force && Date.now() - S.usersAt < 120000) return S.users;
  try {
    const s = await getDocs(collection(db, 'users'));
    S.users = {}; s.docs.forEach(d => S.users[d.id] = { id: d.id, ...d.data() }); S.usersAt = Date.now();
  } catch (e) { console.warn('users', e); }
  return S.users;
}



/* ---------------- shell ---------------- */
const TAB_INFO = {
  home: ['الرئيسية', 'home'], new: ['فاتورة', 'plus'], mine: ['فواتيري', 'receipt'], orders: ['الفواتير', 'receipt'],
  reports: ['التقارير', 'chart'], customers: ['الزبائن', 'users'], chat: ['المحادثة', 'chat'], account: ['حسابي', 'user'],
  fresh: ['الفريش', 'basket'], stock: ['المخزون', 'box']
};
function tabCandidates() {
  const T = [];
  const viewAll = can('reports') || can('orders');
  if (S.profile.role === 'stock') {
    T.push('stock', 'fresh', 'chat');
    if (viewAll) T.push('home');
    if (can('reports')) T.push('reports');
    T.push('customers', 'account');
  } else if (S.profile.role === 'driver') {
    T.push('new', 'fresh', 'mine', 'customers', 'chat');
    if (viewAll) T.push('home');
    if (can('orders')) T.push('orders');
    if (can('reports')) T.push('reports');
    if (can('stock')) T.push('stock');
    T.push('account');
  } else {
    if (viewAll) T.push('home');
    T.push('fresh');
    if (can('reports')) T.push('reports');
    T.push('customers', 'chat');
    if (can('orders')) T.push('orders');
    if (can('stock')) T.push('stock');
    T.push('new', 'mine', 'account');
  }
  return T;
}
const navTabs = () => tabCandidates().slice(0, 5);

function renderShell() {
  const tabs = navTabs();
  $app.innerHTML = `
  <header class="top"><img class="mark" src="mark.png" alt=""><div class="who"><b dir="ltr">${esc(SHOP.split(' ')[0])}</b><small id="whoLine"></small></div>
    ${poweredChip()}
    <button class="icon-btn" id="menuBtn" aria-label="القائمة">${ic('menu')}</button></header>
  <main id="view"></main>
  <footer class="app-foot" id="appFoot">${creditHTML()}</footer>
  <nav class="nav">${tabs.map(t => `<button data-tab="${t}"><span class="pill">${ic(TAB_INFO[t][1])}</span><span>${TAB_INFO[t][0]}</span>${t === 'chat' ? '<i class="dot hide" id="chatDot"></i>' : ''}${t === 'fresh' ? '<i class="badge hide" id="freshBadge"></i>' : ''}</button>`).join('')}</nav>`;
  updateTop();
  document.querySelector('.nav').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) go(b.dataset.tab); });
  document.getElementById('menuBtn').onclick = openMenu;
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

async function saveOrder({ phone, name, address, amount, note, courier, custNote, img, freshId }) {
  const uid = S.user.uid, now = new Date();
  const ref = doc(collection(db, 'orders'));
  S.lastOrderId = ref.id;
  const b = writeBatch(db);
  b.set(ref, {
    driverUid: uid, driverName: S.profile.name, customerPhone: phone, customerName: name, address, amount, note, courier,
    hasPhoto: !!img, day: dayKey(now), month: monthKey(now), createdAt: serverTimestamp(), localAt: Timestamp.fromDate(now),
    ...(freshId ? { source: 'fresh', freshId } : {})
  });
  if (freshId) b.update(doc(db, 'freshOrders', freshId), { status: 'done', invoiceId: ref.id, doneAt: serverTimestamp(), updatedAt: serverTimestamp() });
  if (img) b.set(doc(db, 'photos', ref.id), { img, driverUid: uid, day: dayKey(now), createdAt: serverTimestamp() });
  b.set(doc(db, 'customerStats', phone), { phone, name, count: increment(1), lastAt: serverTimestamp(), updatedAt: serverTimestamp() }, { merge: true });
  b.set(doc(db, 'customerTotals', phone), { total: increment(amount), updatedAt: serverTimestamp() }, { merge: true });
  const commit = b.commit();
  upsertCustomer(phone, name, address, custNote).catch(e => console.warn('customer', e));
  rememberCourier(courier);
  const r = await Promise.race([commit.then(() => 'ok'), sleep(7000).then(() => 'pending')]);
  if (r === 'pending') commit.catch(e => toast(`لم تُحفظ فاتورة ${name}: ${errMsg(e)}`, 'bad'));
  S.customersAt = 0; S.agg = null;
  return r;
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
  const sub = [date ? fmtDate(d) + ' ' + fmtTime(d) : fmtTime(d)];
  if (driver) sub.push(esc(driverName(o)));
  if (o.courier) sub.push(`${ic('truck')}${esc(o.courier)}`);
  return `<button class="item" data-oid="${esc(o.id)}"><span class="avatar">${ic('receipt')}</span>
    <span class="main"><span class="t">${esc(o.customerName || o.customerPhone)}</span>
    <span class="s"><span class="ltr">${esc(sub[0])}</span>${sub.slice(1).map(x => ' · ' + x).join('')}${o._pending ? ' · <span class="tag warn">قيد الإرسال</span>' : ''}</span></span>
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
      <dt>الوقت</dt><dd><span class="ltr">${esc(fmtDate(d))} ${esc(fmtTime(d))}</span></dd>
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
      s.close(); toast('تم حفظ التعديل', 'good'); S.agg = null; S.refresh && S.refresh();
    } catch (x) { f.querySelector('#eErr').textContent = errMsg(x); }
  };
}

/* ---------------- view: new invoice ---------------- */
VIEWS.new = v => {
  const st = S.settings;
  v.innerHTML = `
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
    const data = { phone: keyPhone(phone.value), name: name.value.trim(), address: addr.value.trim(), amount: parseAmount(q('nAmt').value), note: q('nNote').value.trim(), courier: q('nCourier').value.trim(), custNote: cnote.value.trim(), img: S.draftPhoto, freshId: S.prefill ? S.prefill.id : null };
    if (data.phone.length < 5 || data.phone.length > 20) return err.textContent = 'يرجى إدخال رقم هاتف صحيح';
    if (!data.name) return err.textContent = 'يرجى إدخال اسم الزبون';
    if (!(data.amount > 0)) return err.textContent = 'يرجى إدخال قيمة الفاتورة';
    if (S.settings.requireCourier && !data.courier) return err.textContent = 'يرجى اختيار السوّاق الذي استلم الطلب';
    if (S.settings.requirePhoto && !data.img) return err.textContent = 'يرجى التقاط صورة الفاتورة';
    btn.disabled = true; btn.textContent = 'جارٍ الحفظ...';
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
  v.innerHTML = `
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
const FRESH_CATS = ['لحوم', 'كرزات', 'ديلي', 'خضار'];
const UNITS = ['كيلو', 'قطعة', 'علبة', 'كيس', 'حزمة'];
const PAYMENTS = ['نقداً عند الاستلام', 'بطاقة عند الاستلام', 'تحويل (زين كاش / آسيا حوالة)'];
const catalogOf = d => ({ items: [], open: true, cats: FRESH_CATS, payments: PAYMENTS, notice: '', currency: S.settings.currency || 'د.ع', ...(d || {}) });
const freshLink = () => location.origin + location.pathname.replace(/[^/]*$/, '') + 'fresh.html';
const qtyText = (q, unit) => `${num(q)} ${unit || ''}`.trim();
const ago = d => { const m = Math.max(0, Math.round((Date.now() - d) / 60000)); return m < 1 ? 'الآن' : m < 60 ? `قبل ${m} د` : m < 1440 ? `قبل ${Math.round(m / 60)} س` : relDay(d); };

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
  const fresh = rows.sort((a, b) => tsOf(b) - tsOf(a));
  const newIds = fresh.filter(o => o.status === 'new').map(o => o.id);
  if (S.freshSeen) {
    const arrived = newIds.filter(id => !S.freshSeen.has(id));
    if (arrived.length) { beep(); if (S.tab !== 'fresh') toast(arrived.length > 1 ? `وصلت ${arrived.length} طلبات فريش جديدة` : 'وصل طلب فريش جديد', 'good'); }
  }
  S.freshSeen = new Set(fresh.map(o => o.id).concat(S.freshSeen ? [...S.freshSeen] : []));
  S.fresh = fresh;
  updateFreshBadge();
  if (S.tab === 'fresh' && S.freshMode !== 'done') renderTab(true);
}
function updateFreshBadge() {
  const b = document.getElementById('freshBadge'); if (!b) return;
  const n = (S.fresh || []).filter(o => o.status === 'new').length;
  b.textContent = n; b.classList.toggle('hide', !n);
}

function freshCard(o) {
  const d = tsOf(o), mine = o.claimedBy === S.user.uid, items = o.items || [];
  const st = o.status === 'new' ? '<span class="tag red">جديد</span>' : o.status === 'preparing' ? `<span class="tag warn">قيد التجهيز${o.claimedName ? ' · ' + esc(o.claimedName) : ''}</span>` : o.status === 'done' ? '<span class="tag ok">تمت الفاتورة</span>' : '<span class="tag">ملغي</span>';
  const acts = o.status === 'new' ? `<button class="btn sm" data-fa="claim" data-id="${esc(o.id)}">${ic('check')} استلام الطلب</button>`
    : o.status === 'preparing' && (mine || can('orders')) ? `<button class="btn sm" data-fa="invoice" data-id="${esc(o.id)}">${ic('receipt')} تحويل لفاتورة</button>` : '';
  return `<div class="fcard ${o.status === 'new' ? 'is-new' : ''}">
    <div class="fh"><b class="ltr">#${esc(o.code || o.id.slice(0, 5))}</b>${st}<span class="mute fago">${esc(ago(d))}</span></div>
    <div class="fcust"><b>${esc(o.name)}</b> · <span dir="ltr">${esc(o.phone)}</span></div>
    ${o.address ? `<div class="mute" style="font-size:14px">${esc(o.address)}</div>` : ''}
    <ul class="fitems">${items.slice(0, 4).map(it => `<li><span>${esc(it.name)}</span><b>${esc(qtyText(it.qty, it.unit))}</b></li>`).join('')}${items.length > 4 ? `<li class="mute">و ${items.length - 4} أصناف أخرى</li>` : ''}</ul>
    ${o.note ? `<div class="note-box">${ic('note')}<span>${esc(o.note)}</span></div>` : ''}
    <div class="ffoot"><span class="mute">${esc(o.payment || '')}</span><b class="famt">${esc(money(o.total))}</b></div>
    <div class="cact">${acts}<button class="btn sm line" data-fa="detail" data-id="${esc(o.id)}">التفاصيل</button></div></div>`;
}

VIEWS.fresh = async (v, soft) => {
  S.freshMode = S.freshMode || 'new';
  const list = S.fresh || [], cat = S.catalog || catalogOf();
  const nNew = list.filter(o => o.status === 'new').length, nPrep = list.filter(o => o.status === 'preparing').length;
  v.innerHTML = `<div class="page-h"><h2>طلبات الفريش</h2><span class="tag ${cat.open ? 'ok' : 'red'}">${cat.open ? 'الاستقبال مفتوح' : 'الاستقبال متوقف'}</span></div>
    <button class="linkbar" id="fLink">${ic('link')}<span class="main"><b>رابط صفحة الزبائن</b><span class="ltr">${esc(freshLink().replace(/^https?:\/\//, ''))}</span></span>${ic('share')}</button>
    <div class="seg" id="fSeg"><button data-k="new">جديدة (${nNew})</button><button data-k="preparing">قيد التجهيز (${nPrep})</button><button data-k="done">المنتهية اليوم</button></div>
    <div id="fBody"></div>`;
  v.querySelector('#fLink').onclick = () => shareText(`اطلب الفريش من ${SHOP} (لحوم، كرزات، ديلي، خضار):\n${freshLink()}`);
  v.querySelectorAll('#fSeg button').forEach(b => { b.classList.toggle('on', b.dataset.k === S.freshMode); b.onclick = () => { S.freshMode = b.dataset.k; VIEWS.fresh(v); }; });
  const body = v.querySelector('#fBody');
  let rows;
  if (S.freshMode === 'done') {
    body.innerHTML = '<div class="spin"></div>';
    try { rows = rowsOf(await getDocs(query(collection(db, 'freshOrders'), where('day', '==', dayKey())))).filter(o => ['done', 'canceled'].includes(o.status)).sort((a, b) => tsOf(b) - tsOf(a)); }
    catch (e) { body.innerHTML = `<div class="empty">${esc(errMsg(e))}</div>`; return; }
    if (S.tab !== 'fresh' || S.freshMode !== 'done') return;
  } else {
    rows = list.filter(o => o.status === S.freshMode);
    if (S.freshMode === 'preparing') rows.sort((a, b) => (b.claimedBy === S.user.uid) - (a.claimedBy === S.user.uid));
  }
  S.freshRows = rows;
  S.refresh = () => VIEWS.fresh(v, true);
  body.innerHTML = rows.map(freshCard).join('') || `<div class="empty">${S.freshMode === 'new' ? 'لا توجد طلبات جديدة حالياً' : S.freshMode === 'preparing' ? 'لا توجد طلبات قيد التجهيز' : 'لا توجد طلبات منتهية اليوم'}</div>`;
  body.onclick = e => {
    const b = e.target.closest('[data-fa]'); if (!b) return;
    const o = (S.freshRows || []).concat(S.fresh || []).find(x => x.id === b.dataset.id); if (!o) return;
    const a = b.dataset.fa;
    if (a === 'claim') claimFresh(o, b);
    else if (a === 'invoice') freshToInvoice(o);
    else if (a === 'detail') freshDetail(o, v);
  };
};

async function claimFresh(o, btn) {
  if (btn) btn.disabled = true;
  try {
    await updateDoc(doc(db, 'freshOrders', o.id), { status: 'preparing', claimedBy: S.user.uid, claimedName: S.profile.name, claimedAt: serverTimestamp(), updatedAt: serverTimestamp() });
    toast(`استلمت الطلب #${o.code || ''}`, 'good'); S.freshMode = 'preparing';
  } catch (x) { toast(/permission/.test(x.code || '') ? 'استلم هذا الطلب شخص آخر' : errMsg(x), 'bad'); if (btn) btn.disabled = false; }
}

function freshToInvoice(o) {
  S.prefill = { id: o.id, code: o.code || o.id.slice(0, 5), phone: o.phone, name: o.name, address: o.address, total: o.total, note: o.note || '' };
  S.draftPhoto = null;
  go('new');
}

function freshDetail(o, v) {
  const d = tsOf(o), items = o.items || [], mine = o.claimedBy === S.user.uid;
  const s = sheet(`${sheetHead('طلب فريش #' + (o.code || o.id.slice(0, 5)))}
    <dl class="kv"><dt>الزبون</dt><dd>${esc(o.name)}</dd><dt>الهاتف</dt><dd class="ltr" style="text-align:start">${esc(o.phone)}</dd>
      <dt>العنوان</dt><dd>${esc(o.address || '—')}</dd><dt>الدفع</dt><dd>${esc(o.payment || '—')}</dd>
      <dt>الوقت</dt><dd><span class="ltr">${esc(fmtDate(d))} ${esc(fmtTime(d))}</span></dd>
      ${o.claimedName ? `<dt>المجهّز</dt><dd>${esc(o.claimedName)}</dd>` : ''}${o.cancelReason ? `<dt>سبب الإلغاء</dt><dd>${esc(o.cancelReason)}</dd>` : ''}</dl>
    ${o.note ? `<div class="note-box">${ic('note')}<span>${esc(o.note)}</span></div>` : ''}
    <table class="t" style="margin-top:12px"><thead><tr><th>الصنف</th><th>الكمية</th><th>السعر</th><th>المجموع</th></tr></thead><tbody>
      ${items.map(it => `<tr><td>${esc(it.name)}${it.offer ? ' <span class="tag red">عرض</span>' : ''}</td><td>${esc(qtyText(it.qty, it.unit))}</td><td>${esc(num(it.price))}</td><td class="n">${esc(num(it.total))}</td></tr>`).join('')}
      <tr><td colspan="3"><b>الإجمالي</b></td><td class="n">${esc(money(o.total))}</td></tr></tbody></table>
    <div class="actions">${contactButtons(o.phone, o.name)}</div>
    <div class="actions">
      ${o.status === 'new' ? `<button class="btn" data-a="claim">${ic('check')} استلام الطلب</button>` : ''}
      ${o.status === 'preparing' && (mine || can('orders')) ? `<button class="btn" data-a="invoice">${ic('receipt')} تحويل لفاتورة</button>` : ''}
      ${['new', 'preparing'].includes(o.status) && (o.status === 'new' || mine || can('orders')) ? `<button class="btn line" data-a="cancel" style="color:var(--red)">${ic('x')} إلغاء الطلب</button>` : ''}
    </div>`);
  s.el.addEventListener('click', async e => {
    const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return;
    if (a === 'claim') { s.close(); claimFresh(o); }
    if (a === 'invoice') { s.close(); freshToInvoice(o); }
    if (a === 'cancel') {
      s.close();
      const c = sheet(`${sheetHead('إلغاء الطلب #' + (o.code || ''))}<form id="fCx"><label class="f"><span>سبب الإلغاء</span><input class="in" name="r" placeholder="مثلاً: الزبون ألغى، الصنف غير متوفر"></label><button class="btn full">تأكيد الإلغاء</button></form>`);
      c.el.querySelector('#fCx').onsubmit = async ev => {
        ev.preventDefault();
        try {
          await updateDoc(doc(db, 'freshOrders', o.id), { status: 'canceled', cancelReason: c.el.querySelector('[name=r]').value.trim(), canceledBy: S.user.uid, ...(o.claimedBy ? {} : { claimedBy: S.user.uid, claimedName: S.profile.name }), updatedAt: serverTimestamp() });
          c.close(); toast('تم إلغاء الطلب', 'good');
        } catch (x) { toast(errMsg(x), 'bad'); }
      };
    }
  });
}

/* ---------------- stock (fresh products) ---------------- */
async function saveCatalog(mut) {
  const ref = doc(db, 'catalog', 'fresh');
  let cur;
  try { const s = await getDoc(ref); cur = catalogOf(s.data()); } catch (e) { cur = S.catalog || catalogOf(); }
  const next = mut({ ...cur, items: [...cur.items] }) || cur;
  await setDoc(ref, { items: next.items, open: next.open, cats: next.cats, payments: next.payments, notice: next.notice, currency: S.settings.currency || next.currency || 'د.ع', updatedAt: serverTimestamp() });
  S.catalog = next;
}

VIEWS.stock = (v, soft) => {
  if (!can('stock')) return VIEWS.account(v);
  const cat = S.catalog || catalogOf(), items = cat.items;
  S.stockCat = S.stockCat || 'all';
  const shown = items.filter(it => S.stockCat === 'all' || (S.stockCat === 'offer' ? it.offer : S.stockCat === 'out' ? !it.inStock : it.cat === S.stockCat))
    .filter(it => !S.stockQ || it.name.includes(S.stockQ)).sort((a, b) => (FRESH_CATS.indexOf(a.cat) - FRESH_CATS.indexOf(b.cat)) || a.name.localeCompare(b.name, 'ar'));
  const nOut = items.filter(it => !it.inStock).length;
  const y = window.scrollY;
  v.innerHTML = `<div class="page-h"><h2>المخزون والأصناف</h2><button class="btn sm" id="sAddI">${ic('plus')} صنف جديد</button></div>
    <div class="card store-card"><div class="row" style="align-items:center"><div><b>استقبال طلبات الزبائن</b><div class="mute" style="font-size:13px">${cat.open ? 'الزبائن يقدرون يطلبون الآن' : 'صفحة الزبائن تعرض «الطلبات متوقفة حالياً»'}</div></div>
      <label class="switch" style="flex:none"><input type="checkbox" id="sOpen" ${cat.open ? 'checked' : ''}><span></span></label></div>
      <div class="row" style="margin-top:10px"><button class="btn sm line" id="sLink">${ic('share')} رابط الزبائن</button><button class="btn sm line" id="sSet">${ic('sliders')} إعدادات الصفحة</button></div></div>
    <div class="tiles t3"><div class="tile"><small>كل الأصناف</small><b>${items.length}</b></div><div class="tile"><small>متوفر</small><b>${items.length - nOut}</b></div><div class="tile"><small>نفد</small><b style="color:var(--red)">${nOut}</b></div></div>
    <div class="chips lvchips" id="sCats">${[['all', 'الكل'], ...FRESH_CATS.map(c => [c, c]), ['offer', 'العروض'], ['out', 'النافد']].map(([k, l]) => `<button class="lvf ${S.stockCat === k ? 'on' : ''}" data-c="${esc(k)}">${esc(l)}</button>`).join('')}</div>
    <div class="search">${ic('search')}<input class="in" id="sQ" placeholder="ابحث عن صنف" value="${esc(S.stockQ || '')}"></div>
    ${items.length ? `<div class="row" style="margin-bottom:10px"><button class="btn sm ghost" id="sAllIn">${ic('check')} تعليم ${S.stockCat === 'all' ? 'الكل' : 'المعروض'} متوفر</button></div>` : ''}
    <div class="list" id="sList">${shown.map(it => `<div class="prod ${it.inStock ? '' : 'out'}">
      <div class="pinfo"><b>${esc(it.name)}</b>${it.offer ? ' <span class="tag red">عرض</span>' : ''}
        <div class="mute" style="font-size:13px">${esc(it.cat)} · ${it.offer && it.offerPrice ? `<s>${esc(num(it.price))}</s> <b style="color:var(--red)">${esc(num(it.offerPrice))}</b>` : esc(num(it.price))} ${esc(cat.currency || '')} / ${esc(it.unit)}</div></div>
      <label class="switch" title="متوفر"><input type="checkbox" data-stock="${esc(it.id)}" ${it.inStock ? 'checked' : ''}><span></span></label>
      <button class="icon-btn" data-edit="${esc(it.id)}" aria-label="تعديل ${esc(it.name)}">${ic('edit')}</button></div>`).join('') || `<div class="empty">${items.length ? 'لا توجد أصناف بهذا الفلتر' : 'لا توجد أصناف بعد. اضغط «صنف جديد» لإضافة أول صنف'}</div>`}</div>`;
  if (soft) window.scrollTo(0, y);
  v.querySelector('#sAddI').onclick = () => productForm(null, v);
  v.querySelector('#sLink').onclick = () => shareText(`اطلب الفريش من ${SHOP}:\n${freshLink()}`);
  v.querySelector('#sSet').onclick = () => pageSettings(v);
  v.querySelector('#sOpen').onchange = e => saveCatalog(c => ({ ...c, open: e.target.checked })).then(() => toast(e.target.checked ? 'تم فتح استقبال الطلبات' : 'تم إيقاف استقبال الطلبات', 'good')).catch(x => toast(errMsg(x), 'bad'));
  v.querySelector('#sCats').onclick = e => { const b = e.target.closest('[data-c]'); if (b) { S.stockCat = b.dataset.c; VIEWS.stock(v); } };
  const sq = v.querySelector('#sQ'); sq.oninput = () => { S.stockQ = sq.value.trim(); clearTimeout(S.stockT); S.stockT = setTimeout(() => { VIEWS.stock(v, true); const n = v.querySelector('#sQ'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 300); };
  v.querySelector('#sAllIn')?.addEventListener('click', async () => {
    const ids = new Set(shown.map(it => it.id));
    try { await saveCatalog(c => ({ ...c, items: c.items.map(it => ids.has(it.id) ? { ...it, inStock: true } : it) })); toast('تم تعليم الأصناف متوفرة', 'good'); VIEWS.stock(v, true); } catch (x) { toast(errMsg(x), 'bad'); }
  });
  v.querySelector('#sList').onchange = async e => {
    const t = e.target.closest('[data-stock]'); if (!t) return;
    const id = t.dataset.stock, on = t.checked;
    t.closest('.prod').classList.toggle('out', !on);
    try { await saveCatalog(c => ({ ...c, items: c.items.map(it => it.id === id ? { ...it, inStock: on } : it) })); }
    catch (x) { toast(errMsg(x), 'bad'); t.checked = !on; }
  };
  v.querySelector('#sList').onclick = e => { const b = e.target.closest('[data-edit]'); if (!b) return; const it = (S.catalog || catalogOf()).items.find(x => x.id === b.dataset.edit); if (it) productForm(it, v); };
};

function productForm(it, v) {
  const edit = !!it; it = it || { name: '', cat: S.stockCat && FRESH_CATS.includes(S.stockCat) ? S.stockCat : FRESH_CATS[0], unit: 'كيلو', price: '', step: 0.5, inStock: true, offer: false, offerPrice: '', desc: '' };
  const s = sheet(`${sheetHead(edit ? 'تعديل صنف' : 'صنف جديد')}<form id="fP" novalidate>
    <label class="f"><span>اسم الصنف</span><input class="in" name="n" value="${esc(it.name)}" placeholder="مثلاً: لحم غنم بدون عظم"></label>
    <div class="grid2"><label class="f"><span>القسم</span><select class="in" name="c">${FRESH_CATS.map(c => `<option ${c === it.cat ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></label>
      <label class="f"><span>الوحدة</span><select class="in" name="u">${UNITS.map(u => `<option ${u === it.unit ? 'selected' : ''}>${esc(u)}</option>`).join('')}</select></label></div>
    <div class="grid2"><label class="f"><span>السعر للوحدة</span><input class="in ltr" name="p" inputmode="decimal" value="${esc(it.price)}"></label>
      <label class="f"><span>أقل زيادة بالكمية</span><select class="in" name="s">${[0.25, 0.5, 1].map(x => `<option value="${x}" ${Number(it.step) === x ? 'selected' : ''}>${x === 0.25 ? 'ربع' : x === 0.5 ? 'نص' : 'واحد'} (${x})</option>`).join('')}</select></label></div>
    <label class="f"><span>وصف قصير (اختياري)</span><input class="in" name="d" value="${esc(it.desc)}" placeholder="مثلاً: طازج يومياً"></label>
    <label class="check"><input type="checkbox" name="i" ${it.inStock ? 'checked' : ''}>متوفر في المخزون</label>
    <label class="check"><input type="checkbox" name="o" ${it.offer ? 'checked' : ''}>عليه عرض</label>
    <label class="f ${it.offer ? '' : 'hide'}" id="opWrap"><span>سعر العرض</span><input class="in ltr" name="op" inputmode="decimal" value="${esc(it.offerPrice)}"></label>
    <div class="err" id="pErr"></div>
    <button class="btn full">${ic('check')} حفظ</button>
    ${edit ? `<button type="button" class="btn line full" id="pDel" style="margin-top:8px;color:var(--red)">${ic('trash')} حذف الصنف</button>` : ''}</form>`);
  const f = s.el.querySelector('#fP');
  f.u.onchange = () => { f.s.value = f.u.value === 'كيلو' ? '0.5' : '1'; };
  f.o.onchange = () => f.querySelector('#opWrap').classList.toggle('hide', !f.o.checked);
  f.onsubmit = async e => {
    e.preventDefault();
    const err = f.querySelector('#pErr');
    const data = { name: f.n.value.trim(), cat: f.c.value, unit: f.u.value, price: parseAmount(f.p.value), step: Number(f.s.value) || 1, desc: f.d.value.trim(), inStock: f.i.checked, offer: f.o.checked, offerPrice: f.o.checked ? parseAmount(f.op.value) : null };
    if (!data.name) return err.textContent = 'يرجى إدخال اسم الصنف';
    if (!(data.price > 0)) return err.textContent = 'يرجى إدخال سعر صحيح';
    if (data.offer && !(data.offerPrice > 0 && data.offerPrice < data.price)) return err.textContent = 'سعر العرض يجب أن يكون أقل من السعر الأصلي';
    try {
      await saveCatalog(c => ({ ...c, items: edit ? c.items.map(x => x.id === it.id ? { ...x, ...data } : x) : c.items.concat({ id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), ...data }) }));
      s.close(); toast('تم الحفظ', 'good'); VIEWS.stock(v, true);
    } catch (x) { err.textContent = errMsg(x); }
  };
  f.querySelector('#pDel')?.addEventListener('click', async () => {
    if (!(await ask(`حذف «${it.name}»؟`, 'حذف'))) return;
    try { await saveCatalog(c => ({ ...c, items: c.items.filter(x => x.id !== it.id) })); s.close(); toast('تم حذف الصنف', 'good'); VIEWS.stock(v, true); } catch (x) { toast(errMsg(x), 'bad'); }
  });
}

function pageSettings(v) {
  const cat = S.catalog || catalogOf();
  let pays = [...(cat.payments || PAYMENTS)];
  const s = sheet(`${sheetHead('إعدادات صفحة الزبائن')}<form id="fPS">
    <label class="f"><span>رسالة تظهر للزبائن أعلى الصفحة (اختياري)</span><input class="in" name="n" value="${esc(cat.notice)}" placeholder="مثلاً: التوصيل خلال ساعة داخل بغداد"></label>
    <p style="font-weight:700;font-size:14px;margin:0 0 6px">طرق الدفع</p><div class="chips" id="pyL"></div>
    <div class="row" style="margin:10px 0 14px"><input class="in" id="pyN" placeholder="طريقة دفع جديدة"><button type="button" class="btn sm line" id="pyA" style="flex:none">${ic('plus')} إضافة</button></div>
    <button class="btn full">${ic('check')} حفظ</button></form>`);
  const L = s.el.querySelector('#pyL');
  const draw = () => L.innerHTML = pays.map((p, i) => `<span class="chip">${esc(p)}<button type="button" data-pi="${i}" aria-label="حذف">${ic('x')}</button></span>`).join('') || '<span class="mute">أضف طريقة دفع واحدة على الأقل</span>';
  draw();
  L.onclick = e => { const b = e.target.closest('[data-pi]'); if (b) { pays.splice(Number(b.dataset.pi), 1); draw(); } };
  s.el.querySelector('#pyA').onclick = () => { const n = s.el.querySelector('#pyN').value.trim(); if (n && !pays.includes(n)) pays.push(n); s.el.querySelector('#pyN').value = ''; draw(); };
  s.el.querySelector('#fPS').onsubmit = async e => {
    e.preventDefault();
    if (!pays.length) return toast('أضف طريقة دفع واحدة على الأقل', 'bad');
    try { await saveCatalog(c => ({ ...c, notice: s.el.querySelector('[name=n]').value.trim(), payments: pays })); s.close(); toast('تم الحفظ', 'good'); }
    catch (x) { toast(errMsg(x), 'bad'); }
  };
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
const rangeQuery = (a, b) => query(collection(db, 'orders'), where('createdAt', '>=', Timestamp.fromDate(a)), where('createdAt', '<', Timestamp.fromDate(b)));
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
    <div class="actions"><button class="btn ghost" id="rCsv">${ic('download')} تنزيل ملف Excel</button><button class="btn line" id="rShare">${ic('share')} مشاركة الملخص</button></div>`;
  const byDrv = Object.values(rows.reduce((acc, o) => { const k = o.driverUid; acc[k] = acc[k] || { name: driverName(o), n: 0, t: 0 }; acc[k].n++; acc[k].t += Number(o.amount) || 0; return acc; }, {}));
  const summary = `تقرير التوصيل - ${SHOP}\n${R.label}\nإجمالي المبيعات: ${money(total)}\nعدد الفواتير: ${n}\nعدد الزبائن: ${uniq}${newCust !== null ? `\nزبائن جدد: ${newCust}` : ''}\n` +
    (prev ? `مقارنة مع ${R.prev.name}: ${money(prev.t || 0)} (${prev.n || 0} فاتورة)\n` : '') +
    byDrv.map(x => `- ${x.name}: ${x.n} فاتورة، ${money(x.t)}`).join('\n');
  body.querySelector('#rCsv').onclick = () => rows.length ? exportCSV(rows, `almaya-${m}-${dayKey(R.s)}.csv`) : toast('لا توجد فواتير للتنزيل');
  body.querySelector('#rShare').onclick = () => shareText(summary);
};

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
    <div class="card"><dl class="kv" style="margin:0"><dt>الاسم</dt><dd>${esc(p.name)}</dd><dt>اسم المستخدم</dt><dd class="ltr" style="text-align:start">${esc(p.username)}</dd><dt>نوع الحساب</dt><dd>${esc(ROLE[p.role])}</dd></dl></div>
    <form class="card" id="fPw" novalidate><h3 style="font-size:17px;margin-bottom:12px">${ic('lock')} تغيير كلمة المرور</h3>
      ${pwField('pOld', 'كلمة المرور الحالية')}${pwField('pNew', 'كلمة المرور الجديدة', 'new-password')}${pwField('pNew2', 'تأكيد كلمة المرور الجديدة', 'new-password')}
      <div class="err" id="pErr" role="alert"></div><button class="btn full">تغيير كلمة المرور</button></form>
    <button class="btn line full" id="aOut">${ic('logout')} تسجيل الخروج</button>`;
  v.querySelector('#aInst')?.addEventListener('click', installHelp);
  v.querySelector('#aOut').onclick = async () => { if (await ask('هل تريد تسجيل الخروج؟', 'تسجيل الخروج')) signOut(auth); };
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
const canManage = u => u.role !== 'owner' && u.id !== S.user.uid && (isOwner() || (can('users') && u.role === 'driver'));

VIEWS.users = async v => {
  if (!can('users')) return VIEWS.account(v);
  v.innerHTML = `<div class="page-h"><h2>الموظفون</h2><button class="btn sm" id="uAdd">${ic('plus')} حساب جديد</button></div><div id="uBody"><div class="spin"></div></div>`;
  v.querySelector('#uAdd').onclick = () => addUser(v);
  await loadUsers(true);
  if (S.tab !== 'users') return;
  const all = Object.values(S.users).filter(u => !u.deleted);
  const order = { owner: 0, admin: 1, stock: 2, driver: 3 };
  all.sort((a, b) => (order[a.role] - order[b.role]) || (a.name || '').localeCompare(b.name || '', 'ar'));
  const item = u => `<button class="item" data-uid="${esc(u.id)}"><span class="avatar">${esc((u.name || '?').trim().charAt(0))}</span>
    <span class="main"><span class="t">${esc(u.name)}</span><span class="s ltr" style="text-align:start">@${esc(u.username)}</span></span>
    <span style="display:flex;flex-direction:column;gap:4px;align-items:flex-end"><span class="tag ${u.role === 'driver' ? '' : 'red'}">${esc(ROLE[u.role])}</span>
    <span class="tag ${u.active ? 'ok' : 'warn'}">${u.active ? 'فعّال' : 'موقوف'}</span>${u.role !== 'admin' && Object.values(u.perms || {}).some(Boolean) ? '<span class="tag">+ صلاحيات</span>' : ''}</span></button>`;
  const body = v.querySelector('#uBody');
  const admins = all.filter(u => u.role !== 'driver'), drivers = all.filter(u => u.role === 'driver');
  body.innerHTML = `<h3 style="font-size:16px;margin:4px 0 8px" class="mute">الإدارة والمخزن</h3><div class="list">${admins.map(item).join('')}</div>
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
    ${isOwner() ? `<label class="f"><span>نوع الحساب</span><select class="in" name="r"><option value="driver">مجهّز</option><option value="admin">إدارة</option><option value="stock">مسؤول المخزن</option></select></label>
      <div id="pWrap"><p class="mute" style="margin:0 0 4px">صلاحيات إضافية (اختياري):</p>${permsBoxes({})}</div>` : ''}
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
        toast(u.active ? 'تم تجميد الحساب' : 'تم تفعيل الحساب', 'good');
      } else if (a === 'del') {
        if (!(await ask(`حذف حساب ${u.name}؟`, 'حذف', 'سيُغلق الحساب نهائياً، وتبقى فواتيره محفوظة.'))) return;
        await updateDoc(doc(db, 'users', u.id), { deleted: true, active: false, updatedAt: serverTimestamp() });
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
    ${owner ? `<label class="f"><span>نوع الحساب</span><select class="in" name="r"><option value="driver" ${u.role === 'driver' ? 'selected' : ''}>مجهّز</option><option value="admin" ${u.role === 'admin' ? 'selected' : ''}>إدارة</option><option value="stock" ${u.role === 'stock' ? 'selected' : ''}>مسؤول المخزن</option></select></label>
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
