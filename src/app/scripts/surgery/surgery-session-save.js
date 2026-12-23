/* surgery day: check the session, show it for one review, then save */
let SGP=null;
/* «ثبت جلسه»: the review of the session, then what each part adds to it. The last three also run after a check stopped the review (they work on the
   last review, if any), the details of the other services even while the question about a repeated implant is open */
function surgSave(t){
  settleGbrTotals();
  if(!askAboutRepeatedImplant(t)){
    if(otherServicesHaveNames()){reviewSurgerySession();addOtherServicesToReview()}
    addSutureToReview()}
  addOtherServiceDetailsToReview()}
function reviewSurgerySession(){if(!SURG)return;const m=$('sgMsg');m.className='msg err';
  const by=$('sg_by').value.trim();if(!by){m.textContent='نام جراح را بنویسید.';$('sg_by').focus();return}
  const needA=SECTIONS.some(x=>!SOLO.includes(x.id)&&rowUsed({s:SURG.s,brand:'ko',pay:{}},x));
  if(SURG.arc){const needA0=SECTIONS.some(x=>!SOLO.includes(x.id)&&rowUsed({s:SURG.s,brand:'ko',pay:{}},x));
  if(needA0&&!SURG.asst){m.textContent='پزشک دستیار امروز را از بالای صفحه انتخاب کنید.';$('sgAsst').scrollIntoView({behavior:'smooth',block:'center'});return}}
  /* td2 (owner, 2026-12-17; replaces cl15 #10's «choose the assistant»): a section without an assistant is the surgeon's (default دکتر علوی‌کیا) */
  const keys=impKeys(),sel=keys.map(o=>o.k);
  const miss=sel.filter(k=>!(SURG.imp[k]&&SURG.imp[k].b&&SURG.imp[k].d&&SURG.imp[k].l));
  if(miss.length){m.textContent='برند و سایز ایمپلنتِ این دندان‌ها ثبت نشده: '+toothTxt(miss);return}
  /* tooth counts: plan «total count» and All on X / overdenture fixtures must match the teeth picked */
  const bad=[];SECTIONS.forEach(x=>{const st=SURG.s[x.id];['U','L'].forEach(j=>{const want=sgWant(x.id,j),got=td1Got(x.id,st,j),jl=j==='U'?'فک بالا':'فک پایین';
    if(x.sgt&&want!==got)bad.push(`${x.t} ${jl}: ${fa(want)} پایه، ولی ${fa(got)} دندان زده شده`)})});
  if(bad.length){m.innerHTML='تعداد دندان‌ها با طرح نمی‌خواند:<br>'+bad.map(esc).join('<br>');return}
  /* cl15 #6 + td4 #7 (owner, 2026-12-21): more work than the plan is recorded without a question; its cost goes into the surgery difference («تسویه اختلاف») */
  const used=SECTIONS.some(x=>rowUsed({s:SURG.s,brand:'ko',pay:{}},x));
  if(!used&&!(typeof m31OthAny==='function'&&m31OthAny())){m.textContent='هیچ کاری برای این جلسه علامت نخورده. از فهرست‌های کناری درمان انجام‌شده را باز کنید و علامت بزنید.';return}
  m.textContent='';
  const imp={};sel.forEach(k=>imp[k]=SURG.imp[k]);
  const fu=[...document.querySelectorAll('[data-fu]')].filter(c=>c.checked).map(c=>c.dataset.fu);
  const usedX=SECTIONS.filter(x=>rowUsed({s:SURG.s,brand:'ko',pay:{}},x)),sa={},sa2={};usedX.forEach(x=>{if(SOLO.includes(x.id))return;if(SURG.sa[x.id]&&SURG.sa[x.id]!==SURG.asst&&(SURG.arc||!p5Units(SURG.s[x.id]).length))sa[x.id]=SURG.sa[x.id];/* td4: a card with a chart keeps its doctors per tooth / area (st); sa = the doctor of a service without one */if(SURG.sa2[x.id])sa2[x.id]=SURG.sa2[x.id]});
  const unc=$('sg_unc').checked?SURG.unc:0;
  const ses={fu,n:SURG.prev.length+1,at:new Date().toISOString(),jalali:jalali(new Date()).slash,by,asst:needA&&SURG.asst?SURG.asst:'',sa,sa2,st:surgeryUnitDoctorState(usedX),unc,tmp:($('sg_tmp')&&$('sg_tmp').checked)?1:0,...surgeryHealingSessionFields(),...(SURG.ucv===0?{}:{ucv:1})/* td4: a new session counts uncovery by cover; an edited older session keeps its old rule (draft ucv 0) */,note:'',s:secDoc(SURG.s),imp,...(p=>p?{axp:p}:{})(sessionAoxPrice()),...(sel.some(k=>SURG.imp[k]&&SURG.imp[k].rs==='redo')?{rh:1}:{})/* re-implant: the surgery of that tooth at half tariff (finance/treatment-flow-exceptions.js reimplantHalfAdj) */};
  const fin=$('sg_fin').checked,all=SURG.prev.concat([ses]);
  const left=fin?secLines(remainingS(SURG.plan,all)):[];
  SGP={ses,fin,all};
  const FUN={numb:'فردا: چک بی‌حسی',week:'یک هفته بعد: چکاپ',suture:'دو هفته بعد: کشیدن بخیه'};
  $('srBody').innerHTML=`<p class="note"><b>${esc(SURG.rec.h.name||'')}</b> · جلسه‌ی ${fa(ses.n)} · ${esc(ses.jalali)} · جراح: ${esc(by)}${needA&&SURG.asst?' · دستیار: '+esc(SURG.asst):''}</p>`+surgeryAssistantWarningHtml(Object.assign({},ses,{sa:Object.assign({},SURG.sa,sa)}))/* td4: a doctor picked in a card with none of his teeth / areas marked */+
    `<h4 style="margin:6px 0 2px">کارهای این جلسه</h4><ul class="rvl">${usedX.map(x=>`<li><b>${esc(x.t)}:</b> ${esc(secDesc(SURG.s,x)||'—')}${SOLO.includes(x.id)?` <i>(جراح: ${esc(by)})</i>`:` <i>(پزشک: ${esc(surgeryUnitDoctorsText({s:SURG.s,sa,sa2,st:surgeryUnitDoctorState(usedX),asst:SURG.asst,by},x)||[sa[x.id]||SURG.asst,sa2[x.id]].filter(Boolean).join('، '))})</i>`}</li>`).join('')}</ul>`+
    (keys.length?`<h4 style="margin:6px 0 2px">ایمپلنت‌ها (${fa(keys.length)} عدد)</h4><ul class="rvl">${keys.map(({k,id})=>`<li>${esc(toothTxt([k]))}${id!=='imp'?' ('+esc(SEC[id].t)+')':''} — ${esc(impTxt(SURG.imp[k]))}</li>`).join('')}</ul>`:'')+
    `<h4 style="margin:6px 0 2px">پیگیری‌ها</h4><p class="note" style="margin:0">${fu.length||unc?fu.map(k=>FUN[k]).concat(unc?[document.querySelector(`[data-unc="${unc}"]`).textContent+': آنکاوری']:[]).join('، '):'بدون پیگیری'}</p>`+
    (!unc&&keys.some(({k})=>SURG.imp[k].ht==='cover')?`<div class="banner" style="margin-top:6px"><span class="rvbad">ایمپلنت با کاور اسکرو ثبت شده ولی نوبت آنکاوری زده نشده.</span></div>`:'')+
    (fin?`<p class="note" style="margin-top:8px"><b>این آخرین جلسه است؛ درمان جراحی بسته می‌شود.</b></p>`+(left.length?`<div class="banner" style="margin-top:6px"><span class="rvbad">این موارد طرح هنوز انجام نشده:</span><ul class="rvl">${left.map(l=>`<li>${esc(l.t)}: ${esc(l.d)}</li>`).join('')}</ul>اگر عمداً انجام نمی‌شوند تأیید کنید؛ وگرنه «این آخرین جلسه است» را بردارید.</div>`:''):'');
  $('srOk').textContent=fin&&left.length?'با وجود موارد باقی‌مانده، ثبت و پایان جراحی':'تأیید و ثبت جلسه';
  $('srMsg').textContent='';$('sgRev').hidden=false}

