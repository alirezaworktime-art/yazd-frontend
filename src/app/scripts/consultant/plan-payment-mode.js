__onReady(()=>{document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-unc]'); if (t && surgeryDay) surgeryDay.pl9um = true }, true);
/* (4) payment: «نقد کامل» (amount, method, cash discount) or «اقساط» (cash % and cheques per part); (6) what was received today: deposit or treatment cash */
(function () {
  const pc = $('payCard'); if (!pc || $('pl9Pm')) return; const h = pc.querySelector('h2');
  h.insertAdjacentHTML('afterend', `<div class="seg pl9pm" id="pl9Pm" role="group" aria-label="روش پرداخت"><button type="button" data-pl9pm="cash" aria-pressed="false">نقد کامل</button><button type="button" data-pl9pm="inst" aria-pressed="false">اقساط (نقد + چک)</button></div><div id="pl9Cash" class="fields" hidden></div>`);
  const d = $('p_disc'); if (d) { const lb = d.closest('label'), fl = lb.parentElement; $('pl9Cash').appendChild(lb); if (fl && !fl.children.length) fl.remove(); const dn = $('discNote'); if (dn) $('pl9Cash').after(dn) }
  $('pl9Cash').insertAdjacentHTML('beforeend', '<div class="pl9net" id="pl9Net"></div>');
  const at = pc.querySelector('.btns') || null;
  const blk = `<div class="pl9rcv" id="pl9Rcv"><div class="grp"><span>دریافت امروز از بیمار (قبل از «نتیجه‌ی مشاوره»)</span></div><div class="fields"><label class="f">مبلغ دریافتی امروز (تومان)<input id="pl9_rcv" class="price" inputmode="numeric" placeholder="۰"></label></div>
    <div class="chips" id="pl9Rk" role="group" aria-label="نوع دریافت"><button type="button" class="chip" data-pl9rk="dep" aria-pressed="false">بیعانه</button><button type="button" class="chip" data-pl9rk="cash" aria-pressed="false">نقد درمان</button></div>
    <div class="grp"><span>روش دریافت</span><div class="chips" id="pl9Mt" role="group" aria-label="روش دریافت"><button type="button" class="chip" data-pl9mt="cash" aria-pressed="false">💵 اسکناس</button><button type="button" class="chip" data-pl9mt="pos" aria-pressed="false">💳 کارتخوان</button><button type="button" class="chip" data-pl9mt="xfer" aria-pressed="false">🏦 کارت‌به‌کارت / واریز</button></div></div><p class="note" id="pl9RcvNote"></p></div>`;
  if (at) at.insertAdjacentHTML('beforebegin', blk); else pc.insertAdjacentHTML('beforeend', blk);
})();});
const getPaymentMode = () => { const p = planForm.pay || {}; return p.mode === 'cash' || p.mode === 'inst' ? p.mode : (String(p.cs) === '100' && String(p.cp) === '100' ? 'cash' : 'inst') };
const setElementHidden = (el, on) => { if (el) el.hidden = !!on };
function updatePlanPaymentModeUI() {
  if (!$('pl9Pm') || !planForm || !planForm.pay) return; const m = getPaymentMode(), p = planForm.pay, cash = m === 'cash';
  document.querySelectorAll('[data-pl9pm]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.pl9pm === m)));
  const L = id => { const x = $(id); return x && x.closest('label') };
  setElementHidden(L('p_cash'), cash || !parseNumber(p.cash)); setElementHidden(L('p_chq1'), cash); setElementHidden($('payOpt') && $('payOpt').closest('.grp'), cash); setElementHidden($('p_cs') && $('p_cs').closest('.fields'), cash);
  const ps = $('paySurg'), pg = ps && ps.nextElementSibling; if (pg && pg.classList.contains('grp')) setElementHidden(pg, cash); setElementHidden($('p_cp') && $('p_cp').closest('.fields'), cash);
  setElementHidden($('fx6CashHint'), cash); setElementHidden($('pl9Cash'), !cash); const dn = $('discNote'); if (dn && !cash) dn.hidden = true;
  if (cash) { try { const c = calcCashAndCheques(planForm); $('pl9Net').innerHTML = `مبلغ نقد${c.disc ? ' پس از تخفیف' : ''}: <b>${formatNumber(c.cash)}</b> تومان${c.disc ? ` (تخفیف ${formatNumber(c.disc)})` : ''}` } catch (e) { } }
  const ri = $('pl9_rcv'); if (ri && document.activeElement !== ri) ri.value = p.rcv ? fmtInput(p.rcv) : '';
  document.querySelectorAll('[data-pl9rk]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.pl9rk === p.rk)));
  document.querySelectorAll('[data-pl9mt]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.pl9mt === p.mt)));
  const n = $('pl9RcvNote'); if (n) { let t = ''; try { const c = calcCashAndCheques(planForm), a = parseNumber(p.rcv); if (a && p.rk === 'dep') t = `مانده‌ی نقد (${formatNumber(Math.max(0, c.cash - a))} تومان)${c.chq.length ? ' و چک‌ها' : ''} را منشی روزی که نوبت جراحی می‌دهد در «تعیین تکلیف مالی» می‌گیرد.`; else if (a && p.rk === 'cash' && a < c.cash) t = `${formatNumber(c.cash - a)} تومان کمتر از نقد طرح است؛ مانده را منشی در «تعیین تکلیف مالی» می‌گیرد.` } catch (e) { } n.textContent = t; n.hidden = !t } }
__onReady(()=>{document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-pl9pm],[data-pl9rk],[data-pl9mt]'); if (!t || !planForm || !planForm.pay) return; e.preventDefault(); const p = planForm.pay;
  if (t.dataset.pl9pm) { const m = t.dataset.pl9pm; p.mode = m; const set = (k, v) => { p[k] = v; const i = $('p_' + k); if (i) { i.value = v; markInvalidAmountInput(i, false) } }; if (m === 'cash') { set('cs', '100'); set('cp', '100'); set('cash', ''); set('n1', ''); set('n3', ''); setTimeout(() => { const d = $('p_disc'); if (d) try { d.focus() } catch (x) { } }, 30) } else { if (String(p.cs) === '100') set('cs', ''); if (String(p.cp) === '100') set('cp', '') } }
  else if (t.dataset.pl9rk) p.rk = p.rk === t.dataset.pl9rk ? '' : t.dataset.pl9rk; else p.mt = p.mt === t.dataset.pl9mt ? '' : t.dataset.pl9mt;
  markPlanChanged(); recalcPlanForm() }, true);
document.addEventListener('input', e => { const i = e.target; if (!i || i.id !== 'pl9_rcv' || !planForm || !planForm.pay) return; const v = toEnglishDigits(i.value).replace(/[^\d]/g, ''); i.value = v ? fmtInput(v) : ''; planForm.pay.rcv = v; markPlanChanged(); try { updatePlanPaymentModeUI() } catch (x) { } }, true);});
/* after the final confirmation the collection sheet starts from what the consultant wrote; for reception it is «تعیین تکلیف مالی» */
