/* ---------- owner, 2026-12-14: healing deposit of «فقط پایه ایمپلنت» patients
   (1) surgery day: the bases closed with a healing (ses.hl, ticked per base); the surgery amount takes hl × the plan's
       healing tariff (surgeryHealingDepositAmount), so the patient pays it with the surgery difference;
   (2) the patient file: «هیلینگ امانی» card — closed / returned / left, and «ثبت عودت هیلینگ» (reception, consultant, accountant, manager): the file's
       cost falls by the returned healings and what was paid for them becomes an open refund (on the server). ---------- */
/* owner, 2026-12-20: the surgery day records, base by base, which ones were closed with a healing (the base sheet's choice «هیلینگ» /
   «کاستومایز هیلینگ»); the healing deposit is those bases — every implant base of a «فقط پایه ایمپلنت» patient and the overdenture bases of any patient (#5: overdenture
   healings are a deposit too). ses.hl = their number, ses.hlk = their teeth. */
const isImplantOnlySurgery = () => !!(surgeryDay && surgeryDay.rec && ((surgeryDay.rec.h && surgeryDay.rec.h.iOnly) || (surgeryDay.rec.s && surgeryDay.rec.s._io)));
function healingDepositBases() { if (!surgeryDay) return []; const io = isImplantOnlySurgery(); return listSessionFixtures().filter(o => io || o.id === 'ovd').map(o => o.k) }
function closedHealingBases() { return healingDepositBases().filter(k => surgeryDay.imp[k] && isHealingCover(surgeryDay.imp[k].ht)) }
/* a paper file of a plan with «هزینه هیلینگ» not ticked (imp.ip.hlc '0') charges no healing */
const healingNotCharged = () => !!(surgeryDay && surgeryDay.rec && planHealingMark(surgeryDay.rec.s) === '0');
/* owner, 2026-12-26: the surgery day charges the healing, whatever the plan says: the tick «هزینه هیلینگ» (off from the start: owner, 2026-12-27, isHealingOnToday), «هزینه» or «امانی», and the number —
   the session's implant units, cover or healing alike (ses.hlr 1, ses.hl; 0 = the tick is off; ses.hlm 'c' / 'd'). The assistant may type another number. What the
   assistant chose: surgeryDay.hlOn, hlM, hlT (healing) and ucT (uncovery); null = automatic. The uncovery number (ses.ucn: the bases with a cover) changes the
   patient's cost only: the visits and the doctor's share follow the bases really uncovered. */
/* the recorded session being corrected, when its healings were recorded base by base (no ses.hlr): the correction keeps that form */
const isHealingByBase = () => { const o = (getCorrectedSession() || {}).old; return !!o && !Number(o.hlr) && (parseNumber(o.hl) > 0 || ((o.hl == null || o.hl === '') && isImplantOnlySurgery() && planImplantCount(restorePlanSections(o.s || {})) > 0)) };
const isHealingCountedToday = () => !!(surgeryDay && !surgeryDay.arc && surgeryDay.rec && !isHealingByBase());
/* a session recorded without healing is not charged by its correction, until the tick is put on by hand */
function wasRecordedWithoutHealing() { const o = (getCorrectedSession() || {}).old; return !!o && !(Number(o.hlr) && parseNumber(o.hl) > 0) && planImplantCount(restorePlanSections(o.s || {})) > 0 }
/* owner, 2026-12-27: the tick starts off and the staff put it on when healing is charged. A corrected session opens as it was recorded. A plan agreed with healing in
   its total starts on: the patient agreed to that amount, and only the difference to it is charged (planHealingInTotal), so it is neither lost nor taken twice. */
function healingTickAtStart() { const o = (getCorrectedSession() || {}).old; return o && planImplantCount(restorePlanSections(o.s || {})) > 0 ? !wasRecordedWithoutHealing() : isPlanHealingCharged(surgeryDay.rec) }
const isHealingOnToday = () => surgeryDay.hlOn == null ? healingTickAtStart() : surgeryDay.hlOn;
/* the type: as chosen, else the corrected session's, the patient's last session's, else that of the plan or the kind of patient (defaultHealingMode) */
function healingModeToday() { const o = (getCorrectedSession() || {}).old || {}, S = surgeryDay.rec.s, last = (surgeryDay.prev || []).filter(x => x && x.hlm && parseNumber(x.hl) > 0).pop(), own = Number(o.hlr) ? planHealingMode(S) || 'd' : '';
  return surgeryDay.hlM || o.hlm || own || (last && last.hlm) || defaultHealingMode(S, isImplantOnlySurgery() || planOverdentureBases(surgeryDay.s) > 0) } /* overdenture bases of the session itself count too */
