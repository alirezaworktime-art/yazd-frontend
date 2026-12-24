/* ---------- manager dashboard ---------- */
const dashboardState={data:null,per:'m1'};
async function loadDash(){try{const j=await api('stats',{},{timeout:20000});dashboardState.data=j;renderDash()}catch(e){if(e.message!=='aborted')$('dBody').innerHTML=`<div class="empty">${esc(e.message)}</div>`}}
/* a stored time (UTC ISO) is on its Tehran day, as the server's reports (tehranDay) — not the UTC date of the first 10 characters */
const toLocalDay=iso=>{if(!iso)return '';const s=String(iso);if(s.length===10)return s;const t=new Date(s);return isNaN(t)?s.slice(0,10):getTehranDayIso(t)};
const getJalaliMonthSlashKey=iso=>{if(!iso)return '';const s=toEnglishDigits(toJalaliDate(new Date(toLocalDay(iso)+'T12:00:00Z')).slash);return s.slice(0,7)};
function getDashboardPeriodStart(per){const td=getTehranDayIso(),k=toEnglishDigits(formatJalaliDay(td)).split('/').map(Number);if(per==='all')return '';let y=k[0],m=k[1]-(per==='m1'?0:per==='m3'?2:11);while(m<1){m+=12;y--}return parseJalaliDate(`${y}/${m}/1`)}
/* the first day after the current Jalali month: every period of the dashboard ends with this month, the last row of «ماه به ماه» */
function getDashboardPeriodEnd(td){let [y,m]=toEnglishDigits(formatJalaliDay(td)).split('/').map(Number);m++;if(m>12){m=1;y++}return parseJalaliDate(`${y}/${m}/1`)}
function renderDash(){const D=dashboardState.data;if(!D)return;const from=getDashboardPeriodStart(dashboardState.per),td=D.today||getTehranDayIso(),end=getDashboardPeriodEnd(td),P=D.plans;
  /* a figure dated after this month (a cheque marked received before a later due day) is in no month of the table yet, so it is not in the period either: each figure of a period is the sum of its month rows */
  const inP=iso=>{const d=iso&&toLocalDay(iso);return !!d&&(!from||d>=from)&&d<end};
  const appr=P.filter(p=>(p.st==='confirmed'||p.st==='modified')&&inP(p.d||p.c)),created=P.filter(p=>inP(p.c));
  const val=appr.reduce((a,p)=>a+p.t,0),imp=P.filter(p=>inP(p.s1)).reduce((a,p)=>a+p.imp,0);
  const okPay=D.pays.filter(p=>p.st==='ok'),payDay=p=>p.kind==='chq'?p.due:toLocalDay(p.at);
  const recv=okPay.filter(p=>inP(payDay(p))).reduce((a,p)=>a+(+p.amount||0),0);
  const allConf=P.filter(p=>p.st==='confirmed'||p.st==='modified');
  const chqWait=D.pays.filter(p=>p.kind==='chq'&&p.st==='wait'),chqLate=chqWait.filter(p=>p.due<td);
  const labOpen=D.labs.filter(l=>!['done','cancel'].includes(l.st)),labLate=labOpen.filter(l=>l.due&&l.due<td&&l.st!=='ready');
  const conv=created.length?Math.round(100*created.filter(p=>p.st==='confirmed'||p.st==='modified').length/created.length):0;
  const K=(l,v,s,c)=>`<div class="kpi big${c?' '+c:''}"><b>${v}</b><span>${l}</span>${s?`<span class="sub">${s}</span>`:''}</div>`;
  let h=`<div class="dgrid">${K('بیمار پذیرش‌شده',formatNumber(created.length))}${K('طرح تأییدشده',formatNumber(appr.length),'نرخ تأیید '+formatNumber(conv)+'٪ از پذیرش‌شده‌ها')}${K('ارزش طرح‌های تأییدشده',formatNumber(val),'تومان')}${K('ایمپلنت کارگذاشته',formatNumber(imp))}
    ${K('دریافتی (نقد، کارت، چک وصول‌شده)',formatNumber(recv),'تومان')}${K('طلب از بیماران',formatNumber(D.debt||0),formatNumber(D.debtN||0)+' بیمار بدهکار · به‌جز چک در جریان')}${K('چک سررسیدگذشته',formatNumber(chqLate.length),formatNumber(chqLate.reduce((a,p)=>a+(+p.amount||0),0))+' تومان',chqLate.length?'bad':'')}${K('سفارش باز لابراتوار',formatNumber(labOpen.length),labLate.length?formatNumber(labLate.length)+' مورد دیرکرد':'بدون دیرکرد',labLate.length?'warn':'')}</div>`;
  // monthly bars (approved value vs received), last 6 or 12 Jalali months
  const narrow=innerWidth<600,nM=(dashboardState.per==='m12'||dashboardState.per==='all')&&!narrow?12:6,cur=toEnglishDigits(formatJalaliDay(td)).split('/').map(Number),months=[];let y=cur[0],m=cur[1];for(let i=0;i<nM;i++){months.unshift(`${y}/${String(m).padStart(2,'0')}`);m--;if(m<1){m=12;y--}}
  const mv=months.map(k=>({k,a:allConf.filter(p=>getJalaliMonthSlashKey(p.d||p.c)===k).reduce((s,p)=>s+p.t,0),r:okPay.filter(p=>getJalaliMonthSlashKey(payDay(p))===k).reduce((s,p)=>s+(+p.amount||0),0)}));
  const mx=Math.max(1,...mv.map(x=>Math.max(x.a,x.r))),W=narrow?360:640,H=narrow?200:220,pl=8,pb=26,bw=(W-pl*2)/nM,hb=Math.min(22,bw/2-4);
  const ys=v=>H-pb-(v/mx)*(H-pb-14);
  const svg=`<svg class="mchart" viewBox="0 0 ${W} ${H}" role="img" aria-label="ارزش طرح‌های تأییدشده و دریافتی ماهانه">${[0.25,0.5,0.75,1].map(f=>`<line class="gl" x1="0" x2="${W}" y1="${ys(mx*f)}" y2="${ys(mx*f)}"/>`).join('')}<line class="gl" x1="0" x2="${W}" y1="${H-pb}" y2="${H-pb}"/>
    ${mv.map((x,i)=>{const cx0=W-pl-(i+.5)*bw;const r1=x.a?`<path class="bar" fill="var(--s1)" d="${buildRoundedBarPath(cx0+1+hb,ys(x.a),hb,H-pb)}" data-tip="${esc(PERSIAN_MONTH_NAMES[+x.k.slice(5)-1]+' — تأییدشده: '+formatNumber(x.a)+' تومان')}"/>`:'',r2=x.r?`<path class="bar" fill="var(--s2)" d="${buildRoundedBarPath(cx0-1,ys(x.r),hb,H-pb)}" data-tip="${esc(PERSIAN_MONTH_NAMES[+x.k.slice(5)-1]+' — دریافتی: '+formatNumber(x.r)+' تومان')}"/>`:'';
      return r1+r2+`<text x="${cx0}" y="${H-8}" text-anchor="middle">${PERSIAN_MONTH_NAMES[+x.k.slice(5)-1]}</text>`}).join('')}</svg>`;
  h+=`<div class="dcards"><section class="card wide"><h2>ماه به ماه (تومان)</h2><div class="legend2"><span><i style="background:var(--s1)"></i>ارزش طرح‌های تأییدشده</span><span><i style="background:var(--s2)"></i>دریافتی</span></div>${svg}
    <details><summary class="note">جدول</summary><table class="dtable"><tr><th>ماه</th><th>تأییدشده</th><th>دریافتی</th></tr>${mv.map(x=>`<tr><td>${PERSIAN_MONTH_NAMES[+x.k.slice(5)-1]} ${toPersianDigits(x.k.slice(0,4))}</td><td>${formatNumber(x.a)}</td><td>${formatNumber(x.r)}</td></tr>`).join('')}</table></details></section>`;
  const hb2=(rows,fmt)=>{const mx2=Math.max(1,...rows.map(r=>r[1]));return rows.length?`<div class="hbars">${rows.map(([l,v,s])=>`<div class="hbar"><span>${esc(l)}</span><span class="tr"><i style="width:${Math.max(2,100*v/mx2)}%"></i></span><span class="v">${fmt(v)}${s?` <small class="note">${s}</small>`:''}</span></div>`).join('')}</div>`:'<div class="empty">داده‌ای در این بازه نیست.</div>'};
  const fun=[['پذیرش',created.length],['طرح پزشک',created.filter(p=>p.st!=='queued').length],['تأیید بیمار',created.filter(p=>p.st==='confirmed'||p.st==='modified').length],['جراحی',created.filter(p=>p.sn>0).length],['تحویل پروتز',created.filter(p=>p.ps==='done').length]];
  h+=`<section class="card funnel"><h2>مسیر بیماران پذیرش‌شده</h2>${hb2(fun,v=>formatNumber(v))}</section>`;
  const grp=(arr,key,lbl)=>{const g={};arr.forEach(p=>{const k=key(p)||'';g[k]=g[k]||[0,0];g[k][0]+=p.t;g[k][1]++});return Object.keys(g).map(k=>[lbl(k),g[k][0],formatNumber(g[k][1])+' طرح']).sort((a,b)=>b[1]-a[1])};
  h+=`<section class="card"><h2>ارزش تأییدشده به تفکیک برند</h2>${hb2(grp(appr,p=>p.b,k=>(BRANDS.find(b=>b.k===k)||{}).n||'بدون برند / ارجاع'),v=>formatNumber(v))}</section>`;
  h+=`<section class="card"><h2>به تفکیک پزشک</h2>${hb2(grp(appr,p=>p.doc,k=>k||'نامشخص'),v=>formatNumber(v))}</section>`;
  const cnt=(arr,key,lbl)=>{const g={};arr.forEach(p=>{const k=key(p)||'';g[k]=(g[k]||0)+1});return Object.keys(g).map(k=>[lbl(k),g[k]]).sort((a,b)=>b[1]-a[1]).slice(0,10)};
  h+=`<section class="card"><h2>بیماران به تفکیک معرف</h2>${hb2(cnt(created,p=>p.ref,k=>k||'نامشخص'),v=>formatNumber(v)+' بیمار')}</section>`;
  h+=`<section class="card"><h2>بیماران به تفکیک شهر</h2>${hb2(cnt(created,p=>p.city,k=>k||'نامشخص'),v=>formatNumber(v)+' بیمار')}</section>`;
  const why={};P.filter(p=>p.lr&&inP(p.la)).forEach(p=>why[p.lr]=(why[p.lr]||0)+1);
  h+=`<section class="card"><h2>دلیل تأیید نکردن طرح</h2>${hb2(Object.keys(why).map(k=>[k,why[k]]).sort((a,b)=>b[1]-a[1]),v=>formatNumber(v)+' بیمار')}</section>`;
  const nm=Object.fromEntries(P.map(p=>[p.id,p]));
  h+=`<section class="card"><h2>چک‌های سررسیدگذشته</h2>${chqLate.length?chqLate.slice(0,20).map(p=>`<div class="prow"><span>${esc(formatJalaliDay(p.due))}</span><span class="amt">${formatNumber(p.amount)}</span><button class="btn sm ghost" type="button" data-file="${esc(p.plan)}" data-fname="" data-ftab="pay">پرونده</button></div>`).join(''):'<div class="empty">چک سررسیدگذشته‌ای نیست.</div>'}</section>`;
  h+=`<section class="card"><h2>دیرکرد لابراتوار</h2>${labLate.length?labLate.map(l=>`<div class="prow"><span>${esc(l.name)}</span><span class="late">${esc(formatJalaliDay(l.due))}</span><button class="btn sm ghost" type="button" data-file="${esc(l.plan)}" data-fname="${esc(l.name)}" data-ftab="pros">پرونده</button></div>`).join(''):'<div class="empty">سفارشی دیرکرد ندارد.</div>'}</section></div>`;
  $('dBody').innerHTML=h;$('dAt').textContent='به‌روزرسانی: '+formatJalaliDateTime(D.at)+' · مبالغ بر اساس جمع طرح در برند انتخابی بیمار است.';void nm}
