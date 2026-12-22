/* ---- item lists for pickers (existing items + catalog sizes not yet in stock) ---- */
function i2Cands(){const C=[],seen=new Set();(INV.items||[]).forEach(i=>{const l=i2Lbl(i);if(seen.has(l))return;seen.add(l);C.push({l,item:i.id})});
  catM().forEach(c=>{(c.d||[]).forEach(d=>(catLens(c,d)||[]).forEach(l=>{const spec={kind:'fix',b:c.b,sys:c.sys||'',d,l},lb=invLbl(spec);if(!seen.has(lb)){seen.add(lb);C.push({l:lb,spec})}}));
    (c.h||[]).forEach(h=>['heal','cover'].forEach(k=>{const spec={kind:k,b:c.b,sys:c.sys||'',d:h},lb=invLbl(spec);if(!seen.has(lb)){seen.add(lb);C.push({l:lb,spec})}}))});
  return C.sort((a,b)=>a.l.localeCompare(b.l,'fa'))}
function i2Sheet(){let s=$('i2Sheet');if(!s){s=document.createElement('div');s.className='sheet';s.id='i2Sheet';s.hidden=true;s.innerHTML='<div class="in" id="i2In"></div>';document.body.appendChild(s)}return s}
function i2Close(){const s=$('i2Sheet');if(s)s.hidden=true;INV2.mode='';INV2.recv=null}
const i2SupOpts=sel=>`<option value="">— بدون تأمین‌کننده —</option>`+(INV.sups||[]).filter(s=>s.act!==0||s.id===sel).map(s=>`<option value="${esc(s.id)}"${s.id===sel?' selected':''}>${esc(s.name)}</option>`).join('');
function i2Lines(){const R=INV2.recv,cand=i2Cands();return `<datalist id="i2dlItem">${cand.map(c=>`<option value="${esc(c.l)}">`).join('')}</datalist><div class="ftsc"><table class="tbl ftbl i2lines"><thead><tr><th>قلم</th><th class="num">تعداد</th><th class="num">قیمت واحد (تومان)</th><th class="num">جمع</th><th></th></tr></thead><tbody>${R.lines.map((l,i)=>`<tr><td><input data-i2l="${i}:l" list="i2dlItem" value="${esc(l.l||'')}" placeholder="جستجوی قلم" style="min-width:220px"></td><td><input data-i2l="${i}:n" inputmode="numeric" value="${esc(l.n?faD(l.n):'')}" style="min-width:60px;width:70px"></td><td><input data-i2l="${i}:p" inputmode="numeric" class="mny" value="${l.p?fa(l.p):''}" style="min-width:110px"></td><td class="num" data-i2tot="${i}">${l.n&&l.p?fa(l.n*l.p):''}</td><td><button type="button" class="btn sm ghost" data-i2ldel="${i}" aria-label="حذف ردیف">✕</button></td></tr>`).join('')}</tbody>
  <tfoot><tr><td>جمع</td><td class="num" id="i2SumN">${fa(R.lines.reduce((a,l)=>a+(l.n||0),0))}</td><td></td><td class="num" id="i2SumV">${fa(R.lines.reduce((a,l)=>a+(l.n||0)*(l.p||0),0))}</td><td></td></tr></tfoot></table></div>
  <div class="btns" style="justify-content:flex-start"><button type="button" class="btn sm ghost" id="i2LAdd">+ ردیف</button><button type="button" class="btn sm ghost" id="i2LNew">+ قلم جدید (از کاتالوگ)</button></div>`}
function i2LineSum(){const R=INV2.recv;if(!R)return;R.lines.forEach((l,i)=>{const e=document.querySelector(`[data-i2tot="${i}"]`);if(e)e.textContent=l.n&&l.p?fa(l.n*l.p):''});const a=$('i2SumN'),b=$('i2SumV');if(a)a.textContent=fa(R.lines.reduce((x,l)=>x+(l.n||0),0));if(b)b.textContent=fa(R.lines.reduce((x,l)=>x+(l.n||0)*(l.p||0),0))}
/* receipt (multi-line invoice) and purchase order — same line editor */
function i2OpenRecv(pre){const by=(()=>{try{return localStorage.getItem('implantInvBy')||''}catch(e){return ''}})();INV2.mode=pre&&pre.mode==='po'?'po':'recv';
  INV2.recv=Object.assign({sup:'',inv:'',day:tDay(),due:'',note:'',by,po:'',lines:[{}]},pre||{});i2RecvDraw()}
