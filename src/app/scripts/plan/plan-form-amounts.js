/* the amounts on the plan form after any change */
function recalc(){
  try{if(F&&F.h)pl11MarkAll(F)}catch(e){}
  showPlanAmounts();
  showCrownsOnImplantsCalcLine();
  try{if(document.body.classList.contains('ux2cf'))uxFormSync()}catch(e){}
  try{recalcPlanSectionTotals()}catch(e){}
  try{updatePlanPaymentModeUI()}catch(e){}
  try{updatePlanPaymentOptionsUI()}catch(e){}
  storeDiscountGuideAmounts();
  paintSectionBrandSums();
  applyImplantOnlyPlanForm();
  try{setupConsultantReferenceBrand()}catch(e){}
  refreshConsultantTotalsAndSections();
  try{renderImplantOnlyHealingForm()}catch(e){}}
function showPlanAmounts(){if(SURG)setTimeout(needUpd,0);const pv={s:AS(),brand:F.brand,pay:F.pay};
  SECTIONS.forEach(x=>{const el=document.getElementById('calc_'+x.id);if(!el)return;const s=pv.s[x.id],q=qty(s,x);try{el.closest('.card').classList.toggle('used',!!rowUsed({s:pv.s,brand:'ko',pay:{}},x))}catch(e){}
    if(x.price==='unit'&&q)el.innerHTML=`${fa(q)} ${x.kind==='quad'?'Q':'واحد'} × ${fa(num(s.price))} = <b>${fa(q*num(s.price))}</b>`;
    else if(x.price==='aox'){}
    else if((x.price==='brandUnit'||x.price==='implantBrand')&&q){const rt=rowTotals(pv,x),t=rt.brand;el.innerHTML=`${fa(q)} ${x.price==='implantBrand'?'پایه':'واحد'} · `+BRANDS.map(b=>`${b.n} <b>${fa(t[b.k])}</b>`).join(' · ')+(rt.pros?`<br>روکش روی پایه‌ها (پارت پروتز): ${fa(q)} × ${fa(num(pv.s.crw.price))} = <b>${fa(rt.pros)}</b>`:'')}
    else if(x.kind==='teeth')el.textContent=q?`${fa(q)} واحد`:'';else el.textContent='';
    if(x.price==='aox'){const t=rowTotals(pv,x),L=!!s.isel['t:long'],e3=document.getElementById('pcalc_'+x.id),j=chipSel(s);
      if(L){el.innerHTML='';if(e3)e3.innerHTML=(t.flat||t.pros)?`پایه‌ها <b>${fa(t.flat)}</b> · پروتز <b>${fa(t.pros||0)}</b>`:(q||j?'قیمت لانگ را بنویسید.':'')}
      else{el.innerHTML=q?['U','L'].map(j=>aoxMixTxt(s,j)).filter(Boolean).join(' | ')+` = <b>${fa(t.flat)}</b>`:'';if(e3)e3.innerHTML=j?`پروتز: ${fa(q)} پایه × ${fa(num(s.price))} = <b>${fa(t.pros)}</b>`:''}}
    else if(x.prosJaw){const e3=document.getElementById('pcalc_'+x.id),j=chipSel(s);if(e3)e3.innerHTML=j?`پروتز: ${fa(j)} فک × ${fa(num(s.price))} = <b>${fa(j*num(s.price))}</b>`:''}
    if(x.base){const e4=document.getElementById('bcalc_'+x.id),bq=teethQty(s,x);if(e4)e4.innerHTML=bq?`${fa(bq)} واحد × ${fa(num(s.price))} = <b>${fa(bq*num(s.price))}</b>`:''}
    (x.items||[]).forEach(it=>{const e2=document.getElementById(`icalc_${x.id}_${it.k}`);if(!e2)return;if(regP(x,it)){const P=RQD.filter(q=>itemQ(s,it,q));e2.innerHTML=P.length?P.map(q=>`${q}: ${fa(itemQ(s,it,q))} × ${fa(qPrice(s,it,q))}`).join(' · ')+` = <b>${fa(itemCost(x,s,it))}</b>`:'';return}const iq=itemQty(s,it),u=num(s.ip[it.k]);e2.innerHTML=iq?`${fa(iq)} × ${fa(u)} = <b>${fa(iq*u)}</b>`:''})});
  if(!(CUR===2&&F.alt.mode==='text')){
    const BR=brandsFor(pv);if(!SURG&&F.brand&&F.brand!=='ref'&&!BR.some(x=>x.k===F.brand))F.brand='ref';/* td1: All on X → only Italian / Korean; another brand chosen before goes back to «ارجاع به مشاور» */
    const T=totals(pv),b=F.brand,REF=b==='ref',bn=REF?'ارجاع به مشاور':BRANDS.find(x=>x.k===b).n,mn=Math.min(...BR.map(x=>T.surg[x.k])),mx=Math.max(...BR.map(x=>T.surg[x.k])),rng=(a,c)=>a===c?fa(a):fa(a)+' تا '+fa(c);
    document.getElementById('totTitle').textContent=CUR>=2?'جمع کل طرح '+fa(CUR):'جمع کل درمان';
    const NB=needBrand(F);{const nt=document.querySelector('#totalsCard .note');nt.hidden=!NB;if(NB)nt.textContent=(BR.length===BRANDS.length?'هزینه‌ی هر پنج برند':'هزینه‌ی هر دو برند ('+BR.map(x=>x.n).join(' و ')+')')+' در PDF می‌آید. برند انتخابی بیمار را بزنید تا در PDF پررنگ شود و شرایط پرداخت بر اساس آن نوشته شود.'}/* td2 #3 */
    /* td4 #2: «ارجاع به مشاور» is always offered in the plan (no brand to choose → the consultant sets the cost and payment); the consultant's own
       totals keep their tiles (consultant/plan-choice: the card is «ارجاع به پذیرش» there, only when a brand is to be chosen) */
    const refCard=`<button type="button" class="tot ref" data-brand="ref" aria-pressed="${REF}"><small>${NB?'انتخاب برند':'هزینه و پرداخت'}</small><b>ارجاع به مشاور</b><small>${NB?'مشاور برند را انتخاب می‌کند':'مشاور هزینه و شرایط پرداخت را تعیین می‌کند'}</small></button>`;
    document.getElementById('brandTotals').innerHTML=!NB?`<div class="tot ref" style="cursor:default"><small>${aoxIn(pv)?'جمع کل · ایتالیایی':'جمع کل'}</small><b>${fa(mn+T.pros)}</b><small>نقد: ${fa(cashFor(pv,mn,T.pros))} · برای این طرح انتخاب برند لازم نیست</small></div>`+(ROLE!=='consultant'?refCard:''):BR.map(x=>`<button type="button" class="tot" data-brand="${x.k}" aria-pressed="${x.k===b}"><small>${x.n}</small><b>${fa(T.surg[x.k]+T.pros)}</b><small>نقد: ${fa(cashFor(pv,T.surg[x.k],T.pros))}</small></button>`).join('')+refCard;
    const bn2=NB?' · '+bn:'';
    document.getElementById('t_surg').textContent=(REF?rng(mn,mx):fa(T.surg[b]))+bn2;
    document.getElementById('t_pros').textContent=fa(T.pros);
    document.getElementById('t_all').textContent=REF?rng(mn+T.pros,mx+T.pros):fa(T.surg[b]+T.pros);
    document.getElementById('barTotal').textContent=(REF?rng(mn+T.pros,mx+T.pros):fa(T.surg[b]+T.pros))+' تومان';
    document.getElementById('barLbl').textContent=(CUR>=2?'طرح '+fa(CUR)+' · ':'')+'جمع کل'+bn2;
    const pt=payText(pv);document.getElementById('paySurg').textContent=pt.surg;document.getElementById('payPros').textContent=pt.pros}
  try{cashNoteRender()}catch(e){}
  const p=F.pay;document.querySelectorAll('#payOpt .chip').forEach(c=>c.setAttribute('aria-pressed',c.dataset.opt===p.opt));$('p_cs').placeholder=fa(p.opt==='1'?30:50);
  document.getElementById('lblN1').hidden=p.opt!=='1';document.getElementById('lblM2').hidden=p.opt!=='2';
  try{localStorage.setItem('implantPlanDraft',JSON.stringify(F))}catch(e){}}
