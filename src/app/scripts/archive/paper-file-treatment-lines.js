/* ---- render ---- */
/* the treatment buttons of one side: a retired treatment and the treatments of the other kind («فقط ایمپلنت» / «فقط پروتز») show only while the file
   has such a line; the count leaves out the hidden companion lines and takes the implant tabs of one session as one */
function buildTreatmentListButtonsHtml(side){const only=getPaperFileTreatmentScope(),off=only==='i'?IMPLANT_ONLY_HIDDEN_KINDS:only==='p'?PROSTHESIS_ONLY_HIDDEN_KINDS:{},groups=new Set();
  const lines=paperFile.lines.filter(l=>{if(l.ax)return false;if(l.k!=='imp')return true;const g=getImplantGroupKey(l);if(groups.has(g))return false;groups.add(g);return true}),used=new Set(lines.map(l=>l.k));
  const out=[],seen={};PAPER_TREATMENTS.filter(x=>x.s===side&&(!(x.hid||off[x.k])||used.has(x.k))).forEach(x=>{const key=x.g||x.k;if(seen[key])return;seen[key]=1;
  const n=lines.filter(l=>(PAPER_TREATMENT_BY_KEY[l.k].g||l.k)===key).length;out.push(`<button type="button" class="chip a6b${n?' marked':''}" data-a6k="${key}" aria-pressed="${paperFile.op.has(key)}">${esc(x.g?PAPER_TREATMENT_GROUPS[x.g]:x.t)}${n?' ✓'+(n>1?formatNumber(n):''):''}</button>`)});return out.join('')}

function buildPaperLineTeethHtml(l){const q=(p,o)=>`<div class="a6q"><span>${p==='UR'?'بالا راست':p==='UL'?'بالا چپ':p==='LR'?'پایین راست':'پایین چپ'}</span><div>${o.map(i=>{const t=p+i,on=l.teeth.includes(t);return `<button type="button" class="a6t" data-a6t="${t}" data-l="${l.id}" aria-pressed="${on}">${i}</button>`}).join('')}</div></div>`;
  const R=[8,7,6,5,4,3,2,1],F=[1,2,3,4,5,6,7,8];return `<div class="a6tc" dir="ltr">${q('UR',R)}${q('UL',F)}${q('LR',R)}${q('LL',F)}</div>`}
function paperFileLineHtml(l,i,n){const c=PAPER_TREATMENT_BY_KEY[l.k],money=canSeePaperMoney(),doc=listPaperLineDoctorChoices(l.doc);
  const who=`<label class="f">${SURGEON_ONLY_TREATMENTS[l.k]?'جراح':'پزشک انجام‌دهنده'} *<select data-a6f="doc" data-l="${l.id}"><option value="">انتخاب کنید</option>${doc.map(d=>`<option${d===l.doc?' selected':''}>${esc(d)}</option>`).join('')}</select></label>`;
  const cnt=c.m==='t'?`<p class="note a6tn">${l.teeth.length?'دندان‌ها: '+esc(toothTxt(l.teeth))+' · تعداد '+formatNumber(l.teeth.length):'دندان‌ها را بزنید'}</p>`:`<label class="f a6n">تعداد${c.u?' ('+c.u+')':''} *<input data-a6f="n" data-l="${l.id}" inputmode="numeric" value="${esc(l.n?toPersianDigits(String(l.n)):'')}" placeholder="۰"></label>`;
  const imp=l.k==='imp'||l.k==='sub'||l.k==='reimp'?`<label class="f">برند<input data-a6f="b" data-l="${l.id}" list="a6Br" value="${esc(l.b||'')}" placeholder="مثلاً JD یا Avita"></label>`:'';
  const dl=(l.k==='imp'||l.k==='sub'||l.k==='reimp')&&l.teeth.length?`<div class="a6dl">${l.teeth.map(t=>{const m=(l.imp||{})[t]||{};return `<span><b>${esc(toothTxt([t]))}</b><input data-a6f="d" data-t="${t}" data-l="${l.id}" inputmode="decimal" placeholder="قطر" value="${esc(m.d||'')}" aria-label="قطر ${esc(t)}"><input data-a6f="ll" data-t="${t}" data-l="${l.id}" inputmode="decimal" placeholder="طول" value="${esc(m.l||'')}" aria-label="طول ${esc(t)}"></span>`}).join('')}</div>`:'';
  return `<div class="a6l" data-l="${l.id}"><div class="a6lh"><b>${n>1?'جلسه‌ی '+formatNumber(i+1):'جلسه'}</b>${n>1||paperFile.lines.filter(x=>x.k===l.k&&!x.ax).length>1?`<button type="button" class="btn sm ghost danger" data-a6del="${l.id}">حذف این جلسه</button>`:`<button type="button" class="btn sm ghost danger" data-a6del="${l.id}">حذف</button>`}</div>
   <div class="a6g2">${l.k==='oth'?`<label class="f">نام درمان *<input data-a6f="txt" data-l="${l.id}" value="${esc(l.txt||'')}"></label>`:''}<label class="f">تاریخ *<input data-a6f="dayJ" data-l="${l.id}" data-jd="1" data-anc="${esc(paperFile.last.day||'')}" placeholder="۱۴۰۲/۰۳/۱۵" value="${esc(l.dayJ||'')}" autocomplete="off"></label>${who}${imp}${cnt}
   ${money?`<label class="f">تعرفه‌ی هر واحد (تومان)<input data-a6f="price" data-l="${l.id}" inputmode="numeric" class="price" value="${esc(l.price?fmtInput(String(l.price)):'0')}"><small class="a6def">پیش‌فرض ${formatNumber(c.p(l)||0)}${parseNumber(l.price)!==(c.p(l)||0)?' · <button type="button" class="lnk" data-a6defp="'+l.id+'">برگرداندن</button>':''}</small></label><div class="a6amt"><span>مبلغ</span><b data-a6amt="${l.id}">${formatNumber(calcPaperLineAmount(l))}</b></div>`:''}</div>
   ${c.m==='t'?buildPaperLineTeethHtml(l):''}${dl}
   <div class="a6sut"><span>بخیه</span><div class="chips">${['no','abs','non'].map(s=>`<button type="button" class="chip" data-a6sut="${s}" data-l="${l.id}" aria-pressed="${l.sut===s}">${SUTURE_LABELS[s]}</button>`).join('')}</div></div></div>`}
