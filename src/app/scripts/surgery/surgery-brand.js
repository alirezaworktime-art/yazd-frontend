/* ---------- cl15 #12 (owner, 2026-12-12): on the surgery day every implant is charged for the brand / kind actually placed ----------
   kind of the fixture placed (impSave: catalog group g, brand b, system sys): زایگوما / نازال / تریگوئید by its name → the plan's «موارد خاص» tariff
   of that kind (imp.ip.spz/spn/spt; empty: today's settings, as the plan form m55Def); otherwise its price group (catalog g; a fixture typed by hand:
   Root / Straumann by name, else the plan's brand) → the plan's tariff of that group (imp.bp), else today's settings, Root 21,000,000.
   Teeth without a placed fixture keep the plan's own marking (the old m55 rule). Used by surgActual (surgery/surgery-day.js). */
function settingsBrandGroupPrice(g) { const P = ((SET && SET.prices) || {}).imp || {}; return num((P.bp || {})[g]) || (g === 'rt' ? 21000000 : 0) }
function surgeryToothImplantPrice(P, m, b, planTy) {
  const ip = P.ip || {}, nm = m ? String(m.b || '') + ' ' + String(m.sys || '') : '', ty = (m && String(nm).trim() ? m55Ty(nm) : '') || (m && m.b ? '' : planTy || ''); /* a fixture with no name keeps the plan's own special kind */
  if (ty === 'z' || ty === 'n' || ty === 't') { const v = num(ip['sp' + ty]) || num(typeof m55Def === 'function' ? m55Def(ty) : 0); if (v) return v }
  let g = (ty === 'rt' || ty === 'sw') ? ty : m && m.g ? m.g : b; if (!BRANDS.some(x => x.k === g)) g = b;
  return num((P.bp || {})[g]) || settingsBrandGroupPrice(g) || num((P.bp || {})[b]) }
/* the plan's own special marking of a tooth (imp.sp rows, m43 on): z / n / t / rt / sw or '' */
function planSpecialImplantType(P, k) { try { if (!P || !P.ip || !P.ip.m43) return ''; const r = (P.sp || []).find(x => x && x.k === k); return r ? m55Ty(r.b) : '' } catch (e) { return '' } }
