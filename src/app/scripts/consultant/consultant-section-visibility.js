let unselectedTreatmentsShown = false;
/* consultant — only the chosen treatments */
/* the button of the unchosen treatments in the bar below the form. Here (not in a later script) because a plan restored on reload is drawn before
   the later scripts run */
function mountConsultantMoreButton(){const b=$('m11More'),bar=document.querySelector('#formBar .btns');let x=$('m48BarMore');
  if(!b||currentRole!=='consultant'||(typeof surgeryDay!=='undefined'&&surgeryDay)){if(x)x.remove();return}
  const bt=b.querySelector('button');if(bt){bt.className='m48more';bt.dataset.on=unselectedTreatmentsShown?'1':'0'}
  if(!bar)return;if(!x){bar.insertAdjacentHTML('afterbegin','<button class="btn" id="m48BarMore" type="button" data-m11more="1"></button>');x=$('m48BarMore')}
  x.textContent=unselectedTreatmentsShown?'پنهان کردن انتخاب‌نشده‌ها':'درمان‌های انتخاب‌نشده'}
/* mountConsultantMoreButton runs after every call, also after an early exit */
function updateConsultantSectionVisibility(init) { vis: { if (currentRole !== 'consultant' || surgeryDay || !planForm) break vis; const S = getActiveSections(), pv = { s: S, brand: 'ko', pay: {} }; const cards = [...document.querySelectorAll('#viewForm [data-sec]')]; if (!cards.length) break vis;
  const used = c => { try { return !!isSectionUsed(pv, PLAN_SECTION_BY_ID[c.dataset.sec]) } catch (e) { return true } };
  if (init) cards.forEach(c => c.classList.toggle('m11hide', !used(c)));
  else cards.forEach(c => { if (used(c)) c.classList.remove('m11hide') });
  const hid = cards.filter(c => c.classList.contains('m11hide')), any = cards.some(used);
  if (!any) { cards.forEach(c => c.classList.remove('m11hide')); const b0 = $('m11More'); if (b0) b0.remove(); break vis }
  const last = cards[cards.length - 1]; let b = $('m11More');
  if (!hid.length && !unselectedTreatmentsShown) { if (b) b.remove(); break vis }
  if (!b) { last.insertAdjacentHTML('afterend', '<div class="btns" id="m11More"><button type="button" class="btn sm ghost" data-m11more="1"></button></div>'); b = $('m11More') }
  document.querySelectorAll('#viewForm .m11hide').forEach(c => c.classList.toggle('m11show', unselectedTreatmentsShown));
  b.querySelector('button').textContent = unselectedTreatmentsShown ? 'پنهان کردن درمان‌های انتخاب نشده' : 'درمان‌های انتخاب نشده در طرح درمان' }
  try { mountConsultantMoreButton() } catch (e) { } }
__onReady(()=>{document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-m11more]'); if (!t) return; e.preventDefault(); unselectedTreatmentsShown = !unselectedTreatmentsShown; updateConsultantSectionVisibility(false) });});
/* consultant — «کامل / فقط پایه ایمپلنت / فقط پروتز» */
function renderTreatmentTypeChips() { if (currentRole !== 'consultant' || surgeryDay || !planForm || !planForm.h) { const x = $('m11Mode'); if (x) x.remove(); return } let w = $('m11Mode'); const sn = $('staffNote');
  if (!w) { if (!sn) return; sn.insertAdjacentHTML('afterend', '<div class="chips m11mode" id="m11Mode"></div>'); w = $('m11Mode') }
  const m = planForm.h.iOnly ? 'i' : planForm.h.pOnly ? 'p' : '';
  w.innerHTML = '<span class="sgh">نوع درمان:</span>' + [['', 'کامل (ایمپلنت + پروتز)'], ['i', 'فقط پایه ایمپلنت'], ['p', 'فقط پروتز']].map(([k, l]) => `<button type="button" class="chip" data-m11m="${k}" aria-pressed="${k === m}">${l}</button>`).join('') }
__onReady(()=>{document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-m11m]'); if (!t || !planForm || !planForm.h || currentRole !== 'consultant') return; e.preventDefault(); const m = t.dataset.m11m;
  planForm.h.iOnly = m === 'i' ? 1 : 0; planForm.h.pOnly = m === 'p' ? 1 : 0; if (m) planForm.h.oOnly = 0; markPlanChanged(); try { markSurgeryOrProsthesisOnlyForm() } catch (x) { } recalcPlanForm(); renderTreatmentTypeChips(); try { renderPatientSummary() } catch (x) { } });});

/* All on X → only Italian or Korean: these brand groups are disabled */
const isAllOnXSelected = S => { try { const s = S && S.aox; return !!(s && (getSectionQuantity(s, PLAN_SECTION_BY_ID.aox) || chipSel(s))) } catch (e) { return false } };
const listBrandsOffForAllOnX = () => BRANDS.map(b => b.k).filter(k => !ALL_ON_X_BRANDS.includes(k));
/* the title of a brand not allowed for All on X (here for the same reason) */
const ALL_ON_X_BRAND_NOTICE = 'برای All on X فقط برند ایتالیایی یا کره‌ای';
const setAllOnXBrandTitles = root => { try { (root || document).querySelectorAll('.m11off').forEach(b => { if (b.title) b.title = ALL_ON_X_BRAND_NOTICE }) } catch (e) { } };
/* setAllOnXBrandTitles runs after every call, also after an early exit */
function updateConsultantBrandTotals() { br: { if (!['consultant', 'staff'].includes(currentRole) || surgeryDay || !planForm) break br; const bt = $('brandTotals'); if (!bt) break br; const on = isAllOnXSelected(getActiveSections());
  listBrandsOffForAllOnX().forEach(k => bt.querySelectorAll(`[data-brand="${k}"]`).forEach(b => { b.disabled = on; b.classList.toggle('m11off', on); if (on) b.title = 'برای All on X فقط برند ایتالیایی'; else b.removeAttribute('title') })) }
  try { setAllOnXBrandTitles($('brandTotals')) } catch (e) { } }
/* after a calculation: brand buttons, hidden sections, and the uncovering line under the implant sections */
function refreshConsultantTotalsAndSections() { try { updateConsultantBrandTotals(); updateConsultantSectionVisibility(false);
  if (!surgeryDay && planForm) UNCOVER_CHARGED_SECTIONS.forEach(id => { const el = document.getElementById('calc_' + id); if (!el) return; el.querySelectorAll('.m11unc').forEach(z => z.remove()); const t = buildUncoverChargeText({ s: getActiveSections(), pay: planForm.pay }, PLAN_SECTION_BY_ID[id]); if (t) el.insertAdjacentHTML('beforeend', `<div class="m11unc">${esc(t)}</div>`) }) } catch (e) { } }
