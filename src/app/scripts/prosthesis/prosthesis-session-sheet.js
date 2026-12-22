/* ---------- psess: «جلسه‌ی پروتز» — full read-only file for the prosthesis doctor + work of this session + lab order ---------- */
const L5W={impr:'قالب‌گیری',rscr:'امتحان رزین پیچ‌شونده',rabt:'امتحان رزین اباتمنت',deliv:'تحویل روکش',other:'سایر'};
/* L5: earlier initial value (null) replaced by the layer below, folded away */
/* L5 layer 1 (was app/scripts/lab/lab-side-menu.js) */
var L5={sec:'bench',mine:0,boot:null,list:{},led:{},rep:null,fm:{},seenNf:null,notified:{},open:{}},QPSESS=[];
/* openProsthesisSession: base + pk4 (plan/pk4-login-step-types-paper.js: a session without pk4 data gets resetProsthesisSessionStep + redraw; this part runs on every
   non-throwing exit, also when the file is not the one asked for or has no prosthesis stage) */
async function openProsthesisSession(id,name,aid){LOF=[];await openFile(id,name,'pros');
  if(PF&&PF.id===id){
  if(!PF.j.pros)toast('مرحله‌ی پروتز این بیمار شروع نشده؛ در پرونده «شروع از قالب‌گیری» را بزنید.',1);
  else{L5={id,aid:aid||'',work:'',res:'',note:''};PF.sess=L5;const st=PF.j.pros.stage;L5.work=['heal','tmpd','impr','lab'].includes(st)?'impr':st==='deliv'?'deliv':PR2.TEST&&PR2.TEST.includes(st)?(st==='rabt'?'rabt':'rscr'):'';
  LO=null;renderFile();try{$('pfSheet').querySelector('.in').scrollTop=0}catch(e){}}}
  try{if(L5&&!L5.pk4){resetProsthesisSessionStep();renderFile()}}catch(e){}}
function readProsthesisSessionForm(){if(!L5)return;const n=$('ps_note');if(n)L5.note=n.value;try{if(LO)loRead()}catch(e){}}
/* the «کار امروز» sheet of the prosthesis doctor: the work of today and a note, then the additions of the other sections */
function renderProsthesisSession(){if(L5&&L5.m47)fillProsthesisWorkType();
  drawProsthesisSessionSheet();
  runFileStep(addStageNotesToProsthesisSession);
  runFileStep(addStepTypeToProsthesisSession);
  runFileStep(addRadiographsToProsthesisSession);
  runFileStep(paintProsthesisWorkForm,'m47a')}
function drawProsthesisSessionSheet(){const {j}=PF,s=L5,name=(fromDoc(PF.id,j.data||{}).h||{}).name||'';$('pfTitle').textContent='کار امروز · '+name;
  const stg=j.pros?(PSTN[j.pros.stage]||pr2Lbl(j.pros.stage,pr2T(j.pros))||j.pros.stage):'';
  let w=`<section class="l5work"><h3>کار امروز</h3><div class="meta">مرحله‌ی فعلی: <b>${esc(stg)}</b></div>
    <div class="chips">${Object.keys(L5W).map(k=>`<button type="button" class="chip" data-l5w="${k}" aria-pressed="${s.work===k}">${L5W[k]}</button>`).join('')}</div>`;
  if(s.work==='rscr'||s.work==='rabt')w+=`<div class="grp"><span>نتیجه‌ی امتحان</span><div class="chips"><button type="button" class="chip" data-l5r="ok" aria-pressed="${s.res==='ok'}">تأیید — مرحله‌ی بعد</button><button type="button" class="chip" data-l5r="redo" aria-pressed="${s.res==='redo'}">اصلاح — برگشت به لابراتوار</button></div></div>`;
  w+=`<label class="f full">توضیح پزشک${s.work==='other'||s.res==='redo'?' (لازم)':' (اختیاری)'}<textarea id="ps_note" rows="2">${esc(s.note||'')}</textarea></label>`;
  w+=`<p class="note m58n">در پرونده و PDF پرونده ثبت می‌شود. برای سفارش لابراتوار دکمه‌ی «سفارش لابراتوار» روی کارت بیمار را بزنید.</p><div class="msg" id="l5Msg"></div></section>`;
  $('pfBody').innerHTML=`<p class="l5ro">پرونده فقط برای دیدن است؛ مشخصات و کارهای انجام‌شده از این صفحه تغییر نمی‌کند.</p>`+buildWorkOrderSummary(j)+w;
  $('pfActs').innerHTML=`<button class="btn main" type="button" id="l5Save">ثبت کار امروز</button><button class="btn ghost sm" type="button" id="l5Full">پرونده‌ی کامل</button><button class="btn ghost sm" id="pfClose" type="button">بستن</button>`}

