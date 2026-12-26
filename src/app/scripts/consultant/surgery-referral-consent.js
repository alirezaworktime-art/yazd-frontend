/* ---------- the consent and signature at the moment of the referral to the surgeon (owner, 2026-12-25) ----------
   After every consultation outcome reception and the consultant can refer the patient. When the plan is not confirmed or signed yet, the refusal of the
   server (consent) opens the consent sheet right there, with whatever the plan still lacks (plan, brand, payment terms, reason of the discount) on top,
   and the question about a typed deposit that is not in the payments; after the signature the stored plan is confirmed and the answer about the deposit written by one request (confirmForReferral), and the same
   referral is sent again, now with the usual payment questions. A plan that is already confirmed and signed is asked only about its deposit (depositOnly). Whether a deposit is open is told by the server (getDepositState). */
let referralConsent=null; /* the open one: { need, plans, alt, brand, pick, pay, dep, depositOnly, settled, total, saved, prev, done } */
const isSurgeryReferral=(action,payload)=>action==='toSurgery'||(action==='sendDoc'&&!!payload&&payload.kind==='surg');
function askConsentBeforeReferral(action,payload,opt,next){const p=next(action,payload,opt);
  if(!isSurgeryReferral(action,payload)||!payload||!payload.id||!['staff','consultant'].includes(currentRole))return p;
  return Promise.resolve(p).catch(async e=>{if(!e||!e.consent)throw e;
    if(!(await takeReferralConsent(payload.id)))throw new Error('ارجاع انجام نشد؛ رضایت‌نامه امضا نشد یا پرسش بیعانه بی‌پاسخ ماند.');
    return next(action,payload,opt)})}

/* opens the sheet for the stored plan; the answer is true after the plan is confirmed, false when it is closed. depositTaken: the
   consultant typed or changed the deposit just now in the outcome form, so «گرفته شده» is already chosen; else the person answers it */
async function takeReferralConsent(id,depositTaken){if(referralConsent&&$('sgnSheet').hidden)referralConsent.done(false);if(referralConsent)throw new Error('رضایت‌نامه‌ی یک بیمار دیگر باز است؛ اول آن را ببندید.');
  const n=await api('referralNeeds',{id}),r=await fetchRecord(id);if(n.deposit&&n.deposit.open)await ensurePos();if(surgeryDay)throw new Error('اول روز جراحی باز را ببندید.');
  /* the sheet, its texts and the PDF read the open form: the stored plan stands in for it meanwhile */
  const prev={form:planForm,dirty:planFormDirty,no:currentPlanNumber};planForm=r;planFormDirty=false;currentPlanNumber=1;
  const p=r.pay||{},sid=uuid(),dep=n.deposit&&n.deposit.open&&{...readDepositState(n.deposit),sheet:sid,on:depositTaken?'1':'',day:formatJalaliDay(n.deposit.day),via:p.mt==='cash'?'cash':p.mt==='xfer'?'xfer':p.mt==='pos'?p.pos||'':'',acct:p.acct||''};
  return new Promise((res,rej)=>{referralConsent={need:n.need,settled:n.settled,depositOnly:n.depositOnly,total:n.total,dep,brand:r.brand,plans:[r.s].concat(r.sx||[]),alt:Object.assign({},r.alt),pick:0,pay:'',prev,sid,done:ok=>{const s=$('sgnSheet'),saved=referralConsent&&referralConsent.saved;referralConsent=null;s.hidden=true;s.classList.remove('refer','deponly');s.querySelector('h3').textContent='رضایت‌نامه و امضای بیمار';$('sgnNeed').hidden=true;$('sgnNeed').innerHTML='';$('sgnOk').textContent='ثبت امضا و ثبت نهایی';$('sgnSkip').hidden=false;
      planForm=prev.form;planFormDirty=prev.dirty;currentPlanNumber=prev.no;if(saved&&!ok)rej(new Error('طرح و امضا ثبت شد ولی ارجاع انجام نشد.'));else res(ok)}};
    try{if(!n.settled){takeHealingOutOfPlans();markPlanExactAmounts()}
      if(n.need.plan&&referralConsent.alt.mode!=='full')chooseReferralPlan(1);else if(n.need.plan)planForm.alt={mode:'none',text:''};
      showSignatureSheet(null);showGuardianChoice();const s=$('sgnSheet');s.classList.add('refer');$('sgnOk').textContent='ثبت امضا و ارجاع به جراح';$('sgnSkip').hidden=!!n.need.sign;if(n.depositOnly)showOnlyDepositQuestion();renderReferralChoices();layoutSignatureSheet();s.querySelector('.in').scrollTop=0}
    catch(e){console.error(e);referralConsent.done(false);toast('رضایت‌نامه باز نشد: '+(e&&e.message||e),1)}})}

