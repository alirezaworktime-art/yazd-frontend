/* ---------- تخفیف نقدی، ثبت نقد و چک بعد از ثبت نهایی، طرح‌های نامحدود، چک‌های سررسید ---------- */
const DISC_DEF=5;
function discPct(r){const p=r.pay||{};const v=p.disc===undefined||String(p.disc).trim()===''?DISC_DEF:Math.min(100,Math.max(0,parseNumber(p.disc)));return v}
/* owner, 2026-12-12: the cash discount is for the surgery part only, when the surgery part is 100% cash; the prosthesis part never gets it
   and its own terms do not matter. discAmt is always taken from the surgery part (callers pass S, never S+P). */
function discOn(r){try{return discPct(r)>0&&getSurgeryCashPercent(r)>=100}catch(e){return false}}
const discAmt=(r,T)=>discOn(r)?roundCashDiscount(r,T*discPct(r)/100):0;
/* owner, 2026-12-21: the healing deposit never gets the cash discount: it is paid in full and given back in full. The discount base of a plan's
   surgery part S leaves out the ticked healing it holds (planHealingInTotal, plan/plan-healing-amount.js); planCashDisc = the plan's cash discount */
const cashDiscBase=(r,S)=>{let h=0;try{if(!(typeof guideDiscountSwitch!=='undefined'&&guideDiscountSwitch.off))h=planHealingInTotal(r)}catch(e){}return Math.max(0,(Number(S)||0)-h)};
const planCashDisc=(r,S)=>discAmt(r,cashDiscBase(r,S));
/* what the surgery part of a plan view costs before its cash discount, the discount and what is paid: shown with the same words to the consultant, at reception and in
   the patient file (null: no cash discount) */
function surgeryCashDiscountParts(v){try{const S=calcPlanTotals(v).surg[getEffectiveBrand(v)]||0,disc=planCashDisc(v,S);return disc>0?{gross:S,disc,pct:discPct(v),net:S-disc}:null}catch(e){return null}}
/* the same for a patient's file j (r: its record), next to what the file owes: gross − disc = net, net + pros + other = the cost of the file. Once the surgery is over they
   are those of the work recorded (done), not of the plan; «نقد جراحی با تخفیف» given after the surgery day (surg.m52d) is its cash discount too. other: forgiven money,
   other services, returned healing, … null: no cash discount, or the figures of this page do not explain the recorded amount */
function fileCashDiscountParts(j,r){try{const sg=j.surg||{},b=j.bal||{},T=Number(j.total)||0,diff=Number(sg.diff)||0,c=sg.m52d,L=(sg.sessions||[]).filter(Boolean),actual=Number(sg.actual)||0;if(b.lost)return null;
  const out=(x,pros,done)=>{const other=getPaymentSummary(j).total-x.net-pros;return Object.assign({},x,{pros,done,other:Math.abs(other)>1?other:0})};
  const done=!!sg.finished&&sg.actual!=null&&L.length>0&&Math.abs(T+diff-actual)<=1;
  if(c&&Number(c.amt)>0){const p=splitPlanTotalByPart(j),P=done?Math.min(actual,sg.prs!=null?Number(sg.prs)||0:sessionsProsthesisShare(r,L)):p.P,G=done?actual-P:p.S;return out({gross:G,disc:Number(c.amt),pct:Number(c.pct)||DISC_DEF,net:G-Number(c.amt)},P,done)}
  if(done){const a=surgActual(r,L),n=surgeryNetAfterCashDiscount(r,a),P=surgeryProsthesisShare(r,surgActual.pr);if(a>n&&Math.abs(n-actual)<=1)return out({gross:a-P,disc:a-n,pct:discPct(r),net:n-P},P,true);if(diff)return null}
  const v=getPlanView(r,1),D=surgeryCashDiscountParts(v),P=calcPlanTotals(v).pros||0;return D&&Math.abs(D.net+P-T)<=1?out(D,P,false):null}catch(e){console.error('cash discount of the file',e);return null}}
const SURGERY_WORK_DONE_LABEL='کار انجام‌شده',OTHER_COST_CHANGES_LABEL='سایر تغییرات هزینه',SURGERY_COST_LABEL='هزینه‌ی پارت جراحی',SURGERY_PAYABLE_LABEL='پارت جراحی — قابل پرداخت',PLAN_PAYABLE_LABEL='کل هزینه پس از تخفیف',cashDiscountLabel=pct=>`تخفیف پرداخت نقدی ${formatNumber(pct)}٪`;
/* the server does not price plans: for an earlier plan whose stored amounts do not tell the cost before the discount (queue: discAsk) the page of reception or the
   consultant works it out and sends it; the server checks it against the stored total (answerPlansBeforeDiscount) */
