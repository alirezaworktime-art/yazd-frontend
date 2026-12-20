/* ---------- td2 (owner, 2026-12-17): surgery day GBR without a tooth chart — the session's total GBR and total GBR ستاره‌دار (GBR*), then
   «چند تا با کدام پزشک» for each (default: all the surgeon's; what no other doctor was given stays the surgeon's, so the split always adds up).
   Kept in the section itself: s.gbr.gt = { n, s, by: { doctor: count }, sby: { doctor: count } } and s.gbr.cnt = n + s, so the patient pays
   (n + s) × the plan's GBR tariff through the same totals as before (qty, surgActual, rowUsed). The server books «GBR 1» and «GBR ستاره‌دار» per doctor
   from by / sby (finance/044 td2Gt). Sessions recorded before (teeth + icnt gn: / gs:) keep their shape and bill as before; an old-shape draft or a
   session the manager reopens is turned into the totals (each tooth's doctor kept, its stars the surgeon's as they were billed). Paper course
   (SURG.arc): unchanged. ---------- */
const TD2_GMAX = 40;
let TD2_W = 0; /* GBR units left of the plan when the sheet opened (sessionStart → openSurg) */
const td2Gt = s => (s && s.gt && typeof s.gt === 'object') ? s.gt : null;
const td2Cur = s => td2Gt(s) || { n: 0, s: 0, by: {}, sby: {} };
const td2Sur = () => { try { return td1Surg() || SURGEON() } catch (e) { return '' } };
const td2Cl = v => Math.max(0, Math.min(TD2_GMAX, Math.round(num(v))));
/* whole numbers; another doctor keeps at most what is left of the total; the surgeon gets the rest */
/* re-implant (owner, 2026-12-20): r = how many of the session's GBR units are a re-implanted tooth's (half tariff); not typed yet = all of them when every
   implant of the session is a re-implant, else none. fin: write the value (the session saved) */
const gbrAllRedo = () => { try { const I = Object.keys((SURG && SURG.s && SURG.s.imp && SURG.s.imp.sel) || {}).filter(k => SURG.s.imp.sel[k] && isTooth(k)); return I.length > 0 && I.every(k => SURG.imp[k] && SURG.imp[k].rs === 'redo') } catch (e) { return false } };
const gbrAnyRedo = () => { try { return Object.keys((SURG && SURG.s && SURG.s.imp && SURG.s.imp.sel) || {}).some(k => SURG.s.imp.sel[k] && SURG.imp[k] && SURG.imp[k].rs === 'redo') } catch (e) { return false } };
/* rk: 'r' (GBR, of n) or 'rs' (GBR*, of s) */
const gbrRedoUnits = (g, rk) => { const t = td2Cl(rk === 'rs' ? g.s : g.n), v = g[rk || 'r']; return v === undefined || v === null || v === '' ? (gbrAllRedo() ? t : 0) : Math.min(t, td2Cl(v)) };
function normalizeGbrTotals(g, sur, fin) { g = g || {}; const n = td2Cl(g.n), s = td2Cl(g.s), rv = (v, t) => v === undefined || v === null || v === '' ? undefined : Math.min(t, td2Cl(v)), r = rv(g.r, n), rs = rv(g.rs, s);
  const fix = (m, tot) => { const o = {}; let left = tot; Object.entries(m && typeof m === 'object' ? m : {}).forEach(([k, v]) => { if (!k || k === sur) return; const q = Math.min(left, td2Cl(v)); if (q > 0) { o[k] = (o[k] || 0) + q; left -= q } }); if (left > 0 && sur) o[sur] = left; return o };
  const o = { n, s, by: fix(g.by, n), sby: fix(g.sby, s) }; if (r !== undefined) o.r = r; if (rs !== undefined) o.rs = rs; if (fin) ['r', 'rs'].forEach(rk => { const v = gbrAnyRedo() ? gbrRedoUnits(o, rk) : 0; if (v) o[rk] = v; else delete o[rk] }); return o }
