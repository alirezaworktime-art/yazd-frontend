/* ---------- surgery day GBR without a tooth chart (owner, 2026-12-17; rows since 2026-12-26): one row per doctor — the doctor is picked from a menu, then his GBR and
   his GBR ستاره‌دار (GBR*) are counted. The session's totals are the sum of the rows. The first row is the surgeon with what is left of the plan.
   Kept in the section itself: s.gbr.gt = { n, s, by: { doctor: count }, sby: { doctor: count } } and s.gbr.cnt = n + s, so the patient pays
   (n + s) × the plan's GBR tariff. The server books «GBR 1» and «GBR ستاره‌دار» per doctor from by / sby. Sessions recorded before (teeth + icnt gn: / gs:)
   keep their shape and bill as before; an old-shape draft or a reopened session is turned into the totals (each tooth's doctor kept, its stars the
   surgeon's as they were billed). Paper course (surgeryDay.arc): its own shape. ---------- */
const MAX_GBR_UNITS = 40;
const getGbrTotals = s => (s && s.gt && typeof s.gt === 'object') ? s.gt : null;
const getGbrTotalsOrEmpty = s => getGbrTotals(s) || { n: 0, s: 0, by: {}, sby: {} };
const getGbrSurgeon = () => { try { return getSurgerySheetSurgeon() || getDefaultSurgeon() } catch (e) { return '' } };
const clampGbrUnits = v => Math.max(0, Math.min(MAX_GBR_UNITS, Math.round(parseNumber(v))));
/* whole numbers; another doctor keeps at most what is left of the total; the surgeon gets the rest */
/* re-implant (owner, 2026-12-20): r = how many of the session's GBR units are a re-implanted tooth's (half tariff); not typed yet = all of them when every
   implant of the session is a re-implant, else none. fin: write the value (the session saved) */
const areAllImplantsReimplanted = () => { try { const I = Object.keys((surgeryDay && surgeryDay.s && surgeryDay.s.imp && surgeryDay.s.imp.sel) || {}).filter(k => surgeryDay.s.imp.sel[k] && isTooth(k)); return I.length > 0 && I.every(k => surgeryDay.imp[k] && surgeryDay.imp[k].rs === 'redo') } catch (e) { return false } };
const hasReimplantedTooth = () => { try { return Object.keys((surgeryDay && surgeryDay.s && surgeryDay.s.imp && surgeryDay.s.imp.sel) || {}).some(k => surgeryDay.s.imp.sel[k] && surgeryDay.imp[k] && surgeryDay.imp[k].rs === 'redo') } catch (e) { return false } };
/* rk: 'r' (GBR, of n) or 'rs' (GBR*, of s) */
const getGbrReimplantUnits = (g, rk) => { const t = clampGbrUnits(rk === 'rs' ? g.s : g.n), v = g[rk || 'r']; return v === undefined || v === null || v === '' ? (areAllImplantsReimplanted() ? t : 0) : Math.min(t, clampGbrUnits(v)) };
function normalizeGbrTotals(g, sur, fin) { g = g || {}; const n = clampGbrUnits(g.n), s = clampGbrUnits(g.s), rv = (v, t) => v === undefined || v === null || v === '' ? undefined : Math.min(t, clampGbrUnits(v)), r = rv(g.r, n), rs = rv(g.rs, s);
  const fix = (m, tot) => { const o = {}; let left = tot; Object.entries(m && typeof m === 'object' ? m : {}).forEach(([k, v]) => { if (!k || k === sur) return; const q = Math.min(left, clampGbrUnits(v)); if (q > 0) { o[k] = (o[k] || 0) + q; left -= q } }); if (left > 0 && sur) o[sur] = left; return o };
  const o = { n, s, by: fix(g.by, n), sby: fix(g.sby, s) }; if (r !== undefined) o.r = r; if (rs !== undefined) o.rs = rs; if (fin) ['r', 'rs'].forEach(rk => { const v = hasReimplantedTooth() ? getGbrReimplantUnits(o, rk) : 0; if (v) o[rk] = v; else delete o[rk] }); return o }
