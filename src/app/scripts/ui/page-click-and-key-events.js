document.addEventListener('click',async e=>{const t=e.target.closest('button,a');if(!t)return;
  if(t.id==='themeBtn'){nextTheme();return}
  if(t.dataset.file!==undefined){openFile(t.dataset.file,t.dataset.fname,t.dataset.ftab,t.dataset.flab);return}
  if(t.id==='pfClose'){$('pfSheet').hidden=true;return}
  if(t.hasAttribute('data-pfclose')){$('pfSheet').hidden=true;return}
  if(t.dataset.lfilt){archiveStageFilter=t.dataset.lfilt;renderFilt();renderList();return}
  if(t.id==='sumCopy'){const s=patientSummary();try{await navigator.clipboard.writeText(s);toast('خلاصه‌ی طرح کپی شد؛ در واتس‌اپ یا پیامک بفرستید.')}catch(err){$('sumBox').hidden=false;$('sumTxt').value=s;$('sumTxt').select()}return}
  if(t.id==='sumWa'){const w=buildWhatsAppLink(planForm.h.phone,patientSummary());if(!w){alertMsg('شماره موبایل بیمار وارد نشده.');return}window.open(w,'_blank');return}});
document.addEventListener('input',e=>{if(['rc_nid','rc_phone','rc_name'].includes(e.target.id))scheduleDuplicateCheck()});
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;const sh=[...document.querySelectorAll('.sheet:not([hidden])')].pop();if(sh&&sh.dataset.asks){if(!e.defaultPrevented)pressWindowCloseButton(sh);return}if(sh&&sh.id!=='cSheet'&&!confirmBusy)sh.hidden=true});