function i2RecvDraw(){const R=INV2.recv,po=INV2.mode==='po',s=i2Sheet();
  $('i2In').innerHTML=`<h3>${po?'سفارش خرید جدید':R.po?'رسید خرید از سفارش شماره '+fa(R.poNo||0):'رسید خرید (ورود کالا)'}</h3>
   <div class="fields"><label class="f">تأمین‌کننده<select id="i2Sup"${R.po?' disabled':''}>${i2SupOpts(R.sup)}</select></label><div class="f" style="justify-content:flex-end"><button type="button" class="btn sm ghost" id="i2SupNew">+ تأمین‌کننده‌ی جدید</button></div></div>
   <div class="fields" id="i2SupW" hidden><label class="f">نام تأمین‌کننده<input id="i2SupName"></label><label class="f">تلفن<input id="i2SupPh" class="ltr" inputmode="tel"></label><div class="f" style="justify-content:flex-end"><button type="button" class="btn sm" id="i2SupSave">افزودن</button></div></div>
   <div class="fields">${po?'':`<label class="f">شماره فاکتور<input id="i2Inv" value="${esc(R.inv)}" maxlength="40"></label>`}<label class="f">${po?'تاریخ سفارش':'تاریخ رسید (تا ۳۰ روز قبل)'}<input id="i2Day" inputmode="numeric" value="${esc(jDay(R.day))}"></label>${po?`<label class="f">موعد تحویل<input id="i2Due" inputmode="numeric" value="${esc(R.due?jDay(R.due):'')}" placeholder="مثلاً ۱۴۰۵/۰۹/۱۰"></label>`:''}</div>
   ${i2Lines()}
   <div class="banner" id="i2Warn" hidden></div>
   <div class="fields"><label class="f">توضیح<input id="i2Note" value="${esc(R.note)}"></label><label class="f">ثبت‌کننده<input id="i2By" value="${esc(R.by)}"></label></div>
   <div class="msg" id="i2RMsg"></div>
   <div class="btns"><button class="btn" type="button" id="i2RSave" style="flex:1">${po?'ثبت سفارش':'ثبت رسید'}</button><button class="btn ghost" type="button" id="i2RClose">بستن</button></div>`;s.hidden=false}
function i2RecvRead(){const R=INV2.recv;if(!R)return;if($('i2Sup'))R.sup=$('i2Sup').value;if($('i2Inv'))R.inv=$('i2Inv').value.trim();if($('i2Note'))R.note=$('i2Note').value.trim();if($('i2By'))R.by=$('i2By').value.trim();
  if($('i2Day'))R.dayTxt=$('i2Day').value.trim();if($('i2Due'))R.dueTxt=$('i2Due').value.trim()}
