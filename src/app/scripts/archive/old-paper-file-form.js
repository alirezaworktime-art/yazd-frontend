/* ---------- fx1: file number after surgery · notes on every stage · archive of paper files ---------- */
/* ---- 3. archive of paper files ---- */
const PROSTHESIS_STAGE_LABELS={impr:'قالب‌گیری',lab:'ساخت پروتز در لابراتوار',rabt:'امتحان اباتمنت',frame:'امتحان فریم',jig:'تست جیگ',bite:'ثبت بایت',tryin:'امتحان پروتز',deliv:'تحویل پروتز'};
const PROSTHESIS_TYPE_LABELS={fix:'تک‌واحد و بریج',aox:'All-on-X',ovd:'اوردنچر',tmp1:'روکش موقت فوری تک‌واحد'};
const PROSTHESIS_STAGE_PATHS={fix:['heal','impr','lab','rabt','frame','tryin','deliv'],tmp1:['tmpd','heal','impr','lab','rabt','frame','tryin','deliv'],aox:['tmpx','heal','impr','jig','lab','frame','tryin','deliv'],ovd:['heal','impr','lab','bite','tryin','deliv']};
function buildProsthesisStageOptionsHtml(t,cur){const P=PROSTHESIS_STAGE_PATHS[t]||PROSTHESIS_STAGE_PATHS.fix,O=[];if(P.includes('heal')){O.push(['unc','منتظر آنکاوری']);O.push(['imprw','منتظر قالب‌گیری'])}
  P.filter(s=>s!=='heal'&&s!=='tmpd'&&s!=='tmpx').forEach(s=>{if(!O.some(o=>o[0]===s))O.push([s,'مرحله‌ی «'+(PROSTHESIS_STAGE_LABELS[s]||s)+'»'])});
  return O.map(([k,l])=>`<option value="${k}"${k===cur?' selected':''}>${esc(l)}</option>`).join('')}
const convertChartToothToFdi=k=>{const m=/^(UR|UL|LL|LR)([1-8])/.exec(k||'');return m?String({UR:1,UL:2,LL:3,LR:4}[m[1]]*10+Number(m[2])):''};
const convertFdiToChartTooth=v=>{const n=Number(toEnglishDigits(String(v||'')).replace(/\D/g,''));const q=Math.floor(n/10),i=n%10;return q>=1&&q<=4&&i>=1&&i<=8?({1:'UR',2:'UL',3:'LL',4:'LR'}[q])+i:''};
function buildPaperImplantRowHtml(x,i){const dl=x.dayJ!==undefined?x.dayJ:(x.day?formatJalaliDay(x.day):''),tv=x.tRaw!==undefined?x.tRaw:toPersianDigits(convertChartToothToFdi(x.t));return `<div class="fximp" data-fxi="${i}"><label>دندان<input data-k="t" inputmode="numeric" maxlength="2" placeholder="۳۶" value="${esc(tv)}"></label>
  <label>برند<input data-k="b" list="fxBrands" value="${esc(x.b||'')}"></label><label>قطر<input data-k="d" inputmode="decimal" value="${esc(x.d||'')}"></label><label>طول<input data-k="l" inputmode="decimal" value="${esc(x.l||'')}"></label>
  <label>تاریخ جراحی<input data-k="day" placeholder="۱۴۰۲/۰۵/۱۰" value="${esc(dl)}"></label><label>جراح<input data-k="by" list="fxDocs" value="${esc(x.by||'')}"></label><button class="btn sm ghost x" type="button" data-fxirm="${i}" aria-label="حذف این ایمپلنت">✕</button></div>`}