/* (openFile clears L5: finance/patient-file-timeline.js) */
/* «ثبت جلسه»; withLab = together with a lab order */
async function submitProsthesisSession(withLab,b){
  if(withLab&&L5&&L5.m47&&LO&&PF&&PF.sess===L5)return submitProsthesisSessionWithWorkType(b);
  if(!checkProsthesisStepFields(withLab))return;
  if(withLab&&LO&&LO.h9&&!checkLabWorkOrderComplete('l5Msg'))return;
  if(withLab&&LO&&!LFOR[LO.for]){const m=$('l5Msg');if(m){m.className='msg err';m.textContent='در برگه‌ی دستورکار «ساخت برای» را انتخاب کنید: رزین پیچ‌شونده، رزین اباتمنت، کار نهایی یا اباتمنت.';m.scrollIntoView({block:'center'})}return}
  if(warnIfVoiceRecording())return;
  if(withLab){addVoiceFilesToOrder();if(!(await prepareSessionWorkOrder()))return}
  return saveProsthesisSession(withLab,b)}
async function saveProsthesisSession(withLab,b){readProsthesisSessionForm();const m=$('l5Msg'),s=L5,j=PF.j,err=t=>{m.className='msg err';m.textContent=t;m.scrollIntoView({block:'center'})};
  if(!s.work)return err('کار این جلسه را انتخاب کنید.');if((s.work==='rscr'||s.work==='rabt')&&!s.res)return err('نتیجه‌ی امتحان را بزنید.');if((s.work==='other'||s.res==='redo')&&!String(s.note).trim())return err('توضیح را بنویسید.');
  const p={id:PF.id,aid:s.aid,work:s.work,result:s.res,note:s.note,by:USERNAME||ROLE_LBL[ROLE]};
  if(s.work==='impr'&&LO)p.imp={meth:LO.meth,shade:LO.shade,abut:LO.abut,ret:LO.ret};
  if(withLab){if(!l4HasA(j))return err('اول «تعیین پایه و پونتیک» را بزنید.');if(!LO.due)return err('تاریخ تحویل را درست وارد کنید.');if(!LO.teeth.length)return err('دندان‌های سفارش را انتخاب کنید.');
    p.lid=uuid();p.due=LO.due;p.order={for:LO.for,meth:LO.meth,teeth:LO.teeth,pon:(LO.pon||[]).filter(k=>LO.teeth.includes(k)),type:LO.type,mat:LO.mat,abut:LO.abut,ret:LO.ret,shade:LO.shade,sys:LO.sys,doc:LO.doc,note:LO.note}}
  if(!b.dataset.sid)b.dataset.sid=uuid();p.sendId=b.dataset.sid;
  b.disabled=true;m.className='msg';m.textContent='در حال ثبت…';const files=withLab?LOF.slice():[];
  try{const r=await api('prosSess',p);let bad='';
    for(let i=0;i<files.length;i++){const f=files[i];try{await uploadLabOrderFile(r.lid,f,/\.(jpe?g|png|webp|heic)$/i.test(f.name)?'photo':'scan',q=>{m.textContent=`بارگذاری فایل ${fa(i+1)} از ${fa(files.length)}: ${f.name} — ${fa(Math.round(q*100))}٪`})}catch(e){bad=f.name+': '+e.message;break}}
    LO=null;LOF=[];const nm=$('pfTitle').textContent;L5=null;PF.sess=null;$('pfSheet').hidden=true;
    if(bad)alertMsg('جلسه ثبت شد و سفارش به لابراتوار رفت، ولی بارگذاری فایل کامل نشد ('+bad+'). از «مراحل، فایل‌ها و اسکن» دوباره بگذارید.');
    toast(withLab?`جلسه ثبت شد و سفارش${files.length?' با '+fa(files.length)+' فایل':''} به لابراتوار رفت.`:(r.msg||'جلسه ثبت شد؛ پرونده به کارتابل منشی رفت.'));
    pollQ(true);try{if(!$('viewPday').hidden)loadPday()}catch(e){}}
  catch(e){err(e.message)}finally{b.disabled=false}}

