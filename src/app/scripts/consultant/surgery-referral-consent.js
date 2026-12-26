/* ---------- the consent and signature at the moment of the referral to the surgeon (owner, 2026-12-25) ----------
   After every consultation outcome reception and the consultant can refer the patient. When the plan is not confirmed or signed yet, the refusal of the
   server (consent) opens the consent sheet right there, with whatever the plan still lacks (plan, brand, payment terms, reason of the discount) on top;
   after the signature the stored plan is confirmed (confirmForReferral) and the same referral is sent again, now with the usual payment questions. */
let referralConsent=null; /* the open one: { need, plans, alt, pick, pay, prev, done } */
const isSurgeryReferral=(action,payload)=>action==='toSurgery'||(action==='sendDoc'&&!!payload&&payload.kind==='surg');
function askConsentBeforeReferral(action,payload,opt,next){const p=next(action,payload,opt);
  if(!isSurgeryReferral(action,payload)||!payload||!payload.id||!['staff','consultant'].includes(currentRole))return p;
  return Promise.resolve(p).catch(async e=>{if(!e||!e.consent)throw e;
    if(!(await takeReferralConsent(payload.id)))throw new Error('ارجاع انجام نشد؛ رضایت‌نامه امضا نشد.');
    return next(action,payload,opt)})}

/* opens the sheet for the stored plan; the answer is true after the plan is confirmed, false when it is closed */
async function takeReferralConsent(id){if(referralConsent&&$('sgnSheet').hidden)referralConsent.done(false);if(referralConsent)throw new Error('رضایت‌نامه‌ی یک بیمار دیگر باز است؛ اول آن را ببندید.');
  const n=await api('referralNeeds',{id}),r=await fetchRecord(id);if(surgeryDay)throw new Error('اول روز جراحی باز را ببندید.');
  /* the sheet, its texts and the PDF read the open form: the stored plan stands in for it meanwhile */
  const prev={form:planForm,dirty:planFormDirty,no:currentPlanNumber};planForm=r;planFormDirty=false;currentPlanNumber=1;
  return new Promise(res=>{referralConsent={need:n.need,plans:[r.s].concat(r.sx||[]),alt:Object.assign({},r.alt),pick:0,pay:'',prev,sid:uuid(),done:ok=>{const s=$('sgnSheet');referralConsent=null;s.hidden=true;s.classList.remove('refer');$('sgnNeed').hidden=true;$('sgnNeed').innerHTML='';$('sgnOk').textContent='ثبت امضا و ثبت نهایی';$('sgnSkip').hidden=false;
      planForm=prev.form;planFormDirty=prev.dirty;currentPlanNumber=prev.no;res(ok)}};
    try{if(!n.agreed){setPlanHealingDefaults();markPlanExactAmounts()}
      if(n.need.plan&&referralConsent.alt.mode!=='full')chooseReferralPlan(1);else if(n.need.plan)planForm.alt={mode:'none',text:''};
      showSignatureSheet(null);showGuardianChoice();const s=$('sgnSheet');s.classList.add('refer');$('sgnOk').textContent='ثبت امضا و ارجاع به جراح';$('sgnSkip').hidden=!!n.need.sign;renderReferralChoices();layoutSignatureSheet();s.querySelector('.in').scrollTop=0}
    catch(e){console.error(e);referralConsent.done(false);toast('رضایت‌نامه باز نشد: '+(e&&e.message||e),1)}})}

