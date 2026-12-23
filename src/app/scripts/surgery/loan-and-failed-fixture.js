/* e, f) surgery day: loan fixture when the store is empty; early failure with / without a second fixture; re-implant pricing */
const EX1_IMP = { loan: false, rep: 1 };
function ex1ImpUI() { const st = $('impStock'); if (st) { let w = $('ex1LoanW'); if (!w) { st.insertAdjacentHTML('afterend', `<label class="pwshow" id="ex1LoanW" hidden><input type="checkbox" id="ex1_loan"> از انبار کلینیک نیست (فیکسچر امانی یا شخصی پزشک؛ از موجودی کم نمی‌شود)</label><div id="ex1RepW" class="ex1rep" hidden><small>فیل اولیه: همان جلسه دوباره کاشته شد؟</small><div class="seg" role="group"><button type="button" data-ex1rep="1" aria-pressed="true">بله، فیکسچر دوم کاشته شد</button><button type="button" data-ex1rep="0" aria-pressed="false">نه، برداشته شد (بدون انکاوری)</button></div></div>`); w = $('ex1LoanW') }
  const empty = !st.hidden && /موجود نیست/.test(st.textContent || ''); w.hidden = !empty && !EX1_IMP.loan; $('ex1_loan').checked = !!EX1_IMP.loan; if (!empty && !EX1_IMP.loan) $('ex1_loan').checked = false;
  $('ex1RepW').hidden = IMPRS !== 'fail'; ex1Bind(); document.querySelectorAll('#ex1RepW [data-ex1rep]').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.ex1rep) === Number(EX1_IMP.rep)))) }
  try { ui_oneToothTwoFixtures() } catch (e) { } }

function showLoanAndFailureOfImplant(k){try { const m = (SURG && SURG.imp[k]) || {}; EX1_IMP.loan = m.src === 'loan'; EX1_IMP.rep = m.rep === undefined ? 1 : Number(m.rep); ex1ImpUI() } catch (e) { }}

function ex1Bind() { document.querySelectorAll('#ex1RepW [data-ex1rep]').forEach(b => { b.onclick = () => { EX1_IMP.rep = Number(b.dataset.ex1rep); ex1ImpUI() } }) }
__onReady(()=>{document.addEventListener('change', e => { if (e.target && e.target.id === 'ex1_loan') EX1_IMP.loan = e.target.checked });});
function saveLoanAndFailureOfImplant(){try { if (SURG && $('impSheet').hidden && SURG.imp[IMPK]) { const m = SURG.imp[IMPK]; if (EX1_IMP.loan) m.src = 'loan'; else delete m.src; if (m.rs === 'fail') m.rep = EX1_IMP.rep ? 1 : 0; else delete m.rep; renderImps() } } catch (e) { }}

const ex1ImpTag = m => (m && m.rs === 'fail' ? (Number(m.rep) ? ' · فیکسچر دوم کاشته شد' : ' · برداشته شد، کاشت دوباره بعداً') : '') + (m && m.src === 'loan' ? ' · امانی/شخصی' : '');
function tagLoanAndFailedImplants(){try { document.querySelectorAll('#sgImps [data-impedit]').forEach(b => { const m = SURG && SURG.imp[b.dataset.impedit]; const t = ex1ImpTag(m); if (t && m && m.b && m.d && m.l) b.insertAdjacentHTML('beforeend', '<small class="ex1tag">' + esc(t) + '</small>') }) } catch (e) { }}
