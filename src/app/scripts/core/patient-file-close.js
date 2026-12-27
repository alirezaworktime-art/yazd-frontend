/* only the «بستن پرونده» banner and the close / open button */
function renderFileCloseCard() { const B = $('pfBody'); if (!B || !currentPatientFile || !currentPatientFile.j || currentPatientFile.sess) return; const D = patientExtraDetails.c[currentPatientFile.id]; const old = $('m54Card'); if (old) old.remove(); if (!D) return;
  const c = D.c; if (!c && !canCloseFile()) return;
  B.insertAdjacentHTML('afterbegin', `<div class="m54card" id="m54Card">${c ? `<div class="m54cl">پرونده بسته شده است: ${esc(c.why || '')}${c.note ? ' — ' + esc(c.note) : ''}${c.by ? ' · ' + esc(c.by) : ''}</div>` : ''}${canCloseFile() ? `<div class="btns">${c ? '<button type="button" class="btn sm" id="m54Open">باز کردن دوباره‌ی پرونده</button>' : '<button type="button" class="btn sm ghost" id="m54CloseB">بستن پرونده</button>'}</div>` : ''}</div>`) }

/* before a file is closed, what is still open in money (waiting / bounced cheques, open refund, debt) is shown — a warning, not a refusal */
/* the answer of the last check, kept for «علی‌الحساب پارت پروتز»: { id, w, err } */
let openMoneyBeforeClose = null;
const formatTomanAmount = n => formatNumber(n) + ' تومان';
async function warnBeforeFileClose(id) { const w0 = $('m54ClW'), go = $('m54CloseGo'); let w = null, err = '';
  try { const j = await api('m54Close', { id, op: 'check' }, { timeout: 15000 }); w = j.w || null } catch (e) { err = e.message || '' }
  const s = $('m54ClSh'), W = $('m54ClW'); if (!s || s.hidden || !currentPatientFile || currentPatientFile.id !== id || W !== w0) return;
  openMoneyBeforeClose = { id, w, err }; renderOpenMoneyBeforeClose(); if (go) go.disabled = false }
function renderOpenMoneyBeforeClose() { const W = $('m54ClW'), file = currentPatientFile; if (!W || !file || !openMoneyBeforeClose || openMoneyBeforeClose.id !== file.id) return; const { w, err } = openMoneyBeforeClose, closed = isProsthesisMoneyHidden(file.j);
  /* the cheques of each part on a line of their own; the amount of the prosthesis cheques only when that money is shown */
  const cheques = (t, n, s, pn, ps) => [n > pn ? formatNumber(n - pn) + t + (pn ? ' پارت جراحی' : '') + ' (' + formatTomanAmount(s - ps) + ')' : '', pn ? formatNumber(pn) + t + ' پارت پروتز' + (closed ? '' : ' (' + formatTomanAmount(ps) + ')') : ''];
  const L = w ? [...cheques(' چک در انتظار وصول', w.chq, w.chqS, w.chqP || 0, w.chqPS || 0), ...cheques(' چک برگشتی', w.bnc, w.bncS, w.bncP || 0, w.bncPS || 0), w.rfd ? 'استرداد پرداخت‌نشده (' + formatTomanAmount(w.rfdS) + ')' : '', w.debt ? 'بدهی بیمار: ' + formatTomanAmount(w.debt) : '', w.pros ? closed ? 'پارت پروتز هم مانده دارد (جدا، هنوز بدهی نیست)' : 'مانده‌ی پارت پروتز (جدا، هنوز بدهی نیست): ' + formatTomanAmount(w.pros) : ''].filter(Boolean) : [];
  if (!w) { W.className = 'm54w on'; W.textContent = 'حساب بیمار بررسی نشد' + (err ? ' (' + err + ')' : '') + '؛ پیش از بستن، چک‌ها، استرداد و بدهی را در پرونده ببینید.' }
  else if (L.length) { W.className = 'm54w on'; W.innerHTML = '<b>⚠ این بیمار هنوز حساب باز دارد:</b><ul>' + L.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>بستن پرونده این‌ها را پاک نمی‌کند؛ پیگیری‌شان در کارتابل‌ها می‌ماند.' + (w.pros || w.chqP || w.bncP ? buildProsthesisMoneyOptionHtml(file.j) : '') }
  else { W.className = 'm54w ok'; W.textContent = 'چک باز، استرداد یا بدهی ندارد.' } }
