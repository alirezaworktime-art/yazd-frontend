/* ---------- flow4: re-confirm shows what is already registered ---------- */
/* a paper file with a new confirmed plan (data.fx4c): its 'arc' payments up to the value of the paper course paid that course, not the new plan (as patient-balance.js
   fx4Short on the server); by part: {s, p} */
function paperCoursePaid(j,P){const d=(j&&j.data)||{},a=d.arc;if(!a||!d.fx4c||a.vt==null)return {s:0,p:0};const vt=Number(a.vt)||0,sum=f=>P.filter(p=>p.kind==='arc'&&p.st==='ok'&&f(p)).reduce((t,p)=>t+(Number(p.amount)||0),0),s=Math.min(vt,sum(p=>p.part!=='p'));return {s,p:Math.min(vt-s,sum(p=>p.part==='p'))}}
async function pcPrevLoad__0(){const id=PC&&PC.id;if(!id)return;try{const j=await api('get',{id});if(!PC||PC.id!==id)return;
  const P=(j.pays||[]).filter(p=>p.st!=='del'),pc=paperCoursePaid(j,P),cash=P.filter(p=>p.kind!=='chq').reduce((a,p)=>a+(Number(p.amount)||0),0)-pc.s-pc.p,cq=P.filter(p=>p.kind==='chq');PC.hasChq=(j.pays||[]).some(p=>p.kind==='chq');if(pc.s+pc.p)PC.again=1;if(!cash&&!cq.length)return;
  PC.again=1;PC.rcash=Math.max(0,PC.cash-cash);const ci=$('pc_cash');if(ci)ci.value=PC.rcash?fa(PC.rcash):'۰';if(cq.length){PC.chq=[];pcRender()}else if(cash>PC.cash){let ex=cash-PC.cash;for(let i=PC.chq.length-1;i>=0&&ex>0;i--){const d=Math.min(ex,PC.chq[i].amount);PC.chq[i].amount-=d;ex-=d}PC.chq=PC.chq.filter(c=>c.amount>0);PC.exDep=cash-PC.cash;pcRender()}
  let n=$('pcPrev');if(!n){n=document.createElement('div');n.id='pcPrev';$('pcList').before(n)}n.className='msg warn';
  n.innerHTML=`برای این بیمار قبلاً ثبت شده: نقد/کارت <b>${fa(cash)}</b> تومان${cq.length?` و ${fa(cq.length)} چک (${fa(cq.reduce((a,p)=>a+(Number(p.amount)||0),0))} تومان)`:''}. فقط مانده‌ی نقد پیشنهاد شد${PC.exDep?`؛ ${fa(PC.exDep)} تومانِ بیش از نقدِ طرح از مبلغ چک‌ها کم شد`:''}${cq.length?'؛ چک تازه ساخته نمی‌شود — اگر مبلغ چک‌ها عوض شده، در «پرداخت‌ها»ی پرونده اصلاح کنید':''}.`}catch(e){}}
/* pcPrevLoad layer 1 (was app/scripts/finance/reception-surgery-only-buttons.js) */
async function pcPrevLoad__1() { const id = PC && PC.id; if (PC) PC._o = { cash: PC.cash, cashS: PC.cashS, cashP: PC.cashP, chq: (PC.chq || []).slice() }; await pcPrevLoad__0.apply(this, arguments); try { if (!PC || PC.id !== id) return;
  let j = PL10_GET[id]; if (!j) { j = await api('get', { id }); if (!PC || PC.id !== id) return } PC._j = j; /* td3 #12: the owed-now answer caps the surgery part's cash */
  const P = (j.pays || []).filter(p => p.st !== 'del'), pc = paperCoursePaid(j, P); PC.paidS = P.filter(p => p.kind !== 'chq' && p.part !== 'p').reduce((a, p) => a + (Number(p.amount) || 0), 0) - pc.s; PC.paidP = P.filter(p => p.kind !== 'chq' && p.part === 'p').reduce((a, p) => a + (Number(p.amount) || 0), 0) - pc.p; PC.cqParts = {}; P.filter(p => p.kind === 'chq').forEach(p => { PC.cqParts[p.part === 'p' ? 'p' : 's'] = 1 });
  const sh = $('pcSheet'); if (!sh || $('pl11Pt')) return; const h3 = sh.querySelector('h3'); if (!h3) return;
  h3.insertAdjacentHTML('afterend', '<div class="seg pl11pt" id="pl11Pt" role="group" aria-label="کدام پارت"><button type="button" data-pl11pt="s">پارت جراحی</button><button type="button" data-pl11pt="p">پارت پروتز</button><button type="button" data-pl11pt="b">هر دو</button></div><p class="note" id="pl11Note"></p>');
  selectPaymentPart(((j.surg || {}).sessions || []).length ? 'p' : 's') } catch (e) { } }
/* pcPrevLoad layer 2 (was app/scripts/finance/surgery-cost-generator.js) */
async function pcPrevLoad__2() { const r = await pcPrevLoad__1.apply(this, arguments); try { if (PC && PC._o && PC.part === 'p') { const o = PC._o, cq = PC.cqParts || {}, sum = p => (o.chq || []).filter(c => c.part === p).reduce((a, c) => a + c.amount, 0);
  const rs = Math.max(0, (o.cashS || 0) - (PC.paidS || 0)) + (cq.s ? 0 : sum('s')), rp = Math.max(0, (o.cashP || 0) - (PC.paidP || 0)) + (cq.p ? 0 : sum('p')); if (rs > 0) selectPaymentPart(rp > 0 ? 'b' : 's') } } catch (e) { } return r }
/* pcPrevLoad layer 3 (was app/scripts/finance/cash-discount-settlement.js) */
async function pcPrevLoad__3() { const r = await pcPrevLoad__2.apply(this, arguments); try { syncCashDiscountButton() } catch (e) { console.error('m50b', e) } return r }
/* pcPrevLoad layer 4 (was app/scripts/finance/surgery-part-settlement-sheet.js) */
async function pcPrevLoad__4() { const r = await pcPrevLoad__3.apply(this, arguments); try { await openSurgeryPartSettlementSheet() } catch (e) { console.error('m52a', e) } return r }
/* pcPrevLoad layer 5 (was app/scripts/finance/remaining-surgery-part-display.js) */
async function pcPrevLoad() { const r = await pcPrevLoad__4.apply(this, arguments); try { const q = PC && PC._o3; if (q && PC.part === 'p' && q.S - (PC.paidS || 0) > 0) selectPaymentPart('b') } catch (e) { } return r }
