/* ---------- owner, 2026-12-14: healing deposit of «فقط پایه ایمپلنت» patients
   (1) surgery day: the bases closed with a healing (ses.hl, ticked per base); the surgery amount takes hl × the plan's
       healing tariff (surgeryHealingDepositAmount), so the patient pays it with the surgery difference;
   (2) the patient file: «هیلینگ امانی» card — closed / returned / left, and «ثبت عودت هیلینگ» (reception, consultant, accountant, manager): the file's
       cost falls by the returned healings and what was paid for them becomes an open refund (on the server). ---------- */
/* owner, 2026-12-20: the surgery day records, base by base, which ones were closed with a healing (the base sheet's choice «هیلینگ» /
   «کاستومایز هیلینگ»); the healing deposit is those bases — every implant base of a «فقط پایه ایمپلنت» patient and the overdenture bases of any patient (#5: overdenture
   healings are a deposit too). ses.hl = their number, ses.hlk = their teeth. */
const isImplantOnlySurgery = () => !!(surgeryDay && surgeryDay.rec && ((surgeryDay.rec.h && surgeryDay.rec.h.iOnly) || (surgeryDay.rec.s && surgeryDay.rec.s._io)));
/* a base that had failed already in the recorded session being corrected and was charged a healing there keeps it */
const recordedWithHealing = k => { const e = getCorrectedSession(); return !!e && Array.isArray(e.old.hlk) && e.old.hlk.includes(k) && isFailedBase((e.old.imp || {})[k]) };
function healingDepositBases() { if (!surgeryDay) return []; const io = isImplantOnlySurgery(); return listSessionFixtures().filter(o => (io || o.id === 'ovd') && !(failedBasesTakeNoUncovery() && isFailedBase(surgeryDay.imp[o.k]) && !recordedWithHealing(o.k))).map(o => o.k) }
function closedHealingBases() { return healingDepositBases().filter(k => surgeryDay.imp[k] && isHealingCover(surgeryDay.imp[k].ht)) }
/* a plan with «هزینه هیلینگ» not ticked (imp.ip.hlc '0') charges no healing: the session records none */
const healingNotCharged = () => !!(surgeryDay && surgeryDay.rec && planHealingMark(surgeryDay.rec.s) === '0');
/* owner, 2026-12-23: the counts of the surgery day. Healing of a plan charged by count (planHealingByCount): the session's implant units, cover or healing
   alike (ses.hlr 1, ses.hl); uncovery: the bases with a cover. The assistant may type another number (surgeryDay.hlT, surgeryDay.ucT; null = automatic). The uncovery
   number (ses.ucn) changes the patient's cost only: the visits and the doctor's share follow the bases really uncovered. */
const healingByCountToday = () => !!(surgeryDay && !surgeryDay.arc && surgeryDay.rec && planHealingByCount(surgeryDay.rec.s));
/* a correction of a session recorded before the clinic-income shape keeps its uncovery (the surgeon's share follows it) */
const uncoveryCountable = () => { if (!surgeryDay || surgeryDay.arc || surgeryDay.ucv === 0) return false; const e = getCorrectedSession(); return !e || !!(Number(e.old.ci) && Number(e.old.ucv)) };
/* a new session, or the correction of one recorded so, takes no uncovery and no healing for a base that failed in it (coverFreeBases, automaticSessionCounts) */
const failedBasesTakeNoUncovery = () => { const e = surgeryDay && getCorrectedSession(); return !e || !!Number(e.old.ucf) };
/* a session recorded before the healing left out a fixture that failed (no ses.hla, which is 1 for an automatic number and 0 for a typed one, and no ses.gdp) keeps the healing number of its day:
   automatic = all its implant units, also when it is corrected. The server: healingOfEveryFixture */
const healingOfEveryFixture = ses => ses.hla === undefined && Number(ses.gdp) !== 1;
/* the automatic numbers of a session (ses: its imp, ucv, ucf, hla and gdp; S: its sections): units = all its implant units, ua = its uncoveries (the cover bases), hs = its healings: every
   implant placed, but none for a fixture that failed in the session and was taken out with none placed again (with ucf, as for the uncovery). ha = the healings charged. A tooth recorded in
   an earlier session of the day too, or placed before beside a re-implanted base of its jaw (again), is one work, no second uncovery and no second healing: ua and ha are without it. The session stores no uncovery number for the automatic one and hs for
   the healing (ses.hla); what is repeated comes off where the sessions are charged (withoutRepeatedWorks, the server's sessionUncoveryUnits and sessionsWithChargedHealings) */
