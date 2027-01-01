const BANK_NAMES=['ملی','ملت','صادرات','تجارت','سپه','رفاه','کشاورزی','مسکن','پاسارگاد','پارسیان','سامان','اقتصاد نوین','شهر','آینده','دی','سینا','قرض‌الحسنه رسالت','سایر'];
let paymentSheet=null;
/* the sheet «دریافت نقد و چک‌ها» after the final confirmation (reception: «تعیین تکلیف مالی») */
function openPostConfirm(snap){
  if(!sendPostConfirmElsewhere(snap)){
    if(!hasStashedPlanDraft(snap))openCollectionSheet(snap);
    addAccountAndChequeFields();
    fillSheetFromPlanPayment(snap)}
  setDefaultFirstChequeDate(snap);
  showCollectionSheetMoneyWords();
  try{mountPaymentModeChips(snap)}catch(e){console.error('m50b',e)}
  try{mountGeneralDiscountBox(snap)}catch(e){console.error('general discount',e)}
  try{if(paymentSheet&&snap&&paymentSheet.id===snap.id)paymentSheet.m52r=snap}catch(e){}
  rememberAgreedPercentAmounts(snap);
  loadMoneyRequestsForSheet()}
/* the recorded deposit of the file as it was read for the sheet: «فقط بیعانه» sends it, the server refuses a second «بیعانه» when it has changed since */
const getRecordedDeposit=id=>((fetchedPlansById[id]||{}).deposit||{}).recorded;
/* the plan's own terms, both parts: the sheet starts with the surgery part (what it shows is what it records); the prosthesis part comes from here once the file was read and it is due */
function planTermsOfSheet(c){const q=k=>c.chq.filter(x=>x.part===k).reduce((a,x)=>a+x.amount,0);return {cash:c.cash,cashS:c.cashS,cashP:c.cashP,chq:c.chq.slice(),need:{s:(c.cashS||0)+q('s'),p:(c.cashP||0)+q('p')}}}
function openCollectionSheet(snap){if(!snap||!snap.id)return;const c=calcCashAndCheques(snap),Q=c.S>0?c.chq.filter(x=>x.part!=='p'):c.chq,cash=c.S>0?c.cashS:c.cash;/* the surgery part only (owner, 2026-12-27) */paymentSheet={id:snap.id,name:(snap.h||{}).name||'',cash,cashS:c.cashS,cashP:c.S>0?0:c.cashP,chq:Q,_o:planTermsOfSheet(c),first:(snap.pay||{}).chq1||'',bank:getRememberedBank()||BANK_NAMES[0],rcash:cash,printed:false,k:Date.now().toString(36),depositSeen:getRecordedDeposit(snap.id)};
  const s=createSheet('pcSheet',`<h3>دریافت نقد و چک‌ها · ${esc(paymentSheet.name)}</h3><p class="note">${c.disc?`۱۰۰٪ نقد با ${formatNumber(discPct(snap))}٪ تخفیف (${formatNumber(c.disc)} تومان). `:''}نقد مورد انتظار${c.S>0?' پارت جراحی':''}: <b>${formatNumber(cash)}</b> تومان${Q.length?` · ${formatNumber(Q.length)} چک ماهانه به مبلغ ${formatNumber(Q.reduce((a,x)=>a+x.amount,0))} تومان`:''}</p>
    <div class="fields"><label class="f">نقد دریافتی امروز (تومان)<input id="pc_cash" inputmode="numeric" value="${formatNumber(cash)}" class="price"></label>${c.chq.length?`<label class="f">تاریخ اولین چک<input id="pc_first" inputmode="numeric" placeholder="۱۴۰۵/۰۹/۰۱" value="${esc(paymentSheet.first)}"></label><label class="f">بانک${buildBankSelectHtml('id="pc_bank"',paymentSheet.bank)}</label>`:''}</div>
    <div class="f" style="margin-top:8px"><span>مبلغ نقد با کدام کارتخوان دریافت شد؟</span><div id="pcPos">${buildCardReaderChipsHtml('pcpos',paymentSheet.via,{cash:1})}</div></div><div id="pcMore"></div>
    <div id="pcList"></div><div id="pcPros" class="pcpros" hidden></div><div id="pcRead" aria-live="polite" hidden></div><div class="msg" id="pcMsg"></div>
    <div class="btns" style="flex-wrap:wrap"><button class="btn" type="button" id="pcSave">ثبت دریافت‌ها در پرونده</button>${c.chq.length?'<button class="btn ghost" type="button" id="pcPrint">🖨 چاپ چک‌ها</button>':''}<button class="btn ghost" type="button" id="pcClose">بعداً</button></div>`);
  drawExtraCash('pc');renderPaymentSheet();s.hidden=false;loadRegisteredPaymentsIntoSheet();ensurePos().then(()=>{if(paymentSheet&&$('pcPos'))$('pcPos').innerHTML=buildCardReaderChipsHtml('pcpos',paymentSheet.via,{cash:1});drawExtraCash('pc')})}
