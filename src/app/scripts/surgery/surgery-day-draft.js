/* surgery-day draft (sgo1, owner 2026-12-09: nothing typed is ever lost): every change of the open session is kept in this browser until the session is saved —
   on leaving the sheet, switching patient, hiding / closing / reloading the page, and every 3 seconds; restored whenever the patient is opened again (any day),
   unless a session was recorded for the patient in between. The side drafts of the same session (m31 «سایر خدمات» M31K, m45a suture, m46c extras) live and die with it. */
/* while a recorded session is being corrected (surgery-day-session-list.js, surgery-session-edit.js) SGFIX is its patient and that sheet has its own keys
   (':fix'), so the unsaved draft of the patient's new session is never overwritten or dropped */
let SGFIX='';
const sgKey=(p,id)=>p+id+(id&&id===SGFIX?':fix':'');
const SGDK=id=>sgKey('implantSurgDraft:',id);
const sgDraftKeys=id=>['implantSurgDraft:','implantSurgOth:','implantSurgSut:','implantSurgOthX:'].map(p=>sgKey(p,id));
function sgDraftDrop(id,keys){if(!id)return;(keys||sgDraftKeys(id)).forEach(k=>{try{localStorage.removeItem(k)}catch(e){}})}
/* the recorded session n (ses) is put on this device as the content of its correction sheet, openSurg({fix:1}) reads it; false = no room */
function sgEditStart(id,n,ses){const today=jalali(new Date()).slash;if(SGFIX)show('queue');/* another correction is open: it ends */else try{sgDraftSave()}catch(e){}SGFIX=id;
  try{localStorage.setItem(SGDK(id),JSON.stringify({d:today,n:n-1,s:ses.s||{},imp:ses.imp||{},asst:ses.asst||'',sa:ses.sa||{},sa2:ses.sa2||{},st:ses.st||{},unc:Number(ses.unc)||3,um:!!Number(ses.unc),uncT:true,uc:!!Number(ses.unc),off:['numb','week','suture'].filter(k=>!(ses.fu||[]).includes(k)),by:ses.by||'',ucv:Number(ses.ucv)?1:0/* td4: the edit keeps the session's uncovery rule */}))}catch(e){sgEditEnd();return false}
  try{const [,oth,sut]=sgDraftKeys(id),put=(k,on,v)=>on?localStorage.setItem(k,JSON.stringify(Object.assign({d:today},v))):localStorage.removeItem(k);
    put(oth,Array.isArray(ses.oth)&&ses.oth.length,{oth:ses.oth});put(sut,ses.sut,{sut:ses.sut})}catch(e){}
  keepSessionExtras(id,ses);return true}
/* the correction is over (saved, left, or another sheet opened): its marks on the page and its keys go */
function sgEditEnd(){endSurgerySessionCorrection();endSameDaySessionEdit();if(SGFIX){sgDraftDrop(SGFIX);SGFIX=''}}
try{Object.keys(localStorage).filter(k=>/^implantSurg.*:fix$/.test(k)).forEach(k=>localStorage.removeItem(k))}catch(e){}/* left by a page closed in the middle of a correction */
/* what the sheet holds now (without the date): equal to the state right after opening = nothing to keep */
function sgDraftObj(){return {n:SURG.prev.length,s:secDoc(SURG.s),imp:SURG.imp,asst:SURG.asst,sa:SURG.sa,sa2:SURG.sa2,st:SURG.st,pl9st:SURG.pl9st||null,pl9b:SURG.pl9b||null,unc:SURG.unc,um:!!SURG.pl9um,uncT:SURG.uncT,uc:$('sg_unc').checked,off:[...document.querySelectorAll('#viewSurg [data-fu]')].filter(c=>!c.checked).map(c=>c.dataset.fu),by:$('sg_by').value,fin:$('sg_fin').checked,tmp:!!($('sg_tmp')&&$('sg_tmp').checked),os:[...(SURG.openSecs||[])],pf:!!SURG.m31pf,lc:SURG.lastCat==null?null:SURG.lastCat,ucv:SURG.ucv===0?0:1}}
const sgSig=()=>{try{return JSON.stringify([sgDraftObj(),SURG.oth||[],SURG.sut||''])}catch(e){return ''}};
function sgDraftSave(){if(!SURG||SURG.arc||!SURG.dirty||$('viewSurg').hidden)return;
  try{if(SURG.b0&&sgSig()===SURG.b0){localStorage.removeItem(SGDK(SURG.id));return}localStorage.setItem(SGDK(SURG.id),JSON.stringify(Object.assign({d:jalali(new Date()).slash},sgDraftObj())))}catch(e){}}
