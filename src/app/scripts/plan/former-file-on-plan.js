/* ---------- plan form of a file linked to a former one (h.prev) whose surgery may not be finished (owner, 2026-12-26) ----------
   What the former file has done, what of its plan remains, and a warning when that remaining work (or a work already done) is written in this plan again. The
   former file keeps its own cost and balance until reception closes its surgery, so the same work written here is charged twice. Reading only: no amount changes. */
let formerFileOfPlan = { key: '', files: [], state: '' };
/* openForm clears the key, so the former files are read again on every opening of a plan (reception may have closed the surgery meanwhile), not on every redraw */
function showFormerFileOnPlan() { const h = (planForm && planForm.h) || {}, key = planForm && h.prev ? planForm.id + '|' + h.prev : '';
  if (formerFileOfPlan.key !== key) { formerFileOfPlan = { key, files: [], state: '' }; if (key) readFormerFilesOfPlan() }
  renderFormerFileOnPlan() }
function readFormerFilesOfPlan() { const F = formerFileOfPlan, h = (planForm && planForm.h) || {}; if (!F.key || !HAS_SERVER) return; F.state = 'load';
  readFormerFiles(h.prev, h.nid).then(r => { F.files = r.list; F.state = r.end }, () => { F.state = 'err' }).then(() => { if (formerFileOfPlan === F) renderFormerFileOnPlan() }) }
/* the prosthesis of a former file is owed there until it is delivered or stopped; «فقط پایه ایمپلنت» has none */
const isFormerProsthesisOwed = f => { const pr = f.pros || {}; return !(pr.stage === 'done' || (pr.pause && pr.pause.stop) || ((f.data || {}).h || {}).iOnly) };
/* the sections of a former plan still owed there: surgery until it is closed, and the prosthesis. A closed surgery is charged by its sessions, so of the crowns only those of the
   bases placed in them are left */
function formerPlanLeft(f) { const sg = f.surg || {}, owed = isFormerProsthesisOwed(f), L = planLeftAfterSessions(fromDoc(f.id, f.data || {}).s, sg.sessions), B = blankSections();
  PLAN_SECTIONS.forEach(x => { if (!x.price || x.id === 'cons' || sg.finished || (x.pros && !owed)) L[x.id] = B[x.id] });
  if (owed) { addCrownsOfBases(L, f); listDeliveredCrowns(f).forEach(k => { delete L.crw.sel[k] }) } return L }
/* teeth whose crown is delivered while others of the same prosthesis still wait */
function listDeliveredCrowns(f) { const ts = (f.pros || {}).ts || {}; return Object.keys(ts).filter(k => isTooth(k) && ts[k] === 'done') }
/* every base is charged with its crown (sectionTariffTotals), ticked in «فقط روکش» or not: the crowns of the bases placed and of those still left are owed too */
function addCrownsOfBases(L, f) { const counts = ((f.surg || {}).sessions || []).map(ss => restorePlanSections(ss.s || {}).imp.jc).concat(L.imp.jc, L.crw.jc);
  onKeys(formerDoneSections(f).imp.sel).concat(onKeys(L.imp.sel)).filter(isTooth).forEach(k => { L.crw.sel[k] = true });
  L.crw.jc = Object.fromEntries(['U', 'L'].map(j => { const n = counts.reduce((a, c) => a + parseNumber(c[j]), 0); return [j, n ? String(n) : ''] })) }
/* «مانده از طرح قبلی» as lines; the prosthesis of a jaw whose All on X or overdenture bases are placed has no section of its own, so it gets a line */
function listFormerPlanLeft(f) { const D = formerDoneSections(f), jaws = x => [...new Set(onKeys(D[x.id].sel).filter(k => !isTooth(k)).map(k => x.groups[k.split(':')[0]].l.split('،')[0]))];
  return listPlanSectionLines(formerPlanLeft(f)).concat(isFormerProsthesisOwed(f) ? PLAN_SECTIONS.filter(x => x.prosJaw && jaws(x).length).map(x => ({ t: 'پروتز ' + x.t, d: jaws(x).join(' و ') })) : []) }
