/* ---------- owner, 2026-11-18: «موارد خاص» of the implant row in the plan form — the doctor picks the kind of implant from a list:
   روت، اشترومن، زایگوما، نازال، تریگوئید (diameter and length stay). Each special implant is priced with its own tariff and the other implants of
   the row with the plan's brand: روت and اشترومن with the Root / Swiss tariff of the implant row, زایگوما / نازال / تریگوئید with their own
   tariffs (settings «پایه ایمپلنت · زایگوما / نازال / تریگوئید»; empty = the All on X tariff of the same kind). The three tariffs are stored in
   the plan (imp.ip.spz / spn / spt) and can be changed for one patient in the box. Approved plans keep their price. ---------- */
const SPECIAL_IMPLANT_TYPES = [['روت', 'rt'], ['اشترومن', 'sw'], ['زایگوما', 'z'], ['نازال', 'n'], ['تریگوئید', 't']];
const SPECIAL_IMPLANT_TYPE_NAMES = { z: 'زایگوما', n: 'نازال', t: 'تریگوئید' }, SPECIAL_IMPLANT_TARIFF_KEYS = { z: 'aox_z', n: 'aox_n', t: 'aox_t' };
const detectSpecialImplantType = b => { b = String(b || ''); return /زایگوما|zygoma/i.test(b) ? 'z' : /نازال|nasal/i.test(b) ? 'n' : /تریگوئید|پتریگوئید|pteryg/i.test(b) ? 't' : /root|روت/i.test(b) ? 'rt' : /stra?uman|اشترومن|استرومن/i.test(b) ? 'sw' : '' };
const getDefaultSpecialImplantTariff = k => { const P = (settings && settings.prices) || {}; return fmtInput((P['sp_' + k] || {}).price || (P[SPECIAL_IMPLANT_TARIFF_KEYS[k]] || {}).price || (((P.imp || {}).bp || {}).it) || '') };
/* {n, by:{z:n}, sum} — the zygoma / nasal / pterygoid rows that change the price (one per selected tooth; the first known row of a tooth counts: listPricedSpecialRows).
   A plan approved without the mark of that rule keeps this rule's own list of teeth: a Root / Straumann row with a known tariff takes the tooth, any other row leaves it */
function specialImplantMix(s) { const o = { n: 0, by: {}, sum: 0 }; try { if (!s || !s.ip || !s.ip.m43) return o; const add = (ty, p) => { o.n++; o.by[ty] = (o.by[ty] || 0) + 1; o.sum += p };
  if (hasOneSpecialPricePerTooth(s)) { listPricedSpecialRows(s).forEach(r => { if (r.ty) add(r.ty, r.p) }); return o }
  const seen = {}; (s.sp || []).forEach(r => { if (!r || !r.k || !isTooth(r.k) || !s.sel || !s.sel[r.k] || seen[r.k]) return; const ty = detectSpecialImplantType(r.b); if (!ty) return;
    if (ty === 'rt' || ty === 'sw') { if (parseNumber(s.bp[ty])) seen[r.k] = 1; return }
    const p = parseNumber(s.ip['sp' + ty]); if (!p) return; seen[r.k] = 1; add(ty, p) }) } catch (e) { } return o }
function fillSpecialImplantTariffs(S) { try { ['z', 'n', 't'].forEach(k => { S.imp.ip['sp' + k] = getDefaultSpecialImplantTariff(k) }) } catch (e) { } }
function applySpecialImplantTypeTotals(r, x, o) { try { if (x && x.id === 'imp' && x.price === 'brandUnit' && r && r.s && r.s.imp) { const s = r.s.imp, M = specialImplantMix(s);
  if (M.n) { BRANDS.forEach(b => { o.brand[b.k] += M.sum - M.n * parseNumber(s.bp[b.k]) }); o.m55 = M } } } catch (e) { console.error('m55a', e) } }

const listSpecialImplantTypePriceParts = (s, rt) => { const L = []; try { const GN = g => { const b = BRANDS.find(x => x.k === g); return b ? b.n : g };
  Object.keys((rt.m43 || {}).by || {}).forEach(g => L.push(`${GN(g)} ${formatNumber(rt.m43.by[g])} × ${formatNumber(parseNumber(s.bp[g]))}`));
  Object.keys((rt.m55 || {}).by || {}).forEach(k => L.push(`${SPECIAL_IMPLANT_TYPE_NAMES[k]} ${formatNumber(rt.m55.by[k])} × ${formatNumber(parseNumber(s.ip['sp' + k]))}`)) } catch (e) { } return L };