const copyGbrTotals = g => Object.assign({ n: clampGbrUnits(g.n), s: clampGbrUnits(g.s), by: Object.assign({}, g.by || {}), sby: Object.assign({}, g.sby || {}) }, g.r === undefined ? {} : { r: clampGbrUnits(g.r) }, g.rs === undefined ? {} : { rs: clampGbrUnits(g.rs) });
/* the section in the totals shape: no teeth, no jaw counts, no per-tooth counts; cnt = n + s */
function applyGbrTotals(s, g) { s.gt = g; s.cnt = g.n + g.s ? String(g.n + g.s) : ''; s.sel = {}; s.jc = { U: '', L: '' }; if (s.icnt) Object.keys(s.icnt).forEach(k => { if (/^g[ns]:/.test(k)) delete s.icnt[k] }) }
/* an old-shape section (teeth with their GBR units / stars, jaw counts, a total) → the totals; who[tooth] = that tooth's doctor */
function convertOldGbrTotals(s, who, extra, sur) { const g = { n: clampGbrUnits(extra), s: 0, by: {}, sby: {} }, ic = s.icnt || {}, add = (m, d, q) => { if (q > 0 && d) m[d] = (m[d] || 0) + q };
  Object.keys(s.sel || {}).filter(k => s.sel[k] && isTooth(k)).forEach(k => { const u = Math.max(1, Math.min(20, parseNumber(ic['gn:' + k]))), st = Math.min(u, parseNumber(ic['gs:' + k])), d = (who || {})[k] || sur;
    g.n += u - st; g.s += st; add(g.by, d, u - st); add(g.sby, sur, st) });
  g.n += parseNumber((s.jc || {}).U) + parseNumber((s.jc || {}).L) + parseNumber(s.cnt); return normalizeGbrTotals(g, sur) }

/* the surgery day starts with what is left of the plan as the GBR total (all the surgeon's); the plan's «تعداد کل» note no longer asks for teeth */

function prepareGbrTotals(x){try { if (surgeryDay && !surgeryDay.arc && x && surgeryDay.id === x.id) { const s = surgeryDay.s.gbr;
  if (s && !getGbrTotals(s) && (teethSel(s) || parseNumber((s.jc || {}).U) || parseNumber((s.jc || {}).L) || parseNumber(s.cnt))) { /* an old-shape draft / reopened session */
    const who = Object.assign({}, (surgeryDay.st || {}).gbr || {}, (surgeryDay.pl9st || {}).gbr || {}); applyGbrTotals(s, convertOldGbrTotals(s, who, 0, getGbrSurgeon())); if (surgeryDay.st) delete surgeryDay.st.gbr; if (surgeryDay.pl9st) delete surgeryDay.pl9st.gbr; if (surgeryDay.need) delete surgeryDay.need.gbr }
  if (getGbrTotals(s)) applyGbrTotals(s, normalizeGbrTotals(getGbrTotals(s), getGbrSurgeon())); surgeryDay.gbrSurgeon = surgeryDay.gbrSurgeon || getGbrSurgeon();/* a draft brings its own */
  if (surgeryDay.openSecs && surgeryDay.openSecs.has('gbr')) rerenderPlanSection('gbr') } } catch (e) { console.error('td2 open', e) }}

/* the doctors offered: the surgeon first, the section doctors (listSurgeryDoctors), and the rows' own doctors, also at zero */
function listGbrDoctors(R, sur) { const L = [sur].concat(listSurgeryDoctors(), R.map(r => r.d)).filter(Boolean); return L.filter((n, i) => L.indexOf(n) === i) }
const sumGbrRows = (R, k) => R.reduce((a, r) => a + r[k], 0);
/* the rows of the card, surgeryDay.gbrRows = [{ d: doctor ('' = not picked yet), n, s }]; made again from the totals whenever they no longer say the same */
function getGbrRows() { const sur = getGbrSurgeon(), g = normalizeGbrTotals(getGbrTotalsOrEmpty(surgeryDay.s.gbr), sur), R = surgeryDay.gbrRows;
  if (R && R.length && sumGbrRows(R, 'n') === g.n && sumGbrRows(R, 's') === g.s && R.every(r => r.n === (g.by[r.d] || 0) && r.s === (g.sby[r.d] || 0))) return R;
  const L = [sur].concat(Object.keys(g.by), Object.keys(g.sby)).filter((d, i, A) => A.indexOf(d) === i && (g.by[d] || g.sby[d])).map(d => ({ d, n: g.by[d] || 0, s: g.sby[d] || 0 }));
  return surgeryDay.gbrRows = L.length ? L : [{ d: sur, n: 0, s: 0 }] }
const copyGbrRows = () => getGbrRows().map(r => ({ d: r.d, n: r.n, s: r.s }));
/* the changed rows → the section's totals */
function storeGbrRows(R) { const s = surgeryDay.s.gbr, g = Object.assign({}, getGbrTotalsOrEmpty(s), { n: sumGbrRows(R, 'n'), s: sumGbrRows(R, 's'), by: {}, sby: {} }); R.forEach(r => { if (r.d && r.n) g.by[r.d] = r.n; if (r.d && r.s) g.sby[r.d] = r.s });
  surgeryDay.gbrRows = R; applyGbrTotals(s, normalizeGbrTotals(g, getGbrSurgeon())); surgeryDay.dirty = true }
