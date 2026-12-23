/* ---------- arc13: paper files — (1) one field «مراحل پروتز» on the left: step type, abutment/pontic teeth on the chart, «مجدد» (free), cement for «چسب مجدد»,
   one amount per session typed by hand; (2) «پایه ایمپلنت»: each session is «جدید / کاشت مجدد اول / کاشت مجدد دوم» (re-implant = free); the separate
   re-implant box (arc11/arc12) is retired — old re-implant lines open as «کاشت مجدد اول» ---------- */
const PAPER_PROSTHESIS_STEP_TYPES=[['impr','قالب‌گیری ایمپلنت'],['crimpr','قالب‌گیری روکش دندانی'],['rscr','امتحان رزین پیچ‌شونده'],['rabt','امتحان رزین اباتمنت'],['deliv','تحویل روکش'],['deliv2','تحویل مجدد روکش نهایی'],['cem','چسب مجدد'],['fix','اصلاح روکش'],['ng','قالب‌گیری نایت‌گارد'],['essix','قالب‌گیری Essix'],['pmma','قالب‌گیری PMMA'],['sgd','قالب‌گیری سرجیکال گاید'],['pmmail','قالب‌گیری PMMA ایمدیت لود']];
const PAPER_PROSTHESIS_STEP_NAMES=Object.fromEntries(PAPER_PROSTHESIS_STEP_TYPES),PAPER_STEPS_WITH_TEETH={impr:1,crimpr:1,rscr:1,rabt:1,deliv:1,deliv2:1,pmma:1,pmmail:1},PAPER_CEMENT_NAMES={kerr:'Kerr',gc:'GC',pc:'PC'},PAPER_IMPLANT_ROUND_LABELS={0:'جدید',1:'کاشت مجدد اول',2:'کاشت مجدد دوم'};
const isFreePaperLine=l=>l.k==='pros'?!!(l.redo&&PAPER_STEPS_WITH_TEETH[l.ty]):l.k==='imp'&&+l.ri>0;
const describePaperLineToothRoles=l=>{const pt=l.pt||{},a=l.teeth.filter(t=>pt[t]!=='p'),p=l.teeth.filter(t=>pt[t]==='p');return (a.length?'پایه: '+toothTxt(a):'')+(a.length&&p.length?' · ':'')+(p.length?'پونتیک: '+toothTxt(p):'')};
/* the name of a «پایه ایمپلنت» or «مراحل پروتز» line in the table, the PDF and the messages: kind, teeth, note, Essix jaw */
function buildPaperStepLineLabel(l){let s;if(l.k==='imp')s='پایه ایمپلنت — '+PAPER_IMPLANT_ROUND_LABELS[+l.ri||0]+' (رایگان)';
  else{s=PAPER_PROSTHESIS_STEP_NAMES[l.ty]||'مراحل پروتز';if(l.redo&&PAPER_STEPS_WITH_TEETH[l.ty])s+=' (مجدد — رایگان)';if(l.ty==='cem'&&l.cem)s+=' — '+(PAPER_CEMENT_NAMES[l.cem]||'');const r=PAPER_STEPS_WITH_TEETH[l.ty]&&l.teeth&&l.teeth.length?describePaperLineToothRoles(l):'';s=s+(r?' — '+r:'')}
  if(l&&l.k==='pros'&&String(l.note||'').trim())s=s+' — توضیح: '+String(l.note).trim();
  try{if(l&&l.k==='pros'&&l.ty==='essix'&&TEMPORARY_JAW_LABELS[l.scan])s+=' — '+TEMPORARY_JAW_LABELS[l.scan]}catch(e){}
  return l&&l.k==='imp'?s.replace(' (رایگان)',''):s}

/* new and opened lines */
function readImplantAndProsthesisKinds(S){try{S.lines.forEach(l=>{if(l.k==='reimp'){l.k='imp';l.ri=1;l.price=0}if(l.k==='pros'){l.n=1;l.pt=l.pt||{};l.teeth=l.teeth||Object.keys(l.pt)}if(l.k==='imp')l.ri=+l.ri||0});
  if(S.lines.some(l=>l.k==='pros'))S.op.add('pros');S.op.delete('reimp')}catch(e){}}

