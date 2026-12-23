/* finished surgery: downloads (assistant) and settlement (consultant) */
let finishedSurgery=null;
/* openDone: base + m31 (surgery/m31-before-surgery-part-goes.js: «سایر درمان‌ها» of the sessions) + m50a (finance/m50a.js: M50 reset first; reception settlement form) */
function openDone(rec,sg,settle){surgeryDifferenceSettlement = null;finishedSurgery={rec,sg};const d=(sg.actual||0)-(sg.planned||0)-(sg.settledDiff||0);
  $('sdTitle').textContent=(settle?'تسویه‌ی اختلاف · ':'جراحی ثبت شد · ')+(rec.h.name||'');
  const imps=[];(sg.sessions||[]).forEach(ss=>Object.keys(ss.imp||{}).forEach(k=>imps.push(toothTxt([k])+' — '+describeImplant(ss.imp[k]))));
  $('sdBody').innerHTML=(settle?`<div class="diffbox">هزینه‌ی اعلام‌شده: <b>${formatNumber(sg.planned||0)}</b> تومان<br>هزینه‌ی کارهای انجام‌شده: <b>${formatNumber(sg.actual||0)}</b> تومان<br>${sg.settledDiff?'قبلاً تسویه‌شده: <b>'+formatNumber(sg.settledDiff)+'</b> تومان<br>':''}${d>0?`بیمار باید <b>${formatNumber(d)}</b> تومان بیشتر بپردازد.`:d<0?`<b>${formatNumber(-d)}</b> تومان کمتر از مبلغ اعلام‌شده است؛ بیمار بستانکار است.`:'اختلافی نیست.'}</div>`+(d>0?buildSettlementFormHtml(d):d<0?buildCreditSettlementFormHtml(-d):''):
      `<p class="note">${formatNumber((sg.sessions||[]).length)} جلسه ثبت شد. ${d?'اختلاف هزینه با طرح برای تسویه به کارتابل مشاور رفت.':''}</p>`)+
    (settle?(sg.sessions||[]).map(ss=>{const ll=listPlanSectionLines(restorePlanSections(ss.s||{}));return `<p class="note"><b>جلسه ${formatNumber(ss.n||0)} · ${esc(ss.jalali||'')}</b><br>${ll.map(l=>esc(l.t+': '+l.d)).join('<br>')}</p>`}).join(''):'')+
    (imps.length?`<p class="note"><b>ایمپلنت‌ها:</b><br>${imps.map(esc).join('<br>')}</p>`:'');
  $('sdSettle').textContent=d>0?'ثبت تسویه':'تأیید تسویه';settlementState={k:'',d,n:1,first:'',bank:''};renderSettlementFields();
  $('sdRx').hidden=!!settle||!HAS_SERVER||(currentRole!=='surgery'&&currentRole!=='doctor');$('sdSettle').hidden=!settle;$('sdNoteW').hidden=!settle;$('sd_note').value='';$('sdMsg').textContent='';$('sgDone').hidden=false;
  try{const L=[];(sg.sessions||[]).forEach(ss=>(Array.isArray(ss.oth)?ss.oth:[]).forEach((o,i)=>L.push(`<li>جلسه‌ی ${formatNumber(ss.n||0)}: <b>${esc(o.t)}</b>${o.amt?' — '+esc(otherServiceAmountText(o,(ss.othx||[])[i])):''}</li>`)));const b=$('sdBody');if(L.length&&b&&!b.querySelector('.m31d'))b.insertAdjacentHTML('beforeend',`<div class="m31d"><h4 style="margin:8px 0 2px">سایر درمان‌ها</h4><ul class="rvl">${L.join('')}</ul></div>`)}catch(e){}
  try { if (settle && currentRole === 'staff' && settlementState && settlementState.d > 0) mountSettlementPaymentForm() } catch (e) { console.error('m50a settle', e) }}
function openSettle(x){const rec=fromDoc(x.id,x.data||{});if(!rec.h.name)rec.h.name=x.name;openDone(rec,x.surg||{},true)}
async function surgRecord(id){const j=await api('get',{id});const r=fromDoc(id,j.data||{});['status','jalali'].forEach(k=>{if(j[k])r[k]=j[k]});return {r,sg:j.surg||{sessions:[]},settle:j.settle}}

/* ---------- flow4: partial surgery — patient does not continue ---------- */
document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('button[data-surgstop]');if(!t)return;
  if(!confirmBySecondTap(t,'جراحی بسته شود؟ دوباره بزنید'))return;t.disabled=true;
  try{const j=await api('surgStop',{id:t.dataset.surgstop,by:($('rc_asst')||{}).value||ROLE_LBL[currentRole]||''});toast(j.settle==='pending'?'جراحی بسته شد؛ تسویه‌ی اختلاف هزینه را تعیین تکلیف کنید.':'جراحی بسته شد.');if(j.warn)askDialog({title:'حسابداری تغییر نکرد',msg:j.warn,ok:'متوجه شدم',cancel:'بستن'});pollQueue(true);try{if(typeof currentPatientFile!=='undefined'&&currentPatientFile&&!$('pfSheet').hidden)refreshFile()}catch(e2){}}catch(err){toast(err.message,1);t.disabled=false}},true);