/* entry points: referral card, prosthesis-day cards, patient name */
document.addEventListener('click',e=>{const nmEl=e.target.closest&&e.target.closest('[data-l5nm]');if(nmEl&&ROLE&&['surgery','doctor'].includes(ROLE)){openProsthesisSession(nmEl.dataset.l5nm,nmEl.dataset.l5n,nmEl.dataset.aid||'');return}
  const t=e.target.closest&&e.target.closest('button');if(!t)return;
  if(t.dataset.l5){e.stopImmediatePropagation();openProsthesisSession(t.dataset.l5,t.dataset.l5n,t.dataset.aid||'');return}
  if(!L5||!PF||PF.sess!==L5)return;
  if(t.dataset.l5w){readProsthesisSessionForm();L5.work=t.dataset.l5w;L5.res='';renderFile();return}
  if(t.dataset.l5r){readProsthesisSessionForm();L5.res=t.dataset.l5r;renderFile();return}
  if(t.id==='l5Lab'){submitProsthesisSession(true,t);return}
  if(t.id==='l5Save'){submitProsthesisSession(false,t);return}
  if(t.id==='l5Full'){readProsthesisSessionForm();PF.sess=null;L5=null;PF.tab='pros';renderFile();return}},true);
document.addEventListener('input',e=>{if(e.target&&e.target.id==='ps_note'&&L5)L5.note=e.target.value});
/* reception: today's prosthesis sessions */
function applyQueue__2(j){if(j&&!j.same&&j.items)QPSESS=Array.isArray(j.psess)?j.psess:[];return applyQueue__1.apply(this,arguments)}

function renderProsthesisStaffSection(){if(ROLE!=='staff')return;const pi=$('piList');if(!pi)return;const sec=pi.closest('.rsec');if(!sec)return;let b=$('l5Sec');
  if(!b){b=document.createElement('div');b.className='rsec';b.dataset.tile='pros';b.id='l5Sec';b.innerHTML='<h3 class="rsh k-pr">جلسه‌های پروتز امروز</h3><div class="list" id="l5List"></div>';sec.parentNode.insertBefore(b,sec)}
  const L=$('l5List');b.hidden=!QPSESS.length;L.innerHTML=QPSESS.map(x=>{const lab=x.lid?(x.lno?`سفارش لابراتوار #${faD(x.lno)} رفت`:'سفارش لابراتوار رفت'):x.work==='impr'?'<b class="late">سفارش لابراتوار ثبت نشد</b>':'';
    return `<div class="item"><div class="row1"><div><span class="nm">${esc(x.name)}</span><div class="meta"><b>${esc(L5W[x.work]||x.work||'')}${x.res?(x.res==='ok'?' — تأیید':' — اصلاح'):''}</b> انجام شد${wrB(x.by,x.wrec)?' · '+esc(wrB(x.by,x.wrec)):''}${lab?' · '+lab:''}</div>${x.note?`<div class="meta">${esc(x.note)}</div>`:''}</div>${x.next?'<span class="pill done">نوبت بعدی دارد</span>':x.stage==='done'?'<span class="pill done">تحویل شد</span>':'<span class="pill wait">نوبت بعدی لازم</span>'}</div>
      <div class="acts"><button class="btn sm${x.next?' ghost':' main'}" type="button" data-file="${esc(x.id)}" data-fname="${esc(x.name)}" data-ftab="pros">پرونده و نوبت بعدی</button></div></div>`}).join('')}
/* (renderProsthesisStaffSection is called from renderPi in reception/patch-walk.js) */
