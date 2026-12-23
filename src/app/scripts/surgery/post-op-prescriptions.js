/* -- post-op instructions + prescriptions: templates edited by doctor/consultant, given by the surgery assistant on surgery day -- */
const RX={tpl:null,edit:null};
const rxKL={post:'دستور بعد از جراحی',rx:'نسخه'};
async function loadRx(){try{const j=await api('rxGet');RX.tpl=j.tpl;RX.edit=JSON.parse(JSON.stringify(j.tpl.items||[]));renderRx()}catch(e){$('rxEd').innerHTML=`<div class="empty">${esc(e.message)}</div>`}}
function renderRx(){const T=RX.tpl||{},E=RX.edit||[];
  $('rxSt').innerHTML=T.approved?`<span class="pill done">تأیید پزشک</span> <span class="note">آخرین ذخیره ${T.at?esc(jt(T.at)):''}${T.by?' · '+esc(T.by):''}</span>`:`<span class="pill wait">در انتظار تأیید پزشک</span> <span class="note">تا پزشک قالب‌ها را بازبینی و ذخیره نکند، دستیار جراحی نمی‌تواند آن‌ها را چاپ کند.${ROLE==='consultant'?' (ذخیره با ورود مشاور، تأیید پزشک را برمی‌دارد.)':''}</span>`;
  $('rxEd').innerHTML=E.map((x,i)=>`<div class="card rxc"><div class="fields"><label class="f">عنوان<input data-rxf="title" data-rxi="${i}" value="${esc(x.title)}"></label><label class="f">نوع<select data-rxf="kind" data-rxi="${i}"><option value="post"${x.kind==='post'?' selected':''}>دستور بعد از جراحی</option><option value="rx"${x.kind==='rx'?' selected':''}>نسخه (دارو)</option></select></label></div>
    <label class="f full">متن <small class="note">${x.kind==='rx'?'هر دارو در یک خط: نام دارو — دوز — دفعات — مدت':'هر دستور در یک خط'}</small><textarea rows="${Math.min(12,Math.max(4,(x.text||'').split('\n').length+1))}" data-rxf="text" data-rxi="${i}">${esc(x.text)}</textarea></label>
    <div class="btns"><button class="btn sm ghost danger" type="button" data-rxdel="${i}">حذف این قالب</button></div></div>`).join('')||'<div class="empty">قالبی نیست؛ یکی اضافه کنید.</div>'}
function rxDoc(name,items){const ph=SET.phone?esc(faD(SET.phone)):'',d=todayJ();
  return `<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><title>${esc(name)}</title><style>@page{size:A5;margin:12mm}body{font-family:Vazirmatn,Tahoma,sans-serif;color:#111;font-size:12.5px;line-height:1.9}
  .hd{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid #0a7680;padding-bottom:6px;margin-bottom:10px}.hd b{font-size:15px;color:#0a7680}.hd small{color:#555}
  h2{font-size:13.5px;margin:12px 0 4px;color:#0a7680}ol,ul{margin:0;padding-inline-start:20px}.rx li{font-weight:700}.ft{margin-top:18px;border-top:1px solid #ccc;padding-top:6px;color:#555;font-size:11px;display:flex;justify-content:space-between}.sg{margin-top:26px;text-align:left}</style></head><body>
  <div class="hd"><div><b>${esc(SET.clinic||'')}</b><br><small>${esc(SET.doctor||'')}</small></div><div><small>تاریخ: ${esc(d)}</small><br><small>بیمار: <b>${esc(name)}</b></small></div></div>
  ${items.map(x=>`<h2>${x.kind==='rx'?'℞ ':''}${esc(x.title)}</h2><${x.kind==='rx'?'ol class="rx"':'ul'}>${String(x.text||'').split('\n').map(l=>l.trim()).filter(Boolean).map(l=>`<li>${esc(l)}</li>`).join('')}</${x.kind==='rx'?'ol':'ul'}>`).join('')}
  ${items.some(x=>x.kind==='rx')?'<div class="sg">مهر و امضای پزشک</div>':''}<div class="ft"><span>${ph?'تلفن کلینیک: '+ph:''}</span><span>در صورت خونریزی شدید، تب یا تورم رو به افزایش تماس بگیرید.</span></div></body></html>`}
