/* row menu */
/* openLabOrderMenu: base + lab7 (hideLabEditButtons) */
function openLabOrderMenuBase(lid){menu:{const F=Object.values(L5.list).flatMap(v=>v.items||[]),x=F.find(i=>i.id===lid)||LB.items.find(i=>i.id===lid);if(!x)break menu;const d=x.data||{},sup=l5Sup(),B=[];
  const b=(attr,l,cls)=>B.push(`<button type="button" class="btn ${cls||'ghost'}" ${attr}>${l}</button>`);
  if(!d.del){b(`data-l5edit="${l6Esc(lid)}"`,'ویرایش');if(sup)b(`data-l6a="del" data-lid="${l6Esc(lid)}"`,'حذف','ghost danger')}else if(sup)b(`data-l6a="undel" data-lid="${l6Esc(lid)}"`,'برگرداندن سفارش حذف‌شده','main');
  b(`data-l4open="${l6Esc(lid)}"`,'مشاهده');
  if(!d.del&&sup){if(x.inv)b(`data-l5inv="${l6Esc(x.inv.id)}"`,'مشاهده‌ی ردیف فاکتور');else if(['making','ready','done'].includes(x.st))b(`data-l5mkinv="${l6Esc(lid)}"`,'صدور فاکتور (ردیف دفتر معین)')}
  if(!d.del&&['making','ready','done'].includes(x.st)){b(`data-l6a="renew" data-lid="${l6Esc(lid)}"`,'تجدید کار');b(`data-l6a="renewall" data-lid="${l6Esc(lid)}"`,'تجدید کار کلی')}
  if(!d.del&&x.st==='making')b(`data-l6a="reproc" data-lid="${l6Esc(lid)}"`,'تغییر پروسه از این مرحله');
  b(`data-l6a="note" data-lid="${l6Esc(lid)}"`,'اضافه کردن یادداشت');b(`data-l2prt="${l6Esc(lid)}"`,'چاپ برگه‌ی سفارش');
  const s=mkSheet('l6MenuSh',`<h3>سفارش #${l2No(x.no)} — ${l6Esc(x.name)}</h3><div class="l6mbtn">${B.join('')}</div><div class="btns"><button class="btn ghost" type="button" id="l6MenuX">بستن</button></div>`);s.style.zIndex=62;s.hidden=false;
  $('l6MenuX').onclick=()=>s.hidden=true;s.onclick=e=>{if(e.target.closest('.l6mbtn button'))s.hidden=true}}
  hideLabEditButtons($('l6MenuSh'))}
/* openLabOrderMenu layer 1 (was app/scripts/lab/lab-order-returns-renewals.js) */
function openLabOrderMenu(id){const r=openLabOrderMenuBase.apply(this,arguments);Promise.resolve(r).then(()=>{try{const s=$('l6MenuSh'),box=s&&!s.hidden&&s.querySelector('.l6mbtn'),x=m25Find(id);if(!box||!x||box.querySelector('[data-m25ret],[data-m25undo]'))return;const d=x.data||{};if(d.del)return;
  if(d.mrj)box.insertAdjacentHTML('beforeend',`<button type="button" class="btn ghost" data-m25undo="${esc(id)}">لغو مرجوعی</button>`);
  else if(['ready','done'].includes(x.st))box.insertAdjacentHTML('beforeend',`<button type="button" class="btn ghost" data-m25ret="${esc(id)}">مرجوع سفارش</button>`)}catch(e){}});return r}
