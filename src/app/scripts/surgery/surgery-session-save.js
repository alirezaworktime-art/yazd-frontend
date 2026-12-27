/* surgery day: check the session, show it for one review, then save */
let pendingSessionReview=null;
/* «ثبت جلسه»: the review of the session, then what each part adds to it. The last three also run after a check stopped the review (they work on the
   last review, if any), the details of the other services even while the question about a repeated implant is open */
function surgSave(t){
  settleGbrTotals();
  if(!askAboutRepeatedImplant(t)){
    if(otherServicesHaveNames()){reviewSurgerySession();addOtherServicesToReview()}
    addSutureToReview()}
  addOtherServiceDetailsToReview()}
function reviewSurgerySession(){if(!surgeryDay)return;const m=$('sgMsg');m.className='msg err';
  const by=$('sg_by').value.trim();if(!by){m.textContent='نام جراح را بنویسید.';$('sg_by').focus();return}
  const needA=PLAN_SECTIONS.some(x=>!SURGEON_ONLY_SECTIONS.includes(x.id)&&isSectionUsed({s:surgeryDay.s,brand:'ko',pay:{}},x));
  if(surgeryDay.arc){const needA0=PLAN_SECTIONS.some(x=>!SURGEON_ONLY_SECTIONS.includes(x.id)&&isSectionUsed({s:surgeryDay.s,brand:'ko',pay:{}},x));
  if(needA0&&!surgeryDay.asst){m.textContent='پزشک دستیار امروز را از بالای صفحه انتخاب کنید.';$('sgAsst').scrollIntoView({behavior:'smooth',block:'center'});return}}
  /* owner, 2026-12-17: a section without an assistant is the surgeon's (default دکتر علوی‌کیا) */
  const keys=listSessionFixtures(),sel=keys.map(o=>o.k);
  const miss=sel.filter(k=>!(surgeryDay.imp[k]&&surgeryDay.imp[k].b&&surgeryDay.imp[k].d&&surgeryDay.imp[k].l));
  if(miss.length){m.textContent='برند و سایز ایمپلنتِ این دندان‌ها ثبت نشده: '+toothTxt(miss);return}
  /* tooth counts: plan «total count» and All on X / overdenture fixtures must match the teeth picked */
  const bad=[];PLAN_SECTIONS.forEach(x=>{const st=surgeryDay.s[x.id];['U','L'].forEach(j=>{const want=getRequiredToothCount(x.id,j),got=countPickedUnits(x.id,st,j),alone=listBasesOfPlacedJaw(x.id,j).filter(k=>(surgeryDay.imp[k]||{}).rs!=='redo'),jl=j==='U'?'فک بالا':'فک پایین';
    if(x.sgt&&want!==got)bad.push(`${x.t} ${jl}: ${formatNumber(want)} پایه، ولی ${formatNumber(got)} دندان زده شده`);else if(alone.length)bad.push(`${x.t} ${jl}: برای پایه‌ی جدید (${toothTxt(alone)}) تعداد پایه‌ی این فک را بزنید؛ بدون تعداد فقط «کاشت مجدد» ثبت می‌شود`)})});
  if(bad.length){m.innerHTML='تعداد دندان‌ها با طرح نمی‌خواند:<br>'+bad.map(esc).join('<br>');return}
  /* owner, 2026-12-21: more work than the plan is recorded without a question; its cost goes into the surgery difference («تسویه اختلاف») */
  const used=PLAN_SECTIONS.some(x=>isSectionUsed({s:surgeryDay.s,brand:'ko',pay:{}},x));
  if(!used&&!(typeof hasNamedOtherService==='function'&&hasNamedOtherService())){m.textContent='هیچ کاری برای این جلسه علامت نخورده. از فهرست‌های کناری درمان انجام‌شده را باز کنید و علامت بزنید.';return}
  m.textContent='';
  const imp={};sel.forEach(k=>imp[k]=surgeryDay.imp[k]);
  const fu=[...document.querySelectorAll('[data-fu]')].filter(c=>c.checked).map(c=>c.dataset.fu);
  const usedX=PLAN_SECTIONS.filter(x=>isSectionUsed({s:surgeryDay.s,brand:'ko',pay:{}},x)),sa={},sa2={};usedX.forEach(x=>{if(SURGEON_ONLY_SECTIONS.includes(x.id))return;if(surgeryDay.sa[x.id]&&surgeryDay.sa[x.id]!==surgeryDay.asst&&(surgeryDay.arc||!listSectionUnits(surgeryDay.s[x.id]).length))sa[x.id]=surgeryDay.sa[x.id];/* a card with a chart keeps its doctors per tooth / area (st); sa = the doctor of a service without one */if(surgeryDay.sa2[x.id])sa2[x.id]=surgeryDay.sa2[x.id]});
  const unc=$('sg_unc').checked?surgeryDay.unc:0;
  const ses={fu,n:surgeryDay.prev.length+1,at:new Date().toISOString(),jalali:toJalaliDate(new Date()).slash,by,asst:needA&&surgeryDay.asst?surgeryDay.asst:'',sa,sa2,st:surgeryUnitDoctorState(usedX),unc,tmp:($('sg_tmp')&&$('sg_tmp').checked)?1:0,...surgeryHealingSessionFields(),...(surgeryDay.ucv===0?{}:{ucv:1,...(failedBasesTakeNoUncovery()?{ucf:1}:{})})/* a new session counts uncovery by cover; an edited older session keeps its old rule (draft ucv 0) */,note:'',s:serializePlanSections(surgeryDay.s),imp,...(p=>p?{axp:p}:{})(sessionAoxPrice()),...(r=>r?{rh:r}:{})(getReimplantRule())/* re-implant: the surgery of that tooth at half tariff, its uncovery free */,...reimplantedBaseMark(),...sessionDiscountMark()/* the count its amount is worked out with */};
  const fin=$('sg_fin').checked,all=surgeryDay.prev.concat([ses]);
  const left=fin?listPlanSectionLines(dropFormerFileWork(getRemainingPlanSections(surgeryDay.plan,all))):[];
  pendingSessionReview={ses,fin,all};
  const FUN={numb:'فردا: چک بی‌حسی',week:'یک هفته بعد: چکاپ',suture:'دو هفته بعد: کشیدن بخیه'};
  $('srBody').innerHTML=`<p class="note"><b>${esc(surgeryDay.rec.h.name||'')}</b> · جلسه‌ی ${formatNumber(ses.n)} · ${esc(ses.jalali)} · جراح: ${esc(by)}${needA&&surgeryDay.asst?' · دستیار: '+esc(surgeryDay.asst):''}</p>`+surgeryAssistantWarningHtml(Object.assign({},ses,{sa:Object.assign({},surgeryDay.sa,sa)}))/* a doctor picked in a card with none of his teeth / areas marked */+
    `<h4 style="margin:6px 0 2px">کارهای این جلسه</h4><ul class="rvl">${usedX.map(x=>`<li><b>${esc(x.t)}:</b> ${esc(describePlanSection(surgeryDay.s,x)||'—')}${SURGEON_ONLY_SECTIONS.includes(x.id)?` <i>(جراح: ${esc(by)})</i>`:` <i>(پزشک: ${esc(surgeryUnitDoctorsText({s:surgeryDay.s,sa,sa2,st:surgeryUnitDoctorState(usedX),asst:surgeryDay.asst,by},x)||[sa[x.id]||surgeryDay.asst,sa2[x.id]].filter(Boolean).join('، '))})</i>`}</li>`).join('')}</ul>`+
    (keys.length?`<h4 style="margin:6px 0 2px">ایمپلنت‌ها (${formatNumber(keys.length)} عدد)</h4><ul class="rvl">${keys.map(({k,id})=>`<li>${esc(toothTxt([k]))}${id!=='imp'?' ('+esc(PLAN_SECTION_BY_ID[id].t)+')':''} — ${esc(describeImplant(surgeryDay.imp[k]))}${plannedSpecialTag(k,id,surgeryDay.imp[k])}</li>`).join('')}</ul>`:'')+
    closedBasesReviewHtml(keys.map(x=>x.k))+surgeryCountsReviewHtml(ses)+sameDayRepeatsReviewHtml(all)+
    `<h4 style="margin:6px 0 2px">پیگیری‌ها</h4><p class="note" style="margin:0">${fu.length||unc?fu.map(k=>FUN[k]).concat(unc?[document.querySelector(`[data-unc="${unc}"]`).textContent+': آنکاوری']:[]).join('، '):'بدون پیگیری'}</p>`+
    (!unc&&keys.some(({k})=>surgeryDay.imp[k].ht==='cover')?`<div class="banner" style="margin-top:6px"><span class="rvbad">ایمپلنت با کاور اسکرو ثبت شده ولی نوبت آنکاوری زده نشده.</span></div>`:'')+
    (fin?`<p class="note" style="margin-top:8px"><b>این آخرین جلسه است؛ درمان جراحی بسته می‌شود.</b></p>`+(left.length?`<div class="banner" style="margin-top:6px"><span class="rvbad">این موارد طرح هنوز انجام نشده:</span><ul class="rvl">${left.map(l=>`<li>${esc(l.t)}: ${esc(l.d)}</li>`).join('')}</ul>اگر عمداً انجام نمی‌شوند تأیید کنید؛ وگرنه «این آخرین جلسه است» را بردارید.</div>`:''):'');
  $('srOk').textContent=fin&&left.length?'با وجود موارد باقی‌مانده، ثبت و پایان جراحی':'تأیید و ثبت جلسه';
  $('srMsg').textContent='';$('sgRev').hidden=false}

