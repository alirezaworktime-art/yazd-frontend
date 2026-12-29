/* ---------- leaving a file form with unsaved changes asks «آیا تغییرات ذخیره شوند؟» بله / خیر / انصراف (owner, 2026-12-21) — plan form (doctor,
   consultant), paper file, surgery day, reception and the patient file (prosthesis session, lab order), and closing a patient's tab in the open-patients bar.
   بله = the form's own save (with its checks; a failed save stays); خیر = leave, the file stays as last saved and the device draft is deleted; انصراف = stay.
   A closed browser tab or a power cut still keeps a draft on the device and the next opening offers it back ---------- */
var unsavedGuardState = { by: false, busy: false };
const isElementVisible = id => { const e = $(id); return !!e && !e.hidden };
function dirtyOpenSheets() { return ['rcSheet', 'pfSheet'].map(id => $(id)).filter(sh => sh && !sh.hidden && isSheetDirty(sh)) }
const userEditedSheets = new WeakSet();
__onReady(()=>{document.addEventListener('input', e => { if (!e.isTrusted) return; const sh = e.target && e.target.closest && e.target.closest('#rcSheet,#pfSheet'); if (sh) userEditedSheets.add(sh) }, true);
document.addEventListener('change', e => { if (!e.isTrusted) return; const sh = e.target && e.target.closest && e.target.closest('#rcSheet,#pfSheet'); if (sh) userEditedSheets.add(sh) }, true);});
function isSheetDirty(sh) { try { if (!userEditedSheets.has(sh)) return false; const s = windowDrafts.snap.get(sh); if (!s) return false; const now = readWindowValues(sh); for (const k in now) if (now[k] !== (s.vals[k] ?? '') && String(now[k]).trim() !== '') return true; return sh.id === 'pfSheet' && typeof labOrderDraft !== 'undefined' && !!labOrderDraft && !!(labOrderDraft.teeth || []).length } catch (e) { return false } }
/* what is unsaved on screen now: { who, what, save(), drop() } */
function findUnsavedFormData() {
  try { if (typeof planFormDirty !== 'undefined' && planFormDirty && isElementVisible('viewForm') && planForm) return { who: (planForm.h && planForm.h.name) || planForm.name || '', what: 'فرم طرح درمان', save: async () => { if (planForm.status === 'new') planForm.status = 'draft'; await saveRecord(planForm); planFormDirty = false; return true }, drop: () => { try { if (planForm.id) deletePlanDraft(planForm.id) } catch (e) {} planFormDirty = false } } } catch (e) {}
  try { if (paperFile && paperFile.dirty && isElementVisible('viewArc6')) return { who: paperFile.name || '', what: 'پرونده‌ی جا مانده', save: async () => { const b = $('a6Save'); await savePaperFile(b); for (let i = 0; i < 40; i++) { if (!paperFile || !isElementVisible('viewArc6')) return true; if ($('a6Msg') && /err/.test($('a6Msg').className) && $('a6Msg').textContent.trim()) return false; await new Promise(r => setTimeout(r, 200)) } return !paperFile }, drop: () => { deleteArchiveFormDraft(paperFile); paperFile.dirty = false } } } catch (e) {}
  /* surgery day: «بله» runs «ثبت جلسه» (its checks, then the session review where the session is recorded); the page stays so nothing is recorded unseen */
  try { if (surgeryDayChanged()) return { who: (surgeryDay.rec && surgeryDay.rec.h && surgeryDay.rec.h.name) || '', what: 'روز جراحی', save: async () => { surgSave($('sgSave')); return 'stay' }, drop: () => { deleteSurgeryDraft(surgeryDay.id); surgeryDay.dirty = false } } } catch (e) {}
  return null }
/* the surgery sheet differs from how it was opened (a click alone sets surgeryDay.dirty; getSurgeryDraftSignature / surgeryDay.b0 compare the content) */
function surgeryDayChanged() { return !!(typeof surgeryDay !== 'undefined' && surgeryDay && !surgeryDay.arc && surgeryDay.dirty && isElementVisible('viewSurg') && !(surgeryDay.b0 && getSurgeryDraftSignature() === surgeryDay.b0)) }
/* askUnsavedDataAction(d): the one dialog for every file form — «آیا تغییرات ذخیره شوند؟» بله / خیر / انصراف; Escape or a click outside = انصراف.
   d.save() → true (saved: go on), false (not saved: stay, with a toast) or 'stay' (the form shows its own next step: stay quietly). Resolves 'save' / 'drop' / 'back'. */