/* the form: count × tariff, the special ones apart */
function showSpecialImplantTypeCalcLine() { try { const el = document.getElementById('calc_imp'); if (el && typeof getActiveSections === 'function') { const S = getActiveSections(), s = S && S.imp; if (!s) return;
  const pv = { s: S, brand: planForm.brand, pay: planForm.pay }, x = PLAN_SECTION_BY_ID.imp, rt = calcSectionTotals(pv, x); if (!rt.m55) return;
  const q = getSectionQuantity(s, x), N = rt.m55.n + ((rt.m43 || {}).n || 0), sum = rt.m55.sum + ((rt.m43 || {}).sum || 0);
  el.innerHTML = '<span class="pl9bl">' + BRANDS.map(b => `<span>${b.n}: <bdi class="pl9m" dir="ltr">${formatNumber(Math.max(0, q - N))} × ${formatNumber(parseNumber(s.bp[b.k]))}</bdi> + خاص${buildUncoverSuffix(pv,x)} = <b>${formatNumber(rt.brand[b.k])}</b></span>`).join('') + '</span>' +
    `<br><span class="m43sp">موارد خاص با تعرفه‌ی خودشان: <bdi dir="ltr">${esc(listSpecialImplantTypePriceParts(s, rt).join(' + '))}</bdi> = <b>${formatNumber(sum)}</b></span>` + (rt.pros ? `<br>روکش روی پایه‌ها (پارت پروتز): <bdi class="pl9m" dir="ltr">${formatNumber(q)} × ${formatNumber(parseNumber(S.crw.price))}</bdi> = <b>${formatNumber(rt.pros)}</b>` : '') } } catch (e) { console.error('m55a calc', e) } }

/* the PDF price column */
function splitSpecialImplantTypePriceLines(r, x, L) { try { if (x && x.id === 'imp' && Array.isArray(L) && r && r.s && r.s.imp) { const s = r.s.imp, rt = calcSectionTotals(r, x); if (!rt.m55) return L;
  const q = getSectionQuantity(s, x), N = rt.m55.n + ((rt.m43 || {}).n || 0), LRM = '‎'; let last = -1;
  L = L.filter(o => !(typeof o.t === 'string' && o.t.startsWith('خاص: '))).map((o, i) => { const b = BRANDS.find(b => typeof o.t === 'string' && o.t.startsWith(b.n + ': ')); if (!b) return o; return Object.assign({}, o, { t: `${b.n}: ${LRM}${formatNumber(Math.max(0, q - N))} × ${formatNumber(parseNumber(s.bp[b.k]))} + خاص${buildUncoverSuffix(r,x)} = ${formatNumber(rt.brand[b.k])}`, _b: 1 }) });
  L.forEach((o, i) => { if (o._b) last = i });
  if (last >= 0) { L.splice(last + 1, 0, ...listSpecialImplantTypePriceParts(s, rt).map(t => ({ t: 'خاص: ' + LRM + t, c: '#444', s: 16 }))); try { const c = getPdfMeasureContext(), W = PDF_COLUMNS.priceW - 28; L.forEach(o => { let z = o.s || 20; while (z > 10 && measurePdfTextWidth(c, o.t, { s: z, w: o.b ? 800 : 400 }) > W) z--; o.s = z }) } catch (e) { } }
  L.forEach(o => delete o._b) } } catch (e) { console.error('m55a pdf', e) } return L }

/* the box: the kind is picked from the list */
__onReady(()=>{document.addEventListener('change', e => { const i = e.target; if (!i || !i.matches || !i.matches('select[data-sp][data-spf="b"],select[data-sp][data-spf="k"]')) return; setTimeout(() => { try { const z = ['z', 'n', 't'], s = getActiveSections().imp, had = !!document.querySelector('[data-sec="imp"] .m55p'), need = (s.sp || []).some(r => z.includes(detectSpecialImplantType(r.b)));
  if (had !== need || need) rerenderPlanSection('imp'); else recalcPlanForm() } catch (x) { } }, 0) });
document.addEventListener('input', e => { const i = e.target; if (!i || !i.dataset || !i.dataset.m55p) return; try { const s = getActiveSections().imp; s.ip['sp' + i.dataset.m55p] = i.value; markPlanChanged(); recalcPlanForm() } catch (x) { } });});
