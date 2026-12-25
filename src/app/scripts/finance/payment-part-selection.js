/* «پارت جراحی / پارت پروتز / هر دو», and what each part has been paid */
async function addPaymentPartButtons(id) { try { if (!paymentSheet || paymentSheet.id !== id) return;
  let j = fetchedPlansById[id]; if (!j) { j = await api('get', { id }); if (!paymentSheet || paymentSheet.id !== id) return } paymentSheet._j = j; /* the owed-now answer caps the surgery part's cash */
  const X = paymentSheet.reg = registeredByPart(j); paymentSheet.paidS = X.s.paid; paymentSheet.paidP = X.p.paid; paymentSheet.cqParts = {}; ['s', 'p'].forEach(k => { if (X[k].chq) paymentSheet.cqParts[k] = 1 });
  const sh = $('pcSheet'); if (!sh || $('pl11Pt')) return; const h3 = sh.querySelector('h3'); if (!h3) return;
  h3.insertAdjacentHTML('afterend', '<div class="seg pl11pt" id="pl11Pt" role="group" aria-label="کدام پارت"><button type="button" data-pl11pt="s">پارت جراحی</button><button type="button" data-pl11pt="p">پارت پروتز</button><button type="button" data-pl11pt="b">هر دو</button></div><p class="note" id="pl11Note"></p>');
  selectPaymentPart(((j.surg || {}).sessions || []).length ? 'p' : 's') } catch (e) { } }
/* after a surgery session the sheet starts on the prosthesis part; with surgery money still unpaid that part is chosen too */
function chooseUnpaidParts() { try { if (paymentSheet && paymentSheet._o && paymentSheet.part === 'p') { const o = paymentSheet._o, cq = paymentSheet.cqParts || {}, sum = p => (o.chq || []).filter(c => c.part === p).reduce((a, c) => a + c.amount, 0);
  const rs = partCashLeft('s') + (cq.s ? 0 : sum('s')), rp = partCashLeft('p') + (cq.p ? 0 : sum('p')); if (rs > 0) selectPaymentPart(rp > 0 ? 'b' : 's') } } catch (e) { } }
/* the same for payment option 3 (agreed percent) */
function chooseBothPartsWhenSurgeryUnpaid() { try { const q = paymentSheet && paymentSheet._o3; if (q && !paymentSheet.after && paymentSheet.part === 'p' && q.S - (paymentSheet.paidS || 0) > 0) selectPaymentPart('b') } catch (e) { } }

