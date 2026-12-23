/* ---------- mgr2: management reports (manager only; counts and sums, no patient names) ---------- */
const MRS={rep:'funnel',per:null,pk:'m',f:{},p:{},res:null,docs:[],chart:null};
const MRR=[
 ['بیمار و فروش',[['funnel','مسیر بیماران (قیف تبدیل)','r',['doc','brand']],['conv','نرخ تأیید طرح به تفکیک','r',['doc','brand'],['g']],['lost','دلیل تأیید نکردن و بازگشت بیماران','r',['doc','brand']],['times','زمان بین مراحل درمان','r',['doc','brand']],['monthly','روند ماهانه‌ی کلینیک','r',['doc','brand']],['svc','خدمات طرح‌های تأییدشده','r',['doc','brand']]]],
 ['مالی',[['rev','درآمد و دریافتی ماهانه','r',['doc','brand']],['paym','روش پرداخت و کارتخوان‌ها','r',[]],['ar','طلب از بیماران و سن بدهی','none',['doc','brand']],['chq','چک‌های دریافتی به تفکیک سررسید','r',[]],['refund','برگشت وجه','r',[]],['settle','اختلاف هزینه‌ی جراحی با طرح','r',['doc','brand']],['pl','هزینه در برابر درآمد','r',[]],['svcrev','درآمد به تفکیک خدمت و پزشک','r',[]],['disc','تخفیف‌ها','r',[]]]],
 ['درمان و کیفیت',[['imp','ایمپلنت‌های کاشته‌شده','r',['doc','brand'],['ig']],['fail','نرخ شکست ایمپلنت','r',['doc'],['fg']],['prost','مدت مراحل پروتز و اصلاحات','r',['doc','brand']],['prosnow','وضعیت فعلی پروتزها','none',['doc','brand']],['lab','عملکرد لابراتوار','r',[]],['rpr','مشکلات بعد از تحویل پروتز','r',['doc','brand']]]],
 ['نوبت‌ها و پرسنل',[['appt','نوبت‌ها و نیامدن بیمار','r',['doc'],['ag']],['heat','شلوغی روزها و ساعت‌ها','r',['doc']],['task','پیگیری‌ها و تماس‌ها','r',[]],['perf','عملکرد افراد','r',[]],['att','حضور و ساعت کار','r',[]],['asst','کار دستیاران به تفکیک دندان','r',[]]]],
 ['نوبت‌دهی',[['cl15wait','واحدهای ایمپلنت منتظر نوبت جراحی','none',['doc']],['cl15unc','نوبت آنکاوری: نیمه‌ی اول و دوم ماه','m',['doc']],['cl15impr','آنکاوری‌شده‌ها، منتظر قالب‌گیری','r',['doc']],['cl15crown','قالب‌گیری‌شده، روکش نهایی تحویل نشده','none',[],['cd']]]]];
const MRD={};
MRR.forEach(([g,L])=>L.forEach(([k,t,rg,f,p])=>{MRD[k]={k,t,g,rg,f,p:p||[]}}));
const MRG={g:[['doc','پزشک'],['ref','معرف'],['city','شهر'],['brand','برند'],['age','گروه سنی'],['cby','تأییدکننده (مشاور)'],['asst','پزشک دستیار']],ig:[['mon','ماه'],['doc','جراح'],['b','برند'],['sys','سیستم'],['size','قطر و طول']],
  fg:[['b','برند'],['sys','سیستم'],['size','قطر و طول'],['doc','پزشک'],['sup','تأمین‌کننده']],ag:[['kind','نوع نوبت'],['doc','پزشک'],['wd','روز هفته'],['mon','ماه']],
  cd:[20,10,15,25,30,40,45,60,90].map(n=>[String(n),'بیش از '+fa(n)+' روز'])};/* the first choice (20 days) is the default */
