/* ---------- mgr2: management reports (manager only; counts and sums, no patient names) ---------- */
const managementReport={rep:'funnel',per:null,pk:'m',f:{},p:{},res:null,docs:[],chart:null};
const REPORT_GROUPS=[
 ['بیمار و فروش',[['funnel','مسیر بیماران (قیف تبدیل)','r',['doc','brand']],['conv','نرخ تأیید طرح به تفکیک','r',['doc','brand'],['g']],['lost','دلیل تأیید نکردن و بازگشت بیماران','r',['doc','brand']],['times','زمان بین مراحل درمان','r',['doc','brand']],['monthly','روند ماهانه‌ی کلینیک','r',['doc','brand']],['svc','خدمات طرح‌های تأییدشده','r',['doc','brand']]]],
 ['مالی',[['rev','درآمد و دریافتی ماهانه','r',['doc','brand']],['paym','روش پرداخت و کارتخوان‌ها','r',[]],['ar','طلب از بیماران و سن بدهی','none',['doc','brand']],['chq','چک‌های دریافتی به تفکیک سررسید','r',[]],['refund','برگشت وجه','r',[]],['settle','اختلاف هزینه‌ی جراحی با طرح','r',['doc','brand']],['pl','هزینه در برابر درآمد','r',[]],['svcrev','درآمد به تفکیک خدمت و پزشک','r',[]],['disc','تخفیف‌ها','r',[]]]],
 ['درمان و کیفیت',[['imp','ایمپلنت‌های کاشته‌شده','r',['doc','brand'],['ig']],['fail','نرخ شکست ایمپلنت','r',['doc'],['fg']],['prost','مدت مراحل پروتز و اصلاحات','r',['doc','brand']],['prosnow','وضعیت فعلی پروتزها','none',['doc','brand']],['lab','عملکرد لابراتوار','r',[]],['rpr','مشکلات بعد از تحویل پروتز','r',['doc','brand']]]],
 ['نوبت‌ها و پرسنل',[['appt','نوبت‌ها و نیامدن بیمار','r',['doc'],['ag']],['heat','شلوغی روزها و ساعت‌ها','r',['doc']],['task','پیگیری‌ها و تماس‌ها','r',[]],['perf','عملکرد افراد','r',[]],['att','حضور و ساعت کار','r',[]],['asst','کار دستیاران به تفکیک دندان','r',[]]]],
 ['نوبت‌دهی',[['cl15wait','واحدهای ایمپلنت منتظر نوبت جراحی','none',['doc']],['cl15unc','نوبت آنکاوری: نیمه‌ی اول و دوم ماه','m',['doc']],['cl15impr','آنکاوری‌شده‌ها، منتظر قالب‌گیری','r',['doc']],['cl15crown','قالب‌گیری‌شده، روکش نهایی تحویل نشده','none',[],['cd']]]]];
const REPORT_DEFINITIONS={};
REPORT_GROUPS.forEach(([g,L])=>L.forEach(([k,t,rg,f,p])=>{REPORT_DEFINITIONS[k]={k,t,g,rg,f,p:p||[]}}));
const REPORT_BREAKDOWN_OPTIONS={g:[['doc','پزشک'],['ref','معرف'],['city','شهر'],['brand','برند'],['age','گروه سنی'],['cby','تأییدکننده (مشاور)'],['asst','پزشک دستیار']],ig:[['mon','ماه'],['doc','جراح'],['b','برند'],['sys','سیستم'],['size','قطر و طول']],
  fg:[['b','برند'],['sys','سیستم'],['size','قطر و طول'],['doc','پزشک'],['sup','تأمین‌کننده']],ag:[['kind','نوع نوبت'],['doc','پزشک'],['wd','روز هفته'],['mon','ماه']],
  cd:[20,10,15,25,30,40,45,60,90].map(n=>[String(n),'بیش از '+formatNumber(n)+' روز'])};/* the first choice (20 days) is the default */