function askUnsavedDataAction(d) { return new Promise(res => { let s = $('m4Sh'); if (!s) { s = document.createElement('div'); s.className = 'sheet'; s.id = 'm4Sh'; document.body.appendChild(s) }
  s.innerHTML = `<div class="in m4in m13in" role="dialog" aria-modal="true" aria-labelledby="m4T"><h3 id="m4T">آیا تغییرات ذخیره شوند؟</h3>${d.who || d.what ? `<p class="note">${esc([d.what, d.who].filter(Boolean).join(' · '))}</p>` : ''}<div class="msg" id="m4Msg" role="alert"></div>
    <div class="btns"><button type="button" class="btn" data-m4a="save">بله</button><button type="button" class="btn ghost" data-m4a="drop">خیر</button><button type="button" class="btn ghost" data-m4a="back">انصراف</button></div></div>`;
  s.hidden = false; const done = v => { s.hidden = true; s.onclick = null; document.removeEventListener('keydown', esc1, true); res(v) };
  const esc1 = e => { if (e.key === 'Escape' && !s.hidden) { e.preventDefault(); done('back') } }; document.addEventListener('keydown', esc1, true);
  s.onclick = async e => { const b = e.target.closest && e.target.closest('[data-m4a]'); if (e.target === s) { done('back'); return } if (!b) return; e.stopPropagation(); const a = b.dataset.m4a; if (a !== 'save') { done(a); return }
    b.disabled = true; const m = $('m4Msg'); m.className = 'msg'; m.textContent = 'در حال ذخیره…'; let ok = false; try { ok = await d.save() } catch (er) { m.className = 'msg err'; m.textContent = 'ذخیره نشد: ' + er.message; b.disabled = false; return }
    if (ok === 'stay') done('back'); else if (ok) done('save'); else { done('back'); toast('ذخیره نشد؛ پیام قرمز صفحه را ببینید و کامل کنید.', true) } };
  setTimeout(() => { const b = s.querySelector('[data-m4a="save"]'); if (b) b.focus() }, 50) }) }
/* navigation: tiles, top tabs, logout, «انصراف» of the paper file, «بازگشت به کارتابل» of the surgery day */
const isNavigationButton = t => t && (t.matches('#tiles .htile[data-tile]') && !t.matches('[data-tile="m1more"]') || /^tab[A-Z]/.test(t.id || '') || t.id === 'a6Cancel' || t.id === 'sgBack' || t.hasAttribute('data-gocal'));
__onReady(()=>{window.addEventListener('click', async e => { if (unsavedGuardState.by) return; const t = e.target && e.target.closest && e.target.closest('button,a'); if (!isNavigationButton(t)) return;
  const d = findUnsavedFormData(); if (!d) return; e.preventDefault(); e.stopImmediatePropagation(); if (unsavedGuardState.busy) return; unsavedGuardState.busy = true;
  try { const a = await askUnsavedDataAction(d); if (a === 'back') return; if (a === 'drop') d.drop(); await new Promise(r => setTimeout(r, 0)); unsavedGuardState.by = true; try { continueNavigation(t) } finally { unsavedGuardState.by = false } } finally { unsavedGuardState.busy = false } }, true);});
/* go on with what the user pressed, after the answer's own click has finished (a save can answer within that click): a tile goes straight to its
   section (a save may have folded the tiles, and a tap on the folded current tile only unfolds them); a tab or button is pressed again as it is on the page now */