/* one session (line) of a treatment: the common fields, then each treatment's own fields; every step works on the html of the step before */
function buildPaperLineHtml(l,i,n){
  try{if(l&&l.k==='pros'&&l.ty==='deliv2')l.redo=false}catch(e){}
  if(l&&ALL_ON_X_OVERDENTURE_KINDS[l.k])try{syncAllOnXOverdentureLines()}catch(e){}
  if(l&&FIXED_DOCTOR_LINE_KINDS[l.k])l.doc=ARC_DOC;
  let h=paperFileLineHtml(l,i,n);
  h=showImplantBrandsAndTariffs(h,l);
  h=addLineDiscountBox(h,l);
  h=showGuideJawChoice(h,l);
  h=showLockedClinicDoctor(h,l);
  h=showReimplantBrands(h,l);
  h=showImplantOrderAndProsthesisStep(h,l);
  h=addProsthesisStepNote(h,l);
  h=showReimplantTariff(h,l);
  h=showAllOnXOverdentureSession(h,l);
  h=markInitialFailures(h,l);
  h=showAllOnXTariffsByKind(h,l);
  h=showSavedAllOnXTariffs(h,l);
  h=showRepeatedDeliveryAndHealing(h,l);
  h=showFailedImplantLine(h,l);
  h=showImplantSessionTabs(h,l);
  h=showTemporaryProsthesisJaw(h,l);
  return markSecondFixture(h,l)}

/* the small text beside the title of a treatment */
function treatmentTariffNote(k){const c=PAPER_TREATMENT_BY_KEY[k],p=formatNumber(c.p({})||0);
  if(k==='pros')return 'مبلغ پیش‌فرض هر مرحله از تعرفه‌های مدیر می‌آید و قابل تغییر است';
  if(k==='ifail')return 'بدون هزینه؛ برای کاشت مجدد می‌توانید نوبت خودکار بگذارید';
  if(ALL_ON_X_OVERDENTURE_KINDS[k])return `تعرفه‌ی پروتز ${p} تومان ${k==='aox'?'برای هر پایه':'برای هر فک'} + ایمپلنت‌ها با تعرفه‌ی برندشان`;
  return `تعرفه ${p} تومان${c.m==='t'?' برای هر دندان':k==='esx'||k==='dnt'?' برای هر فک':' برای هر واحد'}`}
/* the panel of one treatment. «ایمپلنت مجدد» has no panel of its own: its lines are in the «پایه ایمپلنت» panel, which is not drawn when only
   the hidden companion lines of All on X / overdenture are left */
