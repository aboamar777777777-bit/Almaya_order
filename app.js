// AL-MAYA Delivery — نظام إدارة فواتير التوصيل
import {
  initializeApp, getAuth, initializeAuth, inMemoryPersistence,
  signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, onAuthStateChanged,
  updatePassword, reauthenticateWithCredential, EmailAuthProvider, deleteUser,
  initializeFirestore, persistentLocalCache, persistentMultipleTabManager,
  doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, collection, query, where, orderBy, limit,
  onSnapshot, writeBatch, serverTimestamp, increment, Timestamp,
  getAggregateFromServer, getCountFromServer, count as fcount, sum as fsum
} from './firebase.js';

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
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  camera: '<path d="M3 8.5h4l1.8-3h6.4l1.8 3h4V19H3z"/><circle cx="12" cy="13" r="3.5"/>',
  phone: '<path d="M6.6 3.5h3l1.5 4.2-2 1.3a11 11 0 0 0 5.9 5.9l1.3-2 4.2 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  send: '<path d="M21 3 10 14"/><path d="M21 3l-6.5 18-4.5-7-7-4.5z"/>',
  download: '<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>',
  share: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.4M8.2 13.2l7.6 4.4"/>',
  sliders: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
  logout: '<path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/><path d="M9 16l-4-4 4-4M5 12h11"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
  trash: '<path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13M10 11v5.5M14 11v5.5"/>',
  edit: '<path d="M4 20h4.5L19.5 9 15 4.5 4 15.5z"/><path d="M13 6.5l4.5 4.5"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  alert: '<path d="M12 3.5 2.5 20h19z"/><path d="M12 10v4.5M12 17.2v.3"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  install: '<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M12 7v7M9 11l3 3 3-3"/>',
  snow: '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/>'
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
const DAY = 864e5;
const toDate = t => (t && t.toDate) ? t.toDate() : (t instanceof Date ? t : null);
const tsOf = o => toDate(o.createdAt) || toDate(o.localAt) || new Date();
const fmtTime = d => d ? `${pad(d.getHours())}:${pad(d.getMinutes())}` : '';
const fmtDate = d => d ? `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}` : '';
const keyToDate = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d || 1); };
const fmtDayLong = k => { const d = keyToDate(k); return `${WDAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`; };
const fmtMonth = k => { const d = keyToDate(k); return `${MONTHS[d.getMonth()]} ${d.getFullYear()}`; };
const sod = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const daysAgo = d => Math.round((sod(new Date()) - sod(d)) / DAY);
const dayWord = n => n === 1 ? 'يوم' : n === 2 ? 'يومين' : n <= 10 ? `${n} أيام` : `${n} يوم`;
const relDay = d => { const n = daysAgo(d); return n <= 0 ? 'اليوم' : n === 1 ? 'أمس' : `قبل ${dayWord(n)}`; };
const num = n => (Number(n) || 0).toLocaleString('en-US', { maximumFractionDigits: 2 });
const money = n => S.settings.currency ? `${num(n)} ${S.settings.currency}` : num(n);
const sum = rows => rows.reduce((a, o) => a + (Number(o.amount) || 0), 0);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const DEV_NAME = 'Ali Baroud';
const credit = () => `<p dir="ltr" style="text-align:center;color:var(--mute);font-size:13px;margin:28px 0 6px">© 2026 <b>${esc(DEV_NAME)}</b>. All rights reserved.</p>`;
const ROLE = { owner: 'المطوّر', admin: 'إدارة', driver: 'موظف توصيل' };
const PERMS = [
  ['reports', 'عرض التقارير والمبيعات'],
  ['orders', 'عرض جميع الفواتير وصورها'],
  ['customers', 'عرض الزبائن والمتأخرين'],
  ['editOrders', 'تعديل الفواتير وحذفها'],
  ['users', 'إضافة حسابات الموظفين وتجميدها'],
  ['chatMod', 'حذف الرسائل من المحادثة']
];
const DEFAULTS = { currency: 'د.ع', countryCode: '964', overdueFactor: 1.5, singleDays: 30, requirePhoto: true };
const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