async function i2RecvSave(t,again){const R=INV2.recv,m=$('i2RMsg'),po=INV2.mode==='po';i2RecvRead();const day=parseJ(R.dayTxt||'');
  if(!day){m.className='msg err';m.textContent='تاریخ را درست بنویسید (مثل ۱۴۰۵/۰۸/۰۱).';return}
  const due=po&&R.dueTxt?parseJ(R.dueTxt):'';if(po&&R.dueTxt&&!due){m.className='msg err';m.textContent='موعد تحویل را درست بنویسید.';return}
  const cand=i2Cands(),L=[];for(const [i,l] of R.lines.entries()){if(!l.l&&!l.n&&!l.p&&!l.item&&!l.spec)continue;const c=l.item||l.spec?l:cand.find(x=>x.l===l.l);
    if(!c||!(c.item||c.spec)){m.className='msg err';m.textContent=`ردیف ${fa(i+1)}: قلم را از فهرست انتخاب کنید یا «+ قلم جدید» را بزنید.`;return}
    if(!(l.n>0)){m.className='msg err';m.textContent=`ردیف ${fa(i+1)}: تعداد را وارد کنید.`;return}L.push(Object.assign(c.item?{item:c.item}:{spec:c.spec},{n:l.n,price:l.p||''}))}
  if(!L.length){m.className='msg err';m.textContent='حداقل یک ردیف وارد کنید.';return}
  if(po&&!R.sup){m.className='msg err';m.textContent='تأمین‌کننده را انتخاب کنید.';return}
  const noP=L.filter(x=>!x.price).length;if(!po&&noP&&!R.okNoPrice){R.okNoPrice=1;const w=$('i2Warn');w.hidden=false;w.textContent=`قیمت ${fa(noP)} ردیف وارد نشده؛ ارزش انبار برای این ردیف‌ها از میانگین قبلی یا تخمینی حساب می‌شود. برای ثبت بدون قیمت دوباره «ثبت رسید» را بزنید.`;return}
  try{localStorage.setItem('implantInvBy',R.by)}catch(e){}
  t.disabled=true;m.className='msg';m.textContent='در حال ثبت…';R.sid=R.sid||uuid();
  try{if(po){const j=await api('invPo',{op:'new',po:{sup:R.sup,day,due,note:R.note,lines:L},by:R.by,sendId:R.sid},{timeout:15000,tries:2});toast('سفارش خرید شماره '+fa(j.no)+' ثبت شد.');i2Close();INV2.po=null;await pollInv(true);if(INV.seg==='po')i2Render($('invBody'),true)}
    else{const j=await api('invRecv',{r:{sup:R.sup,inv:R.inv,day,note:R.note,po:R.po||'',lines:L,again:again?1:0},by:R.by,sendId:R.sid+(again?'a':'')},{timeout:15000,tries:2});toast(`رسید ثبت شد: ${fa(j.n)} ردیف، ${fa(j.total)} تومان.`);i2Close();INV2.po=null;await pollInv(true);if(INV.seg==='po')i2Render($('invBody'),true)}}
  catch(e){m.className='msg err';m.textContent=e.message;if(/قبلاً ثبت شده/.test(e.message)){m.innerHTML=esc(e.message)+' <button type="button" class="btn sm" id="i2Again">ثبت دوباره</button>'}}finally{t.disabled=false}}
/* item sheet: receipt details for «ورود», supplier for «برگشت», reason for «ضایعات» */
const i2Mixed=i=>!!i&&Number(i.cq)>0&&(Number(i.qty)||0)>Number(i.cq);/* our own and consigned units together: a return needs its supplier */
function i2IvX(i){const x=$('ivX');if(!x)return;const t=INV.mvType,P=!!INV.price;
  if(P&&i&&i.avg!=null){const st=$('ivState');if(st&&!st.dataset.i2)st.textContent+=' · میانگین بها '+fa(i.avg)+' تومان · ارزش '+fa(Math.round(i.avg*(Number(i.qty)||0)))}
  if(t==='in'){x.hidden=false;x.innerHTML=`<label class="f">تأمین‌کننده<select id="ivSup">${i2SupOpts('')}</select></label><label class="f">شماره فاکتور<input id="ivInv" maxlength="40"></label><label class="f">قیمت واحد (تومان)<input id="ivPrice" class="mny" inputmode="numeric"></label><label class="f">تاریخ رسید<input id="ivDay" inputmode="numeric" value="${esc(jDay(tDay()))}"></label>`}
  else if(t==='ret'){x.hidden=false;x.innerHTML=`<label class="f">تأمین‌کننده${i2Mixed(i)?' * (هم کالای خودمان دارد و هم امانی)':''}<select id="ivSup">${i2SupOpts('')}</select></label><label class="f">شماره فاکتور برگشت<input id="ivInv" maxlength="40"></label>`}
  else{x.hidden=true;x.innerHTML=''}
  const nl=$('ivNLbl');if(nl&&t==='ret')nl.textContent='تعداد برگشتی';if(nl&&t==='waste')nl.textContent='تعداد ضایعات';const no=$('ivNote');if(no)no.placeholder=t==='waste'?'دلیل ضایعات (الزامی): شکسته، آلوده، تاریخ گذشته…':'توضیح'}
