/* ---- render ---- */
/* the treatment buttons of one side: a retired treatment and the treatments of the other kind («فقط ایمپلنت» / «فقط پروتز») show only while the file
   has such a line; the count leaves out the hidden companion lines and takes the implant tabs of one session as one */
function a6ListBtns(side){const only=m2Only(),off=only==='i'?M2_NO_I:only==='p'?M2_NO_P:{},groups=new Set();
  const lines=A6.lines.filter(l=>{if(l.ax)return false;if(l.k!=='imp')return true;const g=m34G(l);if(groups.has(g))return false;groups.add(g);return true}),used=new Set(lines.map(l=>l.k));
  const out=[],seen={};A6CAT.filter(x=>x.s===side&&(!(x.hid||off[x.k])||used.has(x.k))).forEach(x=>{const key=x.g||x.k;if(seen[key])return;seen[key]=1;
  const n=lines.filter(l=>(A6C[l.k].g||l.k)===key).length;out.push(`<button type="button" class="chip a6b${n?' marked':''}" data-a6k="${key}" aria-pressed="${A6.op.has(key)}">${esc(x.g?A6G[x.g]:x.t)}${n?' ✓'+(n>1?fa(n):''):''}</button>`)});return out.join('')}

function a6Teeth(l){const q=(p,o)=>`<div class="a6q"><span>${p==='UR'?'بالا راست':p==='UL'?'بالا چپ':p==='LR'?'پایین راست':'پایین چپ'}</span><div>${o.map(i=>{const t=p+i,on=l.teeth.includes(t);return `<button type="button" class="a6t" data-a6t="${t}" data-l="${l.id}" aria-pressed="${on}">${i}</button>`}).join('')}</div></div>`;
  const R=[8,7,6,5,4,3,2,1],F=[1,2,3,4,5,6,7,8];return `<div class="a6tc" dir="ltr">${q('UR',R)}${q('UL',F)}${q('LR',R)}${q('LL',F)}</div>`}
function paperFileLineHtml(l,i,n){const c=A6C[l.k],money=a6Money0(),doc=a6Docs(l.doc);
  const who=`<label class="f">${A6SOLO[l.k]?'جراح':'پزشک انجام‌دهنده'} *<select data-a6f="doc" data-l="${l.id}"><option value="">انتخاب کنید</option>${doc.map(d=>`<option${d===l.doc?' selected':''}>${esc(d)}</option>`).join('')}</select></label>`;
  const cnt=c.m==='t'?`<p class="note a6tn">${l.teeth.length?'دندان‌ها: '+esc(toothTxt(l.teeth))+' · تعداد '+fa(l.teeth.length):'دندان‌ها را بزنید'}</p>`:`<label class="f a6n">تعداد${c.u?' ('+c.u+')':''} *<input data-a6f="n" data-l="${l.id}" inputmode="numeric" value="${esc(l.n?faD(String(l.n)):'')}" placeholder="۰"></label>`;
  const imp=l.k==='imp'||l.k==='sub'||l.k==='reimp'?`<label class="f">برند<input data-a6f="b" data-l="${l.id}" list="a6Br" value="${esc(l.b||'')}" placeholder="مثلاً JD یا Avita"></label>`:'';
  const dl=(l.k==='imp'||l.k==='sub'||l.k==='reimp')&&l.teeth.length?`<div class="a6dl">${l.teeth.map(t=>{const m=(l.imp||{})[t]||{};return `<span><b>${esc(toothTxt([t]))}</b><input data-a6f="d" data-t="${t}" data-l="${l.id}" inputmode="decimal" placeholder="قطر" value="${esc(m.d||'')}" aria-label="قطر ${esc(t)}"><input data-a6f="ll" data-t="${t}" data-l="${l.id}" inputmode="decimal" placeholder="طول" value="${esc(m.l||'')}" aria-label="طول ${esc(t)}"></span>`}).join('')}</div>`:'';
  return `<div class="a6l" data-l="${l.id}"><div class="a6lh"><b>${n>1?'جلسه‌ی '+fa(i+1):'جلسه'}</b>${n>1||A6.lines.filter(x=>x.k===l.k&&!x.ax).length>1?`<button type="button" class="btn sm ghost danger" data-a6del="${l.id}">حذف این جلسه</button>`:`<button type="button" class="btn sm ghost danger" data-a6del="${l.id}">حذف</button>`}</div>
   <div class="a6g2">${l.k==='oth'?`<label class="f">نام درمان *<input data-a6f="txt" data-l="${l.id}" value="${esc(l.txt||'')}"></label>`:''}<label class="f">تاریخ *<input data-a6f="dayJ" data-l="${l.id}" data-jd="1" data-anc="${esc(A6.last.day||'')}" placeholder="۱۴۰۲/۰۳/۱۵" value="${esc(l.dayJ||'')}" autocomplete="off"></label>${who}${imp}${cnt}
   ${money?`<label class="f">تعرفه‌ی هر واحد (تومان)<input data-a6f="price" data-l="${l.id}" inputmode="numeric" class="price" value="${esc(l.price?fmtInput(String(l.price)):'0')}"><small class="a6def">پیش‌فرض ${fa(c.p(l)||0)}${num(l.price)!==(c.p(l)||0)?' · <button type="button" class="lnk" data-a6defp="'+l.id+'">برگرداندن</button>':''}</small></label><div class="a6amt"><span>مبلغ</span><b data-a6amt="${l.id}">${fa(a6Amt(l))}</b></div>`:''}</div>
   ${c.m==='t'?a6Teeth(l):''}${dl}
   <div class="a6sut"><span>بخیه</span><div class="chips">${['no','abs','non'].map(s=>`<button type="button" class="chip" data-a6sut="${s}" data-l="${l.id}" aria-pressed="${l.sut===s}">${A6SUT[s]}</button>`).join('')}</div></div></div>`}
