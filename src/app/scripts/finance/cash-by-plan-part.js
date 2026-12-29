/* option 3 («۷۰٪ نقد، بقیه روز قالب‌گیری»): here because the form is priced while the later scripts are still loading */
const isPartialCashOption = r => !!(r && r.pay && String(r.pay.opt) === '3');
const getPartialCashPercent = r => { const v = Number(toEnglishDigits(String((r && r.pay && r.pay.c3) || '')).replace(/[^\d.]/g, '')); return v > 0 && v <= 100 ? v : 70 };
const calcPartialCashAmount = (r, S, P) => roundPlanAmount(r, (S + P) * getPartialCashPercent(r) / 100, 1e5);
/* owner, 2026-11-27: option 3 = the agreed % (default 70) of the SURGERY part as cash before surgery; the rest (rest of the surgery part +
   prosthesis) has no cheque and is paid any time, any amount, until the impression day */
const calcAgreedSurgeryCash=(r,S)=>r&&r.pay&&r.pay.noDisc&&isSeventyCashChosen(r.pay)?Math.round((Number(S)||0)*0.7)/* chosen by reception now: to the toman, in an earlier plan too */:roundPlanAmount(r,(Number(S)||0)*getPartialCashPercent(r)/100,1e5);
/* owner, 2026-12-29: the rest of the surgery part and the prosthesis part are never one amount: each is named with its own */
const buildSurgeryRestText=(r,S,C)=>S-C>0?`${formatNumber(100-Math.round(getPartialCashPercent(r)))}٪ باقی‌مانده‌ی پارت جراحی: ${formatNumber(S-C)} بدون چک، هر زمان و هر مبلغ تا روز قالب‌گیری`:'';
const buildSeventyCashText=(r,S,C)=>S>0?[`${formatNumber(getPartialCashPercent(r))}٪ پارت جراحی نقد قبل از جراحی: ${formatNumber(C)}`,buildSurgeryRestText(r,S,C)].filter(Boolean).join(' · '):'';
const buildProsthesisAtImpressionText=P=>P>0?`${formatNumber(P)} بدون چک، جدا از پارت جراحی، روز قالب‌گیری پرداخت می‌شود`:'';

