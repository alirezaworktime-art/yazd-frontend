/* ---------- owner, 2026-12-12: cheques «ثبت‌نشده» / «برگشتی» and an alarm when the patient comes ----------
   A waiting cheque can be marked «ثبت‌نشده» in the patient file (and unmarked when registered); «برگشت خورد» is
   the existing state. Until cleared: a red badge on every reception card of that patient, a banner at the top of the patient file, and a warning
   when the patient comes (appointment «انجام شد», send to the doctor, a new treatment period). */
let chequeAlarms = {};
/* the cheques of the alarm, those of the prosthesis part by that name; closed: without their amount (reception, before «علی‌الحساب پارت پروتز» is pressed: finance/prosthesis-money-option.js) */
const buildChequeAlarmText = (x, closed) => [[x.b, x.bs, x.bp || 0, x.bps || 0, 'چک برگشتی'], [x.u, x.us, x.up || 0, x.ups || 0, 'چک ثبت‌نشده']].flatMap(([n, s, pn, ps, t]) => [n > pn ? `${formatNumber(n - pn)} ${t}${pn ? ' بابت جراحی' : ''} (${formatNumber(s - ps)} تومان)` : '', pn ? `${formatNumber(pn)} ${t} بابت پروتز${closed ? '' : ` (${formatNumber(ps)} تومان)`}` : '']).filter(Boolean).join(' و ');
function readChequeAlarms(j) { try { if (j && !j.same && j.items) { chequeAlarms = j.cl15Chq || {}; setTimeout(renderReceptionChequeBadges, 150) } } catch (e) { } }

/* reception cards: the same way the balance badges find the patient of a card (data-* = the plan / its task / its appointment) */
function renderReceptionChequeBadges() { if (currentRole !== 'staff') return; const root = $('viewRecep'); if (!root) return; const I = {};
  Object.keys(chequeAlarms).forEach(id => I[id] = id);
  try { (receptionTasks || []).forEach(t => { if (t && t.id && t.plan && chequeAlarms[t.plan]) I[t.id] = t.plan }) } catch (e) { }
  try { (queueAppointments || []).forEach(a => { if (a && a.id && a.plan && chequeAlarms[a.plan]) I[a.id] = a.plan }) } catch (e) { }
  root.querySelectorAll('.item').forEach(it => { const nm = it.querySelector('.nm'); if (!nm) return; let pid = '';
    const look = el => { const A = el.attributes; for (let i = 0; i < A.length; i++) { const p = I[A[i].value]; if (p && A[i].name.startsWith('data-')) { pid = p; return true } } return false };
    if (!look(it)) { for (const el of it.querySelectorAll('*')) { if (look(el)) break } }
    const x = pid && chequeAlarms[pid], key = x ? x.b + '|' + x.u : '', old = it.querySelector('.cl15cb');
    if (old && old.dataset.k === key) return; if (old) old.remove(); if (!x || !(x.b || x.u)) return;
    nm.insertAdjacentHTML('afterend', `<span class="cl15cb" data-k="${key}" title="${esc(buildChequeAlarmText(x, 1))}">⚠ ${x.b ? 'چک برگشتی' : 'چک ثبت‌نشده'}${x.b && x.u ? ' + ثبت‌نشده' : ''}</span>`) }) }

/* patient file: «ثبت‌نشده» on every waiting cheque + the banner */

async function loadPatientChequeAlarm() { if (!currentPatientFile || !currentPatientFile.id) return; const id = currentPatientFile.id; let j; try { j = await api('cl15ChqGet', { plan: id }, { prio: 'bg' }) } catch (e) { return } if (!currentPatientFile || currentPatientFile.id !== id) return;
  const on = new Set(j.ids || []); document.querySelectorAll('[data-cl15u]').forEach(b => { const v = on.has(b.dataset.cl15u); b.setAttribute('aria-pressed', String(v)); b.textContent = v ? 'ثبت شد (برداشتن هشدار)' : 'ثبت‌نشده';
    const row = b.closest('.prow'), pill = row && row.querySelector('.pill'); if (pill) { const o = row.querySelector('.cl15up'); if (v && !o) pill.insertAdjacentHTML('afterend', '<span class="pill bad cl15up">ثبت‌نشده</span>'); if (!v && o) o.remove() } });
  showChequeAlarmBanner(j.alarm) }
function showChequeAlarmBanner(x) { const body = $('pfBody'); if (!body) return; const old = $('cl15CqB'); if (old) old.remove(); if (!x || !(x.b || x.u)) return;
  body.insertAdjacentHTML('afterbegin', `<div class="banner cl15cqb" id="cl15CqB">⚠ این بیمار ${esc(buildChequeAlarmText(x, isProsthesisMoneyHidden((currentPatientFile || {}).j)))} دارد؛ تا تسویه یا ثبت آن پیگیری شود.</div>`) }
function showChequeAlarmOfFile() { if (currentPatientFile && currentPatientFile.id) { const x = chequeAlarms[currentPatientFile.id]; if (x) showChequeAlarmBanner(x); else if (currentRole === 'manager' || currentRole === 'accountant') loadPatientChequeAlarm() } }

__onReady(()=>{document.addEventListener('click', async e => { const b = e.target.closest && e.target.closest('[data-cl15u]'); if (!b) return; e.preventDefault(); const on = b.getAttribute('aria-pressed') !== 'true';
  b.disabled = true; try { await api('cl15ChqMark', { id: b.dataset.cl15u, on: on ? 1 : 0, by: typeof getCurrentUserLabelForNotes === 'function' ? getCurrentUserLabelForNotes() : '' }); toast(on ? 'چک «ثبت‌نشده» علامت خورد؛ هر بار که بیمار بیاید هشدار داده می‌شود.' : 'هشدار چک برداشته شد.'); await loadPatientChequeAlarm(); try { pollQueue(true) } catch (x) { } }
  catch (err) { toast(err.message || 'انجام نشد.', true) } finally { b.disabled = false } });});
/* the patient came: the server answers with cl15Chq */
function warnAboutPatientCheques(j) { try { if ((currentRole === 'staff' || currentRole === 'consultant') && j && j.ok !== false && j.cl15Chq && (j.cl15Chq.b || j.cl15Chq.u)) { const x = j.cl15Chq;
  setTimeout(() => { try { askDialog({ title: 'هشدار چک بیمار', msg: 'این بیمار ' + buildChequeAlarmText(x, currentRole === 'staff') + ' دارد. همین حالا با بیمار پیگیری کنید.', ok: 'متوجه شدم', cancel: 'بستن' }) } catch (e) { alert('این بیمار ' + buildChequeAlarmText(x, currentRole === 'staff') + ' دارد.') } }, 50) } } catch (e) { } }