function i2IvRead(){const o={},g=id=>$(id)?$(id).value.trim():'';if(INV.mvType==='in'||INV.mvType==='ret'){o.sup=g('ivSup');o.inv=g('ivInv')}
  if(INV.mvType==='in'){o.price=g('ivPrice')?mnum(g('ivPrice')):'';const d=g('ivDay');o.day=d?(parseJ(d)||'bad'):''}return o}
/* stock count session */
function i2CntRows(){const q=toEn(INV2.cntQ||'').toLowerCase(),k=INV2.cntK;return (INV.items||[]).filter(i=>(!k||(k==='hc'?i.kind==='heal'||i.kind==='cover':i.kind===k))&&(!q||toEn(i2Lbl(i)).toLowerCase().includes(q))).sort((a,b)=>i2Lbl(a).localeCompare(i2Lbl(b),'fa'))}
function i2CntView(B){if(!i2Write()){B.innerHTML='<div class="empty">انبارگردانی فقط با ورود انباردار ممکن است.</div>';return}
  const R=i2CntRows();B.innerHTML=`<section class="sys i2cnt" data-i2view="cnt"><div class="sys-h"><b>انبارگردانی</b><span class="tot" id="i2CntN"></span></div>
   <p class="note">تعداد شمارش‌شده‌ی هر قلم را بنویسید؛ قلم‌های خالی شمارش نمی‌شوند. اختلاف‌ها با «اصلاح / شمارش» و شماره‌ی این انبارگردانی ثبت می‌شود.</p>
   <div class="invtools"><div class="search"><input id="i2CntQ" placeholder="جستجوی قلم" value="${esc(INV2.cntQ||'')}"></div><span class="chips">${[['','همه'],['fix','فیکسچر'],['hc','هیلینگ و کاور'],['other','مواد']].map(([k,l])=>`<button type="button" class="chip" data-i2ck="${k}" aria-pressed="${INV2.cntK===k}">${l}</button>`).join('')}</span></div>
   <div class="ftsc"><table class="tbl ftbl"><thead><tr><th>قلم</th><th class="num">موجودی سیستم</th><th class="num">شمارش</th><th class="num">اختلاف</th></tr></thead><tbody>${R.map(i=>`<tr><td>${esc(i2Lbl(i))}</td><td class="num">${fa(Number(i.qty)||0)}</td><td><input data-i2c="${esc(i.id)}" inputmode="numeric" value="${INV2.cnt[i.id]!==undefined?faD(INV2.cnt[i.id]):''}" style="width:80px;min-width:60px"></td><td class="num" data-i2cd="${esc(i.id)}"></td></tr>`).join('')||'<tr><td colspan="4" class="empty"><span>قلمی نیست.</span></td></tr>'}</tbody></table></div>
   <div class="fields"><label class="f">توضیح<input id="i2CntNote" placeholder="مثلاً: انبارگردانی پایان ماه"></label><label class="f">شمارنده<input id="i2CntBy" value="${esc((()=>{try{return localStorage.getItem('implantInvBy')||''}catch(e){return ''}})())}"></label></div>
   <div class="msg" id="i2CntMsg"></div><div class="btns"><button class="btn" type="button" id="i2CntSave" style="flex:1">ثبت انبارگردانی</button><button class="btn ghost" type="button" id="i2CntClr">پاک کردن شمارش‌ها</button></div></section>`;i2CntDiff()}
function i2CntDiff(){let n=0,d=0;Object.keys(INV2.cnt).forEach(id=>{const i=(INV.items||[]).find(x=>x.id===id);if(!i)return;n++;const df=INV2.cnt[id]-(Number(i.qty)||0);if(df)d++;const e=document.querySelector(`[data-i2cd="${CSS.escape(id)}"]`);if(e){e.textContent=df?(df>0?'+':'−')+fa(Math.abs(df)):'✓';e.className='num '+(df?'i2bad':'i2ok')}});
  const e=$('i2CntN');if(e)e.textContent=fa(n)+' قلم شمارش شده'+(d?' · '+fa(d)+' اختلاف':'');const b=$('i2CntSave');if(b)b.textContent=n?`ثبت انبارگردانی (${fa(n)} قلم)`:'ثبت انبارگردانی'}
