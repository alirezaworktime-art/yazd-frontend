/* ---------- pl11: owner 2026-11-05 — reception «فقط ایمپلنت» / «فقط اوردنچر» beside «فقط پروتز»; «تعیین تکلیف مالی» by part (surgery / prosthesis / both) ---------- */
__onReady(()=>{(function () { const p = $('rc_ponly'), lb = p && p.closest('label'); if (!lb || $('rc_ionly')) return;
  lb.insertAdjacentHTML('afterend', '<label class="chk full rcponly"><input type="checkbox" id="rc_ionly"> فقط ایمپلنت — پروتز در جای دیگر انجام می‌شود</label><label class="chk full rcponly"><input type="checkbox" id="rc_oonly"> فقط اوردنچر</label>') })();});
const SINGLE_TREATMENT_CHECKBOX_IDS = ['rc_ponly', 'rc_ionly', 'rc_oonly'];
__onReady(()=>{document.addEventListener('change', e => { const t = e.target; if (!t || !SINGLE_TREATMENT_CHECKBOX_IDS.includes(t.id) || !t.checked) return; SINGLE_TREATMENT_CHECKBOX_IDS.forEach(id => { if (id !== t.id && $(id)) $(id).checked = false }) }, true);});
function addReceptionTreatmentScope(action, payload) { try { if (['queueAdd', 'queueUpdate', 'queueReopen'].includes(action) && payload && payload.patient && $('rc_ionly') && currentRole === 'staff') { payload.patient.iOnly = $('rc_ionly').checked ? 1 : 0; payload.patient.oOnly = $('rc_oonly').checked ? 1 : 0 } } catch (e) { } }

/* «فقط ایمپلنت»: no prosthesis part in the plan (crowns on implants, crowns, All on X / overdenture prosthesis) */
const markSectionsImplantOnly = (S, on) => { if (S && typeof S === 'object') try { Object.defineProperty(S, '_io', { value: !!on, enumerable: false, configurable: true, writable: true }) } catch (e) { } };
const markPlanImplantOnly = r => { if (!r || !r.h) return; const on = !!r.h.iOnly; markSectionsImplantOnly(r.s, on); (r.sx || []).forEach(s => markSectionsImplantOnly(s, on)); if (r.s2) markSectionsImplantOnly(r.s2, on) };
let implantOnlyCalcActive = false;
function dropProsthesisOfImplantOnlyPlan(r, x, o) { try { if ((r && r.s && r.s._io) || implantOnlyCalcActive) { o.pros = 0; if (x && x.pros) o.flat = 0 } } catch (e) { } }

/* (surgActual: the implantOnlyCalcActive flag around the base is merged into surgery/surgery-day.js) */
/* tag + «فقط اوردنچر» layout in the plan form */
let hiddenPlanSectionsShown = false;
function markSurgeryOrProsthesisOnlyForm() { if (!planForm || !planForm.h) return; markPlanImplantOnly(planForm); const io = !!planForm.h.iOnly, oo = !!planForm.h.oOnly, sn = $('staffNote'); let t = $('pl11Tag');
  if (!io && !oo) { if (t) t.remove(); document.querySelectorAll('.pl11hide').forEach(c => c.classList.remove('pl11hide')); const b = $('pl11More'); if (b) b.remove(); return }
  if (!t && sn) { sn.insertAdjacentHTML('afterend', '<div class="banner info" id="pl11Tag"></div>'); t = $('pl11Tag') } if (t) t.textContent = io ? 'فقط ایمپلنت — پروتز در جای دیگر انجام می‌شود؛ پارت پروتز در این طرح حساب نمی‌شود.' : 'فقط اوردنچر — بخش اوردنچر بالای فرم است.';
  if (oo && !surgeryDay) { const ov = document.querySelector('[data-sec="ovd"]'); if (!ov) return; const par = ov.parentElement, first = par.querySelector('[data-sec]'); if (first && first !== ov) par.insertBefore(ov, first);
    par.querySelectorAll(':scope > [data-sec]').forEach(c => { if (c.dataset.sec !== 'ovd') c.classList.toggle('pl11hide', !hiddenPlanSectionsShown) });
    let b = $('pl11More'); if (!b) { ov.insertAdjacentHTML('afterend', '<div class="btns" id="pl11More"><button type="button" class="btn sm ghost" data-pl11more="1"></button></div>'); b = $('pl11More') } b.querySelector('button').textContent = hiddenPlanSectionsShown ? 'پنهان کردن بقیه‌ی بخش‌ها' : 'نمایش بقیه‌ی بخش‌ها' } }

__onReady(()=>{document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-pl11more]'); if (!t) return; e.preventDefault(); hiddenPlanSectionsShown = !hiddenPlanSectionsShown; markSurgeryOrProsthesisOnlyForm() }, true);});