function chooseReferralPlan(n){const c=referralConsent;c.pick=n;planForm.s=c.plans[n-1];planForm.sx=[];planForm.s2=null;planForm.alt={mode:'none',text:''}}
/* the terms offered to a plan without any; the same fields as the payment card of the plan form */
const REFERRAL_PAY_CHOICES={cash:{mode:'cash',opt:'1',cs:'100',cp:'100',n1:'',m2:'',n3:'',c3:'',cash:''},part:{mode:'inst',opt:'3',cs:'',cp:'',n1:'',m2:'',n3:'',c3:'',cash:''},chq:{mode:'inst',opt:'1',cs:'70',cp:'',n1:'3',m2:'',n3:'',c3:'',cash:''}};
const isReferralBrandAsked=()=>referralConsent.need.brand&&brandsFor(getPlanView(planForm,1)).length>1&&needBrand(planForm);
/* what is still not answered on the sheet, or '' */
function findMissingReferralChoice(){const c=referralConsent,p=planForm.pay||{};
  if(c.need.plan&&!c.pick)return 'اول طرحی را که بیمار انتخاب کرده بزنید.';
  if(isReferralBrandAsked()&&planForm.brand==='ref')return 'برند ایمپلنت بیمار را انتخاب کنید.';
  if(c.need.pay&&!c.pay)return 'روش پرداخت بیمار را انتخاب کنید.';
  if(c.pay==='chq'&&!(parseNumber(p.cs)>=1&&parseNumber(p.cs)<100))return 'درصد نقد پارت جراحی را بین ۱ تا ۹۹ بنویسید.';
  if(c.pay==='chq'&&!(parseNumber(p.n1)>=1&&parseNumber(p.n1)<=36))return 'تعداد چک را بنویسید (۱ تا ۳۶).';
  if(c.need.why&&!String(p.gdwhy||'').trim())return 'برای تخفیف کلی، «دلیل تخفیف» را بنویسید.';
  return ''}
function buildReferralTotalText(){const c=referralConsent;if((c.need.plan&&!c.pick)||(isReferralBrandAsked()&&planForm.brand==='ref'))return '';
  let t='جمع طرح: '+formatNumber(planTotal(planForm))+' تومان';if(c.need.pay&&!c.pay)return t;
  try{const m=calcCashAndCheques(planForm);t+=(m.disc?' (با '+formatNumber(m.disc)+' تخفیف نقدی)':'')+'\nنقد: '+formatNumber(m.cash)+[['s','جراحی'],['p','پروتز']].map(([k,l])=>{const L=m.chq.filter(x=>x.part===k);return L.length?'\n'+formatNumber(L.length)+' چک '+l+': '+formatNumber(L.reduce((s,x)=>s+x.amount,0)):''}).join('')}catch(e){}return t}
function renderReferralChoices(){const c=referralConsent,el=$('sgnNeed'),p=planForm.pay||{},on=v=>`aria-pressed="${v?'true':'false'}"`;let h='';if(!c||!el)return;
  if(c.need.plan)h+=`<div class="grp"><span>کدام طرح؟</span><div class="rfch">${(c.alt.mode==='full'?c.plans:c.plans.slice(0,1)).map((s,i)=>{const v=Object.assign({},planForm,{s,sx:[],s2:null,alt:{mode:'none',text:''}});return `<button type="button" class="tot" data-referplan="${i+1}" ${on(c.pick===i+1)}><b>طرح ${formatNumber(i+1)}</b><small>${v.brand==='ref'&&needBrand(v)?'از ':''}${formatNumber(planTotal(v))} تومان</small></button>`}).join('')}</div>${c.alt.text?`<p class="note">توضیح پزشک: ${esc(c.alt.text)}</p>`:''}</div>`;
  if((!c.need.plan||c.pick)&&isReferralBrandAsked())h+=`<div class="grp"><span>برند ایمپلنت</span><div class="rfch">${brandsFor(getPlanView(planForm,1)).map(b=>`<button type="button" class="tot" data-referbrand="${b.k}" ${on(planForm.brand===b.k)}><b>${esc(b.n)}</b><small>${formatNumber(planTotal(Object.assign({},planForm,{brand:b.k})))} تومان</small></button>`).join('')}</div></div>`;
  if(c.need.pay)h+=`<div class="grp"><span>روش پرداخت</span><div class="rfch">${[['cash','نقد کامل','پارت جراحی با تخفیف نقدی'],['part','۷۰٪ نقد','بقیه روز قالب‌گیری، بدون چک'],['chq','نقد و چک ماهانه','درصد نقد و تعداد چک']].map(([k,l,s])=>`<button type="button" class="tot" data-referpay="${k}" ${on(c.pay===k)}><b>${l}</b><small>${s}</small></button>`).join('')}</div>${c.pay==='chq'?`<div class="fields"><label class="f">درصد نقد پارت جراحی<input id="rf_cs" inputmode="numeric" maxlength="2" value="${esc(toPersianDigits(String(p.cs||'')))}"></label><label class="f">تعداد چک<input id="rf_n1" inputmode="numeric" maxlength="2" value="${esc(toPersianDigits(String(p.n1||'')))}"></label></div>`:''}</div>`;
  if(c.need.why)h+=`<label class="f">دلیل تخفیف کلی<input id="rf_gdwhy" maxlength="200" value="${esc(p.gdwhy||'')}"></label>`;
  el.innerHTML=`<div class="rfwho">${esc((planForm.h||{}).name||'')}</div>${h}<p class="rftot" id="rfTotal"></p>`;el.hidden=false;updateReferralTotal();$('sgnTxt').textContent=consentText(planForm);layoutSignatureSheet()}
