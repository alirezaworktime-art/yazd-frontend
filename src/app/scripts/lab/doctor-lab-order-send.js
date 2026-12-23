/* openProsthesisLabOrder: base + ponly (opens the abutment/pontic map when none is set; also after an early exit of the base) + hani (toothMapPromptSkipUntil first: openPmap waits 3 s) */
async function openProsthesisLabOrder(id,name,aid){toothMapPromptSkipUntil=Date.now()+3000;
  open:{labOrderReferralContext={plan:id,aid:aid||''};labOrderDraftFiles=[];await openFile(id,name,'pros');if(!currentPatientFile||currentPatientFile.id!==id)break open;const pr=currentPatientFile.j.pros;
  if(!pr){toast('مرحله‌ی پروتز این بیمار شروع نشده؛ در پرونده «شروع از قالب‌گیری» را بزنید.',1);break open}
  if(['pause','fail','done'].includes(pr.stage)){toast(pr.stage==='done'?'پروتز این بیمار تحویل شده؛ برای ترمیم از «ثبت مشکل بعد از تحویل» استفاده کنید.':pr.stage==='pause'?'درمان پروتز متوقف است؛ اول «ادامه‌ی درمان» را بزنید.':'شکست ایمپلنت ثبت شده است.',1);break open}
  if(!labOrderDraft)initLabOrderForm(currentPatientFile.j);renderFile();setTimeout(()=>{const f=$('lo_files')||$('loSend');if(f)f.closest('.payform').scrollIntoView({behavior:'smooth',block:'start'})},80)}
  try{if(currentPatientFile&&currentPatientFile.id===id&&labOrderDraft&&currentPatientFile.j.pros&&!hasAbutmentTeeth(currentPatientFile.j))setTimeout(()=>openPmap(id,(fromDoc(id,currentPatientFile.j.data||{}).h||{}).name||''),300)}catch(e){}}
/* the lab order form: the picked scans and photos */
function buildLabOrderFilePickerHtml(){return `<div class="grp l3files"><span>STL، PLY، OBJ، ZIP، عکس، PDF (اختیاری)</span><label class="btn sm ghost" style="width:fit-content">📎 انتخاب فایل یا عکس<input type="file" id="lo_files" multiple hidden accept=".webm,.ogg,.m4a,.mp3,.wav,.aac,.stl,.ply,.obj,.zip,.rar,.7z,.dcm,.3oxz,.constructioninfo,.jpg,.jpeg,.jfif,.png,.webp,.heic,.heif,.gif,.bmp,.tif,.tiff,.pdf,.mp4,.mov"></label>${labOrderDraftFiles.length?`<ul class="l3fl">${labOrderDraftFiles.map((f,i)=>`<li><span dir="ltr">${esc(f.name)}</span> <small>${formatFileSize(f.size)}</small><button class="btn sm ghost" type="button" data-lofx="${i}" aria-label="حذف">×</button></li>`).join('')}</ul>`:''}</div>`}

document.addEventListener('change',e=>{if(e.target&&e.target.id==='lo_files'){readLabOrderForm();const F=[...e.target.files];for(const f of F){if(f.size>120*1024*1024){alertMsg('حجم «'+f.name+'» بیش از ۱۲۰ مگابایت است.');continue}labOrderDraftFiles.push(f)}renderFile()}});
/* the «ارجاع به لابراتوار» button. A doctor's order and an order from the prosthesis card are free of mandatory fields; the others are checked first */
async function submitLabOrderDraft(t){
  if(isDoctorOrderForm()&&labOrderDraft&&currentPatientFile){await prepareDoctorLabOrder();return sendLabOrderFromProsthesis(t)}
  if(prosthesisCardOrderPlanId&&currentPatientFile&&currentPatientFile.id===prosthesisCardOrderPlanId&&labOrderDraft)return sendLabOrderFromProsthesis(t);
  const err=s=>{const m=$('loMsg');if(m){m.className='msg err';m.textContent=s}};
  if(labOrderDraft&&labOrderDraft.h9&&!checkLabWorkOrderComplete('loMsg'))return;
  if(labOrderDraft&&!LAB_ORDER_PURPOSES[labOrderDraft.for])return err('«ساخت برای» را انتخاب کنید: رزین پیچ‌شونده، رزین اباتمنت، کار نهایی یا اباتمنت.');
  if(warnIfVoiceRecording())return;
  addVoiceFilesToOrder();
  if(!(await prepareWorkOrderForSending()))return;
  if(currentPatientFile&&!hasAbutmentTeeth(currentPatientFile.j))return err('اول «تعیین پایه و پونتیک» را بزنید و پایه‌ها را روی چارت دندان مشخص کنید.');
  return sendLabOrder(t)}