async function i2CntSave(t){const m=$('i2CntMsg'),L=Object.keys(INV2.cnt).map(id=>({item:id,n:INV2.cnt[id]}));if(!L.length){m.className='msg err';m.textContent='هیچ قلمی شمارش نشده است.';return}
  const by=$('i2CntBy').value.trim();try{if(by)localStorage.setItem('implantInvBy',by)}catch(e){}t.disabled=true;m.className='msg';m.textContent='در حال ثبت…';
  try{const j=await api('invCount',{c:{note:$('i2CntNote').value.trim(),lines:L},by,sendId:INV2.cntSid||(INV2.cntSid=uuid())},{timeout:20000,tries:2});INV2.cnt={};INV2.cntSid='';toast(`انبارگردانی ثبت شد: ${fa(j.n)} قلم، ${fa(j.diff)} اختلاف.`);await pollInv(true);i2Render($('invBody'),true)}
  catch(e){m.className='msg err';m.textContent=e.message}finally{t.disabled=false}}
/* purchase orders */
async function i2PoView(B){B.innerHTML=`<section class="sys" data-i2view="po"><div class="sys-h"><b>سفارش‌های خرید</b>${i2Write()?'<button type="button" class="btn sm" id="i2PoNew">+ سفارش خرید جدید</button>':''}</div><div id="i2PoL"><div class="empty">در حال بارگذاری…</div></div></section>`;
  try{const j=INV2.po||(INV2.po=await api('invPo',{op:'list'}));const td=tDay(),L=j.items||[];
    $('i2PoL').innerHTML=L.length?`<div class="ftsc"><table class="tbl ftbl"><thead><tr><th class="num">شماره</th><th>تاریخ</th><th>موعد</th><th>تأمین‌کننده</th><th>وضعیت</th><th></th></tr></thead><tbody>${L.map(p=>{const late=(p.st==='open'||p.st==='partial')&&p.due&&p.due<td;
      return `<tr class="${late?'late':p.st==='received'?'ok':''}"><td class="num">${fa(p.no)}</td><td>${esc(jDay(p.day))}</td><td>${esc(p.due?jDay(p.due):'—')}${late?' (دیرکرد)':''}</td><td>${esc(i2SupN(p.sup))}</td><td>${esc(I2PST[p.st]||p.st)}</td><td class="acts"><button type="button" class="btn sm ghost" data-i2po="v:${esc(p.id)}">جزئیات / چاپ</button>${i2Write()&&(p.st==='open'||p.st==='partial')?`<button type="button" class="btn sm" data-i2po="r:${esc(p.id)}">دریافت کالا</button><button type="button" class="btn sm ghost" data-i2po="c:${esc(p.id)}">لغو</button>`:''}</td></tr>`}).join('')}</tbody></table></div>`:'<div class="empty">سفارش خریدی ثبت نشده.</div>'}
  catch(e){$('i2PoL').innerHTML=`<div class="empty">${esc(e.message)}</div>`}}