/* one session (line) of a treatment: the common fields, then each treatment's own fields; every step works on the html of the step before */
function a6Line(l,i,n){
  try{if(l&&l.k==='pros'&&l.ty==='deliv2')l.redo=false}catch(e){}
  if(l&&M2_AX[l.k])try{syncAllOnXOverdentureLines()}catch(e){}
  if(l&&A10_LOCK[l.k])l.doc=ARC_DOC;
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
function treatmentTariffNote(k){const c=A6C[k],p=fa(c.p({})||0);
  if(k==='pros')return 'مبلغ پیش‌فرض هر مرحله از تعرفه‌های مدیر می‌آید و قابل تغییر است';
  if(k==='ifail')return 'بدون هزینه؛ برای کاشت مجدد می‌توانید نوبت خودکار بگذارید';
  if(M2_AX[k])return `تعرفه‌ی پروتز ${p} تومان ${k==='aox'?'برای هر پایه':'برای هر فک'} + ایمپلنت‌ها با تعرفه‌ی برندشان`;
  return `تعرفه ${p} تومان${c.m==='t'?' برای هر دندان':k==='esx'||k==='dnt'?' برای هر فک':' برای هر واحد'}`}
/* the panel of one treatment. «ایمپلنت مجدد» has no panel of its own: its lines are in the «پایه ایمپلنت» panel, which is not drawn when only
   the hidden companion lines of All on X / overdenture are left */
function a6Panel(k){if(k==='reimp')return '';
  const c=A6C[k],own=A6.lines.filter(l=>!l.ax),L=own.filter(l=>l.k===k),R=k==='imp'?own.filter(l=>l.k==='reimp'):[];
  if(k==='imp'&&!L.length&&!R.length)return '';
  return `<section class="card a6p" data-a6p="${k}"><h3>${esc(c.t)} <small>${treatmentTariffNote(k)}</small></h3>${L.map((l,i)=>a6Line(l,i,L.length)).join('')}
   <div class="btns"><button type="button" class="btn sm ghost" data-a6add="${k}">+ جلسه‌ی دیگر (تاریخ یا پزشک دیگر)</button></div>${k==='imp'?`<div class="a11re"><h4>ایمپلنت مجدد <small>دندانی که دوباره کاشته شده؛ مبلغ را کلینیک وارد می‌کند</small></h4>${R.map((l,i)=>a6Line(l,i,R.length)).join('')}
   <div class="btns"><button type="button" class="btn sm ghost" data-a11re="1">+ ایمپلنت مجدد</button></div></div>`:''}</section>`}

function a6Group(g){const K=A6CAT.filter(x=>x.g===g);
  return `<section class="card a6p a6grp" data-a6p="${g}"><h3>${esc(A6G[g])}</h3><div class="chips" role="group" aria-label="${esc(A6G[g])}">${K.map(x=>{const n=A6.lines.filter(l=>l.k===x.k).length;return `<button type="button" class="chip" data-a6lv="${x.k}" aria-pressed="${A6.op.has(x.k)}">${esc(x.t)}${n?' ✓':''}</button>`}).join('')}</div>
   ${K.filter(x=>A6.op.has(x.k)).map(x=>a6Panel(x.k)).join('')}</section>`}
/* a6NewLine — layers: archive/arc6 base + archive/ux7 (one suture field) + finance/arc9 (pontic / uncover doctor; the guide scan) + pdf/arc10
   (the locked doctor) + prosthesis/arc13 (prosthesis steps; the re-implant flag) + archive/m29 (implant failure) + prosthesis/m43d (Essix / denture; PMMA steps) */
function a6NewLine(k){const c=A6C[k],last=A6.lines.filter(l=>l.k===k).pop()||{};const l={id:a6Id('l'),k,dayJ:A6.last.dayJ||'',day:A6.last.day||'',doc:last.doc||A6.last.doc||'',teeth:[],n:c.m==='t'?0:'',price:0,sut:'',txt:'',imp:{},b:last.b||''};l.price=c.p(l)||0;A6.lines.push(l);
  try{if(A6)l.sut=A6.sut||''}catch(e){}
  try { if (l && (k === 'pon' || k === 'unc') && !l.doc) l.doc = ARC_DOC; /* (1) */ if (l && k === 'sgd') { l.scan = 'U'; l.n = 1 } } catch (e) { }
  if (l && A10_LOCK[k]) l.doc = ARC_DOC;
  if(l&&k==='pros'){l.n=1;l.ty='';l.pt={};l.redo=false;l.cem='';l.price=0}if(l&&k==='imp')l.ri=0;
  try{if(l&&k==='ifail'){l.price=0;l.rm=''}}catch(e){}
  try{if(l&&(k==='esx'||k==='dnt')){l.scan='U';l.n=1;l.teeth=[]}if(l&&k==='pros'){l.m43new=1;l.pm=0}}catch(e){}
  return l}

/* (4) pontic + uncover: «پزشک کلینیک» only */
function showLockedClinicDoctor(h, l) { if (!l || !A10_LOCK[l.k]) return h;
  try { h = h.replace(/<select data-a6f="doc"[^>]*>[\s\S]*?<\/select>/, `<select data-a6f="doc" data-l="${l.id}" disabled title="فقط پزشک کلینیک"><option selected>${esc(ARC_DOC)}</option></select>`) } catch (e) { } return h }
