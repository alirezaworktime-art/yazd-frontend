/* ===== centers (طرف حساب) and their doctors ===== */
const listLabAccounts=()=>((labOrSessionState.boot||{}).accts||[]);
const isLabAccountVisible=a=>a&&a.active&&!a.hid;
const listLabCenters=sel=>listLabAccounts().filter(a=>!a.parent&&(isLabAccountVisible(a)||a.id===sel)).sort((a,b)=>String(a.name).localeCompare(String(b.name),'fa'));
const listDoctorsOfCenter=(id,all)=>listLabAccounts().filter(a=>a.parent===id&&(all||isLabAccountVisible(a))).sort((a,b)=>String(a.name).localeCompare(String(b.name),'fa'));
async function renderLabAccountsList(L){await loadLabBootData(true).catch(e=>{L.innerHTML=`<div class="empty">${esc(e.message)}</div>`});const B=labOrSessionState.boot;if(!B)return;const pl=id=>(B.plists.find(p=>p.id===id)||{}).name||'',sup=isLabSupervisor(),A=listLabAccounts();
  const C=A.filter(a=>!a.parent&&(labViewState.showHid||!a.hid)).sort((a,b)=>String(a.name).localeCompare(String(b.name),'fa'));
  const row=(a,kid)=>{const n=kid?0:listDoctorsOfCenter(a.id,1).filter(k=>labViewState.showHid||!k.hid).length,st=a.hid?'<small class="meta l8tag">پنهان</small>':a.active?'':'<small class="meta l8tag">غیرفعال</small>';
    return `<tr class="${isLabAccountVisible(a)?'':'off '}${kid?'l8kid':'l8cen'}" data-l8row="${esc(a.id)}" data-l5an="${esc([a.name,a.clinic,a.phone,a.code,kid?(findLabAccount(a.parent)||{}).name:''].join(' '))}" data-par="${esc(kid?a.parent:a.id)}" tabindex="0" aria-label="ویرایش ${esc(a.name)}">
      <td>${kid?'<span class="l8tr" aria-hidden="true">↳</span>':''}<b>${esc(a.name)}</b> ${st}</td><td>${kid?'پزشک (درخواست کننده)':a.kind==='clinic'?'مرکز / کلینیک':'پزشک مستقل'}</td><td>${kid?esc((findLabAccount(a.parent)||{}).name||''):n?formatNumber(n)+' پزشک':'—'}</td><td class="ltr">${esc(toPersianDigits(a.phone||''))}</td><td>${kid?'':esc(pl(a.plist)||'—')}</td>
      <td><div class="acts">${kid?'':`<button type="button" class="btn sm ghost" data-l8kid="${esc(a.id)}">＋ پزشک</button>`}<button type="button" class="btn sm ghost" data-l8ac="${esc(a.id)}">ویرایش</button><button type="button" class="btn sm ghost" data-l5led="${esc(a.id)}">دفتر معین</button>${sup?(a.hid?`<button type="button" class="btn sm ghost" data-l8show="${esc(a.id)}">برگرداندن</button>`:`<button type="button" class="btn sm ghost danger" data-l8del="${esc(a.id)}">حذف</button>`):''}</div></td></tr>`};
  const orph=A.filter(a=>a.parent&&!A.some(c=>c.id===a.parent));
  L.innerHTML=`<div class="acts l8acbar">${sup?'<button type="button" class="btn sm main" data-l8ac="">＋ مرکز / طرف حساب تازه</button>':''}<input type="search" id="l5aq" placeholder="جست‌وجوی مرکز، پزشک، تلفن" aria-label="جست‌وجوی طرف حساب"><label class="chk"><input type="checkbox" id="l8hid"${labViewState.showHid?' checked':''}> نمایش غیرفعال و پنهان‌ها</label>${sup?'<button type="button" class="btn sm ghost" id="l8mig">پیوند پزشکان به مراکز</button>':''}</div>
    <p class="note">«طرف حساب» مرکزی است که فاکتور و دفتر معین به نام آن است. پزشک‌های هر مرکز فقط «درخواست کننده» هستند؛ با انتخاب مرکز در ثبت سفارش، فقط پزشک‌های همان مرکز پیشنهاد می‌شوند.</p>
    <div class="l5tw"><table class="tbl l5t l8act"><thead><tr><th>نام</th><th>نوع</th><th>پزشک‌ها / مرکز</th><th>تلفن</th><th>لیست قیمت</th><th></th></tr></thead><tbody>${C.map(c=>row(c,0)+listDoctorsOfCenter(c.id,1).filter(k=>labViewState.showHid||!k.hid).map(k=>row(k,1)).join('')).join('')}${orph.map(k=>row(k,1)).join('')}</tbody></table></div>`;
  $('l5aq').oninput=e=>{const q=normalizeLabSearchText(e.target.value);const R=[...L.querySelectorAll('[data-l8row]')];const hit=new Set(R.filter(r=>!q||normalizeLabSearchText(r.dataset.l5an).includes(q)).map(r=>r.dataset.par));R.forEach(r=>r.hidden=!!q&&!normalizeLabSearchText(r.dataset.l5an).includes(q)&&!(r.classList.contains('l8cen')&&hit.has(r.dataset.par)))};
  $('l8hid').onchange=e=>{labViewState.showHid=e.target.checked?1:0;renderLabAccountsList(L)};if($('l8mig'))$('l8mig').onclick=linkDoctorsToLabCenters}
