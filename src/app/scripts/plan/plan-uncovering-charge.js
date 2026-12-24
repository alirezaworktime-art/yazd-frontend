/* uncover in the surgery part of every implant row */
const calcUncoverCharge = (r, x) => { try { if (!r || !r.pay || !UNCOVER_CHARGED_SECTIONS.includes(x.id)) return 0; const u = parseNumber(r.pay.unc); if (!u) return 0; const s = r.s && r.s[x.id]; return s ? getSectionQuantity(s, x) * u : 0 } catch (e) { return 0 } };
function addUncoveringCharge(r, x, o) { try { const v = calcUncoverCharge(r, x); if (v) { if (x.price === 'brandUnit' || x.price === 'implantBrand') BRANDS.forEach(b => o.brand[b.k] = (o.brand[b.k] || 0) + v); else o.flat = (o.flat || 0) + v } } catch (e) { } }
const buildUncoverChargeText = (r, x) => { const v = calcUncoverCharge(r, x); return v ? `آنکاوری (پارت جراحی): ${formatNumber(getSectionQuantity(r.s[x.id], x))} × ${formatNumber(parseNumber(r.pay.unc))} = ${formatNumber(v)}` : '' };
function addUncoveringPriceLine(r, x, L) { try { const t = buildUncoverChargeText(r, x); if (t && Array.isArray(L)) L.unshift({ t, c: '#444', s: 16 }) } catch (e) { } return L }
