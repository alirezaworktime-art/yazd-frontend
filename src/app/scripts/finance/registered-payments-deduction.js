/* ---------- re-confirm shows what is already registered ---------- */
/* a paper file with a new confirmed plan (data.fx4c): its 'arc' payments up to the value of the paper course paid that course, not the new plan (as the server does); by part: {s, p} */
function paperCoursePaid(j,P){const d=(j&&j.data)||{},a=d.arc;if(!a||!d.fx4c||a.vt==null)return {s:0,p:0};const vt=Number(a.vt)||0,sum=f=>P.filter(p=>p.kind==='arc'&&p.st==='ok'&&f(p)).reduce((t,p)=>t+(Number(p.amount)||0),0),s=Math.min(vt,sum(p=>p.part!=='p'));return {s,p:Math.min(vt-s,sum(p=>p.part==='p'))}}
/* what the file holds for each part {s, p}, counted as the server's balance does (calculatePatientBalance): paid = received (a joint part of a cheque in hand too),
   less the refunds paid back; live = cheques in hand or cashed; bnc = bounced; chq = the part has a cheque in any of these states; over = what of the prosthesis part was recorded for the surgery part, above its cost. A bounced cheque or
   joint part is neither received nor registered. need = the part's price by the plan */
function registeredByPart(j){const q=paymentSheet._o3,need=q?{s:q.S,p:q.P}:paymentSheet._o.need,X={s:{paid:0,live:0,bnc:0,chq:0,n:0},p:{paid:0,live:0,bnc:0,chq:0,n:0}},P=(j.pays||[]).filter(p=>p.st!=='del'),pc=paperCoursePaid(j,P);
  P.forEach(p=>{const x=X[p.part==='p'?'p':'s'],a=Number(p.amount)||0;if(p.kind==='chq')x.chq=1;if(p.st==='bounce')x.bnc+=a;else if(p.kind==='chq'){x.live+=a;x.n++}else x.paid+=a});X.s.paid-=pc.s;X.p.paid-=pc.p;
  /* money given back that a bounced cheque left unpaid (bal.short): the parts are counted as if it were there, and at the end it is asked for with the surgery part */
  const short=Number((j.bal||{}).short)||0;X.s.paid+=short;
  /* a refund of a cost taken off the account (healing given back, surgery cheaper than the plan, a waived amount; less what the surgery cost more than the plan) was never part of what the plan asks for: only the rest comes
     off what was received, first off the part paid too much, then off the prosthesis part (the surgery part is paid first). The cash discount after surgery is taken off the plan by the sheet itself */
  const b=j.bal||{},d5=Number((((j.surg||{}).m52d)||{}).amt)||0;let left=Math.max(0,(j.refunds||[]).filter(r=>r.st==='paid').reduce((a,r)=>a+(Number(r.amount)||0),0)-Math.max(0,(Number(b.waived)||0)-d5-(Number(b.diff)||0)+(Number(b.hlBack)||0)));
  const off=(x,m)=>{const v=Math.min(left,Math.max(0,x.paid),Math.max(0,m));x.paid-=v;left-=v};off(X.s,X.s.paid+X.s.live-(need.s-d5));off(X.p,X.p.paid+X.p.live-need.p);off(X.p,left);off(X.s,left);
  /* as the server splits it: what paid the rest of an old paper course is not of the plan; surgery money above the whole surgery part is of the prosthesis part */
  const take=v=>{const a=Math.min(v,Math.max(0,X.s.paid)),l=Math.min(v-a,X.s.live);X.s.paid-=a;X.s.live-=l;return [a,l]};take(Number(b.paperAhead)||0);
  const [a,l]=take(Math.max(0,Number((b.split||{}).over)||0));X.p.paid+=a;X.p.live+=l;X.over={paid:a,live:l};X.s.paid-=short;return X}
/* a bounced cheque of a part whose plan cheques are not offered again: what of it is still owed (nothing once it was replaced by cash or another cheque) */
function bouncedChequeOwed(k){const x=paymentSheet&&paymentSheet.reg&&paymentSheet.reg[k],o=paymentSheet&&paymentSheet._o;if(!x||!o||!x.chq||!(x.bnc>0))return 0;const cash=k==='p'?o.cashP:o.cashS,b=(paymentSheet._j||{}).bal;
  return Math.max(0,Math.min(x.bnc,Math.max(0,o.need[k]-x.paid-x.live)-Math.max(0,cash-x.paid),b?Math.max(0,Number(b.rest)||0):Infinity))}