const td2Copy = g => Object.assign({ n: td2Cl(g.n), s: td2Cl(g.s), by: Object.assign({}, g.by || {}), sby: Object.assign({}, g.sby || {}) }, g.r === undefined ? {} : { r: td2Cl(g.r) }, g.rs === undefined ? {} : { rs: td2Cl(g.rs) });
/* the section in the totals shape: no teeth, no jaw counts, no per-tooth counts; cnt = n + s */
function applyGbrTotals(s, g) { s.gt = g; s.cnt = g.n + g.s ? String(g.n + g.s) : ''; s.sel = {}; s.jc = { U: '', L: '' }; if (s.icnt) Object.keys(s.icnt).forEach(k => { if (/^g[ns]:/.test(k)) delete s.icnt[k] }) }
/* an old-shape section (teeth with their GBR units / stars, jaw counts, a total) → the totals; who[tooth] = that tooth's doctor */
function gbrTotalsFromLegacy(s, who, extra, sur) { const g = { n: td2Cl(extra), s: 0, by: {}, sby: {} }, ic = s.icnt || {}, add = (m, d, q) => { if (q > 0 && d) m[d] = (m[d] || 0) + q };
  Object.keys(s.sel || {}).filter(k => s.sel[k] && isTooth(k)).forEach(k => { const u = Math.max(1, Math.min(20, num(ic['gn:' + k]))), st = Math.min(u, num(ic['gs:' + k])), d = (who || {})[k] || sur;
    g.n += u - st; g.s += st; add(g.by, d, u - st); add(g.sby, sur, st) });
  g.n += num((s.jc || {}).U) + num((s.jc || {}).L) + num(s.cnt); return normalizeGbrTotals(g, sur) }
/* serialization: the totals travel with the section (drafts, the session, its copies in the file) */

__fl_secFrom_4=true; /* secFrom layer 4 (folded into plan/serialization-db-stores-selections-arrays.js) is live from here */
/* what is left of the plan: the totals of the sessions take plan GBR units — first the plan's total count, then its jaw counts, then its teeth */

/* the surgery day starts with what is left of the plan as the GBR total (all the surgeon's); the plan's «تعداد کل» note no longer asks for teeth */

{ const _o = openSurg; openSurg = function (x) { const r = _o.apply(this, arguments); try { if (SURG && !SURG.arc && x && SURG.id === x.id) { if (SURG.td2W === undefined) SURG.td2W = TD2_W; const s = SURG.s.gbr;
  if (s && !td2Gt(s) && (teethSel(s) || num((s.jc || {}).U) || num((s.jc || {}).L) || num(s.cnt))) { /* an old-shape draft / reopened session */
    const who = Object.assign({}, (SURG.st || {}).gbr || {}, (SURG.pl9st || {}).gbr || {}); applyGbrTotals(s, gbrTotalsFromLegacy(s, who, 0, td2Sur())); if (SURG.st) delete SURG.st.gbr; if (SURG.pl9st) delete SURG.pl9st.gbr; if (SURG.need) delete SURG.need.gbr }
  if (td2Gt(s)) applyGbrTotals(s, normalizeGbrTotals(td2Gt(s), td2Sur())); if (SURG.openSecs && SURG.openSecs.has('gbr')) reSec('gbr') } } catch (e) { console.error('td2 open', e) } return r } }
/* the doctors offered: the surgeon first, the section doctors (PL9D), and any name already given units */
function gbrDoctorList(g, sur) { const L = [sur].concat(PL9D()).concat(Object.keys(g.by || {}), Object.keys(g.sby || {})).filter(Boolean); return L.filter((n, i) => L.indexOf(n) === i) }
function gbrKindSplitHtml(g, k, sur, D) { const tot = g[k], m = k === 'n' ? g.by : g.sby, st = k === 's', lbl = st ? 'GBR ستاره‌دار (GBR*)' : 'GBR', nm = st ? 'GBR ستاره‌دار' : 'GBR';
  const others = Object.entries(m).filter(([d]) => d !== sur).reduce((a, [, q]) => a + q, 0), rest = tot - others;
  const step = (i, v, dn, up, lab) => `<span class="td2st"><button type="button" data-td2="${k}|${i}|-1" aria-label="${esc(lab)} کمتر"${dn ? '' : ' disabled'}>−</button><b class="n">${fa(v)}</b><button type="button" data-td2="${k}|${i}|1" aria-label="${esc(lab)} بیشتر"${up ? '' : ' disabled'}>+</button></span>`;
  const rows = tot ? `<div class="td2dl"><small>چند تا با کدام پزشک؟</small>${D.map((d, i) => d === sur ? `<div class="td2d sur"><span>${esc(d)}</span><span class="td2r"><b class="n">${fa(Math.max(0, rest))}</b><small>(جراح؛ باقی‌مانده)</small></span></div>`
      : `<div class="td2d"><span>${esc(d)}</span><span class="td2r">${step(i, num(m[d]), num(m[d]) > 0, others < tot, nm + ' ' + d)}</span></div>`).join('')}
    <small class="td2sum" data-td2sum="${k}">${(W => W.length === 1 ? `هر ${fa(tot)} عدد با ${esc(W[0])} ✓` : `جمع پزشک‌ها: ${W.map(d => fa(d === sur ? rest : num(m[d]))).join(' + ')} = ${fa(tot)} ✓`)(D.filter(d => d === sur ? rest > 0 : num(m[d]) > 0))}</small></div>` : '';
  return `<div class="td2k${st ? ' star' : ''}" data-td2k="${k}"><div class="td2kh"><b>${lbl}</b>${step('', tot, tot > 0, tot < TD2_GMAX, 'تعداد کل ' + nm)}<small>تعداد کل این جلسه${st ? ' · پول از بیمار مثل GBR؛ در حسابداری خدمت جدا' : ''}</small></div>${rows}</div>` }
