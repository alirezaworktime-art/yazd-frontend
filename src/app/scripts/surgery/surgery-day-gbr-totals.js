/* ---------- td2 (owner, 2026-12-17): surgery day GBR without a tooth chart — the session's total GBR and total GBR ستاره‌دار (GBR*), then
   «چند تا با کدام پزشک» for each (default: all the surgeon's; what no other doctor was given stays the surgeon's, so the split always adds up).
   Kept in the section itself: s.gbr.gt = { n, s, by: { doctor: count }, sby: { doctor: count } } and s.gbr.cnt = n + s, so the patient pays
   (n + s) × the plan's GBR tariff through the same totals as before (qty, surgActual, isSectionUsed). The server books «GBR 1» and «GBR ستاره‌دار» per doctor
   from by / sby (finance/044 getGbrTotals). Sessions recorded before (teeth + icnt gn: / gs:) keep their shape and bill as before; an old-shape draft or a
   session the manager reopens is turned into the totals (each tooth's doctor kept, its stars the surgeon's as they were billed). Paper course
   (SURG.arc): unchanged. ---------- */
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
  if (getGbrTotals(s)) applyGbrTotals(s, normalizeGbrTotals(getGbrTotals(s), getGbrSurgeon())); if (surgeryDay.openSecs && surgeryDay.openSecs.has('gbr')) rerenderPlanSection('gbr') } } catch (e) { console.error('td2 open', e) }}

/* the doctors offered: the surgeon first, the section doctors (listSurgeryDoctors), and any name already given units */
function listGbrDoctors(g, sur) { const L = [sur].concat(listSurgeryDoctors()).concat(Object.keys(g.by || {}), Object.keys(g.sby || {})).filter(Boolean); return L.filter((n, i) => L.indexOf(n) === i) }
function buildGbrKindSplitHtml(g, k, sur, D) { const tot = g[k], m = k === 'n' ? g.by : g.sby, st = k === 's', lbl = st ? 'GBR ستاره‌دار (GBR*)' : 'GBR', nm = st ? 'GBR ستاره‌دار' : 'GBR';
  const others = Object.entries(m).filter(([d]) => d !== sur).reduce((a, [, q]) => a + q, 0), rest = tot - others;
  const step = (i, v, dn, up, lab) => `<span class="td2st"><button type="button" data-td2="${k}|${i}|-1" aria-label="${esc(lab)} کمتر"${dn ? '' : ' disabled'}>−</button><b class="n">${formatNumber(v)}</b><button type="button" data-td2="${k}|${i}|1" aria-label="${esc(lab)} بیشتر"${up ? '' : ' disabled'}>+</button></span>`;
  const rows = tot ? `<div class="td2dl"><small>چند تا با کدام پزشک؟</small>${D.map((d, i) => d === sur ? `<div class="td2d sur"><span>${esc(d)}</span><span class="td2r"><b class="n">${formatNumber(Math.max(0, rest))}</b><small>(جراح؛ باقی‌مانده)</small></span></div>`
      : `<div class="td2d"><span>${esc(d)}</span><span class="td2r">${step(i, parseNumber(m[d]), parseNumber(m[d]) > 0, others < tot, nm + ' ' + d)}</span></div>`).join('')}
    <small class="td2sum" data-td2sum="${k}">${(W => W.length === 1 ? `هر ${formatNumber(tot)} عدد با ${esc(W[0])} ✓` : `جمع پزشک‌ها: ${W.map(d => formatNumber(d === sur ? rest : parseNumber(m[d]))).join(' + ')} = ${formatNumber(tot)} ✓`)(D.filter(d => d === sur ? rest > 0 : parseNumber(m[d]) > 0))}</small></div>` : '';
  return `<div class="td2k${st ? ' star' : ''}" data-td2k="${k}"><div class="td2kh"><b>${lbl}</b>${step('', tot, tot > 0, tot < MAX_GBR_UNITS, 'تعداد کل ' + nm)}<small>تعداد کل این جلسه${st ? ' · پول از بیمار مثل GBR؛ در حسابداری خدمت جدا' : ''}</small></div>${rows}</div>` }
