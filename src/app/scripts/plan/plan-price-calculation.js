/* ---------- calc ---------- */
const isTooth=k=>/^[UL][RL]\d$/.test(k);
const teethSel=(s,j)=>Object.keys(s.sel).filter(k=>s.sel[k]&&isTooth(k)&&(!j||k[0]===j)).length;
const chipSel=s=>Object.keys(s.sel).filter(k=>s.sel[k]&&!isTooth(k)).length;
const teethQty=(s,x)=>x.cnt?['U','L'].reduce((a,j)=>a+(parseNumber(s.jc[j])||teethSel(s,j)),0)+(x.both?parseNumber(s.cnt):0):teethSel(s);
function selectedQuantity(s,x){
  if(x.kind==='teeth'){
    const t=teethQty(s,x);
    return t||(x.groups&&chipSel(s)?1:0)}
  if(x.price==='implantBrand'||x.price==='aox')return Object.keys(s.sel).filter(k=>s.sel[k]).reduce((a,k)=>a+parseNumber(k.split(':')[1]),0);
  return chipSel(s)}
/* GBR: a tooth can have more than one unit (s.icnt['gn:UR4']); the units above one per tooth */
function extraGbrUnits(s){let e=0;Object.keys(s.sel||{}).forEach(k=>{if(s.sel[k]&&isTooth(k)){const c=parseNumber(s.icnt['gn:'+k]);if(c>1)e+=c-1}});return e}
function getSectionQuantity(s,x){const n=selectedQuantity(s,x);try{if(x&&x.id==='gbr'&&s&&s.icnt)return n+extraGbrUnits(s)}catch(e){}return n}

function listSelectedItemTeeth(s,it,q){return Object.keys(s.isel).filter(z=>s.isel[z]&&z.startsWith(it.k+'n:'+q)).map(z=>z.split(':')[1]).sort()}
const TOOTH_QUADRANTS=['UR','UL','LR','LL'];
function getItemQuantityInQuadrant(s,it,q){if(!s.isel[it.k+':'+q])return 0;return it.tn?(listSelectedItemTeeth(s,it,q).length||1):it.qn?(parseNumber(s.icnt[it.k+':'+q])||1):1}
const isPricedPerQuadrant=(x,it)=>x.id==='surg'&&it.type==='quad';
const getQuadrantItemTariff=(s,it,q)=>{const v=s.ip[it.k+'@'+q];return parseNumber(v!==undefined&&v!==''?v:s.ip[it.k])};
function itemCost(x,s,it){return isPricedPerQuadrant(x,it)?TOOTH_QUADRANTS.reduce((a,q)=>a+getItemQuantityInQuadrant(s,it,q)*getQuadrantItemTariff(s,it,q),0):itemQty(s,it)*parseNumber(s.ip[it.k])}
function itemQty(s,it){if(it.type==='count')return parseNumber(s.icnt[it.k]);const on=Object.keys(s.isel).filter(k=>s.isel[k]&&k.startsWith(it.k+':'));if(it.tn)return on.reduce((a,k)=>a+(listSelectedItemTeeth(s,it,k.split(':')[1]).length||1),0);return it.qn?on.reduce((a,k)=>a+(parseNumber(s.icnt[k])||1),0):on.length}
function sectionTariffTotals(r,x){const s=r.s[x.id],q=getSectionQuantity(s,x),o={flat:0,brand:buildBrandAmounts()};
  if(x.price==='unit')o.flat=q*parseNumber(s.price);
  else if(x.price==='flat')o.flat=(q||(s.text||'').trim())?parseNumber(s.price):0;
  else if(x.price==='brandUnit')BRANDS.forEach(b=>o.brand[b.k]=q*parseNumber(s.bp[b.k]));
  if(x.id==='imp'&&r.s.crw)o.pros=q*parseNumber(r.s.crw.price);
  else if(x.price==='implantBrand')BRANDS.forEach(b=>o.brand[b.k]=q*parseNumber(r.s.imp.bp[b.k]));
  if(x.price==='aox'){if(s.isel['t:long']){const on=q||chipSel(s);o.flat=on?parseNumber(s.ip.lt):0;o.pros=on?parseNumber(s.ip.lq):0;return o}o.flat=calcAllOnXBaseCost(s);o.pros=q*parseNumber(s.price);try{const P=countAllOnXPlusBases(s),k=getKoreanImplantTariff(r);if(P&&k)o.brand.ko=P*(k-parseNumber(s.ip.cb))}catch(e){}return o}/* prosthesis per base */
  if(x.prosJaw)o.pros=chipSel(s)*parseNumber(s.price);
  else if(x.price==='items')o.flat=x.items.reduce((a,it)=>a+itemCost(x,s,it),0)+(x.base?teethQty(s,x)*parseNumber(s.price):0);
  if(x.items&&x.price&&x.price!=='items')o.flat+=x.items.reduce((a,it)=>a+itemQty(s,it)*parseNumber(s.ip[it.k]),0);
  return o}