const S = {
  user: null, profile: null, settings: { ...DEFAULTS }, tab: null, shellKey: null,
  unsubs: [], unsubProfile: null, messages: [], myToday: [], allToday: null,
  users: {}, usersAt: 0, customers: null, customersAt: 0, draftPhoto: null, cust: null,
  mineMode: 'today', repMode: 'day', custMode: 'late', installEvt: null, refresh: null
};
const can = p => !!S.profile && (S.profile.role === 'owner' || (S.profile.role === 'admin' && !!(S.profile.perms || {})[p]));
const isOwner = () => S.profile?.role === 'owner';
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
const authWrap = inner => `<div class="auth"><img class="logo" src="logo.png" alt="${esc(SHOP)}">${inner}<div style="margin-top:auto">${credit()}</div></div>`;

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
    <button class="btn full" id="lBtn">دخول</button></form>`);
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
  Object.assign(S, { agg: null, profile: null, shellKey: null, tab: null, messages: [], myToday: [], allToday: null, users: {}, usersAt: 0, customers: null, customersAt: 0, draftPhoto: null, settings: { ...DEFAULTS }, settingsLoaded: false });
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
function tabsFor() {
  const T = [];
  if (S.profile.role === 'driver') {
    T.push(['new', 'فاتورة', 'plus'], ['mine', 'فواتيري', 'receipt'], ['chat', 'المحادثة', 'chat'], ['account', 'حسابي', 'user']);
  } else {
    if (can('reports') || can('orders')) T.push(['home', 'الرئيسية', 'home']);
    if (can('orders')) T.push(['orders', 'الفواتير', 'receipt']);
    if (can('reports')) T.push(['reports', 'التقارير', 'chart']);
    if (can('customers')) T.push(['customers', 'الزبائن', 'users']);
    if (T.length < 2) T.unshift(['new', 'فاتورة', 'plus']);
    T.push(['chat', 'المحادثة', 'chat']);
  }
  return T;
}

function renderShell() {
  const tabs = tabsFor();
  $app.innerHTML = `
  <header class="top"><img src="mark.png" alt=""><div class="who"><b>${esc(SHOP)}</b><small id="whoLine"></small></div>
    <button class="icon-btn" id="menuBtn" aria-label="القائمة">${ic('menu')}</button></header>
  <main id="view"></main>
  <nav class="nav">${tabs.map(t => `<button data-tab="${t[0]}">${ic(t[2])}<span>${t[1]}</span>${t[0] === 'chat' ? '<i class="dot hide" id="chatDot"></i>' : ''}</button>`).join('')}</nav>`;
  updateTop();
  document.querySelector('.nav').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) go(b.dataset.tab); });
  document.getElementById('menuBtn').onclick = openMenu;
  const keep = S.tab && (tabs.some(t => t[0] === S.tab) || ['users', 'settings', 'account', 'new', 'mine'].includes(S.tab));
  go(keep ? S.tab : tabs[0][0]);
  onMessages();
}

function updateTop() {
  const w = document.getElementById('whoLine');
  if (w && S.profile) w.textContent = `${S.profile.name} · ${ROLE[S.profile.role] || ''}`;
}

function openMenu() {
  const items = [];
  if (S.profile.role !== 'driver') items.push(['new', 'plus', 'فاتورة جديدة'], ['mine', 'receipt', 'فواتيري']);
  if (can('users')) items.push(['users', 'users', 'الموظفون والحسابات']);
  if (isOwner()) items.push(['settings', 'sliders', 'الإعدادات']);
  items.push(['account', 'user', 'حسابي وكلمة المرور']);
  if (!isStandalone()) items.push(['install', 'install', 'تثبيت التطبيق على الشاشة']);
  items.push(['logout', 'logout', 'تسجيل الخروج']);
  const s = sheet(`${sheetHead('القائمة')}<div class="menu">${items.map(i => `<button data-m="${i[0]}">${ic(i[1])}${esc(i[2])}</button>`).join('')}</div>${credit()}`);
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

async function saveOrder({ phone, name, address, amount, note, img }) {
  const uid = S.user.uid, now = new Date();
  const ref = doc(collection(db, 'orders'));
  const b = writeBatch(db);
  b.set(ref, {
    driverUid: uid, driverName: S.profile.name, customerPhone: phone, customerName: name, address, amount, note,
    hasPhoto: !!img, day: dayKey(now), month: monthKey(now), createdAt: serverTimestamp(), localAt: Timestamp.fromDate(now)
  });
  if (img) b.set(doc(db, 'photos', ref.id), { img, driverUid: uid, day: dayKey(now), createdAt: serverTimestamp() });
  b.set(doc(db, 'customerStats', phone), { phone, name, count: increment(1), total: increment(amount), lastAt: serverTimestamp(), lastBy: uid }, { merge: true });
  const commit = b.commit();
  upsertCustomer(phone, name, address).catch(e => console.warn('customer', e));
  const r = await Promise.race([commit.then(() => 'ok'), sleep(7000).then(() => 'pending')]);
  if (r === 'pending') commit.catch(e => toast(`لم تُحفظ فاتورة ${name}: ${errMsg(e)}`, 'bad'));
  return r;
}

async function upsertCustomer(phone, name, address) {
  const ref = doc(db, 'customers', phone), uid = S.user.uid;
  let c = S.cust && S.cust.phone === phone && S.cust.exists !== null ? S.cust : null;
  if (!c) { try { const s = await getDoc(ref); c = { exists: s.exists(), data: s.data() }; } catch (e) { c = null; } }
  if (c && c.exists) {
    const addr = address || c.data.address || '';
    if (c.data.name !== name || (c.data.address || '') !== addr) await updateDoc(ref, { name, address: addr, updatedAt: serverTimestamp(), updatedBy: uid });
  } else {
    await setDoc(ref, { phone, name, address, firstAt: serverTimestamp(), createdBy: uid }, { merge: !c });
  }
}

function orderItem(o, { driver = false, date = false } = {}) {
  const d = tsOf(o);
  const sub = [date ? fmtDate(d) + ' ' + fmtTime(d) : fmtTime(d)];
  if (driver) sub.push(esc(driverName(o)));
  return `<button class="item" data-oid="${esc(o.id)}"><span class="avatar">${ic('receipt')}</span>
    <span class="main"><span class="t">${esc(o.customerName || o.customerPhone)}</span>
    <span class="s"><span class="ltr">${esc(sub[0])}</span>${sub[1] ? ' · ' + sub[1] : ''}${o._pending ? ' · <span class="tag warn">قيد الإرسال</span>' : ''}</span></span>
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
    <a class="btn sm line" href="${esc(waLink(phone, text))}" target="_blank" rel="noopener">${ic('chat')} واتساب</a>`;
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
      <dt>الموظف</dt><dd>${esc(driverName(o))}</dd>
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
        updateDoc(doc(db, 'customerStats', o.customerPhone), { count: increment(-1), total: increment(-(Number(o.amount) || 0)) }).catch(() => {});
        s.close(); toast('تم حذف الفاتورة', 'good'); S.refresh && S.refresh();
      } catch (x) { toast(errMsg(x), 'bad'); }
    }
  });
}

function editOrder(o) {
  const s = sheet(`${sheetHead('تعديل الفاتورة')}<form id="fE">
    <label class="f"><span>اسم الزبون</span><input class="in" name="n" value="${esc(o.customerName)}"></label>
    <label class="f"><span>العنوان</span><input class="in" name="a" value="${esc(o.address)}"></label>
    <label class="f"><span>القيمة</span><input class="in ltr" name="m" inputmode="decimal" value="${esc(o.amount)}"></label>
    <label class="f"><span>ملاحظة</span><input class="in" name="t" value="${esc(o.note)}"></label>
    <div class="err" id="eErr"></div><button class="btn full">حفظ التعديل</button></form>`);
  const f = s.el.querySelector('#fE');
  f.onsubmit = async e => {
    e.preventDefault();
    const amount = parseAmount(f.m.value);
    if (!(amount >= 0)) return f.querySelector('#eErr').textContent = 'يرجى إدخال قيمة صحيحة';
    try {
      await updateDoc(doc(db, 'orders', o.id), { customerName: f.n.value.trim(), address: f.a.value.trim(), amount, note: f.t.value.trim(), editedAt: serverTimestamp(), editedBy: S.user.uid });
      const diff = amount - (Number(o.amount) || 0);
      if (diff) updateDoc(doc(db, 'customerStats', o.customerPhone), { total: increment(diff) }).catch(() => {});
      s.close(); toast('تم حفظ التعديل', 'good'); S.refresh && S.refresh();
    } catch (x) { f.querySelector('#eErr').textContent = errMsg(x); }
  };
}

/* ---------------- view: new invoice ---------------- */
VIEWS.new = v => {
  const st = S.settings;
  v.innerHTML = `
  <div class="hero" style="margin-bottom:14px"><div class="lbl">مبيعاتك اليوم</div>
    <div class="big" id="tSum">${esc(money(sum(S.myToday)))}</div><div class="sub" id="tCnt">${S.myToday.length} فاتورة</div></div>
  <form id="fNew" autocomplete="off" novalidate>
    <button type="button" class="photo" id="pPick">${S.draftPhoto ? `<img src="${S.draftPhoto}" alt="صورة الفاتورة"><span class="chg">تغيير الصورة</span>` : `${ic('camera')}<span>التقط صورة الفاتورة${st.requirePhoto ? '' : ' (اختياري)'}</span>`}</button>
    <input type="file" id="pFile" accept="image/*" capture="environment" class="hide">
    <label class="f"><span>رقم هاتف الزبون</span><input class="in ltr" id="nPhone" type="tel" inputmode="tel" autocomplete="off" placeholder="07xx xxx xxxx"></label>
    <div class="cust-state" id="cState" aria-live="polite"></div>
    <label class="f"><span>اسم الزبون</span><input class="in" id="nName" autocomplete="off"></label>
    <label class="f"><span>العنوان أو المنطقة</span><input class="in" id="nAddr" autocomplete="off"></label>
    <label class="f"><span>قيمة الفاتورة${st.currency ? ` (${esc(st.currency)})` : ''}</span><input class="in ltr" id="nAmt" inputmode="decimal" placeholder="0"></label>
    <label class="f"><span>ملاحظة (اختياري)</span><input class="in" id="nNote" autocomplete="off"></label>
    <div class="err" id="nErr" role="alert"></div>
    <button class="btn full" id="nSave">${ic('check')} حفظ الفاتورة</button>
  </form>`;
  const f = v.querySelector('#fNew'), q = id => f.querySelector('#' + id);
  const pick = q('pPick'), file = q('pFile'), phone = q('nPhone'), name = q('nName'), addr = q('nAddr'), cs = q('cState');
  S.cust = null;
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
  [name, addr].forEach(i => i.oninput = () => delete i.dataset.auto);
  async function lookup(p) {
    cs.innerHTML = '<span class="mute">جارٍ البحث عن الزبون...</span>';
    try {
      const s = await getDoc(doc(db, 'customers', p));
      if (keyPhone(phone.value) !== p) return;
      if (s.exists()) {
        const c = s.data(); S.cust = { phone: p, exists: true, data: c };
        cs.innerHTML = `<span class="tag ok">زبون مسجّل: ${esc(c.name || '')}</span>`;
        if (!name.value || name.dataset.auto) { name.value = c.name || ''; name.dataset.auto = '1'; }
        if (!addr.value || addr.dataset.auto) { addr.value = c.address || ''; addr.dataset.auto = '1'; }
      } else { S.cust = { phone: p, exists: false }; cs.innerHTML = '<span class="tag red">زبون جديد</span>'; }
    } catch (e) { S.cust = { phone: p, exists: null }; cs.textContent = ''; }
  }
  f.onsubmit = async e => {
    e.preventDefault();
    const err = q('nErr'), btn = q('nSave'); err.textContent = '';
    const data = { phone: keyPhone(phone.value), name: name.value.trim(), address: addr.value.trim(), amount: parseAmount(q('nAmt').value), note: q('nNote').value.trim(), img: S.draftPhoto };
    if (data.phone.length < 5 || data.phone.length > 20) return err.textContent = 'يرجى إدخال رقم هاتف صحيح';
    if (!data.name) return err.textContent = 'يرجى إدخال اسم الزبون';
    if (!(data.amount > 0)) return err.textContent = 'يرجى إدخال قيمة الفاتورة';
    if (S.settings.requirePhoto && !data.img) return err.textContent = 'يرجى التقاط صورة الفاتورة';
    btn.disabled = true; btn.textContent = 'جارٍ الحفظ...';
    try {
      const r = await saveOrder(data);
      toast(r === 'pending' ? 'حُفظت على الجهاز، وستُرسل تلقائياً عند عودة الإنترنت' : 'تم حفظ الفاتورة', 'good');
      S.draftPhoto = null; S.cust = null;
      if (S.tab === 'new') VIEWS.new(v);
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
  body.innerHTML = `<div class="stats"><div class="stat"><small>عدد الفواتير</small><b>${rows.length}</b></div><div class="stat"><small>المجموع</small><b>${esc(money(sum(rows)))}</b></div></div>
    <div class="list" id="mList">${rows.map(o => orderItem(o, { date: S.mineMode === 'month' })).join('') || '<div class="empty">لا توجد فواتير بعد</div>'}</div>`;
  bindOrderList(body.querySelector('#mList'), () => rows);
};

/* ---------------- view: admin home ---------------- */
function driverBars(rows) {
  const by = {};
  Object.values(S.users).filter(u => u.role === 'driver' && u.active && !u.deleted).forEach(u => by[u.id] = { name: u.name, n: 0, t: 0 });
  rows.forEach(o => { const k = o.driverUid; by[k] = by[k] || { name: driverName(o), n: 0, t: 0 }; by[k].n++; by[k].t += Number(o.amount) || 0; });
  const list = Object.values(by).sort((a, b) => b.t - a.t);
  const max = Math.max(1, ...list.map(x => x.t));
  if (!list.length) return '<div class="empty">لا يوجد موظفون بعد</div>';
  return `<div class="bars">${list.map(x => `<div class="bar"><span>${esc(x.name)}</span><span class="track"><span class="fill" style="width:${(x.t / max * 100).toFixed(1)}%"></span></span><b>${x.n} · ${esc(money(x.t))}</b></div>`).join('')}</div>`;
}

async function periodTotals() {
  if (S.agg && Date.now() - S.agg.at < 90000) return S.agg;
  try {
    const now = new Date(), ws = weekStart(now), ms = new Date(now.getFullYear(), now.getMonth(), 1), end = addDays(sod(now), 1);
    const [w, m] = await Promise.all([aggregate(ws, end), aggregate(ms, end)]);
    S.agg = { w, m, at: Date.now() };
    return S.agg;
  } catch (e) { console.warn('agg', e); return null; }
}

VIEWS.home = v => {
  const rows = (S.allToday || []).slice().sort((a, b) => tsOf(b) - tsOf(a));
  const total = sum(rows);
  S.refresh = null;
  v.innerHTML = `
  <div class="hero" style="margin-bottom:12px"><div class="lbl">مبيعات التوصيل اليوم · ${esc(fmtDayLong(dayKey()))}</div>
    <div class="big">${S.allToday ? esc(money(total)) : '...'}</div>
    <div class="sub">${rows.length} فاتورة${rows.length ? ` · متوسط الفاتورة ${esc(money(total / rows.length))}` : ''}</div></div>
  <div class="stats" id="hAgg"><div class="stat"><small>هذا الأسبوع</small><b data-k="w">...</b><span class="mute" style="font-size:13px;display:block" data-k="wn"></span></div>
    <div class="stat"><small>هذا الشهر</small><b data-k="m">...</b><span class="mute" style="font-size:13px;display:block" data-k="mn"></span></div></div>
  ${can('customers') ? `<button class="item" id="goLate" style="margin-bottom:12px"><span class="avatar" style="background:var(--warn-s);color:var(--warn)">${ic('clock')}</span>
    <span class="main"><span class="t">الزبائن المتأخرون</span><span class="s" id="lateCnt">جارٍ الحساب...</span></span></button>` : ''}
  <div class="card"><h3 style="font-size:17px;margin-bottom:12px">أداء الموظفين اليوم</h3>${driverBars(rows)}</div>
  <div class="page-h" style="margin-top:16px"><h3 style="font-size:18px">آخر الفواتير</h3>${can('orders') ? '<button class="btn sm ghost" id="allO">كل الفواتير</button>' : ''}</div>
  <div class="list" id="hList">${rows.slice(0, 8).map(o => orderItem(o, { driver: true })).join('') || '<div class="empty">لا توجد فواتير اليوم بعد</div>'}</div>`;
  bindOrderList(v.querySelector('#hList'), () => rows);
  periodTotals().then(t => {
    const box = v.querySelector('#hAgg'); if (!box || !t) return;
    const set = (k, val) => { const el = box.querySelector(`[data-k="${k}"]`); if (el) el.textContent = val; };
    set('w', money(t.w.t || 0)); set('wn', `${t.w.n || 0} فاتورة`); set('m', money(t.m.t || 0)); set('mn', `${t.m.n || 0} فاتورة`);
    box.onclick = () => { S.repMode = 'month'; S.repMonth = monthKey(); go('reports'); };
  });
  v.querySelector('#allO')?.addEventListener('click', () => go('orders'));
  const gl = v.querySelector('#goLate');
  if (gl) {
    gl.onclick = () => { S.custMode = 'late'; go('customers'); };
    loadCustomers().then(list => { const n = list.filter(c => c.overdue).length; const el = v.querySelector('#lateCnt'); if (el) el.textContent = n ? `${n} زبون تأخروا عن موعد طلبهم المعتاد` : 'لا يوجد زبائن متأخرون'; })
      .catch(() => { const el = v.querySelector('#lateCnt'); if (el) el.textContent = 'اضغط للعرض'; });
  }
};

/* ---------------- view: all orders ---------------- */
VIEWS.orders = async (v, soft) => {
  if (!can('orders')) return VIEWS.account(v);
  S.ordersDate = S.ordersDate || dayKey();
  if (!soft) {
    v.innerHTML = `<div class="page-h"><h2>الفواتير</h2></div>
    <div class="filters"><input class="in" type="date" id="oD" value="${esc(S.ordersDate)}" max="${dayKey()}"><select class="in" id="oW"><option value="">جميع الموظفين</option></select></div>
    <div class="search">${ic('search')}<input class="in" id="oQ" placeholder="ابحث باسم الزبون أو رقمه"></div><div id="oBody"><div class="spin"></div></div>`;
    const sel = v.querySelector('#oW');
    loadUsers().then(us => {
      Object.values(us).filter(u => !u.deleted).forEach(u => { const o = document.createElement('option'); o.value = u.id; o.textContent = u.name; sel.appendChild(o); });
      if (S.ordersDriver) sel.value = S.ordersDriver;
    });
    v.querySelector('#oD').onchange = e => { S.ordersDate = e.target.value || dayKey(); VIEWS.orders(v, true); };
    sel.onchange = () => { S.ordersDriver = sel.value; S.ordersDraw && S.ordersDraw(); };
    v.querySelector('#oQ').oninput = () => S.ordersDraw && S.ordersDraw();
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
  function draw() {
    const qv = normPhone(v.querySelector('#oQ').value), qt = v.querySelector('#oQ').value.trim();
    const w = v.querySelector('#oW').value;
    const shown = S.ordersShown = all.filter(o => (!w || o.driverUid === w) && (!qt || (o.customerName || '').includes(qt) || (qv && (o.customerPhone || '').includes(qv))));
    body.innerHTML = `<p class="mute" style="margin:0 0 10px">${esc(fmtDayLong(S.ordersDate))} · ${shown.length} فاتورة · <b style="color:var(--ink)">${esc(money(sum(shown)))}</b></p>
      <div class="list" id="oList">${shown.map(o => orderItem(o, { driver: true })).join('') || '<div class="empty">لا توجد فواتير</div>'}</div>`;
  }
  S.ordersDraw = draw; draw();
  if (!body.dataset.bound) { body.dataset.bound = 1; bindOrderList(body, () => S.ordersShown || []); }
};

/* ---------------- view: reports ---------------- */
const WEEK_START = 6; // السبت
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const weekStart = d => { const x = sod(d); x.setDate(x.getDate() - ((x.getDay() - WEEK_START + 7) % 7)); return x; };
const fmtShort = d => `${d.getDate()} ${MONTHS[d.getMonth()]}`;
const WSHORT = ['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];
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
  return `<table class="t"><thead><tr><th>الموظف</th><th>الفواتير</th><th>الزبائن</th><th>المجموع</th><th>النسبة</th></tr></thead><tbody>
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
  const head = ['التاريخ', 'الوقت', 'الموظف', 'الزبون', 'الهاتف', 'العنوان', 'القيمة', 'ملاحظة'];
  const lines = [head.map(q).join(',')].concat(rows.slice().sort((a, b) => tsOf(a) - tsOf(b)).map(o => {
    const d = tsOf(o);
    return [fmtDate(d), fmtTime(d), driverName(o), o.customerName, `="${o.customerPhone || ''}"`, o.address, o.amount, o.note].map(q).join(',');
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
    <div class="card"><h3 style="font-size:17px;margin-bottom:10px">أداء الموظفين</h3>${driverTable(rows)}</div>
    <div class="card"><h3 style="font-size:17px;margin-bottom:10px">أكثر الزبائن شراءً</h3>${top.length ? `<table class="t"><thead><tr><th>الزبون</th><th>الطلبات</th><th>المجموع</th></tr></thead><tbody>${top.map(c => `<tr><td>${esc(c.name)}<div class="mute ltr" style="font-size:12px;text-align:start">${esc(c.phone)}</div></td><td>${c.n}</td><td class="n">${esc(money(c.t))}</td></tr>`).join('')}</tbody></table>` : '<div class="empty">لا توجد بيانات</div>'}</div>
    <div class="actions"><button class="btn ghost" id="rCsv">${ic('download')} تنزيل ملف Excel</button><button class="btn line" id="rShare">${ic('share')} مشاركة الملخص</button></div>`;
  const byDrv = Object.values(rows.reduce((acc, o) => { const k = o.driverUid; acc[k] = acc[k] || { name: driverName(o), n: 0, t: 0 }; acc[k].n++; acc[k].t += Number(o.amount) || 0; return acc; }, {}));
  const summary = `تقرير التوصيل - ${SHOP}\n${R.label}\nإجمالي المبيعات: ${money(total)}\nعدد الفواتير: ${n}\nعدد الزبائن: ${uniq}${newCust !== null ? `\nزبائن جدد: ${newCust}` : ''}\n` +
    (prev ? `مقارنة مع ${R.prev.name}: ${money(prev.t || 0)} (${prev.n || 0} فاتورة)\n` : '') +
    byDrv.map(x => `- ${x.name}: ${x.n} فاتورة، ${money(x.t)}`).join('\n');
  body.querySelector('#rCsv').onclick = () => rows.length ? exportCSV(rows, `almaya-${m}-${dayKey(R.s)}.csv`) : toast('لا توجد فواتير للتنزيل');
  body.querySelector('#rShare').onclick = () => shareText(summary);
};

/* ---------------- view: customers ---------------- */
async function loadCustomers(force) {
  if (!force && S.customers && Date.now() - S.customersAt < 180000) return S.customers;
  const [cs, st] = await Promise.all([getDocs(collection(db, 'customers')), getDocs(collection(db, 'customerStats'))]);
  const map = {};
  cs.docs.forEach(d => map[d.id] = { phone: d.id, ...d.data() });
  st.docs.forEach(d => { const x = d.data(); map[d.id] = { phone: d.id, name: x.name, ...(map[d.id] || {}), count: x.count || 0, total: x.total || 0, lastAt: x.lastAt }; });
  const f = Number(S.settings.overdueFactor) || 1.5, single = Number(S.settings.singleDays) || 30, now = Date.now();
  const list = Object.values(map).filter(c => c.count > 0).map(c => {
    const last = toDate(c.lastAt), first = toDate(c.firstAt);
    const since = last ? daysAgo(last) : 0;
    let usual = null, due = single;
    if (c.count >= 2 && first && last && last > first) { usual = Math.max(1, (last - first) / DAY / (c.count - 1)); due = Math.max(usual * f, usual + 2); }
    const contacted = toDate(c.contactedAt);
    const recentContact = contacted && last && contacted > last && (now - contacted) < 7 * DAY;
    const late = Math.round(since - due);
    return { ...c, last, since, usual, late, overdue: late > 0 && !recentContact, contacted };
  });
  S.customers = list; S.customersAt = Date.now();
  return list;
}

VIEWS.customers = async (v, soft) => {
  if (!can('customers')) return VIEWS.account(v);
  if (!soft) v.innerHTML = `<div class="page-h"><h2>الزبائن</h2><button class="btn sm line" id="cRef">تحديث</button></div>
    <div class="seg" id="cSeg"><button data-k="late">المتأخرون</button><button data-k="all">جميع الزبائن</button></div>
    <div class="search">${ic('search')}<input class="in" id="cQ" placeholder="ابحث بالاسم أو الرقم أو المنطقة"></div>
    <div id="cSortBox"></div><div id="cBody"><div class="spin"></div></div>`;
  const body = v.querySelector('#cBody');
  let list;
  try { list = await loadCustomers(soft === 'force'); }
  catch (e) { body.innerHTML = `<div class="empty">${esc(errMsg(e))}</div>`; return; }
  if (S.tab !== 'customers') return;
  S.refresh = () => { S.customersAt = 0; VIEWS.customers(v, true); };
  v.querySelector('#cRef').onclick = () => { body.innerHTML = '<div class="spin"></div>'; VIEWS.customers(v, 'force'); };
  const seg = v.querySelector('#cSeg');
  const lateN = list.filter(c => c.overdue).length;
  seg.innerHTML = `<button data-k="late">المتأخرون (${lateN})</button><button data-k="all">جميع الزبائن (${list.length})</button>`;
  seg.querySelectorAll('button').forEach(b => { b.classList.toggle('on', b.dataset.k === S.custMode); b.onclick = () => { S.custMode = b.dataset.k; VIEWS.customers(v, true); }; });
  const sb = v.querySelector('#cSortBox');
  sb.innerHTML = S.custMode === 'all' ? `<div class="filters" style="grid-template-columns:1fr"><select class="in" id="cSort">
    <option value="last">ترتيب: آخر طلب</option><option value="count">ترتيب: الأكثر طلبات</option><option value="total">ترتيب: الأعلى قيمة</option></select></div>` : '';
  const sortSel = sb.querySelector('#cSort');
  if (sortSel) { sortSel.value = S.custSort || 'last'; sortSel.onchange = () => { S.custSort = sortSel.value; draw(); }; }
  const qi = v.querySelector('#cQ'); qi.oninput = () => draw();
  function card(c) {
    const habit = c.usual ? `يطلب كل ${dayWord(Math.round(c.usual))} تقريباً` : 'طلب مرة واحدة';
    return `<div class="card" style="padding:14px">
      <div class="row" style="align-items:flex-start;gap:8px"><div><b>${esc(c.name || 'بدون اسم')}</b>
        <div class="mute ltr" style="text-align:start;font-size:14px">${esc(c.phone)}</div>${c.address ? `<div class="mute" style="font-size:14px">${esc(c.address)}</div>` : ''}</div>
        <div style="flex:none;text-align:end">${c.overdue ? `<span class="tag warn">متأخر ${esc(dayWord(c.late))}</span>` : (c.contacted && c.contacted > c.last ? '<span class="tag ok">تم التواصل</span>' : '')}</div></div>
      <div class="mute" style="font-size:13px;margin-top:6px">آخر طلب ${esc(c.last ? relDay(c.last) : '—')} · ${esc(habit)} · ${c.count} طلب · ${esc(money(c.total))}</div>
      <div class="actions">${contactButtons(c.phone, c.name)}${c.overdue ? `<button class="btn sm ghost" data-contact="${esc(c.phone)}">${ic('check')} تم التواصل</button>` : ''}<button class="btn sm line" data-cd="${esc(c.phone)}">التفاصيل</button></div></div>`;
  }
  let shown = [];
  function draw() {
    const qt = qi.value.trim(), qp = normPhone(qt);
    let L = S.custMode === 'late' ? list.filter(c => c.overdue).sort((a, b) => b.late - a.late) : list.slice();
    if (S.custMode === 'all') { const k = S.custSort || 'last'; L.sort((a, b) => k === 'count' ? b.count - a.count : k === 'total' ? b.total - a.total : (b.last || 0) - (a.last || 0)); }
    if (qt) L = L.filter(c => (c.name || '').includes(qt) || (c.address || '').includes(qt) || (qp && c.phone.includes(qp)));
    shown = L;
    body.innerHTML = L.length ? L.slice(0, 150).map(card).join('') + (L.length > 150 ? `<p class="mute" style="text-align:center">يوجد ${L.length - 150} زبون إضافي، استخدم البحث</p>` : '')
      : `<div class="empty">${S.custMode === 'late' ? 'لا يوجد زبائن متأخرون حالياً' : 'لا يوجد زبائن بعد'}</div>`;
  }
  draw();
  if (!body.dataset.bound) {
    body.dataset.bound = 1;
    body.addEventListener('click', async e => {
      const ct = e.target.closest('[data-contact]'), cd = e.target.closest('[data-cd]');
      if (ct) {
        try { await setDoc(doc(db, 'customers', ct.dataset.contact), { contactedAt: serverTimestamp(), contactedBy: S.user.uid }, { merge: true }); }
        catch (x) { return toast(errMsg(x), 'bad'); }
        const c = (S.customers || []).find(x => x.phone === ct.dataset.contact); if (c) { c.overdue = false; c.contacted = new Date(); }
        toast('تم التسجيل، وسيظهر مجدداً إذا استمر تأخره', 'good'); VIEWS.customers(v, true);
      }
      if (cd) { const c = (S.customers || []).find(x => x.phone === cd.dataset.cd); if (c) customerDetail(c, v); }
    });
  }
};

function customerDetail(c, v) {
  const showOrders = can('orders') || can('reports');
  const s = sheet(`${sheetHead(c.name || c.phone)}
    <dl class="kv"><dt>الهاتف</dt><dd class="ltr" style="text-align:start">${esc(c.phone)}</dd>
      <dt>العنوان</dt><dd>${esc(c.address || '—')}</dd>
      <dt>أول طلب</dt><dd>${esc(c.firstAt ? fmtDate(toDate(c.firstAt)) : '—')}</dd>
      <dt>آخر طلب</dt><dd>${esc(c.last ? `${fmtDate(c.last)} (${relDay(c.last)})` : '—')}</dd>
      <dt>عدد الطلبات</dt><dd>${c.count}</dd><dt>المجموع</dt><dd>${esc(money(c.total))}</dd>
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
    const e2 = sheet(`${sheetHead('تعديل بيانات الزبون')}<form id="fC">
      <label class="f"><span>الاسم</span><input class="in" name="n" value="${esc(c.name)}"></label>
      <label class="f"><span>العنوان</span><input class="in" name="a" value="${esc(c.address)}"></label>
      <div class="err" id="cErr"></div><button class="btn full">حفظ</button></form>`);
    const f = e2.el.querySelector('#fC');
    f.onsubmit = async ev => {
      ev.preventDefault();
      try {
        await setDoc(doc(db, 'customers', c.phone), { name: f.n.value.trim(), address: f.a.value.trim(), updatedAt: serverTimestamp(), updatedBy: S.user.uid }, { merge: true });
        c.name = f.n.value.trim(); c.address = f.a.value.trim(); e2.close(); toast('تم الحفظ', 'good'); VIEWS.customers(v, true);
      } catch (x) { f.querySelector('#cErr').textContent = errMsg(x); }
    };
  };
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
  const top = c.getBoundingClientRect().top + window.scrollY;
  c.style.height = Math.max(260, vh - top - nav.offsetHeight - 10) + 'px';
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
    <button class="btn line full" id="aOut">${ic('logout')} تسجيل الخروج</button>${credit()}`;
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
  const order = { owner: 0, admin: 1, driver: 2 };
  all.sort((a, b) => (order[a.role] - order[b.role]) || (a.name || '').localeCompare(b.name || '', 'ar'));
  const item = u => `<button class="item" data-uid="${esc(u.id)}"><span class="avatar">${esc((u.name || '?').trim().charAt(0))}</span>
    <span class="main"><span class="t">${esc(u.name)}</span><span class="s ltr" style="text-align:start">@${esc(u.username)}</span></span>
    <span style="display:flex;flex-direction:column;gap:4px;align-items:flex-end"><span class="tag ${u.role === 'driver' ? '' : 'red'}">${esc(ROLE[u.role])}</span>
    <span class="tag ${u.active ? 'ok' : 'warn'}">${u.active ? 'فعّال' : 'موقوف'}</span></span></button>`;
  const body = v.querySelector('#uBody');
  const admins = all.filter(u => u.role !== 'driver'), drivers = all.filter(u => u.role === 'driver');
  body.innerHTML = `<h3 style="font-size:16px;margin:4px 0 8px" class="mute">الإدارة</h3><div class="list">${admins.map(item).join('')}</div>
    <h3 style="font-size:16px;margin:18px 0 8px" class="mute">موظفو التوصيل (${drivers.length})</h3><div class="list">${drivers.map(item).join('') || '<div class="empty">لا يوجد موظفون بعد. اضغط «حساب جديد»</div>'}</div>`;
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
    ${isOwner() ? `<label class="f"><span>نوع الحساب</span><select class="in" name="r"><option value="driver">موظف توصيل</option><option value="admin">إدارة</option></select></label>
      <div id="pWrap" class="hide"><p class="mute" style="margin:0 0 4px">صلاحيات حساب الإدارة:</p>${permsBoxes({ reports: true, orders: true, customers: true })}</div>` : ''}
    <div class="err" id="uErr" role="alert"></div><button class="btn full" id="uBtn">إنشاء الحساب</button></form>`);
  const f = s.el.querySelector('#fU');
  f.r?.addEventListener('change', () => f.querySelector('#pWrap').classList.toggle('hide', f.r.value !== 'admin'));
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
      if (role === 'admin') data.perms = readPerms(f);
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
    ${u.role === 'admin' ? `<p class="mute" style="margin:0 0 6px">الصلاحيات:</p><div class="list" style="gap:4px;margin-bottom:10px">${PERMS.filter(([k]) => (u.perms || {})[k]).map(([, l]) => `<span class="tag red" style="align-self:flex-start">${esc(l)}</span>`).join('') || '<span class="mute">لا توجد صلاحيات</span>'}</div>` : ''}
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
    ${owner ? `<label class="f"><span>نوع الحساب</span><select class="in" name="r"><option value="driver" ${u.role === 'driver' ? 'selected' : ''}>موظف توصيل</option><option value="admin" ${u.role === 'admin' ? 'selected' : ''}>إدارة</option></select></label>
      <div id="pWrap" class="${u.role === 'admin' ? '' : 'hide'}"><p class="mute" style="margin:0 0 4px">صلاحيات حساب الإدارة:</p>${permsBoxes(u.perms || {})}</div>` : ''}
    <div class="err" id="euErr"></div><button class="btn full">حفظ</button></form>`);
  const f = s.el.querySelector('#fEU');
  f.r?.addEventListener('change', () => f.querySelector('#pWrap').classList.toggle('hide', f.r.value !== 'admin'));
  f.onsubmit = async e => {
    e.preventDefault();
    const name = f.n.value.trim(); if (!name) return f.querySelector('#euErr').textContent = 'يرجى إدخال الاسم';
    const data = { name, updatedAt: serverTimestamp() };
    if (owner) { data.role = f.r.value; data.perms = data.role === 'admin' ? readPerms(f) : {}; }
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
    <div class="stats" id="sAgg" style="margin-bottom:10px">
      <div class="stat"><small>مبيعات هذا الشهر</small><b data-k="mt">...</b></div><div class="stat"><small>فواتير هذا الشهر</small><b data-k="mn">...</b></div>
      <div class="stat"><small>مبيعات هذا الأسبوع</small><b data-k="wt">...</b></div><div class="stat"><small>فواتير هذا الأسبوع</small><b data-k="wn">...</b></div>
      <div class="stat"><small>إجمالي الزبائن</small><b data-k="c">...</b></div><div class="stat"><small>الموظفون النشطون</small><b data-k="u">...</b></div></div>
    <button class="btn ghost full" id="sRep">${ic('chart')} التقارير التفصيلية</button></div>
  <form class="card" id="fS">
    <div class="grid2"><label class="f"><span>العملة</span><input class="in" name="c" value="${esc(st.currency)}" placeholder="د.ع"></label>
    <label class="f"><span>مفتاح الدولة</span><input class="in ltr" name="cc" inputmode="numeric" value="${esc(st.countryCode)}" placeholder="964"></label></div>
    <label class="f"><span>متى يُعتبر الزبون متأخراً؟</span><select class="in" name="of">
      <option value="1.3">مبكراً: عند تأخر بسيط عن معدله المعتاد</option><option value="1.5">متوسط: عند تأخره بنصف مدته المعتادة</option><option value="2">متساهل: عند مرور ضعف مدته المعتادة</option></select></label>
    <label class="f"><span>بعد كم يوماً يُعتبر الزبون الذي طلب مرة واحدة متأخراً؟</span><input class="in ltr" name="sd" inputmode="numeric" value="${esc(st.singleDays)}"></label>
    <label class="check"><input type="checkbox" name="rp" ${st.requirePhoto ? 'checked' : ''}>صورة الفاتورة إجبارية</label>
    <div class="err" id="sErr"></div><button class="btn full">حفظ الإعدادات</button></form>
  <div class="card"><h3 style="font-size:17px;margin-bottom:6px">رابط التطبيق للموظفين</h3><p class="mute ltr" style="text-align:start;overflow-wrap:anywhere;margin:0 0 10px">${esc(link)}</p>
    <button class="btn ghost full" id="sLink">${ic('share')} مشاركة الرابط</button></div>
  <div class="card"><h3 style="font-size:17px;margin-bottom:6px">تنظيف صور الفواتير القديمة</h3>
    <p class="mute" style="margin:0 0 10px">تشغل الصور مساحة التخزين. يمكنك حذف الصور الأقدم من مدة محددة مع بقاء الفواتير نفسها. يُفضّل استخدام شبكة Wi-Fi.</p>
    <div class="row"><select class="in" id="sMo"><option value="3">أقدم من 3 أشهر</option><option value="6" selected>أقدم من 6 أشهر</option><option value="12">أقدم من سنة</option></select>
    <button class="btn line" id="sClean" style="flex:none">${ic('trash')} حذف</button></div></div>`;
  const box = v.querySelector('#sAgg'), put = (k, val) => { const el = box.querySelector(`[data-k="${k}"]`); if (el) el.textContent = val; };
  v.querySelector('#sRep').onclick = () => go('reports');
  periodTotals().then(t => { if (!t) return; put('mt', money(t.m.t || 0)); put('mn', num(t.m.n || 0)); put('wt', money(t.w.t || 0)); put('wn', num(t.w.n || 0)); });
  getCountFromServer(collection(db, 'customerStats')).then(x => put('c', num(x.data().count))).catch(() => put('c', '—'));
  loadUsers().then(us => put('u', num(Object.values(us).filter(u => u.active && !u.deleted).length)));
  const f = v.querySelector('#fS');
  f.of.value = String(st.overdueFactor);
  if (!f.of.value) f.of.value = '1.5';
  f.onsubmit = async e => {
    e.preventDefault();
    const sd = parseInt(latin(f.sd.value), 10);
    try {
      await setDoc(doc(db, 'meta', 'settings'), { currency: f.c.value.trim(), countryCode: normPhone(f.cc.value), overdueFactor: Number(f.of.value), singleDays: sd > 0 ? sd : 30, requirePhoto: f.rp.checked }, { merge: true });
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
