/* ---------- flow4: re-confirm shows what is already registered ---------- */
/* a paper file with a new confirmed plan (data.fx4c): its 'arc' payments up to the value of the paper course paid that course, not the new plan (as patient-balance.js
   fx4Short on the server); by part: {s, p} */
function paperCoursePaid(j,P){const d=(j&&j.data)||{},a=d.arc;if(!a||!d.fx4c||a.vt==null)return {s:0,p:0};const vt=Number(a.vt)||0,sum=f=>P.filter(p=>p.kind==='arc'&&p.st==='ok'&&f(p)).reduce((t,p)=>t+(Number(p.amount)||0),0),s=Math.min(vt,sum(p=>p.part!=='p'));return {s,p:Math.min(vt-s,sum(p=>p.part==='p'))}}
/* what the file holds for each part {s, p}, counted as the server's balance does (fx4BalCalc): paid = received (a joint part of a cheque in hand too),
   less the refunds paid back; live = cheques in hand or cashed; bnc = bounced; chq = the part has a cheque in any of these states. A bounced cheque or
   joint part is neither received nor registered. need = the part's price by the plan */
function registeredByPart(j){const q=PC._o3,need=q?{s:q.S,p:q.P}:PC._o.need,X={s:{paid:0,live:0,bnc:0,chq:0,n:0},p:{paid:0,live:0,bnc:0,chq:0,n:0}},P=(j.pays||[]).filter(p=>p.st!=='del'),pc=paperCoursePaid(j,P);
  P.forEach(p=>{const x=X[p.part==='p'?'p':'s'],a=Number(p.amount)||0;if(p.kind==='chq')x.chq=1;if(p.st==='bounce')x.bnc+=a;else if(p.kind==='chq'){x.live+=a;x.n++}else x.paid+=a});X.s.paid-=pc.s;X.p.paid-=pc.p;
  /* a refund of a cost taken off the account (healing given back, surgery cheaper than the plan, a waived amount; less what the surgery cost more than the plan) was never part of what the plan asks for: only the rest comes
     off what was received, first off the part paid too much, then off the prosthesis part (the surgery part is paid first). The cash discount after surgery is taken off the plan by the sheet itself */
  const b=j.bal||{},d5=Number((((j.surg||{}).m52d)||{}).amt)||0;let left=Math.max(0,(j.refunds||[]).filter(r=>r.st==='paid').reduce((a,r)=>a+(Number(r.amount)||0),0)-Math.max(0,(Number(b.waived)||0)-d5-(Number(b.diff)||0)+(Number(b.hlBack)||0)));
  const off=(x,m)=>{const v=Math.min(left,Math.max(0,x.paid),Math.max(0,m));x.paid-=v;left-=v};off(X.s,X.s.paid+X.s.live-(need.s-d5));off(X.p,X.p.paid+X.p.live-need.p);off(X.p,left);off(X.s,left);return X}
/* a bounced cheque of a part whose plan cheques are not offered again: what of it is still owed (nothing once it was replaced by cash or another cheque) */
function bouncedChequeOwed(k){const x=PC&&PC.reg&&PC.reg[k],o=PC&&PC._o;if(!x||!o||!x.chq||!(x.bnc>0))return 0;const cash=k==='p'?o.cashP:o.cashS,b=(PC._j||{}).bal;
  return Math.max(0,Math.min(x.bnc,Math.max(0,o.need[k]-x.paid-x.live)-Math.max(0,cash-x.paid),b?Math.max(0,Number(b.rest)||0):Infinity))}
