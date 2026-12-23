/* 3 */
let prosthesisPaymentClickedAt = 0;

/* 4 */
__onReady(()=>{window.addEventListener('click', e => { if (e.target.closest && e.target.closest('[data-m10pp]')) prosthesisPaymentClickedAt = Date.now() }, true);});
/* the prosthesis-remainder button (data-m10pp) on appointment cards is in apptCard (appointments/appointments-calendar.js) */
/* 5 */
let selectedProsthesisDoctor = '';
const listProsthesisDoctorChoices = () => listDecisionDoctors();
function pickProsthesisDoctor() { const L = listProsthesisDoctorChoices(); if (selectedProsthesisDoctor && L.includes(selectedProsthesisDoctor)) return selectedProsthesisDoctor; let v = ''; try { v = localStorage.getItem('implantM10PDoc') || '' } catch (e) { } selectedProsthesisDoctor = L.includes(v) ? v : (L.includes(getDefaultProsthesisDoctor()) ? getDefaultProsthesisDoctor() : (L[0] || '')); return selectedProsthesisDoctor }
function renderProsthesisDoctorBar() { const sh = $('pfSheet'); if (!sh || sh.hidden) return; const w = sh.querySelector('[data-l5w]'); if (!w || sh.querySelector('#m10Doc')) return; const box = w.closest('.chips') || w.parentElement; const cur = pickProsthesisDoctor();
  box.insertAdjacentHTML('afterend', `<div class="m10doc" id="m10Doc"><span>پزشک این جلسه (سهم پزشک به نام او ثبت می‌شود)</span><div class="chips">${listProsthesisDoctorChoices().map(n => `<button type="button" class="chip" data-m10doc="${esc(n)}" aria-pressed="${n === cur}">${esc(n)}</button>`).join('')}</div></div>`) }
__onReady(()=>{try { new MutationObserver(() => { try { renderProsthesisDoctorBar() } catch (e) { } }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] }) } catch (e) { }
document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-m10doc]'); if (!t) return; e.preventDefault(); e.stopImmediatePropagation(); selectedProsthesisDoctor = t.dataset.m10doc; try { localStorage.setItem('implantM10PDoc', selectedProsthesisDoctor) } catch (x) { } document.querySelectorAll('[data-m10doc]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.m10doc === selectedProsthesisDoctor))) }, true);});
function addProsthesisSessionDoctor(act, body) { try { if (act === 'prosSess' && body && $('m10Doc')) { const d = pickProsthesisDoctor(); if (d) body.by = d } } catch (e) { } }
