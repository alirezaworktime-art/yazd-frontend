/* ---------- lab6 (owner, 2026-11-03): Hani parity — orders list (filters, columns, row menu), میز کار, دفتر معین with grouped invoices,
   delete / restore, multi-part orders + change process midway; work-order sheet: typed notes, brand per tooth ---------- */
var L6={bv:'tbl',bf:{},bt:'all',bp:20,bpage:0,mo:{v:'accts'},opts:null,stats:null,statsAt:0};
const l6Fdi=k=>{const m=/^([UL])([RL])([1-8])$/.exec(String(k||''));return m?String({UR:1,UL:2,LL:3,LR:4}[m[1]+m[2]])+m[3]:String(k||'')};
const l6Teeth=t=>(t||[]).map(l6Fdi).join(' ');
const l6IsT=k=>/^[UL][RL][1-8]$/.test(String(k||''));
function labToothCrossHtml(t,extra){t=(t||[]).filter(l6IsT);const q={UR:[],UL:[],LR:[],LL:[]};t.forEach(k=>q[k.slice(0,2)].push(Number(k[2])));
  const c=(a,rev)=>a.sort((x,y)=>rev?y-x:x-y).join(' ');
  return `<span class="l6x" title="${esc(l6Teeth(t))}"><span class="l6xg" dir="ltr"><i>${c(q.UR,1)}</i><i>${c(q.UL)}</i><i>${c(q.LR,1)}</i><i>${c(q.LL)}</i></span><b>${fa(t.length)}</b>${extra||''}</span>`}
const l6Pref=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem('l6:'+k)||'null');localStorage.setItem('l6:'+k,JSON.stringify(v))}catch(e){return null}};
const l6Esc=s=>esc(String(s??''));
/* ===== work-order sheet: typed notes next to the pen, brand per tooth ===== */
const l6BrandList=()=>{let L=[];try{L=workOrderFieldOptions('brand')||[]}catch(e){}return [...new Set(L.concat(['Straumann','Nobel Biocare','Osstem','Dentium','Megagen','Dio','Implantium','Neodent','Zimmer','BioHorizons','Hiossen','Snucone','Noris','Bego']))]};
function labPerToothBrandHtml(H){const b=(H.base||[]).filter(l6IsT);if(b.length<2)return '';H.tb=H.tb||{};
  return `<div class="h6tb"><label class="chk"><input type="checkbox" id="h6TbOn"${H.tbOn?' checked':''}> برند جدا برای هر دندان</label><div class="h6tbl" id="h6Tbl"${H.tbOn?'':' hidden'}>${b.map(k=>`<label><span dir="ltr">${l6Fdi(k)}</span><input data-h6tb="${k}" list="h6Brands" value="${l6Esc(H.tb[k]||'')}" placeholder="برند"></label>`).join('')}</div><datalist id="h6Brands">${l6BrandList().map(x=>`<option value="${l6Esc(x)}">`).join('')}</datalist></div>`}
function labOrderExtraData(H){const o={tbrand:{},txt:String((H&&H.txt)||'').trim()};if(!H)return o;const b=(H.base||[]).filter(l6IsT);
  if(H.tbOn&&b.length>1)b.forEach(k=>{const v=String((H.tb||{})[k]||'').trim();if(v)o.tbrand[k]=v});return o}
function workOrderSheetHtml__2(j){let h=workOrderSheetHtml__1.apply(this,arguments);const H=LO&&LO.h9;if(!H)return h;
  h=h.replace('<div class="h9notes"><span>توضیحات :</span>',`<div class="h9notes h6n"><span>توضیحات :</span><textarea class="h6txt" data-h9f="txt" rows="4" placeholder="توضیحات را اینجا تایپ کنید">${l6Esc(H.txt||'')}</textarea>`);
  return h.replace('<div class="h9notes',labPerToothBrandHtml(H)+'<div class="h9notes')}

document.addEventListener('change',e=>{const t=e.target;if(t&&t.id==='h6TbOn'&&LO&&LO.h9){LO.h9.tbOn=t.checked;const l=$('h6Tbl');if(l)l.hidden=!t.checked}},true);
document.addEventListener('input',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.h6tb&&LO&&LO.h9)(LO.h9.tb=LO.h9.tb||{})[t.dataset.h6tb]=t.value});
function api__4(action,body){try{if((action==='labNew'||action==='lab4New')&&body&&body.order&&LO&&LO.h9){const H=LO.h9,X=labOrderExtraData(H);if(Object.keys(X.tbrand).length)body.order.tbrand=X.tbrand;if(X.txt)body.order.txt=X.txt;if(String(H.file||'').trim())body.order.file=toEn(String(H.file).trim())}}catch(e){}return api__3.apply(this,arguments)}

