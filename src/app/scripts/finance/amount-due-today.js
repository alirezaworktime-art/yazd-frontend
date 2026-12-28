/* ---------- owner, 2026-12-17:
   option 3 «۷۰٪ نقد»: «تعیین تکلیف مالی» shows the rest of the surgery part (and the prosthesis part) as still owed, «مانده … تا روز قالب‌گیری»; the
      patient is never shown settled while it is owed (the 70% lets the patient go to surgery)
   the 5% cash discount on the automatic invoice: a negative «تخفیف نقدی» row (inside the clinic discount; doctor shares untouched)
   the patient file header shows «بدهکار» / «بستانکار» for the money roles (the server sends j.owe only to them) ---------- */
/* option 3 in «تعیین تکلیف مالی» */

function showSurgeryPartRemaining(k) { const q = paymentSheet && paymentSheet._o3; if (!q || paymentSheet.dep) return; const after = !!paymentSheet.after && partStillOwed('s') !== null, X = paymentSheet.reg || { s: {}, p: {} }, pS = (paymentSheet.paidS || 0) + (X.s.live || 0), pP = (paymentSheet.paidP || 0) + (X.p.live || 0);
  /* after the surgery: what the parts cost with the work done, and what of it is due today */
  const rS = after ? partStillOwed('s') : Math.max(0, q.S - pS), rP = after ? partStillOwed('p') : Math.max(0, q.P - pP), due = surgeryDueTodayCap(), mS = after ? Math.min(rS, due === null ? rS : due) : Math.min(rS, Math.max(0, q.C - pS));
  const cP = q.ownP ? partCashLeft('p') : rP;
  if (k === 's') { paymentSheet.cashS = rS; paymentSheet.cashP = 0; paymentSheet.cash = rS; paymentSheet.rcash = mS > 0 ? mS : rS }
  else if (k === 'p' && q.ownP) { /* its cash and cheques stay as the part was chosen (selectPaymentPartBase) */ }
  else if (k === 'p') { paymentSheet.cashS = 0; paymentSheet.cashP = rP; paymentSheet.cash = rP; paymentSheet.rcash = rP }
  else { paymentSheet.cashS = rS; paymentSheet.cashP = cP; paymentSheet.cash = rS + cP; paymentSheet.rcash = rS + cP }
  { const cap = surgeryDueTodayCap(); if (cap !== null && k !== 'p') paymentSheet.rcash = Math.min(k === 's' ? paymentSheet.rcash : Math.max(0, paymentSheet.rcash - cP), cap) + (k === 'b' ? cP : 0) } /* only what is due today */
  paymentSheet.m12 = null; const ci = $('pc_cash'); if (ci) ci.value = paymentSheet.rcash ? formatNumber(paymentSheet.rcash) : '۰'; try { renderPaymentSheet() } catch (e) { }
  const O3 = ((((paymentSheet._j || {}).owe || {}).later || []).find(x => x.k === 'o3') || {}).t || '', when = O3.includes(' — ') ? O3.split(' — ').pop() : 'تا روز آنکاوری/قالب‌گیری'; /* the day the server names (without an implant: after the surgery) */
  const next = (((paymentSheet._j || {}).owe || {}).later || []).filter(x => x.k === 'next').reduce((s, x) => s + (Number(x.a) || 0), 0); /* the work of the next surgery session has its own day */
  paymentSheet._rest = { k, after, rS, rP, mS, next: Math.min(next, rS - mS), P: q.P, when, old: after ? paperRestNoteHtml(rS) : '' }; showAgreedRestNote() }
