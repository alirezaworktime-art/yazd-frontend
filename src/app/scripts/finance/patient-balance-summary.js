/* the file header — owed now / credit (the same amount as the «بدهکار» / «بستانکار» badge of the cards) */
/* owner, 2026-12-20: the debt says what it is for («بابت …»), and what is owed later (next surgery session, option 3's remaining %,
   the prosthesis part) is listed under it with when it is due — «بدهی امروز نیست» — so no money is taken early; a creditor shows as «بستانکار» */
/* what is the patient's credit in the file, the same in the header and in the banner of the payments tab: money above the cost (the part on cheques not cashed yet too, see creditW
   of the server) and an open refund his payments cover. Not a credit: the cheques of a patient who gave up (they go back to him) and a deposit on a plan not agreed yet */
const openRefundInHand = b => Math.min(Number(b.rfOpen) || 0, Math.max(0, (Number(b.paid) || 0) - (Number(b.total) || 0)));
const patientCreditAmount = b => Math.max(0, Number(b.credit) || 0) + (Number(b.creditW) || 0) + openRefundInHand(b);
function patientBalanceSummaryHtml(j) { try { if (!j || !j.owe || !['staff', 'consultant', 'manager', 'accountant'].includes(currentRole)) return ''; const w = j.owe, b = j.bal || {};
  const why = (w.why || []).filter(x => Number(x.a) > 0), L = (w.later || []).filter(x => Number(x.a) >= 1000);
  /* an open refund the patient's payments cover (healings brought back, a cheaper surgery) is still the patient's money: «بستانکار» until it is paid back */
  const back = openRefundInHand(b), cr = patientCreditAmount(b);
  let v = '';
  if (cr >= 1000) v = `<b class="td2ow c">بستانکار <span class="td2n">${formatNumber(cr)} تومان</span></b>${back ? `<small class="note">استرداد باز: ${formatNumber(back)} تومان</small>` : ''}${Number(w.cw) > 0 ? `<small class="note">${waitingCreditText(w.c - w.cw, w.cw)}</small>` : ''}`;
  else if (Number(w.d) >= 1000) v = `<b class="td2ow d">بدهکار <span class="td2n">${formatNumber(w.d)} تومان</span></b>${why.length ? `<small class="owew">بابت ${why.map(x => esc(x.t) + (why.length > 1 ? ' ' + formatNumber(x.a) : '')).join(' + ')}</small>` : ''}`;
  else if (L.length) v = '<span class="td2ow ok">امروز بدهی ندارد</span>';
  else if (Number(b.rest) >= 1000) v = `<span class="td2ow n">مانده‌ی طرح <span class="td2n">${formatNumber(b.rest)} تومان</span></span>`;
  else if (Number(b.total) > 0) v = '<span class="td2ow ok">تسویه</span>';
  /* the later amounts take the full width of the header grid (a pair of cells, so the label / value colours of the rows after it stay in step) */
  const lt = v && L.length && !(cr >= 1000) ? `<span class="owel owefull">${L.map(x => `<span class="owel1">${esc(x.t)}: <b class="td2n">${formatNumber(x.a)} تومان</b> <small>(بدهی امروز نیست)</small></span>`).join('')}</span><span class="owefull0"></span>` : '';
  return v ? `<span>حساب</span><span class="oweb">${v}</span>${lt}` : '' } catch (e) { return '' } }
/* the settlement sheet always at hand in the patient file header (reception) */
function patientFileSettleButtonHtml(id) { return id && currentRole === 'staff' ? `<span>مالی</span><span><button class="btn sm pfsettle" type="button" data-p4rest="${esc(id)}">تعیین تکلیف مالی</button></span>` : '' }