/* the amounts of one section: count × tariff, then the pricing rules in this order (each one works on the amounts of the one before) */
function calcSectionTotals(r,x){const o=sectionTariffTotals(r,x);
  deductCrownsOnImplants(r,x,o);
  applyAnesthesiaTariff(r,x,o);
  dropProsthesisOfImplantOnlyPlan(r,x,o);
  addUncoveringCharge(r,x,o);
  applySpecialBrandTotals(r,x,o);
  applyTemporaryProsthesisTotals(r,x,o);
  applySpecialImplantTypeTotals(r,x,o);
  return o}

/* the totals of a plan: the guide is added to the surgery part of every brand; the global discount is taken off the surgery / prosthesis parts (percent per part; a toman
   amount split by the selected brand's parts). Both are skipped while guideDiscountSwitch.off is on and before the script of the guide has run */
function calcPlanTotals(r){const surg=buildBrandAmounts();let pros=0;
  PLAN_SECTIONS.forEach(x=>{const t=calcSectionTotals(r,x);pros+=t.pros||0;if(x.pros)pros+=t.flat;else BRANDS.forEach(b=>surg[b.k]+=t.flat+t.brand[b.k])});
  /* owner, 2026-12-14: the healing of «فقط پایه ایمپلنت» plans is not in the plan total; it is charged on the surgery day as a refundable deposit (plan/implant-only-healing.js).
     owner, 2026-12-21: a plan with «هزینه هیلینگ» ticked has it in the surgery part (planHealingInTotal); the sessions' own amounts (guideDiscountSwitch.off, surgActual) never take it */
  const T={surg,pros};if(typeof guideDiscountSwitch==='undefined'||guideDiscountSwitch.off)return T;try{const p=(r&&r.pay)||{};const sg=readSurgicalGuideCharge(p);if(sg.amt){BRANDS.forEach(b=>{T.surg[b.k]+=sg.amt});T.sgd=sg}
  const g=readConsultantGuideDiscount(p);if(g){let bk=r.brand&&r.brand!=='ref'&&T.surg[r.brand]!==undefined&&brandsFor(r).some(b=>b.k===r.brand)?r.brand:brandsFor(r).reduce((a,b)=>T.surg[b.k]<T.surg[a]?b.k:a,brandsFor(r)[0].k);
    const S=T.surg[bk]||0,P=T.pros||0,d=consultantGuideDiscountAmount(p,g.s?S:S+P),dS=g.s?d:g.m==='p'?Math.min(S,Math.round(S*Math.min(100,g.v)/100)):(S+P?Math.round(d*S/(S+P)):0),dP=Math.min(P,d-dS);
    T.gd={d,dS,dP,s:g.s,w:g.w,why:g.why,brand:bk};/* g.s: of the surgery part only (reception) */BRANDS.forEach(b=>{const s=T.surg[b.k];T.surg[b.k]=Math.max(0,s-(g.m==='p'?Math.min(s,Math.round(s*Math.min(100,g.v)/100)):dS))});T.pros=Math.max(0,P-dP)}}catch(e){}
  /* the healing deposit after the discount: it is refundable, so the plan, the surgery day and the refund all carry it undiscounted */
  try{const hl=planHealingInTotal(r);if(hl){BRANDS.forEach(b=>{T.surg[b.k]+=hl});T.hl=hl}}catch(e){}return T}
/* owner, 2026-12-24: amounts are exact, to the toman. A plan agreed before keeps the amounts it was agreed with: the mark is in the plan's own terms
   (pay.exact, set by markPlanExactAmounts while the plan was never agreed), and without it the cash discount and the down payment stay rounded to the
   million and the cash of option 3 to 100,000 (unit). The server follows the same mark (finance/plan-amount-rounding.js). Monthly cheques stay
   multiples of 100,000 (splitPay). */
const ONE_MILLION=1e6,isExactPlan=r=>!!(r&&r.pay&&Number(r.pay.exact)===1);
const roundPlanAmount=(r,v,unit=ONE_MILLION)=>isExactPlan(r)||(unit===ONE_MILLION&&v<ONE_MILLION)?Math.round(v):Math.round(v/unit)*unit;
/* owner, 2026-12-25: the cash discount of a plan agreed before is exact too (pay.discExact, set by the server: finance/exact-cash-discount-of-earlier-plans.js),
   unless a surgery session was recorded with the rounded one; its other amounts keep their rounding */