async function editLabAccountForm(id,parent,showError){const B=await loadLabBootData(),a=B.accts.find(x=>x.id===id)||{active:1,kind:'clinic',parent:parent||''};const kid=!!(a.parent||parent);
  const cen=listLabCenters(a.parent||parent).filter(c=>c.id!==a.id&&!c.parent).map(c=>[c.id,c.name]);
  const F=kid?[{k:'name',l:'نام پزشک',v:a.name,req:1,full:1},{k:'parent',l:'مرکز',type:'select',v:a.parent||parent||'',opts:cen,full:1},{k:'phone',l:'تلفن',v:a.phone},{k:'active',l:'وضعیت',type:'select',v:a.active?'1':'0',opts:[['1','فعال'],['0','غیرفعال']]},{k:'note',l:'یادداشت',v:a.note,full:1}]
    :[{k:'name',l:'نام',v:a.name,req:1,full:1},{k:'kind',l:'نوع',type:'select',v:a.kind,opts:[['clinic','مرکز / کلینیک'],['doctor','پزشک مستقل (بدون مرکز)']]},{k:'phone',l:'تلفن',v:a.phone},{k:'code',l:'کد',v:a.code},{k:'plist',l:'لیست قیمت',type:'select',v:a.plist||'',opts:[['','— ندارد —']].concat(B.plists.map(p=>[p.id,p.name]))},{k:'active',l:'وضعیت',type:'select',v:a.active?'1':'0',opts:[['1','فعال'],['0','غیرفعال']]},{k:'note',l:'یادداشت',v:a.note,full:1}];
  const r=await askLabDialog(kid?(a.id?'ویرایش پزشک':'پزشک تازه'+(parent?' — '+((findLabAccount(parent)||{}).name||''):'')):(a.id?'ویرایش طرف حساب':'مرکز / طرف حساب تازه'),F,'ذخیره');if(!r)return;
  const x=kid?{id:a.id||'',name:r.name,kind:'doctor',parent:r.parent,clinic:(findLabAccount(r.parent)||{}).name||'',phone:r.phone,code:a.code||'',plist:a.plist||'',active:r.active,note:r.note}:Object.assign({id:a.id||'',clinic:a.clinic||''},r);
  try{await api('lab5',{op:'acctSave',x});toast('ذخیره شد.');await loadLabBootData(true);renderLab()}catch(e){showError(e.message)}}
