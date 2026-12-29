/* the amounts on the plan form after any change */
function recalcPlanForm(){
  try{takeHealingOutOfPlans();markPlanExactAmounts()}catch(e){}
  try{if(planForm&&planForm.h)markPlanImplantOnly(planForm)}catch(e){}
  showPlanAmounts();
  showCrownsOnImplantsCalcLine();
  try{if(document.body.classList.contains('ux2cf'))updatePlanFormFolding()}catch(e){}
  try{recalcPlanSectionTotals()}catch(e){}
  try{updatePlanPaymentModeUI()}catch(e){}
  try{updatePlanPaymentOptionsUI()}catch(e){}
  storeDiscountGuideAmounts();
  paintSectionBrandSums();
  applyImplantOnlyPlanForm();
  try{setupConsultantReferenceBrand()}catch(e){}
  refreshConsultantTotalsAndSections();
  try{renderPlanHealingLine()}catch(e){}
  warnRepeatedFormerWork()}
/* the totals card under a cash discount: the cost before it, the discount and what is paid (D: surgeryCashDiscountParts, or null) */
function showCashDiscountRows(D,all){['t_disc','t_surgnet','t_net'].forEach(id=>{document.getElementById(id).closest('.rowline').hidden=!D});
  document.getElementById('t_surgLbl').textContent=D?SURGERY_COST_LABEL:'پارت جراحی';document.getElementById('t_allLbl').textContent=D?'کل هزینه پیش از تخفیف':'جمع کل';if(!D)return;
  document.getElementById('t_discLbl').textContent=cashDiscountLabel(D.pct);document.getElementById('t_disc').textContent='− '+formatNumber(D.disc);document.getElementById('t_surgnetLbl').textContent=SURGERY_PAYABLE_LABEL;document.getElementById('t_surgnet').textContent=formatNumber(D.net);
  document.getElementById('t_netLbl').textContent=PLAN_PAYABLE_LABEL;document.getElementById('t_net').textContent=formatNumber(all)}