async function sendLabOrder(t){readLabOrderForm();const m=$('loMsg');if(!labOrderDraft.due){m.className='msg err';m.textContent='تاریخ تحویل را درست وارد کنید.';return}if(!labOrderDraft.teeth.length&&!labOrderDraft.note.trim()){m.className='msg err';m.textContent='دندان‌ها را انتخاب کنید یا در توضیح بنویسید.';return}
  t.disabled=true;if(!t.dataset.sid)t.dataset.sid=uuid();if(!t.dataset.lid)t.dataset.lid=uuid();const pid=currentPatientFile.id,lid=t.dataset.lid,files=labOrderDraftFiles.slice(),doc=labOrderDraft.doc;
  try{await api('labNew',{id:pid,lid,order:{for:labOrderDraft.for,meth:labOrderDraft.meth,teeth:labOrderDraft.teeth,pon:(labOrderDraft.pon||[]).filter(k=>labOrderDraft.teeth.includes(k)),type:labOrderDraft.type,mat:labOrderDraft.mat,abut:labOrderDraft.abut,ret:labOrderDraft.ret,shade:labOrderDraft.shade,sys:labOrderDraft.sys,doc:labOrderDraft.doc,note:labOrderDraft.note,by:currentUserName||ROLE_LBL[currentRole]},due:labOrderDraft.due,sendId:t.dataset.sid})}
  catch(e){m.className='msg err';m.textContent=e.message;t.disabled=false;return}
  let bad='';for(let i=0;i<files.length;i++){const f=files[i];try{await uploadLabOrderFile(lid,f,/\.(jpe?g|png|webp|heic)$/i.test(f.name)?'photo':'scan',p=>{m.className='msg';m.textContent=`بارگذاری فایل ${formatNumber(i+1)} از ${formatNumber(files.length)}: ${f.name} — ${formatNumber(Math.round(p*100))}٪`})}catch(e){bad=f.name+': '+e.message;break}}
  const ap=labOrderReferralContext.plan===pid&&labOrderReferralContext.aid?labOrderReferralContext.aid:((currentPatientFile.j.appts||[]).find(a=>a.day===getTehranDayIso()&&a.st==='set'&&isProsthesisAppointmentKind(a.kind))||{}).id;
  if(ap&&currentRole==='surgery'){try{await api('apptSet',{aid:ap,st:'done',doc:currentUserName||doc||''})}catch(e){}}
  try{if(findProsthesisReferral(pid))await api('prosRef',{id:pid,op:'clear'})}catch(e){}
  labOrderDraft=null;labOrderDraftFiles=[];labOrderReferralContext={plan:'',aid:''};
  if(bad){alertMsg('سفارش به لابراتوار رفت ولی بارگذاری فایل کامل نشد ('+bad+'). از «مراحل، فایل‌ها و اسکن» در همین پرونده دوباره بگذارید.');toast('سفارش رفت؛ فایل کامل نشد.',1)}
  else toast(files.length?`سفارش با ${formatNumber(files.length)} فایل به لابراتوار رفت.`:'سفارش به لابراتوار رفت.');
  refreshFile();pollQueue(true);try{if(!$('viewPros').hidden)loadPros();if(!$('viewPday').hidden)loadPday()}catch(e){}}

/* ---------- ponly: prosthesis-only patients, abutment/pontic required in the lab order, full patient info for the prosthesis doctor ---------- */
/* reception */
/* prosthesis doctor: patient info on top of the lab order */
function prosthesisPatientInfoHtml(j){const r=fromDoc(currentPatientFile.id,j.data||{}),h=r.h||{},imp=implantsOf(j),ms=summarizeMedicalHistory(r.med);let lines=[];try{lines=listPlanSectionLines(r.s||{})}catch(e){}
  const kv=[['نام',h.name],['سن',h.age&&toPersianDigits(h.age)],['موبایل',h.phone&&toPersianDigits(h.phone)],['پزشک طرح',h.doc],['پذیرش',h.date]].filter(x=>x[1]);
  return `<section class="l4info"><div class="row1"><b>اطلاعات بیمار</b>${h.pOnly?'<span class="pill wait">فقط پروتز · ایمپلنت در جای دیگر</span>':''}</div>
    <div class="l2info">${kv.map(([k,v])=>`<div><small>${k}</small><b>${esc(v)}</b></div>`).join('')}</div>
    <div class="meta"><b>سابقه‌ی پزشکی:</b> ${ms?`<span class="late">${esc(ms)}</span>`:'مورد خاصی ثبت نشده'}${r.note?' · '+esc(r.note):''}</div>
    ${lines.length?`<div class="meta"><b>طرح تأییدشده:</b> ${lines.map(l=>esc(l.t)+(l.d&&l.d!=='—'?' ('+esc(l.d)+')':'')).join(' · ')}</div>`:''}
    <div class="meta"><b>ایمپلنت‌ها:</b> ${Object.keys(imp).length?Object.keys(imp).map(k=>esc(toothTxt([k]))+' '+esc(describeImplant(imp[k]))).join('؛ '):h.pOnly?'در جای دیگر کاشته شده؛ برند و سیستم را در «سیستم ایمپلنت» بنویسید':'در جلسات جراحی ثبت نشده'}</div></section>`}
