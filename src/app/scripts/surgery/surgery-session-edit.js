/* ---------- owner, 2026-11-17; 2026-12-17: also the surgery login, its own section: the manager opens the surgery sheet of a recorded session from the patient file («اصلاح جلسه‌ی جراحی») on any
   later day. What was recorded is replaced; the store and the surgery amount follow. Follow-ups, appointments and the «last session» mark stay. ---------- */

const surgerySessionCorrection={edit:null,busy:false};
function sendSurgerySessionCorrection(action,payload,opt,next){if(action==='surgSave'&&surgerySessionCorrection.edit&&payload&&payload.id===surgerySessionCorrection.edit.id){const E=surgerySessionCorrection.edit,prev=surgeryDay.prev,ses=Object.assign({},payload.session,{at:E.old.at})/* it stays on its own day */,amounts=rec=>{let actual=payload.actual,was;
    /* the recorded amount moves only by what the correction changes (the same sessions priced before and after, in this browser) */
    try{const f=L=>{const a0=surgActual(rec,L);return surgeryNetAfterCashDiscount(rec,a0)},nw=f(prev.concat([ses],E.after)),od=f(prev.concat([E.old],E.after));
      actual=Number.isFinite(E.recorded)?Math.max(0,E.recorded+nw-od):nw;if(!Number.isFinite(E.recorded))was=od/* the surgery login does not get the recorded amount: the server moves it by actual − was */}catch(e){console.error('m43b actual',e)}
    let prs;try{surgActual(rec,prev.concat([ses],E.after));prs=surgeryProsthesisShare(rec,surgActual.pr)}catch(e){}
    return {actual,was,prs,hp:planHealingPrice(rec.s)}};
    const p=recordCorrectedSession('surgFix',{id:payload.id,n:E.n,session:payload.session,...amounts(surgeryDay.rec),cnt:1,exact:countedExact(surgeryDay.rec),seen:E.seen,sendId:payload.sendId},opt,next,amounts);
    Promise.resolve(p).then(()=>{setTimeout(()=>{try{if($('viewQueue').hidden||(!$('pfSheet').hidden&&currentPatientFile&&currentPatientFile.id!==E.id))return;/* another patient or page was opened meanwhile */openHomePage();openFile(E.id,E.name)}catch(e){}},500)}).catch(()=>{});return p}
  return next(action,payload,opt)}

function leaveSurgerySessionCorrection(v){try{if(v!=='surg'&&surgerySessionCorrection.edit)clearSurgeryCorrection()}catch(e){}}

/* the correction ends: called by clearSurgeryCorrection */
function endSurgerySessionCorrection(){if(!surgerySessionCorrection.edit)return;surgerySessionCorrection.edit=null;const b=$('m43bBan');if(b)b.remove();const f=$('sg_fin');if(f)f.disabled=false;document.querySelectorAll('[data-fu]').forEach(c=>{c.disabled=false})}

/* the button in the patient file */

function addSurgerySessionEditButton(){if((currentRole==='manager'||currentRole==='surgery')&&currentPatientFile&&currentPatientFile.j){/* owner, 2026-12-17: the surgery login corrects its own sessions on any day, the manager all */const S=((currentPatientFile.j.surg||{}).sessions)||[],a=$('pfActs');
    if(S.some(s=>s&&!s.arc)&&a&&!a.querySelector('[data-m43bfix]')){const c=a.querySelector('#pfClose'),h=`<button class="btn sm ghost" type="button" data-m43bfix="${esc(currentPatientFile.id)}">اصلاح جلسه‌ی جراحی</button>`;if(c)c.insertAdjacentHTML('beforebegin',h);else a.insertAdjacentHTML('beforeend',h)}}}

async function openSessionCorrection(id){if(surgerySessionCorrection.busy)return;surgerySessionCorrection.busy=true;try{
  const j=await api('get',{id},{timeout:12000}),sg=j.surg||{},S=sg.sessions||[],site=S.map((s,i)=>i+1).filter(i=>S[i-1]&&!S[i-1].arc);/* the paper sessions of a paper file are corrected in its own form */if(!site.length){toast('برای این بیمار جلسه‌ی جراحی ثبت نشده است.',1);return}
  const last=site[site.length-1];let n=last;if(site.length>1){const v=await askDialog({title:'اصلاح کدام جلسه؟',msg:'جلسه‌ای را که باید اصلاح شود انتخاب کنید.',ok:'باز کردن برگه',fields:[{k:'n',l:'جلسه',type:'select',v:String(last),opts:site.map(i=>{const s=S[i-1];return [String(i),'جلسه‌ی '+formatNumber(i)+' · '+(s.jalali||'')+(s.by?' · '+s.by:'')]})}]});if(!v)return;n=Number(v.n)||last}
  const ses=S[n-1],h=(j.data||{}).h||{};
  if(!prepareSurgeryCorrectionDraft(id,n,ses,S.slice(0,n-1))){toast('حافظه‌ی این دستگاه پر است؛ برگه باز نشد.',1);return}
  try{$('pfSheet').hidden=true}catch(e){}
  surgerySessionCorrection.edit={id,n,name:h.name||'',after:S.slice(n),old:ses,seen:{a:sg.actual==null||sg.actual===''?null:Number(sg.actual),s:surgerySessionMarks(S),v:(j.data||{})._v},recorded:sg.actual==null||sg.actual===''?NaN:Number(sg.actual)};
  openSurg({fix:1,file:j,id,name:h.name||'',nid:h.nid||'',phone:h.phone||'',age:h.age||'',data:j.data,surg:Object.assign({},sg,{sessions:S.slice(0,n-1),finished:false}),photo:j.photo||''});
  if(!surgeryDay||surgeryDay.id!==id){clearSurgeryCorrection();return}
  try{const f=$('sg_fin');f.checked=false;f.disabled=true;document.querySelectorAll('[data-fu]').forEach(c=>{c.disabled=true});
    $('sgName').textContent=(h.name||'')+' · جلسه‌ی '+formatNumber(n)+' جراحی · '+(ses.jalali||'')+' · اصلاح '+(currentRole==='manager'?'مدیر':'پزشک');const old=$('m43bBan');if(old)old.remove();const d=document.createElement('div');d.id='m43bBan';d.className='banner info';d.setAttribute('role','status');
    d.textContent='اصلاح جلسه‌ی '+formatNumber(n)+' ('+(ses.jalali||'')+') توسط '+(currentRole==='manager'?'مدیر':'پزشک')+'. ایمپلنت‌ها، فیکسچرها، مواد و پزشک‌ها را درست کنید و «ثبت جلسه» را بزنید: انبار به اندازه‌ی تفاوت اصلاح می‌شود و مبلغ جراحی دوباره حساب می‌شود. پیگیری‌ها، نوبت‌ها و «آخرین جلسه» همان می‌مانند.';
    const v=$('viewSurg');v.insertBefore(d,v.firstChild);const t=$('toast');if(t)t.hidden=true}catch(e){}
  }catch(e){toast(e.message,1)}finally{surgerySessionCorrection.busy=false}}
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-m43bfix]');if(!t)return;e.preventDefault();openSessionCorrection(t.dataset.m43bfix)});});
