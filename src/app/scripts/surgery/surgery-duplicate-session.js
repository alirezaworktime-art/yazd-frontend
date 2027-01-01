/* ---------- owner, 2026-12-14: a surgery session recorded twice by mistake.
   (1) surgery day: the server refuses a second session like the last one on the same day (same implant teeth) until it is confirmed here;
   (2) patient file, manager: «حذف جلسه‌ی تکراری» removes the last session with a reason — fixtures back to the store, follow-ups and the surgery
       amount as before that session; payments are not touched. ---------- */
const DUPLICATE_SESSION_PATTERN = /احتمالاً دوباره ثبت می‌شود/;
/* also asked by the device queue for a session saved offline (surgery-offline-session-queue.js) */
function askDuplicateSession(m) { return confirmDialog((m || '') + ' اگر واقعاً جلسه‌ی تازه‌ای است ثبت کنید؛ اگر همان جلسه است «انصراف» را بزنید.', 'جلسه‌ی تازه است، ثبت شود', false, 'جلسه‌ی تکراری؟') }
async function confirmDuplicateSurgerySession(action, payload, opt, next) {
  if (action !== 'surgSave' || !payload || payload.dupOk) return next(action, payload, opt);
  try { return await next(action, payload, opt) } catch (e) {
    if (!DUPLICATE_SESSION_PATTERN.test((e && e.message) || '')) throw e;
    const ok = await askDuplicateSession(e.message);
    if (!ok) throw new Error('ثبت نشد: همین جلسه امروز ثبت شده بود.');
    return next(action, Object.assign({}, payload, { dupOk: 1, sendId: uuid() }), opt) } }

/* the surgery amount without the last session, as the page prices it (the recorded amount moves by the difference of the two prices) and the prosthesis share in it (prs),
   the sessions it was worked out from (seen), and the amount and share of all of them (all, prsAll): when an earlier session was corrected the discounts of the sessions left
   are known only to the page; the server takes them when «all» is the recorded amount (amountOfSessionsLeft) */
function amountWithoutLastSession(id, j) { const exact = countedExact(j.data); try { const r = fromDoc(id, j.data || {}), sg = j.surg || {}, S = sg.sessions || [], f = L => { const a0 = surgActual(r, L), prs = surgeryProsthesisShare(r, surgActual.pr); return { a: surgeryNetAfterCashDiscount(r, a0), prs } }, all = f(S), left = f(S.slice(0, -1));
  return sg.actual == null || sg.actual === '' ? { exact } : { exact, actual: Math.max(0, Number(sg.actual) + left.a - all.a), all: all.a, prs: left.prs, prsAll: all.prs, seen: { a: Number(sg.actual), s: surgerySessionMarks(S) } } } catch (e) { console.error('amount without the last session', e); return { exact } } }
/* manager: the button in the patient file (beside «اصلاح جلسه‌ی جراحی») */
function addDeleteDuplicateSessionButton() { if (currentRole === 'manager' && currentPatientFile && currentPatientFile.j) { const sg = currentPatientFile.j.surg || {}, S = sg.sessions || [], a = $('pfActs');
  if (S.length >= 2 && !sg.arc && a && !a.querySelector('[data-td1drop]')) { const f = a.querySelector('[data-m43bfix]') || a.querySelector('#pfClose'), h = `<button class="btn sm ghost danger" type="button" data-td1drop="${esc(currentPatientFile.id)}" data-n="${S.length}">حذف جلسه‌ی تکراری</button>`;
    if (f) f.insertAdjacentHTML(f.id === 'pfClose' ? 'beforebegin' : 'afterend', h); else a.insertAdjacentHTML('beforeend', h) } } }

__onReady(()=>{document.addEventListener('click', async e => { const t = e.target.closest && e.target.closest('[data-td1drop]'); if (!t || t.disabled) return; e.preventDefault();
  const id = t.dataset.td1drop, n = Number(t.dataset.n) || 0, S = ((currentPatientFile && currentPatientFile.j && currentPatientFile.j.surg) || {}).sessions || [], L = S[n - 1] || {}, P = S[n - 2] || {};
  const day = x => { try { return x.jalali || formatJalaliDateTime(x.at) } catch (er) { return '' } };
  const why = await promptDialog(`دلیل حذف جلسه‌ی ${formatNumber(n)} (آخرین جلسه، ${day(L)}؛ جلسه‌ی قبل: ${day(P)}):`, '', 'text', 'ادامه', 'حذف جلسه‌ی تکراری'); if (why === null) return;
  if (!String(why).trim()) { alertMsg('دلیل حذف را بنویسید.'); return }
  if (!(await confirmDialog(`جلسه‌ی ${formatNumber(n)} جراحی حذف شود؟ فیکسچرهای آن به انبار برمی‌گردد و پیگیری‌ها و مبلغ جراحی مثل قبل از این جلسه می‌شود. پرداخت‌ها دست نمی‌خورد.`, 'حذف جلسه', true))) return;
  t.disabled = true; try { const r = await api('surgDrop', { id, n, cnt: 4 /* prices the sessions as surgSave */, ...amountWithoutLastSession(id, currentPatientFile.j), why: String(why).trim(), by: (typeof currentUserName !== 'undefined' && currentUserName) || 'مدیر', sendId: uuid() }); toast('جلسه‌ی ' + formatNumber(n) + ' جراحی حذف شد.'); try { await openFile(id) } catch (er) { } if (r.warn) askDialog({title:'حسابداری را بررسی کنید',msg:r.warn,ok:'متوجه شدم',cancel:'بستن'}) }
  catch (er) { alertMsg('حذف نشد: ' + er.message) } finally { t.disabled = false } });});
