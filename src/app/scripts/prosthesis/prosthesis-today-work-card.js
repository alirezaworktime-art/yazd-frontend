/* ---------- m61a (owner, 2026-11-23): prosthesis — two buttons on every patient card: «ادامه درمان» (design B: on the tooth chart) and «سفارش لابراتوار».
   «ادامه درمان»: a stage for every implant tooth; today's work on the chosen teeth (prosSess); failure with 4 choices; the next step (→ reception);
   the doctor from the login, the assistant optional. Nothing is mandatory. ---------- */
const M61W={impr:'قالب‌گیری',rabt:'تست اباتمنت',frame:'تست فریم',tryin:'تست رزین',deliv:'تحویل روکش',other:'سایر'};
const M61R={ok:'تأیید شد',fix:'نیاز به اصلاح',redo:'تکرار شود'};
const M61F={surg:['ارجاع به جراح برای معاینه','پروتز منتظر می‌ماند؛ منشی نوبت معاینه می‌دهد؛ جراح تصمیم می‌گیرد.'],stop:['توقف پروتز تا کاشت دوباره','کل پروتز می‌ایستد تا ایمپلنت دوباره گذاشته شود.'],pon:['به جایش پونتیک و ادامه','این دندان در طرح پونتیک می‌شود؛ بقیه ادامه می‌دهند.'],wo:['بدون این دندان ادامه','این دندان از پروتز خارج می‌شود؛ بقیه ادامه می‌دهند.']};
const M61N={impr:'قالب‌گیری',rabt:'تست اباتمنت',frame:'تست فریم',tryin:'تست رزین',deliv:'تحویل روکش',chk:'چکاپ'};
const M61D={7:'۱ هفته',14:'۲ هفته',21:'۳ هفته',30:'۱ ماه',90:'۳ ماه'};
const M61NX={impr:'tryin',rabt:'tryin',frame:'tryin',tryin:'deliv',deliv:'chk'};
let M61=null;
const m61Path=pr=>{const P=[];(PR2.PATH[pr2T(pr)]||PR2.PATH.fix).forEach(s=>{if(!P.includes(s))P.push(s)});return P};
const m61Gone=pr=>{const g=new Set();((pr&&pr.fails)||[]).filter(f=>f&&f.cont&&!f.end).forEach(f=>(f.teeth||[]).forEach(k=>g.add(k)));return g};
/* audit2 #17: a tooth behind the patient's stage (the stage moved on elsewhere) is shown at the patient's stage */
const m61TsOf=(pr,k)=>{const P=m61Path(pr),v=pr.ts&&pr.ts[k],si=P.indexOf(pr.stage);return !P.includes(v)||(si>=0&&P.indexOf(v)<si)?pr.stage:v};
function prosthesisCardState(id,name,j){const pr=j.pros||{},imp=Object.keys(implantsOf(j)).filter(isTooth),gone=m61Gone(pr),live=imp.filter(k=>!gone.has(k)),ts={};
  live.forEach(k=>ts[k]=m61TsOf(pr,k));
  return {id,name,j,pr,imp,live,gone,ts,ts0:Object.assign({},ts),sel:'',wt:live.slice(),work:'',res:'ok',ev:'none',prob:'',note:'',ft:[],fo:'',rem:'',mon:'3',asst:'',nx:'',days:14,day:'',dayTx:'',dec:'',busy:false,sid:{},did:{}}}
