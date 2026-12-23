/* new work */
/* openNewLabOrder: base + lab5, lab8 (load the lab5 data, then draw again) */
function openNewLabOrderBase(){labOrderDraftFiles=[];newLabOrder={pid:'',mode:'site',pq:'',res:[],clinic:'',n:0,t:null};
  labOrderDraft={teeth:[],all:[],pon:[],type:'',mat:'',abut:'',ret:'',shade:'',meth:'',sys:'',doc:'',note:'',due:addDays(getTehranDayIso(),10),for:'',F:LAB_STAGE_TABS.map(t=>t[0])};
  labOrderDraft.h9={doc:'',brand:'',asst:'',name:'',file:'',day:formatJalaliDay(getTehranDayIso()),shade:'',age:'',photo:'',crown:[],imp:[],itype:[],imat:[],base:[],pon:[],draw:'',drawN:0};
  const s=createSheet('l4nSheet','<h3>ایجاد کار جدید</h3><div id="l4nBody"></div><div class="msg" id="l4nMsg"></div><div class="btns"><button class="btn" type="button" id="l4nSave">ثبت کار</button><button class="btn ghost" type="button" id="l4nX">انصراف</button></div>');
  s.classList.add('l4nsheet');s.hidden=false;$('l4nX').onclick=()=>{s.hidden=true;newLabOrder=null;labOrderDraft=null;labOrderDraftFiles=[]};$('l4nSave').onclick=e=>saveNewLabOrder(e.currentTarget);renderNewLabOrderForm();
  loadLabBootData().then(()=>{if(newLabOrder)renderNewLabOrderForm()}).catch(()=>{});loadLabBootData(true).then(()=>{if(newLabOrder)renderNewLabOrderForm()}).catch(()=>{})}
