/* ---------- lab6 (owner, 2026-11-03): Hani parity — orders list (filters, columns, row menu), میز کار, دفتر معین with grouped invoices,
   delete / restore, multi-part orders + change process midway; work-order sheet: typed notes, brand per tooth ---------- */
var labTablesState={bv:'tbl',bf:{},bt:'all',bp:20,bpage:0,mo:{v:'accts'},opts:null,stats:null,statsAt:0};
const convertToothKeyToFdi=k=>{const m=/^([UL])([RL])([1-8])$/.exec(String(k||''));return m?String({UR:1,UL:2,LL:3,LR:4}[m[1]+m[2]])+m[3]:String(k||'')};
const joinFdiTeeth=t=>(t||[]).map(convertToothKeyToFdi).join(' ');
const isQuadrantToothKey=k=>/^[UL][RL][1-8]$/.test(String(k||''));
function buildToothCrossHtml(t,extra){t=(t||[]).filter(isQuadrantToothKey);const q={UR:[],UL:[],LR:[],LL:[]};t.forEach(k=>q[k.slice(0,2)].push(Number(k[2])));
  const c=(a,rev)=>a.sort((x,y)=>rev?y-x:x-y).join(' ');
  return `<span class="l6x" title="${esc(joinFdiTeeth(t))}"><span class="l6xg" dir="ltr"><i>${c(q.UR,1)}</i><i>${c(q.UL)}</i><i>${c(q.LR,1)}</i><i>${c(q.LL)}</i></span><b>${formatNumber(t.length)}</b>${extra||''}</span>`}