/* the cash still to be received for a part */
const partCashLeft=k=>Math.max(0,((k==='p'?PC._o.cashP:PC._o.cashS)||0)-((k==='p'?PC.paidP:PC.paidS)||0))+bouncedChequeOwed(k);
async function pcPrevLoad__0(){const id=PC&&PC.id;if(!id)return;try{const j=await api('get',{id});if(!PC||PC.id!==id)return;
  /* any row of the file, a deleted or refunded one too, keeps its id: this sheet's payments and cheques are new ones */
  if((j.pays||[]).length)PC.again=1;PC.hasChq=(j.pays||[]).some(p=>p.kind==='chq');
  const X=registeredByPart(j),cash=X.s.paid+X.p.paid,cq=X.s.chq||X.p.chq,cn=X.s.n+X.p.n,bn=X.s.bnc+X.p.bnc;if(!cash&&!cq)return;
  PC.rcash=Math.max(0,PC.cash-cash);const ci=$('pc_cash');if(ci)ci.value=PC.rcash?fa(PC.rcash):'۰';if(cq){PC.chq=[];pcRender()}else if(cash>PC.cash){let ex=cash-PC.cash;for(let i=PC.chq.length-1;i>=0&&ex>0;i--){const d=Math.min(ex,PC.chq[i].amount);PC.chq[i].amount-=d;ex-=d}PC.chq=PC.chq.filter(c=>c.amount>0);PC.exDep=cash-PC.cash;pcRender()}
  let n=$('pcPrev');if(!n){n=document.createElement('div');n.id='pcPrev';$('pcList').before(n)}n.className='msg warn';
  n.innerHTML=`برای این بیمار قبلاً ثبت شده: نقد/کارت <b>${fa(cash)}</b> تومان${cn?` و ${fa(cn)} چک (${fa(X.s.live+X.p.live)} تومان)`:''}. فقط مانده‌ی نقد پیشنهاد شد${PC.exDep?`؛ ${fa(PC.exDep)} تومانِ بیش از نقدِ طرح از مبلغ چک‌ها کم شد`:''}${cq?'؛ چک تازه ساخته نمی‌شود — اگر مبلغ چک‌ها عوض شده، در «پرداخت‌ها»ی پرونده اصلاح کنید':''}.${bn>0?` چک برگشتی (<b>${fa(bn)}</b> تومان) دریافت‌شده حساب نشده؛ هرچه از آن جایگزین نشده در مانده‌ی نقد است (برای چک جایگزین: «افزودن چک»).`:''}`}catch(e){}}
/* pcPrevLoad layer 1 (was app/scripts/finance/reception-surgery-only-buttons.js) */
async function pcPrevLoad__1() { const id = PC && PC.id; if (PC) PC._o = { cash: PC.cash, cashS: PC.cashS, cashP: PC.cashP, chq: (PC.chq || []).slice() }; if (PC) { const q = k => PC._o.chq.filter(c => c.part === k).reduce((a, c) => a + c.amount, 0); PC._o.need = { s: (PC.cashS || 0) + q('s'), p: (PC.cashP || 0) + q('p') } } await pcPrevLoad__0.apply(this, arguments); try { if (!PC || PC.id !== id) return;
  let j = PL10_GET[id]; if (!j) { j = await api('get', { id }); if (!PC || PC.id !== id) return } PC._j = j; /* td3 #12: the owed-now answer caps the surgery part's cash */
  const X = PC.reg = registeredByPart(j); PC.paidS = X.s.paid; PC.paidP = X.p.paid; PC.cqParts = {}; ['s', 'p'].forEach(k => { if (X[k].chq) PC.cqParts[k] = 1 });
  const sh = $('pcSheet'); if (!sh || $('pl11Pt')) return; const h3 = sh.querySelector('h3'); if (!h3) return;
  h3.insertAdjacentHTML('afterend', '<div class="seg pl11pt" id="pl11Pt" role="group" aria-label="کدام پارت"><button type="button" data-pl11pt="s">پارت جراحی</button><button type="button" data-pl11pt="p">پارت پروتز</button><button type="button" data-pl11pt="b">هر دو</button></div><p class="note" id="pl11Note"></p>');
  selectPaymentPart(((j.surg || {}).sessions || []).length ? 'p' : 's') } catch (e) { } }
/* pcPrevLoad layer 2 (was app/scripts/finance/surgery-cost-generator.js) */
async function pcPrevLoad__2() { const r = await pcPrevLoad__1.apply(this, arguments); try { if (PC && PC._o && PC.part === 'p') { const o = PC._o, cq = PC.cqParts || {}, sum = p => (o.chq || []).filter(c => c.part === p).reduce((a, c) => a + c.amount, 0);
  const rs = partCashLeft('s') + (cq.s ? 0 : sum('s')), rp = partCashLeft('p') + (cq.p ? 0 : sum('p')); if (rs > 0) selectPaymentPart(rp > 0 ? 'b' : 's') } } catch (e) { } return r }
/* pcPrevLoad layer 3 (was app/scripts/finance/cash-discount-settlement.js) */
async function pcPrevLoad__3() { const r = await pcPrevLoad__2.apply(this, arguments); try { syncCashDiscountButton() } catch (e) { console.error('m50b', e) } return r }
/* pcPrevLoad layer 4 (was app/scripts/finance/surgery-part-settlement-sheet.js) */
async function pcPrevLoad__4() { const r = await pcPrevLoad__3.apply(this, arguments); try { await openSurgeryPartSettlementSheet() } catch (e) { console.error('m52a', e) } return r }
/* pcPrevLoad layer 5 (was app/scripts/finance/remaining-surgery-part-display.js) */
async function pcPrevLoad() { const r = await pcPrevLoad__4.apply(this, arguments); try { const q = PC && PC._o3; if (q && PC.part === 'p' && q.S - (PC.paidS || 0) > 0) selectPaymentPart('b') } catch (e) { } return r }
