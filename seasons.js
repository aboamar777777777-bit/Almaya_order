// زينة المناسبات التلقائية — AL-MAYA · Powered by ALBARO Software
(function () {
  const g = (y, m, d) => new Date(y, m - 1, d);
  function hijri(date) {
    for (const cal of ['islamic-umalqura', 'islamic']) {
      try {
        const p = new Intl.DateTimeFormat('en-u-ca-' + cal, { day: 'numeric', month: 'numeric', year: 'numeric' }).formatToParts(date);
        const get = t => parseInt((p.find(x => x.type === t) || {}).value, 10);
        const m = get('month'), d = get('day');
        if (m && d) return { m, d };
      } catch (e) {}
    }
    return null;
  }
  const ART = {
    xmas: '<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="20" cy="22" r="2.5" fill="#fff" opacity=".9"/><circle cx="100" cy="30" r="2" fill="#fff" opacity=".8"/><circle cx="14" cy="70" r="1.8" fill="#fff" opacity=".7"/><circle cx="106" cy="76" r="2.4" fill="#fff" opacity=".8"/><polygon points="60,18 84,52 72,52 92,80 76,80 98,102 22,102 44,80 28,80 48,52 36,52" fill="#1e7a46"/><polygon points="60,18 72,35 48,35" fill="#258c52"/><rect x="54" y="102" width="12" height="12" rx="2" fill="#7a4a2a"/><path d="M60 6l3.2 6.6 7.2 1-5.2 5 1.2 7.2L60 22.4l-6.4 3.4 1.2-7.2-5.2-5 7.2-1z" fill="#f2b632"/><circle cx="52" cy="46" r="3.5" fill="#d72b2b"/><circle cx="68" cy="60" r="3.5" fill="#f2b632"/><circle cx="46" cy="72" r="3.5" fill="#f2b632"/><circle cx="74" cy="86" r="3.8" fill="#d72b2b"/><circle cx="56" cy="92" r="3.5" fill="#3d7be0"/><circle cx="62" cy="76" r="3" fill="#3d7be0"/><path d="M40 66q20 10 40-4M36 94q24 8 50-6" stroke="#f2b632" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
    newyear: '<svg viewBox="0 0 120 120" aria-hidden="true"><g stroke-linecap="round" stroke-width="3"><g stroke="#e2a72e"><path d="M40 40v-16M40 40l11-11M40 40h16M40 40l11 11M40 40v16M40 40L29 51M40 40H24M40 40L29 29"/></g><g stroke="#a61314"><path d="M84 58v-14M84 58l10-10M84 58h14M84 58l10 10M84 58v14M84 58l-10 10M84 58H70M84 58L74 48"/></g><g stroke="#e2a72e" stroke-width="2.4"><path d="M46 92v-9M46 92l6-6M46 92h9M46 92l6 6M46 92v9M46 92l-6 6M46 92h-9M46 92l-6-6"/></g></g><circle cx="98" cy="22" r="3" fill="#e2a72e"/><circle cx="18" cy="84" r="2.5" fill="#a61314"/><circle cx="72" cy="100" r="2" fill="#e2a72e"/><circle cx="66" cy="24" r="2" fill="#a61314"/></svg>',
    ramadan: '<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M50 20a34 34 0 1 0 30 52 28 28 0 1 1-30-52z" fill="#e2a72e"/><path d="M96 26l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7z" fill="#e2a72e"/><path d="M84 0v40" stroke="#b78a2a" stroke-width="1.6"/><path d="M76 40h16l-2 6H78z" fill="#b78a2a"/><path d="M78 46h12l4 14-4 18H78l-4-18z" fill="#a61314"/><path d="M80 52h8l2 8-2 12h-8l-2-12z" fill="#ffd98a"/><path d="M78 78h12l-2 5h-8z" fill="#b78a2a"/><circle cx="30" cy="96" r="2" fill="#e2a72e"/><circle cx="104" cy="96" r="2.4" fill="#e2a72e"/></svg>',
    eid: '<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M46 18a32 32 0 1 0 28 50 26 26 0 1 1-28-50z" fill="#e2a72e"/><path d="M78 30l2.6 5.4 6 .8-4.4 4.2 1 6-5.2-2.8-5.2 2.8 1-6-4.4-4.2 6-.8z" fill="#e2a72e"/><rect x="70" y="74" width="34" height="28" rx="3" fill="#a61314"/><rect x="84" y="74" width="6" height="28" fill="#e2a72e"/><rect x="68" y="68" width="38" height="9" rx="2" fill="#c42a2b"/><path d="M87 68c-6-10-16-6-10 0M87 68c6-10 16-6 10 0" stroke="#e2a72e" stroke-width="3" fill="none"/><circle cx="20" cy="92" r="2.4" fill="#e2a72e"/><circle cx="104" cy="18" r="2" fill="#e2a72e"/></svg>',
    hijri: '<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M52 22a34 34 0 1 0 30 52 28 28 0 1 1-30-52z" fill="#1d6b45"/><path d="M86 30l2.4 5 5.4.8-3.9 3.8.9 5.4-4.8-2.5-4.8 2.5.9-5.4-3.9-3.8 5.4-.8z" fill="#e2a72e"/><circle cx="96" cy="70" r="2.4" fill="#e2a72e"/><circle cx="24" cy="98" r="2" fill="#e2a72e"/></svg>',
    nowruz: '<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M60 110V64" stroke="#1d6b45" stroke-width="3"/><path d="M60 86q-16-2-22-14 16 0 22 14zM60 94q16-2 22-14-16 0-22 14z" fill="#2f9a5c"/><g fill="#e2a72e"><circle cx="60" cy="40" r="10"/><circle cx="60" cy="20" r="9"/><circle cx="60" cy="60" r="9"/><circle cx="40" cy="40" r="9"/><circle cx="80" cy="40" r="9"/></g><circle cx="60" cy="40" r="8" fill="#a61314"/><circle cx="24" cy="86" r="6" fill="#d94a8c"/><circle cx="98" cy="80" r="6" fill="#3d7be0"/></svg>',
    national: '<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M16 30q22-8 44 0t44 0v20q-22 8-44 0t-44 0z" fill="#ce1126"/><path d="M16 50q22-8 44 0t44 0v20q-22 8-44 0t-44 0z" fill="#fff" stroke="#e6dfdb"/><path d="M16 70q22-8 44 0t44 0v20q-22 8-44 0t-44 0z" fill="#1f1715"/><path d="M44 60h32" stroke="#007a3d" stroke-width="3" stroke-linecap="round"/><rect x="12" y="24" width="4" height="86" rx="2" fill="#8c807c"/></svg>'
  };
  const GARLAND = {
    xmas: ['#d72b2b', '#f2b632', '#1e7a46', '#3d7be0'], newyear: ['#e2a72e', '#a61314', '#1f1715'], ramadan: ['#e2a72e', '#a61314', '#b78a2a'],
    eid: ['#e2a72e', '#a61314', '#1d6b45'], hijri: ['#1d6b45', '#e2a72e'], nowruz: ['#e2a72e', '#2f9a5c', '#d94a8c', '#3d7be0'], national: ['#ce1126', '#ffffff', '#1f1715', '#007a3d']
  };
  function get(opts) {
    opts = opts || {};
    if (opts.on === false) return null;
    const now = opts.date || new Date();
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const hd = new Date(day); hd.setDate(hd.getDate() + (Number(opts.shift) || 0));
    const h = hijri(hd), y = day.getFullYear(), m = day.getMonth() + 1, d = day.getDate();
    let s = null;
    if (h) {
      if (h.m === 9) s = { key: 'ramadan', art: 'ramadan', title: 'رمضان كريم', greet: 'رمضان كريم', sub: 'تقبّل الله صيامكم وقيامكم' };
      else if (h.m === 10 && h.d <= 4) s = { key: 'eidfitr', art: 'eid', title: 'عيد فطر مبارك', greet: 'عيدكم مبارك', sub: 'كل عام وأنتم بخير' };
      else if (h.m === 12 && h.d >= 9 && h.d <= 13) s = { key: 'eidadha', art: 'eid', title: 'عيد أضحى مبارك', greet: 'عيدكم مبارك', sub: 'تقبّل الله طاعاتكم وكل عام وأنتم بخير' };
      else if (h.m === 1 && h.d <= 2) s = { key: 'hijri', art: 'hijri', title: 'عام هجري سعيد', greet: 'كل عام وأنتم بخير', sub: 'بمناسبة رأس السنة الهجرية' };
      else if (h.m === 3 && (h.d === 11 || h.d === 12)) s = { key: 'mawlid', art: 'hijri', title: 'ذكرى المولد النبوي الشريف', greet: 'كل عام وأنتم بخير', sub: 'بمناسبة المولد النبوي الشريف' };
    }
    if (!s) {
      if (m === 12 && d >= 18 && d <= 26) s = { key: 'xmas', art: 'xmas', title: 'عيد ميلاد مجيد', greet: 'ميلاد مجيد', sub: 'وكل عام وأنتم بخير' };
      else if ((m === 12 && d >= 27) || (m === 1 && d <= 3)) { const ny = m === 12 ? y + 1 : y; s = { key: 'newyear', art: 'newyear', title: `عام ${ny} سعيد`, greet: 'سنة سعيدة', sub: 'نتمنى لكم عاماً مليئاً بالخير والبركة' }; }
      else if (m === 3 && d >= 20 && d <= 22) s = { key: 'nowruz', art: 'nowruz', title: 'نوروز سعيد', greet: 'نوروز سعيد', sub: 'كل عام وأنتم بخير' };
      else if (m === 10 && (d === 2 || d === 3)) s = { key: 'national', art: 'national', title: 'اليوم الوطني العراقي', greet: 'كل عام والعراق بخير', sub: 'بمناسبة اليوم الوطني' };
    }
    if (!s) return null;
    s.svg = ART[s.art]; s.colors = GARLAND[s.art] || GARLAND.eid;
    s.garland = `repeating-linear-gradient(90deg,${s.colors.map((c, i) => `${c} ${i * 14}px ${(i + 1) * 14 - 4}px,transparent ${(i + 1) * 14 - 4}px ${(i + 1) * 14}px`).join(',')})`;
    return s;
  }
  window.AlmayaSeason = { get };
  window.ALMAYA_THANKS = [
  'نختار لك الأطيب كأنه لبيتنا.', 'الطازج اليوم… على سفرتك اليوم.', 'طلبك صار عندنا، والباقي علينا.', 'ثقتك تكبر فينا كل يوم، وشكراً لأنك معنا.',
  'سفرتكم عامرة دائماً بإذن الله.', 'بالعافية مقدماً، وصحة وهنا على قلوبكم.', 'نجهّز طلبك بعناية، وكأننا نجهّزه لعائلتنا.', 'وجودك معنا يسعدنا، ونتمنى أن نكون عند حسن ظنك دائماً.',
  'أطيب اللحوم وأطزج الخضار، اخترناها لك بحب.', 'شكراً لاختيارك المايا، أنت من أهل البيت.', 'لا شيء يضاهي طعم الطازج، وطلبك في الطريق قريباً.', 'نعدك بالجودة نفسها في كل مرة.',
  'طلبك بين أيادٍ أمينة.', 'يوم سعيد وسفرة عامرة.', 'المايا تكبر بزبائنها، وأنت منهم.', 'من ملحمتنا وخضارنا إلى باب بيتك.',
  'نشكرك على ثقتك، ونفرح دائماً بخدمتك.', 'طعامكم أمانة عندنا.', 'لأنك تستحق الأفضل، نختار لك الأفضل.', 'أهلاً بك دائماً في عائلة المايا.',
  'صحتين وعافية على أهل البيت.', 'نسعد بخدمتك اليوم وكل يوم.', 'ابتسامتك عند الاستلام هي هدفنا.', 'اختيارك يسعدنا، وخدمتك شرف لنا.',
  'نجهّز طلبك الآن بكل حب واهتمام.', 'الجودة عادتنا، ورضاك غايتنا.', 'بالهنا والشفا، وننتظرك دائماً.', 'شكراً لأنك جعلت المايا جزءاً من يومك.',
  'كل طلب منك يعني لنا الكثير.', 'دمتم بخير، ودامت سفرتكم عامرة.'
];
})();