/* the surgery of a read former file is not closed and some of its work remains: only then has reception something to close there */
function hasUnfinishedFormerSurgery(f) { const L = formerPlanLeft(f), v = { s: L, brand: 'ko', pay: {} }; return !(f.surg || {}).finished && PLAN_SECTIONS.some(x => !x.pros && isSectionUsed(v, x)) }
/* the work that is in both plans, as text: the same teeth and areas; a total count meets any tooth of its jaw */
function describeRepeatedWork(S, L) { return PLAN_SECTIONS.map(x => { const a = S[x.id], b = L[x.id], P = []; if (!a || !b || !x.price || x.id === 'cons') return '';
    const t = onKeys(a.sel).filter(k => b.sel[k]), th = t.filter(isTooth), jaws = x.cnt ? ['U', 'L'].filter(j => { const n = s => parseNumber(s.jc[j]), all = s => n(s) + teethSel(s, j); return (n(a) && all(b)) || (n(b) && all(a)) }) : [];
    if (x.both && (parseNumber(a.cnt) || parseNumber(b.cnt)) && teethQty(a, x) && teethQty(b, x)) P.push('تعداد کل');
    if (th.length) P.push(toothTxt(th)); if (jaws.length) P.push(jaws.map(j => j === 'U' ? 'فک بالا' : 'فک پایین').join(' و '));
    /* chips of one choice (All on X, overdenture): the same jaw, whatever the number of bases; other chips and quarters: the same one */
    const chips = s => x.kind === 'teeth' ? [] /* the kind of the work, not an area */ : onKeys(s.sel).filter(k => !isTooth(k)), one = k => ((x.groups || [])[k.split(':')[0]] || {}).single, jaw = k => k.split(':')[0];
    chips(a).filter(k => one(k) ? chips(b).some(q => jaw(q) === jaw(k)) : b.sel[k]).forEach(k => P.push(one(k) ? x.groups[jaw(k)].l.split('،')[0] : NUMBERED_QUADRANT_NAMES[k] || ((x.groups || [])[jaw(k)] || { l: '' }).l + ' ' + k.split(':').slice(1).join(':')));
    (x.items || []).forEach(it => { if (it.type === 'count') { if (itemQty(a, it) && itemQty(b, it)) P.push(it.l); return } const k = onKeys(a.isel).filter(k => k.startsWith(it.k + ':') && b.isel[k]).map(k => k.split(':')[1]); if (k.length) P.push(it.type === 'toggle' ? it.l : it.l + ' ' + k.map(q => QUADRANT_NAMES[q] || q).join('، ')) });
    return P.length ? x.t + ' (' + P.join('، ') + ')' : '' }).filter(Boolean) }
/* the units done in the sessions of a former file, in the shape of a plan */
function formerDoneSections(f) { const D = blankSections(); ((f.surg || {}).sessions || []).forEach(ss => { const S = restorePlanSections(ss.s || {}), im = ss.imp || {};
    PLAN_SECTIONS.filter(x => x.kind !== 'none').forEach(x => { onKeys(S[x.id].sel).filter(k => !isFailedBase(im[k])).forEach(k => { D[x.id].sel[k] = true }); onKeys(S[x.id].isel).forEach(k => { D[x.id].isel[k] = true }) }) }); listDeliveredCrowns(f).forEach(k => { D.crw.sel[k] = true }); return D }
function renderFormerFileOnPlan() { const c = $('formerPlan'); if (!c) return; const F = formerFileOfPlan, on = !!(F.key && !surgeryDay && (F.files.length || F.state)); c.hidden = !on;
  const h = !on ? '' : `<h2>پرونده‌ی قبلی این بیمار</h2><p class="note">این طرح پرونده و حساب جدا دارد.${F.files.some(hasUnfinishedFormerSurgery) ? ' کارهای مانده‌ی زیر هنوز در حساب پرونده‌ی قبلی است؛ اگر در این طرح نوشته شوند، پذیرش باید در پرونده‌ی قبلی «ادامه‌ی جراحی نمی‌دهد» را بزند تا هزینه دو بار گرفته نشود.' : ''}</p><p class="banner formerwarn" role="status" hidden></p>${F.files.map(f => { const L = listFormerPlanLeft(f);
    return `<h3 class="fworkh">${esc(formerFileTitle(f))}</h3>${sessionWorksHtml((f.surg || {}).sessions, 'در این پرونده جراحی ثبت نشده.')}<div class="fleft"><h4>مانده از طرح قبلی</h4>${L.length ? `<ul>${L.map(l => `<li>${esc(l.t + ' — ' + l.d)}</li>`).join('')}</ul>` : '<p class="note">چیزی نمانده است.</p>'}</div>` }).join('')}${formerFilesStateHtml(F.state)}`;
  if (c.dataset.h !== h) { c.innerHTML = h; c.dataset.h = h } warnRepeatedFormerWork() }
/* the warning, in the card and beside the totals; refreshed on every change of the plan */
function warnRepeatedFormerWork() { const F = formerFileOfPlan, S = F.files.length && planForm && !surgeryDay ? getActiveSections() : null, rest = S ? F.files.flatMap(f => describeRepeatedWork(S, formerPlanLeft(f))) : [], done = S ? F.files.flatMap(f => describeRepeatedWork(S, formerDoneSections(f))) : [];
  const t = [rest.length ? 'در پرونده‌ی قبلی مانده و هزینه‌اش آن‌جا حساب شده: ' + rest.join('؛ ') + '.' : '', done.length ? 'در پرونده‌ی قبلی انجام شده: ' + done.join('؛ ') + '.' : ''].filter(Boolean).join(' ');
  document.querySelectorAll('.formerwarn').forEach(b => { b.hidden = !t; b.textContent = t ? '⚠ تکراری با پرونده‌ی قبلی — ' + t : '' }) }
