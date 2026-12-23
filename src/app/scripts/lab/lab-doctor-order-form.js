
/* ---------- m59a (owner, 2026-11-20): the lab order form of the doctor = «طرح ۱ — یک نگاه»: what is known about the patient on top (from the file),
   three questions (ساخت برای، نوع روکش، رنگ) + the base / pontic chart, all filled from the history; the full sheet stays under «جزئیات بیشتر».
   No field is mandatory for any doctor order (m58b's free order for every doctor order). ---------- */
const CROWN_WORK_KINDS={zs:['زیرکونیا پیچ‌شونده',['Implant (zirconia)','پیچ شونده'],['مونولیتیک']],zc:['زیرکونیا سمانی',['Implant (zirconia)','سمان شونده'],['مونولیتیک']],
  pfm:['PFM سمانی',['Implant (PFM)','سمان شونده'],['پرسلن']],sc:['اسکروسمنت',['Implant (zirconia)','اسکروسمنت'],['مونولیتیک']]};
const doctorOrderFormState={more:false,lo:null};
const isDoctorOrderForm=()=>!!currentRole&&['surgery','doctor'].includes(currentRole);
const hasSameItems=(a,b)=>JSON.stringify((a||[]).slice().sort())===JSON.stringify((b||[]).slice().sort());
function detectLabOrderWorkKind(H){for(const k in CROWN_WORK_KINDS){if(hasSameItems(H.itype,CROWN_WORK_KINDS[k][1])&&hasSameItems(H.imat,CROWN_WORK_KINDS[k][2]))return k}return ''}
/* history → the sheet (only empty fields) */
function fillLabOrderFromHistory(j,H,purposes){try{const h=(fromDoc(currentPatientFile.id,j.data||{}).h)||{},pr=j.pros||{},im=pr.imp||{};
  const L=(j.labs||[]).filter(l=>l&&l.st!=='cancel').slice().sort((a,b)=>String(b.created||'').localeCompare(String(a.created||''))),last=(L[0]&&L[0].data)||{};
  if(!String(H.file||'').trim()&&h.file)H.file=String(h.file);
  if(!String(H.age||'').trim()&&h.age)H.age=String(h.age);
  if(!String(H.shade||'').trim()){const s=labOrderDraft.shade||im.shade||last.shade||'';if(s){H.shade=s;labOrderDraft.shade=s}}
  if(!(H.itype||[]).length&&!(H.imat||[]).length){if((last.ctype||[]).length||(last.cmat||[]).length){H.itype=(last.ctype||[]).slice();H.imat=(last.cmat||[]).slice()}}
  if(!(H.imp||[]).length&&(last.implant||[]).length)H.imp=last.implant.slice(0,1);
  if(!String(H.asst||'').trim()&&last.asst)H.asst=last.asst;
  if(!labOrderDraft.meth&&im.meth)labOrderDraft.meth=im.meth;
  if(!labOrderDraft.for){const t=getProsthesisWorkType(pr),F=prosthesisStepsAfterLab(t),st0=pr.stage||'impr';let fr=pr.after&&F.includes(pr.after)?pr.after:'';
    if(!fr){const n=getNextProsthesisStage(t,PROSTHESIS_WORKFLOW.TEST.includes(st0)||st0==='impr'||st0==='lab'?(st0==='lab'?'impr':st0):'impr');fr=n&&n.st==='lab'&&F.includes(n.for)?n.for:(F.includes(LFOR_DEF[st0])?LFOR_DEF[st0]:F[0])}
    if(fr&&purposes[fr])labOrderDraft.for=fr}}catch(e){console.error('m59 fill',e)}}

function renderLabOrderTooth(k,i){const H=labOrderDraft.h9,c=(H.base||[]).includes(k)?'a':(H.pon||[]).includes(k)?'p':'';return `<button type="button" class="m59t ${c}" data-m59t="${k}">${formatNumber(i)}</button>`}
function renderLabOrderChart(){const row=j=>{let r='';for(let i=8;i>=1;i--)r+=renderLabOrderTooth(j+'R'+i,i);r+='<span class="m59md"></span>';for(let i=1;i<=8;i++)r+=renderLabOrderTooth(j+'L'+i,i);return `<div class="m59jw">${r}</div>`};
  return `<div class="m59ch" dir="ltr">${row('U')}${row('L')}</div><div class="m59lg"><i class="a"></i>پایه <i class="p"></i>پونتیک — یک بار = پایه، دو بار = پونتیک، سه بار = برداشتن</div>`}
