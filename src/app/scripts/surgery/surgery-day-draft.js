/* surgery-day draft (owner 2026-12-09: nothing typed is ever lost): every change of the open session is kept in this browser until the session is saved —
   on leaving the sheet, switching patient, hiding / closing / reloading the page, and every 3 seconds; restored whenever the patient is opened again (any day),
   unless a session was recorded for the patient in between. The side drafts of the same session («سایر خدمات» getOtherServicesDraftKey, suture, extras) live and die with it. */
/* while a recorded session is being corrected (surgery-day-session-list.js, surgery-session-edit.js) correctedSessionPatientId is its patient and that sheet has its own keys
   (':fix'), so the unsaved draft of the patient's new session is never overwritten or dropped */
let correctedSessionPatientId='';
const getSurgeryStorageKey=(p,id)=>p+id+(id&&id===correctedSessionPatientId?':fix':'');
const getSurgeryDraftKey=id=>getSurgeryStorageKey('implantSurgDraft:',id);
const listSurgeryDraftKeys=id=>['implantSurgDraft:','implantSurgOth:','implantSurgSut:','implantSurgOthX:'].map(p=>getSurgeryStorageKey(p,id));
function deleteSurgeryDraft(id,keys){if(!id)return;(keys||listSurgeryDraftKeys(id)).forEach(k=>{try{localStorage.removeItem(k)}catch(e){}})}
/* the recorded session n (ses) is put on this device as the content of its correction sheet, openSurg({fix:1}) reads it; false = no room */
function prepareSurgeryCorrectionDraft(id,n,ses){const today=toJalaliDate(new Date()).slash,units=planImplantCount(restorePlanSections(ses.s||{}));if(correctedSessionPatientId)showView('queue');/* another correction is open: it ends */else try{saveSurgeryDraft()}catch(e){}correctedSessionPatientId=id;
  try{localStorage.setItem(getSurgeryDraftKey(id),JSON.stringify({d:today,n:n-1,s:ses.s||{},imp:ses.imp||{},asst:ses.asst||'',sa:ses.sa||{},sa2:ses.sa2||{},st:ses.st||{},unc:Number(ses.unc)||3,um:!!Number(ses.unc),uncT:true,uc:!!Number(ses.unc),off:['numb','week','suture'].filter(k=>!(ses.fu||[]).includes(k)),by:ses.by||'',ucv:Number(ses.ucv)?1:0/* the edit keeps the session's uncovery rule */,hlt:!units||!Number(ses.hlr)||!parseNumber(ses.hl)||parseNumber(ses.hl)===units?null/* automatic, also for a session recorded without implants or without healing */:parseNumber(ses.hl),uct:ses.ucn==null||ses.ucn===''?null:parseNumber(ses.ucn)}))}catch(e){clearSurgeryCorrection();return false}
  try{const [,oth,sut]=listSurgeryDraftKeys(id),put=(k,on,v)=>on?localStorage.setItem(k,JSON.stringify(Object.assign({d:today},v))):localStorage.removeItem(k);
    put(oth,Array.isArray(ses.oth)&&ses.oth.length,{oth:ses.oth});put(sut,ses.sut,{sut:ses.sut})}catch(e){}
  keepSessionExtras(id,ses);return true}
/* the correction is over (saved, left, or another sheet opened): its marks on the page and its keys go */
function clearSurgeryCorrection(){endSurgerySessionCorrection();endSameDaySessionEdit();if(correctedSessionPatientId){deleteSurgeryDraft(correctedSessionPatientId);correctedSessionPatientId=''}}
try{Object.keys(localStorage).filter(k=>/^implantSurg.*:fix$/.test(k)).forEach(k=>localStorage.removeItem(k))}catch(e){}/* left by a page closed in the middle of a correction */
/* what the sheet holds now (without the date): equal to the state right after opening = nothing to keep */
function buildSurgeryDraft(){return {n:surgeryDay.prev.length,s:serializePlanSections(surgeryDay.s),imp:surgeryDay.imp,asst:surgeryDay.asst,sa:surgeryDay.sa,sa2:surgeryDay.sa2,st:surgeryDay.st,pl9st:surgeryDay.pl9st||null,pl9b:surgeryDay.pl9b||null,unc:surgeryDay.unc,um:!!surgeryDay.pl9um,uncT:surgeryDay.uncT,uc:$('sg_unc').checked,off:[...document.querySelectorAll('#viewSurg [data-fu]')].filter(c=>!c.checked).map(c=>c.dataset.fu),by:$('sg_by').value,gsur:surgeryDay.gbrSurgeon&&surgeryDay.gbrSurgeon!==getGbrSurgeon()?surgeryDay.gbrSurgeon:undefined/* the surgeon's GBR row is still under another name (surgery-day-gbr-totals.js) */,fin:$('sg_fin').checked,tmp:!!($('sg_tmp')&&$('sg_tmp').checked),os:[...(surgeryDay.openSecs||[])],pf:!!surgeryDay.m31pf,lc:surgeryDay.lastCat==null?null:surgeryDay.lastCat,ucv:surgeryDay.ucv===0?0:1,hlt:surgeryDay.hlT==null?null:surgeryDay.hlT,hlon:surgeryDay.hlOn==null?null:surgeryDay.hlOn,hlm:surgeryDay.hlM||null,uct:surgeryDay.ucT==null?null:surgeryDay.ucT}}
const getSurgeryDraftSignature=()=>{try{return JSON.stringify([buildSurgeryDraft(),surgeryDay.oth||[],surgeryDay.sut||''])}catch(e){return ''}};
function saveSurgeryDraft(){if(!surgeryDay||surgeryDay.arc||!surgeryDay.dirty||$('viewSurg').hidden)return;
  try{if(surgeryDay.b0&&getSurgeryDraftSignature()===surgeryDay.b0){localStorage.removeItem(getSurgeryDraftKey(surgeryDay.id));return}localStorage.setItem(getSurgeryDraftKey(surgeryDay.id),JSON.stringify(Object.assign({d:toJalaliDate(new Date()).slash},buildSurgeryDraft())))}catch(e){}}