function readPaperFileForm(){const g=id=>($(id)||{}).value||'';const A=paperFileForm;A.name=g('fxa_name').trim();A.phone=toEnglishDigits(g('fxa_phone')).trim();A.nid=toEnglishDigits(g('fxa_nid')).trim();A.age=toEnglishDigits(g('fxa_age')).trim();A.city=g('fxa_city').trim();A.doc=g('fxa_doc').trim();A.file=toEnglishDigits(g('fxa_file')).trim();A.dayJ=g('fxa_day').trim();A.other=g('fxa_other');A.note=g('fxa_note');A.type=g('fxa_type')||A.type||'fix';A.stage=g('fxa_stage')||A.stage;A.dueJ=g('fxa_due').trim();
  A.imps=[...document.querySelectorAll('#fxArcSheet .fximp')].map(r=>{const v=k=>(r.querySelector('[data-k="'+k+'"]')||{}).value||'';return {t:convertFdiToChartTooth(v('t')),tRaw:v('t'),b:v('b').trim(),d:toEnglishDigits(v('d')).trim(),l:toEnglishDigits(v('l')).trim(),dayJ:v('day').trim(),day:parseJalaliDate(v('day')),by:v('by').trim()}});A.visits=readArchiveVisits();return A}
/* renderPaperFileForm: base + arc3 (archive surgery-day page) */
function renderPaperFileForm(){if(surgeryDay&&surgeryDay.arc)return renderPaperSurgeryForm();const A=paperFileForm,br=[...new Set((settings.catalog||[]).map(c=>c.b).filter(Boolean))],docs=settings.docs||[];
  openHtmlSheet('fxArcSheet',`<h3>${A.id?'ویرایش اطلاعات پرونده‌ی جا مانده':'افزودن پرونده‌ی جا مانده (بیماران قبلی / پرونده‌ی کاغذی)'}</h3>
  <p class="note">برای بیماران قبلی که پرونده‌ی کاغذی دارند. اگر درمانشان تمام نشده (مثلاً روکش را تحویل نگرفته‌اند) «باز» را بزنید تا از همان مرحله در سایت ادامه دهند. بعد از ذخیره، اسکن یا عکس پرونده‌ی کاغذی را در بخش «تصاویر» پرونده اضافه کنید.</p>
  <datalist id="fxBrands">${br.map(b=>`<option value="${esc(b)}">`).join('')}</datalist><datalist id="fxDocs">${docs.map(b=>`<option value="${esc(b)}">`).join('')}</datalist>
  <div class="grid2" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px">
   <label class="f">نام و نام خانوادگی *<input id="fxa_name" value="${esc(A.name||'')}"></label><label class="f">شماره پرونده‌ی کاغذی<input id="fxa_file" maxlength="20" value="${esc(toPersianDigits(A.file||''))}"></label>
   <label class="f">موبایل<input id="fxa_phone" inputmode="tel" value="${esc(toPersianDigits(A.phone||''))}"></label><label class="f">کد ملی<input id="fxa_nid" inputmode="numeric" value="${esc(toPersianDigits(A.nid||''))}"></label>
   <label class="f">سن<input id="fxa_age" inputmode="numeric" value="${esc(toPersianDigits(A.age||''))}"></label><label class="f">شهر<input id="fxa_city" value="${esc(A.city||'')}"></label>
   <label class="f">پزشک<input id="fxa_doc" list="fxDocs" value="${esc(A.doc||'')}"></label><label class="f">تاریخ اولین مراجعه<input id="fxa_day" placeholder="۱۴۰۲/۰۳/۱۵" value="${esc(A.dayJ||'')}"></label></div>
  <h4 style="margin:6px 0 0">ایمپلنت‌های کاشته‌شده</h4><div id="fxImps">${(A.imps||[]).map(buildPaperImplantRowHtml).join('')||'<p class="note">ایمپلنتی وارد نشده.</p>'}</div>
  <button class="btn sm ghost" type="button" id="fxImpAdd">+ ایمپلنت</button>
  ${archiveVisitsHtml(A)}
  <label class="f">درمان‌های دیگر انجام‌شده (پیوند استخوان، سینوس، کشیدن، روکش و …)<textarea id="fxa_other" rows="3" maxlength="2000">${esc(A.other||'')}</textarea></label>
  <label class="f">توضیحات<textarea id="fxa_note" rows="3" maxlength="3000">${esc(A.note||'')}</textarea></label>
  ${A.id?'':`<div class="grp"><span>وضعیت پرونده</span><div class="chips" role="group"><button class="chip" type="button" data-fxaopen="0" aria-pressed="${!A.open}">بسته — درمان تمام شده</button><button class="chip" type="button" data-fxaopen="1" aria-pressed="${!!A.open}">باز — ادامه‌ی درمان</button></div></div>
  <div id="fxaOpenW"${A.open?'':' hidden'} style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px">
   <label class="f">نوع پروتز<select id="fxa_type">${Object.keys(PROSTHESIS_TYPE_LABELS).map(k=>`<option value="${k}"${k===(A.type||'fix')?' selected':''}>${PROSTHESIS_TYPE_LABELS[k]}</option>`).join('')}</select></label>
   <label class="f">مرحله‌ی فعلی<select id="fxa_stage">${buildProsthesisStageOptionsHtml(A.type||'fix',A.stage||'imprw')}</select></label>
   <label class="f">تاریخ پیگیری / نوبت (برای آنکاوری یا قالب)<input id="fxa_due" placeholder="امروز" value="${esc(A.dueJ||'')}"></label></div>`}
  <div class="msg" id="fxaMsg"></div>
  <div class="btns"><button class="btn" type="button" id="fxaGo" style="flex:1">${A.id?'ذخیره‌ی تغییرات':'ثبت در بایگانی'}</button><button class="btn ghost" type="button" data-fxclose="fxArcSheet">انصراف</button></div>`)}