/* a correction of a session recorded before the clinic-income shape keeps its uncovery (the surgeon's share follows it) */
const uncoveryCountable = () => { if (!surgeryDay || surgeryDay.arc || surgeryDay.ucv === 0) return false; const e = getCorrectedSession(); return !e || !!(Number(e.old.ci) && Number(e.old.ucv)) };
/* a new session, or the correction of one recorded so, takes no uncovery for a base that failed in it (coverFreeBases) */
const failedBasesTakeNoUncovery = () => { const e = surgeryDay && getCorrectedSession(); return !e || !!Number(e.old.ucf) };
function surgeryDayCounts() { const units = surgeryDay ? planImplantCount(surgeryDay.s) : 0, box = units > 0 && isHealingCountedToday(), heal = box && isHealingOnToday(), unc = units > 0 && uncoveryCountable(), ua = units - coverFreeBases({ ucv: 1, ucf: failedBasesTakeNoUncovery() ? 1 : 0, imp: surgeryDay ? surgeryDay.imp : {} }, surgeryDay && surgeryDay.s);
  return { units, box, heal, unc, ha: units, hn: surgeryDay && surgeryDay.hlT != null ? surgeryDay.hlT : units, ua, un: surgeryDay && surgeryDay.ucT != null ? surgeryDay.ucT : ua } }
/* the healing of the session as it is recorded; a session from before this rule, still without healing, keeps its own shape */
function countedHealingFields(C) { if (!C.box) return {}; const o = (getCorrectedSession() || {}).old; if (!C.heal && o && !Number(o.hlr) && wasRecordedWithoutHealing()) return o.hl == null || o.hl === '' ? {} : { hl: 0, hlk: [] };
  return { hlr: 1, hl: C.heal ? C.hn : 0, hlm: healingModeToday() } }
function surgeryHealingSessionFields() { const C = surgeryDayCounts(), u = C.unc && C.un !== C.ua ? { ucn: C.un } : {}; return { ...(isHealingCountedToday() ? countedHealingFields(C) : closedHealingFields()), ...u } }
function closedHealingFields() { const B = healingDepositBases(); if (!B.length && !isImplantOnlySurgery()) return {}; const K = healingNotCharged() ? [] : closedHealingBases(); return { hl: K.length, hlk: K } }
/* owner, 2026-12-17: the healing price comes from the plan, else the settings «هیلینگ · هر واحد» (the manager sets it); while both are empty the
   summary says so clearly — the healings are then charged nothing */
function getSurgeryHealingTariff() { try { return planHealingPrice(surgeryDay.rec.s) } catch (e) { return 0 } }
function paintSurgeryHealingSummary() { paintSurgeryDayCounts(); const w = $('sgHlW'); if (!w) return; const B = surgeryDay && !isHealingCountedToday() ? healingDepositBases() : []; w.hidden = !B.length;
  let m = $('td2HlW'); if (w.hidden) { if (m) m.remove(); return }
  if (healingNotCharged()) { if (m) m.remove(); w.textContent = 'هیلینگ این بیمار هزینه‌ای ندارد.'; return }
  const K = closedHealingBases(), p = getSurgeryHealingTariff();
  w.innerHTML = `<b>هیلینگ امانی</b>: ${formatNumber(K.length)} از ${formatNumber(B.length)} پایه${K.length ? ' — ' + esc(toothTxt(K)) : ''}${p ? ` · هر عدد ${formatNumber(p)} تومان · جمع <b>${formatNumber(healingCountAmount(Object.assign({ hl: K.length, hlk: K }, buildCountSessionDraft()), p))}</b> تومان` : ''}<br><span class="note">پولش گرفته و با برگرداندن هیلینگ پس داده می‌شود.</span>`;
  if (p) { if (m) m.remove(); return }
  if (!m) { w.insertAdjacentHTML('afterend', '<p class="msg warn td2hlw" id="td2HlW">⚠ تعرفه‌ی هیلینگ امانی («هیلینگ · هر واحد») هنوز در تنظیمات مشخص نشده؛ تا مدیر آن را وارد نکند، هیلینگ‌های بسته‌شده هزینه‌ای حساب نمی‌شوند.</p>') } }
