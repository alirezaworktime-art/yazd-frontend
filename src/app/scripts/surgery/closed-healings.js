/* ---------- the uncovery day: on which teeth a healing was closed (owner, 2026-12-25) ----------
   The tooth chart of the visit's «ثبت انجام» sheet and of the patient file («هیلینگ‌های بسته‌شده»), where the doctor, the assistant, reception, the consultant or the manager
   raises or lowers the number by marking teeth, also on a later day. The server says the state of each base (uncb: due / healed / none / failed / done) and pays the doctor's
   share «بستن هیلینگ» by the marked teeth; the patient owes nothing for this day, he paid the uncovery with the surgery. */
const closedHealings = { bases: {}, teeth: [], hand: [], day: '', none: false, ready: false };
const CLOSED_HEALING_EDITORS = ['doctor', 'surgery', 'staff', 'consultant', 'manager'];
/* the bases of a file for a day: own = the teeth recorded on that day (they can be unmarked), teeth = marked at the start */
function startClosedHealings(bases, teeth, day) { Object.assign(closedHealings, { bases: bases || {}, teeth: teeth.slice(), hand: [], day: day || '', none: false, ready: true }) }
const healingBasesByState = (...st) => Object.keys(closedHealings.bases).filter(k => st.includes(closedHealings.bases[k].st) && !(closedHealings.day && closedHealings.bases[k].day === closedHealings.day));
/* why a tooth cannot be marked ('' = it can) */
function closedHealingLock(k) { const b = closedHealings.bases[k]; if (!b) return 'ایمپلنت ندارد'; if (closedHealings.day && b.day === closedHealings.day) return ''; if (b.st === 'failed' || implantFailure.teeth.includes(k)) return 'ناموفق؛ هیلینگ و سهم ندارد';
  return b.st === 'done' ? 'هیلینگ آن قبلاً ثبت شده' + (b.day ? ' (' + formatJalaliDay(b.day) + ')' : '') : '' }
/* the chart, the number and what each locked or special base is (a phone shows no tooltip) */
function closedHealingsPickerHtml() { const T = closedHealings.teeth, own = closedHealings.day, line = (lbl, L) => L.length ? `<li><b>${lbl}:</b> ${esc(toothTxt(L))}</li>` : '';
  return toothPickChartHTML('clht', k => T.includes(k), k => ({ off: closedHealingLock(k), cls: closedHealings.bases[k] ? 'base' : '', title: ['healed', 'none'].includes((closedHealings.bases[k] || {}).st) ? 'روز جراحی هیلینگ بسته شده' : '' })) +
    `<p class="clhn" aria-live="polite">${T.length ? `<b>${formatNumber(T.length)}</b> هیلینگ بسته شد — ${esc(toothTxt(T))}` : own ? 'هیچ هیلینگی برای این روز ثبت نیست.' : closedHealings.none ? 'هیچ هیلینگی بسته نشد؛ پایه‌ها منتظر آنکاوری می‌مانند.' : isHealingAwaited() || !healingBasesByState('done').length ? 'دندان‌هایی که هیلینگ بسته شد را بزنید.' : 'هیلینگ‌ها قبلاً ثبت شده و پایه‌ی دیگری منتظر نیست؛ «ثبت» را بزنید.'}</p>` +
    `<ul class="clhl">${line('منتظر هیلینگ', healingBasesByState('due').filter(k => !T.includes(k) && !implantFailure.teeth.includes(k)))}${line('روز جراحی هیلینگ بسته شده', healingBasesByState('healed'))}${line('بدون کاور و هیلینگ', healingBasesByState('none'))}${line('قبلاً ثبت شده', healingBasesByState('done'))}${line('ناموفق', [...new Set(healingBasesByState('failed').concat(implantFailure.teeth))])}</ul>` }
function drawClosedHealings() { const b = $('clhPick'); if (b) b.innerHTML = closedHealingsPickerHtml(); const n = $('clhNone'); if (n) n.setAttribute('aria-pressed', String(closedHealings.none)) }
async function toggleClosedHealing(k) { const T = closedHealings.teeth, i = T.indexOf(k), b = closedHealings.bases[k] || {}, own = closedHealings.day && b.day === closedHealings.day;
  if (i >= 0) { T.splice(i, 1); closedHealings.hand = closedHealings.hand.filter(x => x !== k) }
  else { if (!own && ['healed', 'none'].includes(b.st)) { const y = await askDialog({ title: 'ثبت هیلینگ برای دندان ' + toothTxt([k]), msg: (b.st === 'healed' ? 'روز جراحی روی این پایه هیلینگ بسته شده است.' : 'این پایه روز جراحی بدون کاور و هیلینگ ثبت شده است.') + ' امروز هم هیلینگ بسته شد؟ نام شما در تاریخچه می‌ماند و سهم پزشک حساب می‌شود.', ok: 'بله، بسته شد' }); if (!y || closedHealingLock(k)) return; if (!closedHealings.hand.includes(k)) closedHealings.hand.push(k) }
    if (!T.includes(k)) T.push(k); closedHealings.none = false }
  T.sort(); drawClosedHealings() }