function buildRoundedBarPath(x,y,w,base){const h=base-y,r=Math.min(4,h,w/2);return `M${x-w} ${base}V${y+r}Q${x-w} ${y} ${x-w+r} ${y}H${x-r}Q${x} ${y} ${x} ${y+r}V${base}Z`}
(function(){let tip=null;document.addEventListener('pointerover',e=>{const b=e.target.closest&&e.target.closest('[data-tip]');if(!b){if(tip)tip.hidden=true;return}if(!tip){tip=document.createElement('div');tip.className='dtip';document.body.appendChild(tip)}tip.textContent=b.dataset.tip;tip.hidden=false;const r=b.getBoundingClientRect(),Z=(window.ZM?ZM():1),tw=tip.offsetWidth*Z;tip.style.left=Math.max(8,Math.min(innerWidth-tw-8,r.left+r.width/2-tw/2))/Z+'px';tip.style.top=Math.max(8,r.top-38*Z)/Z+'px'})})();

var expandedSectionState={pay:{},mr:false};
function renderManagerDashboardSegments(){const v=$('viewDash');if(!v||currentRole!=='manager')return;const hd=v.querySelector('.dhead');if(!hd)return;let s=$('ux6DSeg');
  if(!s){s=document.createElement('div');s.id='ux6DSeg';s.className='seg ux6dseg';s.setAttribute('role','group');s.setAttribute('aria-label','بخش');s.innerHTML='<button type="button" data-ux6d="0">داشبورد</button><button type="button" data-ux6d="1">گزارش‌های مدیریتی</button>';hd.after(s)}
  s.querySelectorAll('[data-ux6d]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.ux6d==='1')===expandedSectionState.mr)))}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-ux6d]');if(!b)return;expandedSectionState.mr=b.dataset.ux6d==='1';toggleReportsPage();window.scrollTo(0,0)});
