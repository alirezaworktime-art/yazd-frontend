/* the surgical guide the doctor asked for goes into the consultant's payment terms with the tariff of the settings */
function fillGuideChargeFromPlan(){try{if(currentRole==='consultant'&&planForm&&planForm.h&&planForm.pay){const g=planForm.h.sgd;if(g&&PLAN_GUIDE_JAW_NAMES[g.j]&&!planForm.pay.sgdj){planForm.pay.sgdj=g.j;if(!(Number(toEnglishDigits(String(planForm.pay.sgda||''))))){const d=getTariffPrice('arc_sgd');if(d)planForm.pay.sgda=String(d)}recalcPlanForm()}}}catch(e){}}

/* ---------- pk1: consultant form — «تخفیف کلی» (clinic / doctor / total share, reason required) and «گاید جراحی» (amount per jaw typed by the consultant;
   default from settings «سرجیکال گاید · هر فک» when set). Both live in F.pay (gdm/gdv/gdw/gdwhy, sgdj/sgda) and flow into the totals, the cash/cheque split,
   the PDF and (server) the day's auto invoice in accounting. ---------- */
const DISCOUNT_SHARE_LABELS={c:'سهم کلینیک',d:'سهم پزشک',t:'کل (به نسبت سهم‌ها)'},SURGICAL_GUIDE_JAW_LABELS={U:'فک بالا',L:'فک پایین',B:'هر دو فک'};
var guideDiscountSwitch={off:false};
const parseDecimalText=v=>{const n=Number(toEnglishDigits(String(v==null?'':v)).replace(/[^\d.]/g,''));return isFinite(n)?n:0};
function readSurgicalGuideCharge(p){p=p||{};const j=SURGICAL_GUIDE_JAW_LABELS[p.sgdj]?p.sgdj:'';const a=Math.round(parseDecimalText(p.sgda));if(!j||!a)return {n:0,amt:0,j:'',a:0};const n=j==='B'?2:1;return {n,amt:n*a,j,a}}
function readConsultantGuideDiscount(p){p=p||{};const v=parseDecimalText(p.gdv);if(!v)return null;return {m:p.gdm==='p'?'p':'a',v,w:DISCOUNT_SHARE_LABELS[p.gdw]?p.gdw:'c',why:String(p.gdwhy||'').trim()}}
function consultantGuideDiscountAmount(p,gross){const g=readConsultantGuideDiscount(p);if(!g||!(gross>0))return 0;return Math.min(gross,g.m==='p'?Math.round(gross*Math.min(100,g.v)/100):Math.round(g.v))}
/* totals: guide + global discount — merged into totals (prosthesis/calc.js), switched off by PK1.off */
/* the recorded sessions' actual cost: sessions priced without the file-level items, then the guide once and the surgery share of the discount once */
/* (surgActual: guide / discount layer merged into surgery/surgery-day.js) */
/* form block (consultant) */
function consultantDiscountGuideHtml(){const p=(planForm&&planForm.pay)||{},sg=readSurgicalGuideCharge(p),g=readConsultantGuideDiscount(p),chip=(k,v,on,l)=>`<button type="button" class="chip" data-${k}="${v}" aria-pressed="${on}">${l}</button>`;
  return `<div class="pk1" id="pk1Box"><div class="grp"><span>گاید جراحی (اختیاری)</span><div class="chips" id="pk1Jaw">${chip('pk1j','',!SURGICAL_GUIDE_JAW_LABELS[p.sgdj],'ندارد')}${Object.keys(SURGICAL_GUIDE_JAW_LABELS).map(k=>chip('pk1j',k,p.sgdj===k,SURGICAL_GUIDE_JAW_LABELS[k])).join('')}</div></div>
    <div class="fields pk1f"${SURGICAL_GUIDE_JAW_LABELS[p.sgdj]?'':' hidden'}><label class="f">مبلغ گاید هر فک (تومان)<input id="p_sgda" class="price" inputmode="numeric" value="${esc(p.sgda||'')}" placeholder="تومان"></label><div class="calc" id="pk1SgdC">${sg.amt?`${formatNumber(sg.n)} فک × ${formatNumber(sg.a)} = <b>${formatNumber(sg.amt)}</b> تومان (به پارت جراحی اضافه می‌شود)`:''}</div></div>
    <div class="grp"><span>تخفیف کلی (اختیاری)</span><div class="seg" role="group" aria-label="واحد تخفیف">${['p','a'].map(m=>`<button type="button" data-pk1m="${m}" aria-pressed="${(p.gdm||'a')===m}">${m==='p'?'درصد':'تومان'}</button>`).join('')}</div></div>
    <div class="fields pk1f"><label class="f">مقدار تخفیف (${(p.gdm||'a')==='p'?'٪':'تومان'})<input id="p_gdv" class="price" inputmode="numeric" value="${esc(p.gdv||'')}"></label><label class="f">دلیل تخفیف${g?' *':''}<input id="p_gdwhy" maxlength="200" value="${esc(p.gdwhy||'')}" placeholder="مثلاً معرف، کارمند، توافق مدیر"></label></div>
    <div class="grp"${g?'':' hidden'}><span>از سهم</span><div class="chips">${Object.keys(DISCOUNT_SHARE_LABELS).map(k=>chip('pk1w',k,(p.gdw||'c')===k,DISCOUNT_SHARE_LABELS[k])).join('')}</div></div><p class="note" id="pk1GdC"></p></div>`}
