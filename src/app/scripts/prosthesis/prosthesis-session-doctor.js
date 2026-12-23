/* 3 */
let M10PP = 0;

/* 4 */
__onReady(()=>{window.addEventListener('click', e => { if (e.target.closest && e.target.closest('[data-m10pp]')) M10PP = Date.now() }, true);});
/* the prosthesis-remainder button (data-m10pp) on appointment cards is in apptCard (appointments/appointments-calendar.js) */
/* 5 */
let M10D = '';
const m10Docs = () => f7cDocs();
function pickProsthesisDoctor() { const L = m10Docs(); if (M10D && L.includes(M10D)) return M10D; let v = ''; try { v = localStorage.getItem('implantM10PDoc') || '' } catch (e) { } M10D = L.includes(v) ? v : (L.includes(PROSDOC()) ? PROSDOC() : (L[0] || '')); return M10D }
function renderProsthesisDoctorBar() { const sh = $('pfSheet'); if (!sh || sh.hidden) return; const w = sh.querySelector('[data-l5w]'); if (!w || sh.querySelector('#m10Doc')) return; const box = w.closest('.chips') || w.parentElement; const cur = pickProsthesisDoctor();
  box.insertAdjacentHTML('afterend', `<div class="m10doc" id="m10Doc"><span>پزشک این جلسه (سهم پزشک به نام او ثبت می‌شود)</span><div class="chips">${m10Docs().map(n => `<button type="button" class="chip" data-m10doc="${esc(n)}" aria-pressed="${n === cur}">${esc(n)}</button>`).join('')}</div></div>`) }
__onReady(()=>{try { new MutationObserver(() => { try { renderProsthesisDoctorBar() } catch (e) { } }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] }) } catch (e) { }
document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-m10doc]'); if (!t) return; e.preventDefault(); e.stopImmediatePropagation(); M10D = t.dataset.m10doc; try { localStorage.setItem('implantM10PDoc', M10D) } catch (x) { } document.querySelectorAll('[data-m10doc]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.m10doc === M10D))) }, true);});
function addProsthesisSessionDoctor(act, body) { try { if (act === 'prosSess' && body && $('m10Doc')) { const d = pickProsthesisDoctor(); if (d) body.by = d } } catch (e) { } }
