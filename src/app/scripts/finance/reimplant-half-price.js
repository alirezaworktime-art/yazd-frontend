/* re-implant (کاشت مجدد) after a failure: the fixture is free, the consumables of that tooth are half price (owner's rule)
   calcReimplantReduction: ex1 base + pk2 (the typed re-implant tariff comes back; rounded before and after, as the two layers did) */
function calcReimplantReduction(rec, sessions) { const b = getEffectiveBrand(rec), P = rec.s; let adj = 0;
  (sessions || []).forEach(ss => { const { S, im, redo } = reimplantSessionTeeth(ss);
    redo.forEach(k => { adj += typeof surgeryToothImplantPrice === 'function' ? surgeryToothImplantPrice(P.imp, im[k], b, planSpecialImplantType(P.imp, k)) : parseNumber(P.imp.bp[im[k].g || b] || P.imp.bp[b]); /* cl15 #12: the same price the tooth was charged */ adj += reimplantCrownPrice(rec);
      if (S.gbr && S.gbr.sel[k]) adj += 0.5 * parseNumber(P.gbr.price) * Math.max(1, parseNumber((S.gbr.icnt || {})['gn:' + k])); });
    if (redo.length && S.vip && P.vip) { const qs = new Set(redo.map(k => k.slice(0, 2))); (PLAN_SECTION_BY_ID.vip.items || []).forEach(it => { qs.forEach(q => { const key = it.k + ':' + q; if (S.vip.isel && S.vip.isel[key]) adj += 0.5 * parseNumber(P.vip.ip[it.k]) * (parseNumber((S.vip.icnt || {})[key]) || 1) }) }) }
    if (redo.length && Number(ss.rh)) adj += reimplantHalfAdj(rec, ss, S, redo) });
  adj = Math.round(adj);
  /* pk2 */
  try{(sessions||[]).forEach(ss=>{const S=restorePlanSections(ss.s||{}),im=ss.imp||{};Object.keys(im).forEach(k=>{const m=im[k];if(m&&m.rs==='redo'&&isTooth(k)&&S.imp&&S.imp.sel[k])adj-=parsePositiveTariff(m.rp)})})}catch(e){}return Math.round(adj) }
/* re-implant (owner, 2026-12-20), sessions saved with rh: 1 — the rest of the surgery of that tooth at half tariff too, as the invoice books it
   (server finance/reimplant-half-tariff.js): its extraction / EXT IMPLANT, the alveoloplasty of its quadrant, the sinus of its side, and in the GBR
   totals shape the units typed as re-implant (gt.r of the GBR, gt.rs of the GBR*), its uncovery unit and its ticked healing */
const JAW_QUADRANT_KEYS = { UR: 'q1', UL: 'q2', LR: 'q4', LL: 'q3' }, SINUS_SIDE_LABELS = { UR: 'راست', UL: 'چپ' };
function reimplantHalfAdj(rec, ss, S, redo) { const P = rec.s; let a = 0; const half = (id, n) => { if (n > 0 && P[id]) a += 0.5 * parseNumber(P[id].price) * n }, Q = [...new Set(redo.map(k => k.slice(0, 2)))];
  ['ext', 'exi'].forEach(id => { const x = S[id]; if (x && x.sel) half(id, redo.filter(k => x.sel[k]).length) });
  if (S.alv && S.alv.sel) half('alv', Q.filter(q => S.alv.sel[JAW_QUADRANT_KEYS[q]]).length);
  if (S.sin && S.sin.isel && P.sin) Q.filter(q => SINUS_SIDE_LABELS[q]).forEach(q => ['o', 'c'].forEach(t => { if (S.sin.isel[t + ':' + SINUS_SIDE_LABELS[q]]) a += 0.5 * parseNumber((P.sin.ip || {})[t]) }));
  const g = S.gbr && S.gbr.gt; if (g) half('gbr', Math.min(parseNumber(g.r), parseNumber(g.n)) + Math.min(parseNumber(g.rs), parseNumber(g.s)));
  /* its uncovery unit (plan pay.unc) and its healing when ticked (ses.hlk; the healing tariff as surgeryHealingDepositAmount) */
  /* td4: a session saved with ucv: 1 has uncovery only on its cover bases (surgery/surgery-day.js uncoveryFreeBases) */
  const ui = parseNumber(((rec.pay || {}).unc)), ru = Number(ss.ucv) ? redo.filter(k => { const m = (ss.imp || {})[k]; return !(m && m.ht && m.ht !== 'cover') }).length : redo.length; if (ui) a += 0.5 * ui * ru;
  return a + reimplantHealingHalf(rec, ss, redo) }
/* the crown of a re-implanted tooth, not charged again (calcReimplantReduction) */
const reimplantCrownPrice = rec => rec.s.crw ? parseNumber(rec.s.crw.price) : 0;
/* td4: the prosthesis part calcReimplantReduction takes off the sessions (the re-implanted teeth's crowns), so the cash discount base keeps the surgery part */
function reimplantCrownsOff(rec, sessions) { let a = 0; (sessions || []).forEach(ss => { if (ss) a += reimplantSessionTeeth(ss).redo.length * reimplantCrownPrice(rec) }); return a }
/* the session's re-implanted teeth (as calcReimplantReduction counts them) */
function reimplantSessionTeeth(ss) { const S = restorePlanSections(ss.s || {}), im = ss.imp || {}; return { S, im, redo: Object.keys(im).filter(k => im[k] && im[k].rs === 'redo' && isTooth(k) && S.imp && S.imp.sel[k]) } }
/* the half of a ticked healing on a re-implanted tooth (the healing tariff as surgeryHealingDepositAmount) */
function reimplantHealingHalf(rec, ss, redo) { if (!(Array.isArray(ss.hlk) && ss.hl != null && ss.hl !== '')) return 0; const P = rec.s, ip = (P.imp && P.imp.ip) || {}, hp = String(ip.ioh == null ? '' : ip.ioh).trim() !== '' ? parseNumber(ip.ioh) : getHealingTariff(); return 0.5 * hp * redo.filter(k => ss.hlk.includes(k)).length }
/* td4: the healing deposit of the sessions as charged (surgeryHealingDepositAmount less the half calcReimplantReduction takes off a re-implanted tooth's healing) */
function surgeryHealingCharged(rec, sessions) { let a = surgeryHealingDepositAmount(rec, sessions); (sessions || []).forEach(ss => { if (ss && Number(ss.rh)) { const { redo } = reimplantSessionTeeth(ss); if (redo.length) a -= reimplantHealingHalf(rec, ss, redo) } }); return Math.max(0, Math.round(a)) }