/* a plan version kept aside (the file was changed meanwhile) is settled first: the sheet does not open */
function hasStashedPlanDraft(snap){try{return !!(snap&&snap.id&&getStashedPlanDraft(snap.id))}catch(e){return false}}
/* the account of a card transfer, the payee of the cheques; the consultant takes only a deposit */
function addAccountAndChequeFields(){try{if(paymentSheet){paymentSheet.acct='';paymentSheet.xnote='';paymentSheet.payee='';
  const pp=$('pcPos');if(pp&&!document.querySelector('[data-fin1w="pcacct"]'))pp.insertAdjacentHTML('afterend',buildTransferAccountHtml('pcacct',paymentSheet.via==='xfer',''));
  const pl=$('pcList');if(pl&&paymentSheet.chq&&paymentSheet.chq.length&&!$('fin1PcChq'))pl.insertAdjacentHTML('beforebegin',`<div id="fin1PcChq">${buildChequePayeeHtml('pc',paymentSheet)}</div>`);
  if(currentRole==='consultant'){setDepositOnlyMode(true);const c=$('fin1PcChq');if(c)c.hidden=true;
    const m=$('pcMsg');if(m){m.className='msg';m.textContent='مبلغ بیعانه و روش دریافت را مشخص کنید، بعد «ثبت بیعانه» را بزنید. بقیه‌ی پول را پذیرش دریافت می‌کند.'}}}}catch(e){}}
/* reception: the title «تعیین تکلیف مالی»; the others start from what the consultant wrote in the payment terms */
function fillSheetFromPlanPayment(snap) { try { if (paymentSheet && $('pcSheet') && !$('pcSheet').hidden) { const h = $('pcSheet').querySelector('h3');
      if (currentRole === 'staff') { if (h) h.textContent = 'تعیین تکلیف مالی · ' + paymentSheet.name }
      else { const p = (snap && snap.pay) || {}, a = parseNumber(p.rcv); if (a > 0 && (p.rk === 'dep' || p.rk === 'cash')) { if (p.rk === 'dep') setDepositOnlyMode(true); else paymentSheet.rcash = a; const ci = $('pc_cash'); if (ci) ci.value = formatNumber(a); if (p.mt === 'cash' || p.mt === 'xfer') { paymentSheet.via = p.mt; const pp = $('pcPos'); if (pp) pp.innerHTML = buildCardReaderChipsHtml('pcpos', paymentSheet.via, { cash: 1 }) } } } } } catch (e) { } }
/* true = the sheet is not opened now: the consultant's deposit is only queued; a brand chosen later is asked first */
function sendPostConfirmElsewhere(snap) {
  /* only the first confirm queues the deposit (snap._dep1st); a later reopen never sends it again */
  if (currentRole === 'consultant' && Date.now() - remainderPaymentClickedAt > 20000) { if (snap && snap._dep1st) enqueueConsultationDeposit(snap); return true }
  if (snap && snap.brand === 'ref' && snap.pay && snap.pay.blater && (currentRole === 'staff' || currentRole === 'consultant')) { openPatientBrandSheet(snap); return true }
  return false }