/* the two boxes «آنکاوری» and «هیلینگ» of the surgery sheet, each with its own title (owner, 2026-12-25); the number being typed is left alone */
const buildCountRowHtml = (k, l, v, auto, note) => `<div class="sgcntr"><label class="f" for="sgCnt_${k}">${l}</label><input id="sgCnt_${k}" data-sgcnt="${k}" inputmode="numeric" maxlength="2" autocomplete="off" value="${formatNumber(v)}"><button type="button" class="btn sm ghost" data-sgcntauto="${k}"${v === auto ? ' hidden' : ''}>خودکار (${formatNumber(auto)})</button><span class="note" data-sgcntn="${k}">${note}</span></div>`;
const countFreeUncoveriesToday = C => freeReimplantUncoveries(Object.assign({ ucv: 1, ucf: failedBasesTakeNoUncovery() ? 1 : 0 }, C.un !== C.ua ? { ucn: C.un } : {}, buildCountSessionDraft()), surgeryDay.s);
const buildUncoveryCountNote = C => { const f = countFreeUncoveriesToday(C); return `خودکار: پایه‌های «کاور» (${formatNumber(C.ua)})` + (f ? ` · کاشت مجدد رایگان: ${formatNumber(f)}` : '') };
const buildHealingCountNote = C => { const p = getSurgeryHealingTariff(), one = Object.assign({ hl: C.hn, hlr: 1 }, buildCountSessionDraft()); return `خودکار: همه‌ی فیکسچرهای این جلسه (${formatNumber(C.ha)})` + (p ? ` · هر عدد ${formatNumber(p)} تومان · جمع <b>${formatNumber(healingCountAmount(one, p))}</b> تومان` : ' · <b>تعرفه‌ی هیلینگ در تنظیمات خالی است</b>') + (planHealingInTotal(surgeryDay.rec) > 0 ? '<br>هیلینگ در مبلغ طرح تأییدشده هست و دوباره گرفته نمی‌شود؛ فقط تفاوت حساب می‌شود.' : '') };
const buildCountSessionDraft = () => ({ s: serializePlanSections(surgeryDay.s), imp: surgeryDay.imp, rh: getReimplantRule() });
/* the head of the healing box: the tick, then cost or deposit */
const buildHealingTickHtml = C => `<div class="sghlt"><label><input type="checkbox" data-sghl="on"${C.heal ? ' checked' : ''}> <b>هزینه هیلینگ</b></label>${C.heal ? `<span class="sghlk" role="radiogroup" aria-label="نوع هیلینگ">${[['c', 'هزینه'], ['d', 'امانی']].map(([v, l]) => `<label><input type="radio" name="sgHlKind" data-sghl="${v}"${healingModeToday() === v ? ' checked' : ''}> ${l}</label>`).join('')}</span>` : ''}</div>`
  + (C.heal ? (healingModeToday() === 'd' ? '<p class="note">امانی: با برگرداندن هیلینگ پس داده می‌شود.</p>' : '')
    : `<p class="note">${wasRecordedWithoutHealing() ? 'این جلسه بدون هزینه‌ی هیلینگ ثبت شده است؛ برای حساب کردن آن تیک را بزنید.' : 'برای این جلسه هزینه‌ی هیلینگ حساب نمی‌شود؛ اگر لازم است تیک را بزنید.'}</p>`);