function mountConsultantDiscountGuide(){const a=document.querySelector('#payCard p.note[data-pk1a]');if(!a||$('pk1Box'))return;a.insertAdjacentHTML('beforebegin',consultantDiscountGuideHtml())}
function refreshConsultantDiscountGuide(){const b=$('pk1Box');if(!b||!planForm)return;const p=planForm.pay||{},keep=document.activeElement&&document.activeElement.closest&&document.activeElement.closest('#pk1Box')?document.activeElement.id:'';
  b.outerHTML=consultantDiscountGuideHtml();if(keep){const i=$(keep);if(i){i.focus();try{i.setSelectionRange(i.value.length,i.value.length)}catch(e){}}}
  try{const T=calcPlanTotals({s:getActiveSections(),brand:planForm.brand,pay:p}),c=$('pk1GdC');if(c){if(T.gd){const bn=(BRANDS.find(x=>x.k===T.gd.brand)||{}).n||'';c.innerHTML=`تخفیف کلی <b>${formatNumber(T.gd.d)}</b> تومان از ${esc(DISCOUNT_SHARE_LABELS[T.gd.w])}${T.gd.dS&&T.gd.dP?` (پارت جراحی ${formatNumber(T.gd.dS)} · پارت پروتز ${formatNumber(T.gd.dP)})`:''}${bn&&needBrand(planForm)?' · برند '+esc(bn):''}${T.gd.why?'':' — <b class="late">دلیل تخفیف را بنویسید</b>'}`}else c.textContent=''}}catch(e){}}
/* totals card: two extra rows */
function renderDiscountGuideTotalRows(){const el=$('t_all');if(!el||!planForm)return;const row=el.closest('.rowline');if(!row)return;let g=$('pk1RowG'),d=$('pk1RowD');
  if(!g){row.insertAdjacentHTML('beforebegin',`<div class="rowline pk1row" id="pk1RowG" hidden><span>گاید جراحی</span><span id="pk1RowGv"></span></div><div class="rowline pk1row" id="pk1RowD" hidden><span>تخفیف کلی</span><span id="pk1RowDv"></span></div>`);g=$('pk1RowG');d=$('pk1RowD')}
  try{const T=calcPlanTotals({s:getActiveSections(),brand:planForm.brand,pay:planForm.pay});g.hidden=!T.sgd;if(T.sgd)$('pk1RowGv').textContent=formatNumber(T.sgd.amt)+' (در پارت جراحی)';d.hidden=!T.gd;if(T.gd)$('pk1RowDv').textContent='− '+formatNumber(T.gd.d)+' · '+DISCOUNT_SHARE_LABELS[T.gd.w]}catch(e){}}
/* the discount and guide amounts are stored in the plan's payment terms */
function storeDiscountGuideAmounts(){try{if(planForm&&planForm.pay){const T=calcPlanTotals({s:getActiveSections(),brand:planForm.brand,pay:planForm.pay});planForm.pay.gdAmt=T.gd?String(T.gd.d):'';planForm.pay.gdS=T.gd?String(T.gd.dS):'';planForm.pay.gdP=T.gd?String(T.gd.dP):'';planForm.pay.sgdAmt=T.sgd?String(T.sgd.amt):''}renderDiscountGuideTotalRows();refreshConsultantDiscountGuide()}catch(e){}}
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-pk1j],[data-pk1m],[data-pk1w]');if(!t||!planForm||!planForm.pay)return;e.preventDefault();const p=planForm.pay;
  if(t.dataset.pk1j!==undefined){p.sgdj=t.dataset.pk1j;if(!p.sgdj)p.sgda='';else if(!parseDecimalText(p.sgda)){const d=getTariffPrice('arc_sgd');if(d)p.sgda=String(d)}}
  else if(t.dataset.pk1m){p.gdm=t.dataset.pk1m}else{p.gdw=t.dataset.pk1w}
  markPlanChanged();recalcPlanForm();if(t.dataset.pk1j&&!parseDecimalText(p.sgda))setTimeout(()=>{try{$('p_sgda').focus()}catch(e){}},30)},true);});
/* reason required before the final confirmation */
/* finalize: the reason check is now part of the single definition in pdf/background-send-queue-doctor-never.js */
/* PDF: the guide and the discount under «شرایط پرداخت» */

/* patient file summary (consultant / reception): one line */
function showGuideAndDiscountLine(){try{const T=calcPlanTotals({s:getActiveSections(),brand:planForm.brand,pay:planForm.pay});const el=document.querySelector('#pSum .pk1s');if(el)el.remove();if(T.gd||T.sgd){const box=$('pSum');if(box)box.insertAdjacentHTML('beforeend',`<div class="pk1s meta">${T.sgd?'گاید جراحی '+formatNumber(T.sgd.amt)+' تومان':''}${T.sgd&&T.gd?' · ':''}${T.gd?'تخفیف کلی '+formatNumber(T.gd.d)+' تومان ('+esc(DISCOUNT_SHARE_LABELS[T.gd.w])+')':''}</div>`)}}catch(e){}}
/* thousands separators while typing (toman boxes) */
__onReady(()=>{document.addEventListener('input',e=>{const i=e.target;if(!i||!planForm||!planForm.pay)return;if(i.id==='p_sgda'||(i.id==='p_gdv'&&(planForm.pay.gdm||'a')!=='p')){try{const v=fmtInput(i.value);if(v!==i.value)i.value=v}catch(x){}}},true);});