/* what the session repeats from an earlier session of the same day, told in the review: it is charged once; and the bases placed before, recorded again beside a re-implanted one of their jaw */
function sameDayRepeatsReviewHtml(all){const R=listRepeatedWorks(all),{teeth:T,placed,works:W}=R[R.length-1],teeth=T.filter(k=>!placed.includes(k)),tmp=(all[all.length-1].s||{}).tmp||{},kindOnly=!toSelectionKeys(tmp.sel).some(k=>!/^0:/.test(k))&&!parseNumber((tmp.jc||{}).U)&&!parseNumber((tmp.jc||{}).L),
  works=W.filter(([id,,k])=>id!=='tmp'||kindOnly||!/^0:/.test(k))/* the kind of a temporary crown is not a work beside its teeth or jaws */,L=(teeth.length?['ایمپلنت '+toothTxt(teeth)]:[]).concat([...new Set(works.map(w=>w[0]))].map(id=>PLAN_SECTION_BY_ID[id].t+(id==='vip'&&W.some(w=>R.some(r=>r.more[w[2]]))?' (با تعداد بیشتر)':'')));
  return (L.length?`<div class="banner" id="srRep" style="margin-top:6px"><span class="rvbad">در جلسه‌ی قبلی همین روز هم ثبت شده و یک بار حساب می‌شود: ${esc(L.join('؛ '))}</span></div>`:'')+
    (placed.length?`<div class="banner" id="srPlaced" style="margin-top:6px"><span class="rvbad">قبلاً کاشته شده و کنار کاشت مجدد همین فک دوباره حساب نمی‌شود: ${esc('ایمپلنت '+toothTxt(placed))}</span></div>`:'')}