function updateReferralTotal(){const t=$('rfTotal');if(t){t.textContent=buildReferralTotalText();t.hidden=!t.textContent}}
(function(){const el=$('sgnNeed');if(!el)return;
  el.addEventListener('click',e=>{const t=e.target.closest('button');if(!t||!referralConsent||t.disabled)return;const d=t.dataset;$('sgnMsg').textContent='';
    if(d.referplan)chooseReferralPlan(Number(d.referplan));else if(d.referbrand)planForm.brand=d.referbrand;else if(d.referpay){referralConsent.pay=d.referpay;Object.assign(planForm.pay,REFERRAL_PAY_CHOICES[d.referpay])}else return;
    if(d.referplan&&planForm.brand!=='ref'&&!brandsFor(getPlanView(planForm,1)).some(b=>b.k===planForm.brand))planForm.brand='ref';
    renderReferralChoices();const k=Object.keys(d)[0],b=el.querySelector(`[data-${k}="${d[k]}"]`);if(b)b.focus({preventScroll:true})});
  el.addEventListener('input',e=>{const i=e.target,k={rf_cs:'cs',rf_n1:'n1',rf_gdwhy:'gdwhy'}[i.id];if(!k||!referralConsent)return;planForm.pay[k]=k==='gdwhy'?i.value:toEnglishDigits(i.value).replace(/[^\d]/g,'');if(k!=='gdwhy')i.value=toPersianDigits(planForm.pay[k]);updateReferralTotal()})})();

