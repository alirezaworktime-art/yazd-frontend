/* every «count × tariff = sum» reads left to right */
const PL9_RE = /([۰-۹][۰-۹٬]*)(?:\s*(?:واحد|Q|فک|پایه|عدد))?\s*×\s*([۰-۹][۰-۹٬]*)(\s*=\s*<b>[^<]*<\/b>)?/g;
const pl9Ltr = h => String(h).replace(PL9_RE, (m, a, b, c) => `<bdi class="pl9m" dir="ltr">${a} × ${b}${c ? ' = ' + c.replace(/^\s*=\s*/, '') : ''}</bdi>`);
/* the calculation lines under the sections of the plan form; the later lines replace the first one of their own section */
function recalcPlanSectionTotals() {
  showSectionCalcLines();
  showSpecialBrandCalcLine();
  showTemporaryProsthesisCalcLine();
  showSpecialImplantTypeCalcLine() }
function showSectionCalcLines() {
  if (typeof CUR !== 'undefined' && CUR === 2 && F.alt && F.alt.mode === 'text') return; const pv = { s: AS(), brand: F.brand, pay: F.pay };
  SECTIONS.forEach(x => { const el = document.getElementById('calc_' + x.id), s = pv.s[x.id]; if (!el || !s) return;
    if (x.price === 'brandUnit' || x.price === 'implantBrand') { const q = qty(s, x); if (!q) return; const rt = rowTotals(pv, x), bp = x.price === 'implantBrand' ? pv.s.imp.bp : s.bp;
      el.innerHTML = '<span class="pl9bl">' + BRANDS.map(b => `<span>${b.n}: ${fa(q)} × ${fa(num(bp[b.k]))}${m11UncAdd(pv, x)} = <b>${fa(rt.brand[b.k])}</b></span>`).join('') + '</span>' + (rt.pros ? `<br>روکش روی پایه‌ها (پارت پروتز): ${fa(q)} × ${fa(num(pv.s.crw.price))} = <b>${fa(rt.pros)}</b>` : '') }
    if (x.id === 'anes') { const it = (x.items || []).find(i => itemQty(s, i)); el.innerHTML = it ? `${esc(it.l)}: <b>${fa(num(s.ip[it.k]))}</b>` : '' } });
  document.querySelectorAll('[id^="calc_"],[id^="pcalc_"],[id^="bcalc_"],[id^="icalc_"]').forEach(el => { const h = el.innerHTML; if (h.indexOf('×') >= 0 && h.indexOf('pl9m') < 0) el.innerHTML = pl9Ltr(h) }) }

/* PDF: the same left-to-right line, shrunk to fit the price column */
const PL9_LRM = '‎', pl9N = s => Number(toEn(String(s)).replace(/[^\d]/g, '')) || 0;
const PL9_UNIT = ['واحد', 'Q', 'فک', 'پایه', 'عدد'];
function formatPlanPriceLines(r, x, L) {
  if (!L || !L.length) return L; const s = r.s[x.id], out = [];
  const RX = /^(.*?)([۰-۹][۰-۹٬]*)(?:\s+([^\s×۰-۹]+))?\s*×\s*([۰-۹][۰-۹٬]*)\s*$/;
  if (x.price === 'brandUnit' || x.price === 'implantBrand') { const q = qty(s, x), rt = rowTotals(r, x), bp = x.price === 'implantBrand' ? r.s.imp.bp : s.bp;
    L.forEach(o => { if (q && o.t === `${fa(q)} ${x.price === 'implantBrand' ? 'پایه' : 'واحد'}`) return; const b = BRANDS.find(b => o.t === `${b.n}: ${fa(rt.brand[b.k])}`); if (b && q) { out.push(Object.assign({}, o, { t: `${b.n}: ${PL9_LRM}${fa(q)} × ${fa(num(bp[b.k]))}${m11UncAdd(r, x)} = ${fa(rt.brand[b.k])}` })); return } out.push(o) }); L = out.splice(0) }
  const mul = []; L.forEach((o, i) => { const m = RX.exec(o.t || ''); if (!m) { out.push(o); return } const a = pl9N(m[2]), b = pl9N(m[4]), w = m[3] && !PL9_UNIT.includes(m[3]) ? m[3] + ': ' : '';
    const pre = (m[1] || '') + w; const n = Object.assign({}, o, { t: `${pre}${PL9_LRM}${m[2]} × ${m[4]} = ${fa(a * b)}`, pl9p: a * b }); out.push(n); mul.push(n) });
  /* one multiplication: the separate total line under it is the same number */
  if (mul.length === 1) { const n = mul[0], i = out.indexOf(n), nx = out[i + 1]; if (nx && (pl9N(nx.t) === n.pl9p) && (/^=\s/.test(nx.t) || nx.b) && !/[^\d۰-۹٬,=\s]/.test(nx.t)) { out.splice(i + 1, 1); if (nx.b) { n.b = 1; n.c = nx.c; } } }
  const c = mctx(), W = C.priceW - 28; out.forEach(o => { delete o.pl9p; let z = o.s || 20; while (z > 12 && measurePdfTextWidth(c, o.t, { s: z, w: o.b ? 800 : 400 }) > W) z--; o.s = z });
  return out }
function layOutPriceLines(r, x, L) { try { if (x.id === 'anes') { const s = r.s[x.id], it = (x.items || []).find(i => itemQty(s, i)); if (it) { const v = rowTotals(r, x).flat; return v ? [{ t: it.l, c: '#444', s: 17 }, { t: fa(v), b: 1 }] : L } } return formatPlanPriceLines(r, x, L) } catch (e) { return L } }

/* a brand line «count × tariff = total» names the uncovering when the total holds it, so the line adds up */
const m11UncAdd = (r, x) => m11Unc(r, x) ? ' + آنکاوری' : '';