function automaticSessionCounts(ses, S0, again = []) { const S = countReimplantedJaws(ses, S0), units = planImplantCount(S), failed = !S || !Number(ses.ucf) ? [] : ['imp', 'aox', 'ovd'].flatMap(id => Object.keys((S[id] || {}).sel || {}).filter(k => S[id].sel[k] && isTooth(k) && isFailedBase((ses.imp || {})[k])));
  const hs = healingOfEveryFixture(ses) ? units : Math.max(0, units - failed.length), once = again.length ? takeBasesOff(restorePlanSections(serializePlanSections(S)), again) : S; return { units, ua: planImplantCount(once) - coverFreeBases(ses, once), hs, ha: Math.max(0, hs - again.length), again: again.length } }
/* the implants on the sheet that an earlier session has already and are not charged again (teeth: of the same day, or beside a re-implanted base of their jaw), and those of them ticked with a healing in both (heals) */
function repeatsOnSheet() { if (!surgeryDay || surgeryDay.arc) return { teeth: [], heals: [] }; const e = getCorrectedSession(), imp = {}; listSessionFixtures().forEach(({ k }) => { imp[k] = surgeryDay.imp[k] || {} }); return repeatsAfterSessions(surgeryDay.prev, { at: e ? e.old.at : new Date().toISOString(), imp, hlk: closedHealingBases(), s: serializePlanSections(surgeryDay.s), ...reimplantedBaseMark(), ...sessionDiscountMark() }) }
/* the rule of the sheet: a new session's, or that of the recorded session being corrected */
const healingRuleOfSheet = () => { const e = surgeryDay && getCorrectedSession(); return e && healingOfEveryFixture(e.old) ? {} : { hla: 1 } };
function surgeryDayCounts() { const { units, ua, hs, ha, again } = automaticSessionCounts({ ucv: 1, ucf: failedBasesTakeNoUncovery() ? 1 : 0, ...healingRuleOfSheet(), ...(surgeryDay ? reimplantedBaseMark() : {}), imp: surgeryDay ? surgeryDay.imp : {} }, surgeryDay && surgeryDay.s, repeatsOnSheet().teeth), heal = units > 0 && healingByCountToday(), unc = units > 0 && uncoveryCountable();
  return { units, heal, unc, again, hs, ha, hn: surgeryDay && surgeryDay.hlT != null ? surgeryDay.hlT : ha, ua, un: surgeryDay && surgeryDay.ucT != null ? surgeryDay.ucT : ua } }
function surgeryHealingSessionFields() { const C = surgeryDayCounts(), u = C.unc && C.un !== C.ua ? { ucn: C.un } : {}; return { ...(healingByCountToday() ? (!C.heal ? {} : surgeryDay.hlT != null ? { hlr: 1, hl: C.hn, ...(healingRuleOfSheet().hla ? { hla: 0 } : {}) } : { hlr: 1, hl: C.hs, ...healingRuleOfSheet() }) : closedHealingFields()), ...u } }
function closedHealingFields() { const B = healingDepositBases(); if (!B.length && !isImplantOnlySurgery()) return {}; const K = healingNotCharged() ? [] : closedHealingBases(); return { hl: K.length, hlk: K } }
/* owner, 2026-12-17: the healing price comes from the plan, else the settings «هیلینگ · هر واحد» (the manager sets it); while both are empty the
   summary says so clearly — the healings are then charged nothing */
