/* «پارت جراحی / پارت پروتز / هر دو», and what each part has been paid */
async function addPaymentPartButtons(id) { try { if (!PC || PC.id !== id) return;
  let j = PL10_GET[id]; if (!j) { j = await api('get', { id }); if (!PC || PC.id !== id) return } PC._j = j; /* td3 #12: the owed-now answer caps the surgery part's cash */
  const X = PC.reg = registeredByPart(j); PC.paidS = X.s.paid; PC.paidP = X.p.paid; PC.cqParts = {}; ['s', 'p'].forEach(k => { if (X[k].chq) PC.cqParts[k] = 1 });
  const sh = $('pcSheet'); if (!sh || $('pl11Pt')) return; const h3 = sh.querySelector('h3'); if (!h3) return;
  h3.insertAdjacentHTML('afterend', '<div class="seg pl11pt" id="pl11Pt" role="group" aria-label="کدام پارت"><button type="button" data-pl11pt="s">پارت جراحی</button><button type="button" data-pl11pt="p">پارت پروتز</button><button type="button" data-pl11pt="b">هر دو</button></div><p class="note" id="pl11Note"></p>');
  selectPaymentPart(((j.surg || {}).sessions || []).length ? 'p' : 's') } catch (e) { } }
/* after a surgery session the sheet starts on the prosthesis part; with surgery money still unpaid that part is chosen too */
function chooseUnpaidParts() { try { if (PC && PC._o && PC.part === 'p') { const o = PC._o, cq = PC.cqParts || {}, sum = p => (o.chq || []).filter(c => c.part === p).reduce((a, c) => a + c.amount, 0);
  const rs = partCashLeft('s') + (cq.s ? 0 : sum('s')), rp = partCashLeft('p') + (cq.p ? 0 : sum('p')); if (rs > 0) selectPaymentPart(rp > 0 ? 'b' : 's') } } catch (e) { } }
/* the same for payment option 3 (agreed percent) */
function chooseBothPartsWhenSurgeryUnpaid() { try { const q = PC && PC._o3; if (q && PC.part === 'p' && q.S - (PC.paidS || 0) > 0) selectPaymentPart('b') } catch (e) { } }

/* «تعیین تکلیف مالی» by part — default by stage: before surgery = surgery part, after surgery (impression) = prosthesis part */
function selectPaymentPartBase(k) { if (!PC || !PC._o) return; const o = PC._o, pS = PC.paidS || 0, pP = PC.paidP || 0, cq = PC.cqParts || {}, bS = bouncedChequeOwed('s'), bP = bouncedChequeOwed('p'); PC.part = k;
  if (k === 's') { PC.cashS = o.cashS + bS; PC.cashP = 0; PC.cash = PC.cashS; PC.rcash = partCashLeft('s') }
  else if (k === 'p') { PC.cashS = 0; PC.cashP = o.cashP + bP; PC.cash = PC.cashP; PC.rcash = partCashLeft('p') }
  else { const lS = partCashLeft('s'), lP = partCashLeft('p'), b = (PC._j || {}).bal; PC.cashS = lS; PC.cashP = lP; /* what is left of each part: «ثبت» books the surgery part's rest first, then the prosthesis part */
    PC.cash = o.cash + bS + bP; PC.rcash = bS + bP ? Math.min(lS + lP, b ? Math.max(0, Number(b.rest) || 0) : Infinity) : Math.max(0, o.cash - pS - pP) }
  { const cap = surgeryDueTodayCap(); if (cap !== null && k !== 'p') PC.rcash = Math.min(partCashLeft('s'), cap) + (k === 'b' ? partCashLeft('p') : 0) } /* td3 #12 */
  PC.chq = o.chq.filter(c => (k === 'b' || c.part === k) && !cq[c.part]);
  document.querySelectorAll('#pl11Pt [data-pl11pt]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.pl11pt === k)));
  const ci = $('pc_cash'); if (ci && !PC.dep) ci.value = PC.rcash ? fa(PC.rcash) : '۰'; try { pcRender() } catch (e) { }
  const fl = $('pc_first'), lb = fl && fl.closest('label'); if (lb) lb.hidden = !PC.chq.length || !!PC.dep; const bk = $('pc_bank'), lb2 = bk && bk.closest('label'); if (lb2) lb2.hidden = !PC.chq.length || !!PC.dep;
  document.querySelectorAll('#pcSheet p.note').forEach(x => { if (x.id !== 'pl11Note' && /نقد مورد انتظار/.test(x.textContent)) x.hidden = true }); const lv = Object.keys(cq).filter(p => PC.reg && PC.reg[p].n), bn = Math.min(PC.rcash, (k !== 'p' ? bS : 0) + (k !== 's' ? bP : 0)), n = $('pl11Note'); if (n) n.innerHTML = `پارت ${({ s: 'جراحی', p: 'پروتز', b: 'جراحی و پروتز' })[k]}: نقد مانده <b>${fa(PC.rcash)}</b> تومان${PC.chq.length ? ` · ${fa(PC.chq.length)} چک به مبلغ ${fa(PC.chq.reduce((a, x) => a + x.amount, 0))} تومان` : ''}${lv.length ? ' · چک‌های ' + lv.map(p => p === 's' ? 'جراحی' : 'پروتز').join(' و ') + ' قبلاً ثبت شده' : ''}${bn ? ` · ${fa(bn)} تومان آن بابت چک برگشتی` : ''}` }
/* selectPaymentPart layer 1 (was app/scripts/finance/reception-money-requests.js) */
function selectPaymentPartWithLayout() { const r = selectPaymentPartBase.apply(this, arguments); try { rcmLayout() } catch (e) { } return r }
/* selectPaymentPart layer 2 (was app/scripts/finance/remaining-surgery-part-display.js) */
function selectPaymentPart(k) { const r = selectPaymentPartWithLayout.apply(this, arguments); try { showSurgeryPartRemaining(k) } catch (e) { console.error('td2 o3', e) } return r }

__onReady(()=>{document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-pl11pt]'); if (!t || !PC) return; e.preventDefault(); e.stopImmediatePropagation(); selectPaymentPart(t.dataset.pl11pt) }, true);});