/* the amounts of the deposit question, from the state the server gives */
const readDepositState=s=>({amount:Number(s.typed)||0,missing:Number(s.missing)||0,recorded:Number(s.recorded)||0,others:Number(s.others)||0,answer:s.answer||null});
/* nothing but the deposit is left to answer: no consent text, no new signature */
function showOnlyDepositQuestion(){const s=$('sgnSheet');referralConsent.depositOnly=1;s.classList.add('deponly');s.querySelector('h3').textContent='بیعانه‌ی ثبت‌نشده';$('sgnOk').textContent='ثبت پاسخ و ارجاع به جراح';$('sgnSkip').hidden=true}

function chooseReferralPlan(n){const c=referralConsent;c.pick=n;planForm.s=c.plans[n-1];planForm.sx=[];planForm.s2=null;planForm.alt={mode:'none',text:''};
  /* the stored brand stays, unless this plan cannot get it: then it is asked */
  const ok=k=>brandsFor(getPlanView(planForm,1)).some(b=>b.k===k);if(c.need.brand){if(!ok(planForm.brand))planForm.brand='ref'}else{c.askBrand=!ok(c.brand);planForm.brand=c.askBrand?'ref':c.brand}}
/* the terms offered to a plan without any; the same fields as the payment card of the plan form */
const REFERRAL_PAY_CHOICES={cash:{mode:'cash',opt:'1',cs:'100',cp:'100',n1:'',m2:'',n3:'',c3:'',cash:''},part:{mode:'inst',opt:'3',cs:'',cp:'',n1:'',m2:'',n3:'',c3:'',cash:''},chq:{mode:'inst',opt:'1',cs:'70',cp:'',n1:'3',m2:'',n3:'',c3:'',cash:''}};
const isReferralBrandAsked=()=>(referralConsent.need.brand||referralConsent.askBrand)&&brandsFor(getPlanView(planForm,1)).length>1&&needBrand(planForm);
/* what is still not answered on the sheet, or '' */
function findMissingReferralChoice(){const c=referralConsent,p=planForm.pay||{};
  if(c.need.plan&&!c.pick)return 'اول طرحی را که بیمار انتخاب کرده بزنید.';
  if(isReferralBrandAsked()&&planForm.brand==='ref')return 'برند ایمپلنت بیمار را انتخاب کنید.';
  if(c.need.pay&&!c.pay)return 'روش پرداخت بیمار را انتخاب کنید.';
  if(c.pay==='chq'&&!(parseNumber(p.cs)>=1&&parseNumber(p.cs)<100))return 'درصد نقد پارت جراحی را بین ۱ تا ۹۹ بنویسید.';
  if(c.pay==='chq'&&!(parseNumber(p.n1)>=1&&parseNumber(p.n1)<=36))return 'تعداد چک را بنویسید (۱ تا ۳۶).';
  if(c.need.why&&!String(p.gdwhy||'').trim())return 'برای تخفیف کلی، «دلیل تخفیف» را بنویسید.';
  const d=c.dep;if(d&&!d.closed){if(!d.on)return 'بگویید بیعانه گرفته شده است یا نه.';if(d.on==='1'){const day=parseJalaliDate(d.day);if(!d.via)return 'روش دریافت بیعانه را انتخاب کنید.';if(d.via==='xfer'&&!d.acct)return 'حسابی را که بیعانه به آن واریز شد انتخاب کنید.';if(!day||day>getTehranDayIso())return 'تاریخ دریافت بیعانه درست نیست.'}}
  return ''}
