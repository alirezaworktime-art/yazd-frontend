/* re-implant (کاشت مجدد) after a failure: the fixture is free, the consumables of that tooth are half price (owner's rule)
   calcReimplantReduction: the typed re-implant tariff comes back; rounded before and after */
/* what comes off one unit of price p: the unit is charged at half of it to the toman, Math.round(p / 2), as its invoice line and a healing (healingCountAmount) are; a file on the
   earlier count (sessionsCountDiscountByPart) keeps the exact half, rounded once over all its units */
const reimplantHalfOff = sessions => sessionsCountDiscountByPart(sessions) ? p => p - Math.round(p / 2) : p => 0.5 * p;
function calcReimplantReduction(rec, sessions) { const b = getEffectiveBrand(rec), P = rec.s, off = reimplantHalfOff(sessions); let adj = 0;
  (sessions || []).forEach(ss => { const { S, im, redo, all } = reimplantSessionTeeth(ss);
    redo.forEach(k => { adj += typeof surgeryToothImplantPrice === 'function' ? surgeryToothImplantPrice(P.imp, im[k], b, planSpecialImplantType(P.imp, k)) : parseNumber(P.imp.bp[im[k].g || b] || P.imp.bp[b]); /* the same price the tooth was charged */ adj += reimplantCrownPrice(rec, ss) });
    all.forEach(k => { if (S.gbr && S.gbr.sel[k]) adj += off(parseNumber(P.gbr.price)) * Math.max(1, parseNumber((S.gbr.icnt || {})['gn:' + k])); });
    if (all.length && S.vip && P.vip) { const qs = new Set(all.map(k => k.slice(0, 2))); (PLAN_SECTION_BY_ID.vip.items || []).forEach(it => { qs.forEach(q => { const key = it.k + ':' + q; if (S.vip.isel && S.vip.isel[key]) adj += off(parseNumber(P.vip.ip[it.k])) * (parseNumber((S.vip.icnt || {})[key]) || 1) }) }) }
    if (all.length && Number(ss.rh)) adj += reimplantHalfAdj(rec, ss, S, redo, off, all) });
  adj = Math.round(adj);
  try{(sessions||[]).forEach(ss=>{const {im,all}=reimplantSessionTeeth(ss);all.forEach(k=>{adj-=parsePositiveTariff(im[k].rp)})})}catch(e){}return Math.round(adj) }
/* re-implant (owner, 2026-12-20), sessions saved with rh — the rest of the surgery of that tooth at half tariff too, as the invoice books it: its extraction / EXT IMPLANT, the alveoloplasty of its quadrant, the sinus of its side, and in the GBR
   totals shape the units typed as re-implant (gt.r of the GBR, gt.rs of the GBR*), its uncovery unit (free from rh 3 on: freeReimplantUncoveries) and its ticked healing */
const JAW_QUADRANT_KEYS = { UR: 'q1', UL: 'q2', LR: 'q4', LL: 'q3' }, SINUS_SIDE_LABELS = { UR: 'راست', UL: 'چپ' };
/* all: every re-implanted tooth; redo: those of the implant section, the only ones whose uncovery is at half (rh 2) */
function reimplantHalfAdj(rec, ss, S, redo, off, all) { const P = rec.s; let a = 0; const half = (id, n) => { if (n > 0 && P[id]) a += off(parseNumber(P[id].price)) * n }, Q = [...new Set(all.map(k => k.slice(0, 2)))];
  ['ext', 'exi'].forEach(id => { const x = S[id]; if (x && x.sel) half(id, all.filter(k => x.sel[k]).length) });
  if (S.alv && S.alv.sel) half('alv', Q.filter(q => S.alv.sel[JAW_QUADRANT_KEYS[q]]).length);
  if (S.sin && S.sin.isel && P.sin) Q.filter(q => SINUS_SIDE_LABELS[q]).forEach(q => ['o', 'c'].forEach(t => { if (S.sin.isel[t + ':' + SINUS_SIDE_LABELS[q]]) a += off(parseNumber((P.sin.ip || {})[t])) }));
  const g = S.gbr && S.gbr.gt; if (g) half('gbr', Math.min(parseNumber(g.r), parseNumber(g.n)) + Math.min(parseNumber(g.rs), parseNumber(g.s)));
  /* its uncovery unit (plan pay.unc) and its healing when ticked (ses.hlk; the healing tariff as surgeryHealingDepositAmount) */
  /* a session saved with ucv: 1 has uncovery only on its cover bases (uncoveryFreeBases) */
  const ui = parseNumber(((rec.pay || {}).unc)), rn = Number(ss.ucv) ? redo.filter(k => { const m = (ss.imp || {})[k]; return !(m && m.ht && m.ht !== 'cover') }).length : redo.length, ru = ss.ucn == null || ss.ucn === '' ? rn : Math.min(rn, parseNumber(ss.ucn)) /* not more than the uncovery charged */; if (ui && Number(ss.rh) < 3) a += off(ui) * ru;
  return a + reimplantHealingHalf(rec, ss, redo) }