/* one session line */
function showImplantOrderAndProsthesisStep(h,l){if(!l||(l.k!=='pros'&&l.k!=='imp'))return h;try{
  if(l.k==='imp'){const ri=+l.ri||0;
    const ch=`<div class="a13ri"><span>این جلسه</span><div class="chips" role="radiogroup" aria-label="جدید یا کاشت مجدد">${[0,1,2].map(v=>`<button type="button" class="chip" role="radio" data-a13ri="${v}" data-l="${l.id}" aria-pressed="${ri===v}" aria-checked="${ri===v}">${PAPER_IMPLANT_ROUND_LABELS[v]}</button>`).join('')}</div>${ri?'<small>کاشت مجدد رایگان است؛ مبلغ این جلسه صفر.</small>':''}</div>`;
    h=h.replace('<div class="a6g2">',ch+'<div class="a6g2">');if(ri)h=h.replace('<div class="a6l" data-l=','<div class="a6l a13free" data-l=');return h}
  const tt=!!PAPER_STEPS_WITH_TEETH[l.ty],free=isFreePaperLine(l);
  const top=`<div class="a13top"><label class="f">نوع کار *<select data-a13ty="${l.id}"><option value="">انتخاب کنید</option>${PAPER_PROSTHESIS_STEP_TYPES.map(([k,n])=>`<option value="${k}"${l.ty===k?' selected':''}>${n}</option>`).join('')}</select></label>
    ${tt?`<div class="a13g"><span>مجدد بوده؟</span><div class="chips"><button type="button" class="chip" data-a13redo="0" data-l="${l.id}" aria-pressed="${!l.redo}">نه</button><button type="button" class="chip" data-a13redo="1" data-l="${l.id}" aria-pressed="${!!l.redo}">بله، ${esc(PAPER_PROSTHESIS_STEP_NAMES[l.ty])} مجدد (رایگان)</button></div></div>`:''}
    ${l.ty==='cem'?`<div class="a13g"><span>نوع چسب *</span><div class="chips">${Object.keys(PAPER_CEMENT_NAMES).map(k=>`<button type="button" class="chip" data-a13cem="${k}" data-l="${l.id}" aria-pressed="${l.cem===k}">${PAPER_CEMENT_NAMES[k]}</button>`).join('')}</div></div>`:''}</div>`;
  h=h.replace('<div class="a6g2">',top+'<div class="a6g2">');
  h=h.replace('<div class="a6l" data-l=',`<div class="a6l a13p${tt?'':' a13nt'}${free?' a13free':''}" data-l=`);
  h=h.replace('تعرفه‌ی هر واحد (تومان)','مبلغ این جلسه (تومان)');
  if(free)h=h.replace(`data-a6f="price" data-l="${l.id}"`,`data-a6f="price" data-l="${l.id}" disabled`);
  if(tt)h=h.replace('<div class="a6sut">',`<div class="a13ch"><p class="note">روی دندان بزنید: یک بار = <b class="a13ka">پایه</b> · دو بار = <b class="a13kp">پونتیک</b> · سه بار = برداشتن${l.teeth.length?' — '+esc(describePaperLineToothRoles(l)):''}</p>${buildPaperLineTeethHtml(l)}</div><div class="a6sut">`)}catch(e){}return h}

