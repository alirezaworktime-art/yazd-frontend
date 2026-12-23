/* ---------- pl10: owner 2026-11-05 — duplicate alarm by national id only; All on X lower jaw = Plus only; Enter moves on in the consultant form;
   «بیمار بعداً برند را انتخاب می‌کند»; first cheque date and the cash with reception; opt 3 «۷۰٪ نقد، بقیه روز قالب‌گیری»; deposit only
   (no «نقد درمان»); POS / account names; deposit saved with the final confirmation (no sheet); referral locked until settled ---------- */
/* (6) opt 3 «۷۰٪ نقد، بقیه روز قالب‌گیری» — % of the whole plan before surgery, the rest cash at the impression, no cheque */
/* isPartialCashOption / getPartialCashPercent / calcPartialCashAmount are in prosthesis/plan-price-calculation.js, before their first use */
let fetchedPlansById = {};
function rememberFetchedPlan(action, payload, opt, next) { const p = next(action, payload, opt); if (action === 'get' && payload && payload.id) Promise.resolve(p).then(j => { try { if (j && j.data) fetchedPlansById[payload.id] = j } catch (e) { } }).catch(() => { }); return p }

const hasSurgerySessions = id => { const j = fetchedPlansById[id]; return !!(j && j.surg && (j.surg.sessions || []).length) };
/* (calcCashAndCheques option 3: merged into finance/fin2.js) */
/* (cashFor and buildPaymentTermsText option 3: merged into prosthesis/calc.js) */
/* (4)(5)(6)(7)(8) the payment card: opt 3 chip + %, first cheque date hidden (reception), deposit only, POS / account list */
__onReady(()=>{(function () { const po = $('payOpt'); if (po && !po.querySelector('[data-opt="3"]')) po.insertAdjacentHTML('beforeend', '<button type="button" class="chip" data-opt="3">۷۰٪ نقد، بقیه روز قالب‌گیری (بدون چک)</button>');
  const cs = $('p_cs'), fl = cs && cs.closest('.fields'); if (fl && !$('p_c3')) fl.insertAdjacentHTML('afterend', '<div class="fields" id="pl10C3"><label class="f">درصد نقد قبل از جراحی (از کل طرح)<input id="p_c3" class="price" inputmode="numeric" placeholder="۷۰"></label></div><p class="note" id="pl10C3N"></p>');
  const mt = $('pl9Mt'); if (mt && !$('pl10Via')) mt.closest('.grp').insertAdjacentHTML('afterend', '<div id="pl10Via"></div>');
  const ri = $('pl9_rcv'), lb = ri && ri.closest('label'); if (lb && lb.firstChild && lb.firstChild.nodeType === 3) lb.firstChild.textContent = 'مبلغ بیعانه (تومان)' })();});
function renderDepositMethodFields() { const el = $('pl10Via'); if (!el || !planForm || !planForm.pay) return; const p = planForm.pay; let h = '';
  if (p.mt === 'pos') { h = cardReaders ? `<div class="f"><span>کدام کارتخوان؟ *</span>${buildCardReaderChipsHtml('pl10pos', p.pos || '', {}).replace(/<button[^>]*data-pl10pos="xfer"[^>]*>[^<]*<\/button>/, '')}</div>` : '<p class="note">در حال خواندن فهرست کارتخوان‌ها…</p>'; if (!cardReaders) ensurePos().then(() => { try { renderDepositMethodFields() } catch (e) { } }) }
  else if (p.mt === 'xfer') h = `<div class="f"><span>به کدام حساب؟ *</span>${buildChoiceChipsHtml('pl10acct', TRANSFER_ACCOUNTS, p.acct || '')}</div>`;
  if (el.innerHTML !== h) el.innerHTML = h }
/* updatePlanPaymentOptionsUI = base + the o3s layer (finance/o3s-option-agreed-default-surgery.js: option 3 label and note from the surgery part);
   the o3s part runs after the base part, also when the base part has nothing to do */
