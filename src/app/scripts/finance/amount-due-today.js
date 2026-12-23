/* ---------- td2 (owner, 2026-12-17) money group c:
   #7 option 3 «۷۰٪ نقد»: «تعیین تکلیف مالی» shows the rest of the surgery part (and the prosthesis part) as still owed, «مانده … تا روز قالب‌گیری»; the
      patient is never shown settled while it is owed (the 70% still lets the patient go to surgery — the server's referral gate is unchanged)
   #8 the 5% cash discount on the automatic invoice: a negative «تخفیف نقدی» row (inside the clinic discount; doctor shares untouched)
   #9 the patient file header shows «بدهکار» / «بستانکار» for the money roles (the server sends j.owe only to them) ---------- */
/* #7: option 3 in «تعیین تکلیف مالی» */

function showSurgeryPartRemaining(k) { const q = paymentSheet && paymentSheet._o3; if (!q || paymentSheet.dep) return; const pS = paymentSheet.paidS || 0, pP = paymentSheet.paidP || 0, rS = Math.max(0, q.S - pS), rP = Math.max(0, q.P - pP), mS = Math.max(0, q.C - pS);
  if (k === 's') { paymentSheet.cashS = rS; paymentSheet.cashP = 0; paymentSheet.cash = rS; paymentSheet.rcash = mS > 0 ? mS : rS }
  else if (k === 'p') { paymentSheet.cashS = 0; paymentSheet.cashP = rP; paymentSheet.cash = rP; paymentSheet.rcash = rP }
  else { paymentSheet.cashS = rS; paymentSheet.cashP = rP; paymentSheet.cash = rS + rP; paymentSheet.rcash = rS + rP }
  { const cap = surgeryDueTodayCap(); if (cap !== null && k !== 'p') paymentSheet.rcash = Math.min(k === 's' ? paymentSheet.rcash : Math.max(0, paymentSheet.rcash - rP), cap) + (k === 'b' ? rP : 0) } /* td3 #12 / #14: only what is due today */
  paymentSheet.m12 = null; const ci = $('pc_cash'); if (ci) ci.value = paymentSheet.rcash ? formatNumber(paymentSheet.rcash) : '۰'; try { renderPaymentSheet() } catch (e) { }
  const sP = `پارت جراحی (${formatNumber(q.pct)}٪ نقد): ` + (mS > 0 ? `تا ${formatNumber(q.pct)}٪ پیش از جراحی <b>${formatNumber(mS)}</b> تومان مانده · ` : `${formatNumber(q.pct)}٪ پیش از جراحی پرداخت شده · `) + (rS > 0 ? `مانده‌ی پارت جراحی <b>${formatNumber(rS)}</b> تومان — تا روز آنکاوری/قالب‌گیری؛ <b>تسویه نشده</b>` : 'پارت جراحی تسویه است');
  const pP2 = q.P ? (rP > 0 ? `پارت پروتز: مانده <b>${formatNumber(rP)}</b> تومان — تا تحویل پروتز` : 'پارت پروتز تسویه است') : '';
  const n = $('pl11Note'); if (n) { n.innerHTML = (k === 'p' ? [pP2, rS > 0 ? `مانده‌ی پارت جراحی <b>${formatNumber(rS)}</b> تومان — تا روز آنکاوری/قالب‌گیری؛ <b>تسویه نشده</b>` : ''] : k === 's' ? [sP] : [sP, pP2]).filter(Boolean).join('<br>'); n.classList.toggle('td2o3', rS + rP > 0) } }
/* td3 #12: while the surgery goes on (or option 3's remaining % waits), the surgery part's cash today is at most what is owed now (server j.owe) */
function surgeryDueTodayCap() { try { const j = paymentSheet && (paymentSheet._j || (typeof fetchedPlansById !== 'undefined' && fetchedPlansById[paymentSheet.id])), w = j && j.owe; if (!w || Number(w.c) > 0 || !(w.later || []).some(x => x.k === 'next' || x.k === 'o3')) return null;
  return (w.why || []).filter(x => x.k !== 'all').reduce((s, x) => s + (Number(x.a) || 0), 0) } catch (e) { return null } }
/* td3 #12 / #14: inside «تعیین تکلیف مالی»: what is owed today and for what, and what waits (not today's debt) */
function owedTodaySheetHtml(w) { try { if (!w || Number(w.c) > 0) return ''; const N = (w.why || []).filter(x => Number(x.a) > 0), L = (w.later || []).filter(x => Number(x.a) >= 1000); if (!L.some(x => x.k === 'next' || x.k === 'o3')) return '';
  return `<div class="rcmowe" id="rcmOwe">${N.length ? `امروز: <b class="d">${formatNumber(N.reduce((s, x) => s + x.a, 0))} تومان</b> بابت ${N.map(x => esc(x.t)).join(' + ')}` : 'امروز بدهی ندارد.'}<span class="owel">${L.map(x => `<span class="owel1">${esc(x.t)}: <b class="td2n">${formatNumber(x.a)} تومان</b> <small>(بدهی امروز نیست)</small></span>`).join('')}</span></div>` } catch (e) { return '' } }

/* after surgery the default part is the prosthesis; while the surgery part is still owed, both */