/* GBR units of the plan that the given sessions left */
function countPlanGbr(sessions) { const g = convertOldGbrTotals(getRemainingPlanSections(surgeryDay.plan, sessions).gbr, null, 0, ''); return g.n + g.s }

const gbrStepperHtml = (attr, v, more, label) => `<span class="gbrst"><button type="button" ${attr}|-1" aria-label="${esc(label)} کمتر"${v > 0 ? '' : ' disabled'}>−</button><b class="n">${formatNumber(v)}</b><button type="button" ${attr}|1" aria-label="${esc(label)} بیشتر"${more ? '' : ' disabled'}>+</button></span>`;
const GBR_KINDS = [['n', 'GBR'], ['s', 'GBR ستاره‌دار']];
function gbrRowHtml(R, i, D, sur) { const r = R[i], who = r.d || 'ردیف ' + formatNumber(i + 1), taken = R.filter(x => x !== r).map(x => x.d);
  return `<div class="gbrr${R.length > 1 ? '' : ' solo'}" data-gbr-row="${i}"${r.d ? ` style="--c:${getDoctorColor(r.d)}"` : ''}><select data-gbr-doctor="${i}" aria-label="پزشک GBR، ردیف ${formatNumber(i + 1)}"${r.ask ? ' aria-invalid="true"' : ''}>${r.d ? '' : '<option value="" selected disabled>انتخاب پزشک…</option>'}${D.filter(d => !taken.includes(d)).map(d => `<option value="${esc(d)}"${d === r.d ? ' selected' : ''}>${esc(d)}${d === sur ? ' (جراح)' : ''}</option>`).join('')}</select>${
    GBR_KINDS.map(([k, l]) => `<span class="gbrq" data-gbr-kind="${k}"><small>${l}</small>${gbrStepperHtml(`data-gbr-step="${k}|${i}`, r[k], sumGbrRows(R, k) < MAX_GBR_UNITS, l + ' ' + who)}</span>`).join('')}${
    R.length > 1 ? `<button type="button" class="gbrx" data-gbr-remove="${i}" aria-label="حذف ${esc(who)}" title="حذف این ردیف">✕</button>` : ''}${r.ask ? '<small class="gbrask" role="alert">اول پزشک این ردیف را انتخاب کنید.</small>' : ''}</div>` }
/* the sum beside the plan's number (what the other sessions left; in a correction also the ones recorded after it); the patient pays every unit, so a difference is said */
function gbrSumHtml(R) { const n = sumGbrRows(R, 'n'), s = sumGbrRows(R, 's'), t = n + s, all = countPlanGbr([]), left = countPlanGbr(surgeryDay.prev.concat((getCorrectedSession() || {}).after || [])), d = t - left, idle = R.filter((r, i) => i && r.d && !r.n && !r.s).map(r => r.d), N = [];
  if (d > 0) N.push((all ? `جمع ${formatNumber(d)} عدد بیشتر از ${left < all ? 'مانده‌ی طرح' : 'طرح'} است و` : 'GBR در طرح این بیمار نیست؛') + ' به هزینه‌ی بیمار اضافه می‌شود.' + (all && R.filter(r => r.n + r.s).length > 1 ? ' اگر پزشک دیگر بخشی از همان کار را انجام داده، از تعداد ردیف اول کم کنید.' : ''));
  if (d < 0) N.push(`جمع ${formatNumber(-d)} عدد کمتر از ${left < all ? 'مانده‌ی طرح' : 'طرح'} است.`);
  if (idle.length && t) N.push(`برای ${esc(idle.join(' و '))} تعدادی زده نشده.`);
  return `<div class="gbrsum"><b data-gbr-sum>جمع: GBR <bdi>${formatNumber(n)}</bdi> · ستاره‌دار ${formatNumber(s)}</b><span data-gbr-plan>${left < all ? `مانده‌ی طرح: ${formatNumber(left)} از ${formatNumber(all)}` : `طرح: ${formatNumber(all)}`}</span></div>${N.length ? `<p class="need" data-gbr-note role="status">${N.join('<br>')}</p>` : ''}` }
/* re-implant: how many of the units are for a re-implanted tooth */
function gbrReimplantHtml(g) { return hasReimplantedTooth() && g.n + g.s ? `<div class="gbrre" data-gbr-reimplant><div><b>کاشت مجدد</b><small>چند تا برای دندان کاشت مجدد است؟ نصف تعرفه</small></div>${[['r', 'n', 'GBR'], ['rs', 's', 'GBR ستاره‌دار']].filter(([, t]) => g[t] > 0).map(([rk, t, l]) => { const v = getGbrReimplantUnits(g, rk);
  return `<span class="gbrq"><small>${l}</small>${gbrStepperHtml(`data-gbr-step="${rk}|`, v, v < g[t], l + ' کاشت مجدد')}</span>` }).join('')}</div>` : '' }