function surgeryGbrTotalsHtml() { const s = surgeryDay.s.gbr, sur = getGbrSurgeon(), g = normalizeGbrTotals(getGbrTotalsOrEmpty(s), sur), D = listGbrDoctors(g, sur);
  return `<div class="td2g" id="td2g"><p class="note">نمودار دندان لازم نیست: تعداد کل GBR و GBR ستاره‌دار این جلسه را بزنید، بعد بگویید چند تا را کدام پزشک انجام داد.</p><div class="td2gw">${buildGbrKindSplitHtml(g, 'n', sur, D)}${buildGbrKindSplitHtml(g, 's', sur, D)}</div>${hasReimplantedTooth() && g.n + g.s ? `<div class="td2k td2rh" data-td2k="r"><div class="td2kh"><b>کاشت مجدد</b><small>چند تا برای دندان کاشت مجدد است؟ نصف تعرفه</small></div>${[['r', 'n', 'GBR'], ['rs', 's', 'GBR ستاره‌دار']].filter(([, t]) => g[t] > 0).map(([rk, t, lb]) => (v => `<div class="td2d"><span>${lb}</span><span class="td2r"><span class="td2st"><button type="button" data-td2="${rk}||-1" aria-label="${lb} کاشت مجدد کمتر"${v > 0 ? '' : ' disabled'}>−</button><b class="n">${formatNumber(v)}</b><button type="button" data-td2="${rk}||1" aria-label="${lb} کاشت مجدد بیشتر"${v < g[t] ? '' : ' disabled'}>+</button></span></span></div>`)(getGbrReimplantUnits(g, rk))).join('')}</div>` : ''}</div>` }

__onReady(()=>{document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-td2]'); if (!t || !surgeryDay || surgeryDay.arc) return; e.preventDefault(); e.stopPropagation(); if (t.disabled) return;
  const [k, i, d] = t.dataset.td2.split('|'), s = surgeryDay.s.gbr, sur = getGbrSurgeon(), g = normalizeGbrTotals(getGbrTotalsOrEmpty(s), sur), m = k === 'n' ? g.by : g.sby, dd = Number(d) || 0;
  if (k === 'r' || k === 'rs') { g[k] = Math.max(0, Math.min(k === 'rs' ? g.s : g.n, getGbrReimplantUnits(g, k) + dd)); applyGbrTotals(s, normalizeGbrTotals(g, sur)); surgeryDay.dirty = true; rerenderPlanSection('gbr'); try { renderPick() } catch (x) { } return }
  if (k !== 'n' && k !== 's') return;
  if (i === '') g[k] = clampGbrUnits(g[k] + dd);
  else { const doc = listGbrDoctors(g, sur)[Number(i)]; if (!doc || doc === sur) return; const cur = parseNumber(m[doc]), others = Object.entries(m).filter(([x]) => x !== sur).reduce((a, [, q]) => a + q, 0);
    const q = Math.max(0, Math.min(cur + dd, g[k] - (others - cur))); if (q) m[doc] = q; else delete m[doc]; delete m[sur] }
  applyGbrTotals(s, normalizeGbrTotals(g, sur)); surgeryDay.dirty = true; rerenderPlanSection('gbr'); try { renderPick() } catch (x) { } }, true);
/* the surgeon's name changes: the rest moves to the new name */
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { if (!surgeryDay || surgeryDay.arc || !e.target || e.target.id !== 'sg_by') return; try { const s = surgeryDay.s.gbr; if (getGbrTotals(s)) { applyGbrTotals(s, normalizeGbrTotals(getGbrTotals(s), getGbrSurgeon())); if (document.querySelector('[data-sec="gbr"]')) rerenderPlanSection('gbr') } } catch (x) { } }));});
function settleGbrTotals() { try { if (surgeryDay && !surgeryDay.arc) { const s = surgeryDay.s.gbr; if (getGbrTotals(s)) applyGbrTotals(s, normalizeGbrTotals(getGbrTotals(s), getGbrSurgeon(), true)) } } catch (e) { } }

/* the line of the section (file, review, PDF, report) and the doctors of it */


/* review warning (td1 item 8): an assistant given GBR units did work; the GBR assistant with none of them is named */