function showPlanAmounts(){if(surgeryDay)setTimeout(needUpd,0);const pv={s:getActiveSections(),brand:planForm.brand,pay:planForm.pay};
  PLAN_SECTIONS.forEach(x=>{const el=document.getElementById('calc_'+x.id);if(!el)return;const s=pv.s[x.id],q=getSectionQuantity(s,x);try{el.closest('.card').classList.toggle('used',!!isSectionUsed({s:pv.s,brand:'ko',pay:{}},x))}catch(e){}
    if(x.price==='unit'&&q)el.innerHTML=`${formatNumber(q)} ${x.kind==='quad'?'Q':'واحد'} × ${formatNumber(parseNumber(s.price))} = <b>${formatNumber(q*parseNumber(s.price))}</b>`;
    else if(x.price==='aox'){}
    else if((x.price==='brandUnit'||x.price==='implantBrand')&&q){const rt=calcSectionTotals(pv,x),t=rt.brand;el.innerHTML=`${formatNumber(q)} ${x.price==='implantBrand'?'پایه':'واحد'} · `+listOfferedBrandGroups(pv).map(b=>`${esc(b.n)} <b>${formatNumber(t[b.k])}</b>`).join(' · ')+(rt.pros?`<br>روکش روی پایه‌ها (پارت پروتز): ${formatNumber(q)} × ${formatNumber(parseNumber(pv.s.crw.price))} = <b>${formatNumber(rt.pros)}</b>`:'')}
    else if(x.kind==='teeth')el.textContent=q?`${formatNumber(q)} واحد`:'';else el.textContent='';
    if(x.price==='aox'){const t=calcSectionTotals(pv,x),L=!!s.isel['t:long'],e3=document.getElementById('pcalc_'+x.id),j=chipSel(s);
      if(L){el.innerHTML='';if(e3)e3.innerHTML=(t.flat||t.pros)?`پایه‌ها <b>${formatNumber(t.flat)}</b> · پروتز <b>${formatNumber(t.pros||0)}</b>`:(q||j?'قیمت لانگ را بنویسید.':'')}
      else{el.innerHTML=q?['U','L'].map(j=>describeAllOnXBaseMix(s,j)).filter(Boolean).join(' | ')+` = <b>${formatNumber(t.flat)}</b>`:'';if(e3)e3.innerHTML=j?`پروتز: ${formatNumber(q)} پایه × ${formatNumber(parseNumber(s.price))} = <b>${formatNumber(t.pros)}</b>`:''}}
    else if(x.prosJaw){const e3=document.getElementById('pcalc_'+x.id),j=chipSel(s);if(e3)e3.innerHTML=j?`پروتز: ${formatNumber(j)} فک × ${formatNumber(parseNumber(s.price))} = <b>${formatNumber(j*parseNumber(s.price))}</b>`:''}
    if(x.base){const e4=document.getElementById('bcalc_'+x.id),bq=teethQty(s,x);if(e4)e4.innerHTML=bq?`${formatNumber(bq)} واحد × ${formatNumber(parseNumber(s.price))} = <b>${formatNumber(bq*parseNumber(s.price))}</b>`:''}
    (x.items||[]).forEach(it=>{const e2=document.getElementById(`icalc_${x.id}_${it.k}`);if(!e2)return;if(isPricedPerQuadrant(x,it)){const P=TOOTH_QUADRANTS.filter(q=>getItemQuantityInQuadrant(s,it,q));e2.innerHTML=P.length?P.map(q=>`${q}: ${formatNumber(getItemQuantityInQuadrant(s,it,q))} × ${formatNumber(getQuadrantItemTariff(s,it,q))}`).join(' · ')+` = <b>${formatNumber(itemCost(x,s,it))}</b>`:'';return}const iq=itemQty(s,it),u=parseNumber(s.ip[it.k]);e2.innerHTML=iq?`${formatNumber(iq)} × ${formatNumber(u)} = <b>${formatNumber(iq*u)}</b>`:''})});
  if(!(currentPlanNumber===2&&planForm.alt.mode==='text')){
    const BR=brandsFor(pv);if(!surgeryDay&&planForm.brand&&planForm.brand!=='ref'&&!BR.some(x=>x.k===planForm.brand))setPlanBrand(planForm,'ref');/* All on X → only Italian / Korean; another chosen brand goes back to «ارجاع به مشاور» */
    const T=calcPlanTotals(pv),b=planForm.brand,REF=b==='ref',bn=REF?'ارجاع به مشاور':planBrandText(planForm),mn=Math.min(...BR.map(x=>T.surg[x.k])),mx=Math.max(...BR.map(x=>T.surg[x.k])),rng=(a,c)=>a===c?formatNumber(a):formatNumber(a)+' تا '+formatNumber(c);
    document.getElementById('totTitle').textContent=currentPlanNumber>=2?'جمع کل طرح '+formatNumber(currentPlanNumber):'جمع کل درمان';
    const NB=needBrand(planForm);{const nt=document.querySelector('#totalsCard .note');nt.hidden=!NB;if(NB)nt.textContent=(!hasAllOnX(pv)?'هزینه‌ی هر '+({5:'پنج',6:'شش',7:'هفت',8:'هشت',9:'نه',10:'ده'}[BR.length]||formatNumber(BR.length))+' برند':'هزینه‌ی هر دو برند ('+BR.map(x=>x.n).join(' و ')+')')+' در PDF می‌آید. برند انتخابی بیمار را بزنید تا در PDF پررنگ شود و شرایط پرداخت بر اساس آن نوشته شود.'}
    /* «ارجاع به مشاور» is always offered in the plan (no brand to choose → the consultant sets the cost and payment); the consultant's own
       totals keep their tiles (the card is «ارجاع به پذیرش» there, only when a brand is to be chosen) */
    const refCard=`<button type="button" class="tot ref" data-brand="ref" aria-pressed="${REF}"><small>${NB?'انتخاب برند':'هزینه و پرداخت'}</small><b>ارجاع به مشاور</b><small>${NB?'مشاور برند را انتخاب می‌کند':'مشاور هزینه و شرایط پرداخت را تعیین می‌کند'}</small></button>`;
    document.getElementById('brandTotals').innerHTML=!NB?`<div class="tot ref" style="cursor:default"><small>${hasAllOnX(pv)?'جمع کل · ایتالیایی':'جمع کل'}</small><b>${formatNumber(mn+T.pros)}</b><small>نقد: ${formatNumber(cashFor(pv,mn,T.pros))} · برای این طرح انتخاب برند لازم نیست</small></div>`+(currentRole!=='consultant'?refCard:''):BR.map(x=>`<button type="button" class="tot" data-brand="${x.k}" aria-pressed="${x.k===b}"><small>${esc(x.n)}</small><b>${formatNumber(T.surg[x.k]+T.pros)}</b><small>نقد: ${formatNumber(cashFor(pv,T.surg[x.k],T.pros))}</small></button>`).join('')+refCard;
    showExactBrandChoice(NB&&!REF?b:'');
    const bn2=NB?' · '+bn:'';
    document.getElementById('t_surg').textContent=(REF?rng(mn,mx):formatNumber(T.surg[b]))+bn2;
    document.getElementById('t_pros').textContent=formatNumber(T.pros);
    document.getElementById('t_all').textContent=REF?rng(mn+T.pros,mx+T.pros):formatNumber(T.surg[b]+T.pros);
    const D=REF&&NB?null:surgeryCashDiscountParts(pv);showCashDiscountRows(D,D?D.net+T.pros:0);
    document.getElementById('barTotal').textContent=(D?formatNumber(D.net+T.pros):REF?rng(mn+T.pros,mx+T.pros):formatNumber(T.surg[b]+T.pros))+' تومان';
    document.getElementById('barLbl').textContent=(currentPlanNumber>=2?'طرح '+formatNumber(currentPlanNumber)+' · ':'')+(D?PLAN_PAYABLE_LABEL:'جمع کل')+bn2;
    const pt=buildPaymentTermsText(pv);document.getElementById('paySurg').textContent=pt.surg;document.getElementById('payPros').textContent=pt.pros}
  try{cashNoteRender()}catch(e){}
  const p=planForm.pay;document.querySelectorAll('#payOpt .chip').forEach(c=>c.setAttribute('aria-pressed',c.dataset.opt===p.opt));$('p_cs').placeholder=formatNumber(p.opt==='1'?30:50);
  document.getElementById('lblN1').hidden=p.opt!=='1';document.getElementById('lblM2').hidden=p.opt!=='2';
  try{localStorage.setItem('implantPlanDraft',JSON.stringify(planForm))}catch(e){}}
