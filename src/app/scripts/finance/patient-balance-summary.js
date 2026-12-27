/* the file header — owed now / credit (the same amount as the «بدهکار» / «بستانکار» badge of the cards) */
/* owner, 2026-12-20: the debt says what it is for («بابت …»), and what is owed later (next surgery session, option 3's remaining %,
   the prosthesis part) is listed under it with when it is due — «بدهی امروز نیست» — so no money is taken early; a creditor shows as «بستانکار» */
/* reception before the impression: nothing of the prosthesis part, only the line that its money is there already; opened or due: one line of its own (apart: the place shows the part itself); what is left of it stands there or in the debt of today, once */
function patientBalanceSummaryHtml(j, apart) { try { if (!j || !j.owe || !['staff', 'consultant', 'manager', 'accountant'].includes(currentRole)) return ''; const w = j.owe, b = j.bal || {};
  const why = (w.why || []).filter(x => Number(x.a) > 0), closed = isProsthesisMoneyHidden(j), own = showsProsthesisApart(j), L = (w.later || []).filter(x => Number(x.a) >= 1000 && !(x.k === 'pros' && (closed || own)));
  /* an open refund the patient's payments cover (healings brought back, a cheaper surgery) is still the patient's money: «بستانکار» until it is paid back */
  const back = Math.min(Number(b.rfOpen) || 0, Math.max(0, (Number(b.paid) || 0) - (Number(b.total) || 0))), cr = (Number(w.c) || 0) + back;
  let v = '';
  if (cr >= 1000) v = `<b class="td2ow c">بستانکار <span class="td2n">${formatNumber(cr)} تومان</span></b>${back ? `<small class="note">استرداد باز: ${formatNumber(back)} تومان</small>` : ''}${Number(w.cw) > 0 ? `<small class="note">${waitingCreditText(w.c - w.cw, w.cw)}</small>` : ''}`;
  else if (Number(w.d) >= 1000) v = `<b class="td2ow d">بدهکار <span class="td2n">${formatNumber(w.d)} تومان</span></b>${why.length ? `<small class="owew">بابت ${why.map(x => esc(x.t) + (why.length > 1 ? ' ' + formatNumber(x.a) : '')).join(' + ')}</small>` : ''}`;
  else if (L.length) v = '<span class="td2ow ok">امروز بدهی ندارد</span>';
  else if (Number(b.rest) >= 1000) { const x = b.split, two = x && x.P > 0, n = (l, a) => `<span class="td2ow n">${l} <span class="td2n">${formatNumber(a)} تومان</span></span>`; /* the two parts are two figures */
    v = two ? (x.sRest >= 1000 || !(closed || own) ? n('مانده‌ی پارت جراحی', Math.max(0, x.sRest)) : '<span class="td2ow ok">پارت جراحی تسویه</span>') + (x.pRest >= 1000 && !closed && !own ? `<small class="note">پارت پروتز، جدا: ${formatNumber(x.pRest)} تومان</small>` : '') : n('مانده‌ی طرح', b.rest) }
  else if (Number(b.total) > 0) v = '<span class="td2ow ok">تسویه</span>';
  /* the later amounts take the full width of the header grid (a pair of cells, so the label / value colours of the rows after it stay in step) */
  const lt = v && L.length && !(cr >= 1000) ? `<span class="owel owefull">${L.map(x => `<span class="owel1">${esc(x.t)}: <b class="td2n">${formatNumber(x.a)} تومان</b> <small>(بدهی امروز نیست)</small></span>`).join('')}</span><span class="owefull0"></span>` : '';
  const named = !(cr >= 1000) && Number(w.d) >= 1000 && why.some(x => x.k === 'prosNow'); /* the debt above names the rest of the prosthesis part already: its amount is told once */
  const p = apart ? '' : closed ? prosthesisMoneyNote(j) : own ? `پارت پروتز: ${prosthesisMoneyText(b.split, named)}` : '';
  return v ? `<span>حساب</span><span class="oweb">${v}</span>${lt}${p ? `<span class="owel owefull prosline">${p}</span><span class="owefull0"></span>` : ''}` : '' } catch (e) { return '' } }
/* the settlement sheet always at hand in the patient file header (reception) */
function patientFileSettleButtonHtml(id, j) { return id && currentRole === 'staff' ? `<span>مالی</span><span><button class="btn sm pfsettle" type="button" data-p4rest="${esc(id)}">تعیین تکلیف مالی</button></span>${j && currentPatientFile && currentPatientFile.tab !== 'pay' && ['open', 'closed'].includes(getProsthesisMoneyState(j)) ? `<span class="owefull">${buildProsthesisMoneyButtonHtml(`data-prosmoney="${esc(id)}"`, !isProsthesisMoneyHidden(j))}</span><span class="owefull0"></span>` : ''}` : '' }