/* the first cheque is due a month from today; «نقد + یک چک» with a month: that many months after the surgery (done, else booked, else today), only for the surgery part k */
function findFirstChequeDay(k) { const next = addJalaliMonths(getTehranDayIso(), 1), p = paymentSheet.oneCheque; if (!p || k !== 's') return formatJalaliDay(next); const j = fetchedPlansById[paymentSheet.id] || {}, days = ((j.surg || {}).sessions || []).filter(s => s && !s.arc && s.at).map(s => getTehranDay(s.at)).filter(Boolean).sort(), booked = (j.appts || []).filter(a => a.kind === 'surg' && a.st !== 'cancel' && a.day >= getTehranDayIso()).map(a => a.day).sort(), due = addJalaliMonths(days.pop() || booked[0] || getTehranDayIso(), p);
  return formatJalaliDay(due > getTehranDayIso() ? due : next) }
/* the file was read, or another part was chosen: the date the sheet itself proposed follows, a typed one stays */
function updateFirstChequeDay(k) { if (!paymentSheet || !paymentSheet.firstAuto || paymentSheet.first !== paymentSheet.firstAuto) return; paymentSheet.first = paymentSheet.firstAuto = findFirstChequeDay(k); const i = $('pc_first'); if (i) i.value = paymentSheet.first }
/* opened for the prosthesis part, that part is chosen */
function setDefaultFirstChequeDate(snap) { try { const pay = (snap && snap.pay) || {}; if (paymentSheet) paymentSheet.oneCheque = String(pay.opt) === '2' ? parseNumber(pay.m2) : 0;
  if (paymentSheet && !paymentSheet.first && paymentSheet._o.chq.length) { paymentSheet.first = paymentSheet.firstAuto = findFirstChequeDay(paymentSheet._o.need.s > 0 ? 's' : 'p'); const i = $('pc_first'); if (i) i.value = paymentSheet.first; renderPaymentSheet() }
  if (paymentSheet && Date.now() - prosthesisPaymentClickedAt < 4000) { prosthesisPaymentClickedAt = 0; paymentSheet.wantPros = 1 /* chosen once the file is read (loadRegisteredPaymentsIntoSheet) */ } } catch (e) { } }
function showCollectionSheetMoneyWords(){try{setTimeout(()=>{showMoneyWordsHint($('pc_cash'));document.querySelectorAll('#pcSheet [data-m12a]').forEach(showMoneyWordsHint)},60)}catch(e){}}
/* the consultant's cost requests of this patient, for reception */
function loadMoneyRequestsForSheet() { try { if (paymentSheet) { paymentSheet.cts = {}; arrangePaymentSheet(); if (currentRole === 'staff' && !paymentSheet.dep) loadPaymentSheetFile(paymentSheet.id) } } catch (e) { console.error('rcm1 open', e) } }
/* payment option 3: the plan's parts and agreed percent, for the unpaid surgery part */
function rememberAgreedPercentAmounts(snap) { try { if (paymentSheet && snap && isPartialCashOption(snap)) { const c = calcCashAndCheques(snap); paymentSheet._o3 = { S: Number(c.S) || 0, P: Number(c.P) || 0, C: Number(c.cashS) || 0, ownP: hasOwnProsthesisTerms(snap) /* the prosthesis part has its own cash and cheques */, pct: getPartialCashPercent(snap) } } } catch (e) { } }

/* the cheques of the sheet, with the edited amounts and due dates (paymentSheet.m12) */
function listSheetCheques(){const iso=parseJalaliDate(paymentSheet.first||''),R=paymentSheet.chq.map((x,i)=>Object.assign({},x,{due:iso?addJalaliMonths(iso,i):'',i}));
  try{const st=getChequeEditorState();if(!st)return R;if(!st.L)st.L=R.map(x=>({o:x,part:x.part||'s',amount:Number(x.amount)||0,dt:'',man:false}));const iso0=parseJalaliDate(paymentSheet.first||'');
  return st.L.map((x,i)=>Object.assign({},x.o,{part:x.part,amount:x.amount,add:x.add,due:x.man?(parseJalaliDate(x.dt)||''):(iso0?addJalaliMonths(iso0,i):''),i}))}catch(e){return R}}