const readOrSaveLabPreference=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem('l6:'+k)||'null');localStorage.setItem('l6:'+k,JSON.stringify(v))}catch(e){return null}};
const escapeTextOrEmpty=s=>esc(String(s??''));
/* ===== orders list like Hani ===== */
const LAB_ORDER_STATUS_FILTERS=[['','همه'],['wait','در انتظار پذیرش'],['doing','در حال انجام'],['staffdone','تکمیل شده کارمند'],['done','تکمیل شده کار (ارسال‌شده)'],['deliv','تحویل‌شده'],['redo','برگشت برای اصلاح'],['cancelInv','کنسل شده با فاکتور'],['cancelNo','کنسل شده بدون فاکتور'],['mrj','مرجوعی']];
const readMultiSelectValues=id=>[...document.querySelectorAll('#'+id+' input[type=checkbox]:checked')].map(i=>i.value);
document.addEventListener('input',e=>{const t=e.target;if(t&&t.classList&&t.classList.contains('l6mq')){const v=t.value.trim();t.closest('.l6msb').querySelectorAll('label').forEach(l=>l.hidden=!!v&&!l.textContent.includes(v))}});
document.addEventListener('change',e=>{const t=e.target;const d=t&&t.closest&&t.closest('details.l6ms');if(d){const n=d.querySelectorAll('input[type=checkbox]:checked').length;d.querySelector('summary').textContent=n?formatNumber(n)+' مورد':'همه'}});
document.addEventListener('click',e=>{document.querySelectorAll('details.l6ms[open],details.l6cc[open]').forEach(d=>{if(!d.contains(e.target))d.open=false})});
const buildLabWorkTypeHtml=x=>{const d=x.data||{};return (d.parts||[]).length?d.parts.map(p=>`<div><small class="l6pt">${escapeTextOrEmpty(p.label)}</small> ${escapeTextOrEmpty(p.wt)}</div>`).join(''):escapeTextOrEmpty(d.wt||getLabStageLabel(getLabOrderStage(x))||'—')};
/* the columns: key, name, shown by default, cell. Order = order on the page */
const LAB_ORDER_COLUMNS=[['row','ردیف',1,(x,i)=>formatNumber(i+1)],
  ['no','شماره',1,x=>`<b class="tnum">${formatLabOrderNumber(x.no)}</b>`],
  ['name','بیمار',1,x=>`<b>${escapeTextOrEmpty(x.name)}</b>${buildLabOrderBadgesHtml(x)?'<div class="l5bds">'+buildLabOrderBadgesHtml(x)+'</div>':''}${(x.data||{}).test?'<div class="l5bds"><span class="l5bd warn">در حال تست</span></div>':''}${(x.data||{}).del?`<div class="meta late">حذف: ${escapeTextOrEmpty(x.data.del.reason)} · ${escapeTextOrEmpty(x.data.del.by)} · ${escapeTextOrEmpty(formatJalaliDate(x.data.del.at))}</div>`:''}`],
  ['acct','مشتری',1,x=>escapeTextOrEmpty(x.acctName||(x.data||{}).acctName||'—')],
  ['doc','پزشک',1,x=>escapeTextOrEmpty(x.doc||'—')],
  ['wt','نوع کار',1,buildLabWorkTypeHtml],
  ['teeth','دندان‌ها',1,x=>buildToothCrossHtml((x.data||{}).teeth)],
  ['dept','مرحله‌ی فعلی',1,x=>x.st==='making'?escapeTextOrEmpty(x.cur||'—'):'<span class="meta">—</span>'],
  ['st','وضعیت',1,x=>`<span class="pill ${LAB_STATUS_CLASSES[x.st]||''}">${escapeTextOrEmpty((x.data||{}).del?'حذف‌شده':LAB_STATUS_LABELS[x.st]||x.st)}</span>${x.nsteps?`<div class="meta">${formatNumber(x.ndone)} از ${formatNumber(x.nsteps)} مرحله</div>`:''}${(x.data||{}).redo?`<div class="meta late">اصلاح ${formatNumber(x.data.redo)}</div>`:''}`],
  ['due','تحویل',1,x=>{const late=x.due&&x.due<getTehranDayIso()&&!['ready','done','cancel'].includes(x.st);return `<span class="${late?'late':''}">${escapeTextOrEmpty(formatJalaliDay(x.due)||'—')}</span>`}],
  ['enter','ورود',1,x=>escapeTextOrEmpty(formatJalaliDate(x.created))],
  ['box','جعبه',1,x=>(x.data||{}).box?`<span class="l6box">${escapeTextOrEmpty(toPersianDigits(x.data.box))}</span>`:'—'],
  ['color','رنگ',1,x=>escapeTextOrEmpty([(x.data||{}).shade].concat((x.data||{}).colors||[]).filter(Boolean).join('، ')||'—')],
  ['stage','مرحله‌ی کار',1,x=>escapeTextOrEmpty(getLabStageLabel(getLabOrderStage(x)))],
  ['inv','صورت‌حساب',1,x=>x.inv?`<button type="button" class="btn sm ghost" data-l5inv="${escapeTextOrEmpty(x.inv.id)}">${formatLabMoney(x.inv.total)}${x.inv.fac?' · صادرشده':''}</button>`:(isLabSupervisor()&&['making','ready','done'].includes(x.st)&&!(x.data||{}).del?`<button type="button" class="btn sm ghost" data-l5mkinv="${escapeTextOrEmpty(x.id)}">صدور</button>`:'—')],
  ['code','کد مشتری',0,x=>escapeTextOrEmpty(toPersianDigits(x.acctCode||''))],
  ['wo','شماره دستورکار',0,x=>`<span class="tnum">${formatLabOrderNumber(x.no)}</span>`],
  ['note','توضیح',0,x=>{const d=x.data||{};return `<div class="l6note">${escapeTextOrEmpty(d.txt||d.note||'')}</div>`}],
  ['created','ثبت در سایت',0,x=>escapeTextOrEmpty(formatJalaliDateTime(x.created))],
  ['last','آخرین مرحله‌ی انجام‌شده',0,x=>x.lastAt?`${escapeTextOrEmpty(formatJalaliDateTime(x.lastAt))}<div class="meta">${escapeTextOrEmpty(x.lastDept)}</div>`:'—'],
  ['time','مدت',0,x=>{const dd=Math.max(0,Math.round((Date.now()-Date.parse(x.created))/864e5));return formatNumber(dd)+' روز از ورود'}],
  ['file','شماره پرونده',0,x=>escapeTextOrEmpty(toPersianDigits((x.data||{}).file||''))||'—'],
  ['sys','سیستم ایمپلنت',0,x=>escapeTextOrEmpty((x.data||{}).sys||'—')],
  ['act','کارها',1,x=>`<div class="acts"><button type="button" class="btn sm ghost" data-l6menu="${escapeTextOrEmpty(x.id)}" aria-label="عملیات">☰</button><button type="button" class="btn sm ghost" data-l4open="${escapeTextOrEmpty(x.id)}">مشاهده</button></div>`]];