/* the sheet on screen is still the one of S (the same patient and session number); the answer of a save may come when another patient is open */
const isSurgerySheetOnScreen=S=>!!(surgeryDay&&S&&surgeryDay.id===S.id&&surgeryDay.prev.length===S.prev.length);
/* the amounts of the recorded sessions of a patient (all), as surgSave takes them */
function surgerySaveAmounts(rec,all){const a0=surgActual(rec,all),prs=surgeryProsthesisShare(rec,surgActual.pr),prsFull=surgeryProsthesisShare(rec,surgActual.pr,true)/* before it is cut to the work */;return {actual:surgeryNetAfterCashDiscount(rec,a0),planned:planTotal(rec),prs,prsFull,cq:(typeof discOn==='function'&&discOn(rec))?discPct(rec):0/* the cash discount % taken off; the server works out the money from the full plan */,hp:planHealingPrice(rec.s)/* the healing price counted with */}}
/* «تأیید و ثبت»: without internet the session stays on this device and is sent later */
async function surgCommit(t){justQueuedSession=null;const S=surgeryDay,id=S&&S.id,keys=listSurgeryDraftKeys(id),nm=surgeryDay&&surgeryDay.rec&&surgeryDay.rec.h&&surgeryDay.rec.h.name||'';
  await sendSurgerySession(t);
  closeSheetOfUnsentSession(S,id,nm,keys)}