function getSurgeryHealingTariff() { try { return planHealingPrice(surgeryDay.rec.s) } catch (e) { return 0 } }
function paintSurgeryHealingSummary() { paintSurgeryDayCounts(); const w = $('sgHlW'); if (!w) return; const B = surgeryDay && !healingByCountToday() ? healingDepositBases() : []; w.hidden = !B.length;
  let m = $('td2HlW'); if (w.hidden) { if (m) m.remove(); return }
  if (healingNotCharged()) { if (m) m.remove(); w.textContent = healingNoCountReason(surgeryDay.rec.s); return }
  const K = closedHealingBases(), again = repeatsOnSheet().heals, paid = K.filter(k => !again.includes(k)), p = getSurgeryHealingTariff();
  w.innerHTML = `<b>هیلینگ امانی</b>: ${formatNumber(K.length)} از ${formatNumber(B.length)} پایه${K.length ? ' — ' + esc(toothTxt(K)) : ''}${p ? ` · هر عدد ${formatNumber(p)} تومان · جمع <b>${formatNumber(healingCountAmount(Object.assign({ hl: paid.length, hlk: paid }, buildCountSessionDraft()), p))}</b> تومان${again.length ? ' (بدون تکراری)' : ''}` : ''}<br><span class="note">پولش گرفته و با برگرداندن هیلینگ پس داده می‌شود.</span>`;
  if (p) { if (m) m.remove(); return }
  if (!m) { w.insertAdjacentHTML('afterend', '<p class="msg warn td2hlw" id="td2HlW">⚠ تعرفه‌ی هیلینگ امانی («هیلینگ · هر واحد») هنوز در تنظیمات مشخص نشده؛ تا مدیر آن را وارد نکند، هیلینگ‌های بسته‌شده هزینه‌ای حساب نمی‌شوند.</p>') } }
/* the two boxes «آنکاوری» and «هیلینگ» of the surgery sheet, each with its own title (owner, 2026-12-25); the number being typed is left alone */
const buildCountRowHtml = (k, l, v, auto, note) => `<div class="sgcntr"><label class="f" for="sgCnt_${k}">${l}</label><input id="sgCnt_${k}" data-sgcnt="${k}" inputmode="numeric" maxlength="2" autocomplete="off" value="${formatNumber(v)}"><button type="button" class="btn sm ghost" data-sgcntauto="${k}"${v === auto ? ' hidden' : ''}>خودکار (${formatNumber(auto)})</button><span class="note" data-sgcntn="${k}">${note}</span></div>`;
const buildUncoveryCountNote = C => `خودکار: پایه‌های «کاور»${C.again ? ' بدون تکراری' : ''} (${formatNumber(C.ua)})`;
const buildHealingCountNote = C => { const p = getSurgeryHealingTariff(), one = Object.assign({ hl: C.hn, hlr: 1 }, buildCountSessionDraft()); return `خودکار: همه‌ی فیکسچرهای این جلسه${C.ha < C.units ? ' بدون فیکسچر برداشته‌شده یا تکراری' : ''} (${formatNumber(C.ha)})` + (p ? ` · هر عدد ${formatNumber(p)} تومان · جمع <b>${formatNumber(healingCountAmount(one, p))}</b> تومان` : ' · <b>تعرفه‌ی هیلینگ در تنظیمات خالی است</b>') + (planHealingMode(surgeryDay.rec.s) === 'd' ? ' · امانی' : ' · هزینه') };
const buildCountSessionDraft = () => ({ s: serializePlanSections(surgeryDay.s), imp: surgeryDay.imp, rh: getReimplantRule() });
/* why the healing box of a session has no number (a plan charged by count has one): one short line */
const healingNoCountReason = S => planHealingMark(S) === '0' ? 'در طرح «هزینه هیلینگ» زده نشده؛ هیلینگ این بیمار هزینه‌ای ندارد.'
  : planHealingMark(S) === '1' || planOverdentureBases(S) ? 'در این طرح هیلینگ فقط برای پایه‌های اوردنچر حساب می‌شود؛ این جلسه پایه‌ی اوردنچر ندارد.' /* a plan without a charge type (imp.ip.hlm) */ : 'در طرح این بیمار هزینه‌ی هیلینگ حساب نشده؛ هیلینگ هزینه‌ای ندارد.';
