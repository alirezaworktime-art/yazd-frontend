/* e, f) surgery day: loan fixture when the store is empty; early failure with / without a second fixture; re-implant pricing */
const implantLoanAndFailure = { loan: false, rep: 1 };
function updateLoanAndFailureFields() { const st = $('impStock'); if (st) { let w = $('ex1LoanW'); if (!w) { st.insertAdjacentHTML('afterend', `<label class="pwshow" id="ex1LoanW" hidden><input type="checkbox" id="ex1_loan"> از انبار کلینیک نیست (فیکسچر امانی یا شخصی پزشک؛ از موجودی کم نمی‌شود)</label><div id="ex1RepW" class="ex1rep" hidden><small>فیل اولیه: همان جلسه دوباره کاشته شد؟</small><div class="seg" role="group"><button type="button" data-ex1rep="1" aria-pressed="true">بله، فیکسچر دوم کاشته شد</button><button type="button" data-ex1rep="0" aria-pressed="false">نه، برداشته شد (بدون انکاوری)</button></div></div>`); w = $('ex1LoanW') }
  const empty = !st.hidden && /موجود نیست/.test(st.textContent || ''); w.hidden = !empty && !implantLoanAndFailure.loan; $('ex1_loan').checked = !!implantLoanAndFailure.loan; if (!empty && !implantLoanAndFailure.loan) $('ex1_loan').checked = false;
  $('ex1RepW').hidden = selectedImplantReason !== 'fail'; bindFailureChoiceButtons(); document.querySelectorAll('#ex1RepW [data-ex1rep]').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.ex1rep) === Number(implantLoanAndFailure.rep)))) }
  try { ui_oneToothTwoFixtures() } catch (e) { } }

function showLoanAndFailureOfImplant(k){try { const m = (surgeryDay && surgeryDay.imp[k]) || {}; implantLoanAndFailure.loan = m.src === 'loan'; implantLoanAndFailure.rep = m.rep === undefined ? 1 : Number(m.rep); updateLoanAndFailureFields() } catch (e) { }}

function bindFailureChoiceButtons() { document.querySelectorAll('#ex1RepW [data-ex1rep]').forEach(b => { b.onclick = () => { implantLoanAndFailure.rep = Number(b.dataset.ex1rep); updateLoanAndFailureFields() } }) }
__onReady(()=>{document.addEventListener('change', e => { if (e.target && e.target.id === 'ex1_loan') implantLoanAndFailure.loan = e.target.checked });});
function saveLoanAndFailureOfImplant(){try { if (surgeryDay && $('impSheet').hidden && surgeryDay.imp[editedImplantTooth]) { const m = surgeryDay.imp[editedImplantTooth]; if (implantLoanAndFailure.loan) m.src = 'loan'; else delete m.src; if (m.rs === 'fail') m.rep = implantLoanAndFailure.rep ? 1 : 0; else delete m.rep; renderImps() } } catch (e) { }}

const buildLoanAndFailureText = m => (m && m.rs === 'fail' ? (Number(m.rep) ? ' · فیکسچر دوم کاشته شد' : ' · برداشته شد، کاشت دوباره بعداً') : '') + (m && m.src === 'loan' ? ' · امانی/شخصی' : '');
function tagLoanAndFailedImplants(){try { document.querySelectorAll('#sgImps [data-impedit]').forEach(b => { const m = surgeryDay && surgeryDay.imp[b.dataset.impedit]; const t = buildLoanAndFailureText(m); if (t && m && m.b && m.d && m.l) b.insertAdjacentHTML('beforeend', '<small class="ex1tag">' + esc(t) + '</small>') }) } catch (e) { }}