const MRPL={g:'تفکیک',ig:'تفکیک',fg:'تفکیک',ag:'تفکیک',cd:'از اولین قالب‌گیری'};
const MRBR={ir:'ایرانی',ko:'کره‌ای',it:'ایتالیایی',sw:'سوئیسی',rt:'Root'};
const MRWD=['شنبه','یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه'];
const MRPK={cash:'نقد',card:'کارت',chq:'چک',arc:'قبلی'};
let MRTB=[];
const mrOn=()=>ROLE==='manager'&&TILE==='mrep';
const mrPct=(a,b)=>b?Math.round(a/b*1000)/10:null;
const mrDy=v=>v===null||v===undefined||v===''?'—':faD(String(v));
const mrHM=m=>m===null||m===undefined?'—':faD(String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0'));
/* mrApply layers: base + ux6 (manager «داشبورد و گزارش‌ها» in one tile: with UX6.mr on, TILE is 'mrep' while this runs and is restored
   afterwards even on an error; then the «داشبورد / گزارش‌های مدیریتی» buttons, also when the dashboard is hidden) */
function mrApply(){let sw=false,t0;if(ROLE==='manager'&&TILE==='dash'&&UX6.mr){t0=TILE;TILE='mrep';sw=true}
  try{const v=$('viewDash');if(v&&!v.hidden){const on=mrOn();let B=$('mrBody');if(!B){B=document.createElement('div');B.id='mrBody';B.hidden=true;$('dBody').after(B)}
  $('dPer').hidden=on;$('dBody').hidden=on;$('dAt').hidden=on;B.hidden=!on;const h=v.querySelector('.dhead h2');if(h)h.textContent=on?'گزارش‌های مدیریتی':'داشبورد مدیریت';if(on)mrRender()}}
  finally{if(sw)TILE=t0}
  try{renderManagerDashboardSegments()}catch(e){}}
function mrMonths(from,to){return i2Months(from,to)}
/* days → Jalali months (all months of the range, empty ones included) */
function mrByMon(rows,from,to,fields){const M={};rows.forEach(r=>{const k=i2Mon(r.day),x=M[k]||(M[k]={mon:k});fields.forEach(f=>{x[f]=(x[f]||0)+(Number(r[f])||0)})});
  return mrMonths(from,to).map(m=>Object.assign({mon:m.k},Object.fromEntries(fields.map(f=>[f,0])),M[m.k]||{}))}
const cMon=()=>({k:'mon',l:'ماه',v:r=>i2MonL(r.mon)});
function mrFiltHTML(d){const f=MRS.f,p=MRS.p,H=[];
  if(d.rg==='m'){const v=MRS.mo||cl15MoNow();H.push(`<div class="i2dates"><label class="f">ماه<select id="mrMo">${bookingReportMonthOptions().map(k=>`<option value="${k}"${k===v?' selected':''}>${esc(i2MonL(k))}</option>`).join('')}</select></label></div>`)}
  if(d.rg==='r'){const r=MRS.per;H.push(`<div class="i2dates"><label class="f">از<input id="mrFrom" inputmode="numeric" value="${esc(jDay(r.from))}"></label><label class="f">تا<input id="mrTo" inputmode="numeric" value="${esc(jDay(r.to))}"></label>
    <span class="chips">${I2PRE.map(([k,l])=>`<button type="button" class="chip" data-mrpre="${k}" aria-pressed="${MRS.pk===k}">${l}</button>`).join('')}<button type="button" class="chip" data-mrpre="c" aria-pressed="${MRS.pk==='c'}">دلخواه از / تا</button></span></div>`)}
  const S=[];
  if(d.f.includes('doc'))S.push(`<label class="f">پزشک<input id="mrf_doc" list="mrdlDoc" value="${esc(f.doc||'')}" placeholder="همه"></label>`);
  if(d.f.includes('brand'))S.push(`<label class="f">برند طرح<select id="mrf_brand">${i2Opts(Object.entries(MRBR),f.brand)}</select></label>`);
  d.p.forEach(k=>{const L=MRG[k];S.push(`<label class="f">${MRPL[k]}<select id="mrp_${k}">${L.map(([v,l])=>`<option value="${v}"${(p[k]||L[0][0])===v?' selected':''}>${l}</option>`).join('')}</select></label>`)});
  return H.join('')+(S.length?`<div class="fields i2flt">${S.join('')}</div>`:'')+`<datalist id="mrdlDoc">${(MRS.docs||[]).map(x=>`<option value="${esc(x)}">`).join('')}</datalist>`+
    `<div class="btns i2go"><button class="btn" type="button" id="mrGo">نمایش گزارش</button><span class="i2x"><button type="button" class="btn ghost sm" data-mrx="x">⬇ اکسل</button><button type="button" class="btn ghost sm" data-mrx="pdf">📄 PDF</button><button type="button" class="btn ghost sm" data-mrx="p">🖨 چاپ</button></span></div>`}

/* reads the filter boxes; returns the message of a wrong date, or '' */
function mrFiltRead(){const error=readReportFilterBoxes();readBookingReportMonth();return error}
function readReportFilterBoxes(){const d=MRD[MRS.rep],g=id=>{const e=$(id);return e?String(e.value).trim():undefined};['doc','brand'].forEach(k=>{const v=g('mrf_'+k);if(v!==undefined)MRS.f[k]=v});
  d.p.forEach(k=>{const v=g('mrp_'+k);if(v!==undefined)MRS.p[k]=v});
  if($('mrTo')&&$('mrFrom')){const t=parseJ($('mrTo').value),fr=parseJ($('mrFrom').value);if(!t||!fr)return 'تاریخ را درست بنویسید (مثل ۱۴۰۵/۰۸/۰۱).';if(fr>t)return 'تاریخ «از» بعد از «تا» است.';MRS.per={from:fr,to:t}}return ''}

function mrFiltSum(){const d=MRD[MRS.rep],f=MRS.f,L=[];if(d.f.includes('doc')&&f.doc)L.push('پزشک: '+f.doc);if(d.f.includes('brand')&&f.brand)L.push('برند طرح: '+MRBR[f.brand]);
  d.p.forEach(k=>{const v=MRS.p[k]||MRG[k][0][0],x=MRG[k].find(z=>z[0]===v);if(x)L.push('تفکیک: '+x[1])});return L.join(' · ')||'بدون فیلتر'}
function mrRangeTxt(j){const d=MRD[MRS.rep];if(d.rg==='none')return 'وضعیت امروز '+jDay(tDay());if(d.rg==='m')return 'ماه '+i2MonL(MRS.mo||cl15MoNow());return 'از '+jDay(j?j.from:MRS.per.from)+' تا '+jDay(j?j.to:MRS.per.to)}

function mrRender(){renderReportsPage();showBookingReportPrivacyNote()}
function renderReportsPage(){const B=$('mrBody');if(!B)return;if(!MRS.per){MRS.per=i2Range('m');MRS.pk='m'}const d=MRD[MRS.rep],has=MRS.res&&MRS.res.kind===d.k;
  B.innerHTML=`<div class="i2rep mrrep"><aside class="i2nav">${MRR.map(([g,L])=>`<div class="i2grp"><b>${esc(g)}</b>${L.map(([k,t])=>`<button type="button" class="i2card" data-mrrep="${k}" aria-current="${k===MRS.rep}">${esc(t)}</button>`).join('')}</div>`).join('')}</aside>
    <section class="i2main"><label class="f i2sel">گزارش<select id="mrSel">${MRR.map(([g,L])=>`<optgroup label="${esc(g)}">${L.map(([k,t])=>`<option value="${k}"${k===MRS.rep?' selected':''}>${esc(t)}</option>`).join('')}</optgroup>`).join('')}</select></label>
    <div class="i2hd"><h3>${esc(d.t)}</h3><small class="note" id="mrRng">${esc(mrRangeTxt(has?MRS.res:null))}</small></div><div class="i2bar mrbar">${mrFiltHTML(d)}</div><div class="msg" id="mrMsg"></div>
    <div id="mrOut">${has?'':'<div class="empty">بازه و فیلترها را انتخاب کنید و «نمایش گزارش» را بزنید.</div>'}</div><p class="note">در این گزارش‌ها نام، تلفن و کد ملی بیماران نمی‌آید؛ فقط تعداد و جمع.</p></section></div>`;
  if(has)mrShow(MRS.res)}

async function mrRun(){const d=MRD[MRS.rep],m=$('mrMsg'),e=mrFiltRead();if(e){m.className='msg err';m.textContent=e;return}
  const f={};d.f.forEach(k=>{if(MRS.f[k])f[k]=MRS.f[k]});const p={};d.p.forEach(k=>{p.g=MRS.p[k]||MRG[k][0][0]});
  m.className='msg';m.textContent='در حال ساختن گزارش…';
  try{const j=await api('mgrReport',{kind:d.k,from:MRS.per.from,to:MRS.per.to,f,p},{timeout:30000});MRS.res=j;MRS.res.g=p.g;if(j.docs)MRS.docs=j.docs;m.textContent='';mrShow(j);const dl=$('mrdlDoc');if(dl)dl.innerHTML=MRS.docs.map(x=>`<option value="${esc(x)}">`).join('')}
  catch(err){m.className='msg err';m.textContent=err.message}}
function mrSetRep(k){MRS.rep=k;mrRender()}
function mrShow(j){const O=$('mrOut');if(!O)return;const r=$('mrRng');if(r)r.textContent=mrRangeTxt(j);MRTB=[];MRS.chart=null;
  const T=(id,title,cols,rows,o={})=>{MRTB.push(id);return FT('mr'+id,title,cols,rows,Object.assign({cap:500},o))};
  O.innerHTML=(MRV[j.kind]||(()=>''))(j,T)+(MRS.chart?i2ChartHTML(MRS.chart):'');
  const info='بازه: '+mrRangeTxt(j)+' · فیلترها: '+mrFiltSum();MRTB.forEach((id,i)=>{const x=FTD['mr'+id];if(x&&!i)x.sub=info+(x.sub?' · '+x.sub:'')})}
const KP=(l,v,s)=>`<div class="kpi"><b>${v}</b><span>${esc(l)}</span>${s?`<span class="sub">${esc(s)}</span>`:''}</div>`;
const MRV={};
/* exports */
function mrInfo(){const j=MRS.res;return ['بازه: '+mrRangeTxt(j),'فیلترها: '+mrFiltSum(),'تهیه: '+(USERNAME||ROLE_LBL[ROLE]||'')+' · '+jalali(new Date()).slash+' '+new Date().toLocaleTimeString('fa-IR',{hour:'2-digit',minute:'2-digit'})]}
function mrExcel(){const S=MRTB.map(id=>ftSheet('mr'+id)).filter(Boolean);if(!S.length)return;const inf=mrInfo();S.forEach(s=>{s.sub=inf.join(' · ')});xlsx(S,i2Fn(MRD[MRS.rep].t+' '+toEn(jalali(new Date()).dash)))}
function mrPrint(){if(MRTB.length)printHTML(ftPrintDoc(MRTB.map(id=>'mr'+id),MRD[MRS.rep].t))}
async function mrPdf(){if(!MRTB.length)return;const tabs=MRTB.map(id=>FTD['mr'+id]).filter(Boolean).map(d=>({title:d.title,sub:'',cols:d.cols,rows:d.rows,sum:d.sum}));const t=MRD[MRS.rep].t;
  const b=await i2PdfBuild(t,mrInfo(),tabs,MRS.chart);downloadBlob(b,i2Fn(t+' '+toEn(jalali(new Date()).dash))+'.pdf')}

document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('button');if(!t||!t.closest('#mrBody'))return;
  if(t.dataset.mrrep){mrFiltRead();mrSetRep(t.dataset.mrrep);return}
  if(t.dataset.mrpre){const k=t.dataset.mrpre;MRS.pk=k;if(k!=='c'){mrFiltRead();MRS.per=i2Range(k);mrRender();mrRun()}else{document.querySelectorAll('[data-mrpre]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mrpre==='c'));const f=$('mrFrom');if(f)f.focus()}return}
  if(t.id==='mrGo'){mrRun();return}
  if(t.dataset.mrx){if(!MRS.res||MRS.res.kind!==MRS.rep){toast('اول «نمایش گزارش» را بزنید.',1);return}const k=t.dataset.mrx;t.disabled=true;try{if(k==='x')mrExcel();else if(k==='p')mrPrint();else await mrPdf()}catch(err){toast('خروجی ساخته نشد: '+err.message,1)}finally{t.disabled=false}}});
document.addEventListener('input',e=>{const t=e.target;if(t&&(t.id==='mrFrom'||t.id==='mrTo')){MRS.pk='c';document.querySelectorAll('[data-mrpre]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mrpre==='c'))}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target&&e.target.closest&&e.target.closest('.mrbar')){e.preventDefault();mrRun()}});
document.addEventListener('change',e=>{if(e.target&&e.target.id==='mrSel'){mrFiltRead();mrSetRep(e.target.value)}});