/* openNewLabOrder layer 1 (was app/scripts/lab/file-boxes.js) */
function openNewLabOrder() { resetLabFileBoxes('l4n:'); return openNewLabOrderBase.apply(this, arguments) }
function readNewLabOrderInputs(){if(!newLabOrder)return;const c=$('l4cl');if(c)newLabOrder.clinic=c.value;const q=$('l4pq');if(q)newLabOrder.pq=q.value}
function renderNewLabPatientMatches(){if(!newLabOrder||!newLabOrder.res.length)return newLabOrder&&newLabOrder.pq.trim().length>1?'<div class="meta">بیماری با این نام پیدا نشد.</div>':'';return newLabOrder.res.map((p,i)=>`<button type="button" class="btn sm ghost l4pp" data-l4pick="${i}">${esc(p.name)}${p.age?' · '+esc(toPersianDigits(p.age)):''}${p.doc?' · '+esc(p.doc):''}</button>`).join('')}
/* the lab's own new-order form, then its file boxes and «جدا کردن دندان‌ها» */
function renderNewLabOrderForm(fresh){drawNewLabOrderForm(fresh);try{addNewLabOrderFileBoxes()}catch(e){}try{addLabSplitTeethButton()}catch(e){}}
/* the form itself: patient, sheet, files; «طرف حساب» (centers and doctors); for another clinic the stage beside the impression method and the photo kind */
function drawNewLabOrderForm(fresh){try { if (newLabOrder && labOrderDraft && newLabOrder.mode === 'ext' && !newLabOrder.m36m) { newLabOrder.m36m = 1; if (!labOrderDraft.meth) labOrderDraft.meth = 'scan' } } catch (e) { }
  form:{const body=$('l4nBody');if(!body||!newLabOrder||!labOrderDraft)break form;readNewLabOrderInputs();if(!fresh)try{readWorkOrderFields()}catch(e){}const sc=body.closest('.in'),top=sc?sc.scrollTop:0,N=newLabOrder,H=labOrderDraft.h9;
  const pat=N.mode==='site'?(N.pid?`<div class="l4pick"><b>${esc(H.name)}</b> <small class="meta">بیمار پرونده‌دار سایت</small> <button type="button" class="btn sm ghost" data-l4unpick>تغییر بیمار</button></div>`
      :`<input id="l4pq" autocomplete="off" placeholder="نام یا کد ملی بیمار را بنویسید" value="${esc(N.pq)}"><div class="l4pr" id="l4pr">${renderNewLabPatientMatches()}</div>`)
    :`<label class="f">نام کلینیک<input id="l4cl" value="${esc(N.clinic)}" placeholder="مثلاً کلینیک ارکیده"></label><small class="note">نام بیمار و پزشک را در برگه‌ی پایین بنویسید.</small>`;
  let sheet=workOrderSheetHtml({data:{},pros:{},surg:{}}).replace(/<span>ساخت برای:<\/span>[\s\S]*?(?=<span>روش قالب‌گیری:)/,'');
  const files=`<div class="h9drop" id="h9Drop" role="button" tabindex="0" aria-label="انتخاب فایل اسکن یا عکس" data-l8d="1"><b>بارگذاری فایل اسکن / عکس</b><span>برای انتخاب فایل اینجا بزنید، یا فایل را بکشید و اینجا رها کنید</span></div><div class="grp l3files"><span>STL، PLY، OBJ، ZIP، عکس، PDF (اختیاری)</span><label class="btn sm ghost" style="width:fit-content">📎 انتخاب فایل یا عکس<input type="file" id="lo_files" multiple hidden accept=".stl,.ply,.obj,.zip,.rar,.7z,.dcm,.3oxz,.constructioninfo,.jpg,.jpeg,.jfif,.png,.webp,.heic,.heif,.gif,.bmp,.tif,.tiff,.pdf,.mp4,.mov"></label>${labOrderDraftFiles.length?`<ul class="l3fl">${labOrderDraftFiles.map((f,i)=>`<li><span dir="ltr">${esc(f.name)}</span> <small>${formatFileSize(f.size)}</small><button class="btn sm ghost" type="button" data-lofx="${i}" aria-label="حذف">×</button></li>`).join('')}</ul>`:''}</div>`;
  body.innerHTML=`<div class="grp l4stage"><span>مرحله‌ی کار <small class="note">(کار در همین تب می‌نشیند)</small></span><div class="chips">${LAB_STAGE_TABS.map(([k,l])=>`<button type="button" class="chip" data-lofor="${k}" aria-pressed="${labOrderDraft.for===k}">${l}</button>`).join('')}</div></div>
    <div class="grp"><span>بیمار</span><div class="seg l4mode"><button type="button" data-l4m="site" aria-pressed="${N.mode==='site'}">بیمار پرونده‌دار سایت</button><button type="button" data-l4m="ext" aria-pressed="${N.mode==='ext'}">بیمار کلینیک دیگر</button></div>${pat}</div>
    <div class="payform h9form">${sheet}${files}</div>`;
  const q=$('l4pq');if(q)q.oninput=()=>{N.pq=q.value;clearTimeout(N.t);N.t=setTimeout(async()=>{const n=++N.n,v=convertDigitsToEnglish(N.pq).trim();if(v.length<2){N.res=[];const r=$('l4pr');if(r)r.innerHTML='';return}
    try{const j=await api('lab4Pats',{q:v});if(n!==N.n||!newLabOrder)return;N.res=j.items||[];const r=$('l4pr');if(r)r.innerHTML=renderNewLabPatientMatches()}catch(e){}},300)};
  if(sc)sc.scrollTop=top}
  try{if(newLabOrder&&currentRole==='lab'){const body=$('l4nBody');if(body&&!body.querySelector('#l5nac')){
  const g=body.querySelector('.l4mode');if(g)g.closest('.grp').insertAdjacentHTML('afterend',`<div class="grp"><span>طرف حساب</span><select id="l5nac"><option value="">${newLabOrder.mode==='site'?'— طرف حساب کلینیک خودمان —':'— انتخاب طرف حساب —'}</option>${buildLabAccountOptionsHtml(newLabOrder.acct||'')}</select></div>`);
  const s=$('l5nac');if(s)s.onchange=()=>{newLabOrder.acct=s.value;const a=findLabAccount(s.value);const c=$('l4cl');if(a&&c&&!c.value)c.value=a.clinic||a.name}}}}catch(e){}
  try{if(newLabOrder&&currentRole==='lab')fillLabOrderAccountSelect()}catch(e){console.error('lab8 l4n',e)}
  try { const body = $('l4nBody'); if (!body || !newLabOrder || !labOrderDraft) return; const ext = newLabOrder.mode === 'ext', form = body.querySelector('.h9form');
    const st = body.querySelector('.l4stage'), mt = form && [...form.querySelectorAll('span')].find(s => /روش قالب‌گیری/.test(s.textContent));
    if (st && mt && mt.parentElement && !form.contains(st)) { const lab = st.querySelector('span'); if (lab) lab.innerHTML = 'مرحله‌ی کار:'; st.classList.add('m36stage'); mt.parentElement.insertAdjacentElement('beforebegin', st) }
    const due = form && form.querySelector('#lo_due'), sch = due && due.closest('.h9sch'); if (sch) sch.hidden = ext;
    body.querySelectorAll('[data-lometh]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lometh === labOrderDraft.meth));
    const fl = body.querySelector('.l3files'); if (fl && !body.querySelector('#m36pk')) { const k = newLabOrder.m36pk || 'ophoto'; fl.insertAdjacentHTML('afterend', `<div class="grp" id="m36pk"><span>عکس‌هایی که بارگذاری می‌کنید چه هستند؟</span><div class="seg"><button type="button" data-m36pk="ophoto" aria-pressed="${k === 'ophoto'}">عکس دستورکار</button><button type="button" data-m36pk="pphoto" aria-pressed="${k === 'pphoto'}">عکس بیمار</button></div></div>`) }
    if (ext) { const n = body.querySelector('.l4mode ~ small.note, .l4mode ~ .note'); const c = $('l4cl'); if (c && !body.querySelector('#m36free')) c.closest('label').insertAdjacentHTML('afterend', '<small class="note" id="m36free">هیچ خانه‌ای الزامی نیست؛ هر چه دارید پر کنید.</small>') }
  } catch (e) { console.error('m36 l4n', e) }}

function pickNewLabOrderPatient(p){const H=labOrderDraft.h9,M=p.map||{},K=Object.keys(M);newLabOrder.pid=p.id;H.name=p.name||'';H.age=p.age||'';if(p.doc&&!H.doc)H.doc=p.doc;if(p.brand)H.brand=p.brand;
  H.base=(K.length?K.filter(k=>M[k]==='a'):(p.imp||[])).filter(isTooth);H.pon=K.filter(k=>M[k]==='p').filter(isTooth);try{applyWorkOrderTeeth()}catch(e){}renderNewLabOrderForm(true)}
/* saveNewLabOrder: base + lab5 (طرف حساب, required colour) + lab7 (the cards view follows the new work's stage) + lab8 (checkLabWorkOrderComplete) + m36 (another clinic: saveLabExternalOrder; photo kind while uploading) */
async function saveNewLabOrderBase(b){if(newLabOrder&&labOrderDraft&&newLabOrder.mode==='ext')return saveLabExternalOrder(b);referralBenchState.upk=(newLabOrder&&newLabOrder.m36pk)||'ophoto';
  try{if(newLabOrder&&labOrderDraft&&!checkLabWorkOrderComplete('l4nMsg'))return;const seg=labBoard.seg;
  save:{const S=(labOrSessionState.boot||{}).set||{};if(newLabOrder){const s=$('l5nac');if(s)newLabOrder.acct=s.value;if(newLabOrder.mode==='ext'&&newLabOrder.acct&&!String(newLabOrder.clinic||'').trim()){const a=findLabAccount(newLabOrder.acct),c=$('l4cl');if(a&&c){c.value=a.clinic||a.name}}}
  if(Number(S.color_required)&&labOrderDraft&&labOrderDraft.h9){try{readWorkOrderFields()}catch(e){}if(!String(labOrderDraft.h9.shade||'').trim()){const m=$('l4nMsg');if(m){m.className='msg err';m.textContent='رنگ کار را انتخاب کنید (در تنظیمات الزامی است).'}break save}}
  const m=$('l4nMsg'),err=t=>{m.className='msg err';m.textContent=t;m.scrollIntoView({block:'center'})};if(!newLabOrder||!labOrderDraft)break save;
  if(voiceRecording&&voiceRecording.on){err('اول ضبط صدا را تمام کنید.');break save}
  readNewLabOrderInputs();try{readWorkOrderFields();applyWorkOrderTeeth()}catch(e){}const H=labOrderDraft.h9,N=newLabOrder;
  if(!LAB_ORDER_PURPOSES[labOrderDraft.for]||!getLabStageLabel(labOrderDraft.for)){err('مرحله‌ی کار را انتخاب کنید.');break save}
  if(N.mode==='site'&&!N.pid){err('بیمار را جست‌وجو و انتخاب کنید، یا «بیمار کلینیک دیگر» را بزنید.');break save}
  if(N.mode==='ext'){if(!String(H.name||'').trim()){err('نام بیمار را در برگه بنویسید.');break save}if(!String(N.clinic||'').trim()){err('نام کلینیک را بنویسید.');break save}}
  if(!labOrderDraft.due){err('تاریخ تحویل را درست وارد کنید.');break save}
  if(!labOrderDraft.teeth.length&&!H.draw&&!listVoiceNoteFiles().length){err('دندان‌ها (پایه/پونتیک) را روی برگه بزنید یا توضیح بنویسید.');break save}
  b.disabled=true;if(!b.dataset.sid)b.dataset.sid=uuid();if(!b.dataset.lid)b.dataset.lid=uuid();const lid=b.dataset.lid,f0=labOrderDraft.for;
  let files=labOrderDraftFiles.slice();try{const sh=await drawWorkOrderSheetImage();files.unshift(sh)}catch(e){}files=files.concat(listVoiceNoteFiles());
  m.className='msg';m.textContent='در حال ثبت…';
  try{const r=await api('lab4New',{id:N.mode==='site'?N.pid:'',name:H.name,clinic:N.mode==='ext'?N.clinic:'',lid,due:labOrderDraft.due,sendId:b.dataset.sid,
      order:{for:labOrderDraft.for,meth:labOrderDraft.meth,teeth:labOrderDraft.teeth,pon:(labOrderDraft.pon||[]).filter(k=>labOrderDraft.teeth.includes(k)),type:labOrderDraft.type,mat:labOrderDraft.mat,abut:labOrderDraft.abut,ret:labOrderDraft.ret,shade:labOrderDraft.shade,sys:labOrderDraft.sys,doc:labOrderDraft.doc||H.doc,note:labOrderDraft.note,by:currentUserName||'لابراتوار'}});
    let bad='';for(let i=0;i<files.length;i++){const f=files[i];try{await uploadLabOrderFile(lid,f,/\.(jpe?g|png|webp|heic)$/i.test(f.name)?'photo':'scan',q=>{m.textContent=`بارگذاری فایل ${formatNumber(i+1)} از ${formatNumber(files.length)}: ${f.name} — ${formatNumber(Math.round(q*100))}٪`})}catch(e){bad=f.name+': '+e.message;break}}
    $('l4nSheet').hidden=true;newLabOrder=null;labOrderDraft=null;labOrderDraftFiles=[];labBoard.seg='s_'+f0;activeTile='s_'+f0;
    if(bad)alertMsg('کار ثبت شد ولی بارگذاری فایل کامل نشد ('+bad+'). از «جزئیات و فایل‌ها» دوباره بگذارید.');
    toast(`کار #${formatLabOrderNumber(r.no)} در تب «${getLabStageLabel(f0)}» ثبت شد.`);pollLab(true)}
  catch(e){err(e.message);b.disabled=false}}
  try{if(labBoard.seg!==seg&&/^s_/.test(labBoard.seg)&&labStageFilter.stage!=='all')labStageFilter.stage=labBoard.seg.slice(2)}catch(e){}}finally{referralBenchState.upk=''}}
/* saveNewLabOrder layer 1 (was app/scripts/lab/file-boxes.js) */
async function saveNewLabOrder() { takeNewLabOrderFiles(); return saveNewLabOrderBase.apply(this, arguments) }