function surgeryGbrTotalsHtml() { const s = SURG.s.gbr, sur = td2Sur(), g = normalizeGbrTotals(td2Cur(s), sur), D = gbrDoctorList(g, sur);
  return `<div class="td2g" id="td2g"><p class="note">نمودار دندان لازم نیست: تعداد کل GBR و GBR ستاره‌دار این جلسه را بزنید، بعد بگویید چند تا را کدام پزشک انجام داد.</p><div class="td2gw">${gbrKindSplitHtml(g, 'n', sur, D)}${gbrKindSplitHtml(g, 's', sur, D)}</div>${gbrAnyRedo() && g.n + g.s ? `<div class="td2k td2rh" data-td2k="r"><div class="td2kh"><b>کاشت مجدد</b><small>چند تا برای دندان کاشت مجدد است؟ نصف تعرفه</small></div>${[['r', 'n', 'GBR'], ['rs', 's', 'GBR ستاره‌دار']].filter(([, t]) => g[t] > 0).map(([rk, t, lb]) => (v => `<div class="td2d"><span>${lb}</span><span class="td2r"><span class="td2st"><button type="button" data-td2="${rk}||-1" aria-label="${lb} کاشت مجدد کمتر"${v > 0 ? '' : ' disabled'}>−</button><b class="n">${fa(v)}</b><button type="button" data-td2="${rk}||1" aria-label="${lb} کاشت مجدد بیشتر"${v < g[t] ? '' : ' disabled'}>+</button></span></span></div>`)(gbrRedoUnits(g, rk))).join('')}</div>` : ''}</div>` }

__onReady(()=>{document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-td2]'); if (!t || !SURG || SURG.arc) return; e.preventDefault(); e.stopPropagation(); if (t.disabled) return;
  const [k, i, d] = t.dataset.td2.split('|'), s = SURG.s.gbr, sur = td2Sur(), g = normalizeGbrTotals(td2Cur(s), sur), m = k === 'n' ? g.by : g.sby, dd = Number(d) || 0;
  if (k === 'r' || k === 'rs') { g[k] = Math.max(0, Math.min(k === 'rs' ? g.s : g.n, gbrRedoUnits(g, k) + dd)); applyGbrTotals(s, normalizeGbrTotals(g, sur)); SURG.dirty = true; reSec('gbr'); try { renderPick() } catch (x) { } return }
  if (k !== 'n' && k !== 's') return;
  if (i === '') g[k] = td2Cl(g[k] + dd);
  else { const doc = gbrDoctorList(g, sur)[Number(i)]; if (!doc || doc === sur) return; const cur = num(m[doc]), others = Object.entries(m).filter(([x]) => x !== sur).reduce((a, [, q]) => a + q, 0);
    const q = Math.max(0, Math.min(cur + dd, g[k] - (others - cur))); if (q) m[doc] = q; else delete m[doc]; delete m[sur] }
  applyGbrTotals(s, normalizeGbrTotals(g, sur)); SURG.dirty = true; reSec('gbr'); try { renderPick() } catch (x) { } }, true);
/* the surgeon's name changes: the rest moves to the new name */
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { if (!SURG || SURG.arc || !e.target || e.target.id !== 'sg_by') return; try { const s = SURG.s.gbr; if (td2Gt(s)) { applyGbrTotals(s, normalizeGbrTotals(td2Gt(s), td2Sur())); if (document.querySelector('[data-sec="gbr"]')) reSec('gbr') } } catch (x) { } }));});
{ const _v = surgSave; surgSave = function () { try { if (SURG && !SURG.arc) { const s = SURG.s.gbr; if (td2Gt(s)) applyGbrTotals(s, normalizeGbrTotals(td2Gt(s), td2Sur(), true)) } } catch (e) { } return _v.apply(this, arguments) } }
/* the line of the section (file, review, PDF, report) and the doctors of it */


/* review warning (td1 item 8): an assistant given GBR units did work; the GBR assistant with none of them is named */