const l6Done=(m)=>{toast(m);try{pollLab(true)}catch(e){}setTimeout(()=>{try{refreshLabView()}catch(e){}const sh=$('l2Sheet');if(L2.ord&&L2.ord.id&&sh&&!sh.hidden)try{loadLabOrder(L2.ord.id)}catch(e){}},400)};
async function loadLabOrderSteps(lid){const j=await api('labOrder',{lid});return j}
async function runLabOrderAction(a,lid,el){const L5L=()=>Object.values(L5.list).flatMap(v=>v.items||[]);const x=L5L().find(i=>i.id===lid)||LB.items.find(i=>i.id===lid)||(L2.ord&&L2.ord.order&&L2.ord.order.id===lid?L2.ord.order:null);const nm=x?`#${l2No(x.no)} ${x.name}`:'';
  try{if(a==='del'){const r=await labAskDialog('حذف سفارش '+nm,[{type:'html',html:'<p class="note">سفارش از همه‌ی لیست‌ها، میز کار و دفتر معین بیرون می‌رود و در «سفارشات حذف‌شده» می‌ماند؛ از همان‌جا برگرداندنی است.</p>'},{k:'reason',l:'دلیل حذف',type:'textarea',req:1,full:1}],'حذف سفارش');if(!r)return;await api('lab5',{op:'del',lid,reason:r.reason});l6Done('سفارش حذف شد؛ در «سفارشات حذف‌شده» است.');return}
    if(a==='undel'){await api('lab5',{op:'undel',lid});l6Done('سفارش برگردانده شد.');return}
    if(a==='note'){const r=await labAskDialog('یادداشت سفارش '+nm,[{k:'t',l:'یادداشت',type:'textarea',req:1,full:1}],'ثبت');if(!r)return;await sendLabOnce({op:'onote',lid,text:r.t});l6Done('یادداشت ثبت شد.');return}
    if(a==='renew'||a==='renewall'){let opts=[];if(a==='renew'){const j=await loadLabOrderSteps(lid),P=((j.order.data||{}).parts||[]);opts=j.steps.map(s=>[s.idx,fa(s.idx+1)+'. '+(s.part?((P.find(p=>p.p===s.part)||{}).label||'')+' — ':'')+s.dname+' ('+(L2_STL[s.st]||s.st)+')'])}
      const r=await labAskDialog((a==='renew'?'تجدید کار ':'تجدید کار کلی ')+nm,(a==='renew'?[{k:'from',l:'از کدام مرحله دوباره ساخته شود؟',type:'select',v:'',opts}]:[{type:'html',html:'<p class="note">همه‌ی مراحل از نو باز می‌شوند و کار به «در حال ساخت» برمی‌گردد.</p>'}]).concat([{k:'reason',l:'دلیل تجدید',type:'textarea',req:1,full:1}]),'تجدید کار');if(!r)return;
      await sendLabOnce({op:'renew',lid,from:a==='renew'?r.from:'',reason:r.reason});l6Done('کار تجدید شد؛ مراحل در میز کار است.');return}
    if(a==='reproc')return reprocessLabOrderPart(lid,el&&el.dataset.part);
    if(a==='test'){const it=['تست پرسلن','تست فریم','تست تری اختصاصی جهت قالب اصلی','ارسال جهت کست ریکورد (و کس ریم)','ارسال جهت تست چیدمان دندان ها','try in','تست رنگ','ارسال جهت انتخاب اباتمنت'],cur=(x&&x.data&&x.data.test)||null;
      const s=mkSheet('l6TestSh',`<h3>موارد کنترل مشتری — ${l6Esc(nm)}</h3>${cur?`<div class="qwarn">در حال تست از ${l6Esc(jt(cur.at))}: ${l6Esc(cur.items.join('، '))}</div>`:''}<div class="l6chk">${it.map((v,i)=>`<label class="chk"><input type="checkbox" value="${l6Esc(v)}"${cur&&cur.items.includes(v)?' checked':''}> ${l6Esc(v)}</label>`).join('')}</div><label class="f full">توضیحات موقع ارسال تست<textarea id="l6tN" rows="3">${l6Esc(cur?cur.note:'')}</textarea></label><div class="msg" id="l6tM"></div><div class="btns"><button class="btn" type="button" id="l6tOk">ارسال جهت تست</button>${cur?'<button class="btn ghost" type="button" id="l6tEnd">پایان تست</button>':''}<button class="btn ghost" type="button" id="l6tX">انصراف</button></div>`);
      s.style.zIndex=66;s.hidden=false;$('l6tX').onclick=()=>s.hidden=true;if($('l6tEnd'))$('l6tEnd').onclick=async()=>{try{await api('lab5',{op:'testClear',lid});s.hidden=true;l6Done('تست تمام شد.')}catch(e){$('l6tM').className='msg err';$('l6tM').textContent=e.message}};
      $('l6tOk').onclick=async()=>{const items=[...s.querySelectorAll('.l6chk input:checked')].map(i=>i.value);try{await api('lab5',{op:'test',lid,items,note:$('l6tN').value.trim()});s.hidden=true;l6Done('سفارش در «فقط تست‌ها» است.')}catch(e){$('l6tM').className='msg err';$('l6tM').textContent=e.message}};return}
    if(a==='finish'){if(!await uxConfirm('همه‌ی مراحل این کار تکمیل‌شده ثبت شود؟','تکمیل همه‌ی مراحل',false))return;await api('lab5',{op:'finishAll',lid});l6Done('همه‌ی مراحل تکمیل شد؛ آماده‌ی ارسال.');return}}
  catch(e){alertMsg(e.message)}}
