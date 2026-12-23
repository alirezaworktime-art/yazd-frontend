/* a6StOpts — the stage list. Layers: archive/arc7 (one list, A7_ST; replaced the arc6 version) + prosthesis/m2 (a marker-only file: only the
   stages of that kind; may move A6.stage to the first one left) + archive/m29 (the two sub-stages) */
function a6StOpts(){const cur=A6?A6.stage:'';let h=A7_ST.map(([k,l])=>`<option value="${k}"${k===cur?' selected':''}>${esc(l)}</option>`).join('');
  const o = m2Only(); if (o) {
  const d = document.createElement('select'); d.innerHTML = h; [...d.options].forEach(x => { const ok = o === 'i' ? M2_ST_I.includes(x.value) : !M2_ST_P0.includes(x.value); if (!ok) x.remove() });
  if (A6 && ![...d.options].some(x => x.value === A6.stage) && d.options[0]) { A6.stage = d.options[0].value; A6.type = (typeof A7_TYPE !== 'undefined' && A7_TYPE[A6.stage]) || 'fix' }
  [...d.options].forEach(x => { x.selected = A6 && x.value === A6.stage; if (x.selected) x.setAttribute('selected', ''); else x.removeAttribute('selected') }); h = d.innerHTML }
  try{h+=`<optgroup label="مراحل فرعی (مرحله‌ی اصلی درمان عوض نمی‌شود)">${Object.keys(M29_SUB).map(k=>`<option value="${k}"${A6.stage===k?' selected':''}>${M29_SUB[k]}</option>`).join('')}</optgroup>`}catch(e){}
  return h}
/* a6DueDef — layers: archive/arc6 base + finance/layer m15 (after an uncover the impression follow-up defaults to two weeks later) */
function a6DueDef(){const last=A6.lines.map(l=>l.day).filter(Boolean).sort().pop()||tDay(),st=A6.stage,ko=A6.lines.some(l=>l.k==='imp'&&arcG(l.b)==='ko');
  if(!['unc','imprw','sut'].includes(st))return {d:'',clamp:false};let d=st==='sut'?dAdd(last,14):mAdd(last,st==='unc'&&ko?4:3);const clamp=d<tDay();if(clamp)d=tDay();
  try { if (A6 && A6.stage === 'imprw') { const u = A6.lines.filter(l => l.k === 'unc' && l.day).map(l => l.day).sort().pop(); if (u) { let d = dAdd(u, 14); const clamp = d < tDay(); if (clamp) d = tDay(); return { d, clamp } } } } catch (e) { }
  return {d,clamp}}