/* ===== side menu: deleted orders ===== */
try{L5MENU[1].items.push(['o/del','سفارشات حذف‌شده']);L5T['o/del']='سفارشات حذف‌شده';const g=L5SET.find(x=>x[1].some(f=>f[0]==='address'));if(g)g[1].push(['bank','متن حساب بانکی روی فاکتور'])}catch(e){}
/* ===== orders list like Hani ===== */
const L6ST=[['','همه'],['wait','در انتظار پذیرش'],['doing','در حال انجام'],['staffdone','تکمیل شده کارمند'],['done','تکمیل شده کار (ارسال‌شده)'],['deliv','تحویل‌شده'],['redo','برگشت برای اصلاح'],['cancelInv','کنسل شده با فاکتور'],['cancelNo','کنسل شده بدون فاکتور']];
const l6MsVal=id=>[...document.querySelectorAll('#'+id+' input[type=checkbox]:checked')].map(i=>i.value);
document.addEventListener('input',e=>{const t=e.target;if(t&&t.classList&&t.classList.contains('l6mq')){const v=t.value.trim();t.closest('.l6msb').querySelectorAll('label').forEach(l=>l.hidden=!!v&&!l.textContent.includes(v))}});
document.addEventListener('change',e=>{const t=e.target;const d=t&&t.closest&&t.closest('details.l6ms');if(d){const n=d.querySelectorAll('input[type=checkbox]:checked').length;d.querySelector('summary').textContent=n?fa(n)+' مورد':'همه'}});
document.addEventListener('click',e=>{document.querySelectorAll('details.l6ms[open],details.l6cc[open]').forEach(d=>{if(!d.contains(e.target))d.open=false})});
const l6Wt=x=>{const d=x.data||{};return (d.parts||[]).length?d.parts.map(p=>`<div><small class="l6pt">${l6Esc(p.label)}</small> ${l6Esc(p.wt)}</div>`).join(''):l6Esc(d.wt||l4Lbl(l4F(x))||'—')};
const L6C=[['row','ردیف',1,(x,i)=>fa(i+1)],['acct','پزشک / کلینیک',1,x=>l6Esc(x.acctName||(x.data||{}).acctName||'—')],['doc','درخواست کننده',1,x=>l6Esc(x.doc||'—')],['no','شماره سفارش',1,x=>`<b class="tnum">${l2No(x.no)}</b>`],['code','کد پزشک',0,x=>l6Esc(faD(x.acctCode||''))],
  ['name','بیمار',1,x=>`<b>${l6Esc(x.name)}</b>${labOrderChangeBadges(x)?'<div class="l5bds">'+labOrderChangeBadges(x)+'</div>':''}${(x.data||{}).test?'<div class="l5bds"><span class="l5bd warn">در حال تست</span></div>':''}${(x.data||{}).del?`<div class="meta late">حذف: ${l6Esc(x.data.del.reason)} · ${l6Esc(x.data.del.by)} · ${l6Esc(jd(x.data.del.at))}</div>`:''}`],
  ['wo','شماره دستورکار',0,x=>`<span class="tnum">${l2No(x.no)}</span>`],['wt','نوع کار',1,l6Wt],['dept','دپارتمان',1,x=>x.st==='making'?l6Esc(x.cur||'—'):'<span class="meta">—</span>'],['teeth','تعداد دندان',1,x=>labToothCrossHtml((x.data||{}).teeth)],
  ['box','شماره جعبه',1,x=>(x.data||{}).box?`<span class="l6box">${l6Esc(faD(x.data.box))}</span>`:'—'],['color','رنگ‌ها',1,x=>l6Esc([(x.data||{}).shade].concat((x.data||{}).colors||[]).filter(Boolean).join('، ')||'—')],
  ['note','توضیحات',0,x=>{const d=x.data||{};return `<div class="l6note">${l6Esc(d.txt||d.note||'')}</div>`}],['created','تاریخ ثبت در سیستم',0,x=>l6Esc(jt(x.created))],['enter','تاریخ ورود به لابراتوار',1,x=>l6Esc(jd(x.created))],
  ['due','تاریخ تحویل',1,x=>{const late=x.due&&x.due<tDay()&&!['ready','done','cancel'].includes(x.st);return `<span class="${late?'late':''}">${l6Esc(jDay(x.due)||'—')}</span>`}],['last','زمان آخرین دپارتمان',0,x=>x.lastAt?`${l6Esc(jt(x.lastAt))}<div class="meta">${l6Esc(x.lastDept)}</div>`:'—'],
  ['stage','مرحله',1,x=>l6Esc(l4Lbl(l4F(x)))],['st','وضعیت کلی',1,x=>`<span class="pill ${LSTC[x.st]||''}">${l6Esc((x.data||{}).del?'حذف‌شده':LST[x.st]||x.st)}</span>${x.nsteps?`<div class="meta">${fa(x.ndone)} از ${fa(x.nsteps)} مرحله</div>`:''}${(x.data||{}).redo?`<div class="meta late">اصلاح ${fa(x.data.redo)}</div>`:''}`],
  ['time','محاسبه زمان',0,x=>{const dd=Math.max(0,Math.round((Date.now()-Date.parse(x.created))/864e5));return fa(dd)+' روز از ورود'}],['file','شماره پرونده',0,x=>l6Esc(faD((x.data||{}).file||''))||'—'],['sys','نوع سیستم ایمپلنت',0,x=>l6Esc((x.data||{}).sys||'—')],
  ['inv','فاکتور',1,x=>x.inv?`<button type="button" class="btn sm ghost" data-l5inv="${l6Esc(x.inv.id)}">${l5M(x.inv.total)}${x.inv.fac?' · صادرشده':''}</button>`:(l5Sup()&&['making','ready','done'].includes(x.st)&&!(x.data||{}).del?`<button type="button" class="btn sm ghost" data-l5mkinv="${l6Esc(x.id)}">صدور</button>`:'—')],
  ['act','جزئیات',1,x=>`<div class="acts"><button type="button" class="btn sm ghost" data-l6menu="${l6Esc(x.id)}" aria-label="عملیات">☰</button><button type="button" class="btn sm ghost" data-l4open="${l6Esc(x.id)}">مشاهده</button></div>`]];