function buildReferralTotalText(){const c=referralConsent;
  /* an agreed plan keeps its recorded amount, also when today's calculation differs */
  if(c.settled&&planTotal(planForm)!==c.total)return 'جمع طرح: '+formatNumber(c.total)+' تومان';if((c.need.plan&&!c.pick)||(isReferralBrandAsked()&&planForm.brand==='ref'))return '';
  let t='جمع طرح: '+formatNumber(planTotal(planForm))+' تومان';if(c.need.pay&&!c.pay)return t;
  try{const m=calcCashAndCheques(planForm);t+=(m.disc?' (با '+formatNumber(m.disc)+' تخفیف نقدی)':'')+'\nنقد: '+formatNumber(m.cash)+[['s','جراحی'],['p','پروتز']].map(([k,l])=>{const L=m.chq.filter(x=>x.part===k);return L.length?'\n'+formatNumber(L.length)+' چک '+l+': '+formatNumber(L.reduce((s,x)=>s+x.amount,0)):''}).join('');
    /* the rest of a part paid in cash, as on the plan PDF (pdfChequeCellText) */
    const rest=planTotal(planForm)-m.cash;if(isPartialCashOption(planForm)&&rest>0)t+='\nمانده تا روز قالب‌گیری، بدون چک: '+formatNumber(rest)}catch(e){}return t}
function renderReferralChoices(){const c=referralConsent,el=$('sgnNeed'),p=planForm.pay||{},on=v=>`aria-pressed="${v?'true':'false'}"`;let h='';if(!c||!el)return;
  if(c.need.plan)h+=`<div class="grp"><span>کدام طرح؟</span><div class="rfch">${(c.alt.mode==='full'?c.plans:c.plans.slice(0,1)).map((s,i)=>{const v=Object.assign({},planForm,{s,sx:[],s2:null,alt:{mode:'none',text:''}});return `<button type="button" class="tot" data-referplan="${i+1}" ${on(c.pick===i+1)}><b>طرح ${formatNumber(i+1)}</b><small>${v.brand==='ref'&&needBrand(v)?'از ':''}${formatNumber(planTotal(v))} تومان</small></button>`}).join('')}</div>${c.alt.text?`<p class="note">توضیح پزشک: ${esc(c.alt.text)}</p>`:''}</div>`;
  if((!c.need.plan||c.pick)&&isReferralBrandAsked())h+=`<div class="grp"><span>برند ایمپلنت</span><div class="rfch">${brandsFor(getPlanView(planForm,1)).map(b=>`<button type="button" class="tot" data-referbrand="${b.k}" ${on(planForm.brand===b.k)}><b>${esc(b.n)}</b><small>${formatNumber(planTotal(Object.assign({},planForm,{brand:b.k})))} تومان</small></button>`).join('')}</div></div>`;
  if(c.need.pay)h+=`<div class="grp"><span>روش پرداخت</span><div class="rfch">${[['cash','نقد کامل','پارت جراحی با تخفیف نقدی'],['part','۷۰٪ نقد','بقیه روز قالب‌گیری، بدون چک'],['chq','نقد و چک ماهانه','درصد نقد و تعداد چک']].map(([k,l,s])=>`<button type="button" class="tot" data-referpay="${k}" ${on(c.pay===k)}><b>${l}</b><small>${s}</small></button>`).join('')}</div>${c.pay==='chq'?`<div class="fields"><label class="f">درصد نقد پارت جراحی<input id="rf_cs" inputmode="numeric" maxlength="2" value="${esc(toPersianDigits(String(p.cs||'')))}"></label><label class="f">تعداد چک<input id="rf_n1" inputmode="numeric" maxlength="2" value="${esc(toPersianDigits(String(p.n1||'')))}"></label></div>`:''}</div>`;
  if(c.dep)h+=buildReferralDepositHtml(c.dep);
  if(c.need.why)h+=`<label class="f">دلیل تخفیف کلی<input id="rf_gdwhy" maxlength="200" value="${esc(p.gdwhy||'')}"></label>`;
  el.innerHTML=`<div class="rfwho">${esc((planForm.h||{}).name||'')}</div>${h}<p class="rftot" id="rfTotal"></p>`;el.hidden=false;updateReferralTotal();$('sgnTxt').textContent=consentText(planForm);layoutSignatureSheet()}