function paintSurgeryDayCounts() { const w = $('sgCntW'); if (!w) return; const C = surgeryDayCounts(), byBase = !!surgeryDay && !isHealingCountedToday() && healingDepositBases().length > 0; /* healing base by base: its line is #sgHlW (paintSurgeryHealingSummary) */
  const L = { uc: C.unc ? { row: ['تعداد آنکاوری', C.un, C.ua, buildUncoveryCountNote(C)] } : null, hl: C.box ? { head: buildHealingTickHtml(C), row: C.heal ? ['تعداد هیلینگ', C.hn, C.ha, buildHealingCountNote(C)] : null } : byBase ? {} : null };
  Object.entries(L).forEach(([k, r]) => { const box = w.querySelector('[data-cntb="' + k + '"]'), body = box.querySelector('[data-cntbody]'), i = body.querySelector('[data-sgcnt]'), A = document.activeElement; box.hidden = r === null;
    if (i && i === A && r && r.row) { const [, v, a, t] = r.row, b = body.querySelector('[data-sgcntauto]'); b.hidden = v === a; b.textContent = 'خودکار (' + formatNumber(a) + ')'; body.querySelector('[data-sgcntn]').innerHTML = t; return }
    const on = A && body.contains(A) ? A.dataset.sghl : ''; body.innerHTML = r ? (r.head || '') + (r.row ? buildCountRowHtml(k, ...r.row) : '') : '';
    if (on) { const x = body.querySelector('[data-sghl="' + on + '"]'); if (x) x.focus({ preventScroll: true }) } });
  w.hidden = L.uc === null && L.hl === null }