const l6Cols=()=>{const p=l6Pref('cols');return L6C.filter(c=>p&&p[c[0]]!==undefined?p[c[0]]:c[2])};
function labColumnPickerHtml(){const p=l6Pref('cols')||{};return `<details class="l6cc"><summary class="btn sm ghost">ستون‌ها</summary><div class="l6msb">${L6C.map(c=>`<label><input type="checkbox" data-l6col="${c[0]}"${(p[c[0]]!==undefined?p[c[0]]:c[2])?' checked':''}> ${l6Esc(c[1])}</label>`).join('')}</div></details>`}
document.addEventListener('change',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.l6col){const p=l6Pref('cols')||{};p[t.dataset.l6col]=t.checked;l6Pref('cols',p);const v=L5.sec.slice(2),F=L5.list[v];const box=$('l5ol');if(box&&F&&F.items)box.innerHTML=labOrdersTableHtml(F.items,v)+(F.items.length<F.total?`<div class="acts"><button type="button" class="btn sm ghost" id="l5more">بیشتر (${fa(F.total-F.items.length)})</button></div>`:'')}});
async function loadLabFilterOptions(){if(L6.opts)return L6.opts;try{L6.opts=await api('lab5',{op:'opts'})}catch(e){L6.opts={docs:[],shades:[]}}return L6.opts}
function labOrderFiltersHtml(F){const D=L2.defs||{},O=L6.opts||{},A=((L5.boot||{}).accts||[]);
  const colors=[...new Set((O.shades||[]).concat(((D.colors||[]).map(c=>c.name||c)).filter(Boolean)))];const open=matchMedia('(min-width:700px)').matches||F.open;
  return `<details class="l6fp" id="l6fp"${open?' open':''}><summary>فیلترها${F.n?` <span class="l5c">${fa(F.n)}</span>`:''}</summary><div class="l6fg">
    ${labMultiSelectHtml('l6fa','پزشک (طرف حساب)',A.map(a=>[a.id,a.name]),F.accts)}${labMultiSelectHtml('l6fd','درخواست کننده',(O.docs||[]).map(d=>[d,d]),F.docs)}${labMultiSelectHtml('l6fw','نوع کار',(D.wts||[]).filter(w=>w.active).map(w=>[w.id,w.name]),F.wts)}
    <label class="f">دپارتمان<select id="l6fdep"><option value="">همه</option>${(D.depts||[]).filter(d=>d.active).map(d=>`<option value="${d.id}"${String(d.id)===String(F.dept||'')?' selected':''}>${l6Esc(d.name)}</option>`).join('')}</select></label>
    <label class="f">از تاریخ<input id="l6ff" inputmode="numeric" placeholder="۱۴۰۵/۰۸/۰۱" value="${l6Esc(l5JDate(F.from))}"></label><label class="f">تا تاریخ<input id="l6ft" inputmode="numeric" value="${l6Esc(l5JDate(F.to))}"></label>
    <label class="f">بر اساس<select id="l6fdm"><option value="">تاریخ ورود به لابراتوار</option><option value="end"${F.dm==='end'?' selected':''}>تاریخ اتمام کار</option></select></label>
    <label class="f">از تاریخ آخرین دپارتمان<input id="l6flf" inputmode="numeric" value="${l6Esc(l5JDate(F.lfrom))}"></label><label class="f">تا تاریخ آخرین دپارتمان<input id="l6flt" inputmode="numeric" value="${l6Esc(l5JDate(F.lto))}"></label>
    ${labMultiSelectHtml('l6fc','رنگ',colors.map(c=>[c,c]),F.colors)}<label class="f">نام بیمار<input id="l6fn" value="${l6Esc(F.name||'')}"></label><label class="f">عنوان / جست‌وجو<input id="l6fq" type="search" value="${l6Esc(F.q||'')}"></label>
    <label class="f">شماره سفارش<input id="l6fno" inputmode="numeric" value="${l6Esc(F.no||'')}"></label><label class="f">شماره جعبه<input id="l6fbox" inputmode="numeric" value="${l6Esc(F.box||'')}"></label><label class="f">شماره پرونده<input id="l6ffile" value="${l6Esc(F.file||'')}"></label>
    <label class="f">وضعیت سفارش<select id="l6fst">${L6ST.map(([v,l])=>`<option value="${v}"${v===(F.stat||'')?' selected':''}>${l}</option>`).join('')}</select></label>
    ${labMultiSelectHtml('l6fs','کارمند',(D.staff||[]).filter(s=>s.active).map(s=>[s.id,s.name]),F.staff)}</div>
    <div class="acts l6fa"><button type="button" class="btn sm main" id="l5go">فیلتر</button><button type="button" class="btn sm ghost" id="l6clr">پاک کردن</button><button type="button" class="btn sm ghost" id="l6prt">پرینت</button><button type="button" class="btn sm ghost" id="l5xl">اکسل</button>${labColumnPickerHtml()}</div></details>`}