function buildTreatmentPanelHtml(k){if(k==='reimp')return '';
  const c=PAPER_TREATMENT_BY_KEY[k],own=paperFile.lines.filter(l=>!l.ax),L=own.filter(l=>l.k===k),R=k==='imp'?own.filter(l=>l.k==='reimp'):[];
  if(k==='imp'&&!L.length&&!R.length)return '';
  return `<section class="card a6p" data-a6p="${k}"><h3>${esc(c.t)} <small>${treatmentTariffNote(k)}</small></h3>${k==='unc'&&paperFile.lines.some(l=>l.k==='reimp'||(l.k==='imp'&&+l.ri>0&&l.teeth.length))?'<p class="note" data-reimpunc>آنکاوری پایه‌ی کاشت مجدد رایگان است؛ در تعداد آنکاوری حساب نکنید.</p>':''}${L.map((l,i)=>buildPaperLineHtml(l,i,L.length)).join('')}
   <div class="btns"><button type="button" class="btn sm ghost" data-a6add="${k}">+ جلسه‌ی دیگر (تاریخ یا پزشک دیگر)</button></div>${k==='imp'?`<div class="a11re"><h4>ایمپلنت مجدد <small>دندانی که دوباره کاشته شده؛ مبلغ را کلینیک وارد می‌کند</small></h4>${R.map((l,i)=>buildPaperLineHtml(l,i,R.length)).join('')}
   <div class="btns"><button type="button" class="btn sm ghost" data-a11re="1">+ ایمپلنت مجدد</button></div></div>`:''}</section>`}

function buildTreatmentGroupPanelHtml(g){const K=PAPER_TREATMENTS.filter(x=>x.g===g);
  return `<section class="card a6p a6grp" data-a6p="${g}"><h3>${esc(PAPER_TREATMENT_GROUPS[g])}</h3><div class="chips" role="group" aria-label="${esc(PAPER_TREATMENT_GROUPS[g])}">${K.map(x=>{const n=paperFile.lines.filter(l=>l.k===x.k).length;return `<button type="button" class="chip" data-a6lv="${x.k}" aria-pressed="${paperFile.op.has(x.k)}">${esc(x.t)}${n?' ✓':''}</button>`}).join('')}</div>
   ${K.filter(x=>paperFile.op.has(x.k)).map(x=>buildTreatmentPanelHtml(x.k)).join('')}</section>`}
/* adds a line to the paper file with the defaults of its kind: suture, the pontic / uncover doctor, the guide scan, the locked doctor, prosthesis steps, the re-implant flag,
   implant failure, Essix / denture, PMMA steps */
function addPaperLine(k){const c=PAPER_TREATMENT_BY_KEY[k],last=paperFile.lines.filter(l=>l.k===k).pop()||{};const l={id:createLocalId('l'),k,dayJ:paperFile.last.dayJ||'',day:paperFile.last.day||'',doc:last.doc||paperFile.last.doc||'',teeth:[],n:c.m==='t'?0:'',price:0,sut:'',txt:'',imp:{},b:last.b||''};l.price=c.p(l)||0;paperFile.lines.push(l);
  try{if(paperFile)l.sut=paperFile.sut||''}catch(e){}
  try { if (l && (k === 'pon' || k === 'unc') && !l.doc) l.doc = ARC_DOC; if (l && k === 'sgd') { l.scan = 'U'; l.n = 1 } } catch (e) { }
  if (l && FIXED_DOCTOR_LINE_KINDS[k]) l.doc = ARC_DOC;
  if(l&&k==='pros'){l.n=1;l.ty='';l.pt={};l.redo=false;l.cem='';l.price=0}if(l&&k==='imp')l.ri=0;
  try{if(l&&k==='ifail'){l.price=0;l.rm=''}}catch(e){}
  try{if(l&&(k==='esx'||k==='dnt')){l.scan='U';l.n=1;l.teeth=[]}if(l&&k==='pros'){l.m43new=1;l.pm=0}}catch(e){}
  return l}

/* pontic + uncover: «پزشک کلینیک» only */
function showLockedClinicDoctor(h, l) { if (!l || !FIXED_DOCTOR_LINE_KINDS[l.k]) return h;
  try { h = h.replace(/<select data-a6f="doc"[^>]*>[\s\S]*?<\/select>/, `<select data-a6f="doc" data-l="${l.id}" disabled title="فقط پزشک کلینیک"><option selected>${esc(ARC_DOC)}</option></select>`) } catch (e) { } return h }