const discountAsksSent=new Set();
async function pricePlansBeforeDiscount(ids){for(const id of ids){if(discountAsksSent.has(id))continue;discountAsksSent.add(id);
  try{const j=await api('get',{id},{prio:'bg'}),d=j.data||{},r=fromDoc(id,d),v=getPlanView(r,1),T=calcPlanTotals(v),exact=Object.assign({},r,{pay:Object.assign({},r.pay,{discExact:1})}),q=Array.isArray(d.q7t)&&d.q7t.length?d.q7t:null;
    await api('discGross',{id,v:d._v||'',S:T.surg[getEffectiveBrand(v)]||0,P:T.pros||0,...(q?{q7t:q.length>1?calcProposedPlanTotals(exact):[planBrandAmounts(exact,exact.s,Object.keys((q[0]&&q[0].t)||{}))]}:{}),...PLAN_TOTAL_MARK},{prio:'bg'})}catch(e){setTimeout(()=>discountAsksSent.delete(id),60000)}}}
/* cheques and cash that follow from the plan's payment terms (same split as the patient-file cheque sheet) */
/* a remainder with an empty cheque count is one cheque everywhere (text, schedule, suggestions) */
const fillBlankChequeCounts=r=>{try{const p=(r&&r.pay)||null;if(!p)return r;const z=v=>v===undefined||v===null||String(v).trim()===''||parseNumber(v)===0;if(!z(p.n1)&&!z(p.n3))return r;return Object.assign({},r,{pay:Object.assign({},p,{n1:z(p.n1)?'1':p.n1,n3:z(p.n3)?'1':p.n3})})}catch(e){return r}};
/* cash and cheques of a plan: a blank cheque count is one cheque (fillBlankChequeCounts); option 3 = pct% of the surgery part in cash before surgery, no cheques */
function calcCashAndCheques(r0){const r=fillBlankChequeCounts(r0),pv=getPlanView(r,1),T=calcPlanTotals(pv),b=getEffectiveBrand(r),S=T.surg[b]||0,P=T.pros||0,p=r.pay||{},out=[];
  if(S){if(p.opt==='1'){const n=parseNumber(p.n1);if(n){const x=splitPay(S,getSurgeryCashFractionOrAmount(r),n,r);for(let i=0;i<n;i++)if(x.am[i]>0)out.push({part:'s',amount:x.am[i]})}}else{const x=splitPay(S,getSurgeryCashFractionOrAmount(r),1,r);if(x.rest)out.push({part:'s',amount:x.rest})}}
  if(P){const n=getProsthesisChequeCount(r)||1,x=splitPay(P,getProsthesisCashFractionOrAmount(r),n,r);for(let i=0;i<n;i++)if(x.am[i]>0)out.push({part:'p',amount:x.am[i]})}
  const cS=splitPay(S,getSurgeryCashFractionOrAmount(r),1,r).c,cP=splitPay(P,getProsthesisCashFractionOrAmount(r),1,r).c,disc=discOn(r)?planCashDisc(r,S):0;
  let o={S,P,cash:cS+cP-disc,cashS:cS-disc,cashP:cP,disc,chq:out};
  /* pct% of the whole plan: used only while the rule of the surgery part (below) is not loaded yet or fails */
  try { if (isPartialCashOption(r0)) { const C = calcPartialCashAmount(r0, o.S, o.P), all = o.S + o.P, cash = hasSurgerySessions(r0.id) ? all : C, cS = Math.min(o.S, cash); o = Object.assign({}, o, { cash, cashS: cS, cashP: cash - cS, disc: 0, chq: [] }) } } catch (e) { }
  try{if(isPartialCashOption(r0)){const C=Math.min(o.S,calcAgreedSurgeryCash(r0,o.S));if(hasOwnProsthesisTerms(r0))return Object.assign({},o,{cash:C+cP,cashS:C,cashP:cP,disc:0,chq:out.filter(x=>x.part==='p')});return Object.assign({},o,{cash:C,cashS:C,cashP:0,disc:0,chq:[]})}}catch(e){}return o}