function i2PoDoc(j){const p=j.po,sup=(INV.sups||[]).find(s=>s.id===p.sup)||{},L=j.lines,it=id=>(INV.items||[]).find(i=>i.id===id);
  return `<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><title>سفارش خرید ${esc(p.no)}</title><style>@page{size:A4;margin:14mm}body{font-family:Vazirmatn,Tahoma,sans-serif;color:#111;font-size:12px}.hd{display:flex;justify-content:space-between;border-bottom:2px solid #0a7680;padding-bottom:6px;margin-bottom:10px}h1{font-size:18px;margin:0;color:#0a7680}table{width:100%;border-collapse:collapse;margin-top:10px}th,td{border:1px solid #bbb;padding:5px 7px;text-align:right}th{background:#e6f1f1}td.n{text-align:left}.sg{display:flex;justify-content:space-around;margin-top:40px}.sg div{border-top:1px solid #999;padding-top:4px;min-width:150px;text-align:center}</style></head><body>
   <div class="hd"><div><h1>سفارش خرید شماره ${fa(p.no)}</h1><div>${esc(SET.clinic||'')}</div></div><div>تاریخ سفارش: ${esc(jDay(p.day))}<br>موعد تحویل: ${esc(p.due?jDay(p.due):'—')}</div></div>
   <div>تأمین‌کننده: <b>${esc(sup.name||'')}</b>${sup.phone?' · تلفن: '+esc(faD(sup.phone)):''}</div>${p.note?`<div>توضیح: ${esc(p.note)}</div>`:''}
   <table><thead><tr><th>ردیف</th><th>شرح کالا</th><th>تعداد</th><th>قیمت واحد (تومان)</th><th>جمع (تومان)</th></tr></thead><tbody>${L.map((l,i)=>`<tr><td class="n">${fa(i+1)}</td><td>${esc(i2Lbl(it(l.item)))}</td><td class="n">${fa(l.qty)}</td><td class="n">${l.price?fa(l.price):'—'}</td><td class="n">${l.price?fa(l.price*l.qty):'—'}</td></tr>`).join('')}</tbody>
   <tfoot><tr><td></td><td><b>جمع</b></td><td class="n"><b>${fa(L.reduce((a,l)=>a+l.qty,0))}</b></td><td></td><td class="n"><b>${fa(L.reduce((a,l)=>a+l.qty*(l.price||0),0))}</b></td></tr></tfoot></table>
   <div class="sg"><div>سفارش‌دهنده: ${esc(p.by||'')}</div><div>تأیید مدیر</div><div>تأمین‌کننده</div></div></body></html>`}
async function i2PoShow(id){const j=await api('invPo',{op:'get',id}),p=j.po,it=x=>(INV.items||[]).find(i=>i.id===x),s=i2Sheet();INV2.mode='pov';INV2.poCur=j;
  $('i2In').innerHTML=`<h3>سفارش خرید شماره ${fa(p.no)} · ${esc(I2PST[p.st]||p.st)}</h3><p class="note">${esc(i2SupN(p.sup))} · تاریخ ${esc(jDay(p.day))}${p.due?' · موعد '+esc(jDay(p.due)):''}${p.note?' · '+esc(p.note):''}</p>
   <div class="ftsc"><table class="tbl ftbl"><thead><tr><th>قلم</th><th class="num">سفارش</th><th class="num">دریافت‌شده</th><th class="num">قیمت</th></tr></thead><tbody>${j.lines.map(l=>`<tr><td>${esc(i2Lbl(it(l.item)))}</td><td class="num">${fa(l.qty)}</td><td class="num">${fa(l.got)}</td><td class="num">${l.price?fa(l.price):'—'}</td></tr>`).join('')}</tbody></table></div>
   <div class="btns"><button class="btn" type="button" id="i2PoPrint">🖨 چاپ</button><button class="btn ghost" type="button" id="i2PoPdf">📄 PDF</button><button class="btn ghost" type="button" id="i2RClose">بستن</button></div>`;s.hidden=false}
async function i2PoPdf(){const j=INV2.poCur;if(!j)return;const p=j.po,it=x=>(INV.items||[]).find(i=>i.id===x),sup=(INV.sups||[]).find(s=>s.id===p.sup)||{};
  const tab={title:'اقلام سفارش',cols:[{k:'i',l:'ردیف',t:'n'},{k:'l',l:'شرح کالا'},{k:'qty',l:'تعداد',t:'n'},{k:'price',l:'قیمت واحد',t:'m'},{k:'tot',l:'جمع',t:'m'}],rows:j.lines.map((l,i)=>({i:i+1,l:i2Lbl(it(l.item)),qty:l.qty,price:l.price||0,tot:(l.price||0)*l.qty})),sum:['qty','tot']};
  const b=await i2PdfBuild('سفارش خرید شماره '+fa(p.no),['تأمین‌کننده: '+(sup.name||'')+(sup.phone?' · '+faD(sup.phone):''),'تاریخ سفارش: '+jDay(p.day)+(p.due?' · موعد تحویل: '+jDay(p.due):''),'سفارش‌دهنده: '+(p.by||USERNAME||'')],[tab]);downloadBlob(b,i2Fn('سفارش خرید '+p.no)+'.pdf')}