/* the deposit written in the plan but not (or only partly) in the payments, beside the other money received: taken or not, and then how and when */
function buildReferralDepositHtml(d){if(d.closed)return `<div class="grp"><span>بیعانه‌ی ${formatNumber(d.recorded)} تومان در «پرداخت‌ها» ثبت است</span><p class="note">اگر این پول گرفته نشده، حسابدار آن را در «پرداخت‌ها» باطل کند.</p></div>`;
  return `<div class="grp"><span>بیعانه‌ی ${formatNumber(d.amount)} تومان در طرح نوشته شده ولی ${d.recorded>0?`فقط ${formatNumber(d.recorded)} تومان آن در «پرداخت‌ها» ثبت است`:'در «پرداخت‌ها» ثبت نیست'}</span>${d.others>0?`<p class="note">سایر دریافتی‌های پرونده: ${formatNumber(d.others)} تومان</p>`:''}${d.answer?`<p class="note">${esc(d.answer.by||'همکار')}${d.answer.who&&d.answer.who!==d.answer.by?' ('+esc(d.answer.who)+')':''} در ${esc(formatJalaliDateTime(d.answer.at))} پاسخ داده است: گرفته نشده یا قبلاً ثبت شده</p>`:''}<div class="rfch">${[['1',d.recorded>0?`${formatNumber(d.missing)} تومان دیگر هم گرفته شده؛ ثبت شود`:'گرفته شده؛ ثبت شود'],['0','گرفته نشده یا قبلاً ثبت شده']].map(([k,l])=>`<button type="button" class="tot" data-referdep="${k}" aria-pressed="${d.on===k}"><b>${l}</b></button>`).join('')}</div>${d.on==='1'?`<div class="f"><span>روش دریافت بیعانه</span>${buildCardReaderChipsHtml('refervia',d.via,{cash:1})}</div>`+(d.via==='xfer'?`<div class="f"><span>به کدام حساب؟</span>${buildChoiceChipsHtml('referacct',TRANSFER_ACCOUNTS,d.acct)}</div>`:'')+`<label class="f">تاریخ دریافت بیعانه<input id="rf_day" data-jd="1" value="${esc(d.day)}"></label>`:''}</div>`}
function updateReferralTotal(){const t=$('rfTotal');if(t){t.textContent=buildReferralTotalText();t.hidden=!t.textContent}}
(function(){const el=$('sgnNeed');if(!el)return;
  el.addEventListener('click',e=>{const t=e.target.closest('button');if(!t||!referralConsent||t.disabled)return;const d=t.dataset;$('sgnMsg').textContent='';
    if(d.referplan)chooseReferralPlan(Number(d.referplan));else if(d.referbrand)planForm.brand=d.referbrand;else if(d.referpay){referralConsent.pay=d.referpay;Object.assign(planForm.pay,REFERRAL_PAY_CHOICES[d.referpay])}else if(d.referdep)referralConsent.dep.on=d.referdep;else if(d.refervia)referralConsent.dep.via=d.refervia;else if(d.referacct)referralConsent.dep.acct=d.referacct;else return;
    renderReferralChoices();const k=Object.keys(d)[0],b=el.querySelector(`[data-${k}="${CSS.escape(d[k])}"]`);if(b)b.focus({preventScroll:true})});
  const day=e=>{if(e.target.id==='rf_day'&&referralConsent&&referralConsent.dep)referralConsent.dep.day=e.target.value};el.addEventListener('change',day);
  el.addEventListener('input',e=>{day(e);const i=e.target,k={rf_cs:'cs',rf_n1:'n1',rf_gdwhy:'gdwhy'}[i.id];if(!k||!referralConsent)return;planForm.pay[k]=k==='gdwhy'?i.value:toEnglishDigits(i.value).replace(/[^\d]/g,'');if(k!=='gdwhy')i.value=toPersianDigits(planForm.pay[k]);updateReferralTotal()})})();

/* «ثبت امضا و ارجاع به جراح»: withSign = the new signature, else the one already saved. The plan stays on the sheet when the server refuses.
   A deposit the server refuses (a closed cash day, a wrong date …) is refused before anything is written, with the whole sheet still open; should it fail after the confirm, only its question stays */