function renderProsthesisChips(o,cur,g,cl){return Object.keys(o).map(k=>`<button type="button" class="chip${cl?' '+cl:''}" data-m61g="${g}" data-v="${esc(k)}" aria-pressed="${Array.isArray(cur)?cur.includes(k):String(cur)===String(k)}">${o[k]}</button>`).join('')}
function renderProsthesisChart(){const S=M61,map=(S.pr.map||{}),T=k=>{const im=S.imp.includes(k),po=map[k]==='p',g=S.gone.has(k),f=S.ft.includes(k);
    return `<button type="button" class="m61t${im&&!g?' im':''}${po&&(!im||g)?' po':''}${g&&!po?' fl':''}${f&&!g?' fx':''}${S.sel===k?' sel':''}" ${im&&!g?`data-m61t="${k}"`:''} title="${esc(toothTxt([k]))}">${fa(Number(k[2]))}</button>`};
  const row=j=>{let r='';for(let i=8;i>=1;i--)r+=T(j+'R'+i);r+='<span class="m61md"></span>';for(let i=1;i<=8;i++)r+=T(j+'L'+i);return `<div class="m61jw">${r}</div>`};
  return `<div class="m61ch">${row('U')}${row('L')}</div><div class="m61lg"><i class="im"></i>ایمپلنت<i class="po"></i>پونتیک<i class="fx"></i>فیل (امروز)<i class="fl"></i>از پروتز خارج</div>`}
/* audit2 #6 (M2): every live implant failed — «پونتیک» / «بدون این دندان» cannot work (the server refuses them), only «ارجاع به جراح» or «توقف» */
const m61FtAll=()=>{const S=M61;return !!S&&S.live.length>0&&S.live.every(k=>S.ft.includes(k))};
function renderProsthesisFailureBox(){const S=M61;return `<div class="m61red"><b>فیل ایمپلنت — ${esc(toothTxt(S.ft))}</b>
  <div class="m61op">${Object.keys(M61F).filter(k=>!(m61FtAll()&&(k==='pon'||k==='wo'))).map(k=>`<button type="button" data-m61g="fo" data-v="${k}" aria-pressed="${S.fo===k}"><b>${M61F[k][0]}</b><small>${M61F[k][1]}</small></button>`).join('')}</div>
  ${S.fo&&S.fo!=='surg'?`<div><b class="m61s">ایمپلنت امروز برداشته شد؟</b><div class="chips">${renderProsthesisChips({y:'بله',n:'نه، هنوز در دهان است'},S.rem,'rem')}</div></div>${S.rem==='y'&&S.fo!=='wo'?`<div><span class="note">کاشت دوباره چند ماه بعد؟</span><div class="chips">${renderProsthesisChips({2:'۲ ماه',3:'۳ ماه',4:'۴ ماه',6:'۶ ماه'},S.mon,'mon')}</div></div>`:''}`:''}
  ${S.fo==='surg'?'<p class="note">منشی نوبت معاینه می‌دهد؛ جراح «مشکلی ندارد»، توقف، پونتیک یا بدون دندان را می‌زند و بیمار به پروتز برمی‌گردد.</p>':''}</div>`}
function renderProsthesisNextStep(){const S=M61;if(S.ft.length&&(S.fo==='surg'||S.fo==='stop'))return `<span class="pill wait">${S.fo==='surg'?'منتظر معاینه‌ی جراح':'منتظر کاشت دوباره'} — مرحله‌ی بعد بعداً</span>`;
  return `<div class="chips">${renderProsthesisChips(M61N,S.nx,'nx')}</div>${S.nx?`<div class="chips">${renderProsthesisChips(M61D,S.day||S.dayTx?'':S.days,'days')}<input id="m61day" class="m61in" placeholder="تاریخ دلخواه ۱۴۰۵/۰۹/۱۵" value="${esc(S.day?jd(S.day+'T12:00:00Z'):S.dayTx)}"></div>`:''}`}
