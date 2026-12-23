/* (3) tabs of open patients — the consultant (plan form) and, since sgo1 (owner 2026-12-09), the surgery cartable (surgery sheet; opened from the queue) */
const PATIENT_TABS_KEY_PREFIX = 'm57tabs:', MAX_PATIENT_TABS = 5;
const canUsePatientTabs = () => currentRole === 'consultant' || currentRole === 'surgery';
const loadPatientTabs = () => { try { const a = JSON.parse(sessionStorage.getItem(PATIENT_TABS_KEY_PREFIX + currentRole) || '[]'); patientTabsState.tabs = Array.isArray(a) ? a.filter(x => x && x.id).slice(0, MAX_PATIENT_TABS) : [] } catch (e) { patientTabsState.tabs = [] } };
const storePatientTabs = () => { try { sessionStorage.setItem(PATIENT_TABS_KEY_PREFIX + currentRole, JSON.stringify(patientTabsState.tabs)) } catch (e) { } };
const hasPatientDraft = id => { try { return !!localStorage.getItem((currentRole === 'surgery' ? getSurgeryDraftKey(id) : PLAN_DRAFT_KEY_PREFIX + id)) } catch (e) { return false } };
/* the patient open on screen now, and whether it has changes not yet on the device */
const getOpenPatientId = () => currentRole === 'surgery' ? (!$('viewSurg').hidden && surgeryDay && surgeryDay.id && !surgeryDay.arc ? surgeryDay.id : '') : (!$('viewForm').hidden && planForm && planForm.id ? planForm.id : '');
const hasUnsavedPatientChanges = () => currentRole === 'surgery' ? !!(surgeryDay && surgeryDay.dirty) : !!planFormDirty;
const stashOpenPatientDraft = () => { try { if (currentRole === 'surgery') saveSurgeryDraft(); else if (planForm && planForm.id && planFormDirty) savePlanDraft() } catch (e) { } };
function renderPatientTabsBar() { let b = $('m57Bar'); const on = canUsePatientTabs() && patientTabsState.tabs.length && (!(currentRole === 'surgery' ? $('viewSurg') : $('viewForm')).hidden || !$('viewQueue').hidden);
  if (!on) { if (b) b.hidden = true; return } if (!b) { const nav = $('nav'); if (!nav) return; nav.insertAdjacentHTML('afterend', '<div class="m57bar" id="m57Bar" role="tablist" aria-label="بیماران باز"></div>'); b = $('m57Bar') }
  const cur = getOpenPatientId();
  b.innerHTML = patientTabsState.tabs.map(t => `<span class="m57t${t.id === cur ? ' on' : ''}"><button type="button" role="tab" aria-selected="${t.id === cur}" data-m57o="${esc(t.id)}">${esc(t.name || 'بیمار')}${hasPatientDraft(t.id) && t.id !== cur ? ' <i class="m57d" title="تغییرات ذخیره‌نشده">●</i>' : ''}</button><button type="button" class="m57x" data-m57c="${esc(t.id)}" aria-label="بستن ${esc(t.name || '')}">×</button></span>`).join('') + `<button type="button" class="m57q" data-m57q="1">${$('viewQueue').hidden ? '+ بیمار دیگر' : 'کارتابل'}</button>`;
  b.hidden = false }
function addConsultantPatientTab(id, nm) { if (!canUsePatientTabs() || !id) return; loadPatientTabs(); nm = String(nm || '').trim(); const i = patientTabsState.tabs.findIndex(t => t.id === id);
  if (i >= 0) patientTabsState.tabs[i].name = nm || patientTabsState.tabs[i].name; else { patientTabsState.tabs.push({ id, name: nm }); if (patientTabsState.tabs.length > MAX_PATIENT_TABS) { const j = patientTabsState.tabs.findIndex(t => t.id !== id); patientTabsState.tabs.splice(j, 1) } } storePatientTabs() }
function dropConsultantPatientTab(id) { loadPatientTabs(); patientTabsState.tabs = patientTabsState.tabs.filter(t => t.id !== id); storePatientTabs() }