function renderLabOrderBlock(j){const H=labOrderDraft.h9,h=(fromDoc(currentPatientFile.id,j.data||{}).h)||{},imp=implantsOf(j),T=Object.keys(imp).filter(isTooth),kd=detectLabOrderWorkKind(H),sh=String(H.shade||'').trim();
  const A=t=>`<span class="m59a">${t}</span>`,F=(l,v,a)=>!v?'':`<div class="m59f"><small>${l}</small><b>${esc(v||'—')}</b>${v&&a?A(a):''}</div>`;
  const due=labOrderDraft.due?formatJalaliDay(labOrderDraft.due):'',meth=(PROSTHESIS_WORKFLOW.METH||{})[labOrderDraft.meth]||'';
  return `<div class="m59">
    <div class="m59hd"><b>${esc(H.name||h.name||'')}</b><span>${[H.file?'پرونده‌ی '+toPersianDigits(H.file):'',H.age?toPersianDigits(H.age)+' ساله':''].filter(Boolean).join(' · ')}</span>${A('از پرونده')}</div>
    <div class="m59fs">${F('پزشک',H.doc,'ورود')}${F('دستیار',H.asst,'جراحی')}${F('برند ایمپلنت',H.brand,'جراحی')}${F('ایمپلنت‌ها',T.length?toothTxt(T):'','جراحی')}${F('روش قالب‌گیری',meth,'پرونده')}${F('تحویل',due?due+(labOrderDraft.dueTxt?'':' (۱۰ روز)'):'۱۰ روز بعد','خودکار')}</div>
    <div class="m59q"><span>ساخت برای ${labOrderDraft.for?A('مرحله‌ی بعد'):''}</span><div class="chips">${Object.keys(LAB_ORDER_PURPOSES).map(k=>`<button type="button" class="chip" data-lofor="${k}" aria-pressed="${labOrderDraft.for===k}">${LAB_ORDER_PURPOSES[k]}</button>`).join('')}</div></div>
    <div class="m59q"><span>نوع روکش ${kd?A('سفارش قبلی'):''}</span><div class="chips">${Object.keys(CROWN_WORK_KINDS).map(k=>`<button type="button" class="chip" data-m59k="${k}" aria-pressed="${kd===k}">${CROWN_WORK_KINDS[k][0]}</button>`).join('')}</div></div>
    <div class="m59q"><span>رنگ ${sh?A('پرونده'):''}</span><div class="chips">${(PROSTHESIS_WORKFLOW.SHADES||['A1','A2','A3','B1','B2']).map(v=>`<button type="button" class="chip" data-m59s="${esc(v)}" aria-pressed="${sh===v}">${esc(v)}</button>`).join('')}<button type="button" class="chip" data-m59s="" aria-pressed="${!sh}">بعداً</button></div></div>
    <div class="m59q"><span>دندان‌ها ${(H.base||[]).length?A('پایه / پونتیک پرونده'):''}</span>${renderLabOrderChart()}</div>
    <button type="button" class="m59more" data-m59more="1">${doctorOrderFormState.more?'− بستن جزئیات':'+ جزئیات بیشتر (برگه‌ی کامل: روکش دندانی، ایمپلنت، عکس دهانی، تاریخ، روش، نوشتن با قلم)'}</button></div>`}
function addDoctorOrderQuestions(h,j){try{if(doctorOrderFormState.lo!==labOrderDraft){doctorOrderFormState.lo=labOrderDraft;doctorOrderFormState.more=false}
  return h.replace('<div class="payform h9form">','<div class="payform h9form m59x'+(doctorOrderFormState.more?'':' m59c')+'">'+renderLabOrderBlock(j))}catch(e){console.error('m59 form',e);return h}}

/* every doctor order is free (m58b) */
async function prepareDoctorLabOrder(){prosthesisCardOrderPlanId=currentPatientFile.id;try{readWorkOrderFields();applyWorkOrderTeeth();if((labOrderDraft.h9&&labOrderDraft.h9.base||[]).length)await syncWorkOrderToothMap()}catch(e){}}

function redrawLabOrderForm(){try{readWorkOrderFields()}catch(e){}try{applyWorkOrderTeeth()}catch(e){}const sc=document.querySelector('#pfSheet .in'),y=sc?sc.scrollTop:0;renderFile();if(sc)sc.scrollTop=y}
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-m59k],[data-m59s],[data-m59t],[data-m59more]');if(!t||!labOrderDraft||!labOrderDraft.h9)return;e.preventDefault();const H=labOrderDraft.h9,d=t.dataset;
  if(d.m59k!==undefined){const k=d.m59k;if(detectLabOrderWorkKind(H)===k){H.itype=[];H.imat=[]}else{H.itype=CROWN_WORK_KINDS[k][1].slice();H.imat=CROWN_WORK_KINDS[k][2].slice()}}
  else if(d.m59s!==undefined){try{readWorkOrderFields()}catch(x){}H.shade=d.m59s;labOrderDraft.shade=d.m59s;const i=document.querySelector('[data-h9f="shade"]');if(i)i.value=d.m59s}
  else if(d.m59t){try{readWorkOrderFields()}catch(x){}const k=d.m59t,a=(H.base||[]).includes(k),p=(H.pon||[]).includes(k);H.base=(H.base||[]).filter(x=>x!==k);H.pon=(H.pon||[]).filter(x=>x!==k);if(!a&&!p)H.base.push(k);else if(a)H.pon.push(k)}
  else if(d.m59more){doctorOrderFormState.more=!doctorOrderFormState.more}
  redrawLabOrderForm()});});