const roundCashDiscount=(r,v)=>r&&r.pay&&Number(r.pay.discExact)===1?Math.round(v):roundPlanAmount(r,v);
/* r: the plan the percent belongs to (its mark decides the rounding of the down payment) */
function splitPay(T,pct,n,r){const c=Math.min(T,pct>1?Math.round(pct):pct>=1?T:roundPlanAmount(r,T*pct)),rest=T-c;n=Math.max(1,n||1);const u=rest>=1e5*n?1e5:1,base=Math.floor(rest/n/u)*u,am=Array.from({length:n},()=>base);let left=rest-base*n;const k=Math.min(n,Math.floor(left/u));for(let i=0;i<k;i++)am[i]+=u;left-=k*u;am[0]+=left;return {c,rest,n,per:am[0],last:am[n-1],am}}
const getSurgeryCashPercent=r=>{const C=cashTot(r);if(C!==null){const S=getSurgeryPartTotal(r);return S?Math.min(100,Math.min(S,C)/S*100):100}const v=parseNumber(r.pay.cs);return r.pay.cs!==undefined&&String(r.pay.cs).trim()!==''?Math.min(100,v):(r.pay.opt==='1'?30:50)};
/* the consultant's terms under «بدون تخفیف نقدی» of reception (pay.noDisc), while that choice is the one in use */
const termsBeforeNoDiscount=p=>{const n=p&&p.noDisc;return n&&typeof n==='object'&&n.k&&String(p.disc)==='0'&&(n.m==='part'?String(p.opt)==='3'&&String(p.c3)==='70'&&!String(p.cash||''):String(p.cash)===String(n.c))?n.k:null};
/* owner, 2026-12-28: reception's «۷۰٪ نقد، بقیه روز قالب‌گیری»: option 3 for the surgery part only, the consultant's terms kept in the same place (noDisc.m) */
const isSeventyCashChosen=p=>!!termsBeforeNoDiscount(p)&&p.noDisc.m==='part';
/* owner, 2026-12-27: «نقدی کامل» of reception is of the surgery part only; the prosthesis part keeps the consultant's terms (pay.m50o), also in a file switched while that
   choice still made both parts cash (mode cash, 100% and no cheques). Prosthesis terms written after the switch are the file's own */
function consultantPayTerms(pay){const p=Object.assign({},pay),nd=termsBeforeNoDiscount(p),k=nd||p.m50o;if(nd)delete p.noDisc;if(k&&typeof k==='object'){CASH_DISCOUNT_PAY_FIELDS.forEach(x=>{if(k[x]!==undefined)p[x]=k[x];else delete p[x]});if(nd&&k.c3!==undefined)p.c3=k.c3;delete p.m50o}return p}
function prosthesisTerms(r){const p=(r&&r.pay)||{},nd=termsBeforeNoDiscount(p),k=nd||p.m50o;if(!k||typeof k!=='object')return r;const t=v=>String(v===undefined||v===null?'':v).trim(),n=v=>parseNumber(v)||1;
  return (p.mode==='cash'&&t(p.cp)==='100'&&n(p.n3)===1)||(t(p.cp)===t(k.cp)&&n(p.n3)===n(k.n3))?Object.assign({},r,{pay:consultantPayTerms(p)}):r}
/* the surgery part is on option 3 by reception's choice and the prosthesis part is on other terms of the consultant (cash and cheques) */
const hasOwnProsthesisTerms=r=>!!(r&&r.pay)&&isSeventyCashChosen(r.pay)&&!isPartialCashOption(prosthesisTerms(r));
const getProsthesisChequeCount=r=>parseNumber(prosthesisTerms(r).pay.n3);/* 0 = not said: no cheque is made for it */
const getProsthesisCashPercent=r0=>{const r=prosthesisTerms(r0);if(r!==r0&&isPartialCashOption(r))return 100;/* option 3: no cheque for the prosthesis part */const C=cashTot(r);if(C!==null){const S=getSurgeryPartTotal(r),P=getProsthesisPartTotal(r),cP=Math.min(P,Math.max(0,C-Math.min(S,C)));return P?Math.min(100,cP/P*100):100}const v=parseNumber(r.pay.cp);return r.pay.cp!==undefined&&String(r.pay.cp).trim()!==''?Math.min(100,v):30};
/* the cash of a plan; option 3 (isPartialCashOption): pct% of the surgery part, or of the whole plan only if that fails */
function cashFor(r,S,P){try{if(isPartialCashOption(r))return calcAgreedSurgeryCash(r,S)+(hasOwnProsthesisTerms(r)?splitPay(P,getProsthesisCashFractionOrAmount(r),1,r).c:0)}catch(e){}
  try { if (isPartialCashOption(r)) return calcPartialCashAmount(r, S, P) } catch (e) { }
  const c=splitPay(S,getSurgeryCashFractionOrAmount(r),1,r).c+splitPay(P,getProsthesisCashFractionOrAmount(r),1,r).c;return discOn(r)?c-planCashDisc(r,S):c}