/* td4 #11: a draft without ucv (written by an older page) takes the edited session's own uncovery rule; a new session's draft takes 1 */
const surgerySessionMarks=S=>(S||[]).map(x=>{const r=Object.values(x.imp||{}).map(m=>(((m&&m.rpLog)||[]).slice(-1)[0]||{}).at||'').filter(Boolean).join();return (x.savedAt||'')+'|'+((x.edited||{}).at||'')+(r?'|'+r:'')});/* the recorded sessions a correction sheet was opened from: the server refuses it when they changed since */
const sgEditedSession=()=>[surgerySessionCorrection.edit,sameDaySessions.edit].find(x=>x&&x.id===SURG.id&&x.old);/* the recorded session being corrected now */
function sgEditedUcv(){const e=sgEditedSession();return e?(Number(e.old.ucv)?1:0):1}
function sgDraftLoad(){let dr=null;try{dr=JSON.parse(localStorage.getItem(SGDK(SURG.id))||'null')}catch(e){}
  if(!dr||dr.n!==SURG.prev.length){sgDraftDrop(SURG.id);return}
  SURG.s=secFrom(dr.s||{});SURG.imp=dr.imp||{};if(dr.asst)SURG.asst=dr.asst;SURG.sa=dr.sa||{};SURG.sa2=dr.sa2||{};SURG.st=dr.st||{};SURG.unc=dr.unc||3;SURG.pl9um=dr.um===undefined?![3,4].includes(SURG.unc):!!dr.um;/* the month was chosen by hand (a draft of an older page has no um) */SURG.uncT=!!dr.uncT;SURG.ucv=dr.ucv===0||dr.ucv===1?dr.ucv:sgEditedUcv();SURG.dirty=true;
  if(dr.pl9st)SURG.pl9st=dr.pl9st;if(dr.pl9b)SURG.pl9b=dr.pl9b;if(Array.isArray(dr.os))SURG.openSecs=new Set(dr.os.filter(id=>SEC[id]));if(dr.pf)SURG.m31pf=true;if(dr.lc!=null)SURG.lastCat=dr.lc;
  if(dr.fin!==undefined){$('sg_fin').checked=!!dr.fin;SURG.dfin=true}if(dr.tmp!==undefined&&$('sg_tmp'))$('sg_tmp').checked=!!dr.tmp;
  if(SURG.uncT){$('sg_unc').checked=!!dr.uc;$('sgUncM').hidden=!dr.uc}document.querySelectorAll('[data-unc]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.unc)===SURG.unc));
  document.querySelectorAll('[data-fu]').forEach(c=>c.checked=c.disabled||!(dr.off||[]).includes(c.dataset.fu));if(dr.by)$('sg_by').value=dr.by;renderAsst();
  toast('کارهای ثبت‌نشده‌ی قبلی این جلسه'+(dr.d&&dr.d!==jalali(new Date()).slash?' (از '+dr.d+')':'')+' روی همین دستگاه بازیابی شد.')}
setInterval(sgDraftSave,3000);
addEventListener('pagehide',()=>{try{sgDraftSave()}catch(e){}});
document.addEventListener('visibilitychange',()=>{try{sgDraftSave()}catch(e){}});

/* ---------- m50d (owner, 2026-11-18): surgery day defaults — «این آخرین جلسه است» starts ticked, «فردا: چک بی‌حسی» starts unticked.
   A draft of the same day keeps its own follow-up ticks; the edit of a stored session (m43b) and paper files set their own values after this. Page only. ---------- */
/* asked before the sheet opens: opening restores the draft */
function hasSurgeryDraft(x) { try { return !!localStorage.getItem(SGDK(x && x.id)) } catch (e) { return false } }