/* a base marked as failed in the same sheet leaves the closed healings; unmarked again, it comes back when it was waiting */
function followFailedBase(k, failed) { if (!closedHealings.ready || !$('clhPick')) return; closedHealings.teeth = closedHealings.teeth.filter(x => x !== k); closedHealings.hand = closedHealings.hand.filter(x => x !== k); if (!failed && (closedHealings.bases[k] || {}).st === 'due' && !closedHealings.none) closedHealings.teeth.push(k); drawClosedHealings() }
/* a base still waits for its healing (one marked as failed in the same sheet does not) */
const isHealingAwaited = () => healingBasesByState('due').some(k => !implantFailure.teeth.includes(k));
/* the fields of the request; throws what is still missing. uncNone = «هیچ‌کدام» was chosen; when every healing was recorded before, the visit ends without it and the treatment goes on */
function closedHealingsRequest() { if (!closedHealings.ready) throw new Error('جدول دندان هنوز باز نشده است؛ چند لحظه صبر کنید یا دوباره باز کنید.'); const T = closedHealings.teeth;
  if (!T.length && !closedHealings.none && isHealingAwaited()) throw new Error('دندان‌هایی که هیلینگ بسته شد را بزنید' + ($('clhNone') ? '، یا «هیچ‌کدام» را انتخاب کنید.' : '. هیلینگی بسته نشد؟ کار را باز نگه دارید: «بستن» و بعد «پیگیری در روز دیگر».'));
  return Object.assign({ unc: T.slice(), uncX: closedHealings.hand.slice(), failT: implantFailure.teeth.slice() }, T.length || !closedHealings.none ? {} : { uncNone: 1 }) }

/* patient file, «سیر درمان»: the healings closed after the surgery, by day, with the button that corrects them */
function showClosedHealingsInFile() { document.querySelectorAll('#pfBody .clhcard').forEach(x => x.remove()); const j = currentPatientFile && currentPatientFile.j; if (!j || currentPatientFile.sess || (currentPatientFile.tab || 'tl') !== 'tl') return;
  const B = j.uncb || {}, K = Object.keys(B), tl = document.querySelector('#pfBody .tl'); if (!K.length || !tl) return; const can = CLOSED_HEALING_EDITORS.includes(currentRole), due = K.filter(k => B[k].st === 'due'), days = [...new Set(K.map(k => B[k].day).filter(Boolean))].sort();
  if (!due.length && !days.length) return;
  tl.insertAdjacentHTML('beforebegin', `<div class="clhcard"><b>هیلینگ‌های بسته‌شده (روز آنکاوری)</b>${days.length ? `<ul>${days.map(d => { const T = K.filter(k => B[k].day === d), by = closedHealingDoctorsText(T, B); return `<li><span>${esc(formatJalaliDay(d))} — ${formatNumber(T.length)} هیلینگ: ${esc(toothTxt(T))}${by ? ' · ' + esc(by) : ''}</span>${can ? `<button type="button" class="btn sm ghost" data-clhday="${esc(d)}">اصلاح</button>` : ''}</li>` }).join('')}</ul>` : '<p class="note">هنوز هیلینگی ثبت نشده است.</p>'}${due.length ? `<p class="note">منتظر هیلینگ: ${esc(toothTxt(due))}</p>` : ''}${can && !days.includes(getTehranDayIso()) ? '<button type="button" class="btn sm ghost" data-clhday="">ثبت هیلینگ بسته‌شده</button>' : ''}</div>`) }