function continueNavigation(t) { const k = t.dataset && t.dataset.tile; if (k && t.matches('.htile')) { openRoleTile(k); return } (t.isConnected ? t : (t.id && $(t.id)) || t).click() }
/* patient-file / reception windows: closing with typed text asks the same question */
async function askSaveDirtySheet(sh, go) { if (unsavedGuardState.busy) return; unsavedGuardState.busy = true; try { const head = (sh.querySelector('h2,h3') || {}).textContent || '';
    const a = await askUnsavedDataAction({ what: head.trim().slice(0, 60) || 'پنجره', who: '', save: () => saveSheetForm(sh) });
    if (a === 'back') return; if (a === 'drop') { try { const S0 = windowDrafts.snap.get(sh); windowDrafts.drafts.delete(S0.head); listWindowFields(sh).forEach((el, i) => { const k = getWindowFieldKey(el, i); if (!(k in S0.vals)) return; if (el.type === 'checkbox' || el.type === 'radio') el.checked = S0.vals[k] === '1'; else el.value = S0.vals[k]; el.dispatchEvent(new Event('input', { bubbles: true })) }) } catch (x) {} try { if (sh.id === 'pfSheet' && typeof currentPatientFile !== 'undefined' && currentPatientFile) windowDrafts.lo.delete(currentPatientFile.id) } catch (x) {} userEditedSheets.delete(sh); persistSheetDrafts(); const L = readSheetDrafts('live'); try { delete L[windowDrafts.snap.get(sh).head] } catch (x) {} writeSheetDrafts('live', L) }
    if (sh.hidden) return; /* the save closed the window itself */
    unsavedGuardState.by = true; try { go() } finally { unsavedGuardState.by = false } } finally { unsavedGuardState.busy = false } }
/* «بله» in a window: press the save button of the form that holds the changed field (nearest one up from the field: «ثبت …» / «ذخیره …» / «ارسال …»),
   then wait for its answer: the window closed or no new error = saved (the window's start state is taken again); a new red message = not saved (stay).
   Without a changed field or a save button (e.g. only the lab-order teeth) the text is kept on the device as before. */
function changedSheetField(sh) { const s = windowDrafts.snap.get(sh); if (!s) return null; return listWindowFields(sh).find((e, i) => { const k = getWindowFieldKey(e, i), v = getWindowFieldValue(e); return v !== (s.vals[k] ?? '') && String(v).trim() !== '' }) || null }
function sheetSaveButton(sh, f) { const ok = b => !b.disabled && !b.hidden && b.offsetParent !== null && !b.classList.contains('ghost') && /^(ثبت|ذخیره|ارسال)/.test((b.textContent || '').trim());
  for (let n = f && f.parentElement; n && n !== sh.parentElement; n = n.parentElement) { const b = [...n.querySelectorAll('button')].find(ok); if (b) return b } return null }
async function saveSheetForm(sh) { const b = sheetSaveButton(sh, changedSheetField(sh));
  if (!b) { saveWindowDraft(sh); persistSheetDrafts(); userEditedSheets.delete(sh); return true }
  const errs = () => [...sh.querySelectorAll('.msg.err')].filter(m => m.offsetParent !== null && m.textContent.trim()).map(m => m.textContent.trim()).join('|'), e0 = errs();
  b.click(); for (let i = 0; i < 60; i++) { await new Promise(r => setTimeout(r, 200)); if (sh.hidden) return true; const e1 = errs(); if (e1 && e1 !== e0) return false; if (i >= 5 && (!b.isConnected || !b.disabled)) break }
  if (sh.hidden) return true; if (errs() && errs() !== e0) return false;
  windowDrafts.snap.set(sh, { vals: readWindowValues(sh), head: getWindowDraftId(sh) }); userEditedSheets.delete(sh); persistSheetDrafts(); return true }
__onReady(()=>{window.addEventListener('click', e => { if (unsavedGuardState.by) return; const t = e.target; if (!t || !t.closest) return;
  const sh = t.classList && t.classList.contains('sheet') ? t : null, btn = !sh && t.closest('button'), host = sh || (btn && btn.closest('.sheet'));
  if (!host || !['rcSheet', 'pfSheet'].includes(host.id) || host.hidden) return;
  if (btn) { const close = /(Close|Cancel)$/.test(btn.id || '') || /^(بستن|انصراف)$/.test((btn.textContent || '').trim()); if (!close) return }
  else if (windowDrafts.down !== sh) return;
  if (!isSheetDirty(host)) return; e.preventDefault(); e.stopImmediatePropagation();
  askSaveDirtySheet(host, () => { if (btn) btn.click(); else { closeWindow(host) } }) }, true);});
/* a closed tab or reload: the browser's own warning when something is unsaved */
__onReady(()=>{window.addEventListener('beforeunload', e => { try { saveArchiveFormDraft(); try { saveSurgeryDraft() } catch (x) {} if ((paperFile && paperFile.dirty && isElementVisible('viewArc6')) || dirtyOpenSheets().length || hasReceiptEdits()) { e.preventDefault(); e.returnValue = '' } } catch (x) {} });});
