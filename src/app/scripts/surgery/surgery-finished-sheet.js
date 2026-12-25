/* finished surgery: downloads (assistant) and settlement (consultant) */
let finishedSurgery=null;
/* opens the sheet at the end of a session, with «سایر درمان‌ها» of the sessions; the settlement form starts empty */
function openDone(rec,sg,settle){surgeryDifferenceSettlement = null;finishedSurgery={rec,sg};const d0=(sg.actual||0)-(sg.planned||0)-(sg.settledDiff||0),D=settle&&d0>0&&rec.openDiff||null,d=D?D.due:d0;
  $('sdTitle').textContent=(settle?'تسویه‌ی اختلاف · ':'جراحی ثبت شد · ')+(rec.h.name||'');
  const imps=[];(sg.sessions||[]).forEach(ss=>Object.keys(ss.imp||{}).forEach(k=>imps.push(toothTxt([k])+' — '+describeImplant(ss.imp[k]))));
  $('sdBody').innerHTML=(settle?`<div class="diffbox">هزینه‌ی اعلام‌شده: <b>${formatNumber(sg.planned||0)}</b> تومان<br>هزینه‌ی کارهای انجام‌شده: <b>${formatNumber(sg.actual||0)}</b> تومان<br>${sg.settledDiff?'قبلاً تسویه‌شده: <b>'+formatNumber(sg.settledDiff)+'</b> تومان<br>':''}${d>0?`بیمار باید <b>${formatNumber(d)}</b> تومان بیشتر بپردازد.`:d<0?`<b>${formatNumber(-d)}</b> تومان کمتر از مبلغ اعلام‌شده است؛ بیمار بستانکار است.`:D&&D.pros?'برای کار جراحی مبلغی نمانده است.':D?'این مبلغ قبلاً دریافت شده است.':'اختلافی نیست.'}${D&&D.pros?`<br>کار پروتز بیشتر: <b>${formatNumber(D.pros)}</b> تومان، همراه پارت پروتز دریافت می‌شود.`:''}</div>`+(d>0?buildSettlementFormHtml(d):d<0?buildCreditSettlementFormHtml(-d):''):
      `<p class="note">${formatNumber((sg.sessions||[]).length)} جلسه ثبت شد. ${d?'اختلاف هزینه با طرح برای تسویه به کارتابل مشاور رفت.':''}</p>`)+
    (settle?(sg.sessions||[]).map(ss=>{const ll=listPlanSectionLines(restorePlanSections(ss.s||{}));return `<p class="note"><b>جلسه ${formatNumber(ss.n||0)} · ${esc(ss.jalali||'')}</b><br>${ll.map(l=>esc(l.t+': '+l.d)).join('<br>')}</p>`}).join(''):'')+
    (imps.length?`<p class="note"><b>ایمپلنت‌ها:</b><br>${imps.map(esc).join('<br>')}</p>`:'');
  $('sdSettle').textContent=d>0?'ثبت تسویه':'تأیید تسویه';settlementState={k:'',d,n:1,first:'',bank:'',id:rec.id};renderSettlementFields();
  $('sdRx').hidden=!!settle||!HAS_SERVER||(currentRole!=='surgery'&&currentRole!=='doctor');$('sdSettle').hidden=!settle;$('sdNoteW').hidden=!settle;$('sd_note').value='';$('sdMsg').textContent='';$('sgDone').hidden=false;
  try{const L=[];(sg.sessions||[]).forEach(ss=>(Array.isArray(ss.oth)?ss.oth:[]).forEach((o,i)=>L.push(`<li>جلسه‌ی ${formatNumber(ss.n||0)}: <b>${esc(o.t)}</b>${o.amt?' — '+esc(otherServiceAmountText(o,(ss.othx||[])[i])):''}</li>`)));const b=$('sdBody');if(L.length&&b&&!b.querySelector('.m31d'))b.insertAdjacentHTML('beforeend',`<div class="m31d"><h4 style="margin:8px 0 2px">سایر درمان‌ها</h4><ul class="rvl">${L.join('')}</ul></div>`)}catch(e){}
  try { if (settle && currentRole === 'staff' && settlementState && settlementState.d > 0) mountSettlementPaymentForm() } catch (e) { console.error('m50a settle', e) }}
async function openSettle(x){let o=null;try{o=await surgRecord(x.id)}catch(e){}if(o){openDone(o.r,o.sg,true);return}const rec=fromDoc(x.id,x.data||{});if(!rec.h.name)rec.h.name=x.name;openDone(rec,x.surg||{},true)}
async function surgRecord(id){const j=await api('get',{id});const r=fromDoc(id,j.data||{});['status','jalali'].forEach(k=>{if(j[k])r[k]=j[k]});if(j.surg&&j.bal)r.openDiff=splitSurgeryDifference(j);return {r,sg:j.surg||{sessions:[]},settle:j.settle}}

/* ---------- partial surgery — patient does not continue ---------- */
document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('button[data-surgstop]');if(!t)return;
  if(!confirmBySecondTap(t,'جراحی بسته شود؟ دوباره بزنید'))return;t.disabled=true;
  try{const j=await api('surgStop',{id:t.dataset.surgstop,by:($('rc_asst')||{}).value||ROLE_LBL[currentRole]||''});toast(j.settle==='pending'?'جراحی بسته شد؛ تسویه‌ی اختلاف هزینه را تعیین تکلیف کنید.':'جراحی بسته شد.');if(j.warn)askDialog({title:'حسابداری را بررسی کنید',msg:j.warn,ok:'متوجه شدم',cancel:'بستن'});pollQueue(true);try{if(typeof currentPatientFile!=='undefined'&&currentPatientFile&&!$('pfSheet').hidden)refreshFile()}catch(e2){}}catch(err){toast(err.message,1);t.disabled=false}},true);