/* draws the whole form. The parts after the form also run when the editor is not on screen */
function a6Render(){
  try{fill()}catch(e){}
  try { if (A6) for (const g of Object.keys(M34A)) { const sib = A6.lines.filter(x => x.k === 'imp' && m34G(x) === g); if (!sib.length) delete M34A[g] } } catch (e) {}
  try { syncAllOnXOverdentureLines() } catch (e) {}
  if(A6&&A6.lines&&A6.lines.some(l=>l.k==='reimp'))A6.op.add('imp');
  const R=$('a6Root');if(R&&A6){const S=A6,keys=[];
  A6CAT.forEach(x=>{const key=x.g||x.k;if(!keys.includes(key)&&S.op.has(key))keys.push(key)});
  const docs=a6Docs(S.doc),mo=a6Money0(),cat=[...new Set((SET.catalog||[]).map(c=>c.b).filter(Boolean))];
  R.innerHTML=`<datalist id="a6Br">${cat.map(b=>`<option value="${esc(b)}">`).join('')}</datalist>
  <div class="a6w"><nav class="a6lst a6r" aria-label="جراحی‌ها"><b class="a6lh2">جراحی‌ها</b>${a6ListBtns('R')}</nav>
  <div class="a6main">
   <section class="card"><h2>${S.id?'ویرایش پرونده‌ی جا مانده':'افزودن پرونده‌ی جا مانده (بیماران قبلی / پرونده‌ی کاغذی)'}</h2>
    <p class="note">هر درمان را از فهرست کنار صفحه باز کنید؛ هر درمان می‌تواند چند جلسه با تاریخ و پزشک خودش داشته باشد. بعد از ذخیره، اسکن پرونده‌ی کاغذی را در «تصاویر» اضافه کنید.</p>
    <div class="a6g2"><label class="f">نام و نام خانوادگی *<input data-a6h="name" value="${esc(S.name)}"></label><label class="f">شماره پرونده‌ی کاغذی<input data-a6h="pfile" maxlength="20" value="${esc(faD(S.pfile||''))}"><small class="a6def">همین شماره، شماره پرونده‌ی سایت می‌شود؛ تکراری قبول نمی‌شود.</small></label>
     <label class="f">موبایل<input data-a6h="phone" inputmode="tel" value="${esc(faD(S.phone))}"></label><label class="f">کد ملی<input data-a6h="nid" inputmode="numeric" value="${esc(faD(S.nid))}"></label>
     <label class="f">سن<input data-a6h="age" inputmode="numeric" value="${esc(faD(S.age))}"></label><label class="f">شهر<input data-a6h="city" value="${esc(S.city)}"></label>
     </div>${archiveXrayFilesHtml()}
    ${S.legacy?'<div class="banner info">این پرونده با فرم قبلی ثبت شده بود؛ درمان‌ها با تاریخ و تعرفه‌ی همان زمان به فهرست تازه آمده‌اند. پیش از ذخیره بررسی کنید.</div>':''}</section>
   <div id="a6Secs">${keys.map(k=>A6G[k]?a6Group(k):a6Panel(k)).join('')||'<section class="card"><p class="note">هنوز درمانی باز نشده. از فهرست «جراحی‌ها» (راست) یا «سایر» (چپ) درمان را بزنید.</p></section>'}</div>
   ${mo?`<section class="card" id="a6Money">${a6MoneyHTML()}</section>`:''}
   <section class="card"><label class="f">توضیحات<textarea data-a6h="note" rows="2" maxlength="3000">${esc(S.note)}</textarea></label>
    ${paperFileSutureChoiceHtml(S)}
    ${`<div class="grp"><span>وضعیت پرونده</span><div class="chips" role="group"><button class="chip" type="button" data-a6open="0" aria-pressed="${!S.open}">بسته — درمان تمام شده</button><button class="chip" type="button" data-a6open="1" aria-pressed="${!!S.open}">باز — بیمار منتظر مرحله‌ی بعد است</button></div></div>
    ${S.open?`<div class="a6g2">
     <label class="f">بیمار در انتظار چه مرحله‌ای است<select id="a6Stage">${a6StOpts()}</select></label>
     ${['unc','imprw','sut','impw','exam','fup'].includes(S.stage)?`<label class="f">${S.stage==='exam'?'تاریخ معاینه':'تاریخ پیگیری'} *<input id="a6Due" data-jd="1" placeholder="۱۴۰۵/۰۹/۱۰" value="${esc(S.dueJ)}" autocomplete="off"><small class="a6def" id="a6DueH"></small></label>`:'<p class="note">برای این مرحله کار پیگیری ساخته نمی‌شود؛ بیمار در فهرست «پروتز بی‌نوبت» منشی می‌آید.</p>'}</div>`:''}`}
    <div class="msg" id="a6Msg" role="alert"></div>
    <div class="btns"><button class="btn" type="button" id="a6Save">${S.id?'ذخیره‌ی تغییرات':'ثبت پرونده در بایگانی'}</button><button class="btn ghost" type="button" id="a6Cancel">انصراف</button></div></section>
  </div>
  <nav class="a6lst a6lft" aria-label="پروتز و سایر"><b class="a6lh2">پروتز و سایر</b>${a6ListBtns('L')}</nav></div>`;
  a6DueUpd()}
  try { a10Mount() } catch (e) { }
  try{a11Unc()}catch(e){}
  try{(A6&&A6.lines||[]).filter(l=>l.k==='pros').forEach(l=>{const pt=l.pt||{};document.querySelectorAll(`.a13ch [data-a6t][data-l="${l.id}"]`).forEach(b=>{const t=b.dataset.a6t,on=l.teeth.includes(t);b.classList.toggle('a13pa',on&&pt[t]!=='p');b.classList.toggle('a13pp',on&&pt[t]==='p');b.title=on?(pt[t]==='p'?'پونتیک':'پایه'):''})})}catch(e){}
  try { const R = $('a6Root'), g = R && R.querySelector('section.card .a6g2'); if (g && !R.querySelector('.m2only')) { const o = m2Only();
      g.insertAdjacentHTML('afterend', `<div class="grp m2only"><span>نوع درمان بیمار</span><div class="chips" role="radiogroup" aria-label="نوع درمان">${Object.entries(M2_ONLY).map(([k, t]) => `<button type="button" class="chip" role="radio" data-m2only="${k}" aria-pressed="${o === k}" aria-checked="${o === k}">${t}</button>`).join('')}</div>${o === 'i' ? '<small class="note">بخش‌های پروتز (مراحل پروتز، روکش، روکش موقت، سهم پروتز All on X و اوردنچر) بسته است و مرحله‌ها تا آنکاوری است.</small>' : o === 'p' ? '<small class="note">بخش‌های جراحی بسته است؛ برند و سایز ایمپلنت اختیاری است، از انبار کم نمی‌شود و مرحله‌ها از قالب‌گیری است.</small>' : ''}</div>`) } } catch (e) {}
  keepDuplicateFileAlert()}