/* ---- events ---- */
document.addEventListener('click',e=>{if(!INV2.pick)return;const t=e.target.closest&&e.target.closest('#inSave,#inClose');if(!t)return;e.stopImmediatePropagation();e.preventDefault();
  if(t.id==='inClose'){INV2.pick=false;$('invMvSheet').hidden=true;$('inSave').textContent='ثبت ورود';return}
  const m=$('inMsg'),k=INV.kind,c=catM()[$('in_cat').value],pv=(S,I)=>S.hidden?toEn(I.value).trim():S.value;
  const spec={kind:k,b:c?c.b:$('in_b').value.trim(),sys:c?c.sys:$('in_sys').value.trim(),d:k==='fix'?pv($('in_dS'),$('in_d')):pv($('in_hS'),$('in_hs')),l:pv($('in_lS'),$('in_l')),name:$('in_name').value.trim(),unit:$('in_unit').value.trim()};
  const err=k==='other'?(!spec.name&&'نام قلم را بنویسید.'):(!spec.b?'برند را انتخاب کنید.':k==='fix'&&(!spec.d||!spec.l)?'قطر و طول فیکسچر را انتخاب کنید.':k!=='fix'&&!spec.d?'سایز را وارد کنید.':'');
  if(err){m.className='msg err';m.textContent=err;return}const n=parseInt(toEn($('in_n').value),10)||1;
  const R=INV2.recv;if(R){i2RecvRead();const ex=R.lines.findIndex(l=>!l.l&&!l.item&&!l.spec);const ln={l:invLbl(spec),spec,n};if(ex>=0)R.lines[ex]=ln;else R.lines.push(ln);}
  INV2.pick=false;$('invMvSheet').hidden=true;$('inSave').textContent='ثبت ورود';$('i2Sheet').hidden=false;i2RecvDraw()},true);
