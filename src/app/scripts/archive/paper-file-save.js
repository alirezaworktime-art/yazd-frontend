/* ---- save ---- */
/* «ذخیره»: every check shows its own message and stops the save; the order of the checks is the order in which the messages come */
async function savePaperFile(btn,ack){
  if(!essixJawsChosen())return;
  dropEmptyImplantTabs();
  if(!validateFollowUpDate())return;
  const form=paperFile;
  if(allOnXOverdentureLinesOk()&&prosthesisStepsOk()&&reimplantBrandsChosen()){
    takeFileDoctorFromFirstTreatment();
    setProsthesisTypeFromStage();
    if(implantBrandsChosen()){copySutureToAllLines();await sendPaperFile(btn,ack)}}
  dropDraftOfClosedPaperFile(form)}
/* the common checks, then the request; a question of the server (same patient, same number, changed total) saves again with the answer */
async function sendPaperFile(btn,ack){const S=paperFile,m=$('a6Msg'),td=getTehranDayIso();ack=ack||{};
  const err=(t,sel)=>{m.className='msg err';m.textContent=t;if(sel){const n=document.querySelector(sel);if(n){n.scrollIntoView({behavior:'smooth',block:'center'});try{n.focus({preventScroll:true})}catch(x){}}}};
  if(!S.name)return err('نام بیمار را بنویسید.','[data-a6h="name"]');
  for(const l of S.lines){const c=PAPER_TREATMENT_BY_KEY[l.k],L=getPaperLineLabel(l)+': ',q=`[data-l="${l.id}"]`;
    if(!S.op.has(l.k)||(c.g&&!S.op.has(c.g))){S.op.add(c.g||l.k);S.op.add(l.k);renderPaperFileEditor()}
    if(l.k==='oth'&&!l.txt)return err(L+'نام درمان را بنویسید.',`[data-a6f="txt"]${q}`);
    if(!l.day)return err(L+(l.dayJ?'تاریخ «'+l.dayJ+'» درست نیست؛ مثل ۱۴۰۲/۰۳/۱۵ بنویسید.':'تاریخ را بزنید.'),`[data-a6f="dayJ"]${q}`);
    if(l.day>td)return err(L+'تاریخ نمی‌تواند بعد از امروز باشد.',`[data-a6f="dayJ"]${q}`);
    if(!l.doc)return err(L+'پزشک را انتخاب کنید؛ اگر معلوم نیست «'+ARC_DOC+'».',`[data-a6f="doc"]${q}`);
    if(!parseNumber(l.n))return err(L+(c.m==='t'?'دندان‌ها را بزنید.':'تعداد را بنویسید.'),c.m==='t'?`.a6l${q}`:`[data-a6f="n"]${q}`)}
  const C=calcPaperTotals();if(C.dc+C.dd>C.cost)return err('جمع تخفیف از هزینه‌ی کل بیشتر است.','#a6Money');
  if(S.settled&&S.rem!=='')return err('«حساب تسویه است» و «مانده‌ی بدهی طبق پرونده» با هم نمی‌شوند.','#a6Rem');
  for(const p of S.pays){const q=`[data-p="${p.id}"]`;if(!parseNumber(p.amount))return err('مبلغ پرداخت را بنویسید.',`[data-a6pf="amount"]${q}`);if(!p.day)return err('تاریخ پرداخت را درست بزنید.',`[data-a6pf="dayJ"]${q}`);
    if(p.day>=td)return err('پرداخت این بخش باید قبل از امروز باشد؛ پرداخت امروز را در «مالی بیماران» ثبت کنید.',`[data-a6pf="dayJ"]${q}`);
    if((p.nw||p.ed)&&p.meth==='xfer'&&!p.acct)return err('حساب مقصد کارت‌به‌کارت را انتخاب کنید.',`[data-a6pf="acct"]${q}`);if((p.nw||p.ed)&&p.meth==='pos'&&!p.pos)return err('کارتخوان را انتخاب کنید.',`[data-a6pf="pos"]${q}`)}
  let due='';if(!S.id&&S.open&&['unc','imprw','sut','impw'].includes(S.stage)){due=parseJalaliDate(S.dueJ||'');if(!due)return err('تاریخ پیگیری را درست بزنید.','#a6Due');if(due<td)return err('تاریخ پیگیری نمی‌تواند گذشته باشد.','#a6Due')}
  const arc={v6:1,name:S.name,phone:S.phone,nid:S.nid,age:S.age,city:S.city,doc:S.doc,pfile:S.pfile,other:S.other,note:S.note,
    lines:S.lines.map(l=>({id:l.id,k:l.k,day:l.day,doc:l.doc,teeth:l.teeth,n:parseNumber(l.n),price:parseNumber(l.price),sut:l.sut||'',txt:l.txt||'',note:l.note||'',imp:(l.k==='imp'||l.k==='sub'||l.k==='reimp')?Object.fromEntries(l.teeth.map(t=>[t,{b:l.b||'',d:((l.imp||{})[t]||{}).d||'',l:((l.imp||{})[t]||{}).l||''}])):{}})),
    disc:{c:{m:S.disc.c.m,v:S.disc.c.v||0},d:{m:S.disc.d.m,v:S.disc.d.v||0}},settled:S.settled,rem:S.rem,
    pays:S.pays.map(pickPaperPaymentFields),pays0:S.pays0||[],h0:S.h0,
    open:S.open,type:S.type,stage:S.stage,due};
  m.className='msg';m.textContent='در حال ذخیره…';btn.disabled=true;
  try{const r=await api('fxArc',Object.assign({id:S.id||'',newId:S.id?'':S.newId,arc,by:getCurrentUserLabelForNotes(),sendId:uuid()},ack),{timeout:30000});
    toast((S.id?'اطلاعات پرونده‌ی جا مانده ذخیره شد.':'پرونده‌ی جا مانده ثبت شد؛ اسکن پرونده را در «تصاویر» اضافه کنید.')+(r.kept?' '+formatNumber(r.kept)+' پرداختی که هم‌زمان ثبت یا اصلاح شده بود، همان‌طور ماند.':''));
    const ed=!!S.id,b=S.back||'list';paperFile=null;showView(b);try{loadList()}catch(x){}pollQueue(true);openFile(r.id,arc.name,ed?'tl':'img')}
  catch(x){const s=String(x.message||'');btn.disabled=false;m.textContent='';
    if(s.startsWith('A6DUP|')){if(await askDialog({title:'بیمار مشابه',msg:'بیمار با همین نام، موبایل یا کد ملی قبلاً ثبت شده است: '+s.slice(6)+'. اگر همان بیمار است، از بایگانی همان پرونده را باز کنید. باز هم پرونده‌ی تازه ثبت شود؟',ok:'بله، پرونده‌ی تازه',cancel:'نه'}))return savePaperFile(btn,Object.assign(ack,{ackDup:1}));return}
    if(s.startsWith('A6FILE|')){const p=s.split('|');if(await askDialog({title:'شماره پرونده‌ی تکراری',msg:'شماره پرونده‌ی کاغذی '+toPersianDigits(p[1])+' قبلاً برای «'+(p[2]||'بیمار دیگر')+'» ثبت شده است. باز هم ثبت شود؟',ok:'بله، ثبت شود',cancel:'نه، اصلاح می‌کنم'}))return savePaperFile(btn,Object.assign(ack,{ackFile:1}));return}
    if(s.startsWith('A6TOT|')){const p=s.split('|');if(await askDialog({title:'تغییر مبلغ بیمار',msg:'با این تغییرها هزینه‌ی خالص بیمار از '+formatNumber(parseNumber(p[1]))+' به '+formatNumber(parseNumber(p[2]))+' تومان تغییر می‌کند. ذخیره شود؟',ok:'بله، ذخیره شود',cancel:'نه'}))return savePaperFile(btn,Object.assign(ack,{ackTotal:parseNumber(p[2])}));return}
    m.className='msg err';m.textContent=s}}

/* the accountant edits the money of a paper file from its file too */
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-fxarced]');if(!t||currentRole!=='accountant')return;e.preventDefault();e.stopPropagation();if(currentPatientFile&&currentPatientFile.j&&currentPatientFile.id===t.dataset.fxarced)openPaperFile(currentPatientFile.j)},true);