/* audit2 #31: a referral that holds every live implant — «پونتیک» / «بدون این دندان» cannot work there, only «توقف» */
const m61HoldAll=()=>{const S=M61,t=(S&&S.pr.hold&&S.pr.hold.teeth)||[];return !!S&&S.live.length>0&&S.live.every(k=>t.includes(k))};
function renderProsthesisSurgeonHold(){const S=M61,h=S.pr.hold;return `<div class="m61red"><b>منتظر معاینه‌ی جراح — ${esc(toothTxt(h.teeth||[]))}</b><p class="note">ارجاع ${esc(jt(h.at))}${h.by?' · '+esc(h.by):''}${h.note?' — '+esc(h.note):''}</p>
  <b class="m61s">نظر جراح</b><div class="m61op">${Object.entries(Object.assign({ok:['مشکلی ندارد، ادامه','پروتز از همان مرحله ادامه می‌دهد.'],stop:M61F.stop},m61HoldAll()?{}:{pon:M61F.pon,wo:M61F.wo})).map(([k,v])=>`<button type="button" data-m61g="dec" data-v="${k}" aria-pressed="${S.dec===k}"><b>${v[0]}</b><small>${v[1]}</small></button>`).join('')}</div>
  ${S.dec&&S.dec!=='ok'?`<div><b class="m61s">ایمپلنت امروز برداشته شد؟</b><div class="chips">${renderProsthesisChips({y:'بله',n:'نه'},S.rem,'rem')}</div></div>${S.rem==='y'&&S.dec!=='wo'?`<div class="chips">${renderProsthesisChips({2:'۲ ماه',3:'۳ ماه',4:'۴ ماه',6:'۶ ماه'},S.mon,'mon')}</div>`:''}`:''}
  <textarea id="m61note" placeholder="توضیح (اختیاری)">${esc(S.note)}</textarea></div>`}
function drawProsthesisCard(){const S=M61,b=$('m61Body');if(!S||!b)return;const pr=S.pr,P=m61Path(pr),ls=pr.lastSess,nx=pr.nxt;
  let h=`<div class="m61hd"><div><b>${esc(S.name)}</b> <span class="pill rev">${esc(pr.hold?'منتظر معاینه‌ی جراح':(PSTN[pr.stage]||pr.stage||''))}</span></div><div class="note">${esc(PR2.TL[pr2T(pr)]||'')}${ls?` · جلسه‌ی قبل ${esc(jd(ls.at))}: ${esc(prosthesisWorkLabel(ls.work))}${ls.by?' ('+esc(ls.by)+')':''}`:''}${nx?` · مرحله‌ی بعدِ ثبت‌شده: ${esc(M61N[nx.st]||nx.st)} ${esc(jd(nx.day+'T12:00:00Z'))}`:''}</div></div>`;
  if(pr.hold){b.innerHTML=h+renderProsthesisSurgeonHold();$('m61Save').textContent='ثبت نظر جراح';return}
  if(['fail','pause','done'].includes(pr.stage)){b.innerHTML=h+`<p class="note">${pr.stage==='fail'?'شکست ایمپلنت ثبت شده؛ بعد از کاشت دوباره ادامه می‌دهد.':pr.stage==='pause'?'درمان پروتز متوقف است؛ از پرونده «ادامه‌ی درمان» را بزنید.':'پروتز تحویل شده؛ برای مشکل بعد از تحویل از پرونده استفاده کنید.'}</p>`;$('m61Save').hidden=true;return}
  $('m61Save').hidden=false;$('m61Save').textContent='ثبت ادامه درمان';
  const pill=k=>{const f=S.ft.includes(k);return `<span class="pill${f?' bad':''}">${esc(toothTxt([k]))}: ${f?'فیل':esc(PSTN[S.ts[k]]||S.ts[k])}</span>`};
  h+=`<div class="m61c"><div class="m61q">روی هر ایمپلنت بزنید <small>مرحله، کار امروز، فیل</small></div><div class="chips">${S.live.map(pill).join('')}${[...S.gone].map(k=>`<span class="pill">${esc(toothTxt([k]))}: ${(S.pr.map||{})[k]==='p'?'فیل — پونتیک شد':'فیل — از پروتز خارج'}</span>`).join('')}</div>${renderProsthesisChart()}`;
  if(S.sel){const k=S.sel;h+=`<div class="m61p"><div class="m61q">${esc(toothTxt([k]))} <small>مرحله</small></div><div class="chips">${P.filter(s=>s!=='done'||S.ts0[k]==='done').map(s=>`<button type="button" class="chip" data-m61st="${s}" aria-pressed="${S.ts[k]===s}">${esc(PSTN[s]||s)}</button>`).join('')}</div>
    <div class="chips"><button type="button" class="chip" data-m61g="wt" data-v="${k}" aria-pressed="${S.wt.includes(k)}">کار امروز روی این دندان</button><button type="button" class="chip bad" data-m61g="ft" data-v="${k}" aria-pressed="${S.ft.includes(k)}">فیل ایمپلنت</button></div></div>`}
  if(S.ft.length)h+=renderProsthesisFailureBox();
  h+=`</div><div class="m61c"><div class="m61q">امروز <small>${S.wt.length?'برای '+esc(toothTxt(S.wt)):'دندانی انتخاب نشده'}</small></div><div class="chips">${renderProsthesisChips(M61W,S.work,'work')}</div>${S.work?`<div class="chips">${renderProsthesisChips(M61R,S.res,'res')}</div>`:''}
    <div class="chips">${renderProsthesisChips({none:'اتفاق خاصی نیفتاد',prob:'مشکل دیگر (پیچ، شکستگی، درد…)'},S.ev,'ev')}</div>${S.ev==='prob'?`<textarea id="m61prob" placeholder="مشکل">${esc(S.prob)}</textarea>`:''}
    <textarea id="m61note" placeholder="توضیح (اختیاری) — در پرونده و PDF ثبت می‌شود">${esc(S.note)}</textarea></div>
    <div class="m61c"><div class="m61q">مرحله‌ی بعد</div>${renderProsthesisNextStep()}<div class="m61q">دستیار <small>اختیاری · پزشک: ${esc(USERNAME||'')}</small></div><div class="chips">${renderProsthesisChips(Object.fromEntries(SURG_ASSTS(S.asst).filter(n=>n!=='پزشک کلینیک').map(n=>[n,esc(n)])),S.asst,'asst')}</div></div>`;
  b.innerHTML=h}