function renderPaymentSheet(){renderSheetCheques();showMoneyWordsHint($('pc_cash'))/* the amount in words follows the amount left after what the file holds */;try{arrangePaymentSheet()}catch(e){console.error('rcm1 layout',e)}}
/* the cheques of the sheet: number, editable amount and due date, add / remove, total check */
function renderSheetCheques() { const R = listSheetCheques(), PN = { s: 'جراحی', p: 'پروتز' }; paymentSheet.nos = paymentSheet.nos || {}; $('pcList').innerHTML = R.length ? `<table class="cqt"><thead><tr><th>#</th><th>بخش</th><th>مبلغ (تومان)</th><th>سررسید</th><th>شماره چک *</th></tr></thead><tbody>${R.map((x, i) => `<tr><td>${formatNumber(i + 1)}</td><td>${PN[x.part]}</td><td><b>${formatNumber(x.amount)}</b></td><td>${x.due ? esc(formatJalaliDay(x.due)) : '—'}</td><td><input class="id1no" data-pcno="${i}" inputmode="numeric" value="${esc(paymentSheet.nos[i] || '')}" aria-label="شماره چک ${formatNumber(i + 1)}"></td></tr>`).join('')}</tbody></table>` : '';
  try { const st = getChequeEditorState(), box = $('pcList'); if (!st || !box) return; const R = listSheetCheques(), tb = box.querySelector('table.cqt'), need = (paymentSheet._o || {}).need || {}, bp = ((paymentSheet._j || {}).bal || {}).part || {}, twoParts = (need.s > 0 || bp.S > 0) && (need.p > 0 || bp.P > 0) && (isSheetProsthesisDue() || paymentSheet.prosOpen);
  if (tb) { const hr = tb.querySelector('thead tr'); if (hr && !hr.querySelector('.m12h')) hr.insertAdjacentHTML('beforeend', '<th class="m12h"></th>');
    tb.querySelectorAll('tbody tr').forEach((tr, i) => { const x = R[i]; if (!x) return; const td = tr.children; if (td[1] && (twoParts || st.L.some(y => y.part !== st.L[0].part))) td[1].innerHTML = `<select class="chqpart" data-chequepart="${i}" aria-label="بخش چک ${formatNumber(i + 1)}">${['s', 'p'].map(k => `<option value="${k}"${x.part === k ? ' selected' : ''}>${PN[k]}</option>`).join('')}</select>`;
      if (td[2]) td[2].innerHTML = `<input class="price m12a" data-m12a="${i}" inputmode="numeric" value="${formatNumber(x.amount)}" aria-label="مبلغ چک ${formatNumber(i + 1)}">`;
      if (td[3]) td[3].innerHTML = `<input class="m12d" data-m12d="${i}" inputmode="numeric" placeholder="۱۴۰۵/۰۹/۰۱" value="${x.due ? esc(formatJalaliDay(x.due)) : esc(st.L[i].dt || '')}" aria-label="سررسید چک ${formatNumber(i + 1)}">`;
      tr.insertAdjacentHTML('beforeend', `<td><button type="button" class="btn sm ghost m12x" data-m12x="${i}" title="حذف این چک">✕</button></td>`) }) }
  if (st.L.length) { try { if (!$('pc_first')) { const f = $('pcSheet').querySelector('.fields'); if (f) f.insertAdjacentHTML('beforeend', `<label class="f">تاریخ اولین چک<input id="pc_first" inputmode="numeric" placeholder="۱۴۰۵/۰۹/۰۱" value="${esc(paymentSheet.first || '')}"></label><label class="f">بانک${buildBankSelectHtml('id="pc_bank"', paymentSheet.bank)}</label>`) }
    if (!$('fin1PcChq') && currentRole !== 'consultant') box.insertAdjacentHTML('beforebegin', `<div id="fin1PcChq">${buildChequePayeeHtml('pc', paymentSheet)}</div>`) } catch (e) { } }
  const parts = [...new Set(st.L.map(x => x.part))]; ['s', 'p'].forEach(k => { if ((paymentSheet.part === 'b' || paymentSheet.part === k) && !parts.includes(k) && bouncedChequeOwed(k)) parts.push(k) }) /* a bounced cheque is replaced on its own part */; if (!parts.length) parts.push(paymentSheet.part === 'p' ? 'p' : 's'); if (paymentSheet.prosOpen && !parts.includes('p')) parts.push('p'); if (paymentSheet.prosOpen && !parts.includes('s')) parts.unshift('s');
  box.insertAdjacentHTML('beforeend', `<div class="btns m12add">${parts.map(p => `<button type="button" class="btn sm ghost" data-m12add="${p}">+ افزودن چک${parts.length > 1 ? ' ' + PN[p] : ''}</button>`).join('')}</div><div id="m12Sum" class="m12sum"></div>`); renderChequeAmountsSum() } catch (e) { console.error('m12', e) } }
