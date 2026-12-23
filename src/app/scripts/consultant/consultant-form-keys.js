/* (1) duplicate patient = same national id */
/* (now findPatientWithSameNationalId itself in consultant/id1-patient-identity-cheques.js) */
/* (2) All on X lower jaw: only Plus fixtures (getAllOnXBaseMix / buildAllOnXBaseMixHtml: merged into surgery/form-render.js) */
__onReady(()=>{document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-mx]'); if (t && /^L:/.test(t.dataset.mx)) { e.preventDefault(); e.stopImmediatePropagation() } }, true);
/* (3) consultant form: Enter confirms the field and moves to the next one */
document.addEventListener('keydown', e => { if (e.key !== 'Enter' || e.shiftKey || e.ctrlKey || e.altKey || e.isComposing || currentRole !== 'consultant') return; const t = e.target, R = $('viewForm'); if (!R || R.hidden || !t || !R.contains(t) || !t.matches('input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit])')) return;
  e.preventDefault(); const L = [...R.querySelectorAll('input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([disabled]):not([readonly]),select:not([disabled])')].filter(x => x.offsetParent !== null); const n = L[L.indexOf(t) + 1]; if (n) { n.focus(); if (n.select && n.tagName === 'INPUT') try { n.select() } catch (x) { } } else { try { focusSheetSaveButton(R, t) } catch (x) { t.blur() } } }, true);}); /* cl15 #7: after the last field, the save button */