const listVisibleLabOrderColumns=()=>{const p=readOrSaveLabPreference('cols');return LAB_ORDER_COLUMNS.filter(c=>p&&p[c[0]]!==undefined?p[c[0]]:c[2])};
function buildLabColumnPickerHtml(){const p=readOrSaveLabPreference('cols')||{};return `<details class="l6cc"><summary class="btn sm ghost">ستون‌ها</summary><div class="l6msb">${LAB_ORDER_COLUMNS.map(c=>`<label><input type="checkbox" data-l6col="${c[0]}"${(p[c[0]]!==undefined?p[c[0]]:c[2])?' checked':''}> ${escapeTextOrEmpty(c[1])}</label>`).join('')}</div></details>`}
document.addEventListener('change',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.l6col){const p=readOrSaveLabPreference('cols')||{};p[t.dataset.l6col]=t.checked;readOrSaveLabPreference('cols',p);const v=labOrSessionState.sec.slice(2),F=labOrSessionState.list[v];const box=$('l5ol');if(box&&F&&F.items)box.innerHTML=buildLabOrdersTableHtml(F.items,v)+(F.items.length<F.total?`<div class="acts"><button type="button" class="btn sm ghost" id="l5more">بیشتر (${formatNumber(F.total-F.items.length)})</button></div>`:'')}});
async function loadLabFilterOptions(){if(labTablesState.opts)return labTablesState.opts;try{labTablesState.opts=await api('lab5',{op:'opts'})}catch(e){labTablesState.opts={docs:[],shades:[]}}return labTablesState.opts}
function buildLabOrderFiltersHtml(F){const D=labWorkflow.defs||{},O=labTablesState.opts||{},A=((labOrSessionState.boot||{}).accts||[]);
  const colors=[...new Set((O.shades||[]).concat(((D.colors||[]).map(c=>c.name||c)).filter(Boolean)))];const open=matchMedia('(min-width:700px)').matches||F.open;
  return `<details class="l6fp" id="l6fp"${open?' open':''}><summary>فیلترها${F.n?` <span class="l5c">${formatNumber(F.n)}</span>`:''}</summary><div class="l6fg">
    ${buildMultiSelectHtml('l6fa','پزشک (طرف حساب)',A.map(a=>[a.id,a.name]),F.accts)}${buildMultiSelectHtml('l6fd','درخواست کننده',(O.docs||[]).map(d=>[d,d]),F.docs)}${buildMultiSelectHtml('l6fw','نوع کار',(D.wts||[]).filter(w=>w.active).map(w=>[w.id,w.name]),F.wts)}
    <label class="f">دپارتمان<select id="l6fdep"><option value="">همه</option>${(D.depts||[]).filter(d=>d.active).map(d=>`<option value="${d.id}"${String(d.id)===String(F.dept||'')?' selected':''}>${escapeTextOrEmpty(d.name)}</option>`).join('')}</select></label>
    <label class="f">از تاریخ<input id="l6ff" inputmode="numeric" placeholder="۱۴۰۵/۰۸/۰۱" value="${escapeTextOrEmpty(formatLabDate(F.from))}"></label><label class="f">تا تاریخ<input id="l6ft" inputmode="numeric" value="${escapeTextOrEmpty(formatLabDate(F.to))}"></label>
    <label class="f">بر اساس<select id="l6fdm"><option value="">تاریخ ورود به لابراتوار</option><option value="end"${F.dm==='end'?' selected':''}>تاریخ اتمام کار</option></select></label>
    <label class="f">از تاریخ آخرین دپارتمان<input id="l6flf" inputmode="numeric" value="${escapeTextOrEmpty(formatLabDate(F.lfrom))}"></label><label class="f">تا تاریخ آخرین دپارتمان<input id="l6flt" inputmode="numeric" value="${escapeTextOrEmpty(formatLabDate(F.lto))}"></label>
    ${buildMultiSelectHtml('l6fc','رنگ',colors.map(c=>[c,c]),F.colors)}<label class="f">نام بیمار<input id="l6fn" value="${escapeTextOrEmpty(F.name||'')}"></label><label class="f">عنوان / جست‌وجو<input id="l6fq" type="search" value="${escapeTextOrEmpty(F.q||'')}"></label>
    <label class="f">شماره سفارش<input id="l6fno" inputmode="numeric" value="${escapeTextOrEmpty(F.no||'')}"></label><label class="f">شماره جعبه<input id="l6fbox" inputmode="numeric" value="${escapeTextOrEmpty(F.box||'')}"></label><label class="f">شماره پرونده<input id="l6ffile" value="${escapeTextOrEmpty(F.file||'')}"></label>
    <label class="f">وضعیت سفارش<select id="l6fst">${LAB_ORDER_STATUS_FILTERS.map(([v,l])=>`<option value="${v}"${v===(F.stat||'')?' selected':''}>${l}</option>`).join('')}</select></label>
    ${buildMultiSelectHtml('l6fs','کارمند',(D.staff||[]).filter(s=>s.active).map(s=>[s.id,s.name]),F.staff)}</div>
    <div class="acts l6fa"><button type="button" class="btn sm main" id="l5go">فیلتر</button><button type="button" class="btn sm ghost" id="l6clr">پاک کردن</button><button type="button" class="btn sm ghost" id="l6prt">پرینت</button><button type="button" class="btn sm ghost" id="l5xl">اکسل</button>${buildLabColumnPickerHtml()}</div></details>`}