/* openPaperFile: base + arc3 (surgery-day page) + arc6 (replaced by the a6 editor) */
function openPaperFile(j){openPaperFileEditor(j)}
/* savePaperFileForm: base + arc3 (archive surgery-day page) */
async function savePaperFileForm(btn){if(surgeryDay&&surgeryDay.arc)return savePaperSurgeryForm(btn);const A=readPaperFileForm(),m=$('fxaMsg'),err=t=>{m.className='msg err';m.textContent=t};
  if(!A.name)return err('نام بیمار را بنویسید.');
  const bad=A.imps.find(x=>(x.tRaw||x.b||x.d||x.l||x.dayJ)&&!x.t);if(bad)return err('شماره‌ی دندان «'+(bad.tRaw||'خالی')+'» درست نیست؛ شماره‌ی دو رقمی بین‌المللی بنویسید (مثلاً ۳۶).');
  const bd=A.imps.find(x=>x.dayJ&&!x.day);if(bd)return err('تاریخ «'+bd.dayJ+'» درست نیست؛ مثل ۱۴۰۲/۰۵/۱۰ بنویسید.');
  const day=A.dayJ?parseJalaliDate(A.dayJ):'';if(A.dayJ&&!day)return err('تاریخ اولین مراجعه درست نیست.');const due=A.dueJ?parseJalaliDate(A.dueJ):'';if(A.dueJ&&!due)return err('تاریخ پیگیری درست نیست.');const bv=(A.visits||[]).find(x=>(x.dayJ||x.svc||x.cost||x.paid||x.note||x.teeth)&&!x.day);if(bv)return err('تاریخ هر مراجعه را درست وارد کنید'+(bv.dayJ?' («'+bv.dayJ+'»)':'')+'.');if((A.visits||[]).some(x=>x.day&&x.day>getTehranDayIso()))return err('تاریخ مراجعه نمی‌تواند بعد از امروز باشد.');
  const arc={name:A.name,phone:A.phone,nid:A.nid,age:A.age,city:A.city,doc:A.doc,file:A.file,day,other:A.other,note:A.note,open:!!A.open,type:A.type,stage:A.stage,due,
    visits:(A.visits||[]).filter(x=>x.day).map(x=>({day:x.day,svc:x.svc,teeth:x.teeth,doc:x.doc,cost:x.cost,paid:x.paid,method:x.method,no:x.no,note:x.note})),imps:A.imps.filter(x=>x.t).map(x=>{const c=(settings.catalog||[]).find(c=>c.b===x.b);return {t:x.t,b:x.b,sys:c?c.sys||'':'',g:c?c.g||'':'',d:x.d,l:x.l,day:x.day,by:x.by}})};
  btn.disabled=true;try{const r=await api('fxArc',{id:A.id||'',arc,by:getCurrentUserLabelForNotes()},{timeout:20000});hideSheet('fxArcSheet');toast(A.id?'اطلاعات بایگانی ذخیره شد.':'پرونده‌ی کاغذی ثبت شد؛ اسکن پرونده را در «تصاویر» اضافه کنید.');
    paperFileForm=null;try{loadList()}catch(e){}pollQueue(true);openFile(r.id,arc.name,A.id?'tl':'img')}catch(e){err(e.message)}finally{btn.disabled=false}}

