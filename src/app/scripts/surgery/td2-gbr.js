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
function td2Fix(g, sur) { g = g || {}; const n = td2Cl(g.n), s = td2Cl(g.s);
  const fix = (m, tot) => { const o = {}; let left = tot; Object.entries(m && typeof m === 'object' ? m : {}).forEach(([k, v]) => { if (!k || k === sur) return; const q = Math.min(left, td2Cl(v)); if (q > 0) { o[k] = (o[k] || 0) + q; left -= q } }); if (left > 0 && sur) o[sur] = left; return o };
  return { n, s, by: fix(g.by, n), sby: fix(g.sby, s) } }
const td2Copy = g => ({ n: td2Cl(g.n), s: td2Cl(g.s), by: Object.assign({}, g.by || {}), sby: Object.assign({}, g.sby || {}) });
/* the section in the totals shape: no teeth, no jaw counts, no per-tooth counts; cnt = n + s */
function td2Set(s, g) { s.gt = g; s.cnt = g.n + g.s ? String(g.n + g.s) : ''; s.sel = {}; s.jc = { U: '', L: '' }; if (s.icnt) Object.keys(s.icnt).forEach(k => { if (/^g[ns]:/.test(k)) delete s.icnt[k] }) }
/* an old-shape section (teeth with their GBR units / stars, jaw counts, a total) → the totals; who[tooth] = that tooth's doctor */
function td2FromOld(s, who, extra, sur) { const g = { n: td2Cl(extra), s: 0, by: {}, sby: {} }, ic = s.icnt || {}, add = (m, d, q) => { if (q > 0 && d) m[d] = (m[d] || 0) + q };
  Object.keys(s.sel || {}).filter(k => s.sel[k] && isTooth(k)).forEach(k => { const u = Math.max(1, Math.min(20, num(ic['gn:' + k]))), st = Math.min(u, num(ic['gs:' + k])), d = (who || {})[k] || sur;
    g.n += u - st; g.s += st; add(g.by, d, u - st); add(g.sby, sur, st) });
  g.n += num((s.jc || {}).U) + num((s.jc || {}).L) + num(s.cnt); return td2Fix(g, sur) }
/* serialization: the totals travel with the section (drafts, the session, its copies in the file) */
{ const _d = secDoc; secDoc = function (S) { const o = _d.apply(this, arguments); try { const g = S && td2Gt(S.gbr); if (g && o.gbr && td2Cl(g.n) + td2Cl(g.s) > 0) o.gbr.gt = td2Copy(g) } catch (e) { } return o } }
{ const _f = secFrom; secFrom = function (d) { const S = _f.apply(this, arguments); try { const g = d && d.gbr && td2Gt(d.gbr); if (g && S.gbr) S.gbr.gt = td2Copy(g) } catch (e) { } return S } }
/* what is left of the plan: the totals of the sessions take plan GBR units — first the plan's total count, then its jaw counts, then its teeth */
{ const _r = remainingS; remainingS = function (planS, sessions) { let D = 0;
  const S2 = (sessions || []).map(ss => { const x = ss && ss.s && ss.s.gbr, g = td2Gt(x); if (!g) return ss; D += td2Cl(g.n) + td2Cl(g.s); return Object.assign({}, ss, { s: Object.assign({}, ss.s, { gbr: Object.assign({}, x, { cnt: '' }) }) }) });
  const R = _r.call(this, planS, S2); try { const r = R.gbr; if (r && D) { const take = v => { const n = num(v), t = Math.min(n, D); D -= t; return n - t ? String(n - t) : '' };
      r.cnt = take(r.cnt); r.jc.U = take(r.jc.U); r.jc.L = take(r.jc.L); Object.keys(r.sel).filter(k => r.sel[k] && isTooth(k)).sort().forEach(k => { if (D > 0) { r.sel[k] = false; D-- } }) } } catch (e) { } return R } }
