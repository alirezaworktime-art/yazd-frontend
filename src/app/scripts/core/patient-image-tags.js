/* ---------- (2) image tags ---------- */
const IMAGE_TAG_TOOTH_QUADRANTS=[['UR',[8,7,6,5,4,3,2,1]],['UL',[1,2,3,4,5,6,7,8]],['LR',[8,7,6,5,4,3,2,1]],['LL',[1,2,3,4,5,6,7,8]]];
const parseImageTag=f=>{const m=/\[st=([a-z]*);t=([A-Z0-9,]*)\]/.exec(String(f&&f.note||''));return m?{st:m[1],t:m[2]?m[2].split(','):[]}:{st:'',t:[]}};
const serializeImageTag=t=>t&&(t.st||(t.t||[]).length)?`[st=${t.st||''};t=${(t.t||[]).join(',')}]`:'';
const buildImageTagText=t=>[t.st?NOTE_STAGE_LABELS[t.st]||'':'',t.t&&t.t.length?toothTxt(t.t):''].filter(Boolean).join(' · ');
/* stageNoteTagsHtml layers: base replaced by a18 (owner 2026-11-10): no per-image stage/tooth tagging — images are only grouped before/after implant (q6);
   the «مرحله‌ی این تصویر / دندان» block is gone, so this is always empty */
function stageNoteTagsHtml(){return ''}
/* buildPatientImagesTabHtml: the tags, the filter and the labels are now part of the single definition in pdf/p4-patient-images-radiographs.js */
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-pk3t],[data-pk3f]');if(!t)return;e.preventDefault();e.stopPropagation();
  if(t.dataset.pk3t){const k=t.dataset.pk3t,i=stageNotesState.tag.t.indexOf(k);if(i>=0)stageNotesState.tag.t.splice(i,1);else stageNotesState.tag.t.push(k);t.setAttribute('aria-pressed',String(i<0));return}
  stageNotesState.filt=t.dataset.pk3f||'';if(currentPatientFile&&!$('pfSheet').hidden)renderFile()},true);
document.addEventListener('change',e=>{if(e.target&&e.target.id==='pk3St')stageNotesState.tag.st=e.target.value},true);});
/* an image added to the open file gets its tag in its note */
function tagUploadedImage(action,payload){try{if(action==='fileAdd'&&payload&&payload.file&&currentPatientFile&&payload.id===currentPatientFile.id){const tg=serializeImageTag(stageNotesState.tag);if(tg)payload.file.note=(tg+' '+String(payload.file.note||'')).trim()}}catch(e){}}