/* rxOpen — p5 base + archive/ui.js (reception: after printing from the discharge list, refresh so the row turns green) */
async function rxOpen(pid,name){const s=mkSheet('rxSheet',`<h3>${ROLE==='staff'?'تحویل دستور بعد از جراحی و نسخه':'دستور بعد از جراحی و نسخه'} · ${esc(name||'')}</h3><div id="rxPick"><div class="empty">در حال بارگذاری…</div></div><div class="msg" id="rxMsg"></div>
  <div class="btns" style="flex-wrap:wrap"><button class="btn" type="button" id="rxGo">${ROLE==='staff'?'ثبت تحویل در پرونده':'ثبت در پرونده و چاپ'}</button><button class="btn ghost" type="button" id="rxClose">بستن</button></div>`);s.hidden=false;RX.give={pid,name};
  try{const j=await api('rxGet');RX.tpl=j.tpl;const T=j.tpl;
    $('rxPick').innerHTML=(T.approved?'':'<div class="msg err">پزشک هنوز قالب‌ها را تأیید نکرده؛ از پزشک بخواهید یک بار بخش «نسخه‌ها» را بازبینی و ذخیره کند.</div>')+
      (T.items||[]).map(x=>`<label class="agree rxp"><input type="checkbox" data-rxpick="${esc(x.id)}"${T.approved&&(x.kind==='rx'||/ایمپلنت/.test(x.title))?' checked':''}${T.approved?'':' disabled'}> <span><b>${esc(x.title)}</b> <small class="note">${esc(rxKL[x.kind])}</small></span></label>`).join('');
    $('rxGo').disabled=!T.approved}catch(e){$('rxPick').innerHTML=`<div class="empty">${esc(e.message)}</div>`}
  if(ROLE==='staff'){const g=$('rxGo');if(g)g.addEventListener('click',()=>setTimeout(()=>pollQ(true),1500))}}
document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('button');if(!t)return;
  if(t.id==='tabRx'){if(dirty&&!$('viewForm').hidden){alertMsg('اول فرم را ذخیره کنید.');return}show('rx');return}
  if(t.id==='rxAdd'){RX.edit.push({id:'',kind:'post',title:'',text:''});renderRx();return}
  if(t.dataset.rxdel!==undefined){if(!arm2(t))return;RX.edit.splice(+t.dataset.rxdel,1);renderRx();return}
  if(t.id==='rxSave'){const m=$('rxSMsg');t.disabled=true;try{const j=await api('rxSave',{items:RX.edit});RX.tpl=j.tpl;RX.edit=JSON.parse(JSON.stringify(j.tpl.items));renderRx();m.className='msg ok';m.textContent=j.tpl.approved?'ذخیره و تأیید شد؛ دستیار جراحی از روز جراحی می‌تواند چاپ کند.':'ذخیره شد؛ برای استفاده باید پزشک تأیید کند.'}catch(err){m.className='msg err';m.textContent=err.message}finally{t.disabled=false}return}
  if(t.id==='rxReset'){if(!arm2(t))return;RX.edit=JSON.parse(JSON.stringify((RX.tpl&&RX.tpl.items)||[]));renderRx();return}
  if(t.id==='sdRx'&&SD){rxOpen(SD.pid||SD.rec.id,SD.rec.h&&SD.rec.h.name);return}
  if(t.id==='rxClose'){$('rxSheet').hidden=true;return}
  if(t.id==='rxGo'&&RX.give){const m=$('rxMsg'),ids=[...document.querySelectorAll('[data-rxpick]:checked')].map(i=>i.dataset.rxpick);if(!ids.length){m.className='msg err';m.textContent='دست‌کم یک مورد را انتخاب کنید.';return}
    t.disabled=true;try{const j=await api('rxGive',{id:RX.give.pid,ids});if(ROLE==='staff'){/* rcp1: reception records what was given, nothing is printed */m.className='msg ok';m.textContent='تحویل نسخه و دستورات در پرونده ثبت شد.';if(!(typeof RX_DIS!=='undefined'&&RX_DIS)){toast(m.textContent);rcpDone('rxSheet')}}else{printHTML(rxDoc(RX.give.name||'',j.items));m.className='msg ok';m.textContent='در پرونده ثبت شد و به پرینتر رفت. بیمار در لینک پرونده‌اش هم آن را می‌بیند.'}}catch(err){m.className='msg err';m.textContent=err.message}finally{t.disabled=false}return}});
document.addEventListener('input',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.rxf&&RX.edit){const x=RX.edit[+t.dataset.rxi];if(x)x[t.dataset.rxf]=t.value}});
document.addEventListener('change',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.rxf==='kind'&&RX.edit){const x=RX.edit[+t.dataset.rxi];if(x){x.kind=t.value;renderRx()}}});