/* ---------- جمع نقد دریافتی + تاریخ اولین چک در فرم مشاور؛ استرداد به بیمار از راه حسابداری ---------- */
/* option 3 has no typed cash (a confirmation stores none); an amount kept there by an earlier choice of the brand or plan is its % of the whole plan */
const cashTot=r=>{if(isPartialCashOption(r))return null;const p=(r&&r.pay)||{};const v=String(p.cash===undefined||p.cash===null?'':p.cash).trim();if(v==='')return null;const C=parseNumber(v);/* the discounted total typed = 100% cash */try{const S=getSurgeryPartTotal(r),G=S+getProsthesisPartTotal(r),d=discPct(r),dS=roundCashDiscount(r,cashDiscBase(r,S)*d/100);if(d>0&&S>0&&C<G&&C>=S-dS)return Math.min(G,C+dS)}catch(e){}return C};/* cash that covers the surgery part after its discount */
const getSurgeryPartTotal=r=>{try{const T=calcPlanTotals(r);return T.surg[getEffectiveBrand(r)]||0}catch(e){return 0}};
const getProsthesisPartTotal=r=>{try{return calcPlanTotals(r).pros||0}catch(e){return 0}};
/* the cash is taken from the surgery part first; what is left goes to the prosthesis part */
function cashParts(r){const C=cashTot(r);if(C===null)return null;const S=getSurgeryPartTotal(r),P=getProsthesisPartTotal(r),cS=Math.min(S,C),cP=Math.min(P,Math.max(0,C-cS));return {C,S,P,cS,cP,extra:Math.max(0,C-cS-cP)}}
const getSurgeryCashFractionOrAmount=r=>{const c=cashParts(r);if(!c)return getSurgeryCashPercent(r)/100;return c.cS<=1?0:c.cS};
const getProsthesisCashFractionOrAmount=r0=>{const r=prosthesisTerms(r0),c=cashParts(r);if(!c)return getProsthesisCashPercent(r0)/100;return c.cP<=1?0:c.cP};
function listChequeDueDates(r,n){const iso=parseJalaliDate(((r&&r.pay)||{}).chq1||'');if(!iso)return [];const out=[];for(let i=0;i<n;i++)out.push(addJalaliMonths(iso,i));return out}
/* the note under the cash box: 100% cash with discount; option 3 has no note */
function cashNoteRender(){const el=$('cashNote');try{if(planForm&&planForm.pay&&String(planForm.pay.opt)==='3'){if(el)el.innerHTML='';return}}catch(e){}if(!el)return;const cp=cashParts(planForm),p=planForm.pay||{},L=[];
  if(cp){L.push(`نقد ${formatNumber(cp.C)} تومان: پارت جراحی ${formatNumber(cp.cS)} (${formatNumber(getSurgeryCashPercent(planForm))}٪)${cp.P?' · پارت پروتز '+formatNumber(cp.cP)+' ('+formatNumber(getProsthesisCashPercent(planForm))+'٪)':''}${cp.extra?' · <b>'+formatNumber(cp.extra)+' تومان بیشتر از جمع طرح</b>':''}`);
    const a=$('p_cs'),b=$('p_cp');if(a){a.value=String(Math.round(getSurgeryCashPercent(planForm)));markInvalidAmountInput(a,false)}if(b){b.value=String(Math.round(getProsthesisCashPercent(planForm)));markInvalidAmountInput(b,false)}}
  const iso=parseJalaliDate(p.chq1||'');if(String(p.chq1||'').trim()&&!iso)L.push('<b>تاریخ اولین چک درست نیست (مثال: ۱۴۰۵/۰۹/۰۱).</b>');
  else if(iso){try{const c=calcCashAndCheques(planForm),n=c.chq.length;if(n){const D=listChequeDueDates(planForm,n);L.push(`سررسید ${formatNumber(n)} چک: `+D.map((d,i)=>`${formatJalaliDay(d)} (${formatNumber(c.chq[i].amount)})`).join('، '))}}catch(e){}}
  el.innerHTML=L.join('<br>');el.hidden=!L.length;
  try{const p=planForm.pay||{},raw=String(p.cash==null?'':p.cash).trim();
  if(raw!==''&&discOn(planForm)){const C=parseNumber(raw),net=planTotal(planForm),G=getSurgeryPartTotal(planForm)+getProsthesisPartTotal(planForm),ex=C-net;el.hidden=false;el.innerHTML='نقد '+formatNumber(C)+' تومان = <b>پارت جراحی ۱۰۰٪ نقد با '+formatNumber(discPct(planForm))+'٪ تخفیف</b> (جمع طرح '+formatNumber(G)+' تومان، با تخفیف '+formatNumber(net)+' تومان)'+(ex>0?' · <b>'+formatNumber(ex)+' تومان بیشتر از جمع با تخفیف</b>':'')}}catch(e){}}
function buildChequeDatesText(r){try{const iso=parseJalaliDate(((r&&r.pay)||{}).chq1||'');if(!iso)return '';const n=calcCashAndCheques(r).chq.length;if(!n)return '';return 'سررسید چک‌ها: '+listChequeDueDates(r,n).map(d=>formatJalaliDay(d)).join('، ')}catch(e){return ''}}

/* parts stored at confirm = what the signed texts ask for */
function splitSurgeryProsthesisPaid(r,S0,P0,T){try{if(discOn(r)){const S=Math.max(0,S0-planCashDisc(r,S0));return {S,P:Math.max(0,T-S)}}}catch(e){}return {S:S0+P0>0?Math.round(S0*T/(S0+P0)):0,P:S0+P0>0?T-Math.round(S0*T/(S0+P0)):0}}