function updatePlanPaymentOptionsUI() { if ($('pl9Pm') && planForm && planForm.pay) { const p = planForm.pay, o3 = String(p.opt) === '3', cash = getPaymentMode() === 'cash';
  document.querySelectorAll('#payOpt [data-opt]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.opt === String(p.opt || '1'))));
  const L = id => { const x = $(id); return x && x.closest('label') }; setElementHidden(L('p_chq1'), true);
  const c3 = $('pl10C3'), c3n = $('pl10C3N'); if (c3) c3.hidden = cash || !o3; if (c3n) c3n.hidden = cash || !o3;
  if (!cash && o3) { [L('p_cs'), L('p_n1'), L('p_m2')].forEach(x => setElementHidden(x, true)); const ps = $('paySurg'), pg = ps && ps.nextElementSibling; if (pg && pg.classList.contains('grp')) pg.hidden = true; setElementHidden($('p_cp') && $('p_cp').closest('.fields'), true); setElementHidden(L('p_cash'), true);
    const ci = $('p_c3'); if (ci && document.activeElement !== ci) ci.value = p.c3 || ''; try { const T = calcPlanTotals({ s: getActiveSections(), brand: planForm.brand, pay: p }), b = getEffectiveBrand(planForm), S = T.surg[b] || 0, P = T.pros || 0, C = calcPartialCashAmount(planForm, S, P); if (c3n) c3n.textContent = `${formatNumber(getPartialCashPercent(planForm))}٪ کل طرح (${formatNumber(S + P)}) = ${formatNumber(C)} نقد قبل از جراحی · مانده ${formatNumber(Math.max(0, S + P - C))} نقد روز قالب‌گیری` } catch (e) { } }
  else if (!cash) { [L('p_cs'), L('p_n1'), L('p_m2')].forEach(x => setElementHidden(x, false)) }
  const rk = $('pl9Rk'); if (rk) rk.hidden = true; if (parseNumber(p.rcv) > 0 && p.rk !== 'dep') { p.rk = 'dep'; try { updatePlanPaymentModeUI() } catch (e) { } }
  renderDepositMethodFields(); addPlanBrandButton() }
  /* o3s: the % of the surgery part (calcAgreedSurgeryCash / buildNoChequeBalanceText) */
  try{const p=planForm&&planForm.pay;if(p&&String(p.opt)==='3'){const ci=$('p_c3'),lb=ci&&ci.closest('label');if(lb&&lb.firstChild&&lb.firstChild.nodeType===3)lb.firstChild.textContent='درصد نقد قبل از جراحی (از پارت جراحی)';
  const n=$('pl10C3N');if(n&&!n.hidden){const T=calcPlanTotals({s:getActiveSections(),brand:planForm.brand,pay:p}),b=getEffectiveBrand(planForm),S=T.surg[b]||0,P=T.pros||0,C=calcAgreedSurgeryCash(planForm,S);n.textContent=`${formatNumber(getPartialCashPercent(planForm))}٪ پارت جراحی (${formatNumber(S)}) = ${formatNumber(C)} نقد قبل از جراحی · `+buildNoChequeBalanceText(S,P,C)}}}catch(e){} }
__onReady(()=>{document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-pl10pos],[data-pl10acct]'); if (!t || !planForm || !planForm.pay) return; e.preventDefault(); e.stopImmediatePropagation(); if (t.dataset.pl10pos !== undefined) planForm.pay.pos = pickCardReader(t, 'pl10pos'); else planForm.pay.acct = pickChoiceChip(t, 'pl10acct'); markPlanChanged() }, true);
document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('#payOpt [data-opt]'); if (!t || !planForm || !planForm.pay) return; if (t.dataset.opt === '3') { planForm.pay.n1 = ''; planForm.pay.n3 = ''; planForm.pay.cash = '' } else if (String(planForm.pay.opt) === '3') planForm.pay.cash = '' }, true);
/* (9) the consultant's «نتیجه‌ی مشاوره»: the method of the deposit must be complete; the deposit is saved without the collection sheet */
document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-out="book"],[data-out="today"]'); if (!t || currentRole !== 'consultant' || !planForm || !planForm.pay) return; const p = planForm.pay; if (!(parseNumber(p.rcv) > 0)) return;
  const miss = !p.mt ? 'روش دریافت بیعانه را انتخاب کنید (اسکناس، کارتخوان یا کارت‌به‌کارت).' : p.mt === 'pos' && !p.pos ? 'کارتخوانی را که بیعانه با آن کشیده شد انتخاب کنید.' : p.mt === 'xfer' && !p.acct ? 'حسابی را که بیعانه به آن واریز شد انتخاب کنید.' : '';
  if (miss) { e.preventDefault(); e.stopImmediatePropagation(); try { $('outSheet').hidden = true } catch (x) { } toast(miss, 1); const r = $('pl9Rcv'); if (r) r.scrollIntoView({ behavior: 'smooth', block: 'center' }) } }, true);});
let remainderPaymentClickedAt = 0;
__onReady(()=>{window.addEventListener('click', e => { if (e.target.closest && e.target.closest('[data-p4rest]')) remainderPaymentClickedAt = Date.now() }, true);});
/* audit2 #5 (M2): the deposit goes into the background send queue (behind the confirm of the same plan, kept on the device) and is sent again until the
   server records it (same id 'dep-<id36>-f' and sendId: never twice); a refusal (closed cash day …) stays as a red bar and as a warning in the patient file.
   audit2 money R3 (#9): it carries the time the money was received (rcvAt): the server records it on that day, never on the day it finally arrives */
function enqueueConsultationDeposit(snap) { try { const p = (snap && snap.pay) || {}, a = parseNumber(p.rcv); if (!snap || !snap.id || !(a > 0)) return; const via = p.mt === 'cash' ? 'cash' : p.mt === 'xfer' ? 'xfer' : (p.pos || '');
  enqueueSendJob({ kind: 'dep', id: snap.id, name: String((snap.h || {}).name || '').trim(), payload: { id: snap.id, pid: 'dep-' + snap.id.slice(0, 36) + '-f', _ux8: 1, rcvAt: new Date().toISOString(), pay: { kind: getPaymentKindOfReader(via), pos: getCardReaderId(via), acct: via === 'xfer' ? p.acct || '' : '', part: 's', amount: a, by: ROLE_LBL[currentRole], note: 'بیعانه' } } }) } catch (e) { toast('ثبت بیعانه: ' + e.message, 1) } }