/* manager «صندوق و هزینه»: the debtors list is in «حسابداری کامل» and «گزارش‌های مدیریتی» */
(function(){const B=$('arBox');if(!B)return;new MutationObserver(()=>{B.querySelectorAll('h3.pf-h').forEach(h=>{if(/^بدهکاران \(پرداخت/.test(h.textContent.trim())){const n=h.nextElementSibling;if(n&&n.classList.contains('list'))n.remove();h.remove()}})}).observe(B,{childList:true})})();

function unpackDashboardStats(j) {
  if (!j || j.v !== 2) return j; const S = j.S || [], s = i => i < 0 ? undefined : S[i];
  const plans = (j.plans || []).map(r => ({ id: '', st: s(r[0]), c: s(r[1]), d: s(r[2]), t: r[3], b: s(r[4]), doc: s(r[5]), ref: s(r[6]), city: s(r[7]), sn: r[8], ps: s(r[9]), s1: s(r[10]), imp: r[11], diff: r[12], lr: s(r[13]), la: s(r[14]) }));
  const pays = [];
  (j.late || []).forEach(([due, amount, plan]) => pays.push({ plan, kind: 'chq', amount, due, st: 'wait', at: '' }));
  if (j.wait) pays.push({ plan: '', kind: 'chq', amount: j.wait, due: '9999-12-31', st: 'wait', at: '' });
  (j.okd || []).forEach(([c, d, sum]) => pays.push(c ? { plan: '', kind: 'chq', amount: sum, due: d, st: 'ok', at: '' } : { plan: '', kind: 'cash', amount: sum, due: '', st: 'ok', at: d }));
  const labs = (j.labs || []).map(([st, due, name, plan]) => ({ plan, st, due, created: '', upd: '', name }));
  return { ok: true, at: j.at, today: j.today, plans, pays, labs, appts: [], tasks: [], debt: j.debt, debtN: j.debtN } } /* «طلب از بیماران» = the server's debtors list */
function buildDashboardFromCompactStats(action, payload, opt, next) { const p = next(action, payload, opt); return action === 'stats' ? Promise.resolve(p).then(unpackDashboardStats) : p }
