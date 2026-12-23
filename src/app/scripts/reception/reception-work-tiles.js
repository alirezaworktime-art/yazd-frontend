/* ---------- patch-tidy: هر بیمار فقط در یک جا دیده می‌شود ---------- */
const staffOwn=x=>{const q=x.queue||'',td=getTehranDayIso();
  if((q==='surgdone'||q==='surgpart')&&x.sg&&x.sg.lastDay&&countDaysBetween(td,x.sg.lastDay)<=7&&!x.sg.dis)return true;
  if(q==='done'&&(typeof receptionTasks!=='undefined'?receptionTasks:[]).some(t=>t.plan===x.id&&t.kind==='book'&&!t.done))return true;
  if(q==='waiting'&&x.queuedAt&&Date.now()-Date.parse(x.queuedAt)<15*60000)return true;
  return false};

const BOOKABLE_APPOINTMENT_KINDS=['visit','postop','surg','uncover','impr','tryin','deliv','suture','check','other','tooth','soft','rscr','rabt','chks','chkp','rpr','rmv'];

/* ---------- patch-walk: کاشی‌های پذیرش = فهرست‌ها؛ نوبت جراحی فقط با ارجاع؛ برگرداندن انصراف ---------- */
window.TASK_DONE = {};
/* a «نیامد» re-booking task belongs to the tile of its appointment kind */
const renoGrp = t => t.kind === 'reno' ? (APPOINTMENT_KIND_GROUPS.pr.includes(t.info) ? 'pros' : t.info === 'uncover' ? 'unc' : 'chk') : '';
const countDueRebookTasks = (g, h) => receptionTasks.filter(t => !t.done && renoGrp(t) === g && countDaysBetween(t.due, getTehranDayIso()) <= h).length;
/* reception «طرح درمان امروز»: only patients before/at consultation */
const isInPlanOrConsultQueue = x => ['waiting', 'reviewing', 'consult', 'consulting'].includes(x.queue || '');
/* prosthesis tile: idle stages and late lab work (same rows the tile counts) */
/* renderIdleProsthesisList — patch-walk base + prosthesis/psess (today's prosthesis sessions: renderProsthesisStaffSection) + lab/lab7 (lab orders not sent: renderReceptionMissingLabOrders); both extras run on every call, errors ignored */
function renderIdleProsthesisList() { const L = $('piList'); if (L && currentRole === 'staff') { const R = [];
  (idleProsthesisPatients || []).forEach(x => R.push({ name: x.name, phone: x.phone, why: x.stage === 'lab' ? `قالب گرفته شده؛ ${formatNumber(x.days)} روز است سفارش لابراتوار ثبت نشده — به پزشک پروتز یادآوری کنید` : `${formatNumber(x.days)} روز در مرحله‌ی «${esc(PROSTHESIS_STAGE_NAMES[x.stage] || x.stage)}» بدون نوبت`,
    act: (x.stage === 'lab' ? '' : `<button class="btn sm" type="button" data-pbook="${esc(x.id)}" data-pbn="${esc(x.name)}" data-pbp="${esc(x.phone || '')}" data-pbk="${APPOINTMENT_KIND_BY_PROSTHESIS_STAGE[x.stage] || 'tryin'}">تعیین نوبت ${esc(APPOINTMENT_KIND_LABELS[APPOINTMENT_KIND_BY_PROSTHESIS_STAGE[x.stage]] || '')}</button>`) + fileBtn(x.id, x.name, 'pros') }));
  (overdueLabOrders || []).forEach(l => R.push({ name: l.name, why: `کار لابراتوار ${formatNumber(countDaysSince(l.due))} روز از موعد گذشته · ${esc(LAB_STATUS_LABELS[l.st] || l.st)}`, act: fileBtn(l.plan, l.name, 'pros') }));
  L.dataset.n = R.length;
  L.innerHTML = R.length ? R.map(r => `<div class="item task kg-pr"><div class="row1"><div><div class="nm">${esc(r.name || '')}</div><div class="meta">${r.why}</div></div></div><div class="acts">${r.phone ? buildCallButtonHtml(r.phone) : ''}${r.act}</div></div>`).join('') : '<div class="empty">موردی نیست.</div>'; }
  try { renderProsthesisStaffSection(); } catch (e) { } try { renderReceptionMissingLabOrders(); } catch (e) { } }
/* «برگرداندن انصراف» on a booking task that was closed by bookLost */
document.addEventListener('click', async e => { const t = e.target.closest && e.target.closest('button[data-bkundo]'); if (!t || t.disabled) return; e.preventDefault(); e.stopImmediatePropagation();
  t.disabled = true; try { await api('bookUndo', { id: t.dataset.bkundo }); toast('انصراف برگردانده شد؛ بیمار دوباره در صف نوبت‌دهی است.'); pollQueue(true); } catch (err) { toast(err.message); } finally { t.disabled = false; } }, true);
/* after a referral from a card, refresh the open file / calendar too */
document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('button[data-tosurg]'); if (!t) return; setTimeout(() => { try { if (currentPatientFile && !$('pfSheet').hidden) refreshFile(); } catch (x) { } try { if (!$('viewCal').hidden) loadCal(); } catch (x) { } }, 1200); });