/* the sheet on screen is still the one of S (the same patient and session number); the answer of a save may come when another patient is open */
const sgOnScreen=S=>!!(SURG&&S&&SURG.id===S.id&&SURG.prev.length===S.prev.length);
/* «تأیید و ثبت»: without internet the session stays on this device and is sent later */
async function surgCommit(t){JUST=null;const S=SURG,id=S&&S.id,keys=sgDraftKeys(id),nm=SURG&&SURG.rec&&SURG.rec.h&&SURG.rec.h.name||'';
  await sendSurgerySession(t);
  closeSheetOfUnsentSession(S,id,nm,keys)}
async function sendSurgerySession(t){if(!SURG||!SGP)return;const m=$('srMsg');const {ses,fin,all}=SGP,S=SURG,keys=sgDraftKeys(S.id),fix=SGFIX===S.id;
  const a0=surgActual(SURG.rec,all),prs=surgeryProsthesisShare(SURG.rec,surgActual.pr),actual=surgeryNetAfterCashDiscount(SURG.rec,a0),planned=planTotal(SURG.rec);
  t.disabled=true;m.className='msg';m.textContent='در حال ثبت…';
  try{const r=await api('surgSave',{id:SURG.id,session:ses,finish:fin,actual,planned,prs,pm:1/* merge (rcp1): priced with the plan's money keys */,cq:(typeof discOn==='function'&&discOn(SURG.rec))?discPct(SURG.rec):0/* audit2 #1: the cash discount % taken off; the server works out the money from the full plan */,brand:SURG.rec.brand,seen:{s:surgerySessionMarks(SURG.prev)}/* the sessions this amount was worked out from: the server adds what a correction moved since */,sendId:SURG.sid},{timeout:12000,tries:3});
    sgDraftDrop(S.id,keys);if(!fix)try{dropConsultantPatientTab(S.id)}catch(e){}
    const here=sgOnScreen(S),rec=S.rec,sg={sessions:all,finished:fin,actual,planned,diff:actual-planned};if(here){SURG.dirty=false;SGP=null;$('sgRev').hidden=true}
    toast(fin?`جراحی ${rec.h.name} ثبت شد و درمان جراحی به پایان رسید.`:`جلسه‌ی ${fa(all.length)} جراحی ${rec.h.name} ثبت شد.`);
    if(here)show('queue');else try{m57Bar()}catch(e){}pollQ(true);if(fin&&here){openDone(rec,sg,false);SD.pid=S.id}
    if(r&&r.warn)uxAsk({title:'حسابداری تغییر نکرد',msg:r.warn,ok:'متوجه شدم',cancel:'بستن'})/* a closed period, or an invoice made by hand: the server did not change the books */}
  catch(e){if(sgOnScreen(S)&&!$('sgRev').hidden){m.className='msg err';m.textContent=e.message}else toast('جلسه‌ی جراحی '+(S.rec.h.name||'')+' ثبت نشد: '+e.message,1)}finally{t.disabled=false}}