async function reprocessLabOrderPart(lid,part){let j,D;try{j=await loadLabOrderSteps(lid);D=await l2Defs()}catch(e){alertMsg(e.message);return}const o=j.order,d=o.data||{},P=d.parts||[],steps=j.steps,procs=D.procs.filter(p=>p.active&&p.steps.length);
  const pn=id=>(D.depts.find(z=>z.id===Number(id))||{}).name||'؟';
  const s=mkSheet('l6RpSh',`<h3>تغییر پروسه از این مرحله — #${l2No(o.no)} ${l6Esc(o.name)}</h3><p class="note">مراحل انجام‌شده می‌مانند؛ مراحل انجام‌نشده (و در دست) برداشته می‌شوند و بقیه از پروسه‌ی تازه می‌آید.</p>
    <div class="fields">${P.length?`<label class="f full">بخش<select id="l6rpP">${P.map(p=>`<option value="${l6Esc(p.p)}"${p.p===part?' selected':''}>${l6Esc(p.label)} — ${l6Esc(p.wt)} (${l6Esc(p.procName||'')})</option>`).join('')}</select></label>`:''}
    <label class="f full">پروسه‌ی تازه<select id="l6rpR"><option value="">— انتخاب —</option>${procs.map(p=>`<option value="${p.id}">${l6Esc(p.name)} (${fa(p.steps.length)} مرحله)</option>`).join('')}</select></label>
    <label class="f full">شروع از مرحله‌ی<select id="l6rpS"></select></label><label class="f full">توضیح (اختیاری)<input id="l6rpN"></label></div><div class="note" id="l6rpI"></div><div class="msg" id="l6rpM"></div>
    <div class="btns"><button class="btn" type="button" id="l6rpOk">تغییر پروسه</button><button class="btn ghost" type="button" id="l6rpX">انصراف</button></div>`);s.style.zIndex=66;s.hidden=false;
  const upd=()=>{const pr=procs.find(p=>String(p.id)===$('l6rpR').value),pp=$('l6rpP')?$('l6rpP').value:'',mine=steps.filter(x=>(x.part||'')===pp);
    $('l6rpS').innerHTML=pr?pr.steps.map((x,i)=>`<option value="${i}">${fa(i+1)}. ${l6Esc(pn(x.d))}</option>`).join(''):'';
    $('l6rpI').textContent='انجام‌شده (می‌ماند): '+(mine.filter(l2Done).map(x=>x.dname).join('، ')||'—')+' · برداشته می‌شود: '+(mine.filter(x=>!l2Done(x)).map(x=>x.dname+(x.st==='acc'?' (در دست '+(x.acc_name||'')+')':'')).join('، ')||'—')};
  $('l6rpR').onchange=upd;if($('l6rpP'))$('l6rpP').onchange=upd;upd();$('l6rpX').onclick=()=>s.hidden=true;
  $('l6rpOk').onclick=async()=>{const B=$('l6rpOk');B.disabled=true;try{await api('lab5',{op:'reproc',lid,part:$('l6rpP')?$('l6rpP').value:'',proc:$('l6rpR').value,start:$('l6rpS').value,note:$('l6rpN').value.trim()});s.hidden=true;l6Done('پروسه عوض شد.')}catch(e){$('l6rpM').className='msg err';$('l6rpM').textContent=e.message;B.disabled=false}}}