/* the cash still to be received for a part */
const partCashLeft=k=>Math.max(0,((k==='p'?paymentSheet._o.cashP:paymentSheet._o.cashS)||0)-((k==='p'?paymentSheet.paidP:paymentSheet.paidS)||0))+bouncedChequeOwed(k);
/* owner, 2026-12-24: what is still owed of a part, with the work done in the surgery (server bal.part) less what is registered for it (c.ahead: money registered for the surgery part that paid the prosthesis part, before the surgery cost more); null when the server did not say */
function partStillOwed(k){const b=((paymentSheet&&paymentSheet._j)||{}).bal,c=b&&b.part,X=paymentSheet&&paymentSheet.reg;if(!c||!X||b.hold||b.lost)return null;const rest=Math.max(0,Number(b.rest)||0);
  if(Number(b.short)>0&&b.split){const o=Math.min(rest,Math.max(0,b.split.sRest));return k==='p'?Math.min(rest-o,Math.max(0,b.split.pRest)):o} /* money given back and not covered any more: what the server says is owed */
  const ahead=Number(c.ahead)||0,left=(cost,x)=>Math.max(0,cost-x.paid-x.live),s=Math.min(rest,left(c.S+(Number(b.othOpen)||0)+ahead,X.s));
  return k==='p'?Math.min(rest-s,left(c.P-ahead,X.p)):s}
async function loadRegisteredPaymentsIntoSheet(){
  const q=paymentSheet,id=q&&q.id,open=()=>paymentSheet===q;if(!q)return;
  showSheetReading('busy');
  const read=await deductRegisteredPayments();if(!open())return;if(!read)return showSheetReading('failed');
  await addPaymentPartButtons(id);if(!open())return;if(!q.part)return showSheetReading('failed');
  chooseUnpaidParts();
  try{syncCashDiscountButton()}catch(e){console.error('m50b',e)}
  try{await openSurgeryPartSettlementSheet()}catch(e){console.error('m52a',e)}
  if(!open())return;chooseBothPartsWhenSurgeryUnpaid();
  if(q.wantPros){q.wantPros=0;if(isSheetProsthesisDue())selectPaymentPart('p');else if((getSheetSplit()||{}).P>0&&!q.prosOpen)openProsthesisAdvance(true)}
  showSheetReading('')}
/* reception: until the file has been read the sheet knows neither what was received before nor whether the prosthesis part is due: nothing is typed, printed or recorded from it (st: busy, failed, '' = read) */
function showSheetReading(st){const box=$('pcRead');if(!box||currentRole==='consultant')return;const on=!!st;
  ['pcSave','pcPrint','pc_cash'].forEach(k=>{const e=$(k);if(e)e.disabled=on});['pcList','pcMore'].forEach(k=>{const e=$(k);if(e)e.inert=on});
  box.hidden=!on;box.className=st==='failed'?'banner':'note';
  box.innerHTML=st==='failed'?'پرونده‌ی بیمار خوانده نشد؛ تا خوانده نشود چیزی ثبت نمی‌شود. <button class="btn sm" type="button" id="pcReadAgain">تلاش دوباره</button>':on?'در حال خواندن پرونده‌ی بیمار…':''}
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#pcReadAgain');if(!t||!paymentSheet)return;loadRegisteredPaymentsIntoSheet();if(currentRole==='staff')loadPaymentSheetFile(paymentSheet.id)});});
/* cash received for a part above its agreed cash (and above what the work done costs more than the plan) comes off the plan's cheques of the same part, from the last one back (a part with registered cheques is not offered its cheques again).
   Gives back what came off, by part {s, p}; the cheques of the plan stay as they are in _o.plan */
function takeExtraCashOffCheques(X,c){const o=paymentSheet._o,plan=o.plan||(o.plan=o.chq);const off={s:0,p:0},left={s:0,p:0};['s','p'].forEach(k=>{if(!X[k].chq)left[k]=Math.max(0,X[k].paid-((k==='p'?o.cashP:o.cashS)||0)-(c?Math.max(0,k==='p'?c.P-c.P0:c.S-c.S0):0))});
  o.chq=plan.slice().reverse().map(c=>{const d=Math.min(left[c.part],c.amount);left[c.part]-=d;off[c.part]+=d;return Object.assign({},c,{amount:c.amount-d})}).filter(c=>c.amount>0).reverse();return off}