/* rh 3 (owner, 2026-12-26): the uncovery units charged nothing — those of the re-implanted bases (implant, All on X, overdenture; «only»: of one section). A number typed for the uncovery
   counts the other cover bases first, then the re-implanted cover bases, the other bases without a cover, the re-implanted ones without a cover; what is typed above all the bases is charged
   only when the session has a base that is not re-implanted. surgActual, reception's «بابت» breakdown and the server (freeReimplantUncoveries there) count them the same way.
   An All on X or overdenture jaw with a re-implanted base has as many bases as its teeth placed in the session: the rest of its jaw count («0:4» and one tooth) was not placed, so it takes no uncovery either (countJawBasesNotPlaced) */
function countJawBasesNotPlaced(ss, S, only) { const im = ss.imp || {}; return ['aox', 'ovd'].filter(id => !only || id === only).reduce((a, id) => { const x = (S[id] || {}).sel || {}, K = Object.keys(x).filter(k => x[k]);
  return a + ['U', 'L'].reduce((b, j) => { const T = K.filter(k => isTooth(k) && k[0] === j), n = K.filter(k => !isTooth(k) && k.split(':')[0] === (j === 'U' ? '0' : '1')).reduce((c, k) => c + parseNumber(k.split(':')[1]), 0); return b + (T.some(k => im[k] && im[k].rs === 'redo') ? Math.max(0, n - T.length) : 0) }, 0) }, 0) }
function freeReimplantUncoveries(ss, S, only) { if (!ss || !(Number(ss.rh) > 2)) return 0; const im = ss.imp || {}, I = ['imp', 'aox', 'ovd'], isCover = k => !Number(ss.ucv) || !im[k].ht || im[k].ht === 'cover';
  const of = (id, c) => { const x = (S[id] || {}).sel || {}; return Object.keys(x).filter(k => x[k] && isTooth(k) && im[k] && im[k].rs === 'redo' && isCover(k) === c).length }, sum = c => I.reduce((a, id) => a + of(id, c), 0);
  const extra = countJawBasesNotPlaced(ss, S), off = ss.ucn == null || ss.ucn === '' ? 1 : 0 /* a typed number is of the bases placed */, n = sum(true), bare = sum(false), all = planImplantCount(S) - extra, units = all + extra - uncoveryFreeBases(ss, S) - off * extra, covers = all - coverFreeBases(ss, S), left = Math.max(0, units - Math.max(0, covers - n)); let free = Math.min(n, left);
  const more = all <= n + bare ? units - free : Math.min(bare, Math.max(0, left - n - Math.max(0, all - covers - bare))); if (!only) return off * extra + free + more;
  /* the units without a cover are in the first section with bases, as in uncoveryFreeBases */
  const first = I.find(id => planImplantCount({ [id]: S[id] })) || 'imp'; for (const id of I) { const t = Math.min(free, of(id, true)); if (id === only) return t + (id === first ? more : 0) + off * countJawBasesNotPlaced(ss, S, only); free -= t } return 0 }
/* the mark (ses.rh) of a session with a re-implant: 3 = this rule; 2 = recorded before its uncovery became free, 1 = before the rule of 2: its amount stays by the formula of that day, also when it is corrected
   (a crown came off a plan of implants only too; a ticked healing's half was taken off the surgery, for a tooth of the implant section only) */
const hasReimplantedBase = im => Object.values(im || {}).some(m => m && m.rs === 'redo');
function getReimplantRule() { const e = getCorrectedSession(); return !hasReimplantedBase(surgeryDay.imp) ? 0 : e && hasReimplantedBase(e.old.imp) ? Number(e.old.rh) || 1 : 3 }
/* the crown of a re-implanted tooth, not charged again (calcReimplantReduction); a plan of implants only charges none */
const reimplantCrownPrice = (rec, ss) => rec.s.crw && !(rec.s._io && Number(ss.rh) > 1) ? parseNumber(rec.s.crw.price) : 0;
/* the prosthesis part calcReimplantReduction takes off the sessions (the re-implanted teeth's crowns), so the cash discount base keeps the surgery part */
function reimplantCrownsOff(rec, sessions) { let a = 0; (sessions || []).forEach(ss => { if (ss) a += reimplantSessionTeeth(ss).redo.length * reimplantCrownPrice(rec, ss) }); return a }
/* the session's re-implanted teeth (as calcReimplantReduction counts them): redo = of the implant section, all = with the All on X and overdenture bases of a session with their rule (ses.rhb) */
function reimplantSessionTeeth(ss) { const S = restorePlanSections(ss.s || {}), im = ss.imp || {}, redo = Object.keys(im).filter(k => im[k] && im[k].rs === 'redo' && isTooth(k) && S.imp && S.imp.sel[k]); return { S, im, redo, all: redo.concat(reimplantedJawBases(ss, S).map(b => b.k)) } }
/* a re-implanted base inside All on X (also «لانگ») or an overdenture: ses.rhb = 1, the mark of a session counted so. Its fixture and prosthesis are free and the surgery of its tooth is at
   half tariff, as for a re-implanted implant; and in a jaw that has one the bases of the session are the teeth recorded on that jaw, whatever number is ticked for it (the jaw's other bases
   are of an earlier session). A session with such a base recorded before the mark keeps its amount, also when it is corrected. The server: normalizeReimplantedJaws, withoutReimplantedBases */