/* editedLabAccount marks the account whose extra fields the dialog shows (lab/lab-ask-dialog.js); an error of the save is a red toast */
async function editLabAccount(id,parent){editedLabAccount={id:id||''};try{return await editLabAccountForm(id,parent,m=>toast(m,1))}finally{editedLabAccount=null}}
async function deleteLabAccount(id){let u;try{u=await api('lab5',{op:'acctUse',id})}catch(e){alertMsg(e.message);return}
  const P=[u.orders&&formatNumber(u.orders)+' سفارش',u.inv&&formatNumber(u.inv)+' ردیف دفتر معین',u.pay&&formatNumber(u.pay)+' دریافتی',u.fac&&formatNumber(u.fac)+' فاکتور',u.kids&&formatNumber(u.kids)+' پزشک زیرمجموعه',u.def&&'طرف حساب پیش‌فرض سفارش‌های کلینیک'].filter(Boolean);
  const msg=u.used?`«${u.name}» استفاده شده است (${P.join('، ')}). حذف کامل ممکن نیست؛ غیرفعال و از فهرست‌ها پنهان می‌شود. سوابق و دفتر معین آن می‌ماند و از «نمایش غیرفعال و پنهان‌ها» برمی‌گردد.`:`«${u.name}» هیچ سفارش، فاکتور، پرداخت یا پزشکی ندارد و کامل حذف می‌شود.`;
  if(!await confirmDialog(msg,u.used?'غیرفعال و پنهان':'حذف کامل',true,'حذف طرف حساب'))return;
  try{const j=await api('lab5',{op:'acctDel',id});toast(j.hard?'حذف شد.':'غیرفعال و پنهان شد.');await loadLabBootData(true);renderLab()}catch(e){alertMsg(e.message)}}
async function linkDoctorsToLabCenters(){let j;try{j=await api('lab5',{op:'migProp'})}catch(e){alertMsg(e.message);return}
  const sh=createSheet('l8MigSh',`<h3>پیوند پزشکان به مراکز</h3><p class="note">پزشک‌هایی که نام کلینیکِ ثبت‌شده‌ی آن‌ها با یک مرکز یکی است. با «اعمال» زیر همان مرکز می‌روند و از آن پس فقط «درخواست کننده» هستند. سفارش‌ها، فاکتورها و دفتر معین گذشته‌ی آن‌ها روی حساب خودشان می‌ماند.</p>
    ${j.pairs.length?`<div class="l5tw"><table class="tbl l5t"><thead><tr><th><input type="checkbox" id="l8mAll" checked aria-label="انتخاب همه"></th><th>پزشک</th><th>کلینیک (متن)</th><th>مرکز</th></tr></thead><tbody>${j.pairs.map(p=>`<tr><td><input type="checkbox" data-l8mp="${esc(p.id)}" data-par="${esc(p.parent)}" checked aria-label="${esc(p.name)}"></td><td>${esc(p.name)}</td><td>${esc(p.clinic)}</td><td><b>${esc(p.parentName)}</b>${p.how==='exact'?'':' <small class="meta">(نام نزدیک)</small>'}</td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">موردی برای پیوند نمانده است.</div>'}
    ${j.unmatched.length?`<p class="note">مرکز هم‌نام پیدا نشد (${formatNumber(j.unmatched.length)}): ${esc(j.unmatched.map(u=>u.name+' — '+u.clinic).join('، '))}</p>`:''}<div class="msg" id="l8mM"></div>
    <div class="btns">${j.pairs.length?'<button class="btn" type="button" id="l8mOk">اعمال</button>':''}<button class="btn ghost" type="button" id="l8mX">بستن</button></div>`);
  sh.style.zIndex=66;sh.hidden=false;$('l8mX').onclick=()=>sh.hidden=true;if($('l8mAll'))$('l8mAll').onchange=e=>sh.querySelectorAll('[data-l8mp]').forEach(c=>c.checked=e.target.checked);
  if($('l8mOk'))$('l8mOk').onclick=async()=>{const pairs=[...sh.querySelectorAll('[data-l8mp]:checked')].map(c=>({id:c.dataset.l8mp,parent:c.dataset.par}));if(!pairs.length)return;
    if(!await confirmDialog(formatNumber(pairs.length)+' پزشک زیر مرکز خودشان می‌روند. ادامه می‌دهید؟','اعمال',false,'پیوند پزشکان'))return;
    try{const r=await api('lab5',{op:'migRun',pairs});sh.hidden=true;toast(formatNumber(r.n)+' پزشک به مرکز پیوند خورد.');await loadLabBootData(true);renderLab()}catch(e){$('l8mM').className='msg err';$('l8mM').textContent=e.message}}}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-l8ac],[data-l8kid],[data-l8del],[data-l8show],[data-l8pdel],[data-l8dc],[data-l8bf]');if(!t)return;
  if(t.dataset.l8ac!==undefined){e.stopPropagation();editLabAccount(t.dataset.l8ac);return}
  if(t.dataset.l8kid){editLabAccount('',t.dataset.l8kid);return}
  if(t.dataset.l8del){deleteLabAccount(t.dataset.l8del);return}
  if(t.dataset.l8show){api('lab5',{op:'acctShow',id:t.dataset.l8show}).then(()=>loadLabBootData(true)).then(()=>{toast('برگردانده شد.');renderLab()}).catch(x=>alertMsg(x.message));return}
  if(t.dataset.l8pdel){deleteLabProcess(Number(t.dataset.l8pdel));return}
  if(t.dataset.l8dc){openLabDeptStep(t.dataset.lid,t.dataset.l8dc);return}
  if(t.dataset.l8bf){labViewState.boxF=t.dataset.l8bf;const L=$('lbList');if(L&&labViewState.boxJ)drawLabBoxes(L);return}});
