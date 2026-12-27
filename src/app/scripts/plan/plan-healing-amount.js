/* ---------- healing amount of a plan: the pure helpers the price calculation, the cash discount and the healing form share ----------
   Loaded before plan/plan-price-calculation.js, which calls planHealingInTotal while the page is still loading.
   The plan healing rules themselves are described in plan/implant-only-healing.js. */
const getHealingTariff = () => parseNumber(((settings && settings.prices) || {}).io_heal && settings.prices.io_heal.price);
function planImplantCount(S) { try { return ['imp', 'aox', 'ovd'].reduce((a, k) => a + (S && S[k] && PLAN_SECTION_BY_ID[k] ? getSectionQuantity(S[k], PLAN_SECTION_BY_ID[k]) : 0), 0) } catch (e) { return 0 } }
/* the healing line of a plan view {s} (only on «فقط پایه ایمپلنت» plans): { n, p, amt } or null */
/* owner, 2026-12-20: overdenture healings are a deposit too — a plan with overdenture bases shows the estimate by the number of those bases */
function planOverdentureBases(S) { try { return S && S.ovd && PLAN_SECTION_BY_ID.ovd ? getSectionQuantity(S.ovd, PLAN_SECTION_BY_ID.ovd) : 0 } catch (e) { return 0 } }
/* the marks of a plan agreed before 2026-12-26 (since then healing is charged on the surgery day only, a new plan has none).
   owner, 2026-12-21: a tick «هزینه هیلینگ» in the plan (doctor and consultant), kept as imp.ip.hlc: '1' = ticked — healing tariff × bases is in
   the plan's surgery part (totals, PDF, down payment) and the surgery day charges the healings actually closed (still a returnable deposit); '0' = not
   ticked — no healing is charged, in the plan or on the surgery day. An older plan has no mark: the estimate stays outside the plan and the surgery day charges the closed healings. */
const planHealingMark = S => { const v = S && S.imp && S.imp.ip && S.imp.ip.hlc; return v === '1' || v === '0' ? v : '' };
/* owner, 2026-12-23: healing for every implant patient, by the number of implant units (cover or healing alike). imp.ip.hlm says how it is charged:
   'c' = a cost, not refundable (the default), 'd' = a deposit given back when the healings come back (the default of «فقط پایه ایمپلنت» plans and of plans
   with overdenture bases). A plan without hlm keeps the rules above, amount for amount. */
const planHealingMode = S => { const v = S && S.imp && S.imp.ip && S.imp.ip.hlm; return v === 'c' || v === 'd' ? v : '' };
/* sent with every plan total this page works out: the healing by units is in it (healUnits), a plan with the mark pay.exact is counted to the toman
   (exact; 2 = this page also knows the exact cash discount of an earlier plan, pay.discExact), and a tooth with two «موارد خاص» rows has one special price
   where the plan has the mark imp.ip.spone (spone); the server refuses such plans from an older page */
const PLAN_TOTAL_MARK = { healUnits: 1, exact: 2, spone: 1 };
/* sent with an amount worked out from the plan r this page holds: 2 = its cash discount is to the toman, 1 = it was rounded, as the file still said when it was read.
   A file that became exact meanwhile is refused, or counted again (surgery/surgery-offline-session-queue.js) */
const countedExact = r => Number(((r && r.pay) || {}).exact) === 1 || Number(((r && r.pay) || {}).discExact) === 1 ? 2 : 1;
const planHealingByCount = S => !!planHealingMode(S) && planHealingMark(S) === '1';
function calcPlanHealing(r) { const S = r && r.s, mode = planHealingMode(S); if (!S || !S.imp || !(mode ? planImplantCount(S) : S._io || planOverdentureBases(S))) return null; const ip = S.imp.ip || {};
  const n0 = mode || S._io ? planImplantCount(S) : planOverdentureBases(S), n = String(ip.iohn == null ? '' : ip.iohn).trim() !== '' ? parseNumber(ip.iohn) : n0, p = String(ip.ioh == null ? '' : ip.ioh).trim() !== '' ? parseNumber(ip.ioh) : getHealingTariff();
  return n ? { n, n0, p, amt: n * p, on: planHealingMark(S), mode } : null }
/* the healing amount inside the plan's surgery part (totals): only a ticked plan */
function planHealingInTotal(r) { const h = calcPlanHealing(r); return h && h.on === '1' ? h.amt : 0 }