function a6DueUpd(){const i=$('a6Due');if(!i||!A6)return;if(!A6.dueTouched){const x=a6DueDef();A6.dueJ=x.d?jDay(x.d):'';i.value=A6.dueJ;const hh=$('a6DueH');if(hh)hh.textContent=x.clamp?'تاریخ پیش‌فرض (از آخرین درمان) گذشته بود؛ امروز گذاشته شد. تاریخ درست را بزنید.':'پیش‌فرض از تاریخ آخرین درمان'}}
const a6L=id=>A6.lines.find(l=>l.id===id),a6Pp=id=>A6.pays.find(p=>p.id===id);
/* ---- events ---- */
document.addEventListener('click',e=>{const R=$('a6Root');if(!A6||!R||!R.contains(e.target))return;const t=e.target.closest('button');if(!t)return;const d=t.dataset;
  if(d.a6k){const k=d.a6k;if(A6.op.has(k))A6.op.delete(k);else{A6.op.add(k);if(!A6G[k]&&!A6.lines.some(l=>l.k===k)){a6NewLine(k);A6.dirty=true}}a6Render();if(A6.op.has(k)){const s=R.querySelector(`[data-a6p="${k}"]`);if(s)s.scrollIntoView({behavior:'smooth',block:'nearest'})}return}
  if(d.a6lv){const k=d.a6lv;if(A6.op.has(k))A6.op.delete(k);else{A6.op.add(k);if(!A6.lines.some(l=>l.k===k)){a6NewLine(k);A6.dirty=true}}a6Render();return}
  if(d.a6add){const l=a6NewLine(d.a6add);A6.dirty=true;a6Render();const n=R.querySelector(`[data-a6f="dayJ"][data-l="${l.id}"]`);if(n)n.scrollIntoView({block:'center'});return}
  if(d.a6del){const l=a6L(d.a6del);if(!l)return;uxAsk({title:'حذف '+a6Lab(l),msg:'این جلسه'+(l.dayJ?' ('+l.dayJ+')':'')+' از پرونده حذف می‌شود.',ok:'حذف',danger:true}).then(y=>{if(!y||!A6)return;A6.lines=A6.lines.filter(x=>x!==l);A6.dirty=true;a6Render()});return}
  if(d.a6t){const l=a6L(d.l);if(!l)return;const i=l.teeth.indexOf(d.a6t);if(i>=0)l.teeth.splice(i,1);else l.teeth.push(d.a6t);l.n=l.k==='sgd'?a9Jaws(l):l.teeth.length;A6.dirty=true;const sc=window.scrollY;a6Render();window.scrollTo(0,sc);return}
  if(d.a6sut){const l=a6L(d.l);if(!l)return;l.sut=l.sut===d.a6sut?'':d.a6sut;A6.dirty=true;t.closest('.chips').querySelectorAll('.chip').forEach(b=>b.setAttribute('aria-pressed',b.dataset.a6sut===l.sut));return}
  if(d.a6defp){const l=a6L(d.a6defp);if(!l)return;l.price=A6C[l.k].p(l)||0;A6.dirty=true;const sc=window.scrollY;a6Render();window.scrollTo(0,sc);return}
  if(d.a6dm){A6.disc[d.a6dm]={m:d.m,v:''};A6.dirty=true;a6MoneyUpd();return}
  if(t.id==='a6PAdd'){const p={id:a6Id('a6p-'),dayJ:'',day:'',amount:'',meth:'cash',pos:'',acct:'',bank:'',no:'',due:'',dueJ:'',note:'',nw:1};A6.pays.push(p);A6.dirty=true;a6MoneyUpd();const n=document.querySelector(`[data-a6pf="dayJ"][data-p="${p.id}"]`);if(n)n.scrollIntoView({block:'center'});return}
  if(d.a6pdel){const p=a6Pp(d.a6pdel);if(!p)return;uxAsk({title:'حذف پرداخت',msg:'پرداخت '+fa(num(p.amount))+' تومان'+(p.dayJ?' ('+p.dayJ+')':'')+' حذف می‌شود.',ok:'حذف',danger:true}).then(y=>{if(!y||!A6)return;A6.pays=A6.pays.filter(x=>x!==p);A6.dirty=true;a6MoneyUpd()});return}
  if(d.a6pm){const p=a6Pp(d.p);if(!p)return;p.meth=d.a6pm;p.ed=1;A6.dirty=true;a6MoneyUpd();return}
  if(d.a6open!==undefined){A6.open=d.a6open==='1';A6.dirty=true;a6Render();return}
  if(t.id==='a6Cancel'){const go=()=>{const b=A6&&A6.back||'list',j=A6&&A6.j;A6=null;show(b);if(b==='list')try{renderList()}catch(x){}if(j&&j.id)openFile(j.id,(j.data&&j.data.h||{}).name||'','tl')};if(!A6.dirty){go();return}uxAsk({title:'خروج بدون ذخیره',msg:'اطلاعاتی که در این صفحه وارد کرده‌اید ذخیره نمی‌شود.',ok:'خروج',danger:true}).then(y=>{if(y)go()});return}
  if(t.id==='a6Save'){a6Save(t);return}});
