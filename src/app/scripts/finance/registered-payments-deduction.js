/* ---------- re-confirm shows what is already registered ---------- */
/* a paper file with a new confirmed plan (data.fx4c): the money of its old course paid that course, not the new plan, as the server counted it (splitMoneyBeforeNewPlan). s, p = its 'arc' payments up to the
   value of the course, by part; of = of each payment the site received before the plan the amount that was for the old course (bal.oldOf; bal.oldSite in all); back = given back before the plan (bal.rfOld) */
function paperCoursePaid(j,P){const d=(j&&j.data)||{},a=d.arc,b=(j&&j.bal)||{},of=b.oldOf||{};if(!a||!d.fx4c||a.vt==null)return {s:0,p:0,of,back:0};
  const sum=f=>P.filter(p=>p.kind==='arc'&&p.st==='ok'&&f(p)).reduce((t,p)=>t+(Number(p.amount)||0),0),cap=Math.min(Number(a.vt)||0,sum(()=>true)+Math.min(0,Number(b.oldSite)||0)),s=Math.min(cap,sum(p=>p.part!=='p'));
  return {s,p:Math.min(cap-s,sum(p=>p.part==='p')),of,back:Number(b.rfOld)||0}}
/* what the file holds for each part {s, p}, counted as the server's balance does (calculatePatientBalance): paid = received (a joint part of a cheque in hand too),
   less the refunds paid back; live = cheques in hand or cashed; bnc = bounced; chq = the part has a cheque in any of these states. A bounced cheque or
   joint part is neither received nor registered. need = the part's price by the plan */
function registeredByPart(j){const q=paymentSheet._o3,need=q?{s:q.S,p:q.P}:paymentSheet._o.need,X={s:{paid:0,live:0,bnc:0,chq:0,n:0},p:{paid:0,live:0,bnc:0,chq:0,n:0}},P=(j.pays||[]).filter(p=>p.st!=='del'),pc=paperCoursePaid(j,P);
  P.forEach(p=>{const x=X[p.part==='p'?'p':'s'],a=(Number(p.amount)||0)-(pc.of[p.id]||0);if(pc.of[p.id]&&!a)return/* all of it paid the old course */;if(p.kind==='chq')x.chq=1;if(p.st==='bounce')x.bnc+=a;else if(p.kind==='chq'){x.live+=a;x.n++}else x.paid+=a});X.s.paid-=pc.s+pc.back;X.p.paid-=pc.p;
  /* a refund of a cost taken off the account (healing given back, surgery cheaper than the plan, a waived amount; less what the surgery cost more than the plan) was never part of what the plan asks for: only the rest comes
     off what was received, first off the part paid too much, then off the prosthesis part (the surgery part is paid first). The cash discount after surgery is taken off the plan by the sheet itself */
  const b=j.bal||{},d5=Number((((j.surg||{}).m52d)||{}).amt)||0;let left=Math.max(0,(j.refunds||[]).filter(r=>r.st==='paid').reduce((a,r)=>a+(Number(r.amount)||0),0)-pc.back-Math.max(0,(Number(b.waived)||0)-d5-(Number(b.diff)||0)+(Number(b.hlBack)||0)));
  const off=(x,m)=>{const v=Math.min(left,Math.max(0,x.paid),Math.max(0,m));x.paid-=v;left-=v};off(X.s,X.s.paid+X.s.live-(need.s-d5));off(X.p,X.p.paid+X.p.live-need.p);off(X.p,left);off(X.s,left);return X}
/* a bounced cheque of a part whose plan cheques are not offered again: what of it is still owed (nothing once it was replaced by cash or another cheque) */
function bouncedChequeOwed(k){const x=paymentSheet&&paymentSheet.reg&&paymentSheet.reg[k],o=paymentSheet&&paymentSheet._o;if(!x||!o||!x.chq||!(x.bnc>0))return 0;const cash=k==='p'?o.cashP:o.cashS,b=(paymentSheet._j||{}).bal;
  return Math.max(0,Math.min(x.bnc,Math.max(0,o.need[k]-x.paid-x.live)-Math.max(0,cash-x.paid),b?Math.max(0,Number(b.rest)||0):Infinity))}
/* the cash still to be received for a part */
const partCashLeft=k=>Math.max(0,((k==='p'?paymentSheet._o.cashP:paymentSheet._o.cashS)||0)-((k==='p'?paymentSheet.paidP:paymentSheet.paidS)||0))+bouncedChequeOwed(k);
/* owner, 2026-12-24: what is still owed of a part, with the work done in the surgery (server bal.part) less what is registered for it (c.ahead: money registered for the surgery part that paid the prosthesis part, before the surgery cost more; c.held: money was given back, what of each part is still here, cheques too); null when the server did not say. A second delivery not paid yet (bal.sesOwed less bal.sesPaid) is asked for with the prosthesis part, also when that part received more than it costs */
function partStillOwed(k){const b=((paymentSheet&&paymentSheet._j)||{}).bal,c=b&&b.part,X=paymentSheet&&paymentSheet.reg;if(!c||!X||b.hold||b.lost)return null;const rest=Math.max(0,Number(b.rest)||0),ahead=Number(c.ahead)||0,again=Math.min(rest,Math.max(0,(Number(b.sesOwed)||0)-(Number(b.sesPaid)||0))),left=(cost,k,ah)=>Math.max(0,c.held?cost-c.held[k]:cost+ah-X[k].paid-X[k].live),s=Math.min(rest-again,left(c.S+(Number(b.othOpen)||0),'s',ahead));
  return k==='p'?Math.min(rest-s,again+left(c.P-again,'p',-ahead)):s}