/* «ثبت امضا و ارجاع به جراح»: withSign = the new signature, else the one already saved. The plan stays on the sheet when the server refuses */
async function confirmReferralConsent(t,withSign){const c=referralConsent,m=$('sgnMsg'),say=x=>{m.className='msg err';m.textContent=x};if(!c||c.busy)return;
  const miss=findMissingReferralChoice();if(miss){say(miss);return}
  if(withSign){if(!signatureState.drawn){say('بیمار هنوز امضا نکرده.');return}planForm.sign=signData()}
  if(readGuardianSigner()===false)return;try{saveFingerprintToPlan()}catch(e){console.error(e)}
  c.busy=true;const B=[$('sgnOk'),$('sgnSkip'),$('sgnClear'),$('sgnClose')];B.forEach(b=>{b.disabled=true});m.className='msg';m.textContent='در حال ثبت…';
  try{const r=planForm,name=(r.h.name||'').trim(),j=toJalaliDate(new Date()),fname=`${safeName(name||'بیمار')} - ${j.dash}.pdf`;Object.assign(r.pay,c.need.brand||c.need.plan?{blater:0,plater:0}:{});
    const d=toDoc(r);d.updatedAt=new Date().toISOString();d.status='confirmed';
    const payload={record:{id:r.id,data:d,name,nid:r.h.nid||'',status:'confirmed',total:planTotal(r),jalali:j.slash,...PLAN_TOTAL_MARK},fileName:fname,pick:c.pick||undefined,sign:withSign?r.sign:'',fprint:r.fprint||'',fprintF:r.fprintF||'',sendId:c.sid};
    await api('confirmForReferral',payload,{timeout:12000});
    /* the signed plan is recorded: a PDF that fails does not stop the referral */
    try{m.textContent='در حال ساخت PDF…';r.status='confirmed';r.jalali=j.slash;r.pdfName=fname;const pdf=await buildPDF(r,{jalali:j.slash});downloadBlob(pdf.blob,fname);
      if(currentRole==='consultant'){pendingSendJobs.push({kind:'pdf',pid:r.id,role:currentRole,name,at:Date.now(),payload:Object.assign({},payload,{pdf:pdf.b64,mail:mailFor(r)})});saveOutbox();processPdf()}}
    catch(e){toast('طرح ثبت شد ولی PDF ساخته نشد: '+(e&&e.message||e),1)}
    m.textContent='';c.done(true);pollQueue(true)}
  catch(e){say(e&&e.message||'ثبت نشد.')}
  finally{c.busy=false;B.forEach(b=>{b.disabled=false})}}

/* the referral itself after an outcome was recorded in the consultant's form */
async function referToSurgeon(id,name){try{await api('toSurgery',{id});toast(`${name} به کارتابل جراحی فرستاده شد.`)}catch(e){toast(e.message,1)}pollQueue(true);if(!$('viewList').hidden)loadList()}
/* the confirm and the deposit of the plan leave this device in the background: the payment question comes only after they arrived */
async function waitForPlanInSendQueue(id,ms=60000){const end=Date.now()+ms;await new Promise(z=>setTimeout(z,600));
  while(pendingSendJobs.some(o=>o.id===id&&(o.kind==='confirm'||o.kind==='dep'))){if(Date.now()>end)return false;await new Promise(z=>setTimeout(z,300))}return true}
async function referAfterConfirm(id,name){if(await waitForPlanInSendQueue(id))return referToSurgeon(id,name);toast(`طرح ${name} هنوز به سرور نرسیده؛ بعد از رسیدن، از بایگانی «ارسال به جراحی» را بزنید.`,1)}
/* «ثبت نتیجه و ارجاع به جراح»: the outcome is recorded as by the plain button, then the consent; a typed deposit is recorded once, after the plan is confirmed */
async function saveOutcomeAndRefer(t){const F=planForm,name=((F.h||{}).name||'').trim(),m=$('unMsg'),stop=x=>{m.className='msg err';m.textContent=x},dep=parseNumber((F.pay||{}).rcv)>0;
  if(planEmpty(F)){stop('هیچ درمانی در طرح انتخاب نشده است؛ ارجاع به جراح ممکن نیست.');return}
  const miss=dep?findDepositMethodGap(F.pay):'';if(miss){stop(miss);return}
  t.disabled=true;try{if(dep&&await isCashDayClosedForDeposit()){stop(buildClosedCashDayText(F.pay));return}
    const id=await sendUndecided($('unGo'));t.disabled=false;/* the sheet is for the next patient while this referral goes on */if(!id)return;const snap=Object.assign({},F,{id});
    if(!(await takeReferralConsent(id))){toast('نتیجه ثبت شد؛ ارجاع انجام نشد چون رضایت‌نامه امضا نشد.',1);return}
    if(dep){let g=null;try{g=await api('get',{id})}catch(e){}if(!g||!isDepositRecorded(id,g.pays))enqueueConsultationDeposit(snap)}
    await referAfterConfirm(id,name)}
  catch(e){toast(e.message,1)}finally{t.disabled=false}}
