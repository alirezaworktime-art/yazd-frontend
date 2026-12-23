/* reception: send any patient to the doctor's inbox (existing plan is reopened; plan in surgery → new plan) */
/* sendToDoctor: base + ux6 (ui/ux6-duplicate-unused-options-removed.js: open the reception tile first) + ux8 (ui/ux8-error-prevention-confirm-irreversible.js:
   a half-filled admission form asks before it is cleared); run order: ux8 question, ux6 tile, base */
async function sendToDoctor(pid,name,phone){try{if(ROLE==='staff'&&!RC_EDIT&&((($('rc_name')||{}).value||'').trim()||(($('rc_phone')||{}).value||'').trim())){const ok=await uxAsk({title:'فرم پذیرش نیمه‌کاره',msg:'فرم پذیرش «'+($('rc_name').value.trim()||$('rc_phone').value.trim())+'» هنوز ارسال نشده و پاک می‌شود. ادامه می‌دهید؟',ok:'بله، پاک شود',cancel:'نه، برگرد',danger:true});if(!ok)return}}catch(e){}
  try{if(ROLE==='staff'&&$('viewRecep').hidden)goTile('plan')}catch(e){}
  if(ROLE!=='staff')return;rcReset();let note='';
  if(pid){try{const j=await api('get',{id:pid},{timeout:12000});const q=j.queue||'',d=j.data||{},h=d.h||{};
      if(['waiting','reviewing','consult','consulting'].includes(q)){toast((h.name||name||'این بیمار')+' همین الان در کارتابل است.');return}
      RCF.forEach(k=>{if(!['asst','date','note'].includes(k)&&h[k]!=null)$('rc_'+k).value=h[k]});if(!$('rc_name').value)$('rc_name').value=name||'';
      RC_MED=medNorm(d.med);renderMed('rc');
      if(ex1Done(j)&&(j.status==='confirmed'||j.status==='modified')){RC_PREV=pid;RC_REOPEN=null;note='درمان قبلی این بیمار تمام شده است؛ پرونده‌ی تازه (دوره‌ی درمان تازه) با همان مشخصات ساخته و به پرونده‌ی قبلی لینک می‌شود.'}else if(q==='surgery'||q==='surgdone'||q==='surgpart')note='طرح قبلی این بیمار در مرحله‌ی جراحی است؛ یک طرح درمان تازه ساخته می‌شود.';
      else{RC_REOPEN=pid;TYPE_REC={id:pid,data:d,queue:q};[['rc_ponly','pOnly'],['rc_ionly','iOnly'],['rc_oonly','oOnly']].forEach(([k,f])=>{const c=$(k);if(c)c.checked=!!h[f]});/* the file's own type: only a change made here changes it */note=(j.status==='confirmed'||j.status==='modified')?'طرح قبلی بیمار برای پزشک باز می‌شود و بعد از ویرایش دوباره به مشاور می‌رود.':'همان پرونده‌ی قبلی برای پزشک باز می‌شود.'}}
    catch(e){toast(e.message||'خطا');return}}
  else{$('rc_name').value=name||'';$('rc_phone').value=phone||''}
  try{$('pfSheet').hidden=true}catch(e){}
  $('rcTitle').textContent=RC_REOPEN?'ارسال دوباره به کارتابل پزشک':'ارسال به کارتابل پزشک';$('rcSend').textContent='ارسال به کارتابل پزشک';$('rcCancel').hidden=false;
  $('rcMsg').className='msg';$('rcMsg').textContent=note;$('rcSheet').hidden=false}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-todoc]');if(!t)return;e.preventDefault();e.stopPropagation();sdOpen(t.dataset.todoc,t.dataset.tdn,t.dataset.tdp)},true);