__onReady(()=>{const set = (k, v) => { if (!surgeryDay) return; const C = surgeryDayCounts(); if (k === 'hl') surgeryDay.hlT = v === C.ha ? null : v; else surgeryDay.ucT = v === C.ua ? null : v; surgeryDay.dirty = true };
  document.addEventListener('input', e => { const i = e.target, k = i && i.dataset && i.dataset.sgcnt; if (!k || !surgeryDay) return; const t = toEnglishDigits(String(i.value)).replace(/\D/g, ''); set(k, t === '' ? null : Math.min(99, Number(t))); paintSurgeryDayCounts() });
  document.addEventListener('change', e => { const i = e.target, k = i && i.dataset && i.dataset.sghl; if (!k || !surgeryDay) return; if (k === 'on') { surgeryDay.hlOn = i.checked; if (i.checked && surgeryDay.hlT === 0) surgeryDay.hlT = null } else surgeryDay.hlM = k; surgeryDay.dirty = true; paintSurgeryDayCounts() });
  document.addEventListener('focusout', e => { const i = e.target; if (i && i.dataset && i.dataset.sgcnt) setTimeout(paintSurgeryDayCounts, 0) });
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-sgcntauto]'); if (!b) return; e.preventDefault(); set(b.dataset.sgcntauto, null); paintSurgeryDayCounts() });});
/* the same two numbers in the review before the session is recorded */
function surgeryCountsReviewHtml(ses) { const C = surgeryDayCounts(), p = getSurgeryHealingTariff(), L = [C.unc ? 'آنکاوری: <b>' + formatNumber(C.un) + '</b>' + freeUncoveryText(countFreeUncoveriesToday(C)) : '', C.heal ? 'هیلینگ: <b>' + formatNumber(parseNumber(ses.hl)) + '</b>' + (p ? ' · ' + formatNumber(healingCountAmount(ses, p)) + ' تومان' : ' · تعرفه‌ی هیلینگ خالی است') + (ses.hlm === 'd' ? ' (امانی)' : ' (هزینه)') : C.box ? 'هیلینگ: بدون هزینه' : ''].filter(Boolean);
  return L.length ? `<div class="note" id="srCnt" style="margin:6px 0 0">${L.map(t => `<div>${t}</div>`).join('')}</div>` : '' }

/* the patient file */
/* the healings of the file on screen (hlReturn info) are kept with the file read (j.healings), so a file read again — a correction, a return, another device — asks again */
/* where the rest of the money went (hlReturn: to) */
const returnedHealingText = x => x ? (x.s > 0 ? ` · ${formatNumber(x.s)} تومان از بدهی پارت جراحی کم شد` : '') + (x.p > 0 ? ` · ${formatNumber(x.p)} تومان به حساب پارت پروتز رفت` : '') + (x.w > 0 ? ` · ${formatNumber(x.w)} تومان بستانکاری است و بعد از وصول چک‌ها پس داده می‌شود` : '') : '';
const canReturnHealing = () => ['staff', 'consultant', 'accountant', 'manager'].includes(currentRole);
async function renderHealingDepositCard() { const B = $('pfBody'); if (!B || !currentPatientFile || !currentPatientFile.j || currentPatientFile.sess) return; const id = currentPatientFile.id, j = currentPatientFile.j, io = !!(((j.data || {}).h || {}).iOnly);
  let sg = j.surg; if (typeof sg === 'string') try { sg = JSON.parse(sg) } catch (e) { sg = null }
  const any = sg && Array.isArray(sg.sessions) && sg.sessions.some(x => x && x.hl != null); if (!io && !any) return;
  let I; try { I = j.healings = j.healings || await api('hlReturn', { id, op: 'info' }) } catch (e) { return } if (!currentPatientFile || currentPatientFile.j !== j) return;
  const old = $('td1HlCard'); if (old) old.remove(); if (!I || !I.n) return;
  B.insertAdjacentHTML('afterbegin', `<div class="banner info td1hlc" id="td1HlCard"><b>هیلینگ امانی</b> · بسته‌شده ${formatNumber(I.n)} · برگشت‌داده ${formatNumber(I.ret)} · نزد بیمار <b>${formatNumber(I.out)}</b>${I.p ? ` · هر عدد ${formatNumber(I.p)} تومان` : ''}
    ${I.out && canReturnHealing() ? `<div class="btns"><label class="f">تعداد برگشتی<input id="td1HlN" inputmode="numeric" maxlength="2" value="${formatNumber(I.out)}"></label><button type="button" class="btn sm" id="td1HlGo">ثبت عودت هیلینگ</button></div>` : ''}${I.rest ? `<br>همه‌ی هیلینگ‌ها برگشته‌اند؛ با اصلاح جلسه <b>${formatNumber(I.rest)}</b> تومان هنوز بابت هیلینگ حساب است.${canReturnHealing() ? '<div class="btns"><button type="button" class="btn sm" id="td1HlGo">ثبت عودت باقی‌مانده</button></div>' : ''}` : ''}${I.fg && I.out ? `<br><span class="note">${formatNumber(I.fg)} تومان از هزینه‌ی این هیلینگ‌ها بخشیده شده است و با عودت پس داده نمی‌شود.</span>` : ''}</div>`) }
__onReady(()=>{window.addEventListener('click', async e => { const t = e.target.closest && e.target.closest('#td1HlGo'); if (!t || !currentPatientFile) return; e.preventDefault();
  const id = currentPatientFile.id, I = currentPatientFile.j.healings || {}, rest = I.rest || 0, n = rest ? 0 : parseNumber(($('td1HlN') || {}).value); if (!rest && (!n || n > (I.out || 0))) { toast('تعداد برگشتی باید بین ۱ و ' + formatNumber(I.out || 0) + ' باشد.'); return }
  const back = rest || (I.amts || [])[n - 1] || 0, ok = await askDialog({ title: 'عودت هیلینگ', msg: !back && I.fg ? `${formatNumber(n)} هیلینگ برگشت داده شد. هزینه‌ی آن بخشیده شده بود؛ پولی برنمی‌گردد و حساب پرونده عوض نمی‌شود. ثبت شود؟` : `${rest ? 'باقی‌مانده‌ی مبلغ هیلینگ‌های برگشته' : formatNumber(n) + ' هیلینگ برگشت داده شد'}؛ ${formatNumber(back)} تومان${I.fg ? ' (بدون بخش بخشیده‌شده)' : ''} از هزینه‌ی پرونده کم می‌شود و اول بدهی بیمار، بعد مانده‌ی پارت پروتز را کم می‌کند؛ اگر بدهی نداشته باشد، به‌عنوان استرداد ثبت می‌شود (حسابدار پرداخت می‌کند). ثبت شود؟`, ok: 'ثبت' });
  if (!ok) return; t.disabled = true;
  try { const by = (($('rc_asst') || {}).value || currentUserName || ROLE_LBL[currentRole] || ''); const r = await api('hlReturn', { id, n, by, sendId: uuid() });
    toast((rest ? 'عودت باقی‌مانده ثبت شد' : `عودت ${formatNumber(r.n)} هیلینگ ثبت شد`) + (r.refund ? ` · استرداد ${formatNumber(r.refund)} تومان ثبت شد` : '') + returnedHealingText(r.to) + '.'); try { openFile(id) } catch (x) { } }
  catch (err) { toast(err.message) } finally { t.disabled = false } });});
