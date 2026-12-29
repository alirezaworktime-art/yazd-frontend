/* ---------- owner, 2026-11-18:
   (1) reception «تعیین تکلیف مالی» after the surgery day: the surgery part and the prosthesis part are settled separately (no «هر دو»; the sheet opens on the part that is still open), and the cash discount is «نقد جراحی با ۵٪ تخفیف» — only on the surgery part
       (the amount is taken off the patient's account; the plan and the prosthesis part stay as they are);
   (2) a patient whose plan the doctor has opened but not yet sent to the consultant is still «منتظر پزشک» with the waiting time (no «نزد پزشک»);
   (3) the plan doctor's archive says how many plans were sent to the consultant (all / this month / today). ---------- */

async function openSurgeryPartSettlementSheet() { if (!paymentSheet || !paymentSheet._o || !$('pl11Pt')) return; const id = paymentSheet.id, j = fetchedPlansById[id]; if (!j || !patientHasSurgery(id)) return; /* the same rule as the change of the way of payment (a paper course's sessions are not the surgery of a new plan) */
  paymentSheet.after = 1; const bb = document.querySelector('#pl11Pt [data-pl11pt="b"]'); if (bb) bb.hidden = true;
  if (!$('m52Sep') && isSheetProsthesisDue()) $('pl11Pt').insertAdjacentHTML('afterend', '<p class="m52sep" id="m52Sep">بعد از جراحی، پارت جراحی و پارت پروتز جدا تسویه می‌شوند.</p>');
  let inf = null; if (currentRole === 'staff' || currentRole === 'consultant') { try { inf = await api('m52SurgDisc', { id, op: 'info' }, { prio: 'bg', timeout: 12000 }) } catch (e) { inf = null } if (!paymentSheet || paymentSheet.id !== id) return }
  paymentSheet.m52 = inf; const o = paymentSheet._o, snap = paymentSheet.m52r;
  if (inf && inf.on && !o.m52 && snap) { let S = 0; try { S = calcCashAndCheques(snap).S || 0 } catch (e) { } o.m52 = 1; o.chq = (o.chq || []).filter(c => c.part !== 's'); o.cashS = Math.max(0, S - (Number(inf.amt) || 0)); o.cash = o.cashS + (o.cashP || 0); if (o.need) o.need.s = o.cashS }
  const cq = paymentSheet.cqParts || {}, sum = p => (o.chq || []).filter(c => c.part === p).reduce((a, c) => a + c.amount, 0), own = partStillOwed('s'), rs = own !== null ? own : partCashLeft('s') + (cq.s ? 0 : sum('s'));
  selectPaymentPart(rs > 0 ? 's' : 'p'); renderSurgeryPartSettlementChips() }
function renderSurgeryPartSettlementChips() { const box = $('m50Pm'), inf = paymentSheet && paymentSheet.m52, snap = paymentSheet && paymentSheet.m52r; if (!box || !inf || !snap || (snap.pay || {}).m50o) return; const c = box.querySelector('.chips'), n = $('m50PmN'); if (!c) return;
  let own = false; try { own = discOn(snap) } catch (e) { } if (own && !inf.on && box.querySelector('[data-owndisc]')) return; /* the discount of the plan itself: taken off with its own chips */
  const kept = !!termsBeforeNoDiscount(snap.pay), part = isSeventyCashChosen(snap.pay), taken = kept && !isChangedPlainPlan(snap); /* the consultant's own discount was taken off: it comes back only as the discount of the surgery done */
  c.innerHTML = `${taken ? '' : `<button type="button" class="chip" ${kept ? 'data-m50pm="plan"' : 'data-m52pm="off"'} aria-pressed="${!inf.on && !kept}">طبق طرح مشاور</button>`}<button type="button" class="chip" data-m52pm="on" aria-pressed="${!!inf.on}"${!inf.on && (own || !inf.can) ? ' disabled' : ''}>نقد جراحی با ${formatNumber(inf.pct || 5)}٪ تخفیف</button>${instalmentChipHtml(kept && !inf.on)}`;
  const can = inf.can ? `بعد از جراحی تخفیف نقدی فقط روی پارت جراحی است: اگر بیمار جراحی را نقد بدهد ${formatNumber(inf.amt)} تومان کم می‌شود.` : inf.why || '';
  if (n) n.textContent = part && !inf.on ? seventyCashNote(snap) : inf.on ? `پارت جراحی نقد با ${formatNumber(inf.pct || 5)}٪ تخفیف: ${formatNumber(inf.amt)} تومان از حساب بیمار کم شده است.` : kept ? joinNoteLines(instalmentNote(snap), can) : own ? consultantTermsText(snap) : joinNoteLines(consultantTermsText(snap), can); if (inf.on && kept) paymentSheet.inst = null; renderInstalmentBox(); showPaymentModeBox() }

__onReady(()=>{window.addEventListener('click', async e => { const t = e.target.closest && e.target.closest('[data-m52pm]'); if (!t || !paymentSheet || !paymentSheet.m52) return; e.preventDefault(); e.stopImmediatePropagation(); if (t.disabled) return;
  const id = paymentSheet.id, inf = paymentSheet.m52, on = t.dataset.m52pm === 'on'; if (on === !!inf.on) return;
  const y = await askDialog({ title: on ? 'نقد جراحی با تخفیف' : 'برداشتن تخفیف جراحی', msg: on ? `${formatNumber(inf.pct || 5)}٪ تخفیف فقط روی پارت جراحی: ${formatNumber(inf.amt)} تومان از حساب بیمار کم می‌شود و بیمار باید پارت جراحی را نقد بدهد (بدون چک).` : `تخفیف ${formatNumber(inf.amt)} تومانی پارت جراحی برداشته می‌شود و به حساب بیمار برمی‌گردد.`, ok: 'ثبت', no: 'انصراف' });
  if (!y) return; t.disabled = true;
  try { const r = await api('m52SurgDisc', { id, op: on ? 'on' : 'off', by: (($('rc_asst') || {}).value || ROLE_LBL[currentRole]) }); toast(on ? 'تخفیف نقدی پارت جراحی ثبت شد.' : 'تخفیف پارت جراحی برداشته شد.'); if (r.warn) askDialog({title:'حسابداری را بررسی کنید',msg:r.warn,ok:'متوجه شدم',cancel:'بستن'});
    try { delete fetchedPlansById[id] } catch (x) { } const j = await api('get', { id }); openPostConfirm(fromDoc(id, j.data || {})); if (currentPatientFile && currentPatientFile.id === id && !$('pfSheet').hidden) refreshFile(); pollQueue(true) }
  catch (err) { const m = $('pcMsg'); if (m) { m.className = 'msg err'; m.textContent = err.message } else toast(err.message, 1); t.disabled = false } }, true);});