/* buildPaperFileInfoHtml — layers: archive/fx1 (older paper files) + archive/arc6 (v6 paper files) + ui/m30 (sub-stage and re-implant months, before the table).
   h = the box html; the v6 branch has its own h (= d.h) inside its block. */
function buildPaperFileInfoHtml(id,j){let h=(()=>{const d=j.data||{},a=d.arc;
  if(a&&a.v6){const h=d.h||{},mo=canSeePaperMoney()&&a.cost!=null,can=['staff','consultant','accountant'].includes(currentRole);
  const L=(a.lines||[]).slice().sort((x,y)=>String(x.day).localeCompare(String(y.day)));
  return `<div class="fxarcinfo a6info"><b>پرونده‌ی کاغذی (بایگانی)</b>${h.pfile?' · شماره‌ی کاغذی '+esc(toPersianDigits(h.pfile)):''}${a.day?' · اولین درمان '+esc(formatJalaliDay(a.day)):''}
   <table class="fx2vt"><thead><tr><th>تاریخ</th><th>درمان</th><th>دندان / تعداد</th><th>پزشک</th>${mo?'<th>تعرفه</th><th>مبلغ</th>':''}</tr></thead><tbody>${L.map(l=>`<tr><td data-l="تاریخ">${esc(formatJalaliDay(l.day))}</td><td data-l="درمان">${esc(getPaperLineLabel(l))}${l.k==='imp'||l.k==='sub'||l.k==='reimp'?buildImplantBrandSummary(l,1):''}</td><td data-l="دندان / تعداد">${l.teeth&&l.teeth.length?esc(toothTxt(l.teeth)):formatNumber(l.n)}</td><td data-l="پزشک">${esc(l.doc||'')}</td>${mo?`<td data-l="تعرفه">${formatNumber(l.price||0)}</td><td data-l="مبلغ">${formatNumber(l.amt||0)}</td>`:''}</tr>`).join('')}</tbody>
   ${mo?`<tfoot><tr><td colspan="5">هزینه‌ی کل${a.dc||a.dd?' · تخفیف کلینیک '+formatNumber(a.dc)+' / پزشک '+formatNumber(a.dd)+' · پس از تخفیف '+formatNumber(a.net):''}${a.imp?' · تسویه‌ی قبلی طبق پرونده '+formatNumber(a.imp):''}${a.settled?' · حساب تسویه است':''}</td><td data-l="مبلغ">${formatNumber(a.cost)}</td></tr></tfoot>`:''}</table>
   ${(L.find(l=>l.sut)||{}).sut?'<p>بخیه: '+esc(SUTURE_LABELS[(L.find(l=>l.sut)||{}).sut]||'')+'</p>':''}${a.other?'<p>درمان‌های دیگر: '+esc(a.other)+'</p>':''}${a.note?'<p>توضیح: '+esc(a.note)+'</p>':''}
   <small>ثبت ${esc(formatJalaliDateTime(a.at))}${a.by?' · '+esc(a.by):''}${a.upd?' · ویرایش '+esc(formatJalaliDateTime(a.upd))+(a.updBy?' · '+esc(a.updBy):''):''}</small>${can?` <button class="btn sm ghost" type="button" data-fxarced="${esc(id)}">ویرایش پرونده‌ی جا مانده</button>`:''}</div>`}
  if(!a)return '';const I=(a.imps||[]).map(x=>toothTxt([x.t])+' '+[x.b,x.d&&x.l?x.d+'×'+x.l:'',x.day?formatJalaliDay(x.day):'',x.by].filter(Boolean).join(' · '));
  return `<div class="fxarcinfo"><b>پرونده‌ی کاغذی (بایگانی)</b>${(d.h||{}).file?' · شماره '+esc(toPersianDigits(d.h.file)):''}${a.day?' · اولین مراجعه '+esc(formatJalaliDay(a.day)):''}
   ${I.length?'<p>ایمپلنت‌ها: '+esc(I.join(' | '))+'</p>':''}${a.other?'<p>درمان‌های دیگر: '+esc(a.other)+'</p>':''}${a.note?'<p>توضیح: '+esc(a.note)+'</p>':''}${(a.visits||[]).length?(()=>{const mo=['staff','consultant','manager','accountant'].includes(currentRole),V=a.visits;return `<table class="fx2vt"><thead><tr><th>تاریخ</th><th>کار انجام‌شده</th><th>دندان</th><th>پزشک</th>${mo?'<th>هزینه</th><th>پرداختی</th>':''}</tr></thead><tbody>${V.map(v=>`<tr><td data-l="تاریخ">${esc(formatJalaliDay(v.day))}</td><td data-l="کار">${esc(v.svc||'')}${v.note?' — '+esc(v.note):''}</td><td data-l="دندان">${esc(v.teeth||'')}</td><td data-l="پزشک">${esc(v.doc||'')}</td>${mo?`<td data-l="هزینه">${v.cost?formatNumber(v.cost):''}</td><td data-l="پرداختی">${v.paid?formatNumber(v.paid)+' ('+esc(VISIT_PAYMENT_METHODS[v.method]||'')+')':''}</td>`:''}</tr>`).join('')}</tbody>${mo?`<tfoot><tr><td colspan="4">جمع · مانده ${formatNumber(V.reduce((s,v)=>s+(v.cost||0)-(v.paid||0),0))}</td><td data-l="هزینه">${formatNumber(V.reduce((s,v)=>s+(v.cost||0),0))}</td><td data-l="پرداختی">${formatNumber(V.reduce((s,v)=>s+(v.paid||0),0))}</td></tr></tfoot>`:''}</table>`})():''}
   <small>ثبت ${esc(formatJalaliDateTime(a.at))}${a.by?' · '+esc(a.by):''}${a.upd?' · ویرایش '+esc(formatJalaliDateTime(a.upd)):''}</small>${canSetFileNumber()?` <button class="btn sm ghost" type="button" data-fxarced="${esc(id)}">ویرایش اطلاعات بایگانی</button>`:''}</div>`})();
  try{const a=((j||{}).data||{}).arc||{},sb=a.sub,X=[];
  if(sb&&FOLLOW_UP_SUB_STAGES[sb.k])X.push('مرحله‌ی بعد (فرعی): '+FOLLOW_UP_SUB_STAGES[sb.k]+' — '+formatJalaliDay(sb.due));
  (a.lines||[]).forEach(l=>{if(l&&l.k==='ifail'&&l.rm)X.push('فیلد شدن ایمپلنت '+toothTxt(l.teeth||[])+': کاشت مجدد '+formatNumber(l.rm)+' ماه بعد'+(l.rmDue?' ('+formatJalaliDay(l.rmDue)+')':''))});
  if(X.length&&typeof h==='string'){const i=h.indexOf('<table');const box=`<div class="m30sub">${X.map(x=>`<span>${esc(x)}</span>`).join('')}</div>`;h=i>=0?h.slice(0,i)+box+h.slice(i):h+box}}catch(e){}return h}