/* the payment terms in words: an empty cheque count is one cheque (fillBlankChequeCounts); option 3 = pct% of the surgery part.
   The option 3 texts read the caller's rIn */
function buildPaymentTermsText(rIn,brand){const r=fillBlankChequeCounts(rIn),T=calcPlanTotals(r),b=brand||getEffectiveBrand(r),S=T.surg[b],p=r.pay,out={surg:'',pros:''},ps=getSurgeryCashPercent(r),pp=getProsthesisCashPercent(r);
  {const chk=x=>{const g=[];(x.am||[x.per]).forEach(v=>{const l=g[g.length-1];if(l&&l[0]===v)l[1]++;else g.push([v,1])});return g.length===1?`هر چک ${formatNumber(g[0][0])}`:g.map(([v,k])=>k>1?`${formatNumber(k)} چک هر کدام ${formatNumber(v)}`:`یک چک ${formatNumber(v)}`).join(' و ')};
  if(S&&discOn(r)){const d=discPct(r);out.surg=`۱۰۰٪ نقد با ${formatNumber(d)}٪ تخفیف: ${formatNumber(S-planCashDisc(r,S))} (به جای ${formatNumber(S)})`}
  else if(S){if(p.opt==='1'){const n=parseNumber(p.n1),x=splitPay(S,getSurgeryCashFractionOrAmount(r),n,r);out.surg=`${formatNumber(ps)}٪ نقد: ${formatNumber(x.c)}`+(n&&x.rest?` · مانده در ${formatNumber(n)} فقره چک به فواصل یک‌ماهه، ${chk(x)}`:x.rest?` · مانده: ${formatNumber(x.rest)}`:'')}
    else{const m=parseNumber(p.m2),x=splitPay(S,getSurgeryCashFractionOrAmount(r),1,r);out.surg=`${formatNumber(ps)}٪ نقد: ${formatNumber(x.c)}`+(x.rest?` · مانده در یک فقره چک ${formatNumber(x.rest)}`:'')+(m?` برای ${formatNumber(m)} ماه بعد از تاریخ جراحی`:'')}}
  if(T.pros){const n=getProsthesisChequeCount(r)||1,x=splitPay(T.pros,getProsthesisCashFractionOrAmount(r),n,r);out.pros=`${formatNumber(pp)}٪ نقد: ${formatNumber(x.c)}`+(n&&x.rest?` · مانده در ${formatNumber(n)} فقره چک به فواصل یک‌ماهه، ${chk(x)}`:x.rest?` · مانده: ${formatNumber(x.rest)}`:'')}}
  let o=out;
  try { if (isPartialCashOption(rIn)) { const T = calcPlanTotals(rIn), b = brand || getEffectiveBrand(rIn), S = T.surg[b] || 0, P = T.pros || 0, C = calcPartialCashAmount(rIn, S, P); o = { surg: `${formatNumber(getPartialCashPercent(rIn))}٪ کل طرح نقد قبل از جراحی: ${formatNumber(C)}`, pros: `مانده ${formatNumber(Math.max(0, S + P - C))} نقد روز قالب‌گیری (بدون چک)` } } } catch (e) { }
  try{if(isPartialCashOption(rIn)){const T=calcPlanTotals(rIn),b=brand||getEffectiveBrand(rIn),S=T.surg[b]||0,P=T.pros||0,C=calcAgreedSurgeryCash(rIn,S);if(hasOwnProsthesisTerms(rIn))return {surg:S?`${formatNumber(getPartialCashPercent(rIn))}٪ پارت جراحی نقد: ${formatNumber(C)} · مانده ${formatNumber(S-C)} بدون چک، روز قالب‌گیری`:'',pros:out.pros};return {surg:`${formatNumber(getPartialCashPercent(rIn))}٪ پارت جراحی نقد قبل از جراحی: ${formatNumber(C)}`,pros:buildNoChequeBalanceText(S,P,C)}}}catch(e){}return o}
function isSectionUsed(r,x){const s=r.s[x.id];return !!(getSectionQuantity(s,x)||teethSel(s)||(x.cnt&&(parseNumber(s.jc.U)||parseNumber(s.jc.L)))||s.text||(x.items&&x.items.some(it=>itemQty(s,it))))}