function readLabOrderFilters(F){const v=id=>(($(id)||{}).value||'').trim();F.accts=readMultiSelectValues('l6fa');F.docs=readMultiSelectValues('l6fd');F.wts=readMultiSelectValues('l6fw');F.colors=readMultiSelectValues('l6fc');F.staff=readMultiSelectValues('l6fs');F.dept=v('l6fdep');F.from=parseJalaliDate(v('l6ff'))||'';F.to=parseJalaliDate(v('l6ft'))||'';F.dm=v('l6fdm');
  F.lfrom=parseJalaliDate(v('l6flf'))||'';F.lto=parseJalaliDate(v('l6flt'))||'';F.name=v('l6fn');F.q=v('l6fq');F.no=toEnglishDigits(v('l6fno'));F.box=toEnglishDigits(v('l6fbox'));F.file=toEnglishDigits(v('l6ffile'));F.stat=v('l6fst');
  F.n=['accts','docs','wts','colors','staff'].reduce((s,k)=>s+(F[k].length?1:0),0)+['dept','from','to','lfrom','lto','name','q','no','box','file','stat'].reduce((s,k)=>s+(F[k]?1:0),0)}
async function renderLabOrdersList(L,view){if(view==='outs')return renderLabOutsourcedList(L);if(view==='renewed')return renderRenewedLabOrders(L);
  const F=labOrSessionState.list[view]=labOrSessionState.list[view]||{page:0};await loadLabBootData().catch(()=>{});try{await loadLabDefinitions()}catch(e){}await loadLabFilterOptions();
  L.innerHTML=buildLabOrderFiltersHtml(F)+'<div id="l5ol"><div class="empty">در حال بارگذاری…</div></div>';
  const run=async more=>{readLabOrderFilters(F);if(!more)F.page=0;const my=F.seq=(F.seq||0)+1,box=$('l5ol');
    try{const j=await api('lab5',{op:'list',view,q:F.q,accts:F.accts,docs:F.docs,wts:F.wts,colors:F.colors,staff:F.staff,dept:F.dept,from:F.from,to:F.to,dm:F.dm,lfrom:F.lfrom,lto:F.lto,name:F.name,no:F.no,box:F.box,file:F.file,stat:F.stat,page:F.page});
      if(my!==F.seq||!box.isConnected)return;F.items=more?(F.items||[]).concat(j.items):j.items;F.total=j.total;
      box.innerHTML=`<div class="meta l6cnt">${formatNumber(j.total)} سفارش</div>`+buildLabOrdersTableHtml(F.items,view)+(F.items.length<j.total?`<div class="acts"><button type="button" class="btn sm ghost" id="l5more">بیشتر (${formatNumber(j.total-F.items.length)})</button></div>`:'');const m=$('l5more');if(m)m.onclick=()=>{F.page++;run(true)}}
    catch(e){box.innerHTML=`<div class="empty">${escapeTextOrEmpty(e.message)}</div>`}};
  $('l5go').onclick=()=>run();$('l6fp').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'&&!e.target.classList.contains('l6mq'))run()});
  $('l6clr').onclick=()=>{labOrSessionState.list[view]={page:0,open:1};renderLabOrdersList(L,view)};
  $('l5xl').onclick=()=>{const C=listVisibleLabOrderColumns().filter(c=>!['act'].includes(c[0]));const txt=h=>{const d=document.createElement('div');d.innerHTML=h;return d.textContent.replace(/\s+/g,' ').trim()};
    downloadCsvFile('سفارشات-'+(LAB_SECTION_TITLES['o/'+view]||view),[C.map(c=>c[1])].concat((F.items||[]).map((x,i)=>C.map(c=>c[0]==='teeth'?joinFdiTeeth((x.data||{}).teeth):txt(c[3](x,i))))))};
  $('l6prt').onclick=()=>printLabHtml(LAB_SECTION_TITLES['o/'+view]||'سفارشات',($('l5ol')||{}).innerHTML||'');
  run()}

function buildLabOrdersTableHtml(R,view){if(!R.length)return '<div class="empty">سفارشی پیدا نشد.</div>';const C=listVisibleLabOrderColumns();
  return `<div class="l5tw"><table class="tbl l5t l6t"><thead><tr>${C.map(c=>`<th>${escapeTextOrEmpty(c[1])}</th>`).join('')}</tr></thead><tbody>${R.map((x,i)=>`<tr class="${(x.data||{}).test?'l6test':''}">${C.map(c=>`<td class="l6c-${c[0]}">${c[3](x,i)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`}