const REPORT_OPTION_LABELS={g:'تفکیک',ig:'تفکیک',fg:'تفکیک',ag:'تفکیک',cd:'از اولین قالب‌گیری'};
const REPORT_BRAND_LABELS={ir:'ایرانی',ko:'کره‌ای',it:'ایتالیایی',sw:'سوئیسی',rt:'Root'};
const WEEKDAY_NAMES=['شنبه','یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه'];
const REPORT_PAYMENT_LABELS={cash:'نقد',card:'کارت',chq:'چک',arc:'قبلی'};
let reportTableIds=[];
const isReportsPageOpen=()=>currentRole==='manager'&&activeTile==='mrep';
const calcPercent=(a,b)=>b?Math.round(a/b*1000)/10:null;
const formatReportNumber=v=>v===null||v===undefined||v===''?'—':toPersianDigits(String(v));
const formatMinutesAsClock=m=>m===null||m===undefined?'—':toPersianDigits(String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0'));
/* toggleReportsPage layers: base + ux6 (manager «داشبورد و گزارش‌ها» in one tile: with UX6.mr on, TILE is 'mrep' while this runs and is restored
   afterwards even on an error; then the «داشبورد / گزارش‌های مدیریتی» buttons, also when the dashboard is hidden) */
function toggleReportsPage(){let sw=false,t0;if(currentRole==='manager'&&activeTile==='dash'&&expandedSectionState.mr){t0=activeTile;activeTile='mrep';sw=true}
  try{const v=$('viewDash');if(v&&!v.hidden){const on=isReportsPageOpen();let B=$('mrBody');if(!B){B=document.createElement('div');B.id='mrBody';B.hidden=true;$('dBody').after(B)}
  $('dPer').hidden=on;$('dBody').hidden=on;$('dAt').hidden=on;B.hidden=!on;const h=v.querySelector('.dhead h2');if(h)h.textContent=on?'گزارش‌های مدیریتی':'داشبورد مدیریت';if(on)renderManagementReports()}}
  finally{if(sw)activeTile=t0}
  try{renderManagerDashboardSegments()}catch(e){}}
function listReportMonths(from,to){return listMonthsInRange(from,to)}
/* days → Jalali months (all months of the range, empty ones included) */
function sumRowsByMonth(rows,from,to,fields){const M={};rows.forEach(r=>{const k=getJalaliMonthDashKey(r.day),x=M[k]||(M[k]={mon:k});fields.forEach(f=>{x[f]=(x[f]||0)+(Number(r[f])||0)})});
  return listReportMonths(from,to).map(m=>Object.assign({mon:m.k},Object.fromEntries(fields.map(f=>[f,0])),M[m.k]||{}))}
const buildMonthColumn=()=>({k:'mon',l:'ماه',v:r=>formatJalaliMonthLabel(r.mon)});
function buildReportFiltersHtml(d){const f=managementReport.f,p=managementReport.p,H=[];
  if(d.rg==='m'){const v=managementReport.mo||getCurrentJalaliMonthKey();H.push(`<div class="i2dates"><label class="f">ماه<select id="mrMo">${bookingReportMonthOptions().map(k=>`<option value="${k}"${k===v?' selected':''}>${esc(formatJalaliMonthLabel(k))}</option>`).join('')}</select></label></div>`)}
  if(d.rg==='r'){const r=managementReport.per;H.push(`<div class="i2dates"><label class="f">از<input id="mrFrom" inputmode="numeric" value="${esc(formatJalaliDay(r.from))}"></label><label class="f">تا<input id="mrTo" inputmode="numeric" value="${esc(formatJalaliDay(r.to))}"></label>
    <span class="chips">${DATE_RANGE_PRESETS.map(([k,l])=>`<button type="button" class="chip" data-mrpre="${k}" aria-pressed="${managementReport.pk===k}">${l}</button>`).join('')}<button type="button" class="chip" data-mrpre="c" aria-pressed="${managementReport.pk==='c'}">دلخواه از / تا</button></span></div>`)}
  const S=[];
  if(d.f.includes('doc'))S.push(`<label class="f">پزشک<input id="mrf_doc" list="mrdlDoc" value="${esc(f.doc||'')}" placeholder="همه"></label>`);
  if(d.f.includes('brand'))S.push(`<label class="f">برند طرح<select id="mrf_brand">${buildSelectOptionsHtml(Object.entries(REPORT_BRAND_LABELS),f.brand)}</select></label>`);
  d.p.forEach(k=>{const L=REPORT_BREAKDOWN_OPTIONS[k];S.push(`<label class="f">${REPORT_OPTION_LABELS[k]}<select id="mrp_${k}">${L.map(([v,l])=>`<option value="${v}"${(p[k]||L[0][0])===v?' selected':''}>${l}</option>`).join('')}</select></label>`)});
  return H.join('')+(S.length?`<div class="fields i2flt">${S.join('')}</div>`:'')+`<datalist id="mrdlDoc">${(managementReport.docs||[]).map(x=>`<option value="${esc(x)}">`).join('')}</datalist>`+
    `<div class="btns i2go"><button class="btn" type="button" id="mrGo">نمایش گزارش</button><span class="i2x"><button type="button" class="btn ghost sm" data-mrx="x">⬇ اکسل</button><button type="button" class="btn ghost sm" data-mrx="pdf">📄 PDF</button><button type="button" class="btn ghost sm" data-mrx="p">🖨 چاپ</button></span></div>`}

/* reads the filter boxes; returns the message of a wrong date, or '' */
function readReportFilters(){const error=readReportFilterBoxes();readBookingReportMonth();return error}
function readReportFilterBoxes(){const d=REPORT_DEFINITIONS[managementReport.rep],g=id=>{const e=$(id);return e?String(e.value).trim():undefined};['doc','brand'].forEach(k=>{const v=g('mrf_'+k);if(v!==undefined)managementReport.f[k]=v});
  d.p.forEach(k=>{const v=g('mrp_'+k);if(v!==undefined)managementReport.p[k]=v});
  if($('mrTo')&&$('mrFrom')){const t=parseJalaliDate($('mrTo').value),fr=parseJalaliDate($('mrFrom').value);if(!t||!fr)return 'تاریخ را درست بنویسید (مثل ۱۴۰۵/۰۸/۰۱).';if(fr>t)return 'تاریخ «از» بعد از «تا» است.';managementReport.per={from:fr,to:t}}return ''}

function describeReportFilters(){const d=REPORT_DEFINITIONS[managementReport.rep],f=managementReport.f,L=[];if(d.f.includes('doc')&&f.doc)L.push('پزشک: '+f.doc);if(d.f.includes('brand')&&f.brand)L.push('برند طرح: '+REPORT_BRAND_LABELS[f.brand]);
  d.p.forEach(k=>{const v=managementReport.p[k]||REPORT_BREAKDOWN_OPTIONS[k][0][0],x=REPORT_BREAKDOWN_OPTIONS[k].find(z=>z[0]===v);if(x)L.push('تفکیک: '+x[1])});return L.join(' · ')||'بدون فیلتر'}
function describeReportRange(j){const d=REPORT_DEFINITIONS[managementReport.rep];if(d.rg==='none')return 'وضعیت امروز '+formatJalaliDay(getTehranDayIso());if(d.rg==='m')return 'ماه '+formatJalaliMonthLabel(managementReport.mo||getCurrentJalaliMonthKey());return 'از '+formatJalaliDay(j?j.from:managementReport.per.from)+' تا '+formatJalaliDay(j?j.to:managementReport.per.to)}

function renderManagementReports(){renderReportsPage();showBookingReportPrivacyNote()}
function renderReportsPage(){const B=$('mrBody');if(!B)return;if(!managementReport.per){managementReport.per=presetDateRange('m');managementReport.pk='m'}const d=REPORT_DEFINITIONS[managementReport.rep],has=managementReport.res&&managementReport.res.kind===d.k;
  B.innerHTML=`<div class="i2rep mrrep"><aside class="i2nav">${REPORT_GROUPS.map(([g,L])=>`<div class="i2grp"><b>${esc(g)}</b>${L.map(([k,t])=>`<button type="button" class="i2card" data-mrrep="${k}" aria-current="${k===managementReport.rep}">${esc(t)}</button>`).join('')}</div>`).join('')}</aside>
    <section class="i2main"><label class="f i2sel">گزارش<select id="mrSel">${REPORT_GROUPS.map(([g,L])=>`<optgroup label="${esc(g)}">${L.map(([k,t])=>`<option value="${k}"${k===managementReport.rep?' selected':''}>${esc(t)}</option>`).join('')}</optgroup>`).join('')}</select></label>
    <div class="i2hd"><h3>${esc(d.t)}</h3><small class="note" id="mrRng">${esc(describeReportRange(has?managementReport.res:null))}</small></div><div class="i2bar mrbar">${buildReportFiltersHtml(d)}</div><div class="msg" id="mrMsg"></div>
    <div id="mrOut">${has?'':'<div class="empty">بازه و فیلترها را انتخاب کنید و «نمایش گزارش» را بزنید.</div>'}</div><p class="note">در این گزارش‌ها نام، تلفن و کد ملی بیماران نمی‌آید؛ فقط تعداد و جمع.</p></section></div>`;
  if(has)showReportResult(managementReport.res)}

async function runManagementReport(){const d=REPORT_DEFINITIONS[managementReport.rep],m=$('mrMsg'),e=readReportFilters();if(e){m.className='msg err';m.textContent=e;return}
  const f={};d.f.forEach(k=>{if(managementReport.f[k])f[k]=managementReport.f[k]});const p={};d.p.forEach(k=>{p.g=managementReport.p[k]||REPORT_BREAKDOWN_OPTIONS[k][0][0]});
  m.className='msg';m.textContent='در حال ساختن گزارش…';
  try{const j=await api('mgrReport',{kind:d.k,from:managementReport.per.from,to:managementReport.per.to,f,p},{timeout:30000});managementReport.res=j;managementReport.res.g=p.g;if(j.docs)managementReport.docs=j.docs;m.textContent='';showReportResult(j);const dl=$('mrdlDoc');if(dl)dl.innerHTML=managementReport.docs.map(x=>`<option value="${esc(x)}">`).join('')}
  catch(err){m.className='msg err';m.textContent=err.message}}
function selectManagementReport(k){managementReport.rep=k;renderManagementReports()}
function showReportResult(j){const O=$('mrOut');if(!O)return;const r=$('mrRng');if(r)r.textContent=describeReportRange(j);reportTableIds=[];managementReport.chart=null;
  const T=(id,title,cols,rows,o={})=>{reportTableIds.push(id);return buildAndStoreFinanceTable('mr'+id,title,cols,rows,Object.assign({cap:500},o))};
  O.innerHTML=(REPORT_RENDERERS[j.kind]||(()=>''))(j,T)+(managementReport.chart?buildBarChartHtml(managementReport.chart):'');
  const info='بازه: '+describeReportRange(j)+' · فیلترها: '+describeReportFilters();reportTableIds.forEach((id,i)=>{const x=financeTables['mr'+id];if(x&&!i)x.sub=info+(x.sub?' · '+x.sub:'')})}
const buildKpiHtml=(l,v,s)=>`<div class="kpi"><b>${v}</b><span>${esc(l)}</span>${s?`<span class="sub">${esc(s)}</span>`:''}</div>`;
const REPORT_RENDERERS={};
/* exports */
function buildReportInfoLines(){const j=managementReport.res;return ['بازه: '+describeReportRange(j),'فیلترها: '+describeReportFilters(),'تهیه: '+(currentUserName||ROLE_LBL[currentRole]||'')+' · '+toJalaliDate(new Date()).slash+' '+new Date().toLocaleTimeString('fa-IR',{hour:'2-digit',minute:'2-digit'})]}
function exportReportExcel(){const S=reportTableIds.map(id=>buildFinanceTableExcelSheet('mr'+id)).filter(Boolean);if(!S.length)return;const inf=buildReportInfoLines();S.forEach(s=>{s.sub=inf.join(' · ')});downloadExcelFile(S,buildSafeFileName(REPORT_DEFINITIONS[managementReport.rep].t+' '+toEnglishDigits(toJalaliDate(new Date()).dash)))}
function printManagementReport(){if(reportTableIds.length)printHTML(buildFinanceTablesPrintHtml(reportTableIds.map(id=>'mr'+id),REPORT_DEFINITIONS[managementReport.rep].t))}
async function exportReportPdf(){if(!reportTableIds.length)return;const tabs=reportTableIds.map(id=>financeTables['mr'+id]).filter(Boolean).map(d=>({title:d.title,sub:'',cols:d.cols,rows:d.rows,sum:d.sum}));const t=REPORT_DEFINITIONS[managementReport.rep].t;
  const b=await buildTablesPdf(t,buildReportInfoLines(),tabs,managementReport.chart);downloadBlob(b,buildSafeFileName(t+' '+toEnglishDigits(toJalaliDate(new Date()).dash))+'.pdf')}

document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('button');if(!t||!t.closest('#mrBody'))return;
  if(t.dataset.mrrep){readReportFilters();selectManagementReport(t.dataset.mrrep);return}
  if(t.dataset.mrpre){const k=t.dataset.mrpre;managementReport.pk=k;if(k!=='c'){readReportFilters();managementReport.per=presetDateRange(k);renderManagementReports();runManagementReport()}else{document.querySelectorAll('[data-mrpre]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mrpre==='c'));const f=$('mrFrom');if(f)f.focus()}return}
  if(t.id==='mrGo'){runManagementReport();return}
  if(t.dataset.mrx){if(!managementReport.res||managementReport.res.kind!==managementReport.rep){toast('اول «نمایش گزارش» را بزنید.',1);return}const k=t.dataset.mrx;t.disabled=true;try{if(k==='x')exportReportExcel();else if(k==='p')printManagementReport();else await exportReportPdf()}catch(err){toast('خروجی ساخته نشد: '+err.message,1)}finally{t.disabled=false}}});
document.addEventListener('input',e=>{const t=e.target;if(t&&(t.id==='mrFrom'||t.id==='mrTo')){managementReport.pk='c';document.querySelectorAll('[data-mrpre]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mrpre==='c'))}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target&&e.target.closest&&e.target.closest('.mrbar')){e.preventDefault();runManagementReport()}});
document.addEventListener('change',e=>{if(e.target&&e.target.id==='mrSel'){readReportFilters();selectManagementReport(e.target.value)}});
