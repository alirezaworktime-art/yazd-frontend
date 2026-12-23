/* ---------- m55a (owner, 2026-11-18): «موارد خاص» of the implant row in the plan form — the doctor picks the kind of implant from a list:
   روت، اشترومن، زایگوما، نازال، تریگوئید (diameter and length stay). Each special implant is priced with its own tariff and the other implants of
   the row with the plan's brand: روت and اشترومن with the Root / Swiss tariff of the implant row (m43a), زایگوما / نازال / تریگوئید with their own
   tariffs (settings «پایه ایمپلنت · زایگوما / نازال / تریگوئید»; empty = the All on X tariff of the same kind). The three tariffs are stored in
   the plan (imp.ip.spz / spn / spt) and can be changed for one patient in the box. Approved plans keep their price (same rule as m43a). ---------- */
const M55_T = [['روت', 'rt'], ['اشترومن', 'sw'], ['زایگوما', 'z'], ['نازال', 'n'], ['تریگوئید', 't']];
const M55_ZN = { z: 'زایگوما', n: 'نازال', t: 'تریگوئید' }, M55_PK = { z: 'aox_z', n: 'aox_n', t: 'aox_t' };
const m55Ty = b => { b = String(b || ''); return /زایگوما|zygoma/i.test(b) ? 'z' : /نازال|nasal/i.test(b) ? 'n' : /تریگوئید|پتریگوئید|pteryg/i.test(b) ? 't' : /root|روت/i.test(b) ? 'rt' : /stra?uman|اشترومن|استرومن/i.test(b) ? 'sw' : '' };
const m55Def = k => { const P = (SET && SET.prices) || {}; return fmtInput((P['sp_' + k] || {}).price || (P[M55_PK[k]] || {}).price || (((P.imp || {}).bp || {}).it) || '') };
/* {n, by:{z:n}, sum} — the zygoma / nasal / pterygoid rows that change the price (one per selected tooth; the first known row of a tooth counts) */
function specialImplantMix(s) { const o = { n: 0, by: {}, sum: 0 }; try { if (!s || !s.ip || !s.ip.m43) return o; const seen = {};
  (s.sp || []).forEach(r => { if (!r || !r.k || !isTooth(r.k) || !s.sel || !s.sel[r.k] || seen[r.k]) return; const ty = m55Ty(r.b); if (!ty) return;
    if (ty === 'rt' || ty === 'sw') { if (num(s.bp[ty])) seen[r.k] = 1; return }
    const p = num(s.ip['sp' + ty]); if (!p) return; seen[r.k] = 1; o.n++; o.by[ty] = (o.by[ty] || 0) + 1; o.sum += p }) } catch (e) { } return o }
{ const _b = blankSections; blankSections = function () { const S = _b.apply(this, arguments); try { ['z', 'n', 't'].forEach(k => { S.imp.ip['sp' + k] = m55Def(k) }) } catch (e) { } return S } }
__fl_secFrom_3=true; /* secFrom layer 3 (folded into plan/serialization-db-stores-selections-arrays.js) is live from here */
{ const _r = rowTotals; rowTotals = function (r, x) { const o = _r.apply(this, arguments); try { if (x && x.id === 'imp' && x.price === 'brandUnit' && r && r.s && r.s.imp) { const s = r.s.imp, M = specialImplantMix(s);
  if (M.n) { BRANDS.forEach(b => { o.brand[b.k] += M.sum - M.n * num(s.bp[b.k]) }); o.m55 = M } } } catch (e) { console.error('m55a', e) } return o } }
const m55Parts = (s, rt) => { const L = []; try { const GN = g => { const b = BRANDS.find(x => x.k === g); return b ? b.n : g };
  Object.keys((rt.m43 || {}).by || {}).forEach(g => L.push(`${GN(g)} ${fa(rt.m43.by[g])} × ${fa(num(s.bp[g]))}`));
  Object.keys((rt.m55 || {}).by || {}).forEach(k => L.push(`${M55_ZN[k]} ${fa(rt.m55.by[k])} × ${fa(num(s.ip['sp' + k]))}`)) } catch (e) { } return L };