function readLabOrderFilters(F){const v=id=>(($(id)||{}).value||'').trim();F.accts=l6MsVal('l6fa');F.docs=l6MsVal('l6fd');F.wts=l6MsVal('l6fw');F.colors=l6MsVal('l6fc');F.staff=l6MsVal('l6fs');F.dept=v('l6fdep');F.from=parseJ(v('l6ff'))||'';F.to=parseJ(v('l6ft'))||'';F.dm=v('l6fdm');
  F.lfrom=parseJ(v('l6flf'))||'';F.lto=parseJ(v('l6flt'))||'';F.name=v('l6fn');F.q=v('l6fq');F.no=toEn(v('l6fno'));F.box=toEn(v('l6fbox'));F.file=toEn(v('l6ffile'));F.stat=v('l6fst');
  F.n=['accts','docs','wts','colors','staff'].reduce((s,k)=>s+(F[k].length?1:0),0)+['dept','from','to','lfrom','lto','name','q','no','box','file','stat'].reduce((s,k)=>s+(F[k]?1:0),0)}
async function renderLabOrdersList(L,view){if(view==='outs')return renderLabOutsourcedList(L);if(view==='renewed')return renderRenewedLabOrders(L);
  const F=L5.list[view]=L5.list[view]||{page:0};await loadLabBootData().catch(()=>{});try{await l2Defs()}catch(e){}await loadLabFilterOptions();
  L.innerHTML=labOrderFiltersHtml(F)+'<div id="l5ol"><div class="empty">در حال بارگذاری…</div></div>';
  const run=async more=>{readLabOrderFilters(F);if(!more)F.page=0;const my=F.seq=(F.seq||0)+1,box=$('l5ol');
    try{const j=await api('lab5',{op:'list',view,q:F.q,accts:F.accts,docs:F.docs,wts:F.wts,colors:F.colors,staff:F.staff,dept:F.dept,from:F.from,to:F.to,dm:F.dm,lfrom:F.lfrom,lto:F.lto,name:F.name,no:F.no,box:F.box,file:F.file,stat:F.stat,page:F.page});
      if(my!==F.seq||!box.isConnected)return;F.items=more?(F.items||[]).concat(j.items):j.items;F.total=j.total;
      box.innerHTML=`<div class="meta l6cnt">${fa(j.total)} سفارش</div>`+labOrdersTableHtml(F.items,view)+(F.items.length<j.total?`<div class="acts"><button type="button" class="btn sm ghost" id="l5more">بیشتر (${fa(j.total-F.items.length)})</button></div>`:'');const m=$('l5more');if(m)m.onclick=()=>{F.page++;run(true)}}
    catch(e){box.innerHTML=`<div class="empty">${l6Esc(e.message)}</div>`}};
  $('l5go').onclick=()=>run();$('l6fp').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'&&!e.target.classList.contains('l6mq'))run()});
  $('l6clr').onclick=()=>{L5.list[view]={page:0,open:1};renderLabOrdersList(L,view)};
  $('l5xl').onclick=()=>{const C=l6Cols().filter(c=>!['act'].includes(c[0]));const txt=h=>{const d=document.createElement('div');d.innerHTML=h;return d.textContent.replace(/\s+/g,' ').trim()};
    l5Csv('سفارشات-'+(L5T['o/'+view]||view),[C.map(c=>c[1])].concat((F.items||[]).map((x,i)=>C.map(c=>c[0]==='teeth'?l6Teeth((x.data||{}).teeth):txt(c[3](x,i))))))};
  $('l6prt').onclick=()=>printLabHtml(L5T['o/'+view]||'سفارشات',($('l5ol')||{}).innerHTML||'');
  run()}