/* cash and cheques already in the file are taken off what the sheet asks for; false = the file could not be read */
async function deductRegisteredPayments(){const q=paymentSheet,id=q&&q.id;if(!id)return false;let j;try{j=await api('get',{id})}catch(e){return false}if(!j||!j.data)return false;if(paymentSheet!==q)return true;q._j=j;try{
  /* any row of the file, a deleted or refunded one too, keeps its id: this sheet's payments and cheques are new ones */
  if((j.pays||[]).length)paymentSheet.again=1;paymentSheet.hasChq=(j.pays||[]).some(p=>p.kind==='chq');
  /* before the impression only the money of the surgery part is named and taken off (owner, 2026-12-27) */
  const X=registeredByPart(j),two=!!(((j.bal||{}).split)||{}).due||!(paymentSheet._o.need.s>0),of=k=>X.s[k]+(two?X.p[k]:0),cash=of('paid'),cq=of('chq');
  const off=takeExtraCashOffCheques(two?X:{s:X.s,p:{paid:0}},(j.bal||{}).part);if(two)q.cash=q._o.cash;q.chq=q._o.chq.filter(c=>two||c.part!=='p'); /* the plan's terms, of both parts once the prosthesis part is due */
  if(!cash&&!cq)return true;
  paymentSheet.rcash=Math.max(0,paymentSheet.cash-cash);const ci=$('pc_cash');if(ci)ci.value=paymentSheet.rcash?formatNumber(paymentSheet.rcash):'۰';if(cq)paymentSheet.chq=[];renderPaymentSheet();
  q.registered={X,j,two,off};showRegisteredNote(q.part)}catch(e){console.error('registered payments',e);return false}return true}
/* what the file holds already, for the part that is chosen, each part apart, as it was recorded (the surgery money that went to the prosthesis part is named): from the impression on (two) the note follows the choice */
function showRegisteredNote(k){const R=paymentSheet&&paymentSheet.registered,list=$('pcList');if(!R||!list)return;const {X,j,two,off}=R,b=j.bal||{},x=b.split||{},parts=!two||k==='s'?['s']:k==='p'?['p']:['s','p'],L=parts.filter(p=>X[p].paid||X[p].chq);
  let n=$('pcPrev');if(!n){n=document.createElement('div');n.id='pcPrev';list.before(n)}n.className='msg warn';n.hidden=!L.length;
  n.innerHTML=L.map(p=>{const q=p==='p'?-1:1,v={paid:X[p].paid+q*X.over.paid,live:X[p].live+q*X.over.live,n:X[p].n},over=X.over.paid+X.over.live,cq=X[p].chq,bn=X[p].bnc,left=(p==='p'?x.pRest:x.sRest);return `برای پارت ${SHEET_PART_NAMES[p]} این بیمار قبلاً ثبت شده: نقد/کارت <b>${formatNumber(v.paid)}</b> تومان${v.n?` و ${formatNumber(v.n)} چک (${formatNumber(v.live)} تومان)`:''}${over>0?p==='p'?`، به‌علاوه‌ی ${formatNumber(over)} تومان از پول پارت جراحی`:`؛ ${formatNumber(over)} تومان بیشتر از پارت جراحی است و به حساب پروتز است`:''}. فقط مانده پیشنهاد شد${off[p]?`؛ ${formatNumber(off[p])} تومانِ بیش از نقدِ طرح از مبلغ چک‌ها کم شد`:''}${cq?'؛ چک‌های ثبت‌شده دوباره پیشنهاد نمی‌شوند (اصلاح آن‌ها در «پرداخت‌ها»ی پرونده)':''}.${cq&&Number(left===undefined?b.rest:left)>0?' برای مانده، مبلغ نقد را بنویسید یا «افزودن چک» را بزنید.':''}${bn>0?` چک برگشتی (<b>${formatNumber(bn)}</b> تومان) دریافت‌شده حساب نشده؛ هرچه از آن جایگزین نشده در مانده‌ی نقد است (برای چک جایگزین: «افزودن چک»).`:''}`}).join('<br>')}