/* who closed them: with two doctors on a day, each with his own teeth */
const isSameDoctorName = (a, b) => normalizePersonName(a) === normalizePersonName(b), distinctDoctorNames = L => L.filter((n, i) => n && L.findIndex(x => isSameDoctorName(x, n)) === i); /* «د.» and «دکتر» are one doctor */
const closedHealingDoctorsText = (T, B) => { const D = distinctDoctorNames(T.map(k => (B[k] || {}).by)); return D.length < 2 ? D.join('') : D.map(d => d + ' (' + toothTxt(T.filter(k => isSameDoctorName((B[k] || {}).by, d))) + ')').join(' · ') };
let closedHealingsFile = null;
/* the sheet of a day: today, a day already recorded or the day of a done uncovering visit */
function openClosedHealingsSheet(day) { const j = currentPatientFile.j, B = j.uncb || {}, today = getTehranDayIso(), D = [...new Set([today].concat(Object.values(B).map(b => b.day), (j.appts || []).filter(a => a.kind === 'uncover' && a.st === 'done').map(a => a.day)).filter(d => d && d <= today))].sort().reverse(), d = day || today;
  const own = Object.keys(B).filter(k => B[k].day === d), by = (own.map(k => B[k].by).find(Boolean)) || ((j.appts || []).find(a => a.kind === 'uncover' && a.day === d && a.doc) || {}).doc || getDefaultSurgeon(), docs = distinctDoctorNames([by, getDefaultSurgeon(), ...listAssistantDoctors()]), nm = currentPatientFile.name || j.name || (((j.data || {}).h) || {}).name || '';
  implantFailure.teeth = []; closedHealingsFile = { id: currentPatientFile.id, was: own.slice(), docAll: 0 }; startClosedHealings(B, own, d);
  const s = createSheet('clhSheet', `<h3>هیلینگ‌های بسته‌شده${nm ? ' · ' + esc(nm) : ''}</h3><div class="fields"><label class="f">روز<select id="clhDay">${D.map(x => `<option value="${esc(x)}"${x === d ? ' selected' : ''}>${esc(formatJalaliDay(x))}${x === today ? ' (امروز)' : ''}</option>`).join('')}</select></label><label class="f">${own.length ? 'پزشک دندان‌های تازه' : 'پزشک'}<select id="clhDoc">${docs.map(x => `<option${x === by ? ' selected' : ''}>${esc(x)}</option>`).join('')}</select></label></div>
    ${own.length ? `<p class="note" id="clhBy">ثبت‌شده به نام: ${esc(closedHealingDoctorsText(own, B) || 'نامشخص')}</p>` : ''}<div id="clhPick"></div><p class="note">فقط سهم پزشک عوض می‌شود؛ هزینه‌ی بیمار قبلاً با جراحی گرفته شده و تغییر نمی‌کند.</p><div class="msg" id="clhMsg" role="alert"></div><div class="btns"><button type="button" class="btn" id="clhSave">ثبت</button><button type="button" class="btn ghost" id="clhClose">بستن</button></div>`); drawClosedHealings(); s.hidden = false }
/* another doctor in the field: for the teeth added now only, or for the recorded ones too (asked — it moves their share) */
async function changeClosedHealingsDoctor() { const f = closedHealingsFile, B = closedHealings.bases, d = $('clhDoc').value, T = f.was.filter(k => closedHealings.teeth.includes(k) && !isSameDoctorName((B[k] || {}).by, d)); const say = all => { $('clhBy').textContent = 'ثبت‌شده به نام: ' + (closedHealingDoctorsText(f.was, B) || 'نامشخص') + (all ? ' ← همه به نام ' + d : '') }; f.docAll = 0; if (f.was.length) say(0); if (!T.length) return;
  const y = await askDialog({ title: 'پزشک دندان‌های ثبت‌شده هم عوض شود؟', msg: 'هیلینگ دندان ' + toothTxt(T) + ' به نام ' + distinctDoctorNames(T.map(k => (B[k] || {}).by || 'نامشخص')).join('، ') + ' ثبت است. اگر عوض شود، سهم آن‌ها به ' + d + ' می‌رسد.', ok: 'بله، همه به نام ' + d, cancel: 'نه، فقط دندان‌های تازه' });
  if (closedHealingsFile !== f || $('clhDoc').value !== d) return; f.docAll = y ? 1 : 0; say(y) }
async function saveClosedHealings(btn) { const m = $('clhMsg'), f = closedHealingsFile; m.textContent = ''; m.className = 'msg'; btn.disabled = true; f.sendId = f.sendId || uuid();
  try { const r = await api('uncFix', { id: f.id, day: closedHealings.day, was: f.was, teeth: closedHealings.teeth, uncX: closedHealings.hand, doc: $('clhDoc').value, docAll: f.docAll, by: ($('rc_asst') || {}).value || currentUserName || ROLE_LBL[currentRole] || '', sendId: f.sendId });
    $('clhSheet').hidden = true; toast(r.same ? 'تغییری نکرد.' : 'هیلینگ‌های این روز ثبت شد.'); if (r.warn) askDialog({ title: 'حسابداری را بررسی کنید', msg: r.warn, ok: 'متوجه شدم', cancel: 'بستن' }); pollQueue(true); if (currentPatientFile && currentPatientFile.id === f.id) openFile(f.id) }
  catch (e) { f.sendId = ''; m.className = 'msg err'; m.textContent = e.message } finally { btn.disabled = false } }
__onReady(()=>{document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('button'); if (!t) return;
  if (t.dataset.clht) { toggleClosedHealing(t.dataset.clht); return }
  if (t.id === 'clhNone') { closedHealings.none = !closedHealings.none; if (closedHealings.none) { closedHealings.teeth = []; closedHealings.hand = [] } drawClosedHealings(); return }
  if (t.dataset.clhday !== undefined && currentPatientFile && currentPatientFile.j) { openClosedHealingsSheet(t.dataset.clhday); return }
  if (t.id === 'clhClose') { $('clhSheet').hidden = true; return }
  if (t.id === 'clhSave') saveClosedHealings(t) });
document.addEventListener('change', e => { if (e.target && e.target.id === 'clhDay') openClosedHealingsSheet(e.target.value); if (e.target && e.target.id === 'clhDoc') changeClosedHealingsDoctor() });});