/* the sheet asks for what is still owed of the part (partStillOwed), not for the terms of the plan: after the surgery, and in any file with an owed second delivery of the final crown
   (server bal.sesOwed) — a file for the prosthesis only has no surgery, and the terms of the plan do not know that amount */
const sheetAsksStillOwed=()=>(!!paymentSheet.after||Number(((paymentSheet._j||{}).bal||{}).sesOwed)>0)&&partStillOwed('s')!==null;
async function loadRegisteredPaymentsIntoSheet(){
  const id=paymentSheet&&paymentSheet.id;if(paymentSheet)paymentSheet._o={cash:paymentSheet.cash,cashS:paymentSheet.cashS,cashP:paymentSheet.cashP,chq:(paymentSheet.chq||[]).slice()};
  if(paymentSheet){const q=k=>paymentSheet._o.chq.filter(c=>c.part===k).reduce((a,c)=>a+c.amount,0);paymentSheet._o.need={s:(paymentSheet.cashS||0)+q('s'),p:(paymentSheet.cashP||0)+q('p')}}
  await deductRegisteredPayments();
  await addPaymentPartButtons(id);
  chooseUnpaidParts();
  try{syncCashDiscountButton()}catch(e){console.error('m50b',e)}
  try{await openSurgeryPartSettlementSheet()}catch(e){console.error('m52a',e)}
  chooseBothPartsWhenSurgeryUnpaid()}
/* cash received for a part pays that part: first its cash, then its own cheques from the last one back; only what is more than the whole part counts for the
   other part. What paid a second delivery of the final crown (server bal.sesPaid) is money of neither part of the plan, nor is
   what paid surgery work beyond the plan (server bal.part: the more it costs, S less S0, without what of it is still due): the plan's cheques stay whole. Sets paymentSheet.got (what counts for each part) and _o.chq (the cheques still to ask for, new rows: the plan's own stay as they are).
   Returns the sum taken off the cheques */
function countReceivedByPart(X,j){const o=paymentSheet._o,q=paymentSheet._o3,need=q?{s:q.S,p:q.P}:o.need,ses=Number((j.bal||{}).sesPaid)||0,sesP=Math.min(ses,Math.max(0,X.p.paid)),c=(j.bal||{}).part,s0=X.s.paid-(ses-sesP),more=c?Math.max(0,Math.min(s0,c.S-c.S0-(Number(c.due)||0))):0,paid={s:s0-more,p:X.p.paid-sesP},over=k=>Math.max(0,paid[k]-need[k]),got={...paid};
  [['s','p'],['p','s']].forEach(([a,b])=>{const v=Math.min(over(a),Math.max(0,need[b]-paid[b]));got[a]-=v;got[b]+=v});
  const L=o.chq.map(c=>({...c}));let cut=0;[['s',o.cashS],['p',o.cashP]].forEach(([k,cash])=>{let ex=Math.max(0,got[k]-(cash||0));for(let i=L.length-1;i>=0&&ex>0;i--)if(L[i].part===k){const d=Math.min(ex,L[i].amount);L[i].amount-=d;ex-=d;cut+=d}});
  paymentSheet.got=got;o.chq=L.filter(c=>c.amount>0);return cut}
/* cash and cheques already in the file are taken off what the sheet asks for */
async function deductRegisteredPayments(){const id=paymentSheet&&paymentSheet.id;if(!id)return;try{const j=await api('get',{id});if(!paymentSheet||paymentSheet.id!==id)return;
  /* any row of the file, a deleted or refunded one too, keeps its id: this sheet's payments and cheques are new ones */
  if((j.pays||[]).length)paymentSheet.again=1;paymentSheet.hasChq=(j.pays||[]).some(p=>p.kind==='chq');
  const X=registeredByPart(j),cash=X.s.paid+X.p.paid,cq=X.s.chq||X.p.chq,cn=X.s.n+X.p.n,bn=X.s.bnc+X.p.bnc;if(!cash&&!cq)return;
  paymentSheet.rcash=Math.max(0,paymentSheet.cash-cash);const ci=$('pc_cash');if(ci)ci.value=paymentSheet.rcash?formatNumber(paymentSheet.rcash):'۰';if(cq){paymentSheet.chq=[];renderPaymentSheet()}else{const cut=countReceivedByPart(X,j);if(cut){paymentSheet.chq=paymentSheet._o.chq.slice();paymentSheet.exDep=cut;renderPaymentSheet()}}
  let n=$('pcPrev');if(!n){n=document.createElement('div');n.id='pcPrev';$('pcList').before(n)}n.className='msg warn';
  n.innerHTML=`برای این بیمار قبلاً ثبت شده: نقد/کارت <b>${formatNumber(cash)}</b> تومان${cn?` و ${formatNumber(cn)} چک (${formatNumber(X.s.live+X.p.live)} تومان)`:''}. فقط مانده پیشنهاد شد${paymentSheet.exDep?`؛ ${formatNumber(paymentSheet.exDep)} تومانِ بیش از نقدِ طرح از مبلغ چک‌ها کم شد`:''}${cq?'؛ چک‌های ثبت‌شده دوباره پیشنهاد نمی‌شوند (اصلاح آن‌ها در «پرداخت‌ها»ی پرونده)':''}.${cq&&Number((j.bal||{}).rest)>0?' برای مانده، مبلغ نقد را بنویسید یا «افزودن چک» را بزنید.':''}${bn>0?` چک برگشتی (<b>${formatNumber(bn)}</b> تومان) دریافت‌شده حساب نشده؛ هرچه از آن جایگزین نشده در مانده‌ی نقد است (برای چک جایگزین: «افزودن چک»).`:''}`}catch(e){}}
