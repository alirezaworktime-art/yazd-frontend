/* only the «بستن پرونده» banner and the close / open button */
function m54Card() { const B = $('pfBody'); if (!B || !PF || !PF.j || PF.sess) return; const D = M54.c[PF.id]; const old = $('m54Card'); if (old) old.remove(); if (!D) return;
  const c = D.c; if (!c && !m54Can()) return;
  B.insertAdjacentHTML('afterbegin', `<div class="m54card" id="m54Card">${c ? `<div class="m54cl">پرونده بسته شده است: ${esc(c.why || '')}${c.note ? ' — ' + esc(c.note) : ''}${c.by ? ' · ' + esc(c.by) : ''}</div>` : ''}${m54Can() ? `<div class="btns">${c ? '<button type="button" class="btn sm" id="m54Open">باز کردن دوباره‌ی پرونده</button>' : '<button type="button" class="btn sm ghost" id="m54CloseB">بستن پرونده</button>'}</div>` : ''}</div>`) }

/* audit2 #10: before a file is closed, what is still open in money (waiting / bounced cheques, open refund, debt) is shown — a warning, not a refusal */
const m54T = n => fa(n) + ' تومان';
async function warnBeforeFileClose(id) { const w0 = $('m54ClW'), go = $('m54CloseGo'); let w = null, err = '';
  try { const j = await api('m54Close', { id, op: 'check' }, { timeout: 15000 }); w = j.w || null } catch (e) { err = e.message || '' }
  const s = $('m54ClSh'), W = $('m54ClW'); if (!s || s.hidden || !PF || PF.id !== id || W !== w0) return;
  const L = w ? [w.chq ? fa(w.chq) + ' چک در انتظار وصول (' + m54T(w.chqS) + ')' : '', w.bnc ? fa(w.bnc) + ' چک برگشتی (' + m54T(w.bncS) + ')' : '', w.rfd ? 'استرداد پرداخت‌نشده (' + m54T(w.rfdS) + ')' : '', w.debt ? 'بدهی بیمار: ' + m54T(w.debt) : ''].filter(Boolean) : [];
  if (!w) { W.className = 'm54w on'; W.textContent = 'حساب بیمار بررسی نشد' + (err ? ' (' + err + ')' : '') + '؛ پیش از بستن، چک‌ها، استرداد و بدهی را در پرونده ببینید.' }
  else if (L.length) { W.className = 'm54w on'; W.innerHTML = '<b>⚠ این بیمار هنوز حساب باز دارد:</b><ul>' + L.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>بستن پرونده این‌ها را پاک نمی‌کند؛ پیگیری‌شان در کارتابل‌ها می‌ماند.' }
  else { W.className = 'm54w ok'; W.textContent = 'چک باز، استرداد یا بدهی ندارد.' }
  if (go) go.disabled = false }