function paintSurgeryDayCounts() { const w = $('sgCntW'); if (!w) return; const C = surgeryDayCounts(), deposit = !!surgeryDay && !healingByCountToday() && healingDepositBases().length > 0; /* a deposit box: its line is #sgHlW (paintSurgeryHealingSummary) */
  const L = { uc: C.unc ? ['تعداد آنکاوری', C.un, C.ua, buildUncoveryCountNote(C)] : null, hl: C.heal ? ['تعداد هیلینگ', C.hn, C.ha, buildHealingCountNote(C)] : deposit ? '' : C.units > 0 && !surgeryDay.arc ? `<p class="note" data-cntwhy>${healingNoCountReason(surgeryDay.rec.s)}</p>` : null };
  Object.entries(L).forEach(([k, r]) => { const box = w.querySelector('[data-cntb="' + k + '"]'), body = box.querySelector('[data-cntbody]'), i = body.querySelector('[data-sgcnt]'); box.hidden = r === null;
    if (i && i === document.activeElement && Array.isArray(r)) { const [, v, a, t] = r, b = body.querySelector('[data-sgcntauto]'); b.hidden = v === a; b.textContent = 'خودکار (' + formatNumber(a) + ')'; body.querySelector('[data-sgcntn]').innerHTML = t; return }
    body.innerHTML = Array.isArray(r) ? buildCountRowHtml(k, ...r) : r || '' });
  w.hidden = L.uc === null && L.hl === null }
__onReady(()=>{const set = (k, v) => { if (!surgeryDay) return; const C = surgeryDayCounts(); if (k === 'hl') surgeryDay.hlT = v === C.ha ? null : v; else surgeryDay.ucT = v === C.ua ? null : v; surgeryDay.dirty = true };
  document.addEventListener('input', e => { const i = e.target, k = i && i.dataset && i.dataset.sgcnt; if (!k || !surgeryDay) return; const t = toEnglishDigits(String(i.value)).replace(/\D/g, ''); set(k, t === '' ? null : Math.min(99, Number(t))); paintSurgeryDayCounts() });
  document.addEventListener('focusout', e => { const i = e.target; if (i && i.dataset && i.dataset.sgcnt) setTimeout(paintSurgeryDayCounts, 0) });
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-sgcntauto]'); if (!b) return; e.preventDefault(); set(b.dataset.sgcntauto, null); paintSurgeryDayCounts() });});
/* the same two numbers in the review before the session is recorded */
function surgeryCountsReviewHtml(ses) { const C = surgeryDayCounts(), p = getSurgeryHealingTariff(), L = [C.unc ? 'آنکاوری: <b>' + formatNumber(C.un) + '</b>' : '', Number(ses.hlr) ? 'هیلینگ: <b>' + formatNumber(C.hn) + '</b>' + (p ? ' · ' + formatNumber(healingCountAmount(Object.assign({}, ses, { hl: C.hn }), p)) + ' تومان' : '') + (planHealingMode(surgeryDay.rec.s) === 'd' ? ' (امانی)' : '') : ''].filter(Boolean);
  return L.length ? `<div class="note" id="srCnt" style="margin:6px 0 0">${L.map(t => `<div>${t}</div>`).join('')}</div>` : '' }

/* the patient file */
/* the healings of the file on screen (hlReturn info) are kept with the file read (j.healings), so a file read again — a correction, a return, another device — asks again */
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
  const back = rest || (I.amts || [])[n - 1] || 0, ok = await askDialog({ title: 'عودت هیلینگ', msg: !back && I.fg ? `${formatNumber(n)} هیلینگ برگشت داده شد. هزینه‌ی آن بخشیده شده بود؛ پولی برنمی‌گردد و حساب پرونده عوض نمی‌شود. ثبت شود؟` : `${rest ? 'باقی‌مانده‌ی مبلغ هیلینگ‌های برگشته' : formatNumber(n) + ' هیلینگ برگشت داده شد'}؛ ${formatNumber(back)} تومان${I.fg ? ' (بدون بخش بخشیده‌شده)' : ''} از هزینه‌ی پرونده کم می‌شود و اگر بیمار پرداخت کرده، همان مبلغ به‌عنوان استرداد ثبت می‌شود (حسابدار پرداخت می‌کند). ثبت شود؟`, ok: 'ثبت' });
  if (!ok) return; t.disabled = true;
  try { const by = (($('rc_asst') || {}).value || currentUserName || ROLE_LBL[currentRole] || ''); const r = await api('hlReturn', { id, n, by, sendId: uuid() });
    toast((rest ? 'عودت باقی‌مانده ثبت شد' : `عودت ${formatNumber(r.n)} هیلینگ ثبت شد`) + (r.refund ? ` · استرداد ${formatNumber(r.refund)} تومان ثبت شد` : '') + '.'); try { openFile(id) } catch (x) { } }
  catch (err) { toast(err.message) } finally { t.disabled = false } });});