document.addEventListener('input',e=>{const t=e.target;if(!paymentSheet||!t)return;if(t.id==='pc_first'){paymentSheet.first=t.value;const pos=t.selectionStart;renderPaymentSheet();try{t.setSelectionRange(pos,pos)}catch(x){}}else if(t.id==='pc_cash')paymentSheet.rcash=parseNumber(t.value);else if(t.id==='pc_bank'){paymentSheet.bank=t.value;chequePrintSettings.set('bank',t.value)}});
document.addEventListener('change',e=>{const t=e.target;if(paymentSheet&&t&&t.id==='pc_bank'){paymentSheet.bank=t.value;chequePrintSettings.set('bank',t.value)}});
document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('button');if(!t||!paymentSheet)return;
  if(t.id==='pcClose'){$('pcSheet').hidden=true;paymentSheet=null;return}
  if(t.id==='pcPrint'){const R=listSheetCheques(),m=$('pcMsg');if(R.some(x=>!x.due)){m.className='msg err';m.textContent='تاریخ اولین چک را بنویسید.';return}if(!chequePrintSettings.get('to',settings.clinic||'')){m.className='msg err';m.textContent='یک بار از «چاپ چک» در پرونده‌ی بیمار «در وجه» را تنظیم کنید.';return}printHTML(buildChequeSheetDocument(R,'طرح درمان '+paymentSheet.name));m.className='msg ok';m.textContent=`${formatNumber(R.length)} چک به پرینتر فرستاده شد.`;paymentSheet.printed=true;return}
  if(t.id==='pcSave'){const m=$('pcMsg'),R=listSheetCheques();{const x=prosthesisAdvanceError();if(x){m.className='msg err';m.textContent=x;return}}const pros=sheetProsthesisAdvance();{const x=extraCashError(paymentSheet);if(x){m.className='msg err';m.textContent=x;return}}if(paymentSheet.rcash+pros>0&&!paymentSheet.via){m.className='msg err';m.textContent='مشخص کنید مبلغ نقد با کدام کارتخوان (یا اسکناس / کارت‌به‌کارت) دریافت شد.';return}if(R.length&&R.some(x=>!x.due)){m.className='msg err';m.textContent='تاریخ اولین چک را بنویسید.';return}
    const over=calcSheetSurplus(),sheet=paymentSheet,types=R.map(x=>getSheetChequeType(x.i));t.disabled=true;setSheetSaving(true);try{let n=0,dn=0;let leftS=splitSheetCash().s;const again=hasSentExtraCash(sheet),splits=sheet.sentSplits=sheet.sentSplits||{};/* the amounts of the card readers in their order: the surgery part first, then the prosthesis part; the money ahead for the prosthesis is with the first one */for(const x of listCashReceipts(sheet,sheet.rcash)){const own=x.n?0:pros,cut=Math.min(x.amount,leftS),[aS,aP]=again&&splits[x.n]||[cut,x.amount-cut+own]/* what was sent once goes again with the same parts: its ids depend on them */,pid='pc-'+sheet.id.slice(0,36)+(x.n||sheet.again?'-'+sheet.k:'')+(x.n?'-m'+x.n:'-cash');leftS-=aS;splits[x.n]=[aS,aP];x.sent=1;
        if(aS>0){const q=await api('payAdd',{id:sheet.id,pid:pid+'-s',pay:{...getReceiptMethod(x),part:'s',amount:aS,by:ROLE_LBL[currentRole],note:'نقد روز ثبت نهایی'}});q&&q.dup?dn++:n++;if(aP>0)sheet.halfSent=1}
        if(aP>0){const q=await api('payAdd',{id:sheet.id,pid:pid+'-p',pay:{...getReceiptMethod(x),part:'p',amount:aP,by:ROLE_LBL[currentRole],note:own?'علی‌الحساب پارت پروتز':'نقد روز ثبت نهایی (پروتز)'}});q&&q.dup?dn++:n++}}
      for(const [i,x] of R.entries()){const q=await api('payAdd',{id:sheet.id,pid:'cq-'+sheet.id.slice(0,36)+(sheet.hasChq?'-'+sheet.k:'')/* cheques registered before keep their ids; this sheet's are new ones */+'-'+x.part+x.i,pay:{kind:'chq',part:x.part,amount:x.amount,due:x.due,bank:sheet.bank||'',ctype:types[i],payee:sheet.payee||'',by:ROLE_LBL[currentRole],note:x.add&&sheet.after?'چک تازه'/* not a cheque of the plan: the server decides what it pays */:'از شرایط پرداخت طرح'}});q&&q.dup?dn++:n++}
      m.className=dn?'msg warn':'msg ok';m.textContent=`${formatNumber(n)} دریافت در پرونده ثبت شد.`+(dn?` ${formatNumber(dn)} مورد قبلاً ثبت شده بود و تکرار نشد.`:over?` ${formatNumber(over)} تومان آن بستانکاری بیمار است.`:'');toast(m.textContent);if(paymentSheet===sheet)$('pcSave').disabled=true;setTimeout(()=>closeRecordedSheet(sheet),900)}/* owner, 2026-12-14: the sheet closes after «ثبت» with cheques too */
    catch(err){showSheetNotRecorded(sheet,err)}}});