const redrawPaperFileKeepScroll=()=>{const sc=window.scrollY;renderPaperFileEditor();window.scrollTo(0,sc)};
__onReady(()=>{window.addEventListener('click',e=>{const t=e.target&&e.target.closest&&e.target.closest('button');if(!t||!paperFile)return;const d=t.dataset;
  if(d.a6t){const l=findPaperLine(d.l);if(!l||l.k!=='pros')return;e.preventDefault();e.stopImmediatePropagation();const k=d.a6t;l.pt=l.pt||{};
    if(!l.teeth.includes(k)){l.teeth.push(k);l.pt[k]='a'}else if(l.pt[k]!=='p')l.pt[k]='p';else{l.teeth=l.teeth.filter(x=>x!==k);delete l.pt[k]}l.n=1;paperFile.dirty=true;redrawPaperFileKeepScroll();return}
  if(d.a13ri!==undefined){const l=findPaperLine(d.l);if(!l)return;e.preventDefault();e.stopImmediatePropagation();l.ri=+d.a13ri;paperFile.dirty=true;redrawPaperFileKeepScroll();try{updatePaperMoneyTotals()}catch(x){}return}
  if(d.a13redo!==undefined){const l=findPaperLine(d.l);if(!l)return;e.preventDefault();e.stopImmediatePropagation();l.redo=d.a13redo==='1';if(l.redo){l.p0=l.price;l.price=0}else if(l.p0!=null){l.price=l.p0;delete l.p0}paperFile.dirty=true;redrawPaperFileKeepScroll();try{updatePaperMoneyTotals()}catch(x){}return}
  if(d.a13cem){const l=findPaperLine(d.l);if(!l)return;e.preventDefault();e.stopImmediatePropagation();l.cem=d.a13cem;paperFile.dirty=true;redrawPaperFileKeepScroll();return}},true);
document.addEventListener('change',e=>{const s=e.target;if(!s||!s.dataset||!s.dataset.a13ty||!paperFile)return;const l=findPaperLine(s.dataset.a13ty);if(!l)return;l.ty=s.value;
  if(!PAPER_STEPS_WITH_TEETH[l.ty]&&l.redo){l.redo=false;if(l.p0!=null){l.price=l.p0;delete l.p0}}if(l.ty!=='cem')l.cem='';paperFile.dirty=true;redrawPaperFileKeepScroll()});});
/* save: checks, and the new fields go to the server */
function prosthesisStepsOk(){try{const m=$('a6Msg'),bad=(t,l)=>{m.className='msg err';m.textContent=t;const n=document.querySelector(`.a6l[data-l="${l.id}"]`);if(n)n.scrollIntoView({behavior:'smooth',block:'center'});return false};
  for(const l of (paperFile&&paperFile.lines||[])){if(l.k!=='pros')continue;if(!PAPER_PROSTHESIS_STEP_NAMES[l.ty])return bad('مراحل پروتز: نوع کار را انتخاب کنید.',l);
    if(PAPER_STEPS_WITH_TEETH[l.ty]&&!l.teeth.length)return bad('مراحل پروتز ('+PAPER_PROSTHESIS_STEP_NAMES[l.ty]+'): شماره‌ی پایه و پونتیک را روی شکل دندان‌ها بزنید.',l);
    if(l.ty==='cem'&&!PAPER_CEMENT_NAMES[l.cem])return bad('مراحل پروتز (چسب مجدد): نوع چسب را انتخاب کنید.',l)}}catch(e){}return true}

function addPaperFileProsthesisLines(action,payload){try{if(action==='fxArc'&&payload&&payload.arc&&payload.arc.v6&&paperFile)(payload.arc.lines||[]).forEach(x=>{const l=paperFile.lines.find(y=>y.id===x.id);if(!l)return;
  if(x.k==='imp'){x.ri=+l.ri||0;if(x.ri)x.price=0}
  if(x.k==='pros'){x.ty=l.ty;x.cem=l.cem||'';x.redo=!!(l.redo&&PAPER_STEPS_WITH_TEETH[l.ty]);x.teeth=PAPER_STEPS_WITH_TEETH[l.ty]?l.teeth.slice():[];x.pt=Object.fromEntries(x.teeth.map(t=>[t,(l.pt||{})[t]==='p'?'p':'a']));x.n=1;if(x.redo)x.price=0}})}catch(e){}}

/* ---------- arc15: «مراحل پروتز» — a notes box per session (up to 1000 characters), shown in the form, the file table and the PDF ---------- */
function addProsthesisStepNote(h,l){if(!l||l.k!=='pros')return h;try{
  h=h.replace('<div class="a6sut">',`<div class="fields a15n"><label class="f">توضیحات<textarea data-a15n="${l.id}" rows="2" maxlength="1000" placeholder="اختیاری">${esc(l.note||'')}</textarea></label></div><div class="a6sut">`)}catch(e){}return h}

__onReady(()=>{document.addEventListener('input',e=>{const t=e.target;if(!t||!t.dataset||!t.dataset.a15n||!paperFile)return;const l=findPaperLine(t.dataset.a15n);if(!l)return;l.note=t.value.slice(0,1000);paperFile.dirty=true});});