/* ---- (3) the same tooth again ---- */
function repeatedImplants(){const had={};(SURG.prev||[]).forEach((ss,i)=>Object.keys((ss&&ss.imp)||{}).forEach(k=>{const m=ss.imp[k]||{};if(m.rs==='fail'&&!Number(m.rep))return;had[k.replace(/b+$/,'')]=ss.n||i+1}));
  return Object.keys(SURG.imp||{}).filter(k=>isTooth(k)&&had[k]&&(SURG.imp[k]||{}).b&&!['redo','fail'].includes((SURG.imp[k]||{}).rs)).map(k=>({k,n:had[k]}))}
function askAboutRepeatedImplant(t){try{if(SURG&&!SURG.arc){const D=repeatedImplants(),key=D.map(d=>d.k).sort().join();
    if(D.length&&SURG.m45ack!==key){uxAsk({title:'این دندان قبلاً ایمپلنت گرفته است',msg:D.map(d=>toothTxt([d.k])+' در جلسه‌ی '+fa(d.n)).join('؛ ')+' ایمپلنت گرفته و حالا دوباره «جدید» ثبت شده است. اگر ایمپلنت قبلی فیل شده، روی دندان بزنید و دلیل را «کاشت مجدد» بگذارید (فیکسچر رایگان حساب می‌شود). همین‌طور «جدید» ثبت شود؟',ok:'بله، «جدید» ثبت شود',cancel:'برمی‌گردم و اصلاح می‌کنم'}).then(y=>{if(y&&SURG){SURG.m45ack=key;surgSave(t)}});return true}}}catch(e){console.error('m45a dup',e)}return false}
