/* ---------- m58a (2026-11-20): prosthesis card — «کار امروز» (file + PDF) and «سفارش لابراتوار» are two separate buttons ---------- */
/* referral cards (surgery doctor): the session button is «کار امروز», «سفارش لابراتوار» right after it */
function addWorkAndLabOrderButtons(){const b=$('l3Ref');if(b)b.querySelectorAll('[data-l5]').forEach(x=>{x.textContent='کار امروز';if(x.parentNode.querySelector('[data-m58lab]'))return;
  const l=document.createElement('button');l.type='button';l.className='btn sm';l.dataset.m58lab=x.dataset.l5;l.dataset.m58n=x.dataset.l5n||'';l.dataset.aid=x.dataset.aid||'';l.textContent='سفارش لابراتوار';x.after(l);
  const n=x.parentNode.querySelector('[data-adoc]');if(n)n.textContent='انجام بدون سفارش (بدون ثبت کار)'})}

__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-m58lab]');if(!t)return;e.stopImmediatePropagation();
  openProsthesisLabOrder(t.dataset.m58lab,t.dataset.m58n||'',t.dataset.aid||'')},true);});

/* PDF of the file: full doctor notes of the prosthesis steps (the table cuts them) — in buildProsthesisPdfBlocks, finance/patch-pdf-pdf.js */

/* ---------- m58b (owner, 2026-11-20): «سفارش لابراتوار» from the prosthesis card — no field of the work order is mandatory ---------- */
var prosthesisCardOrderPlanId='';

__onReady(()=>{window.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('[data-m58lab]');if(!t)return;e.stopImmediatePropagation();const id=t.dataset.m58lab;
  await openProsthesisLabOrder(id,t.dataset.m58n||'',t.dataset.aid||'');if(currentPatientFile&&currentPatientFile.id===id&&labOrderDraft){prosthesisCardOrderPlanId=id;try{renderFile()}catch(x){}}},true);});
/* no auto-open of the پایه / پونتیک chart for this order */

async function sendLabOrderFromProsthesis(t){const m=$('loMsg');try{readLabOrderForm()}catch(e){}
  try{if(labOrderDraft.h9){try{applyWorkOrderTeeth()}catch(e){}try{const f=await drawWorkOrderSheetImage();labOrderDraftFiles=labOrderDraftFiles.filter(x=>!/^برگه-دستورکار-/.test(x.name));labOrderDraftFiles.unshift(f)}catch(e){}
    try{const V=listVoiceNoteFiles();labOrderDraftFiles=labOrderDraftFiles.filter(f=>!AUDIO_FILE_PATTERN.test(f.name)).concat(V)}catch(e){}}}catch(e){}
  t.disabled=true;if(!t.dataset.sid)t.dataset.sid=uuid();if(!t.dataset.lid)t.dataset.lid=uuid();const pid=currentPatientFile.id,lid=t.dataset.lid,files=labOrderDraftFiles.slice(),doc=labOrderDraft.doc,teeth=(labOrderDraft.teeth||[]).slice();
  try{await api('labNew',{id:pid,lid,order:{m58:1,for:labOrderDraft.for||'',meth:labOrderDraft.meth,teeth,pon:(labOrderDraft.pon||[]).filter(k=>teeth.includes(k)),type:labOrderDraft.type,mat:labOrderDraft.mat,abut:labOrderDraft.abut,ret:labOrderDraft.ret,shade:labOrderDraft.shade,sys:labOrderDraft.sys,doc:labOrderDraft.doc,note:labOrderDraft.note||'',by:currentUserName||ROLE_LBL[currentRole]},due:labOrderDraft.due||'',sendId:t.dataset.sid})}
  catch(e){m.className='msg err';m.textContent=e.message;t.disabled=false;return}
  let bad='';for(let i=0;i<files.length;i++){const f=files[i];try{await uploadLabOrderFile(lid,f,/\.(jpe?g|png|webp|heic)$/i.test(f.name)?'photo':'scan',p=>{m.className='msg';m.textContent=`بارگذاری فایل ${formatNumber(i+1)} از ${formatNumber(files.length)}: ${f.name} — ${formatNumber(Math.round(p*100))}٪`})}catch(e){bad=f.name+': '+e.message;break}}
  const ap=labOrderReferralContext.plan===pid&&labOrderReferralContext.aid?labOrderReferralContext.aid:((currentPatientFile.j.appts||[]).find(a=>a.day===getTehranDayIso()&&a.st==='set'&&isProsthesisAppointmentKind(a.kind))||{}).id;
  if(ap&&currentRole==='surgery'){try{await api('apptSet',{aid:ap,st:'done',doc:currentUserName||doc||''})}catch(e){}}
  try{if(findProsthesisReferral(pid))await api('prosRef',{id:pid,op:'clear'})}catch(e){}
  labOrderDraft=null;labOrderDraftFiles=[];labOrderReferralContext={plan:'',aid:''};prosthesisCardOrderPlanId='';
  if(bad){alertMsg('سفارش به لابراتوار رفت ولی بارگذاری فایل کامل نشد ('+bad+'). از «مراحل، فایل‌ها و اسکن» در همین پرونده دوباره بگذارید.');toast('سفارش رفت؛ فایل کامل نشد.',1)}
  else toast(files.length?`سفارش با ${formatNumber(files.length)} فایل به لابراتوار رفت.`:'سفارش به لابراتوار رفت.');
  refreshFile();pollQueue(true);try{if(!$('viewPros').hidden)loadPros();if(!$('viewPday').hidden)loadPday()}catch(e){}}

/* say it on the form */
const LAB_ORDER_FREE_NOTE='<p class="note m58o">هیچ فیلدی اجباری نیست؛ هرچه لازم است پر کنید. تاریخ خالی = ۱۰ روز بعد؛ دندان‌ها خالی = پایه و پونتیک پرونده.</p>';
