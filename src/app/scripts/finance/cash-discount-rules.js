/* ---------- fin2: تخفیف نقدی، ثبت نقد و چک بعد از ثبت نهایی، طرح‌های نامحدود، چک‌های سررسید ---------- */
const DISC_DEF=5;
function discPct(r){const p=r.pay||{};const v=p.disc===undefined||String(p.disc).trim()===''?DISC_DEF:Math.min(100,Math.max(0,parseNumber(p.disc)));return v}
/* cl15 #9 (owner, 2026-12-12): the cash discount is for the surgery part only, when the surgery part is 100% cash; the prosthesis part never gets it
   and its own terms do not matter. discAmt is always taken from the surgery part (callers pass S, never S+P). */
function discOn(r){try{return discPct(r)>0&&getSurgeryCashPercent(r)>=100}catch(e){return false}}
const discAmt=(r,T)=>discOn(r)?roundToMillion(T*discPct(r)/100):0;
/* td4 (owner, 2026-12-21): the healing deposit never gets the cash discount: it is paid in full and given back in full. The discount base of a plan's
   surgery part S leaves out the ticked healing it holds (plan/implant-only-healing.js planHealingInTotal); planCashDisc = the plan's cash discount */
const cashDiscBase=(r,S)=>{let h=0;try{if(!(typeof guideDiscountSwitch!=='undefined'&&guideDiscountSwitch.off))h=planHealingInTotal(r)}catch(e){}return Math.max(0,(Number(S)||0)-h)};
const planCashDisc=(r,S)=>discAmt(r,cashDiscBase(r,S));
/* cheques and cash that follow from the plan's payment terms (same split as the patient-file cheque sheet) */
/* M6: a remainder with an empty cheque count is one cheque everywhere (text, schedule, suggestions) */
const fillBlankChequeCounts=r=>{try{const p=(r&&r.pay)||null;if(!p)return r;const z=v=>v===undefined||v===null||String(v).trim()===''||parseNumber(v)===0;if(!z(p.n1)&&!z(p.n3))return r;return Object.assign({},r,{pay:Object.assign({},p,{n1:z(p.n1)?'1':p.n1,n3:z(p.n3)?'1':p.n3})})}catch(e){return r}};
/* calcCashAndCheques: fin2 base + fix7d M6 (a blank cheque count is one cheque: fillBlankChequeCounts) + pl10 (option 3, whole plan) + o3s (option 3: pct% of the
   surgery part in cash before surgery, no cheques), in that order. */
function calcCashAndCheques(r0){const r=fillBlankChequeCounts(r0),pv=getPlanView(r,1),T=calcPlanTotals(pv),b=getEffectiveBrand(r),S=T.surg[b]||0,P=T.pros||0,p=r.pay||{},out=[];
  if(S){if(p.opt==='1'){const n=parseNumber(p.n1);if(n){const x=splitPay(S,getSurgeryCashFractionOrAmount(r),n);for(let i=0;i<n;i++)if(x.am[i]>0)out.push({part:'s',amount:x.am[i]})}}else{const x=splitPay(S,getSurgeryCashFractionOrAmount(r),1);if(x.rest)out.push({part:'s',amount:x.rest})}}
  if(P){const n=parseNumber(p.n3);if(n){const x=splitPay(P,getProsthesisCashFractionOrAmount(r),n);for(let i=0;i<n;i++)if(x.am[i]>0)out.push({part:'p',amount:x.am[i]})}}
  const cS=splitPay(S,getSurgeryCashFractionOrAmount(r),1).c,cP=splitPay(P,getProsthesisCashFractionOrAmount(r),1).c,disc=discOn(r)?planCashDisc(r,S):0;
  let o={S,P,cash:cS+cP-disc,cashS:cS-disc,cashP:cP,disc,chq:out};
  /* pl10 (consultant/pl10-duplicate-alarm-national-id.js): option 3 = pct% of the whole plan; o3s below replaces it, but pl10 alone still applies
     while o3s's script is not loaded yet (or if it throws) — exactly as the old layers */
  try { if (isPartialCashOption(r0)) { const C = calcPartialCashAmount(r0, o.S, o.P), all = o.S + o.P, cash = hasSurgerySessions(r0.id) ? all : C, cS = Math.min(o.S, cash); o = Object.assign({}, o, { cash, cashS: cS, cashP: cash - cS, disc: 0, chq: [] }) } } catch (e) { }
  try{if(isPartialCashOption(r0)){const C=Math.min(o.S,calcAgreedSurgeryCash(r0,o.S));return Object.assign({},o,{cash:C,cashS:C,cashP:0,disc:0,chq:[]})}}catch(e){}return o}
