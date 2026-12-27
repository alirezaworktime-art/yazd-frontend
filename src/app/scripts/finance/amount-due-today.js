/* ---------- owner, 2026-12-17:
   option 3 «۷۰٪ نقد»: «تعیین تکلیف مالی» shows the rest of the surgery part (and the prosthesis part) as still owed, «مانده … تا روز قالب‌گیری»; the
      patient is never shown settled while it is owed (the 70% lets the patient go to surgery)
   the 5% cash discount on the automatic invoice: a negative «تخفیف نقدی» row (inside the clinic discount; doctor shares untouched)
   the patient file header shows «بدهکار» / «بستانکار» for the money roles (the server sends j.owe only to them) ---------- */
/* option 3 in «تعیین تکلیف مالی» */

function showSurgeryPartRemaining(k) { const q = paymentSheet && paymentSheet._o3; if (!q || paymentSheet.dep) return; const after = !!paymentSheet.after && partStillOwed('s') !== null, X = paymentSheet.reg || { s: {}, p: {} }, pS = (paymentSheet.paidS || 0) + (X.s.live || 0), pP = (paymentSheet.paidP || 0) + (X.p.live || 0);
  /* after the surgery: what the parts cost with the work done, and what of it is due today */
  const rS = after ? partStillOwed('s') : Math.max(0, q.S - pS), rP = after ? partStillOwed('p') : Math.max(0, q.P - pP), due = surgeryDueTodayCap(), mS = after ? Math.min(rS, due === null ? rS : due) : Math.min(rS, Math.max(0, q.C - pS));
  if (k === 's') { paymentSheet.cashS = rS; paymentSheet.cashP = 0; paymentSheet.cash = rS; paymentSheet.rcash = mS > 0 ? mS : rS }
  else if (k === 'p') { paymentSheet.cashS = 0; paymentSheet.cashP = rP; paymentSheet.cash = rP; paymentSheet.rcash = rP }
  else { paymentSheet.cashS = rS; paymentSheet.cashP = rP; paymentSheet.cash = rS + rP; paymentSheet.rcash = rS + rP }
  { const cap = surgeryDueTodayCap(); if (cap !== null && k !== 'p') paymentSheet.rcash = Math.min(k === 's' ? paymentSheet.rcash : Math.max(0, paymentSheet.rcash - rP), cap) + (k === 'b' ? rP : 0) } /* only what is due today */
  paymentSheet.m12 = null; const ci = $('pc_cash'); if (ci) ci.value = paymentSheet.rcash ? formatNumber(paymentSheet.rcash) : '۰'; try { renderPaymentSheet() } catch (e) { }
  /* every amount of the note has one date, and they add up to what is left of the part */
  const O3 = ((((paymentSheet._j || {}).owe || {}).later || []).find(x => x.k === 'o3') || {}).t || '', when = O3.includes(' — ') ? O3.split(' — ').pop() : 'تا روز آنکاوری/قالب‌گیری'; /* the day the server names (without an implant: after the surgery) */
  const lS = rS - mS, later = lS > 0 ? `${mS > 0 ? 'بقیه' : 'مانده‌ی پارت جراحی'} <b>${formatNumber(lS)}</b> تومان — ${when}؛ <b>تسویه نشده</b>` : '';
  const old = after ? paperRestNoteHtml(rS) : '', sP = rS <= 0 && old ? old : `پارت جراحی (${formatNumber(q.pct)}٪ نقد): ` + (rS > 0 ? [mS > 0 ? `${after ? 'امروز' : `تا ${formatNumber(q.pct)}٪، پیش از جراحی`} <b>${formatNumber(mS)}</b> تومان` : after ? '' : `${formatNumber(q.pct)}٪ پیش از جراحی پرداخت شده`, later, mS > 0 && lS > 0 ? `جمع مانده <b>${formatNumber(rS)}</b> تومان` : ''].filter(Boolean).join(' · ') : 'پارت جراحی تسویه است') + (old ? ' + ' + old : '');
  const pP2 = q.P ? (rP > 0 ? `پارت پروتز: مانده <b>${formatNumber(rP)}</b> تومان — ${isSheetProsthesisDue() ? 'امروز' : 'تا روز قالب‌گیری'}` : 'پارت پروتز تسویه است') : '';
  const n = $('pl11Note'); if (n) { n.innerHTML = (k === 'p' ? [pP2, rS > 0 || old ? sP : ''] : k === 's' ? [sP] : [sP, pP2]).filter(Boolean).join('<br>'); n.classList.toggle('td2o3', rS + rP > 0 || !!old) } }
/* while the surgery goes on (or option 3's remaining % waits), the surgery part's cash today is at most what is owed now (server j.owe) */
function surgeryDueTodayCap() { try { const j = paymentSheet && (paymentSheet._j || (typeof fetchedPlansById !== 'undefined' && fetchedPlansById[paymentSheet.id])), w = j && j.owe; if (!w || Number(w.c) > 0 || !(w.later || []).some(x => x.k === 'next' || x.k === 'o3')) return null;
  return (w.why || []).filter(x => x.k !== 'all' && x.k !== 'prosNow' && x.k !== 'paper') /* the surgery part of the plan only: neither the prosthesis nor the old paper course */.concat((w.later || []).filter(x => x.k === 'pre')) /* what is due before the surgery is proposed before that day too */.reduce((s, x) => s + (Number(x.a) || 0), 0) } catch (e) { return null } }
/* inside «تعیین تکلیف مالی»: what is owed today and for what, and what waits (not today's debt) */
function owedTodaySheetHtml(w, hide) { try { if (!w || Number(w.c) > 0) return ''; const N = (w.why || []).filter(x => Number(x.a) > 0), L = (w.later || []).filter(x => Number(x.a) >= 1000 && x.k !== hide); if (!L.concat(N).some(x => ['next', 'o3', 'pre', 'heal', 'paper'].includes(x.k))) return '';
  return `<div class="rcmowe" id="rcmOwe">${N.length ? `امروز: <b class="d">${formatNumber(N.reduce((s, x) => s + x.a, 0))} تومان</b> بابت ${N.map(x => esc(x.t) + (N.length > 1 ? ` (${formatNumber(x.a)})` : '')).join(' + ')}` : 'امروز بدهی ندارد.'}<span class="owel">${L.map(x => `<span class="owel1">${esc(x.t)}: <b class="td2n">${formatNumber(x.a)} تومان</b> <small>(بدهی امروز نیست)</small></span>`).join('')}</span></div>` } catch (e) { return '' } }