/* while the amounts go out one by one the sheet can neither be closed nor changed: closing it left the rest unrecorded without a word */
function setSheetSaving(on){const c=$('pcClose');if(c)c.disabled=on;['pcMore','pcList','pl11Pt'].forEach(k=>{const e=$(k);if(e)e.inert=on});const lock=on||hasSentExtraCash(paymentSheet) /* the first amount went out before the added ones */;const a=$('pc_cash');if(a)a.disabled=lock;[$('pcPos'),document.querySelector('[data-fin1w="pcacct"]'),$('pcPros')].forEach(e=>{if(e)e.inert=lock})}
/* the receipt is recorded: its own sheet closes, never the sheet of another patient opened meanwhile */
function closeRecordedSheet(sheet){if(paymentSheet!==sheet)return;if($('pcSheet'))$('pcSheet').hidden=true;paymentSheet=null}
/* something was not recorded: it is said in the sheet, shown again when it was put away with Escape or «back» meanwhile */
function showSheetNotRecorded(sheet,err){if(paymentSheet!==sheet){toast(err.message,true);return}
  const m=$('pcMsg');m.className='msg err';m.textContent=err.message+(sheet.halfSent?' '+SENT_CASH_NOTE:'');$('pcSave').disabled=false;setSheetSaving(false);drawExtraCash('pc');if($('pcSheet').hidden){$('pcSheet').hidden=false;toast(err.message,true)}}
