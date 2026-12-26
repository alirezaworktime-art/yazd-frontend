/* re-implant (کاشت مجدد) after a failure: the fixture is free, the consumables of that tooth are half price (owner's rule)
   calcReimplantReduction: the typed re-implant tariff comes back; rounded before and after */
/* what comes off one unit of price p: the unit is charged at half of it to the toman, Math.round(p / 2), as its invoice line and a healing (healingCountAmount) are; a file on the
   earlier count (sessionsCountDiscountByPart) keeps the exact half, rounded once over all its units */
const reimplantHalfOff = sessions => sessionsCountDiscountByPart(sessions) ? p => p - Math.round(p / 2) : p => 0.5 * p;
function calcReimplantReduction(rec, sessions) { const b = getEffectiveBrand(rec), P = rec.s, off = reimplantHalfOff(sessions); let adj = 0;
  (sessions || []).forEach(ss => { const { S, im, redo } = reimplantSessionTeeth(ss);
    redo.forEach(k => { adj += typeof surgeryToothImplantPrice === 'function' ? surgeryToothImplantPrice(P.imp, im[k], b, planSpecialImplantType(P.imp, k)) : parseNumber(P.imp.bp[im[k].g || b] || P.imp.bp[b]); /* the same price the tooth was charged */ adj += reimplantCrownPrice(rec, ss);
      if (S.gbr && S.gbr.sel[k]) adj += off(parseNumber(P.gbr.price)) * Math.max(1, parseNumber((S.gbr.icnt || {})['gn:' + k])); });
    if (redo.length && S.vip && P.vip) { const qs = new Set(redo.map(k => k.slice(0, 2))); (PLAN_SECTION_BY_ID.vip.items || []).forEach(it => { qs.forEach(q => { const key = it.k + ':' + q; if (S.vip.isel && S.vip.isel[key]) adj += off(parseNumber(P.vip.ip[it.k])) * (parseNumber((S.vip.icnt || {})[key]) || 1) }) }) }
    if (redo.length && Number(ss.rh)) adj += reimplantHalfAdj(rec, ss, S, redo, off) });
  adj = Math.round(adj);
  try{(sessions||[]).forEach(ss=>{const S=restorePlanSections(ss.s||{}),im=ss.imp||{};Object.keys(im).forEach(k=>{const m=im[k];if(m&&m.rs==='redo'&&isTooth(k)&&S.imp&&S.imp.sel[k])adj-=parsePositiveTariff(m.rp)})})}catch(e){}return Math.round(adj) }
/* re-implant (owner, 2026-12-20), sessions saved with rh — the rest of the surgery of that tooth at half tariff too, as the invoice books it: its extraction / EXT IMPLANT, the alveoloplasty of its quadrant, the sinus of its side, and in the GBR
   totals shape the units typed as re-implant (gt.r of the GBR, gt.rs of the GBR*), its uncovery unit and its ticked healing */
const JAW_QUADRANT_KEYS = { UR: 'q1', UL: 'q2', LR: 'q4', LL: 'q3' }, SINUS_SIDE_LABELS = { UR: 'راست', UL: 'چپ' };
function reimplantHalfAdj(rec, ss, S, redo, off) { const P = rec.s; let a = 0; const half = (id, n) => { if (n > 0 && P[id]) a += off(parseNumber(P[id].price)) * n }, Q = [...new Set(redo.map(k => k.slice(0, 2)))];
  ['ext', 'exi'].forEach(id => { const x = S[id]; if (x && x.sel) half(id, redo.filter(k => x.sel[k]).length) });
  if (S.alv && S.alv.sel) half('alv', Q.filter(q => S.alv.sel[JAW_QUADRANT_KEYS[q]]).length);
  if (S.sin && S.sin.isel && P.sin) Q.filter(q => SINUS_SIDE_LABELS[q]).forEach(q => ['o', 'c'].forEach(t => { if (S.sin.isel[t + ':' + SINUS_SIDE_LABELS[q]]) a += off(parseNumber((P.sin.ip || {})[t])) }));
  const g = S.gbr && S.gbr.gt; if (g) half('gbr', Math.min(parseNumber(g.r), parseNumber(g.n)) + Math.min(parseNumber(g.rs), parseNumber(g.s)));
  /* its uncovery unit (plan pay.unc) and its healing when ticked (ses.hlk; the healing tariff as surgeryHealingDepositAmount) */
  /* a session saved with ucv: 1 has uncovery only on its cover bases (uncoveryFreeBases) */
  const ui = parseNumber(((rec.pay || {}).unc)), rn = Number(ss.ucv) ? redo.filter(k => { const m = (ss.imp || {})[k]; return !(m && m.ht && m.ht !== 'cover') }).length : redo.length, ru = ss.ucn == null || ss.ucn === '' ? rn : Math.min(rn, parseNumber(ss.ucn)) /* not more than the uncovery charged */; if (ui) a += off(ui) * ru;
  return a + reimplantHealingHalf(rec, ss, redo) }
/* the mark (ses.rh) of a session with a re-implant: 2 = this rule; 1 = recorded before it, its amount stays by the formula of that day, also when it is corrected
   (a crown came off a plan of implants only too; a ticked healing's half was taken off the surgery, for a tooth of the implant section only) */
function getReimplantRule() { const e = getCorrectedSession(), redo = im => Object.values(im || {}).some(m => m && m.rs === 'redo'); return !redo(surgeryDay.imp) ? 0 : e && redo(e.old.imp) ? Number(e.old.rh) || 1 : 2 }
/* the crown of a re-implanted tooth, not charged again (calcReimplantReduction); a plan of implants only charges none */
const reimplantCrownPrice = (rec, ss) => rec.s.crw && !(rec.s._io && Number(ss.rh) > 1) ? parseNumber(rec.s.crw.price) : 0;
/* the prosthesis part calcReimplantReduction takes off the sessions (the re-implanted teeth's crowns), so the cash discount base keeps the surgery part */
function reimplantCrownsOff(rec, sessions) { let a = 0; (sessions || []).forEach(ss => { if (ss) a += reimplantSessionTeeth(ss).redo.length * reimplantCrownPrice(rec, ss) }); return a }
/* the session's re-implanted teeth (as calcReimplantReduction counts them) */
function reimplantSessionTeeth(ss) { const S = restorePlanSections(ss.s || {}), im = ss.imp || {}; return { S, im, redo: Object.keys(im).filter(k => im[k] && im[k].rs === 'redo' && isTooth(k) && S.imp && S.imp.sel[k]) } }
/* rh 1: the half of a ticked healing on a re-implanted tooth (charged by count, ses.hlr, or saved with rh 2: in healingCountAmount; the healing tariff as surgeryHealingDepositAmount) */
function reimplantHealingHalf(rec, ss, redo) { if (Number(ss.rh) > 1 || !(Array.isArray(ss.hlk) && ss.hl != null && ss.hl !== '')) return 0; return 0.5 * planHealingPrice(rec.s) * redo.filter(k => ss.hlk.includes(k)).length }
/* the healing deposit of the sessions as charged (surgeryHealingDepositAmount less the half calcReimplantReduction takes off a re-implanted tooth's healing) */
function surgeryHealingCharged(rec, sessions) { let a = surgeryHealingDepositAmount(rec, sessions); (sessions || []).forEach(ss => { if (ss && Number(ss.rh)) { const { redo } = reimplantSessionTeeth(ss); if (redo.length) a -= reimplantHealingHalf(rec, ss, redo) } }); return Math.max(0, Math.round(a)) }