/* leaveForm: closing the patient's tab is now part of the single definition in pdf/background-send-queue-doctor-never.js; the surgery sheet: openQueuePatient (surgery/roles-live-queue-reception.js) adds the tab, surgCommit drops it */
function keepConsultantDraftOnLeave(v) { try { if (currentRole === 'consultant' && v !== 'form' && planForm && planForm.id && planFormDirty && !$('viewForm').hidden) savePlanDraft() } catch (e) { } }

async function openConsultantPatientTab(id) { if (getOpenPatientId() === id) return; stashOpenPatientDraft();
  const x = (typeof queueItems !== 'undefined' ? queueItems : []).find(v => v.id === id);
  if (currentRole === 'surgery') { if (x) { await openQueuePatient({ disabled: false, dataset: { qopen: id }, classList: { add() { }, remove() { } } }); return }
    if (!(typeof queueItems !== 'undefined' && queueItems.length)) { toast('کارتابل هنوز بار نشده؛ چند ثانیه‌ی دیگر دوباره بزنید.'); try { pollQueue(true) } catch (e) { } return }
    dropConsultantPatientTab(id); toast('این بیمار دیگر در کارتابل جراحی نیست؛ از نوار برداشته شد.' + (hasPatientDraft(id) ? ' کارهای ثبت‌نشده‌اش روی همین دستگاه می‌ماند.' : ''), 1); return }
  if (x && ['consult', 'consulting'].includes(x.queue)) { const fake = { disabled: false, dataset: { qopen: id }, classList: { add() { }, remove() { } } }; await openQueuePatient(fake); return }
  try { const j = await api('get', { id }); const sd = j.data || {}, nd = newestDoc(id, sd), r = fromDoc(id, nd || sd); ['status', 'jalali', 'emailStatus', 'pdfName', 'edits'].forEach(k => { if (j[k] !== undefined && j[k] !== '' && j[k] !== null) r[k] = j[k] });
    openForm(r); if (nd) { planFormDirty = true; toast('آخرین تغییراتِ ذخیره‌نشده‌ی این بیمار روی این دستگاه بازیابی شد.') } } catch (e) { toast(e.message, 1) } }
__onReady(()=>{document.addEventListener('click', async e => { const t = e.target.closest && e.target.closest('[data-m57o],[data-m57c],[data-m57q]'); if (!t) return; e.preventDefault(); e.stopImmediatePropagation();
  if (t.dataset.m57q) { showView('queue'); return }
  if (t.dataset.m57c) { const id = t.dataset.m57c, open = getOpenPatientId() === id;
    /* unsaved changes: the one question «آیا تغییرات ذخیره شوند؟» (surgery/unsaved-data-guard.js). The patient on screen: بله = the form's save; another
       patient's device draft: بله = open that patient to save it there; خیر = the draft is deleted and the tab closes; انصراف = nothing changes */
    const tab = patientTabsState.tabs.find(x => x.id === id) || {}, d = open ? findUnsavedFormData() : (hasPatientDraft(id) ? { who: tab.name || '', what: currentRole === 'surgery' ? 'روز جراحی' : 'فرم طرح درمان', save: async () => { await openConsultantPatientTab(id); return 'stay' }, drop: () => { try { if (currentRole === 'surgery') deleteSurgeryDraft(id); else deletePlanDraft(id) } catch (x) { } } } : null);
    if (d) { const a = await askUnsavedDataAction(d); if (a === 'back') return; if (a === 'drop') d.drop() }
    else if (open) stashOpenPatientDraft();
    dropConsultantPatientTab(id); if (open) showView('queue'); else renderPatientTabsBar(); return }
  t.disabled = true; try { await openConsultantPatientTab(t.dataset.m57o) } finally { t.disabled = false; renderPatientTabsBar() } }, true);
/* a reload with a saved login (core/boot.js) shows the cartable before this script runs: draw the bar of the tabs kept in this browser tab once now */
try { if (canUsePatientTabs()) { loadPatientTabs(); renderPatientTabsBar() } } catch (e) { }});