/* «تعیین تکلیف مالی» by part — default by stage: before surgery = surgery part, after surgery (impression) = prosthesis part */
function selectPaymentPartBase(k) { if (!paymentSheet || !paymentSheet._o) return; const o = paymentSheet._o, pS = paymentSheet.paidS || 0, pP = paymentSheet.paidP || 0, cq = paymentSheet.cqParts || {}, bS = bouncedChequeOwed('s'), bP = bouncedChequeOwed('p'); paymentSheet.part = k;
  if (k === 's') { paymentSheet.cashS = o.cashS + bS; paymentSheet.cashP = 0; paymentSheet.cash = paymentSheet.cashS; paymentSheet.rcash = partCashLeft('s') }
  else if (k === 'p') { paymentSheet.cashS = 0; paymentSheet.cashP = o.cashP + bP; paymentSheet.cash = paymentSheet.cashP; paymentSheet.rcash = partCashLeft('p') }
  else { const lS = partCashLeft('s'), lP = partCashLeft('p'), b = (paymentSheet._j || {}).bal; paymentSheet.cashS = lS; paymentSheet.cashP = lP; /* what is left of each part: «ثبت» books the surgery part's rest first, then the prosthesis part */
    paymentSheet.cash = o.cash + bS + bP; paymentSheet.rcash = bS + bP ? Math.min(lS + lP, b ? Math.max(0, Number(b.rest) || 0) : Infinity) : Math.max(0, o.cash - pS - pP) }
  { const cap = surgeryDueTodayCap(); if (cap !== null && k !== 'p') paymentSheet.rcash = Math.min(partCashLeft('s'), cap) + (k === 'b' ? partCashLeft('p') : 0) }
  paymentSheet.chq = o.chq.filter(c => (k === 'b' || c.part === k) && !cq[c.part]);
  /* after the surgery: the plan cheques not registered yet and, in cash, the rest of what the part costs with the work done */
  const parts = k === 'b' ? ['s', 'p'] : [k], own = !!paymentSheet.after && partStillOwed(parts[0]) !== null;
  if (own) { const left = { s: 0, p: 0 }; const c0 = paymentSheet._j.bal.part.plan, room = { s: c0 === undefined ? Infinity : Number(c0) || 0, p: Infinity } /* 70% or more agreed in cash: the plan's cheque covers the plan, never the more work */; parts.forEach(x => { left[x] = partStillOwed(x) }); paymentSheet.chq = paymentSheet.chq.map(c => { const a = Math.min(left[c.part], room[c.part], c.amount); left[c.part] -= a; room[c.part] -= a; return Object.assign({}, c, { amount: a }) }).filter(c => c.amount > 0);
    paymentSheet.cashS = left.s; paymentSheet.cashP = left.p; paymentSheet.cash = left.s + left.p; const cap = surgeryDueTodayCap(); paymentSheet.rcash = (cap === null ? left.s : Math.min(left.s, cap)) + left.p }
  document.querySelectorAll('#pl11Pt [data-pl11pt]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.pl11pt === k)));
  const ci = $('pc_cash'); if (ci && !paymentSheet.dep) ci.value = paymentSheet.rcash ? formatNumber(paymentSheet.rcash) : '۰'; try { renderPaymentSheet() } catch (e) { }
  const fl = $('pc_first'), lb = fl && fl.closest('label'); if (lb) lb.hidden = !paymentSheet.chq.length || !!paymentSheet.dep; const bk = $('pc_bank'), lb2 = bk && bk.closest('label'); if (lb2) lb2.hidden = !paymentSheet.chq.length || !!paymentSheet.dep;
  document.querySelectorAll('#pcSheet p.note').forEach(x => { if (x.id !== 'pl11Note' && /نقد مورد انتظار/.test(x.textContent)) x.hidden = true }); const lv = Object.keys(cq).filter(p => paymentSheet.reg && paymentSheet.reg[p].n), bn = Math.min(paymentSheet.rcash, (k !== 'p' ? bS : 0) + (k !== 's' ? bP : 0)), n = $('pl11Note'); if (n) n.innerHTML = own ? parts.map(partOwedNoteHtml).join('<br>') : `پارت ${({ s: 'جراحی', p: 'پروتز', b: 'جراحی و پروتز' })[k]}: نقد مانده <b>${formatNumber(paymentSheet.rcash)}</b> تومان${paymentSheet.chq.length ? ` · ${formatNumber(paymentSheet.chq.length)} چک به مبلغ ${formatNumber(paymentSheet.chq.reduce((a, x) => a + x.amount, 0))} تومان` : ''}${lv.length ? ' · چک‌های ' + lv.map(p => p === 's' ? 'جراحی' : 'پروتز').join(' و ') + ' قبلاً ثبت شده' : ''}${bn ? ` · ${formatNumber(bn)} تومان آن بابت چک برگشتی` : ''}` }
/* what is left of the part after the surgery, and what of it is more than the plan */
function partOwedNoteHtml(k) { const own = partStillOwed(k), c = paymentSheet._j.bal.part, s = k === 's', nm = s ? 'جراحی' : 'پروتز'; if (!own) return `پارت ${nm} تسویه است.`; const more = Math.min(own, Math.max(0, s ? c.S - c.S0 : c.P - c.P0), s && c.due !== undefined ? c.due : own) /* c.due: what was paid for the more work already is not named again */, Q = paymentSheet.chq.filter(x => x.part === k);
  return `مانده‌ی پارت ${nm}: <b>${formatNumber(own)}</b> تومان` + (more ? own > more ? ` (${formatNumber(own - more)} از طرح + ${formatNumber(more)} بابت کار بیشتر)` : ' بابت کار بیشتر از طرح' : '') + (Q.length ? ` · ${formatNumber(Q.length)} چک طرح به مبلغ ${formatNumber(Q.reduce((a, x) => a + x.amount, 0))} تومان هنوز ثبت نشده` : '') }
function selectPaymentPartWithLayout() { const r = selectPaymentPartBase.apply(this, arguments); try { arrangePaymentSheet() } catch (e) { } return r }
function selectPaymentPart(k) { const r = selectPaymentPartWithLayout.apply(this, arguments); try { showSurgeryPartRemaining(k) } catch (e) { console.error('td2 o3', e) } return r }

__onReady(()=>{document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-pl11pt]'); if (!t || !paymentSheet) return; e.preventDefault(); e.stopImmediatePropagation(); selectPaymentPart(t.dataset.pl11pt) }, true);});