async function sendSurgerySession(t){if(!surgeryDay||!pendingSessionReview)return;const m=$('srMsg');const {ses,fin,all}=pendingSessionReview,S=surgeryDay,keys=listSurgeryDraftKeys(S.id),fix=correctedSessionPatientId===S.id;
  const am=surgerySaveAmounts(surgeryDay.rec,all);
  t.disabled=true;m.className='msg';m.textContent='در حال ثبت…';
  try{const r=await api('surgSave',{id:surgeryDay.id,session:ses,finish:fin,...am,pm:1/* priced with the plan's money keys */,cnt:2/* the typed uncovery and healing counts are in the amount; 2: and the free uncovery of a re-implanted base */,exact:countedExact(S.rec)/* by which rule of the cash discount */,brand:surgeryDay.rec.brand,seen:{s:surgerySessionMarks(surgeryDay.prev),v:surgeryDay.rec._v}/* the sessions and the plan this amount was worked out from: changed since, it is counted again (surgery-offline-session-queue.js recordSurgerySession) */,sendId:surgeryDay.sid},{timeout:12000,tries:3});
    deleteSurgeryDraft(S.id,keys);if(!fix)try{dropConsultantPatientTab(S.id)}catch(e){}
    const here=isSurgerySheetOnScreen(S),rec=S.rec,{actual,planned}=(r&&r.counted)||am/* counted again with the file as it is now */,sg={sessions:all,finished:fin,actual,planned,diff:actual-planned};if(here){surgeryDay.dirty=false;pendingSessionReview=null;$('sgRev').hidden=true}
    toast(fin?`جراحی ${rec.h.name} ثبت شد و درمان جراحی به پایان رسید.`:`جلسه‌ی ${formatNumber(all.length)} جراحی ${rec.h.name} ثبت شد.`);
    if(here)showView('queue');else try{renderPatientTabsBar()}catch(e){}pollQueue(true);if(fin&&here){openDone(rec,sg,false);finishedSurgery.pid=S.id}
    if(r&&r.warn)askDialog({title:'حسابداری را بررسی کنید',msg:r.warn,ok:'متوجه شدم',cancel:'بستن'})/* a closed period, or an invoice made by hand: the server did not change the books */}
  catch(e){if(isSurgerySheetOnScreen(S)&&!$('sgRev').hidden){m.className='msg err';m.textContent=e.message}else toast('جلسه‌ی جراحی '+(S.rec.h.name||'')+' ثبت نشد: '+e.message,1)}finally{t.disabled=false}}

/* ---- the same tooth again ---- */
function repeatedImplants(){const had={};(surgeryDay.prev||[]).forEach((ss,i)=>Object.keys((ss&&ss.imp)||{}).forEach(k=>{const m=ss.imp[k]||{};if(m.rs==='fail'&&!Number(m.rep))return;had[k.replace(/b+$/,'')]=ss.n||i+1}));
  return Object.keys(surgeryDay.imp||{}).filter(k=>isTooth(k)&&had[k]&&(surgeryDay.imp[k]||{}).b&&!['redo','fail'].includes((surgeryDay.imp[k]||{}).rs)).map(k=>({k,n:had[k]}))}
/* what happens to the cost of those implants when they are recorded as new: once with the earlier session of the day, not again beside a re-implanted base of their jaw, else in full (listRepeatedWorks) */
function repeatedImplantCostText(D){const {teeth,placed=[]}=repeatsOnSheet(),K=D.map(d=>d.k),in_=k=>placed.includes(k)?'placed':teeth.includes(k)?'day':'again',say=(w,t)=>{const L=K.filter(k=>in_(k)===w);return L.length?' '+t(toothTxt(L)):''};
  return say('again',x=>'در این صورت هزینه‌ی ایمپلنت '+x+' یک بار دیگر کامل برای بیمار حساب می‌شود.')+say('day',x=>'ایمپلنت '+x+' در جلسه‌ی قبلی همین روز هم ثبت شده و یک بار حساب می‌شود.')+say('placed',x=>'ایمپلنت '+x+' کنار کاشت مجدد همین فک دوباره حساب نمی‌شود.')}
function askAboutRepeatedImplant(t){try{if(surgeryDay&&!surgeryDay.arc){const D=repeatedImplants(),key=D.map(d=>d.k).sort().join();
    if(D.length&&surgeryDay.m45ack!==key){askDialog({title:'این دندان قبلاً ایمپلنت گرفته است',msg:D.map(d=>toothTxt([d.k])+' در جلسه‌ی '+formatNumber(d.n)).join('؛ ')+' ایمپلنت گرفته و حالا دوباره «جدید» ثبت شده است. اگر ایمپلنت قبلی فیل شده، روی دندان بزنید و دلیل را «کاشت مجدد» بگذارید (فیکسچر رایگان حساب می‌شود).'+repeatedImplantCostText(D)+' همین‌طور «جدید» ثبت شود؟',ok:'بله، «جدید» ثبت شود',cancel:'برمی‌گردم و اصلاح می‌کنم'}).then(y=>{if(y&&surgeryDay){surgeryDay.m45ack=key;surgSave(t)}});return true}}}catch(e){console.error('m45a dup',e)}return false}
