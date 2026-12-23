/* ---------- healing amount of a plan: the pure helpers the price calculation, the cash discount and the healing form share ----------
   Loaded before prosthesis/plan-price-calculation.js, which calls planHealingInTotal while the page is still loading.
   The plan healing rules themselves are described in plan/implant-only-healing.js. */
const getHealingTariff = () => parseNumber(((settings && settings.prices) || {}).io_heal && settings.prices.io_heal.price);
function planImplantCount(S) { try { return ['imp', 'aox', 'ovd'].reduce((a, k) => a + (S && S[k] && PLAN_SECTION_BY_ID[k] ? getSectionQuantity(S[k], PLAN_SECTION_BY_ID[k]) : 0), 0) } catch (e) { return 0 } }
/* the healing line of a plan view {s} (only on «فقط پایه ایمپلنت» plans): { n, p, amt } or null */
/* td3 #5 (owner, 2026-12-20): overdenture healings are a deposit too — a plan with overdenture bases shows the estimate by the number of those bases */
function planOverdentureBases(S) { try { return S && S.ovd && PLAN_SECTION_BY_ID.ovd ? getSectionQuantity(S.ovd, PLAN_SECTION_BY_ID.ovd) : 0 } catch (e) { return 0 } }
/* td4 #4 (owner, 2026-12-21): a tick «هزینه هیلینگ» in the plan (doctor and consultant), kept as imp.ip.hlc: '1' = ticked — healing tariff × bases is in
   the plan's surgery part (totals, PDF, down payment) and the surgery day charges the healings actually closed (still a returnable deposit); '0' = not
   ticked — no healing is charged, in the plan or on the surgery day. A plan saved before td4 has no mark: it keeps td3 (estimate outside the plan, the
   surgery day charges the closed healings). */
const planHealingMark = S => { const v = S && S.imp && S.imp.ip && S.imp.ip.hlc; return v === '1' || v === '0' ? v : '' };
function calcPlanHealing(r) { const S = r && r.s; if (!S || !S.imp || !(S._io || planOverdentureBases(S))) return null; const ip = S.imp.ip || {};
  const n0 = S._io ? planImplantCount(S) : planOverdentureBases(S), n = String(ip.iohn == null ? '' : ip.iohn).trim() !== '' ? parseNumber(ip.iohn) : n0, p = String(ip.ioh == null ? '' : ip.ioh).trim() !== '' ? parseNumber(ip.ioh) : getHealingTariff();
  return n ? { n, n0, p, amt: n * p, on: planHealingMark(S) } : null }
function implantOnlyHealingAmount(r) { const h = calcPlanHealing(r); return h ? h.amt : 0 }
/* the healing amount inside the plan's surgery part (totals): only a ticked plan */
function planHealingInTotal(r) { const h = calcPlanHealing(r); return h && h.on === '1' ? h.amt : 0 }