function labOrdersTableHtml(R,view){if(!R.length)return '<div class="empty">سفارشی پیدا نشد.</div>';const C=l6Cols();
  return `<div class="l5tw"><table class="tbl l5t l6t"><thead><tr>${C.map(c=>`<th>${l6Esc(c[1])}</th>`).join('')}</tr></thead><tbody>${R.map((x,i)=>`<tr class="${(x.data||{}).test?'l6test':''}">${C.map(c=>`<td class="l6c-${c[0]}">${c[3](x,i)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`}
function printLabHtml(title,html,extraCss){const w=window.open('','_blank');if(!w)return alertMsg('پنجره‌ی چاپ باز نشد؛ اجازه‌ی پاپ‌آپ را بدهید.');
  w.document.write(`<html dir="rtl"><head><meta charset="utf-8"><title>${l6Esc(title)}</title><style>body{font-family:Vazirmatn,Tahoma,sans-serif;padding:18px;font-size:12px}table{width:100%;border-collapse:collapse}td,th{border:1px solid #999;padding:4px;vertical-align:top}button,.acts,input[type=checkbox],details{display:none!important}.l6x{display:inline-flex;gap:4px;align-items:center}.l6xg{display:inline-grid;grid-template-columns:auto auto;border:1px solid #333}.l6xg i{font-style:normal;padding:0 3px;min-width:14px;font-size:10px}.l6xg i:nth-child(1),.l6xg i:nth-child(3){border-left:1px solid #333}.l6xg i:nth-child(1),.l6xg i:nth-child(2){border-bottom:1px solid #333}input{border:0;font:inherit;width:auto}${extraCss||''}</style></head><body><h2>${l6Esc(title)}</h2>${html}</body></html>`);w.document.close();setTimeout(()=>w.print(),350)}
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
    if(a==='note'){const r=await labAskDialog('یادداشت سفارش '+nm,[{k:'t',l:'یادداشت',type:'textarea',req:1,full:1}],'ثبت');if(!r)return;await api('lab5',{op:'onote',lid,text:r.t});l6Done('یادداشت ثبت شد.');return}
    if(a==='renew'||a==='renewall'){let opts=[];if(a==='renew'){const j=await loadLabOrderSteps(lid),P=((j.order.data||{}).parts||[]);opts=j.steps.map(s=>[s.idx,fa(s.idx+1)+'. '+(s.part?((P.find(p=>p.p===s.part)||{}).label||'')+' — ':'')+s.dname+' ('+(L2_STL[s.st]||s.st)+')'])}
      const r=await labAskDialog((a==='renew'?'تجدید کار ':'تجدید کار کلی ')+nm,(a==='renew'?[{k:'from',l:'از کدام مرحله دوباره ساخته شود؟',type:'select',v:'',opts}]:[{type:'html',html:'<p class="note">همه‌ی مراحل از نو باز می‌شوند و کار به «در حال ساخت» برمی‌گردد.</p>'}]).concat([{k:'reason',l:'دلیل تجدید',type:'textarea',req:1,full:1}]),'تجدید کار');if(!r)return;
      await api('lab5',{op:'renew',lid,from:a==='renew'?r.from:'',reason:r.reason});l6Done('کار تجدید شد؛ مراحل در میز کار است.');return}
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