/* owner, 2026-12-28: the note of a plan with the agreed percent follows what is really typed in the sheet (cash of every card reader, cheques), never the percent of the plan: what is left = today + what is still needed + the rest with its day */
function showAgreedRestNote() { const R = paymentSheet && paymentSheet._rest, n = $('pl11Note'); if (!R || !n || paymentSheet.dep) return; const { k, after, rS, rP, mS, next, when, old } = R;
  const cash = splitSheetCash().s, st = getChequeEditorState(), Q = ((st && st.L) || paymentSheet.chq || []).filter(x => x.part !== 'p' && Number(x.amount) > 0), chq = Q.reduce((s, x) => s + Number(x.amount), 0), left = rS - cash - chq, need = Math.max(0, Math.min(left, mS - cash - chq)), later = left - need,
    rest = Math.min(later, rS - mS - next), nx = later - rest, waits = [nx > 0 ? `<b>${formatNumber(nx)}</b> تومان برای جلسه‌ی بعد جراحی` : '', rest > 0 ? `<b>${formatNumber(rest)}</b> تومان — ${when}` : ''].filter(Boolean).join(' و ') + (when.includes('پرداخت می‌شود') && !(nx > 0) ? '؛' : ' (امروز گرفته نمی‌شود)؛') + ' <b>تسویه نشده</b>';
  const today = [cash > 0 ? `نقد <b>${formatNumber(cash)}</b>` : '', Q.length ? `${formatNumber(Q.length)} چک <b>${formatNumber(chq)}</b>` : ''].filter(Boolean).join(' و ');
  const sP = rS <= 0 && old ? old : rS > 0 && later === rS ? `مانده‌ی پارت جراحی ${waits}` + (old ? ' + ' + old : '') : rS > 0 ? [`مانده‌ی پارت جراحی: <b>${formatNumber(rS)}</b> تومان`, today ? `ثبت امروز: ${today} تومان` : '', need > 0 ? `${after ? 'امروز' : 'پیش از جراحی'} ${today ? 'هنوز ' : ''}<b>${formatNumber(need)}</b> تومان لازم است` : '',
    later > 0 ? `بقیه ${waits}` : left <= 0 ? 'با ثبت این برگه تسویه می‌شود' : ''].filter(Boolean).join(' · ') + (old ? ' + ' + old : '') : 'پارت جراحی تسویه است' + (old ? ' + ' + old : '');
  const pP2 = R.P ? (rP > 0 ? `پارت پروتز: مانده <b>${formatNumber(rP)}</b> تومان — ${isSheetProsthesisDue() ? 'امروز' : 'تا روز قالب‌گیری'}` : 'پارت پروتز تسویه است') : '';
  { n.innerHTML = (k === 'p' ? [pP2, rS > 0 || old ? sP : ''] : k === 's' ? [sP] : [sP, pP2]).filter(Boolean).join('<br>'); n.classList.toggle('td2o3', rS + rP > 0 || !!old) } }
/* while the surgery goes on (or option 3's remaining % waits), the surgery part's cash today is at most what is owed now (server j.owe) */
function surgeryDueTodayCap() { try { const j = paymentSheet && (paymentSheet._j || (typeof fetchedPlansById !== 'undefined' && fetchedPlansById[paymentSheet.id])), w = j && j.owe; if (!w || Number(w.c) > 0 || !(w.later || []).some(x => x.k === 'next' || x.k === 'o3')) return null;
  return (w.why || []).filter(x => x.k !== 'all' && x.k !== 'prosNow' && x.k !== 'paper') /* the surgery part of the plan only: neither the prosthesis nor the old paper course */.concat((w.later || []).filter(x => x.k === 'pre')) /* what is due before the surgery is proposed before that day too */.reduce((s, x) => s + (Number(x.a) || 0), 0) } catch (e) { return null } }
/* inside «تعیین تکلیف مالی»: what is owed today and for what, and what waits (not today's debt) */
function owedTodaySheetHtml(w, hide) { try { if (!w || Number(w.c) > 0) return ''; const live = paymentSheet && paymentSheet._o3 && !paymentSheet.dep ? ['pre', 'o3', 'next'] : [] /* said by the note above, which follows the typing */, all = (w.why || []).filter(x => Number(x.a) > 0), N = all.filter(x => !live.includes(x.k)), L = (w.later || []).filter(x => Number(x.a) >= 1000 && x.k !== hide && !live.includes(x.k)); if (!L.concat(N).some(x => ['next', 'o3', 'pre', 'heal', 'paper'].includes(x.k))) return '';
  return `<div class="rcmowe" id="rcmOwe">${N.length ? `امروز: <b class="d">${formatNumber(N.reduce((s, x) => s + x.a, 0))} تومان</b> بابت ${N.map(x => esc(x.t) + (N.length > 1 ? ` (${formatNumber(x.a)})` : '')).join(' + ')}` : all.length ? '' : 'امروز بدهی ندارد.'}<span class="owel">${L.map(laterOwedHtml).join('')}</span></div>` } catch (e) { return '' } }