/* the surgery day starts with what is left of the plan as the GBR total (all the surgeon's); the plan's «تعداد کل» note no longer asks for teeth */
{ const _s = sessionStart; sessionStart = function () { const o = _s.apply(this, arguments); TD2_W = 0; try { const r = o.R.gbr, nd = (o.need || {}).gbr || {};
  if (r && !td2Gt(r)) { const g = td2FromOld(r, null, num(nd.U) + num(nd.L) + num(nd.B), ''); td2Set(r, g); TD2_W = g.n + g.s; if (o.need) delete o.need.gbr } } catch (e) { } return o } }
{ const _o = openSurg; openSurg = function (x) { const r = _o.apply(this, arguments); try { if (SURG && !SURG.arc && x && SURG.id === x.id) { if (SURG.td2W === undefined) SURG.td2W = TD2_W; const s = SURG.s.gbr;
  if (s && !td2Gt(s) && (teethSel(s) || num((s.jc || {}).U) || num((s.jc || {}).L) || num(s.cnt))) { /* an old-shape draft / reopened session */
    const who = Object.assign({}, (SURG.st || {}).gbr || {}, (SURG.pl9st || {}).gbr || {}); td2Set(s, td2FromOld(s, who, 0, td2Sur())); if (SURG.st) delete SURG.st.gbr; if (SURG.pl9st) delete SURG.pl9st.gbr; if (SURG.need) delete SURG.need.gbr }
  if (td2Gt(s)) td2Set(s, td2Fix(td2Gt(s), td2Sur())); if (SURG.openSecs && SURG.openSecs.has('gbr')) reSec('gbr') } } catch (e) { console.error('td2 open', e) } return r } }
/* the doctors offered: the surgeon first, the section doctors (PL9D), and any name already given units */
function td2Docs(g, sur) { const L = [sur].concat(PL9D()).concat(Object.keys(g.by || {}), Object.keys(g.sby || {})).filter(Boolean); return L.filter((n, i) => L.indexOf(n) === i) }
function td2Kind(g, k, sur, D) { const tot = g[k], m = k === 'n' ? g.by : g.sby, st = k === 's', lbl = st ? 'GBR ستاره‌دار (GBR*)' : 'GBR', nm = st ? 'GBR ستاره‌دار' : 'GBR';
  const others = Object.entries(m).filter(([d]) => d !== sur).reduce((a, [, q]) => a + q, 0), rest = tot - others;
  const step = (i, v, dn, up, lab) => `<span class="td2st"><button type="button" data-td2="${k}|${i}|-1" aria-label="${esc(lab)} کمتر"${dn ? '' : ' disabled'}>−</button><b class="n">${fa(v)}</b><button type="button" data-td2="${k}|${i}|1" aria-label="${esc(lab)} بیشتر"${up ? '' : ' disabled'}>+</button></span>`;
  const rows = tot ? `<div class="td2dl"><small>چند تا با کدام پزشک؟</small>${D.map((d, i) => d === sur ? `<div class="td2d sur"><span>${esc(d)}</span><span class="td2r"><b class="n">${fa(Math.max(0, rest))}</b><small>(جراح؛ باقی‌مانده)</small></span></div>`
      : `<div class="td2d"><span>${esc(d)}</span><span class="td2r">${step(i, num(m[d]), num(m[d]) > 0, others < tot, nm + ' ' + d)}</span></div>`).join('')}
    <small class="td2sum" data-td2sum="${k}">${(W => W.length === 1 ? `هر ${fa(tot)} عدد با ${esc(W[0])} ✓` : `جمع پزشک‌ها: ${W.map(d => fa(d === sur ? rest : num(m[d]))).join(' + ')} = ${fa(tot)} ✓`)(D.filter(d => d === sur ? rest > 0 : num(m[d]) > 0))}</small></div>` : '';
  return `<div class="td2k${st ? ' star' : ''}" data-td2k="${k}"><div class="td2kh"><b>${lbl}</b>${step('', tot, tot > 0, tot < TD2_GMAX, 'تعداد کل ' + nm)}<small>تعداد کل این جلسه${st ? ' · پول از بیمار مثل GBR؛ در حسابداری خدمت جدا' : ''}</small></div>${rows}</div>` }
