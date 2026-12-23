/* ---------- m47a (owner, 2026-11-17): «جلسه‌ی پروتز» — first the work of the session (type + the tooth chart with پایه / پونتیک), and at the end of it
   the button «ارسال کار برای لابراتوار». The lab work order (the sheet, the delivery date, files) opens only with that button; none of its fields is mandatory
   and the files are uploaded in the same place. Without the button the session is stored alone («ثبت جلسه»). ---------- */
function fillProsthesisWorkType(){try{const H=labOrderDraft&&labOrderDraft.h9,pt=(labOrSessionState&&labOrSessionState.pt)||{};if(!H)return;const K=Object.keys(pt).filter(isTooth);if(!K.length)return;
  if(labOrSessionState.m47src===undefined||labOrSessionState.m47src===JSON.stringify([H.base,H.pon])){H.base=K.filter(k=>pt[k]==='a');H.pon=K.filter(k=>pt[k]==='p');labOrSessionState.m47src=JSON.stringify([H.base,H.pon]);try{applyWorkOrderTeeth()}catch(e){}}}catch(e){}}
function paintProsthesisWorkForm(){if(!labOrSessionState||!currentPatientFile||currentPatientFile.sess!==labOrSessionState||!labOrSessionState.work)return;const w=document.querySelector('#pfBody .l5work');if(!w)return;const f=w.querySelector('.h9form')||w.querySelector('.payform');if(!f)return;
  const nt=[...w.querySelectorAll('p.note')].find(p=>/سفارش لابراتوار اختیاری/.test(p.textContent||''));if(nt)nt.classList.add('m47hide');
  const acts=$('pfActs'),lab=acts&&acts.querySelector('#l5Lab'),sv=acts&&acts.querySelector('#l5Save');
  if(!labOrSessionState.m47){f.classList.add('m47hide');f.insertAdjacentHTML('beforebegin','<div class="m47go"><button class="btn main" type="button" id="m47Go">ارسال کار برای لابراتوار</button><p class="note">اگر کار این جلسه به لابراتوار می‌رود این دکمه را بزنید تا دستورکار باز شود. اگر نمی‌رود، پایین صفحه «ثبت جلسه» را بزنید.</p></div>');
    if(lab)lab.remove();if(sv){sv.textContent='ثبت جلسه';sv.className='btn main'}}
  else{f.classList.add('m47open');f.insertAdjacentHTML('beforebegin','<div class="m47hd" id="m47Hd"><b>دستورکار لابراتوار</b><button class="btn ghost sm" type="button" id="m47No">بستن دستورکار</button><p class="note">هیچ فیلدی اجباری نیست؛ هرچه لازم است پر کنید و فایل اسکن / عکس را همین‌جا بگذارید. دندان‌های پایه و پونتیک از همین جلسه آمده است. تاریخ تحویل خالی = ۱۰ روز بعد.</p></div>');
    if(lab)lab.textContent='ثبت جلسه و ارسال به لابراتوار';if(sv)sv.textContent='ثبت جلسه بدون ارسال به لابراتوار'}}

__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#m47Go,#m47No');if(!t||!labOrSessionState||!currentPatientFile||currentPatientFile.sess!==labOrSessionState)return;e.preventDefault();e.stopImmediatePropagation();readProsthesisSessionForm();
  if(t.id==='m47Go'){labOrSessionState.m47=1;fillProsthesisWorkType();renderFile();setTimeout(()=>{try{const h=$('m47Hd');if(h)h.scrollIntoView({block:'start',behavior:'smooth'})}catch(x){}},30)}
  else{labOrSessionState.m47=0;renderFile()}},true);});