async function confirmReferralConsent(t,withSign){const c=referralConsent,m=$('sgnMsg'),say=x=>{m.className='msg err';m.textContent=x};if(!c||c.busy)return;
  const miss=findMissingReferralChoice();if(miss){say(miss);return}
  if(c.depositOnly){await answerReferralDeposit(say);return}
  if(withSign){if(!signatureState.drawn){say('بیمار هنوز امضا نکرده.');return}planForm.sign=signData()}
  if(readGuardianSigner()===false)return;try{saveFingerprintToPlan()}catch(e){console.error(e)}
  c.busy=true;const B=[$('sgnOk'),$('sgnSkip'),$('sgnClear'),$('sgnClose')];B.forEach(b=>{b.disabled=true});m.className='msg';m.textContent='در حال ثبت…';
  try{if(!c.saved){const r=planForm,name=(r.h.name||'').trim(),j=toJalaliDate(new Date()),fname=`${safeName(name||'بیمار')} - ${j.dash}.pdf`;Object.assign(r.pay,c.settled?{}:{blater:0,plater:0});
    const d=toDoc(r);d.updatedAt=new Date().toISOString();d.status='confirmed';
    const payload={record:{id:r.id,data:d,name,nid:r.h.nid||'',status:'confirmed',total:planTotal(r),jalali:j.slash,...PLAN_TOTAL_MARK},fileName:fname,pick:c.pick||undefined,sign:withSign?r.sign:'',fprint:r.fprint||'',fprintF:r.fprintF||'',sendId:c.sid,deposit:c.dep?buildDepositAnswer(c.dep):undefined};
    const q=await api('confirmForReferral',payload,{timeout:12000});c.saved=1;c.dep=c.dep&&q.deposit&&q.deposit.error?c.dep:null;c.depositError=c.dep?q.deposit.error:'';
    /* the signed plan is recorded: a PDF that fails does not stop the referral */
    try{m.textContent='در حال ساخت PDF…';r.status='confirmed';r.jalali=j.slash;r.pdfName=fname;const pdf=await buildPDF(r,{jalali:j.slash});downloadBlob(pdf.blob,fname);
      if(currentRole==='consultant'){pendingSendJobs.push({kind:'pdf',pid:r.id,role:currentRole,name,at:Date.now(),payload:Object.assign({},payload,{pdf:pdf.b64,mail:mailFor(r)})});saveOutbox();processPdf()}}
    catch(e){toast('طرح ثبت شد ولی PDF ساخته نشد: '+(e&&e.message||e),1)}}
    if(c.dep){c.need={};c.askBrand=false;showOnlyDepositQuestion();await refreshReferralDeposit();throw new Error('طرح ثبت شد ولی بیعانه ثبت نشد: '+c.depositError)}
    forgetFailedDeposit(planForm.id);m.textContent='';c.done(true);pollQueue(true)}
  catch(e){if(e&&e.deposit&&!c.saved)await refreshReferralDeposit(e.deposit);say(e&&e.message||'ثبت نشد.')}
  finally{c.busy=false;B.forEach(b=>{b.disabled=false})}}

/* the answer as the server takes it, with the amounts the person saw: other money recorded meanwhile makes the server ask again */
const buildDepositAnswer=d=>({taken:d.on,amount:d.amount,recorded:d.recorded,others:d.others,seenAnswer:d.answer?d.answer.at:'',sheet:d.sheet||'',by:ROLE_LBL[currentRole],...(d.on==='1'?{rcvDay:parseJalaliDate(d.day),pay:{kind:getPaymentKindOfReader(d.via),pos:getCardReaderId(d.via),acct:d.via==='xfer'?d.acct:'',by:ROLE_LBL[currentRole]}}:{})});
/* the amounts of the question again after a refusal; nothing changes on the sheet when they are the same. The deposit is recorded by now (a first answer whose reply was lost,
   or somebody else): the sheet says so instead of asking, and the referral goes on when it is pressed again. told: the state that came with the refusal. An answer somebody gave meanwhile is shown
   beside the question, and the next press counts */
async function refreshReferralDeposit(told){const c=referralConsent;if(!c||!c.dep)return;try{const s=told||(await api('referralNeeds',{id:planForm.id})).deposit;if(referralConsent!==c||!s)return;
  const x=readDepositState(s),same=['amount','missing','recorded','others'].every(k=>c.dep[k]===x[k]);Object.assign(c.dep,x,same?{}:{on:''},{closed:!s.open&&!s.missing});if(c.dep.closed)c.dep.on='0';if(c.depositOnly){$('sgnSheet').querySelector('h3').textContent=c.dep.closed?'بیعانه‌ی ثبت‌شده':'بیعانه‌ی ثبت‌نشده';$('sgnOk').textContent=c.dep.closed?'ارجاع به جراح':'ثبت پاسخ و ارجاع به جراح'}}catch(e){}if(referralConsent===c)renderReferralChoices()}