function a6Input(e){const R=$('a6Root'),i=e.target;if(!A6||!R||!R.contains(i))return;const d=i.dataset;
  if(d.a6h){A6[d.a6h]=i.value.trim();A6.dirty=true;return}
  if(d.a6f){const l=a6L(d.l);if(!l)return;A6.dirty=true;const f=d.a6f;
    if(f==='dayJ'){l.dayJ=i.value.trim();l.day=parseJ(l.dayJ)||'';if(l.day){A6.last.day=l.day;A6.last.dayJ=l.dayJ}a6DueUpd()}
    else if(f==='doc'){l.doc=i.value;A6.last.doc=l.doc}
    else if(f==='n'){l.n=num(i.value)}
    else if(f==='price'){if(e.type==='input')i.value=fmtInput(i.value);l.price=num(i.value)}
    else if(f==='b'){l.b=i.value.trim();Object.keys(l.imp||{}).forEach(t=>l.imp[t].b=l.b);if(!l.pTouched){l.price=A6C[l.k].p(l)||0;const pi=document.querySelector(`[data-a6f="price"][data-l="${l.id}"]`);if(pi){pi.value=fmtInput(String(l.price));const df=pi.parentNode.querySelector('.a6def');if(df)df.textContent='پیش‌فرض '+fa(l.price)}}}
    else if(f==='d'||f==='ll'){l.imp=l.imp||{};const m=l.imp[d.t]=l.imp[d.t]||{};m[f==='d'?'d':'l']=toEn(i.value.trim())}
    else if(f==='txt'){l.txt=i.value.trim()}
    if(f==='price')l.pTouched=1;
    const a=document.querySelector(`[data-a6amt="${l.id}"]`);if(a)a.textContent=fa(a6Amt(l));if(['n','price','dayJ','b','txt'].includes(f))a6MoneyLite();return}
  if(d.a6pf){const p=a6Pp(d.p);if(!p)return;A6.dirty=true;p.ed=1;const f=d.a6pf;if(f==='amount'&&e.type==='input')i.value=fmtInput(i.value);p[f]=f==='amount'?String(num(i.value)):i.value.trim();if(f==='dayJ'){p.day=parseJ(p.dayJ)||'';if(p.day){A6.last.day=p.day;A6.last.dayJ=p.dayJ}}if(f==='dueJ')p.due=parseJ(p.dueJ)||'';a6MoneyLite();return}
  if(d.a6dv){const w=d.a6dv,p=A6.disc[w];if(p.m!=='p'&&e.type==='input')i.value=fmtInput(i.value);p.v=p.m==='p'?percentText(i.value):String(num(i.value));A6.dirty=true;a6MoneyLite();return}
  if(i.id==='a6Set'){if(e.type!=='change')return;A6.settled=i.checked;if(i.checked)A6.rem='';A6.dirty=true;const r=$('a6Rem');if(r){r.disabled=i.checked;if(i.checked)r.value=''}a6MoneyLite();return}
  if(i.id==='a6Rem'){if(e.type==='input')i.value=fmtInput(i.value);A6.rem=i.value.trim()===''?'':String(num(i.value));A6.dirty=true;a6MoneyLite();return}
  if(i.id==='a6Type'){A6.type=i.value;const s=$('a6Stage');if(s)s.innerHTML=a6StOpts();A6.stage=s?s.value:A6.stage;A6.dirty=true;if(e.type==='change')a6Render();return}
  if(i.id==='a6Stage'){A6.stage=i.value;A6.dirty=true;if(e.type==='change')a6Render();return}
  if(i.id==='a6Due'){A6.dueJ=i.value.trim();A6.dueTouched=true;A6.dirty=true;return}}
document.addEventListener('input',a6Input);
document.addEventListener('change',a6Input);

/* (2) Enter moves to the next field (textarea keeps Enter; buttons and selects keep their own Enter) */
__onReady(()=>{document.addEventListener('keydown', e => { if (e.key !== 'Enter' || e.shiftKey || e.ctrlKey || e.altKey || e.isComposing) return; const t = e.target, R = document.getElementById('a6Root'); if (!R || !t || !R.contains(t) || !t.matches('input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit])')) return;
  e.preventDefault(); const F = [...R.querySelectorAll('input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([disabled]):not([readonly]),select:not([disabled]),textarea:not([disabled])')].filter(x => x.offsetParent !== null); const i = F.indexOf(t); const n = F[i + 1]; if (n) { n.focus(); if (n.select && n.tagName === 'INPUT') try { n.select() } catch (x) { } } else { const s = document.getElementById('a6Save'); if (s) s.focus() } }, true);});
