/* ---------- m57a (owner, 2026-11-20):
   (1) All on X may also be Korean: the consultant / reception brand chips and the surgery day no longer force Italian (price unchanged);
   (2) the PDF of a patient who wants to think («بیمار می‌خواهد فکر کند») tells them to text «<name> مایل به درمان <n> واحد ایمپلنت در یزد
       می‌باشم.» to the number the manager sets in settings (kv m57sms);
   (3) the consultant keeps up to 5 patients open in a bar above the form and moves between them; unsaved changes stay (the device draft of
       every patient is kept and comes back when the patient is opened again). ---------- */
/* (1) */
/* setAllOnXBrandTitles is in consultant/plan-form-prep.js, beside its caller */
/* (2) */
const patientTabsState = { think: false, sms: null, tabs: [] };
async function loadKoreanSmsNumber(force) { if (patientTabsState.sms !== null && !force) return patientTabsState.sms; try { const j = await api('m57Sms', { op: 'get' }, { prio: 'bg', timeout: 10000 }); patientTabsState.sms = String(j.v || '') } catch (e) { if (patientTabsState.sms === null) patientTabsState.sms = '' } return patientTabsState.sms }
function countPlanImplantUnits(R) { try { return UNCOVER_CHARGED_SECTIONS.reduce((a, k) => a + (R && R.s && R.s[k] && PLAN_SECTION_BY_ID[k] ? getSectionQuantity(R.s[k], PLAN_SECTION_BY_ID[k]) : 0), 0) } catch (e) { return 0 } }
function buildKoreanSmsBlock(R, no) { const nm = String((R && R.h && R.h.name) || '').trim(), n = countPlanImplantUnits(R);
  const txt = `${nm} مایل به درمان ${n ? formatNumber(n) + ' واحد ایمپلنت ' : ''}در یزد می‌باشم.`;
  return textBlock('برای شروع درمان', [no ? `هر وقت تصمیم به انجام درمان گرفتید، متن زیر را به شماره‌ی ${toPersianDigits(no)} پیامک کنید:` : 'هر وقت تصمیم به انجام درمان گرفتید، متن زیر را برای کلینیک پیامک کنید:', '«' + txt + '»']) }
/* sendUndecided sets M57.think (and loads the number) in its single definition (consultant/consultant-undecided-plans-cheques-due.js), from here on */
var koreanSmsReady = 1;
/* buildPDF: the SMS block (window.M57PB) is now part of the single definition in pdf/built-pdf-writer-a4-pages.js */
/* settings: the number (manager) */
function mountKoreanSmsSetting() { const p = $('set_phone'); if (!p || $('m57sms')) return; const l = p.closest('label'); (l || p).insertAdjacentHTML('afterend', '<label class="f">شماره‌ی پیامک برای اعلام آمادگی درمان (در PDF بیمارِ «می‌خواهد فکر کند»)<input id="m57sms" inputmode="numeric" class="ltr" placeholder="09xxxxxxxxx" maxlength="15"></label>') }
__onReady(()=>{document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('#tabSet'); if (!t) return; setTimeout(async () => { try { mountKoreanSmsSetting(); const i = $('m57sms'); if (!i) return; i.dataset.v = await loadKoreanSmsNumber(true); i.value = i.dataset.v } catch (x) { } }, 50) });});
async function saveSmsNumberWithSettings(action, payload, opt, next) { const r = await next(action, payload, opt);
  try { if (action === 'settings' && currentRole === 'manager') { const i = $('m57sms'); if (i && i.value.trim() !== (i.dataset.v || '')) { const j = await next('m57Sms', { op: 'set', v: i.value.trim() }); i.dataset.v = j.v || ''; i.value = j.v || ''; patientTabsState.sms = j.v || '' } } } catch (e) { toast('شماره‌ی پیامک ذخیره نشد: ' + e.message, 1) }
  return r }