/* the exact brand inside the chosen group, optional: the amounts stay those of the group (owner, 2026-12-29) */
function showExactBrandChoice(k){const el=$('exactBrand');if(!el)return;const L=k?listGroupBrands(k):[],v=x=>JSON.stringify([x.b,x.sys||'']),cur=planForm.bn&&k?v(planForm.bn):'';
  if(cur&&!L.some(x=>v(x)===cur))L.push(planForm.bn);/* turned off since: it stays on this plan */
  el.hidden=!L.length;el.innerHTML=L.length?`<label class="f">برند دقیق در گروه ${esc(getBrandGroupName(k))} (اختیاری؛ مبلغ همان مبلغ گروه است)<select id="exactBrandSel"><option value="">فقط گروه، بدون برند</option>${L.map(x=>`<option value="${esc(v(x))}" ${v(x)===cur?'selected':''}>${esc([x.b,x.sys].filter(Boolean).join(' '))}</option>`).join('')}</select></label>`:''}
__onReady(()=>{document.addEventListener('change',e=>{if(e.target.id!=='exactBrandSel')return;let x=null;try{x=JSON.parse(e.target.value)}catch(_){}if(x)planForm.bn={b:x[0],sys:x[1]};else delete planForm.bn;markPlanChanged();recalcPlanForm()})});
/* new settings while a plan is open: the groups added since are offered on it */
function offerAddedGroupsOnOpenForm(){try{if(surgeryDay||!planForm||!planForm.s||!refreshAddedGroupPrices(planForm))return;if(document.querySelector('#sections [data-sec="imp"]'))rerenderPlanSection('imp');recalcPlanForm()}catch(e){console.error(e)}}