const listReimplantedJawBases = (im, S) => ['aox', 'ovd'].flatMap(id => { const sel = ((S || {})[id] || {}).sel || {}; return Object.keys(sel).filter(k => sel[k] && isTooth(k) && (im || {})[k] && im[k].rs === 'redo').map(k => ({ id, k, jaw: k[0] === 'U' ? '0' : '1' })) });
const reimplantedJawBases = (ss, S) => ss && Number(ss.rhb) ? listReimplantedJawBases(ss.imp, S) : [];
function reimplantedBaseMark() { const e = getCorrectedSession(), has = (im, S) => listReimplantedJawBases(im, S).length > 0; return has(surgeryDay.imp, surgeryDay.s) && !(e && !Number(e.old.rhb) && has(e.old.imp, restorePlanSections(e.old.s || {}))) ? { rhb: 1 } : {} }
/* the sections S of the session ss with the number of such a jaw = its teeth */
function countReimplantedJaws(ss, S) { const L = reimplantedJawBases(ss, S); if (!L.length) return S; const R = Object.assign({}, S);
  L.forEach(({ id, jaw }) => { const sel = {}; Object.keys(R[id].sel).filter(k => R[id].sel[k] && (isTooth(k) || k.split(':')[0] !== jaw)).forEach(k => { sel[k] = true }); sel[jaw + ':' + teethSel({ sel }, jaw === '0' ? 'U' : 'L')] = true; R[id] = Object.assign({}, R[id], { sel }) }); return R }
/* the other bases of such a jaw: one that an earlier session (prev: those before ss) placed, on any day, and ss has again as a new one stands there already — the sheet asks for all the bases of the
   jaw — so it is not charged again: no fixture, prosthesis, uncovery or healing (listRepeatedWorks). A base no earlier session placed is a new one. The server: the same name */
function listBasesPlacedBefore(prev, ss) { if (!ss || ss.arc || !Number(ss.rhb)) return []; const im = ss.imp || {}, bases = (x, id) => toSelectionKeys((((x || {}).s || {})[id] || {}).sel).filter(isTooth), J = new Set(listReimplantedJawBases(im, restorePlanSections(ss.s || {})).map(b => b.id + b.k[0]));
  return !J.size ? [] : ['aox', 'ovd'].flatMap(id => bases(ss, id).filter(k => J.has(id + k[0]) && im[k] && !['redo', 'fail'].includes(im[k].rs) && (prev || []).some(x => x && (x.imp || {})[k] && !isFailedBase(x.imp[k]) && bases(x, id).includes(k)))) }
/* and without those bases: one off the number of the jaw, a zygoma / nasal / pterygoid one off its kind too (icnt mx:U:). What is left is what the session charges for its fixtures and prosthesis */
function withoutReimplantedBases(ss, S) { const L = reimplantedJawBases(ss, S); if (!L.length) return S; const R = Object.assign({}, S); ['imp', 'crw', 'aox', 'ovd'].forEach(id => { R[id] = Object.assign({}, S[id], { sel: Object.assign({}, S[id].sel), icnt: Object.assign({}, S[id].icnt) }) });
  return takeBasesOff(R, L.map(b => b.k), ss.imp) }
/* rh 1: the half of a ticked healing on a re-implanted tooth (charged by count, ses.hlr, or saved with rh 2: in healingCountAmount; the healing tariff as surgeryHealingDepositAmount) */
function reimplantHealingHalf(rec, ss, redo) { if (Number(ss.rh) > 1 || !(Array.isArray(ss.hlk) && ss.hl != null && ss.hl !== '')) return 0; return 0.5 * planHealingPrice(rec.s) * redo.filter(k => ss.hlk.includes(k)).length }
/* the healing deposit of the sessions as charged (surgeryHealingDepositAmount less the half calcReimplantReduction takes off a re-implanted tooth's healing) */
function surgeryHealingCharged(rec, sessions) { let a = surgeryHealingDepositAmount(rec, sessions); (sessions || []).forEach(ss => { if (ss && Number(ss.rh)) { const { redo } = reimplantSessionTeeth(ss); if (redo.length) a -= reimplantHealingHalf(rec, ss, redo) } }); return Math.max(0, Math.round(a)) }
