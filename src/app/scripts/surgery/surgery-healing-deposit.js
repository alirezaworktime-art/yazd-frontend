/* ---------- td1 #16 (owner, 2026-12-14): healing deposit of «فقط پایه ایمپلنت» patients
   (1) surgery day: the bases closed with a healing (ses.hl, ticked per base since td3); the surgery amount takes hl × the plan's
       healing tariff (plan/implant-only-healing.js surgeryHealingDepositAmount), so the patient pays it with the surgery difference;
   (2) the patient file: «هیلینگ امانی» card — closed / returned / left, and «ثبت عودت هیلینگ» (reception, consultant, accountant, manager): the file's
       cost falls by the returned healings and what was paid for them becomes an open refund (server: surgery/196). ---------- */
/* td3 (owner, 2026-12-20), td4: the surgery day records, base by base, which ones were closed with a healing (the base sheet's choice «هیلینگ» /
   «کاستومایز هیلینگ», surgery/surgery-day.js); the healing deposit is those bases — every implant base of a «فقط پایه ایمپلنت» patient and the overdenture bases of any patient (#5: overdenture
   healings are a deposit too). ses.hl = their number, ses.hlk = their teeth. */
const isImplantOnlySurgery = () => !!(surgeryDay && surgeryDay.rec && ((surgeryDay.rec.h && surgeryDay.rec.h.iOnly) || (surgeryDay.rec.s && surgeryDay.rec.s._io)));
function healingDepositBases() { if (!surgeryDay) return []; const io = isImplantOnlySurgery(); return listSessionFixtures().filter(o => io || o.id === 'ovd').map(o => o.k) }
function closedHealingBases() { return healingDepositBases().filter(k => surgeryDay.imp[k] && isHealingCover(surgeryDay.imp[k].ht)) }
/* td4 #4: a plan with «هزینه هیلینگ» not ticked (imp.ip.hlc '0') charges no healing: the session records none */
const healingNotCharged = () => !!(surgeryDay && surgeryDay.rec && planHealingMark(surgeryDay.rec.s) === '0');
function surgeryHealingSessionFields() { const B = healingDepositBases(); if (!B.length && !isImplantOnlySurgery()) return {}; const K = healingNotCharged() ? [] : closedHealingBases(); return { hl: K.length, hlk: K } }
/* td2 (owner, 2026-12-17): the healing price comes from the plan, else the settings «هیلینگ · هر واحد» (the manager sets it); while both are empty the
   summary says so clearly — the healings are then charged nothing */
function getSurgeryHealingTariff() { try { const ip = ((((surgeryDay.rec || {}).s || {}).imp || {}).ip) || {}; return (String(ip.ioh == null ? '' : ip.ioh).trim() !== '' ? parseNumber(ip.ioh) : 0) || getHealingTariff() } catch (e) { return 0 } }
function paintSurgeryHealingSummary() { const w = $('sgHlW'); if (!w) return; const B = surgeryDay ? healingDepositBases() : []; w.hidden = !B.length;
  let m = $('td2HlW'); if (w.hidden) { if (m) m.remove(); return }
  if (healingNotCharged()) { if (m) m.remove(); w.innerHTML = `<b>هیلینگ</b>: در طرح «هزینه هیلینگ» زده نشده؛ هیلینگ این بیمار هزینه‌ای ندارد.`; return }
  const K = closedHealingBases(), p = getSurgeryHealingTariff();
  w.innerHTML = `<b>هیلینگ امانی</b>: ${formatNumber(K.length)} از ${formatNumber(B.length)} پایه${K.length ? ' — ' + esc(toothTxt(K)) : ''}${p ? ` · هر عدد ${formatNumber(p)} تومان · جمع <b>${formatNumber(K.length * p)}</b> تومان` : ''}<br><span class="note">پولش گرفته و با برگرداندن هیلینگ پس داده می‌شود.</span>`;
  if (p) { if (m) m.remove(); return }
  if (!m) { w.insertAdjacentHTML('afterend', '<p class="msg warn td2hlw" id="td2HlW">⚠ تعرفه‌ی هیلینگ امانی («هیلینگ · هر واحد») هنوز در تنظیمات مشخص نشده؛ تا مدیر آن را وارد نکند، هیلینگ‌های بسته‌شده هزینه‌ای حساب نمی‌شوند.</p>') } }

/* (2) the patient file */
var healingReturnByFile = {};
const canReturnHealing = () => ['staff', 'consultant', 'accountant', 'manager'].includes(currentRole);
async function renderHealingDepositCard() { const B = $('pfBody'); if (!B || !currentPatientFile || !currentPatientFile.j || currentPatientFile.sess) return; const id = currentPatientFile.id, j = currentPatientFile.j, io = !!(((j.data || {}).h || {}).iOnly);
  let sg = j.surg; if (typeof sg === 'string') try { sg = JSON.parse(sg) } catch (e) { sg = null }
  const any = sg && Array.isArray(sg.sessions) && sg.sessions.some(x => x && x.hl != null); if (!io && !any) return;
  let I = healingReturnByFile[id]; if (!I) { try { I = healingReturnByFile[id] = await api('hlReturn', { id, op: 'info' }) } catch (e) { return } } if (!currentPatientFile || currentPatientFile.id !== id) return;
  const old = $('td1HlCard'); if (old) old.remove(); if (!I || !I.n) return;
  B.insertAdjacentHTML('afterbegin', `<div class="banner info td1hlc" id="td1HlCard"><b>هیلینگ امانی</b> · بسته‌شده ${formatNumber(I.n)} · برگشت‌داده ${formatNumber(I.ret)} · نزد بیمار <b>${formatNumber(I.out)}</b>${I.p ? ` · هر عدد ${formatNumber(I.p)} تومان` : ''}
    ${I.out && canReturnHealing() ? `<div class="btns"><label class="f">تعداد برگشتی<input id="td1HlN" inputmode="numeric" maxlength="2" value="${formatNumber(I.out)}"></label><button type="button" class="btn sm" id="td1HlGo">ثبت عودت هیلینگ</button></div>` : ''}</div>`) }

__onReady(()=>{window.addEventListener('click', async e => { const t = e.target.closest && e.target.closest('#td1HlGo'); if (!t || !currentPatientFile) return; e.preventDefault();
  const id = currentPatientFile.id, I = healingReturnByFile[id] || {}, n = parseNumber(($('td1HlN') || {}).value); if (!n || n > (I.out || 0)) { toast('تعداد برگشتی باید بین ۱ و ' + formatNumber(I.out || 0) + ' باشد.'); return }
  const ok = await askDialog({ title: 'عودت هیلینگ', msg: `${formatNumber(n)} هیلینگ برگشت داده شد؛ ${formatNumber(n * (I.p || 0))} تومان از هزینه‌ی پرونده کم می‌شود و اگر بیمار پرداخت کرده، همان مبلغ به‌عنوان استرداد ثبت می‌شود (حسابدار پرداخت می‌کند). ثبت شود؟`, ok: 'ثبت' });
  if (!ok) return; t.disabled = true;
  try { const by = (($('rc_asst') || {}).value || currentUserName || ROLE_LBL[currentRole] || ''); const r = await api('hlReturn', { id, n, by, sendId: uuid() }); delete healingReturnByFile[id];
    toast(`عودت ${formatNumber(r.n)} هیلینگ ثبت شد` + (r.refund ? ` · استرداد ${formatNumber(r.refund)} تومان ثبت شد` : '') + '.'); try { openFile(id) } catch (x) { } }
  catch (err) { toast(err.message) } finally { t.disabled = false } });});
