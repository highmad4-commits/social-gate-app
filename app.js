/* البوابة الاجتماعية للاستقدام — نموذج تطبيق العميل
   استئجار عاملة منزلية بالساعة (زيارة) أو بالإقامة (أسبوع / شهر).
   نموذج تصميم فقط: لا يوجد اتصال بخادم ولا بيانات حقيقية. */
(function () {
  'use strict';

  var SCREENS = ['login', 'main', 'browse', 'worker', 'booking', 'payment', 'contract', 'tracking', 'bookings', 'account'];

  function svg(paths, size) {
    var s = size || 21;
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths + '</svg>';
  }
  var ICON = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 10v11h14V10"/>',
    wallet: '<rect x="3" y="6" width="18" height="12" rx="3"/><path d="M3 11h18"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18"/><path d="M8 3v4"/><path d="M16 3v4"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"/>',
    plus: '<path d="M12 6v12"/><path d="M6 12h12"/>'
  };

  /* ---------- شريط التبويبات ---------- */
  var TABS = [
    { id: 'main', label: 'الرئيسية', href: '#main', icon: ICON.home },
    { id: 'wallet', label: 'المحفظة', href: '#account', icon: ICON.wallet },
    { id: 'book', label: 'احجز الآن', href: '#browse', mid: true },
    { id: 'bookings', label: 'حجوزاتي', href: '#bookings', icon: ICON.cal },
    { id: 'account', label: 'حسابي', href: '#account', icon: ICON.user }
  ];
  function buildTabbars() {
    var bars = document.querySelectorAll('.tabbar');
    for (var i = 0; i < bars.length; i++) {
      var active = bars[i].getAttribute('data-tab');
      var html = '';
      for (var j = 0; j < TABS.length; j++) {
        var t = TABS[j];
        if (t.mid) {
          html += '<a href="' + t.href + '" class="tab tab-mid"><span class="dot" style="color:#fff">' +
            svg(ICON.plus, 24) + '</span><span>' + t.label + '</span></a>';
        } else {
          html += '<a href="' + t.href + '" class="tab' + (t.id === active ? ' on' : '') + '">' +
            svg(t.icon) + '<span>' + t.label + '</span></a>';
        }
      }
      bars[i].innerHTML = html;
    }
  }

  /* ---------- التنقل ---------- */
  function show(id) {
    if (SCREENS.indexOf(id) === -1) { id = 'login'; }
    for (var i = 0; i < SCREENS.length; i++) {
      var el = document.getElementById(SCREENS[i]);
      if (el) { el.classList.toggle('on', SCREENS[i] === id); }
    }
    var cur = document.getElementById(id);
    if (cur) { cur.scrollTop = 0; }
  }
  function route() { show((location.hash || '#login').replace('#', '')); }

  /* ---------- بيانات العاملات ---------- */
  var PEOPLE = [
    { name: 'ماريا سانتوس', nat: 'ph', flag: 'الفلبين', tone: '#E7E7E9', rate: '4.8', jobs: 312,
      skills: 'تنظيف · طبخ عربي · رعاية أطفال', when: 'متاحة اليوم 9:00 ص',
      tag: 'متاحة اليوم', cls: 'pill-teal', kinds: ['hour', 'stay'] },
    { name: 'هيلين تسفاي', nat: 'et', flag: 'إثيوبيا', tone: '#EFE7DA', rate: '4.6', jobs: 184,
      skills: 'تنظيف · كي · رعاية كبار السن', when: 'متاحة اليوم 2:00 م',
      tag: 'الأكثر طلبًا', cls: 'pill-gold', kinds: ['hour', 'stay'] },
    { name: 'غريس واينجي', nat: 'ke', flag: 'كينيا', tone: '#E2E6DC', rate: '4.9', jobs: 421,
      skills: 'طبخ · تنظيف · إنجليزي ممتاز', when: 'متاحة من الأحد',
      tag: 'خبرة خليجية', cls: 'pill-navy', kinds: ['stay'] },
    { name: 'جويس ريفيرا', nat: 'ph', flag: 'الفلبين', tone: '#E6DFE9', rate: '4.5', jobs: 97,
      skills: 'رعاية أطفال · تنظيف', when: 'متاحة اليوم 5:00 م',
      tag: 'وصول سريع', cls: 'pill-teal', kinds: ['hour'] }
  ];
  var CHIPS = [
    { id: 'all', label: 'كل الجنسيات' },
    { id: 'ph', label: 'الفلبين' },
    { id: 'et', label: 'إثيوبيا' },
    { id: 'ke', label: 'كينيا' }
  ];
  var KINDS = [
    { id: 'hour', label: 'بالساعة', hint: 'زيارة · تروح وترجع', unit: 'للساعة' },
    { id: 'stay', label: 'بالإقامة', hint: 'أسبوع أو شهر · تقيم عندك', unit: 'للشهر' }
  ];

  var state = {
    kind: 'hour',      // hour | stay
    nat: 'all',
    dur: 'hour',       // hour | week | month
    day: 2,
    slot: 0,
    hours: 4,
    pay: 'mada',
    btab: 'next'
  };

  /* ---------- الرئيسية ---------- */
  function renderHome() {
    var box = document.getElementById('homecards');
    if (!box) { return; }
    var out = '';
    for (var i = 0; i < 2; i++) {
      var p = PEOPLE[i];
      out += '<a href="#worker" class="card col g8 grow" style="padding:12px">' +
        '<div style="height:76px;border-radius:12px;background:' + p.tone + ';display:flex;align-items:flex-end;padding:8px">' +
        '<span class="pill ' + p.cls + '" style="font-size:10px">' + p.tag + '</span></div>' +
        '<span style="font-size:13.5px;font-weight:700">' + p.name + '</span>' +
        '<span style="font-size:11.5px" class="muted">' + p.flag + ' · <span class="star">' + p.rate + ' ★</span></span>' +
        '<span class="f13 b7" style="color:var(--navy)">[السعر] ر.س <span class="f11 b5 muted">للساعة</span></span></a>';
    }
    box.innerHTML = out;
  }

  /* ---------- شاشة العاملات ---------- */
  function renderBrowse() {
    var kt = document.getElementById('kindtabs');
    if (kt) {
      var h = '';
      for (var i = 0; i < KINDS.length; i++) {
        h += '<button class="tabnav' + (KINDS[i].id === state.kind ? ' on' : '') + '" data-kind="' + KINDS[i].id + '">' + KINDS[i].label + '</button>';
      }
      kt.innerHTML = h;
    }
    var ch = document.getElementById('chips');
    if (ch) {
      var c = '';
      for (var j = 0; j < CHIPS.length; j++) {
        c += '<button class="chip' + (CHIPS[j].id === state.nat ? ' on' : '') + '" data-nat="' + CHIPS[j].id + '">' + CHIPS[j].label + '</button>';
      }
      ch.innerHTML = c;
    }
    var kind = state.kind;
    var unit = kind === 'hour' ? 'للساعة' : 'للشهر';
    var list = PEOPLE.filter(function (p) {
      return p.kinds.indexOf(kind) !== -1 && (state.nat === 'all' || p.nat === state.nat);
    });
    var out = '';
    for (var k = 0; k < list.length; k++) {
      var p = list[k];
      out += '<a href="#worker" class="card" style="display:flex;gap:12px;padding:12px">' +
        '<div style="width:74px;height:92px;border-radius:12px;background:' + p.tone + ';flex-shrink:0;display:flex;align-items:flex-end;justify-content:center;padding-bottom:7px">' +
        '<span class="pill" style="color:#fff;background:rgba(43,44,47,.72);font-size:9.5px">' + p.flag + '</span></div>' +
        '<div class="col g4 grow">' +
        '<div class="row between g8"><span style="font-size:14.5px;font-weight:700">' + p.name + '</span>' +
        '<span class="pill ' + p.cls + '" style="font-size:10px">' + p.tag + '</span></div>' +
        '<span style="font-size:11.5px" class="muted"><span class="star">' + p.rate + ' ★</span> · ' + p.jobs + ' زيارة منفذة</span>' +
        '<span style="font-size:11.5px" class="muted">' + p.skills + '</span>' +
        '<span style="font-size:11.5px" class="muted">' + p.when + '</span>' +
        '<div class="row between" style="align-items:flex-end;margin-top:2px">' +
        '<div class="col"><span class="f10 muted">' + unit + '</span>' +
        '<span style="font-size:14px;font-weight:800;color:var(--navy)">[السعر] ر.س</span></div>' +
        '<span style="font-size:11.5px;font-weight:700;color:var(--teal-ink)">احجز ‹</span></div>' +
        '</div></a>';
    }
    if (!list.length) {
      out = '<div class="col" style="margin-top:50px;align-items:center;gap:10px">' +
        '<span class="f14 b7 muted">لا توجد عاملات بهذه الفلاتر</span></div>';
    }
    var lb = document.getElementById('cvlist');
    if (lb) { lb.innerHTML = out; }
    var cc = document.getElementById('cvcount');
    if (cc) { cc.textContent = list.length + ' عاملة متاحة'; }
    var kh = document.getElementById('kindhint');
    if (kh) { kh.textContent = kind === 'hour' ? 'تروح وترجع في نفس اليوم' : 'تقيم في منزلك طوال المدة'; }
  }

  /* ---------- تفاصيل الحجز ---------- */
  var DURS = [
    { id: 'hour', label: 'بالساعة' },
    { id: 'week', label: 'أسبوع' },
    { id: 'month', label: 'شهر' }
  ];
  var DAYS = [
    { d1: 'الثلاثاء', d2: '9' }, { d1: 'الأربعاء', d2: '10' }, { d1: 'الخميس', d2: '11' },
    { d1: 'الجمعة', d2: '12' }, { d1: 'السبت', d2: '13' }, { d1: 'الأحد', d2: '14' }, { d1: 'الإثنين', d2: '15' }
  ];
  var SLOTS = [
    { t: '9:00 ص', off: false }, { t: '11:00 ص', off: false }, { t: '1:00 م', off: true },
    { t: '3:00 م', off: false }, { t: '5:00 م', off: false }, { t: '7:00 م', off: false },
    { t: '9:00 م', off: true }, { t: '11:00 م', off: true }
  ];
  function renderBooking() {
    var seg = document.getElementById('durseg');
    if (seg) {
      var h = '';
      for (var i = 0; i < DURS.length; i++) {
        h += '<button class="' + (DURS[i].id === state.dur ? 'on' : '') + '" data-dur="' + DURS[i].id + '">' + DURS[i].label + '</button>';
      }
      seg.innerHTML = h;
    }
    var isHour = state.dur === 'hour';
    var hb = document.getElementById('hourblock');
    var sb = document.getElementById('stayblock');
    if (hb) { hb.classList.toggle('hide', !isHour); }
    if (sb) { sb.classList.toggle('hide', isHour); }

    var dayHtml = '';
    for (var j = 0; j < DAYS.length; j++) {
      dayHtml += '<button class="day' + (j === state.day ? ' on' : '') + '" data-day="' + j + '">' +
        '<span class="d1">' + DAYS[j].d1 + '</span><span class="d2">' + DAYS[j].d2 + '</span></button>';
    }
    var d1 = document.getElementById('days');
    var d2 = document.getElementById('days2');
    if (d1) { d1.innerHTML = dayHtml; }
    if (d2) { d2.innerHTML = dayHtml; }

    var sl = document.getElementById('slots');
    if (sl) {
      var s = '';
      for (var k = 0; k < SLOTS.length; k++) {
        var cls = SLOTS[k].off ? 'slot off' : (k === state.slot ? 'slot on' : 'slot');
        s += '<button class="' + cls + '"' + (SLOTS[k].off ? ' disabled' : ' data-slot="' + k + '"') + '>' + SLOTS[k].t + '</button>';
      }
      sl.innerHTML = s;
    }

    var hrs = document.getElementById('hours');
    if (hrs) { hrs.textContent = state.hours; }

    var note = document.getElementById('staynote');
    if (note) {
      note.textContent = state.dur === 'week'
        ? 'العاملة تقيم في منزلك سبعة أيام متصلة. يلزم توفير غرفة مستقلة وإعاشة، ويوم راحة حسب نظام العمالة المنزلية.'
        : 'العاملة تقيم في منزلك شهرًا كاملًا. يلزم توفير غرفة مستقلة وإعاشة، ويوم راحة أسبوعي حسب نظام العمالة المنزلية.';
    }

    var lbl = document.getElementById('sumlabel');
    if (lbl) {
      lbl.textContent = isHour ? (state.hours + ' ساعات · ' + DAYS[state.day].d1)
        : (state.dur === 'week' ? 'إقامة أسبوع' : 'إقامة شهر');
    }
    var pk = document.getElementById('paykind');
    if (pk) {
      pk.textContent = isHour ? ('بالساعة · ' + state.hours + ' ساعات')
        : (state.dur === 'week' ? 'إقامة · أسبوع' : 'إقامة · شهر');
    }
    var pw = document.getElementById('paywhen');
    if (pw) {
      pw.textContent = isHour ? (DAYS[state.day].d1 + ' ' + DAYS[state.day].d2 + ' ديسمبر · ' + SLOTS[state.slot].t)
        : ('تبدأ ' + DAYS[state.day].d1 + ' ' + DAYS[state.day].d2 + ' ديسمبر');
    }
    var ll = document.getElementById('linelabel');
    if (ll) {
      ll.textContent = isHour ? (state.hours + ' ساعات × [السعر]')
        : (state.dur === 'week' ? 'إقامة أسبوع' : 'إقامة شهر');
    }
    var cd = document.getElementById('ctdur');
    if (cd) {
      cd.textContent = isHour ? ('زيارة واحدة · ' + state.hours + ' ساعات')
        : (state.dur === 'week' ? 'إقامة أسبوع' : 'إقامة شهر');
    }
  }

  /* ---------- الدفع ---------- */
  var PAY = [
    { id: 'mada', name: 'مدى · بطاقة محفوظة', note: 'تنتهي بـ 4417', badge: 'الافتراضي' },
    { id: 'apple', name: 'Apple Pay', note: 'دفع بلمسة واحدة', badge: 'سريع' },
    { id: 'tabby', name: 'تابي / تمارا', note: 'قسّم المبلغ على 4 دفعات', badge: 'تقسيط' },
    { id: 'wallet', name: 'محفظة التطبيق', note: 'الرصيد [الرصيد] ر.س', badge: 'رصيد' }
  ];
  function renderPay() {
    var out = '';
    for (var i = 0; i < PAY.length; i++) {
      var m = PAY[i], on = m.id === state.pay;
      out += '<button class="payrow' + (on ? ' on' : '') + '" data-pay="' + m.id + '">' +
        '<span class="radio' + (on ? ' on' : '') + '"></span>' +
        '<span class="col grow" style="gap:2px;align-items:flex-start">' +
        '<span style="font-size:13.5px;font-weight:700">' + m.name + '</span>' +
        '<span class="f11 muted">' + m.note + '</span></span>' +
        '<span style="font-size:10px;font-weight:700;color:#3C4A58;background:var(--chip);border-radius:6px;padding:4px 8px;white-space:nowrap">' + m.badge + '</span>' +
        '</button>';
    }
    var box = document.getElementById('paylist');
    if (box) { box.innerHTML = out; }
  }

  /* ---------- تتبع الزيارة ---------- */
  var STEPS = [
    { t: 'تم تأكيد الحجز', d: 'أمس 8:14 م', n: 'العقد موقّع والدفع تم بنجاح', s: 'done' },
    { t: 'العاملة في الطريق', d: 'الآن', n: 'خالد الزهراني · الوصول خلال 12 دقيقة', s: 'now' },
    { t: 'بدء الخدمة', d: 'متوقع 9:00 ص', n: 'يبدأ احتساب الساعات من لحظة الوصول', s: 'next' },
    { t: 'انتهاء الخدمة', d: 'متوقع 1:00 م', n: 'بعد 4 ساعات من البدء', s: 'next' },
    { t: 'إرجاع العاملة والتقييم', d: '—', n: 'السائق يرجّعها، ويصلك طلب تقييم الخدمة', s: 'last' }
  ];
  function renderSteps() {
    var out = '';
    for (var i = 0; i < STEPS.length; i++) {
      var s = STEPS[i];
      var done = s.s === 'done', now = s.s === 'now', last = s.s === 'last';
      out += '<div class="st">' +
        '<div class="col" style="align-items:center;width:24px;flex-shrink:0">' +
        '<span class="stdot ' + (done ? 'done' : (now ? 'now' : '')) + '">' +
        (done ? '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 13 4 4 10-10"/></svg>' : '') +
        '</span>' + (last ? '' : '<span class="stline' + (done ? ' done' : '') + '"></span>') + '</div>' +
        '<div class="col grow" style="padding-bottom:14px;gap:3px">' +
        '<div class="row between g8"><span style="font-size:13.5px;font-weight:700;color:' + ((done || now) ? 'var(--ink)' : 'var(--muted)') + '">' + s.t + '</span>' +
        '<span style="font-size:10.5px;white-space:nowrap" class="muted">' + s.d + '</span></div>' +
        '<span style="font-size:11.5px;line-height:1.6" class="muted">' + s.n + '</span></div></div>';
    }
    var box = document.getElementById('steps');
    if (box) { box.innerHTML = out; }
  }

  /* ---------- حجوزاتي ---------- */
  var BTABS = [
    { id: 'next', label: 'قادمة', name: 'حجوزات قادمة' },
    { id: 'now', label: 'جارية', name: 'حجوزات جارية' },
    { id: 'done', label: 'منتهية', name: 'حجوزات منتهية' }
  ];
  var BOOKINGS = {
    next: [
      { name: 'هيلين تسفاي', meta: 'إثيوبيا · تنظيف', no: 'BK-2026-00512', tone: '#EFE7DA',
        tag: 'بالساعة', cls: 'pill-teal', fl: 'الموعد', fv: 'السبت 13 ديسمبر · 2:00 م', act: 'تعديل الحجز' },
      { name: 'غريس واينجي', meta: 'كينيا · إقامة شهر', no: 'BK-2026-00498', tone: '#E2E6DC',
        tag: 'بالإقامة', cls: 'pill-navy', fl: 'تبدأ', fv: 'الأحد 14 ديسمبر', act: 'عرض العقد' }
    ],
    now: [
      { name: 'ماريا سانتوس', meta: 'الفلبين · تنظيف وطبخ', no: 'BK-2026-00418', tone: '#E7E7E9',
        tag: 'في الطريق', cls: 'pill-gold', fl: 'الوصول خلال', fv: '12 دقيقة', act: 'تتبع الزيارة' }
    ],
    done: [
      { name: 'ماريا سانتوس', meta: 'الفلبين · زيارة 4 ساعات', no: 'BK-2026-00377', tone: '#E7E7E9',
        tag: 'مكتملة', cls: '', fl: 'تمت في', fv: '28 نوفمبر', act: 'احجز مرة أخرى' }
    ]
  };
  function renderBookings() {
    var tabs = document.getElementById('btabs');
    if (tabs) {
      var th = '';
      for (var i = 0; i < BTABS.length; i++) {
        th += '<button class="tabnav' + (BTABS[i].id === state.btab ? ' on' : '') + '" data-bt="' + BTABS[i].id + '">' + BTABS[i].label + '</button>';
      }
      tabs.innerHTML = th;
    }
    var list = BOOKINGS[state.btab], out = '';
    for (var j = 0; j < list.length; j++) {
      var c = list[j];
      var cls = c.cls || 'pill-gray';
      out += '<a href="#tracking" class="card col g10" style="padding:14px">' +
        '<div class="row between g8" style="align-items:flex-start">' +
        '<div class="row g10">' +
        '<div style="width:46px;height:56px;border-radius:11px;background:' + c.tone + ';flex-shrink:0"></div>' +
        '<div class="col g4"><span style="font-size:14.5px;font-weight:700">' + c.name + '</span>' +
        '<span style="font-size:11.5px" class="muted">' + c.meta + '</span>' +
        '<span class="f11 muted">' + c.no + '</span></div></div>' +
        '<span class="pill ' + cls + '">' + c.tag + '</span></div>' +
        '<span style="height:1px;background:var(--line-soft)"></span>' +
        '<div class="row between"><div class="col" style="gap:2px">' +
        '<span style="font-size:10.5px" class="muted">' + c.fl + '</span>' +
        '<span class="f12 b7">' + c.fv + '</span></div>' +
        '<span class="f12 b7" style="color:var(--teal-ink)">' + c.act + ' ›</span></div></a>';
    }
    if (!list.length) {
      out = '<div class="col" style="margin-top:60px;align-items:center;gap:12px">' +
        '<svg width="54" height="54" viewBox="0 0 24 24" fill="none" stroke="#C6CED6" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18"/></svg>' +
        '<span class="f14 b7 muted">لا توجد حجوزات هنا</span>' +
        '<a href="#browse" class="f13 b7" style="color:var(--teal-ink)">احجز عاملة الآن ›</a></div>';
    }
    var box = document.getElementById('blist');
    if (box) { box.innerHTML = out; }
    var cnt = document.getElementById('bcount');
    if (cnt) {
      var nm = '';
      for (var k = 0; k < BTABS.length; k++) { if (BTABS[k].id === state.btab) { nm = BTABS[k].name; } }
      cnt.textContent = 'لديك ' + list.length + ' ' + nm;
    }
  }

  /* ---------- حسابي ---------- */
  var ACCT = [
    { label: 'معلوماتي الشخصية', hint: '', href: '#account', d: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"/>' },
    { label: 'البطاقات المحفوظة', hint: 'مدى · 4417', href: '#payment', d: '<rect x="3" y="6" width="18" height="12" rx="3"/><path d="M3 11h18"/>' },
    { label: 'عناويني', hint: 'الطائف', href: '#account', d: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>' },
    { label: 'العاملات المفضلة', hint: '3', href: '#browse', d: '<path d="M12 20s-7-4.4-7-9.2A4 4 0 0 1 12 8a4 4 0 0 1 7-2.8c0 4.8-7 14.8-7 14.8Z"/>' },
    { label: 'العقود والفواتير', hint: '', href: '#contract', d: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/>' },
    { label: 'الشكاوى والدعم', hint: '', href: '#account', d: '<path d="M21 15a3 3 0 0 1-3 3H8l-5 3V6a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3Z"/>' },
    { label: 'اللغة', hint: 'العربية', href: '#account', d: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c3 3.5 3 14 0 18"/>' }
  ];
  function renderAccount() {
    var out = '';
    for (var i = 0; i < ACCT.length; i++) {
      var r = ACCT[i];
      out += '<a href="' + r.href + '" class="listrow">' +
        '<span class="listicon" style="color:var(--navy)">' +
        '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + r.d + '</svg></span>' +
        '<span class="grow" style="font-size:13.5px;font-weight:500">' + r.label + '</span>' +
        '<span style="font-size:11.5px;white-space:nowrap" class="muted">' + r.hint + '</span>' +
        '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#9AA5B1" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg></a>';
    }
    var box = document.getElementById('acctlist');
    if (box) { box.innerHTML = out; }
  }

  /* ---------- إرسال الحجز للوحة التحكم (على نفس الجهاز) ---------- */
  function sendBooking() {
    var n = parseInt(DAYS[state.day].d2, 10);
    var item = { worker: 'ماريا سانتوس',
      type: state.dur === 'hour' ? 'بالساعة' : (state.dur === 'week' ? 'أسبوع' : 'شهر'),
      date: '2026-12-' + (n < 10 ? '0' : '') + n,
      time: state.dur === 'hour' ? SLOTS[state.slot].t : '',
      hours: state.dur === 'hour' ? state.hours : 0 };
    try {
      var q = JSON.parse(localStorage.getItem('sg_app_bookings')) || [];
      q.push(item);
      localStorage.setItem('sg_app_bookings', JSON.stringify(q));
    } catch (err) { /* التخزين غير متاح */ }
  }

  /* ---------- الأحداث ---------- */
  function closest(e, sel) { return e.target.closest ? e.target.closest(sel) : null; }

  document.addEventListener('click', function (e) {
    var el;

    el = closest(e, '[data-kind]');
    if (el) {
      state.kind = el.getAttribute('data-kind');
      state.dur = state.kind === 'hour' ? 'hour' : 'month';
      renderBrowse(); renderBooking();
      return;
    }
    el = closest(e, '[data-nat]');
    if (el) { state.nat = el.getAttribute('data-nat'); renderBrowse(); return; }

    el = closest(e, '[data-dur]');
    if (el) {
      state.dur = el.getAttribute('data-dur');
      state.kind = state.dur === 'hour' ? 'hour' : 'stay';
      renderBooking();
      return;
    }
    el = closest(e, '[data-day]');
    if (el) { state.day = parseInt(el.getAttribute('data-day'), 10); renderBooking(); return; }
    el = closest(e, '[data-slot]');
    if (el) { state.slot = parseInt(el.getAttribute('data-slot'), 10); renderBooking(); return; }

    if (closest(e, '#hplus')) { if (state.hours < 12) { state.hours++; renderBooking(); } return; }
    if (closest(e, '#hminus')) { if (state.hours > 4) { state.hours--; renderBooking(); } return; }

    el = closest(e, '[data-pay]');
    if (el) { state.pay = el.getAttribute('data-pay'); renderPay(); return; }

    el = closest(e, '[data-bt]');
    if (el) { state.btab = el.getAttribute('data-bt'); renderBookings(); return; }

    if (closest(e, '#signBtn')) {
      var ab = document.querySelector('#agreeBtn .agreebox');
      if (ab && ab.getAttribute('data-off') === '1') { e.preventDefault(); return; }
      sendBooking();
      return;
    }

    var agree = closest(e, '#agreeBtn');
    if (agree) {
      var box = agree.querySelector('.agreebox');
      var btn = document.getElementById('signBtn');
      var off = box.getAttribute('data-off') === '1';
      if (off) {
        box.removeAttribute('data-off');
        box.style.background = 'var(--teal)';
        box.style.border = '1px solid var(--teal)';
        box.innerHTML = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 13 4 4 10-10"/></svg>';
        if (btn) { btn.style.background = 'var(--navy)'; }
      } else {
        box.setAttribute('data-off', '1');
        box.style.background = '#fff';
        box.style.border = '1.5px solid #C6CED6';
        box.innerHTML = '';
        if (btn) { btn.style.background = '#9AA5B1'; }
      }
    }
  });

  window.addEventListener('hashchange', route);

  buildTabbars();
  renderHome();
  renderBrowse();
  renderBooking();
  renderPay();
  renderSteps();
  renderBookings();
  renderAccount();
  route();

  var hint = document.getElementById('hint');
  if (hint) { setTimeout(function () { hint.style.display = 'none'; }, 5000); }
})();
