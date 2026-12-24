/* ---------- «جلسه‌ی پروتز» — full read-only file for the prosthesis doctor + work of this session + lab order ---------- */
var labOrSessionState={sec:'bench',mine:0,boot:null,list:{},led:{},rep:null,fm:{},seenNf:null,notified:{},open:{}},todayProsthesisSessions=[];
/* a session without step data gets resetProsthesisSessionStep + redraw; this part runs on every
   non-throwing exit, also when the file is not the one asked for or has no prosthesis stage */
async function openProsthesisSession(id,name,aid){labOrderDraftFiles=[];await openFile(id,name,'pros');
  if(currentPatientFile&&currentPatientFile.id===id){
  if(!currentPatientFile.j.pros)toast('مرحله‌ی پروتز این بیمار شروع نشده؛ در پرونده «شروع از قالب‌گیری» را بزنید.',1);
  else{labOrSessionState={id,aid:aid||'',work:'',res:'',note:''};currentPatientFile.sess=labOrSessionState;const st=currentPatientFile.j.pros.stage;labOrSessionState.work=['heal','tmpd','impr','lab'].includes(st)?'impr':st==='deliv'?'deliv':PROSTHESIS_WORKFLOW.TEST&&PROSTHESIS_WORKFLOW.TEST.includes(st)?(st==='rabt'?'rabt':'rscr'):'';
  labOrderDraft=null;renderFile();try{$('pfSheet').querySelector('.in').scrollTop=0}catch(e){}}}
  try{if(labOrSessionState&&!labOrSessionState.pk4){resetProsthesisSessionStep();renderFile()}}catch(e){}}
function readProsthesisSessionForm(){if(!labOrSessionState)return;const n=$('ps_note');if(n)labOrSessionState.note=n.value;try{if(labOrderDraft)readLabOrderForm()}catch(e){}}
/* the «کار امروز» sheet of the prosthesis doctor: the work of today and a note, then the additions of the other sections */
function renderProsthesisSession(){if(labOrSessionState&&labOrSessionState.m47)fillProsthesisWorkType();
  drawProsthesisSessionSheet();
  runFileStep(addStageNotesToProsthesisSession);
  runFileStep(addStepTypeToProsthesisSession);
  runFileStep(addRadiographsToProsthesisSession);
  runFileStep(paintProsthesisWorkForm,'m47a')}
function drawProsthesisSessionSheet(){const {j}=currentPatientFile,s=labOrSessionState,name=(fromDoc(currentPatientFile.id,j.data||{}).h||{}).name||'';$('pfTitle').textContent='کار امروز · '+name;
  const stg=prosStageTxt(j);
  let w=`<section class="l5work"><h3>کار امروز</h3><div class="meta">مرحله‌ی فعلی: <b>${esc(stg)}</b></div>
    <div class="chips">${Object.keys(SESSION_STEP_NAMES).map(k=>`<button type="button" class="chip" data-l5w="${k}" aria-pressed="${s.work===k}">${SESSION_STEP_NAMES[k]}</button>`).join('')}</div>`;
  if(s.work==='rscr'||s.work==='rabt')w+=`<div class="grp"><span>نتیجه‌ی امتحان</span><div class="chips"><button type="button" class="chip" data-l5r="ok" aria-pressed="${s.res==='ok'}">تأیید — مرحله‌ی بعد</button><button type="button" class="chip" data-l5r="redo" aria-pressed="${s.res==='redo'}">اصلاح — برگشت به لابراتوار</button></div></div>`;
  w+=`<label class="f full">توضیح پزشک${s.work==='other'||s.res==='redo'?' (لازم)':' (اختیاری)'}<textarea id="ps_note" rows="2">${esc(s.note||'')}</textarea></label>`;
  w+=`<p class="note m58n">در پرونده و PDF پرونده ثبت می‌شود. برای سفارش لابراتوار دکمه‌ی «سفارش لابراتوار» روی کارت بیمار را بزنید.</p><div class="msg" id="l5Msg"></div></section>`;
  $('pfBody').innerHTML=`<p class="l5ro">پرونده فقط برای دیدن است؛ مشخصات و کارهای انجام‌شده از این صفحه تغییر نمی‌کند.</p>`+buildWorkOrderSummary(j)+w;
  $('pfActs').innerHTML=`<button class="btn main" type="button" id="l5Save">ثبت کار امروز</button><button class="btn ghost sm" type="button" id="l5Full">پرونده‌ی کامل</button><button class="btn ghost sm" id="pfClose" type="button">بستن</button>`}

