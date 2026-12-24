/* receipt (multi-line invoice) and purchase order — same line editor */
function openStockReceipt(pre){const by=(()=>{try{return localStorage.getItem('implantInvBy')||''}catch(e){return ''}})();stockReportState.mode=pre&&pre.mode==='po'?'po':'recv';
  stockReportState.recv=Object.assign({sup:'',inv:'',day:getTehranDayIso(),due:'',note:'',by,po:'',lines:[{}]},pre||{});renderStockReceipt()}
function renderStockReceipt(){const R=stockReportState.recv,po=stockReportState.mode==='po',s=ensureInventorySheet();
  $('i2In').innerHTML=`<h3>${po?'سفارش خرید جدید':R.po?'رسید خرید از سفارش شماره '+formatNumber(R.poNo||0):'رسید خرید (ورود کالا)'}</h3>
   <div class="fields"><label class="f">تأمین‌کننده<select id="i2Sup"${R.po?' disabled':''}>${buildSupplierOptionsHtml(R.sup)}</select></label><div class="f" style="justify-content:flex-end"><button type="button" class="btn sm ghost" id="i2SupNew">+ تأمین‌کننده‌ی جدید</button></div></div>
   <div class="fields" id="i2SupW" hidden><label class="f">نام تأمین‌کننده<input id="i2SupName"></label><label class="f">تلفن<input id="i2SupPh" class="ltr" inputmode="tel"></label><div class="f" style="justify-content:flex-end"><button type="button" class="btn sm" id="i2SupSave">افزودن</button></div></div>
   <div class="fields">${po?'':`<label class="f">شماره فاکتور<input id="i2Inv" value="${esc(R.inv)}" maxlength="40"></label>`}<label class="f">${po?'تاریخ سفارش':'تاریخ رسید (تا ۳۰ روز قبل)'}<input id="i2Day" inputmode="numeric" value="${esc(formatJalaliDay(R.day))}"></label>${po?`<label class="f">موعد تحویل<input id="i2Due" inputmode="numeric" value="${esc(R.due?formatJalaliDay(R.due):'')}" placeholder="مثلاً ۱۴۰۵/۰۹/۱۰"></label>`:''}</div>
   ${buildReceiptLinesHtml()}
   <div class="banner" id="i2Warn" hidden></div>
   <div class="fields"><label class="f">توضیح<input id="i2Note" value="${esc(R.note)}"></label><label class="f">ثبت‌کننده<input id="i2By" value="${esc(R.by)}"></label></div>
   <div class="msg" id="i2RMsg"></div>
   <div class="btns"><button class="btn" type="button" id="i2RSave" style="flex:1">${po?'ثبت سفارش':'ثبت رسید'}</button><button class="btn ghost" type="button" id="i2RClose">بستن</button></div>`;s.hidden=false}
function readStockReceiptForm(){const R=stockReportState.recv;if(!R)return;if($('i2Sup'))R.sup=$('i2Sup').value;if($('i2Inv'))R.inv=$('i2Inv').value.trim();if($('i2Note'))R.note=$('i2Note').value.trim();if($('i2By'))R.by=$('i2By').value.trim();
  if($('i2Day'))R.dayTxt=$('i2Day').value.trim();if($('i2Due'))R.dueTxt=$('i2Due').value.trim()}