/* a click on a definition card / account row opens its edit page */
document.addEventListener('click',e=>{const it=e.target.closest&&e.target.closest('.item.l8click,[data-l8row]');if(!it||e.target.closest('button,a,input,select,label,textarea,summary'))return;const b=it.querySelector('[data-l2de],[data-l8ac]');if(b)b.click()});
document.addEventListener('keydown',e=>{const t=e.target;if(!t||!t.matches||!(e.key==='Enter'||e.key===' '))return;
  if(t.matches('.item.l8click,[data-l8row]')){e.preventDefault();const b=t.querySelector('[data-l2de],[data-l8ac]');if(b)b.click()}
  else if(t.matches('.h9drop,.l8bx')){e.preventDefault();t.click()}});

/* ---------- m26 (owner, 2026-11-13): lab definitions like the lab's own site — department «تست لازم» + description, account numbers / e-mail / region / address, bulk delete of empty boxes ---------- */
const LAB_ACCOUNT_EXTRA_FIELDS=[['tel','تلفن ثابت'],['m2','موبایل ۲'],['m3','موبایل ۳'],['m4','موبایل ۴'],['t2','تلفن ثابت ۲'],['t3','تلفن ثابت ۳'],['t4','تلفن ثابت ۴'],['email','ایمیل'],['region','منطقه'],['prov','استان'],['city','شهر'],['addr','آدرس']];
const parseLabAccountExtras=a=>{try{return a&&a.ext?(typeof a.ext==='string'?JSON.parse(a.ext):a.ext)||{}:{}}catch(e){return {}}};
let editedLabAccount=null;

/* accounts table: the other numbers, e-mail and place under the phone */
function decorateLabAccountRows(){try{if(labOrSessionState.sec!=='d/acct')return;const A=((labOrSessionState.boot||{}).accts)||[];document.querySelectorAll('#viewLab tr[data-l5an]').forEach(tr=>{if(tr.dataset.m26)return;const a=A.find(x=>x.id===(tr.dataset.l8row||(tr.querySelector('[data-l8ac],[data-l5ac]')||{dataset:{}}).dataset.l8ac));if(!a)return;tr.dataset.m26='1';const x=parseLabAccountExtras(a),nums=['tel','m2','m3','m4','t2','t3','t4'].map(k=>x[k]).filter(Boolean),pl=[x.region,x.prov,x.city].filter(Boolean).join('، ');if(!nums.length&&!x.email&&!pl&&!x.addr)return;const td=tr.children[3];if(!td)return;
  tr.dataset.l5an+=' '+nums.concat([x.email,pl,x.addr].filter(Boolean)).join(' ');
  td.insertAdjacentHTML('beforeend',`<div class="meta m26x">${nums.map(n=>`<span dir="ltr">${esc(toPersianDigits(n))}</span>`).join('')}${x.email?`<span dir="ltr">${esc(x.email)}</span>`:''}${pl?`<span>${esc(pl)}</span>`:''}${x.addr?`<span>${esc(x.addr)}</span>`:''}</div>`)})}catch(e){}}