function surgeryGbrTotalsHtml() { const sur = getGbrSurgeon(), R = getGbrRows(), g = normalizeGbrTotals(getGbrTotalsOrEmpty(surgeryDay.s.gbr), sur), D = listGbrDoctors(R, sur), free = D.some(d => !R.some(r => r.d === d));
  return `<div class="gbrd" id="gbrDoctors"><p class="note">پزشک را انتخاب کنید، بعد تعداد GBR و GBR ستاره‌دار او را بزنید.</p>${R.map((r, i) => gbrRowHtml(R, i, D, sur)).join('')}${free ? '<button type="button" class="btn sm ghost gbradd" data-gbr-add>+ پزشک دیگر</button>' : ''}${gbrSumHtml(R)}${gbrReimplantHtml(g)}</div>` }
/* redraws the card and keeps the keyboard where it was (sel = another place to go to) */
function redrawGbrCard(sel) { rerenderPlanSection('gbr'); try { renderPick() } catch (x) { } const e = sel && document.querySelector('#gbrDoctors ' + sel); if (e) e.focus({ preventScroll: true }) }

__onReady(()=>{document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('#gbrDoctors button'); if (!t || !surgeryDay || surgeryDay.arc) return; e.preventDefault(); e.stopPropagation(); if (t.disabled) return;
  const R = copyGbrRows(), emptyRow = R.findIndex(r => !r.d), ask = i => { R[i].ask = true; surgeryDay.gbrRows = R; redrawGbrCard(`[data-gbr-doctor="${i}"]`) };
  if (t.hasAttribute('data-gbr-add')) { if (emptyRow >= 0) return ask(emptyRow); surgeryDay.gbrRows = R.concat([{ d: '', n: 0, s: 0 }]); return redrawGbrCard(`[data-gbr-doctor="${R.length}"]`) }
  if (t.dataset.gbrRemove !== undefined) { R.splice(Number(t.dataset.gbrRemove), 1); storeGbrRows(R); return redrawGbrCard('[data-gbr-add]') }
  if (!t.dataset.gbrStep) return; const [k, i, d] = t.dataset.gbrStep.split('|'), at = `[data-gbr-step="${t.dataset.gbrStep}"]`;
  if (k === 'r' || k === 'rs') { const s = surgeryDay.s.gbr, sur = getGbrSurgeon(), g = normalizeGbrTotals(getGbrTotalsOrEmpty(s), sur); g[k] = Math.max(0, Math.min(k === 'rs' ? g.s : g.n, getGbrReimplantUnits(g, k) + Number(d))); applyGbrTotals(s, normalizeGbrTotals(g, sur)); surgeryDay.dirty = true; return redrawGbrCard(at) }
  const r = R[Number(i)]; if (!r) return; if (!r.d) return ask(Number(i));/* no count without a doctor */
  r[k] = Math.max(0, Math.min(r[k] + Number(d), MAX_GBR_UNITS - sumGbrRows(R, k) + r[k])); storeGbrRows(R); redrawGbrCard(at) }, true);
document.addEventListener('change', e => { const t = e.target; if (!surgeryDay || surgeryDay.arc || !t || !t.dataset) return;
  if (t.dataset.gbrDoctor !== undefined) { const i = Number(t.dataset.gbrDoctor), R = copyGbrRows(); if (!R[i] || !t.value) return; R[i].d = t.value; storeGbrRows(R); redrawGbrCard(`[data-gbr-doctor="${i}"]`); return }
  /* the session's surgeon changes: the surgeon's row (surgeryDay.gbrSurgeon = the name it is under) goes to the new name. A new surgeon with counts of his own
     keeps them and the surgeon's row stays where it is, so a later change moves that row and never his; when no row has the
     former name any more, his row is the surgeon's. His row without any count goes */
  if (t.id === 'sg_by') { const was = surgeryDay.gbrSurgeon, now = getGbrSurgeon(), L = copyGbrRows().filter(x => x.d !== now || x.n || x.s);
    if (was !== now && !(L.some(x => x.d === now) && L.some(x => x.d === was))) { surgeryDay.gbrSurgeon = now; const r = L.find(x => x.d === was); if (r) { r.d = now; storeGbrRows(L) } }
    if (document.getElementById('gbrDoctors')) redrawGbrCard() } });});
function settleGbrTotals() { try { if (surgeryDay && !surgeryDay.arc) { const s = surgeryDay.s.gbr; if (getGbrTotals(s)) applyGbrTotals(s, normalizeGbrTotals(getGbrTotals(s), getGbrSurgeon(), true)) } } catch (e) { } }
