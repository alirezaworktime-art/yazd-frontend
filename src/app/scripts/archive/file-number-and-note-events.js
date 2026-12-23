/* clicks */
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-fxclose],[data-fxfile],#fxFnGo,[data-fxsdset],[data-ntadd],[data-fxnedit],[data-ntall],[data-fxnk],#fxNtGo,#fxNtDel,#fxNtClr,.pbar .ps[data-ntst],#fxArcNew,#fxArcOnly,[data-fxarced],#fxImpAdd,[data-fxirm],[data-fxaopen],#fxaGo');if(!t)return;
  e.preventDefault();e.stopPropagation();const d=t.dataset;
  if(d.fxclose){hideSheet(d.fxclose);return}
  if(d.fxfile!==undefined&&t.hasAttribute('data-fxfile')){openFileNumberSheet(d.fxfile,d.fxcur||'');return}
  if(t.id==='fxFnGo'){saveFileNumber(d.id,$('fxFnIn').value,t).then(ok=>{if(ok)showSavedAndClose('fxFnSheet')});return}
  if(d.fxsdset){const i=document.querySelector('[data-fxsdin="'+CSS.escape(d.fxsdset)+'"]');saveFileNumber(d.fxsdset,i?i.value:'',t);return}
  if(d.ntadd){openNoteEditor(d.ntadd,{name:d.ntn||''});return}
  if(d.fxnedit){const n=((currentPatientFile&&currentPatientFile.j&&currentPatientFile.j.notes)||[]).find(x=>x.id===d.fxnedit);if(n)openNoteEditor(currentPatientFile.id,{note:n});return}
  if(d.ntall){currentPatientFile.ntAll=true;renderFile();return}
  if(d.fxnk){setNoteKind(d.fxnk);return}
  if(t.id==='fxNtGo'){saveNote(t);return}if(t.id==='fxNtDel'){deleteNote(t);return}if(t.id==='fxNtClr'){if(notePad)notePad.clear();return}
  if(d.ntst&&currentPatientFile){openNoteEditor(currentPatientFile.id,{stage:d.ntst});return}
  if(t.id==='fxArcNew'){openPaperFile(null);return}
  if(t.id==='fxArcOnly'){paperFilesOnlyFilter=!paperFilesOnlyFilter;renderList();return}
  if(d.fxarced){if(currentPatientFile&&currentPatientFile.j&&currentPatientFile.id===d.fxarced)openPaperFile(currentPatientFile.j);return}
  if(t.id==='fxImpAdd'){readPaperFileForm();paperFileForm.imps.push({});renderPaperFileForm();return}
  if(d.fxirm!==undefined&&t.hasAttribute('data-fxirm')){readPaperFileForm();paperFileForm.imps.splice(Number(d.fxirm),1);renderPaperFileForm();return}
  if(d.fxaopen!==undefined&&t.hasAttribute('data-fxaopen')){readPaperFileForm();paperFileForm.open=d.fxaopen==='1';renderPaperFileForm();return}
  if(t.id==='fxaGo'){savePaperFileForm(t);return}},true);
document.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const t=e.target.closest&&e.target.closest('.pbar .ps[data-ntst]');if(!t||!currentPatientFile)return;e.preventDefault();openNoteEditor(currentPatientFile.id,{stage:t.dataset.ntst})});
document.addEventListener('change',e=>{const t=e.target;if(t&&t.id==='fxa_type'&&paperFileForm){readPaperFileForm();paperFileForm.stage='';renderPaperFileForm()}});