/* «ثبت جلسه»; withLab = together with a lab order */
async function submitProsthesisSession(withLab,b){
  if(withLab&&labOrSessionState&&labOrSessionState.m47&&labOrderDraft&&currentPatientFile&&currentPatientFile.sess===labOrSessionState)return submitProsthesisSessionWithWorkType(b);
  if(!checkProsthesisStepFields(withLab))return;
  if(withLab&&labOrderDraft&&labOrderDraft.h9&&!checkLabWorkOrderComplete('l5Msg'))return;
  if(withLab&&labOrderDraft&&!LAB_ORDER_PURPOSES[labOrderDraft.for]){const m=$('l5Msg');if(m){m.className='msg err';m.textContent='در برگه‌ی دستورکار «ساخت برای» را انتخاب کنید: رزین پیچ‌شونده، رزین اباتمنت، کار نهایی یا اباتمنت.';m.scrollIntoView({block:'center'})}return}
  if(warnIfVoiceRecording())return;
  if(withLab){addVoiceFilesToOrder();if(!(await prepareSessionWorkOrder()))return}
  return saveProsthesisSession(withLab,b)}
async function saveProsthesisSession(withLab,b){readProsthesisSessionForm();const m=$('l5Msg'),s=labOrSessionState,j=currentPatientFile.j,err=t=>{m.className='msg err';m.textContent=t;m.scrollIntoView({block:'center'})};
  if(!s.work)return err('کار این جلسه را انتخاب کنید.');if((s.work==='rscr'||s.work==='rabt')&&!s.res)return err('نتیجه‌ی امتحان را بزنید.');if((s.work==='other'||s.res==='redo')&&!String(s.note).trim())return err('توضیح را بنویسید.');
  const p={id:currentPatientFile.id,aid:s.aid,work:s.work,result:s.res,note:s.note,by:currentUserName||ROLE_LBL[currentRole]};
  if(s.work==='impr'&&labOrderDraft)p.imp={meth:labOrderDraft.meth,shade:labOrderDraft.shade,abut:labOrderDraft.abut,ret:labOrderDraft.ret};
  if(withLab){if(!hasAbutmentTeeth(j))return err('اول «تعیین پایه و پونتیک» را بزنید.');if(!labOrderDraft.due)return err('تاریخ تحویل را درست وارد کنید.');if(!labOrderDraft.teeth.length)return err('دندان‌های سفارش را انتخاب کنید.');
    p.lid=uuid();p.due=labOrderDraft.due;p.order={for:labOrderDraft.for,meth:labOrderDraft.meth,teeth:labOrderDraft.teeth,pon:(labOrderDraft.pon||[]).filter(k=>labOrderDraft.teeth.includes(k)),type:labOrderDraft.type,mat:labOrderDraft.mat,abut:labOrderDraft.abut,ret:labOrderDraft.ret,shade:labOrderDraft.shade,sys:labOrderDraft.sys,doc:labOrderDraft.doc,note:labOrderDraft.note}}
  if(!b.dataset.sid)b.dataset.sid=uuid();p.sendId=b.dataset.sid;
  b.disabled=true;m.className='msg';m.textContent='در حال ثبت…';const files=withLab?labOrderDraftFiles.slice():[];
  try{const r=await api('prosSess',p);let bad='';
    for(let i=0;i<files.length;i++){const f=files[i];try{await uploadLabOrderFile(r.lid,f,/\.(jpe?g|png|webp|heic)$/i.test(f.name)?'photo':'scan',q=>{m.textContent=`بارگذاری فایل ${formatNumber(i+1)} از ${formatNumber(files.length)}: ${f.name} — ${formatNumber(Math.round(q*100))}٪`})}catch(e){bad=f.name+': '+e.message;break}}
    labOrderDraft=null;labOrderDraftFiles=[];const nm=$('pfTitle').textContent;labOrSessionState=null;currentPatientFile.sess=null;$('pfSheet').hidden=true;
    if(bad)alertMsg('جلسه ثبت شد و سفارش به لابراتوار رفت، ولی بارگذاری فایل کامل نشد ('+bad+'). از «مراحل، فایل‌ها و اسکن» دوباره بگذارید.');
    toast(withLab?`جلسه ثبت شد و سفارش${files.length?' با '+formatNumber(files.length)+' فایل':''} به لابراتوار رفت.`:(r.msg||'جلسه ثبت شد؛ پرونده به کارتابل منشی رفت.'));
    pollQueue(true);try{if(!$('viewPday').hidden)loadPday()}catch(e){}}
  catch(e){err(e.message)}finally{b.disabled=false}}

/* the sheet marks its session like «ادامه درمان» (dk; dkt = the abutment teeth picked on the chart, none for a step without teeth): a session the patient
   already holds today with the same work, result and teeth — saved before from this sheet, on another device or under another login — answers dup1 and
   is recorded again (with its invoice lines, its doctor's share and its typed amount) only after the doctor's yes: force, with a new sendId (the first
   one keeps the answer «already recorded») */