document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('button');if(!t)return;
  if(t.dataset.i2rep){i2SetRep(t.dataset.i2rep);return}
  if(t.dataset.i2pre){const k=t.dataset.i2pre;INV2.pk=k;if(k!=='c'){i2FiltRead();INV2.per=Object.assign(INV2.per||{},i2Range(k));i2Render($('invBody'),true);i2Run()}else{document.querySelectorAll('[data-i2pre]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.i2pre==='c'));const f=$('i2From')||$('i2To');if(f)f.focus()}return}
  if(t.id==='i2Go'){i2Run();return}
  if(t.dataset.i2x){if(!INV2.res||INV2.res.kind!==INV2.rep){toast('اول «نمایش گزارش» را بزنید.',1);return}const k=t.dataset.i2x;t.disabled=true;try{if(k==='x')i2Excel();else if(k==='p')i2Print();else await i2Pdf()}catch(err){toast('خروجی ساخته نشد: '+err.message,1)}finally{t.disabled=false}return}
  if(t.id==='i2bSave'){const a=mnum($('i2bAmt').value);t.disabled=true;try{await api('invBudget',{rows:[{month:$('i2bMon').value,grp:$('i2bGrp').value,amount:a}]});toast('بودجه ذخیره شد.');i2Run()}catch(err){toast(err.message,1)}finally{t.disabled=false}return}
  if(t.id==='i2LAdd'){i2RecvRead();INV2.recv.lines.push({});i2RecvDraw();return}
  if(t.dataset.i2ldel!==undefined){i2RecvRead();INV2.recv.lines.splice(+t.dataset.i2ldel,1);if(!INV2.recv.lines.length)INV2.recv.lines.push({});i2RecvDraw();return}
  if(t.id==='i2LNew'){i2RecvRead();INV2.pick=true;$('i2Sheet').hidden=true;openInvNew();$('inSave').textContent='افزودن به '+(INV2.mode==='po'?'سفارش':'رسید');return}
  if(t.id==='i2SupNew'){$('i2SupW').hidden=!$('i2SupW').hidden;if(!$('i2SupW').hidden)$('i2SupName').focus();return}
  if(t.id==='i2SupSave'){const name=$('i2SupName').value.trim(),m=$('i2RMsg');if(!name){m.className='msg err';m.textContent='نام تأمین‌کننده را بنویسید.';return}t.disabled=true;
    try{const j=await api('invSup',{s:{name,phone:$('i2SupPh').value.trim()}});await pollInv(true);i2RecvRead();INV2.recv.sup=j.id;i2RecvDraw();toast('تأمین‌کننده اضافه شد.')}catch(err){m.className='msg err';m.textContent=err.message}finally{t.disabled=false}return}
  if(t.id==='i2RSave'){i2RecvSave(t,false);return}if(t.id==='i2Again'){i2RecvSave($('i2RSave'),true);return}if(t.id==='i2RClose'){i2Close();return}
  if(t.dataset.i2ck!==undefined){INV2.cntK=t.dataset.i2ck;i2Render($('invBody'),true);return}
  if(t.id==='i2CntSave'){i2CntSave(t);return}if(t.id==='i2CntClr'){INV2.cnt={};i2Render($('invBody'),true);return}
  if(t.id==='i2PoNew'){i2OpenRecv({mode:'po'});return}
  if(t.id==='i2PoPrint'){if(INV2.poCur)printHTML(i2PoDoc(INV2.poCur));return}if(t.id==='i2PoPdf'){t.disabled=true;try{await i2PoPdf()}finally{t.disabled=false}return}
  if(t.dataset.i2po){const [k,id]=t.dataset.i2po.split(':');
    if(k==='v'){try{await i2PoShow(id)}catch(err){toast(err.message,1)}return}
    if(k==='c'){if(!t.dataset.armed){t.dataset.armed='1';t.textContent='لغو؟ دوباره بزنید';setTimeout(()=>{delete t.dataset.armed;t.textContent='لغو'},4000);return}try{await api('invPo',{op:'cancel',id});toast('سفارش لغو شد.');INV2.po=null;i2Render($('invBody'),true)}catch(err){toast(err.message,1)}return}
    if(k==='r'){try{const j=await api('invPo',{op:'get',id}),it=x=>(INV.items||[]).find(i=>i.id===x);const lines=j.lines.filter(l=>l.qty>l.got).map(l=>({l:i2Lbl(it(l.item)),item:l.item,n:l.qty-l.got,p:l.price||0}));
      i2OpenRecv({po:j.po.id,poNo:j.po.no,sup:j.po.sup,lines:lines.length?lines:[{}]})}catch(err){toast(err.message,1)}return}}});
document.addEventListener('input',e=>{const t=e.target;
  if(t.dataset&&t.dataset.i2l){const [i,k]=t.dataset.i2l.split(':'),l=INV2.recv&&INV2.recv.lines[+i];if(!l)return;if(k==='l'){l.l=t.value;delete l.item;delete l.spec}else if(k==='n')l.n=num(t.value);else{l.p=mnum(t.value);t.value=l.p?fa(l.p):''}i2LineSum();return}
  if(t.dataset&&t.dataset.i2c){const v=toEn(t.value).trim();if(v==='')delete INV2.cnt[t.dataset.i2c];else{const n=parseInt(v.replace(/[^\d]/g,''),10);if(isFinite(n))INV2.cnt[t.dataset.i2c]=n}i2CntDiff();return}
  if(t.id==='i2CntQ'){INV2.cntQ=t.value;const pos=t.selectionStart;i2Render($('invBody'),true);const q=$('i2CntQ');if(q){q.focus();try{q.setSelectionRange(pos,pos)}catch(err){}}return}
  if(t.id==='i2bAmt'||t.id==='ivPrice'){const n=mnum(t.value);t.value=n?fa(n):''}
  if(t.id==='i2From'||t.id==='i2To'){INV2.pk='c';document.querySelectorAll('[data-i2pre]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.i2pre==='c'))}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target&&e.target.closest&&e.target.closest('.i2bar')){e.preventDefault();i2Run()}});
document.addEventListener('change',e=>{if(e.target&&e.target.id==='i2Sel')i2SetRep(e.target.value)});

