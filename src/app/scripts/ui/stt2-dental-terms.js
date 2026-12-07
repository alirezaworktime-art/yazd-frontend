/* stt2 (owner, 2026-12-07): dental words in voice to text (stt1). The Persian model knows most dental words but has seen them so rarely
   that it writes common words that sound alike («اک پاژن آب» for «اکلوژن آف»), and about 60 (پونتیک، مزیال، اینله…) are not in its
   word list at all. So a second recognizer, on the same device and the same sound, listens only for the dental terms below (a Vosk
   grammar; every other sound is [unk]); where it hears a term clearly, the term replaces the words the main recognizer wrote at that
   time. A term the model cannot spell is listened for as in-vocabulary pieces that sound the same («پون تیک» → «پونتیک»).
   Then the clinic's correction table (settings, manager: «غلط = درست», one per line) is applied to every sentence.
   The manager can also add terms (settings: «اصطلاح» or «اصطلاح | تکه | تکه»). Kept in kv stt2 (action stt2: everyone reads, the
   manager writes); this device keeps the last copy it read. The voice still never leaves the device. */
var STT2 = (function () {
  'use strict';
  /* «term» or «term|how it is heard|…» (the pieces are words of the model; see claude-code-kit/work/stt2/SPEC.md) */
  var BUILT = [
    "ایمپلنت","فیکسچر","اباتمنت","اباتمنت زاویه‌دار","اباتمنت مستقیم","مولتی یونیت","هیلینگ|هی لینگ|هیل ینگ",
    "هیلینگ اباتمنت|هی لینگ اباتمنت|هیل ینگ اباتمنت","کاور اسکرو","اسکرو","ترانسفر","آنالوگ","ایمپلنت آنالوگ",
    "ترانسفر ایمپرشن|ترانسفر ایم پر شن|ترانسفر ایمپ رشن","اوپن تری","کلوز تری","اسپلینت","سینوس لیفت","سینوس لیفت باز",
    "سینوس لیفت بسته","بون گرفت","گرفت استخوان","پودر استخوان","ممبرین","ممبران","کلاژن","پی آر اف","پی آر پی","ریج اسپلیت",
    "ریج پرزرویشن|ریج پرز رو یشن|ریج پر زرو یشن","ساکت پرزرویشن|ساکت پرز رو یشن|ساکت پر زرو یشن","فلپ","کشیدن بخیه","کشیدن دندان",
    "اکسترکشن|اکس ترکشن|اکستر کشن","بی‌حسی","انفیلتریشن|این فیلتر یشن|ان فیلتری شن","کورتاژ","دبریدمان","استئوتوم|استئو توم|استیو توم",
    "سرجری|سر جری|سرج ری","اینسیژن|این سیژن|اینسی ژن","لوکسیشن|لوکسی شن|لوک سی شن","ایمپلنت فوری","بارگذاری فوری",
    "ایمیدیت|ای می دیت|ایمی دیت","انکاوری|ان کاوری|انکا وری","استئواینتگریشن|استئو این تگری شن|استئو اینت گری شن",
    "پری ایمپلنتایتیس|پری ایمپلنت ای تیس","شکست ایمپلنت","گاید جراحی","سرجیکال گاید|سرجی کال گاید|سر جی کال گاید","آل آن فور",
    "آل آن سیکس","آل آن ایکس","زایگوما|زای گو ما|زا یگو ما","زایگوماتیک|زای گو ماتیک","پتریگوئید|پتری گو ید|پتری گوید",
    "تریگوئید|تری گو ید|تری گوید","نازال|نا زال","استرومن|استرو من|اس ترومن","اشترومن|اش ترومن|اشت رومن","اوستم|او ستم|اوس تم",
    "دنتیوم|دن تی یوم|دنت یوم","مگاژن|مگا ژن","بیوهورایزن|بیو هورایزن|بیو هو رایزن","پروتز","پروتز ثابت","پروتز متحرک","اوردنچر",
    "هیبرید","کراون","بریج","پونتیک|پون تیک|پان تیک","لمینت","ونیر","کامپوزیت ونیر","اینله|این له|این لی","آنله|آن له|آن لی",
    "پست و کور","فایبر پست","دستورکار","قالب‌گیری","قالب اولیه","قالب نهایی","ایمپرشن|ایم پر شن|ایمپ رشن","اسکن داخل دهانی",
    "اینترااورال|این ترا اورال","تری اختصاصی","ثبت بایت","بایت رجیستریشن|بایت رجیستر یشن","فیس بو","آرتیکولاتور|آرتی کو لاتور",
    "وکس آپ","ماک آپ","تست رزین","رزین","رزین اباتمنت","روکش موقت","پروویژنال|پرو ویژن ال","تمپوراری|تمپورا ری","تست فریم","تست بیسک",
    "گلیز|گ لیز|گلی ز","روکش نهایی","سمان","سمان کردن","سمان رزینی","سمان موقت","اسکرو ریتین|اسکرو ری تین","سمنت ریتین|سمنت ری تین",
    "اکلوژن","اکلوژن آف","آف اکلوژن","اینفرااکلوژن|این فرا اکلوژن","اکلوژن سنتریک|اکلوژن سن تریک|اکلوژن سنتر یک",
    "سنتریک|سن تریک|سنتر یک","مارجین","شولدر","چمفر|چم فر","پریپ|پر یپ|پری پ","ری پریپ|ری پر یپ|ری پری پ","انتخاب رنگ","شید",
    "شید گاید","ویتا","ای وان","ای دو","ای سه","بی وان","بی دو","سی دو","بلیچ","کانتکت","کانتور",
    "امرجنس پروفایل|امر جنس پروفایل|ای مر جنس پروفایل","پاپی","پاپیلا","اسپلینت شبانه","نایت گارد","لابراتوار","لابراتواری","تکنسین",
    "سفارش لابراتوار","زیرکونیا","زیرکونیای کامل|زیرکونیا ی کامل","فول زیرکونیا","زیرکونیای چندلایه|زیرکونیا ی چندلایه","مولتی لیر",
    "ای مکس","لیتیوم دی سیلیکات","پرسلن","متال سرامیک","پی اف ام","فول سرامیک","کروم کبالت","تیتانیوم","آکریل","آکریلی|آکریل ی",
    "پی ام ام ای","کد کم","سی ای دی","میلینگ","پرینت سه بعدی","لیزر سینتر|لیزر سین تر","کستینگ","ریختگی","مدل گچی","اسکن مدل",
    "اکسوکد|اکسو کد","لثه مصنوعی","پریو","جرم‌گیری","بروساژ","پالپ","عصب‌کشی","روت کانال","اندو","پالپوتومی",
    "پالپکتومی|پالپ اک تومی|پال پک تومی","آپیکو|آپی کو","آپیکواکتومی|آپی کو اک تومی","کامپوزیت","آمالگام",
    "گلاس آینومر|گلاس آینو مر|گلاس آی نو مر","فیشور سیلانت","فیستول","گرانولوم","ژنژیویت","پریودنتیت","تحلیل لثه","تحلیل استخوان",
    "موبیلیتی|مو بی لی تی|موبی لی تی","ارتودنسی","براکت","ریتینر","الاینر","رادیوگرافی","او پی جی","سی بی سی تی","پری اپیکال",
    "بایت وینگ","سفالومتری","مزیال|مزی ال|مز یال","دیستال","باکال","لینگوال","پالاتال|پالا تال","اکلوزال|اک لو زال",
    "اینسیزال|این سی زال|اینسی زال","لبیال|لبی ال|لب یال","سرویکال","اپیکال","فک بالا","فک پایین","ماگزیلا|ماگزی لا|ماگ زیلا",
    "مندیبل|مندی بل|من دیبل","پرمولر|پره مولر|پر مولر","دندان عقل","آسیای بزرگ","آسیای کوچک","آموکسی سیلین","کو آموکسی کلاو",
    "کلیندامایسین|کلین دا مای سین","آزیترومایسین","مترونیدازول","ایبوپروفن","ژلوفن","استامینوفن","دگزامتازون","کلرهگزیدین",
    "آنتی بیوتیک","لیدوکائین","آرتیکائین|آرتی کا این|آرتی کائن"
  ];
  var MIN = 0.85, KEYL = 'stt2.v', extra = { terms: '', fix: '' }, G = null, loaded = 0;
  try { var c = JSON.parse(localStorage.getItem(KEYL) || 'null'); if (c && typeof c === 'object') extra = { terms: String(c.terms || ''), fix: String(c.fix || '') }; } catch (e) { }
  function norm(s) { return String(s || '').replace(/[ي]/g, 'ی').replace(/[ك]/g, 'ک').replace(/[ً-ٰٟ]/g, '').replace(/‌+/g, '‌').replace(/\s+/g, ' ').trim(); }
  function lines(s) { return String(s || '').split(/\r?\n/).map(norm).filter(function (x) { return x && x.charAt(0) !== '#'; }); }
  /* «اصطلاح» or «اصطلاح | تکه | تکه» → [term, [sayings]] */
  function parseTerms(s) {
    var out = [];
    lines(s).forEach(function (l) { var p = l.split('|').map(norm).filter(Boolean); if (!p.length || p[0].length > 60) return; out.push([p[0], (p.length > 1 ? p.slice(1) : [p[0]]).filter(function (x) { return x.length <= 80; }).slice(0, 6)]); });
    return out.slice(0, 400);
  }
  /* «غلط = درست» (also «=>», «←») → [[wrong, right]]; longest first, so a longer wrong phrase wins */
  function parseFix(s) {
    var out = [];
    lines(s).forEach(function (l) { var m = l.split(/\s*(?:=>|←|=)\s*/); if (m.length !== 2) return; var a = norm(m[0]), b = norm(m[1]); if (a && a !== b && a.length <= 80 && b.length <= 80) out.push([a, b]); });
    return out.slice(0, 400).sort(function (x, y) { return y[0].length - x[0].length; });
  }
  function built() { return BUILT.map(function (l) { var p = l.split('|'); return [p[0], p.length > 1 ? p.slice(1) : [p[0]]]; }); }
  /* the term recognizer's phrases and saying → term */
  function grammar() {
    if (G) return G;
    var map = {}, max = 1;
    built().concat(parseTerms(extra.terms)).forEach(function (t) { t[1].forEach(function (s) { s = norm(s); if (!s || map[s]) return; map[s] = norm(t[0]); max = Math.max(max, s.split(' ').length); }); });
    var ph = Object.keys(map); ph.push('[unk]');
    G = { phrases: ph, map: map, max: max, fix: parseFix(extra.fix) };
    return G;
  }
  /* words the term recognizer heard → terms with their time: longest saying first over consecutive words; [unk] breaks a run */
  function hits(words, g) {
    g = g || grammar(); var out = [], w = (words || []).filter(function (x) { return x && typeof x.word === 'string'; });
    for (var i = 0; i < w.length;) {
      var found = 0;
      for (var n = Math.min(g.max, w.length - i); n >= 1 && !found; n--) {
        var seg = w.slice(i, i + n); if (seg.some(function (x) { return x.word === '[unk]'; })) continue;
        var s = seg.map(function (x) { return x.word; }).join(' '), t = g.map[s];
        if (t) { var c = 0; seg.forEach(function (x) { c += +x.conf || 0; }); out.push({ t: t, s: +seg[0].start, e: +seg[n - 1].end, c: c / n }); found = n; }
      }
      i += found || 1;
    }
    return out;
  }
  /* the main recognizer's words of one sentence + the terms heard → the sentence; a term replaces the main words heard at its time */
  function merge(mw, hs, g) {
    g = g || grammar(); mw = (mw || []).filter(function (x) { return x && typeof x.word === 'string'; });
    var words = mw.map(function (x) { return x.word; }), used = [];
    (hs || []).filter(function (h) { return h && h.c >= MIN && h.e > h.s; }).sort(function (a, b) { return a.s - b.s; }).forEach(function (h) {
      var idx = [];
      mw.forEach(function (x, k) { var d = Math.min(+x.end, h.e) - Math.max(+x.start, h.s), len = Math.min(+x.end - +x.start, h.e - h.s); if (len > 0 && d >= 0.5 * len) idx.push(k); });
      if (!idx.length) return;
      var a = idx[0], b = idx[idx.length - 1];
      for (var k = a; k <= b; k++) if (used[k]) return;
      var span = (+mw[b].end) - (+mw[a].start), dur = h.e - h.s;
      if (span <= 0 || span > 2 * dur + 0.25 || dur > 2 * span + 0.25) return; /* the times do not match: leave the sentence as it is */
      if (b - a + 1 > h.t.split(' ').length + 2) return; /* a short term never swallows a long stretch of speech */
      if (words.slice(a, b + 1).join(' ') === h.t) { for (k = a; k <= b; k++) used[k] = 1; return; }
      words[a] = h.t; for (k = a + 1; k <= b; k++) words[k] = null; for (k = a; k <= b; k++) used[k] = 1;
    });
    return fix(words.filter(function (x) { return x !== null; }).join(' '), g);
  }
  /* the clinic's correction table, whole words only; one pass per line (a right side that holds its wrong side, «آف = اکلوژن آف», cannot loop) */
  function esc(x) { return x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function fix(s, g) {
    g = g || grammar(); s = norm(s); if (!s) return s;
    g.fix.forEach(function (f) { if (!f[2]) f[2] = new RegExp('(^| )' + esc(f[0]) + '(?= |$)', 'g'); s = s.replace(f[2], function (m, sp) { return sp + f[1]; }); });
    return norm(s);
  }
  function set(v) { extra = { terms: String((v && v.terms) || ''), fix: String((v && v.fix) || '') }; G = null; try { localStorage.setItem(KEYL, JSON.stringify(extra)); } catch (e) { } }
  /* read the clinic's list once per page (before the first recognizer of a page); a failed read keeps this device's last copy */
  function load() {
    if (loaded) return Promise.resolve(); loaded = 1;
    if (typeof api !== 'function') return Promise.resolve();
    return Promise.race([api('stt2', { op: 'get' }, { prio: 'bg', timeout: 5000 }).then(function (j) { if (j && j.ok && j.v) set(j.v); }, function () { }), new Promise(function (r) { setTimeout(r, 5000); })]);
  }
  return { grammar: grammar, hits: hits, merge: merge, fix: fix, parseTerms: parseTerms, parseFix: parseFix, set: set, load: load, get: function () { return { terms: extra.terms, fix: extra.fix }; }, MIN: MIN };
})();
/* settings (manager): the clinic’s terms and correction table; filled when «تنظیمات» opens, saved with «ذخیره تنظیمات» (manager/views.js) */
var stt2Gen = 0; /* a save makes an older background read stale */
function stt2Fill() {
  const w = $('set_stt2'); if (!w) return; w.hidden = ROLE !== 'manager'; if (w.hidden) return;
  const a = $('set_stt2t'), b = $('set_stt2f'), v = STT2.get();
  a.value = a.dataset.v = v.terms; b.value = b.dataset.v = v.fix;
  const gen = ++stt2Gen;
  api('stt2', { op: 'get' }, { prio: 'bg', timeout: 10000 }).then(j => { if (gen !== stt2Gen || !j || !j.ok || !j.v) return; STT2.set(j.v);
    if (a.value === a.dataset.v) a.value = a.dataset.v = String(j.v.terms || ''); if (b.value === b.dataset.v) b.value = b.dataset.v = String(j.v.fix || '') }).catch(() => { });
}
async function stt2Save() {
  if (ROLE !== 'manager') return; const a = $('set_stt2t'), b = $('set_stt2f'); if (!a || !b || (a.value === a.dataset.v && b.value === b.dataset.v)) return;
  stt2Gen++; const j = await api('stt2', { op: 'set', v: { terms: a.value, fix: b.value } }); stt2Gen++; STT2.set(j.v);
  a.value = a.dataset.v = String(j.v.terms || ''); b.value = b.dataset.v = String(j.v.fix || '');
}