async function askRepeatedProsthesisSession(action,payload,opt,next){
  const s=labOrSessionState;if(action!=='prosSess'||!payload||Array.isArray(payload.dkt)||!s||!s.work||!currentPatientFile||currentPatientFile.sess!==s)return next(action,payload,opt);
  const dkt=SESSION_STEPS_WITH_TEETH[s.work]?Object.keys(s.pt||{}).filter(k=>s.pt[k]==='a'):[],p=Object.assign({},payload,{dkt});p.dk=prosthesisDedupKey(p.id,{dkt,work:s.work,ty:s.work,result:s.res||''});
  const r=await next(action,p,opt);if(!(r&&r.dup1))return r;
  if(!(await askDialog({title:'این جلسه امروز ثبت شده است',msg:'برای این بیمار امروز جلسه‌ای با همین کار و همین دندان‌ها قبلاً ثبت شده است (شاید از دستگاه یا ورود دیگری). آیا این یک جلسه‌ی دوم است که باید جدا ثبت شود؟',ok:'بله، جلسه‌ی دوم ثبت شود',cancel:'نه، دوباره ثبت نشود'})))throw new Error('این جلسه امروز قبلاً ثبت شده بود و دوباره ثبت نشد.');
  return next(action,Object.assign({},p,{force:true,sendId:uuid()}),opt)}

/* entry points: referral card, prosthesis-day cards, patient name */
document.addEventListener('click',e=>{const nmEl=e.target.closest&&e.target.closest('[data-l5nm]');if(nmEl&&currentRole&&['surgery','doctor'].includes(currentRole)){openProsthesisSession(nmEl.dataset.l5nm,nmEl.dataset.l5n,nmEl.dataset.aid||'');return}
  const t=e.target.closest&&e.target.closest('button');if(!t)return;
  if(t.dataset.l5){e.stopImmediatePropagation();openProsthesisSession(t.dataset.l5,t.dataset.l5n,t.dataset.aid||'');return}
  if(!labOrSessionState||!currentPatientFile||currentPatientFile.sess!==labOrSessionState)return;
  if(t.dataset.l5w){readProsthesisSessionForm();labOrSessionState.work=t.dataset.l5w;labOrSessionState.res='';renderFile();return}
  if(t.dataset.l5r){readProsthesisSessionForm();labOrSessionState.res=t.dataset.l5r;renderFile();return}
  if(t.id==='l5Lab'){submitProsthesisSession(true,t);return}
  if(t.id==='l5Save'){submitProsthesisSession(false,t);return}
  if(t.id==='l5Full'){readProsthesisSessionForm();currentPatientFile.sess=null;labOrSessionState=null;currentPatientFile.tab='pros';renderFile();return}},true);
document.addEventListener('input',e=>{if(e.target&&e.target.id==='ps_note'&&labOrSessionState)labOrSessionState.note=e.target.value});
/* reception: today's prosthesis sessions */
function readTodayProsthesisSessions(j){if(j&&!j.same&&j.items)todayProsthesisSessions=Array.isArray(j.psess)?j.psess:[]}

function renderProsthesisStaffSection(){if(currentRole!=='staff')return;const pi=$('piList');if(!pi)return;const sec=pi.closest('.rsec');if(!sec)return;let b=$('l5Sec');
  if(!b){b=document.createElement('div');b.className='rsec';b.dataset.tile='pros';b.id='l5Sec';b.innerHTML='<h3 class="rsh k-pr">جلسه‌های پروتز امروز</h3><div class="list" id="l5List"></div>';sec.parentNode.insertBefore(b,sec)}
  const L=$('l5List');b.hidden=!todayProsthesisSessions.length;L.innerHTML=todayProsthesisSessions.map(x=>{const lab=x.lid?(x.lno?`سفارش لابراتوار #${toPersianDigits(x.lno)} رفت`:'سفارش لابراتوار رفت'):x.work==='impr'?'<b class="late">سفارش لابراتوار ثبت نشد</b>':'';
    return `<div class="item"><div class="row1"><div><span class="nm">${esc(x.name)}</span><div class="meta"><b>${esc(SESSION_STEP_NAMES[x.work]||x.work||'')}${x.res?(x.res==='ok'?' — تأیید':' — اصلاح'):''}</b> انجام شد${formatPerformerWithRecorder(x.by,x.wrec)?' · '+esc(formatPerformerWithRecorder(x.by,x.wrec)):''}${lab?' · '+lab:''}</div>${x.note?`<div class="meta">${esc(x.note)}</div>`:''}</div>${x.next?'<span class="pill done">نوبت بعدی دارد</span>':x.stage==='done'?'<span class="pill done">تحویل شد</span>':'<span class="pill wait">نوبت بعدی لازم</span>'}</div>
      <div class="acts"><button class="btn sm${x.next?' ghost':' main'}" type="button" data-file="${esc(x.id)}" data-fname="${esc(x.name)}" data-ftab="pros">پرونده و نوبت بعدی</button></div></div>`}).join('')}