/* a draft without ucv (written by an older page) takes the edited session's own uncovery rule; a new session's draft takes 1 */
const surgerySessionMarks=S=>(S||[]).map(x=>{const r=Object.values(x.imp||{}).map(m=>(((m&&m.rpLog)||[]).slice(-1)[0]||{}).at||'').filter(Boolean).join();return (x.savedAt||'')+'|'+((x.edited||{}).at||'')+(r?'|'+r:'')});/* the recorded sessions a correction sheet was opened from: the server refuses it when they changed since */
const getCorrectedSession=()=>[surgerySessionCorrection.edit,sameDaySessions.edit].find(x=>x&&x.id===surgeryDay.id&&x.old);/* the recorded session being corrected now */
function getEditedSessionUncoverRule(){const e=getCorrectedSession();return e?(Number(e.old.ucv)?1:0):1}
function loadSurgeryDraft(){let dr=null;try{dr=JSON.parse(localStorage.getItem(getSurgeryDraftKey(surgeryDay.id))||'null')}catch(e){}
  if(!dr||dr.n!==surgeryDay.prev.length){deleteSurgeryDraft(surgeryDay.id);return}
  const aox0=surgeryDay.s.aox;surgeryDay.s=restorePlanSections(dr.s||{});if(correctedSessionPatientId===surgeryDay.id&&!chipSel(surgeryDay.s.aox))Object.assign(surgeryDay.s.aox,{isel:aox0.isel,icnt:aox0.icnt});/* a session recorded without All on X: one added by its correction is of the plan's type */surgeryDay.imp=dr.imp||{};if(dr.asst)surgeryDay.asst=dr.asst;surgeryDay.sa=dr.sa||{};surgeryDay.sa2=dr.sa2||{};surgeryDay.st=dr.st||{};surgeryDay.unc=dr.unc||3;surgeryDay.pl9um=dr.um===undefined?![3,4].includes(surgeryDay.unc):!!dr.um;/* the month was chosen by hand (a draft of an older page has no um) */surgeryDay.uncT=!!dr.uncT;surgeryDay.ucv=dr.ucv===0||dr.ucv===1?dr.ucv:getEditedSessionUncoverRule();surgeryDay.hlT=dr.hlt==null?null:parseNumber(dr.hlt);surgeryDay.hlOn=typeof dr.hlon==='boolean'?dr.hlon:null;surgeryDay.hlM=dr.hlm==='c'||dr.hlm==='d'?dr.hlm:null;surgeryDay.ucT=dr.uct==null?null:parseNumber(dr.uct);surgeryDay.dirty=true;
  if(dr.pl9st)surgeryDay.pl9st=dr.pl9st;if(dr.pl9b)surgeryDay.pl9b=dr.pl9b;if(Array.isArray(dr.os))surgeryDay.openSecs=new Set(dr.os.filter(id=>PLAN_SECTION_BY_ID[id]));if(dr.pf)surgeryDay.m31pf=true;if(dr.lc!=null)surgeryDay.lastCat=dr.lc;
  if(dr.fin!==undefined){$('sg_fin').checked=!!dr.fin;surgeryDay.dfin=true}if(dr.tmp!==undefined&&$('sg_tmp'))$('sg_tmp').checked=!!dr.tmp;
  if(surgeryDay.uncT){$('sg_unc').checked=!!dr.uc;$('sgUncM').hidden=!dr.uc}document.querySelectorAll('[data-unc]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.unc)===surgeryDay.unc));
  document.querySelectorAll('[data-fu]').forEach(c=>c.checked=c.disabled||!(dr.off||[]).includes(c.dataset.fu));if(dr.by)$('sg_by').value=dr.by;if(dr.gsur)surgeryDay.gbrSurgeon=dr.gsur;renderAsst();
  toast('کارهای ثبت‌نشده‌ی قبلی این جلسه'+(dr.d&&dr.d!==toJalaliDate(new Date()).slash?' (از '+dr.d+')':'')+' روی همین دستگاه بازیابی شد.')}
setInterval(saveSurgeryDraft,3000);
addEventListener('pagehide',()=>{try{saveSurgeryDraft()}catch(e){}});
document.addEventListener('visibilitychange',()=>{try{saveSurgeryDraft()}catch(e){}});

/* ---------- owner, 2026-11-18: surgery day defaults — «این آخرین جلسه است» starts ticked, «فردا: چک بی‌حسی» starts unticked.
   A draft of the same day keeps its own follow-up ticks; the edit of a stored session and paper files set their own values after this. ---------- */
/* asked before the sheet opens: opening restores the draft */
function hasSurgeryDraft(x) { try { return !!localStorage.getItem(getSurgeryDraftKey(x && x.id)) } catch (e) { return false } }