async function saveStockReceipt(t,again){const R=stockReportState.recv,m=$('i2RMsg'),po=stockReportState.mode==='po';readStockReceiptForm();const day=parseJalaliDate(R.dayTxt||'');
  if(!day){m.className='msg err';m.textContent='تاریخ را درست بنویسید (مثل ۱۴۰۵/۰۸/۰۱).';return}
  const due=po&&R.dueTxt?parseJalaliDate(R.dueTxt):'';if(po&&R.dueTxt&&!due){m.className='msg err';m.textContent='موعد تحویل را درست بنویسید.';return}
  const cand=listReceiptItemChoices(),L=[];for(const [i,l] of R.lines.entries()){if(!l.l&&!l.n&&!l.p&&!l.item&&!l.spec)continue;const c=l.item||l.spec?l:cand.find(x=>x.l===l.l);
    if(!c||!(c.item||c.spec)){m.className='msg err';m.textContent=`ردیف ${formatNumber(i+1)}: قلم را از فهرست انتخاب کنید یا «+ قلم جدید» را بزنید.`;return}
    if(!(l.n>0)){m.className='msg err';m.textContent=`ردیف ${formatNumber(i+1)}: تعداد را وارد کنید.`;return}L.push(Object.assign(c.item?{item:c.item}:{spec:c.spec},{n:l.n,price:l.p||''}))}
  if(!L.length){m.className='msg err';m.textContent='حداقل یک ردیف وارد کنید.';return}
  if(po&&!R.sup){m.className='msg err';m.textContent='تأمین‌کننده را انتخاب کنید.';return}
  const noP=L.filter(x=>!x.price).length;if(!po&&noP&&!R.okNoPrice){R.okNoPrice=1;const w=$('i2Warn');w.hidden=false;w.textContent=`قیمت ${formatNumber(noP)} ردیف وارد نشده؛ ارزش انبار برای این ردیف‌ها از میانگین قبلی یا تخمینی حساب می‌شود. برای ثبت بدون قیمت دوباره «ثبت رسید» را بزنید.`;return}
  try{localStorage.setItem('implantInvBy',R.by)}catch(e){}
  t.disabled=true;m.className='msg';m.textContent='در حال ثبت…';R.sid=R.sid||uuid();
  try{if(po){const j=await api('invPo',{op:'new',po:{sup:R.sup,day,due,note:R.note,lines:L},by:R.by,sendId:R.sid},{timeout:15000,tries:2});toast('سفارش خرید شماره '+formatNumber(j.no)+' ثبت شد.');closeInventorySheet();stockReportState.po=null;await pollInv(true);if(inventoryState.seg==='po')renderInventoryTab($('invBody'),true)}
    else{const j=await api('invRecv',{r:{sup:R.sup,inv:R.inv,day,note:R.note,po:R.po||'',lines:L,again:again?1:0},by:R.by,sendId:R.sid+(again?'a':'')},{timeout:15000,tries:2});toast(`رسید ثبت شد: ${formatNumber(j.n)} ردیف، ${formatNumber(j.total)} تومان.`);closeInventorySheet();stockReportState.po=null;await pollInv(true);if(inventoryState.seg==='po')renderInventoryTab($('invBody'),true)}}
  catch(e){m.className='msg err';m.textContent=e.message;if(/قبلاً ثبت شده/.test(e.message)){m.innerHTML=esc(e.message)+' <button type="button" class="btn sm" id="i2Again">ثبت دوباره</button>'}}finally{t.disabled=false}}
/* item sheet: receipt details for «ورود», supplier for «برگشت», reason for «ضایعات» */
const hasOwnAndConsignedUnits=i=>!!i&&Number(i.cq)>0&&(Number(i.qty)||0)>Number(i.cq);/* our own and consigned units together: a return needs its supplier */
function renderStockMoveExtraFields(i){const x=$('ivX');if(!x)return;const t=inventoryState.mvType,P=!!inventoryState.price;
  if(P&&i&&i.avg!=null){const st=$('ivState');if(st&&!st.dataset.i2)st.textContent+=' · میانگین بها '+formatNumber(i.avg)+' تومان · ارزش '+formatNumber(Math.round(i.avg*(Number(i.qty)||0)))}
  if(t==='in'){x.hidden=false;x.innerHTML=`<label class="f">تأمین‌کننده<select id="ivSup">${buildSupplierOptionsHtml('')}</select></label><label class="f">شماره فاکتور<input id="ivInv" maxlength="40"></label><label class="f">قیمت واحد (تومان)<input id="ivPrice" class="mny" inputmode="numeric"></label><label class="f">تاریخ رسید<input id="ivDay" inputmode="numeric" value="${esc(formatJalaliDay(getTehranDayIso()))}"></label>`}
  else if(t==='ret'){x.hidden=false;x.innerHTML=`<label class="f">تأمین‌کننده${hasOwnAndConsignedUnits(i)?' * (هم کالای خودمان دارد و هم امانی)':''}<select id="ivSup">${buildSupplierOptionsHtml('')}</select></label><label class="f">شماره فاکتور برگشت<input id="ivInv" maxlength="40"></label>`}
  else{x.hidden=true;x.innerHTML=''}
  const nl=$('ivNLbl');if(nl&&t==='ret')nl.textContent='تعداد برگشتی';if(nl&&t==='waste')nl.textContent='تعداد ضایعات';const no=$('ivNote');if(no)no.placeholder=t==='waste'?'دلیل ضایعات (الزامی): شکسته، آلوده، تاریخ گذشته…':'توضیح'}
function readStockMoveExtraFields(){const o={},g=id=>$(id)?$(id).value.trim():'';if(inventoryState.mvType==='in'||inventoryState.mvType==='ret'){o.sup=g('ivSup');o.inv=g('ivInv')}
  if(inventoryState.mvType==='in'){o.price=g('ivPrice')?parseWholeNumber(g('ivPrice')):'';const d=g('ivDay');o.day=d?(parseJalaliDate(d)||'bad'):''}return o}