/* the form: count × tariff, the special ones apart */
{ const _c = recalcPlanSectionTotals; recalcPlanSectionTotals = function () { const out = _c.apply(this, arguments); try { const el = document.getElementById('calc_imp'); if (el && typeof AS === 'function') { const S = AS(), s = S && S.imp; if (!s) return out;
  const pv = { s: S, brand: F.brand, pay: F.pay }, x = SEC.imp, rt = rowTotals(pv, x); if (!rt.m55) return out;
  const q = qty(s, x), N = rt.m55.n + ((rt.m43 || {}).n || 0), sum = rt.m55.sum + ((rt.m43 || {}).sum || 0);
  el.innerHTML = '<span class="pl9bl">' + BRANDS.map(b => `<span>${b.n}: <bdi class="pl9m" dir="ltr">${fa(Math.max(0, q - N))} × ${fa(num(s.bp[b.k]))}</bdi> + خاص${m11UncAdd(pv,x)} = <b>${fa(rt.brand[b.k])}</b></span>`).join('') + '</span>' +
    `<br><span class="m43sp">موارد خاص با تعرفه‌ی خودشان: <bdi dir="ltr">${esc(m55Parts(s, rt).join(' + '))}</bdi> = <b>${fa(sum)}</b></span>` + (rt.pros ? `<br>روکش روی پایه‌ها (پارت پروتز): <bdi class="pl9m" dir="ltr">${fa(q)} × ${fa(num(S.crw.price))}</bdi> = <b>${fa(rt.pros)}</b>` : '') } } catch (e) { console.error('m55a calc', e) } return out } }
/* the PDF price column */
{ const _p = priceLines; priceLines = function (r, x) { let L = _p.apply(this, arguments); try { if (x && x.id === 'imp' && Array.isArray(L) && r && r.s && r.s.imp) { const s = r.s.imp, rt = rowTotals(r, x); if (!rt.m55) return L;
  const q = qty(s, x), N = rt.m55.n + ((rt.m43 || {}).n || 0), LRM = '‎'; let last = -1;
  L = L.filter(o => !(typeof o.t === 'string' && o.t.startsWith('خاص: '))).map((o, i) => { const b = BRANDS.find(b => typeof o.t === 'string' && o.t.startsWith(b.n + ': ')); if (!b) return o; return Object.assign({}, o, { t: `${b.n}: ${LRM}${fa(Math.max(0, q - N))} × ${fa(num(s.bp[b.k]))} + خاص${m11UncAdd(r,x)} = ${fa(rt.brand[b.k])}`, _b: 1 }) });
  L.forEach((o, i) => { if (o._b) last = i });
  if (last >= 0) { L.splice(last + 1, 0, ...m55Parts(s, rt).map(t => ({ t: 'خاص: ' + LRM + t, c: '#444', s: 16 }))); try { const c = mctx(), W = C.priceW - 28; L.forEach(o => { let z = o.s || 20; while (z > 10 && measurePdfTextWidth(c, o.t, { s: z, w: o.b ? 800 : 400 }) > W) z--; o.s = z }) } catch (e) { } }
  L.forEach(o => delete o._b) } } catch (e) { console.error('m55a pdf', e) } return L } }
/* the box: the kind is picked from the list */
__fl_spHTML_1=true; /* spHTML layer 1 (folded into surgery/form-render.js) is live from here */
__onReady(()=>{document.addEventListener('change', e => { const i = e.target; if (!i || !i.matches || !i.matches('select[data-sp][data-spf="b"],select[data-sp][data-spf="k"]')) return; setTimeout(() => { try { const z = ['z', 'n', 't'], s = AS().imp, had = !!document.querySelector('[data-sec="imp"] .m55p'), need = (s.sp || []).some(r => z.includes(m55Ty(r.b)));
  if (had !== need || need) reSec('imp'); else recalc() } catch (x) { } }, 0) });
document.addEventListener('input', e => { const i = e.target; if (!i || !i.dataset || !i.dataset.m55p) return; try { const s = AS().imp; s.ip['sp' + i.dataset.m55p] = i.value; touch(); recalc() } catch (x) { } });});
/* surgery day: an implant placed on a tooth that the plan marks as زایگوما / نازال / تریگوئید is priced with that tariff (not the brand of the fixture),
   so the surgery amount equals the plan and no false difference is made */
/* (surgActual: this layer is merged into surgery/surgery-day.js) */
