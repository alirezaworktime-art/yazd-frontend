/* ---------- owner, 2026-12-27: after the consultation reception sees the surgery money only; the money of the prosthesis part is behind «علی‌الحساب پارت پروتز» until the impression ----------
   One answer for every place that shows money to reception (file header, payments, receipts, cheques, difference, prints), and one button. Only the display: what is sent to the server is the same. */
const openedProsthesisMoney = new Set(); /* the files whose prosthesis money reception opened; a file opened again starts closed */
/* '' = the plan has no prosthesis part of its own (or the server did not say): nothing is hidden and there is no button; 'closed' / 'open' = before the impression; 'due' = from the
   impression on, always shown. For the other roles it is never closed. opened: a place with its own switch (the settlement sheet) says so itself */
function getProsthesisMoneyState(j, opened) { const x = ((j || {}).bal || {}).split; if (!x || !(x.P > 0)) return ''; if (x.due) return 'due'; return currentRole !== 'staff' || (opened === undefined ? openedProsthesisMoney.has(j.id) : opened) ? 'open' : 'closed' }
const isProsthesisMoneyHidden = (j, opened) => getProsthesisMoneyState(j, opened) === 'closed';
/* reception sees the prosthesis part as a block of its own; the other roles keep one list with the part of every row */
const showsProsthesisApart = (j, opened) => currentRole === 'staff' && ['open', 'due'].includes(getProsthesisMoneyState(j, opened));
const isProsthesisPay = p => p.part === 'p' && p.kind !== 'tr';
/* cheques of the prosthesis part in this state: { n, a } */
function countProsthesisCheques(j, st) { const L = ((j || {}).pays || []).filter(p => p.kind === 'chq' && isProsthesisPay(p) && p.st === st); return { n: L.length, a: L.reduce((s, p) => s + (Number(p.amount) || 0), 0) } }
/* money above the surgery part that is held for the prosthesis part; '' = none */
const prosthesisOverText = x => { const over = Number((x || {}).over) || 0; return over > 0 ? `${formatNumber(over)} تومان بیشتر از پارت جراحی گرفته شده و به حساب پروتز است` : '' };
/* while it is closed, one line says that money of the prosthesis part is there already, so that nobody takes it twice; '' = there is none */
function prosthesisMoneyNote(j) { const x = (((j || {}).bal || {}).split) || {}, n = ((j || {}).pays || []).filter(p => isProsthesisPay(p) && p.st !== 'del' && p.st !== 'bounce').length, over = Number(x.over) || 0;
  return [n ? `${formatNumber(n)} دریافتی برای پروتز ثبت شده است` : (Number(x.pGot) || 0) > over ? 'برای پروتز پول دریافت شده است' : '', prosthesisOverText(x)].filter(Boolean).join('؛ ') }
const buildProsthesisMoneyButtonHtml = (attr, open) => `<button type="button" class="btn sm ghost" ${attr} aria-expanded="${!!open}">علی‌الحساب پارت پروتز</button>`;
const buildProsthesisNoteHtml = j => { const t = prosthesisMoneyNote(j); return t ? `<p class="note prosnote">${t}.</p>` : '' };
/* the button of a file (before the impression, for reception), closed with its line */
function buildProsthesisMoneyOptionHtml(j) { const k = getProsthesisMoneyState(j); if (currentRole !== 'staff' || !['open', 'closed'].includes(k)) return ''; return `<div class="prosopt">${buildProsthesisMoneyButtonHtml(`data-prosmoney="${esc(j.id)}"`, k === 'open')}${k === 'closed' ? buildProsthesisNoteHtml(j) : ''}</div>` }
/* the figures of the prosthesis part in one line */
const prosthesisMoneyText = (x, named /* what is left of it is told beside it already */) => `هزینه ${formatNumber(x.P)} · دریافتی ${formatNumber(x.pGot)}${named ? '' : ` · مانده ${formatNumber(Math.max(0, x.pRest))}`} تومان`;
/* the agreed plan and the surgery difference in «سیر درمان»: the surgery part for reception, with the prosthesis part named apart once it is open or due */
function agreedPlanAmountText(j) { const T = 'جمع ' + formatNumber(Number(j.total) || 0) + ' تومان', k = getProsthesisMoneyState(j); if (currentRole !== 'staff' || !k) return T; const x = splitPlanTotalByPart(j); return `پارت جراحی ${formatNumber(x.S)} تومان` + (k === 'closed' ? '' : ` · پارت پروتز ${formatNumber(x.P)} تومان`) }
function surgeryDifferenceTimelineText(j) { const n = v => (v > 0 ? '+' : '−') + formatNumber(Math.abs(v)), all = Number(j.surg.diff) || 0, s = currentRole === 'staff' && getProsthesisMoneyState(j) ? surgeryShareOfDifference(j) : null; if (!s) return 'اختلاف هزینه ' + n(all);
  return [s.diff ? 'اختلاف هزینه‌ی جراحی ' + n(s.diff) : '', s.pros ? `هزینه‌ی پروتز ${s.diff ? 'هم ' : ''}عوض شده` + (isProsthesisMoneyHidden(j) ? '' : ' ' + n(s.pros)) : ''].filter(Boolean).join(' · ') }
/* every open place of this file is drawn again; what is typed in the forms stays */
function switchProsthesisMoney(id) { const on = !openedProsthesisMoney.has(id), seen = s => { const e = $(s); return !!e && !e.hidden }; if (on) openedProsthesisMoney.add(id); else openedProsthesisMoney.delete(id);
  const file = currentPatientFile && currentPatientFile.id === id ? currentPatientFile : null;
  if (file && seen('pfSheet') && !file.sess) { if ($('py_amount')) readPaymentForm(); if ($('ic_total')) readInstallmentForm(); if (!on) { if (paymentFormState.part === 'p') paymentFormState.part = 's'; if (installmentCalculator.part === 'p') installmentCalculator.part = 's' } renderFile() }
  if (surgeryReceipts && surgeryReceipts.id === id && surgeryReceipts.j && seen('srcSheet')) drawSurgeryReceipts(buildSurgeryReceiptsHtml(surgeryReceipts.j));
  if (file && chequePlanState && seen('cqSheet')) renderChequePlan();
  if (finishedSurgery && finishedSurgery.rec.id === id && seen('sgDone')) redrawSettlementDifference();
  if (file && seen('m54ClSh')) renderOpenMoneyBeforeClose() }
__onReady(() => { document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-prosmoney]'); if (!t) return; const id = t.dataset.prosmoney, box = t.closest('.sheet'); switchProsthesisMoney(id);
  const b = [...document.querySelectorAll('[data-prosmoney]')].filter(x => x.offsetParent), n = b.find(x => box && box.contains(x)); if (n) n.focus({ preventScroll: true }) }) });