function td2HTML() { const s = SURG.s.gbr, sur = td2Sur(), g = td2Fix(td2Cur(s), sur), D = td2Docs(g, sur);
  return `<div class="td2g" id="td2g"><p class="note">نمودار دندان لازم نیست: تعداد کل GBR و GBR ستاره‌دار این جلسه را بزنید، بعد بگویید چند تا را کدام پزشک انجام داد.</p><div class="td2gw">${td2Kind(g, 'n', sur, D)}${td2Kind(g, 's', sur, D)}</div></div>` }
{ const _c = chartHTML; chartHTML = function (x) { if (x && x.id === 'gbr' && SURG && !SURG.arc) { try { return td2HTML() } catch (e) { console.error('td2 html', e) } } return _c.apply(this, arguments) } }
__onReady(()=>{document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-td2]'); if (!t || !SURG || SURG.arc) return; e.preventDefault(); e.stopPropagation(); if (t.disabled) return;
  const [k, i, d] = t.dataset.td2.split('|'), s = SURG.s.gbr, sur = td2Sur(), g = td2Fix(td2Cur(s), sur), m = k === 'n' ? g.by : g.sby, dd = Number(d) || 0; if (k !== 'n' && k !== 's') return;
  if (i === '') g[k] = td2Cl(g[k] + dd);
  else { const doc = td2Docs(g, sur)[Number(i)]; if (!doc || doc === sur) return; const cur = num(m[doc]), others = Object.entries(m).filter(([x]) => x !== sur).reduce((a, [, q]) => a + q, 0);
    const q = Math.max(0, Math.min(cur + dd, g[k] - (others - cur))); if (q) m[doc] = q; else delete m[doc]; delete m[sur] }
  td2Set(s, td2Fix(g, sur)); SURG.dirty = true; reSec('gbr'); try { renderPick() } catch (x) { } }, true);
/* the surgeon's name changes: the rest moves to the new name */
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { if (!SURG || SURG.arc || !e.target || e.target.id !== 'sg_by') return; try { const s = SURG.s.gbr; if (td2Gt(s)) { td2Set(s, td2Fix(td2Gt(s), td2Sur())); if (document.querySelector('[data-sec="gbr"]')) reSec('gbr') } } catch (x) { } }));});
{ const _v = surgSave; surgSave = function () { try { if (SURG && !SURG.arc) { const s = SURG.s.gbr; if (td2Gt(s)) td2Set(s, td2Fix(td2Gt(s), td2Sur())) } } catch (e) { } return _v.apply(this, arguments) } }
/* the line of the section (file, review, PDF, report) and the doctors of it */
{ const _d = secDesc; secDesc = function (S, x) { let t = _d.apply(this, arguments); try { const g = x && x.id === 'gbr' && S && td2Gt(S.gbr); if (g && (td2Cl(g.n) + td2Cl(g.s))) { const p = [];
  if (td2Cl(g.n)) p.push('GBR: ' + fa(td2Cl(g.n)) + ' عدد'); if (td2Cl(g.s)) p.push('GBR ستاره‌دار: ' + fa(td2Cl(g.s)) + ' عدد'); t = p.join(' — ') + (t ? ' — ' + t : '') } } catch (e) { } return t } }
{ const _w = p5WhoTxt; p5WhoTxt = function (ses, x) { try { const g = x && x.id === 'gbr' && ses && ses.s && td2Gt(ses.s.gbr); if (g) { const f = td2Fix(g, ses.by || ''), N = {};
  Object.entries(f.by).forEach(([d, q]) => { (N[d] = N[d] || [0, 0])[0] += q }); Object.entries(f.sby).forEach(([d, q]) => { (N[d] = N[d] || [0, 0])[1] += q }); const K = Object.keys(N); if (K.length === 1) return K[0];
  return K.map(d => d + ': ' + [N[d][0] ? fa(N[d][0]) + ' GBR' : '', N[d][1] ? fa(N[d][1]) + ' GBR ستاره‌دار' : ''].filter(Boolean).join('، ')).join(' — ') } } catch (e) { } return _w.apply(this, arguments) } }
/* review warning (td1 item 8): an assistant given GBR units did work; the GBR assistant with none of them is named */
{ const _m = td1AsstMiss; td1AsstMiss = function (ses) { let a = _m.apply(this, arguments); try { const g = ses && ses.s && td2Gt(ses.s.gbr); if (g) { const f = td2Fix(g, ses.by || ''), used = new Set(Object.keys(f.by).concat(Object.keys(f.sby)));
  const pen = new Set(); Object.values(ses.st || {}).forEach(m => Object.values(m || {}).forEach(n => pen.add(n)));
  const L = a ? String(a).split('، ') : [], v = (ses.sa || {}).gbr || ses.asst || ''; if (v && v !== ses.by && v !== 'پزشک کلینیک' && !used.has(v) && !pen.has(v) && !L.includes(v)) L.push(v); a = L.filter(n => n && !used.has(n)).join('، ') } } catch (e) { } return a } }