/* only the deposit question of a confirmed and signed plan */
async function answerReferralDeposit(say){const c=referralConsent,m=$('sgnMsg'),B=[$('sgnOk'),$('sgnClose')];c.busy=true;B.forEach(b=>{b.disabled=true});m.className='msg';m.textContent='در حال ثبت…';
  try{await api('depEdit',{id:planForm.id,fill:1,forReferral:1,...buildDepositAnswer(c.dep)});forgetFailedDeposit(planForm.id);m.textContent='';c.done(true);pollQueue(true)}
  catch(e){await refreshReferralDeposit(e&&e.deposit);say(e&&e.message||'ثبت نشد.')}
  finally{c.busy=false;B.forEach(b=>{b.disabled=false})}}

/* the referral itself after an outcome was recorded in the consultant's form */
async function referToSurgeon(id,name){try{await api('toSurgery',{id});toast(`${name} به کارتابل جراحی فرستاده شد.`)}catch(e){toast(e.message,1)}pollQueue(true);if(!$('viewList').hidden)loadList()}
/* the confirm and the deposit of the plan leave this device in the background: the payment question comes only after they arrived */
async function waitForPlanInSendQueue(id,ms=60000){const end=Date.now()+ms;await new Promise(z=>setTimeout(z,600));
  while(pendingSendJobs.some(o=>o.id===id&&(o.kind==='confirm'||o.kind==='dep'))){if(Date.now()>end)return false;await new Promise(z=>setTimeout(z,300))}return true}
async function referAfterConfirm(id,name){if(await waitForPlanInSendQueue(id))return referToSurgeon(id,name);toast(`طرح ${name} هنوز به سرور نرسیده؛ بعد از رسیدن، از بایگانی «ارسال به جراحی» را بزنید.`,1)}
/* «ثبت نتیجه و ارجاع به جراح»: the outcome is recorded as by the plain button, then the consent, with the question about a deposit that is not recorded (typed now or raised: already
   answered «گرفته شده»). Only a deposit lowered under what is recorded is corrected first, as at the ordinary confirm, and a refusal stops here with the form open.
   A closed cash day stops a deposit typed now that still has to be recorded */
async function saveOutcomeAndRefer(t){const F=planForm,name=((F.h||{}).name||'').trim(),m=$('unMsg'),stop=x=>{m.className='msg err';m.textContent=x},dep=parseNumber((F.pay||{}).rcv)>0;
  if(planEmpty(F)){stop('هیچ درمانی در طرح انتخاب نشده است؛ ارجاع به جراح ممکن نیست.');return}
  const miss=dep?findDepositMethodGap(F.pay):'';if(miss){stop(miss);return}
  if(showOutcomeGap())return;
  let id='';t.disabled=true;try{let depositTaken=false;
    if(F.id){if(pendingSendJobs.some(o=>o.id===F.id&&(o.kind==='dep'||o.kind==='confirm'))){stop('طرح و بیعانه‌ی قبلی این بیمار هنوز در صف ارسال است؛ چند ثانیه بعد دوباره بزنید.');return}
      const now=parseNumber((F.pay||{}).rcv),g=await api('get',{id:F.id},{timeout:10000}),prev=parseNumber(((g&&g.data&&g.data.pay)||{}).rcv),s=(g&&g.deposit)||{};depositTaken=dep&&prev!==now;
      if(depositTaken&&await isDepositStoppedByCashDay()){stop(buildClosedCashDayText(F.pay));return}
      if(prev!==now){const lower=String((F.pay||{}).rcv||'').trim()!==''&&s.chain>now;
        if(!(await confirmRecordedDepositStays(lower?{recorded:s.separate>0?s.separate+now:0,separate:s.separate}:s,now)))return;
        if(lower){try{await correctChangedDeposit(s.chain)}catch(e){stop('بیعانه اصلاح نشد: '+(e&&e.message||e));return}}}}
    if(planForm!==F)return;/* the form was left meanwhile */
    id=await sendUndecided($('unGo'),true);t.disabled=false;/* the sheet is for the next patient while this referral goes on */if(!id)return;
    if(!(await takeReferralConsent(id,depositTaken))){toast('نتیجه ثبت شد؛ ارجاع انجام نشد چون رضایت‌نامه امضا نشد.',1);return}
    await referToSurgeon(id,name)}
  catch(e){toast((id?'نتیجه ثبت شد؛ ':'')+e.message,1)}finally{t.disabled=false}}
