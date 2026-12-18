/* ---------- cl15 #2–#5 (owner, 2026-12-12): «نوبت‌دهی» — four manager reports with the patients' names and file numbers (server: reports/192) ---------- */
MRR.push(['نوبت‌دهی', [['cl15wait', 'واحدهای ایمپلنت منتظر نوبت جراحی', 'none', ['doc']], ['cl15unc', 'نوبت آنکاوری: نیمه‌ی اول و دوم ماه', 'm', ['doc']],
  ['cl15impr', 'آنکاوری‌شده‌ها، منتظر قالب‌گیری', 'r', ['doc']], ['cl15crown', 'قالب‌گیری‌شده، روکش نهایی تحویل نشده', 'none', [], ['cd']]]]);
MRR[MRR.length - 1][1].forEach(([k, t, rg, f, p]) => { MRD[k] = { k, t, g: 'نوبت‌دهی', rg, f, p: p || [] } });
MRG.cd = [10, 15, 20, 25, 30, 40, 45, 60, 90].map(n => [String(n), 'بیش از ' + fa(n) + ' روز']).sort((a, b) => (a[0] === '20' ? -1 : b[0] === '20' ? 1 : 0)); MRPL.cd = 'از اولین قالب‌گیری';
const CL15R = k => /^cl15/.test(k);
function cl15MoOpts() { const t = toEn(jDay(tDay())).split('/').map(Number), L = []; for (let i = -3; i <= 8; i++) { let y = t[0], m = t[1] + i; while (m > 12) { m -= 12; y++ } while (m < 1) { m += 12; y-- } L.push(y + '-' + String(m).padStart(2, '0')) } return L }
const cl15MoNow = () => { const t = toEn(jDay(tDay())).split('/').map(Number); return t[0] + '-' + String(t[1]).padStart(2, '0') };
__fl_mrFiltHTML_1=true; /* mrFiltHTML layer 1 (folded into plan/mgr2-management-reports-manager-only.js) is live from here */
{ const _r = mrFiltRead; mrFiltRead = function () { const e = _r.apply(this, arguments); try { const d = MRD[MRS.rep]; if (d && d.rg === 'm') { const s = $('mrMo'), v = (s && s.value) || MRS.mo || cl15MoNow(); MRS.mo = v; const [y, m] = v.split('-').map(Number), R = jmRange(y, m); MRS.per = { from: R.from, to: R.to } } } catch (x) { } return e } }
{ const _t = mrRangeTxt; mrRangeTxt = function (j) { const d = MRD[MRS.rep]; if (d && d.rg === 'm') return 'ماه ' + i2MonL(MRS.mo || cl15MoNow()); return _t.apply(this, arguments) } }
__fl_mrRender_1=true; /* mrRender layer 1 (folded into plan/mgr2-management-reports-manager-only.js) is live from here */
const cl15D = k => ({ k, l: { conf: 'تأیید طرح', due: 'موعد آنکاوری', unc: 'تاریخ آنکاوری', impr: 'اولین قالب‌گیری', ap: 'نوبت', lab: 'سفارش لابراتوار' }[k] || k, v: r => r[k] ? jDay(r[k]) : '—' });
const cl15RWho = () => [cS('name', 'بیمار', r => r.name || 'بدون نام'), cS('file', 'پرونده', r => r.file ? faD(r.file) : '—')];
MRV.cl15wait = (j, T) => `<div class="kpis">${KP('واحد منتظر نوبت جراحی', fa(j.units || 0))}${KP('بیمار منتظر نوبت', fa(j.rows.length))}${KP('واحد با نوبت تعیین‌شده', fa(j.bunits || 0))}${KP('بیمار با نوبت', fa((j.booked || []).length))}</div>` +
  T('cl15wait', 'منتظر نوبت جراحی (هنوز نوبت ندارند)', cl15RWho().concat([cS('doc', 'پزشک'), cN('plan', 'واحد در طرح'), cN('placed', 'کاشته‌شده'), cN('left', 'منتظر نوبت'), cl15D('conf'), { k: 'days', l: 'روز از تأیید', v: r => mrDy(r.days) }]), j.rows, { sum: ['left'] }) +
  T('cl15waitb', 'نوبت جراحی دارند', cl15RWho().concat([cS('doc', 'پزشک'), cN('left', 'واحد مانده'), cl15D('ap')]), j.booked || [], { sum: ['left'] });
MRV.cl15unc = (j, T) => { const C = cl15RWho().concat([cS('doc', 'پزشک'), cl15D('due'), cS('teeth', 'دندان‌ها', r => r.teeth ? faD(r.teeth) : '—'), cN('n', 'واحد'), { k: 'ap', l: 'نوبت آنکاوری', v: r => r.ap ? 'دارد · ' + jDay(r.ap) : 'ندارد' }]);
  return `<div class="kpis">${KP('نیمه‌ی اول: بیمار', fa(j.rows.length))}${KP('نیمه‌ی اول: واحد', fa(j.u1 || 0))}${KP('نیمه‌ی دوم: بیمار', fa(j.rows2.length))}${KP('نیمه‌ی دوم: واحد', fa(j.u2 || 0))}${KP('جمع واحد ماه', fa((j.u1 || 0) + (j.u2 || 0)))}</div>` +
    T('cl15unc1', 'نیمه‌ی اول ماه (۱ تا ۱۵)', C, j.rows, { sum: ['n'] }) + T('cl15unc2', 'نیمه‌ی دوم ماه (۱۶ تا آخر)', C, j.rows2, { sum: ['n'] }) };
MRV.cl15impr = (j, T) => `<div class="kpis">${KP('بیمار منتظر قالب‌گیری', fa(j.rows.length))}${KP('واحد', fa(j.units || 0))}${KP('بدون نوبت قالب‌گیری', fa(j.rows.filter(r => !r.ap).length))}</div>` +
  T('cl15impr', 'آنکاوری‌شده، هنوز قالب‌گیری نشده', cl15RWho().concat([cS('doc', 'پزشک'), cl15D('unc'), cS('teeth', 'دندان‌ها', r => r.teeth ? faD(r.teeth) : '—'), cN('n', 'واحد'), { k: 'days', l: 'روز از آنکاوری', v: r => mrDy(r.days) }, { k: 'ap', l: 'نوبت قالب‌گیری', v: r => r.ap ? 'دارد · ' + jDay(r.ap) : 'ندارد' }]), j.rows, { sum: ['n'] });
MRV.cl15crown = (j, T) => { const st = k => { try { return (PST.find(x => x[0] === k) || [0, k || '—'])[1] } catch (e) { return k || '—' } };
  return `<div class="kpis">${KP('بیمار', fa(j.rows.length))}${KP('بیش از (روز)', fa(j.n || 20))}</div>` +
    T('cl15crown', 'بیش از ' + fa(j.n || 20) + ' روز از اولین قالب‌گیری، روکش نهایی تحویل نشده', cl15RWho().concat([cl15D('impr'), { k: 'days', l: 'روز گذشته', v: r => mrDy(r.days) }, cS('stage', 'مرحله‌ی فعلی', r => st(r.stage)), cS('pdoc', 'پزشک پروتز', r => r.pdoc || '—'), { k: 'lab', l: 'لابراتوار', v: r => r.lab ? 'سفارش ' + jDay(r.lab) : 'سفارش ندارد' }]), j.rows, {}) };