function prosthesisWorkLabel(w){return ({impr:'قالب‌گیری',rscr:'تست رزین',rabt:'تست اباتمنت',deliv:'تحویل روکش',other:'سایر'})[w]||w||''}
/* surgeon: patients waiting for the examination */
function renderProsthesisHoldList(){const v=$('viewPday');if(!v)return;let b=$('m61Hl');const L=(PD.pros||[]).filter(x=>x.hold);if(!b){b=document.createElement('div');b.id='m61Hl';const q=v.querySelector('.qhead');if(q)q.after(b);else v.prepend(b)}
  b.hidden=!L.length;b.innerHTML=L.length?`<div class="qhead"><h2>منتظر معاینه‌ی جراح <small class="note">${fa(L.length)} بیمار</small></h2></div><div class="list">${L.map(x=>`<div class="item"><div class="row1"><div><span class="nm">${esc(x.name)}</span><div class="meta">مشکل ایمپلنت ${esc(toothTxt(x.hold.teeth||[]))}${x.hold.by?' · ارجاع '+esc(x.hold.by):''}</div></div><span class="pill wait">منتظر جراح</span></div><div class="acts" data-m61d="1"><button class="btn sm" type="button" data-m61hold="${esc(x.id)}" data-m61n="${esc(x.name)}">معاینه و نظر جراح</button></div></div>`).join('')}</div>`:''}
/* lab order while waiting for the surgeon */
__onReady(()=>{window.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-m58lab]');if(!t)return;const x=(PD.pros||[]).find(p=>p.id===t.dataset.m58lab);if(x&&x.hold){e.stopImmediatePropagation();e.preventDefault();toast('این بیمار منتظر معاینه‌ی جراح است؛ بعد از نظر جراح سفارش بدهید.',1)}},true);});
/* PDF of the file: the stage of every tooth, the next step, the surgeon — in ffProsBlocks, finance/patch-pdf-pdf.js */