async function submitProsthesisSessionWithWorkType(b){if(typeof voiceRecording!=='undefined'&&voiceRecording&&voiceRecording.on){alertMsg('اول ضبط صدا را تمام کنید.');return}
  readProsthesisSessionForm();const m=$('l5Msg'),s=labOrSessionState,err=t=>{m.className='msg err';m.textContent=t;m.scrollIntoView({block:'center'})};
  /* the session itself: the same checks as before */
  if(!s.work)return err('کار این جلسه را انتخاب کنید.');if((s.work==='rscr'||s.work==='rabt')&&!s.res)return err('نتیجه‌ی امتحان را بزنید.');if((s.work==='other'||s.res==='redo')&&!String(s.note).trim())return err('توضیح را بنویسید.');
  if(SESSION_STEPS_WITH_TEETH[s.work]&&!Object.keys(s.pt||{}).length)return err('دندان‌های پایه / پونتیک این جلسه را روی شکل بزنید.');if(s.work==='cem'&&!s.cem)return err('نوع چسب را انتخاب کنید (Kerr / GC / PC).');
  /* the work order: nothing is mandatory */
  b.disabled=true;m.className='msg';m.textContent='در حال ثبت…';
  try{const H=labOrderDraft.h9;
    if(H){try{applyWorkOrderTeeth()}catch(e){}if((H.base||[]).length){try{await syncWorkOrderToothMap()}catch(e){}}
      try{const f=await drawWorkOrderSheetImage();labOrderDraftFiles=labOrderDraftFiles.filter(x=>!/^برگه-دستورکار-/.test(x.name));labOrderDraftFiles.unshift(f)}catch(e){}
      try{const V=listVoiceNoteFiles();labOrderDraftFiles=labOrderDraftFiles.filter(f=>!AUDIO_FILE_PATTERN.test(f.name)).concat(V)}catch(e){}}
    const teeth=(labOrderDraft.teeth||[]).slice(),p={id:currentPatientFile.id,aid:s.aid,work:s.work,result:s.res,note:s.note,by:currentUserName||ROLE_LBL[currentRole]};
    if(s.work==='impr')p.imp={meth:labOrderDraft.meth,shade:labOrderDraft.shade,abut:labOrderDraft.abut,ret:labOrderDraft.ret};
    p.lid=uuid();if(labOrderDraft.due)p.due=labOrderDraft.due;
    p.order={m47:1,for:labOrderDraft.for||'',meth:labOrderDraft.meth,teeth,pon:(labOrderDraft.pon||[]).filter(k=>teeth.includes(k)),type:labOrderDraft.type,mat:labOrderDraft.mat,abut:labOrderDraft.abut,ret:labOrderDraft.ret,shade:labOrderDraft.shade,sys:labOrderDraft.sys,doc:labOrderDraft.doc,note:labOrderDraft.note};
    if(!b.dataset.sid)b.dataset.sid=uuid();p.sendId=b.dataset.sid;const files=labOrderDraftFiles.slice();
    const r=await api('prosSess',p);let bad='';
    if(r.lid)for(let i=0;i<files.length;i++){const f=files[i];try{await uploadLabOrderFile(r.lid,f,/\.(jpe?g|png|webp|heic)$/i.test(f.name)?'photo':'scan',q=>{m.textContent=`بارگذاری فایل ${formatNumber(i+1)} از ${formatNumber(files.length)}: ${f.name} — ${formatNumber(Math.round(q*100))}٪`})}catch(e){bad=f.name+': '+e.message;break}}
    labOrderDraft=null;labOrderDraftFiles=[];labOrSessionState=null;currentPatientFile.sess=null;$('pfSheet').hidden=true;
    if(bad)alertMsg('جلسه ثبت شد و کار به لابراتوار رفت، ولی بارگذاری فایل کامل نشد ('+bad+'). از «مراحل، فایل‌ها و اسکن» دوباره بگذارید.');
    toast(r.lid?`جلسه ثبت شد و کار${files.length?' با '+formatNumber(files.length)+' فایل':''} به لابراتوار رفت.`:(r.msg||'جلسه ثبت شد.'));
    pollQueue(true);try{if(!$('viewPday').hidden)loadPday()}catch(e){}}
  catch(e){err(e.message)}finally{b.disabled=false}}
