/* ---------- hani: the lab work-order sheet («لابراتوار تخصصی حانی») replaces the lab order form; drop zone for scans;
   «توضیحات» = full white page for the tablet pen; the filled sheet goes to the lab as an image with the order ---------- */
const H9={crown:['post','PFM','Zirconia'],imp:['بیس و وکس','رزین پترن','رزین پیچ شونده','pmma','essix','کار نهایی'],/* lab15 #6: «کار نهایی» */
  itype:['Implant (zirconia)','Implant (PFM)','سمان شونده','پیچ شونده','اسکروسمنت'],imat:['مونولیتیک','پرسلن']};
const H9N=[8,7,6,5,4,3,2,1];
function workOrderImplantBrands(j){const imp=implantsOf(j);return [...new Set(Object.keys(imp).map(k=>imp[k].b).filter(Boolean))]}
function initWorkOrderBase(j){if(!LO)return;if(LO.h9)return LO.h9;const r=fromDoc(PF.id,j.data||{}),h=r.h||{},M=(j.pros||{}).map||{},imp=implantsOf(j);
  const base=Object.keys(M).length?Object.keys(M).filter(k=>M[k]==='a'):Object.keys(imp),pon=Object.keys(M).filter(k=>M[k]==='p');
  const ses=((j.surg||{}).sessions||[]),asst=(ses.length&&ses[ses.length-1].asst)||'';
  LO.h9={doc:PROSDOC()||USERNAME||LO.doc||'',brand:workOrderImplantBrands(j).join('، ')||LO.sys||'',asst,name:h.name||'',file:'',day:jDay(tDay()),shade:LO.shade||'',age:h.age||'',
    photo:'',crown:[],imp:[],itype:[],imat:[],base:base.filter(k=>isTooth(k)),pon:pon.filter(k=>isTooth(k)),draw:'',drawN:0};return LO.h9}
/* initWorkOrder layer 1 (was app/scripts/finance/surgery-teeth-chart-toggle.js) */
function initWorkOrderWithFileNo(j) { const fresh = !(LO && LO.h9); const r = initWorkOrderBase.apply(this, arguments); try { if (fresh && r && !r.file && PF) { const h = (fromDoc(PF.id, (j && j.data) || {}).h) || {}; r.file = String(h.file || h.pfile || '') } } catch (e) { } return r }
/* initWorkOrder layer 2 (was app/scripts/lab/lab-doctor-order-form.js) */
function initWorkOrder(j,purposes){const fresh=!!LO&&!LO.h9;const H=initWorkOrderWithFileNo.apply(this,arguments);if(fresh&&H&&m59Doc())fillLabOrderFromHistory(j,H,purposes);return H}
function workOrderToothChartHtml(g,sel){const row=j=>`<div class="h9row" dir="ltr">${H9N.map(n=>workOrderToothButtonHtml(g,j+'R'+n,n,sel)).join('')}<b class="h9mid"></b>${H9N.slice().reverse().map(n=>workOrderToothButtonHtml(g,j+'L'+n,n,sel)).join('')}</div>`;
  return `<div class="h9chart"><div class="h9ct">${g==='base'?'پایه':'پونتیک'}</div>${row('U')}<div class="h9line"></div>${row('L')}</div>`}
function workOrderToothButtonHtml(g,k,n,sel){return `<button type="button" class="h9t" data-h9t="${g}" data-k="${k}" aria-pressed="${sel.includes(k)}">${n}</button>`}
function workOrderOptionHtml(g,v){const on=(LO.h9[g]||[]).includes(v);return `<button type="button" class="h9o" data-h9o="${g}" data-v="${esc(v)}" aria-pressed="${on}"><i></i><span dir="auto">${esc(v)}</span></button>`}
/* workOrderFieldHtml: hani (text input) + h9b (doctor / brand / assistant / shade are picked from lists, except in the lab) */
function workOrderFieldHtml(k,l,o){if(!['doc','brand','asst','shade'].includes(k)||ROLE==='lab')return `<label class="h9f"><span>${l}</span><input data-h9f="${k}" value="${esc(LO.h9[k]||'')}"${o||''}></label>`;const v=LO.h9[k]||'',L=workOrderFieldOptions(k);if(v&&!L.includes(v))L.unshift(v);
  return `<label class="h9f"><span>${l}</span><select data-h9f="${k}"${k==='shade'?' class="ltr"':''}><option value="">—</option>${L.map(x=>`<option value="${esc(x)}"${x===v?' selected':''}>${esc(x)}</option>`).join('')}</select></label>`}
/* the sheet; «ساخت برای» offers only the purposes of this patient's path */
function workOrderSheetHtml(j){const purposes=labOrderPurposes(j),H=initWorkOrder(j,purposes);
  return addTypedNotesAndToothBrands(`<div class="h9sheet"><div class="h9hd"><div class="h9no">شماره: <b>—</b><small>(بعد از ارسال، شماره‌ی لابراتوار)</small></div><div class="h9tt">لابراتوار تخصصی حانی</div></div>
    <div class="h9grid">${workOrderFieldHtml('doc','نام پزشک :',' list="h9Docs"')}${workOrderFieldHtml('brand','برند :')}${workOrderFieldHtml('asst','نام دستیار :',' list="h9Assts"')}${workOrderFieldHtml('name','نام بیمار:')}${workOrderFieldHtml('file','شماره پرونده :')}${workOrderFieldHtml('day','تاریخ :',' inputmode="numeric"')}${workOrderFieldHtml('shade','رنگ کار :',' class="ltr" list="h9Shades"')}${workOrderFieldHtml('age','سن بیمار :',' inputmode="numeric"')}</div>
    <datalist id="h9Docs">${clinicalNames(docList().concat([SURGEON()])).map(x=>`<option value="${esc(x)}">`).join('')}</datalist><datalist id="h9Assts">${SURG_ASSTS().map(x=>`<option value="${esc(x)}">`).join('')}</datalist><datalist id="h9Shades">${(PR2.SHADES||[]).map(x=>`<option value="${esc(x)}">`).join('')}</datalist>
    <div class="h9photo"><span>عکس دهانی :</span><button type="button" class="h9o" data-h9p="yes" aria-pressed="${H.photo==='yes'}"><i></i><span>دارد</span></button><button type="button" class="h9o" data-h9p="no" aria-pressed="${H.photo==='no'}"><i></i><span>ندارد</span></button></div>
    <div class="h9box"><span class="h9bl">روکش دندانی :</span>${H9.crown.map(v=>workOrderOptionHtml('crown',v)).join('')}</div>
    <div class="h9box" data-l8g="imp"><span class="h9bl">ایمپلنت : <small class="l8rq">یک گزینه</small></span>${H9.imp.map(v=>workOrderOptionHtml('imp',v)).join('')}</div>
    <div class="h9box h9ic" data-l8g="ic"><span class="h9bl">روکش ایمپلنت : </span><div class="h9col"><b dir="ltr">Type</b>${H9.itype.map(v=>workOrderOptionHtml('itype',v)).join('')}</div><div class="h9col"><b dir="ltr">material</b>${H9.imat.map(v=>workOrderOptionHtml('imat',v)).join('')}</div></div>
    <div class="h9charts">${workOrderToothChartHtml('base',H.base)}${workOrderToothChartHtml('pon',H.pon)}</div>
    <div class="h9notes"><span>توضیحات :</span><button type="button" class="h9draw" id="h9Draw">${H.draw?`<img src="${H.draw}" alt="توضیحات">`:'<em>برای نوشتن با قلم تبلت بزنید</em>'}</button></div>
    ${v9HTML()}<div class="h9sch"><span>تحویل از لابراتوار:</span><input id="lo_due" inputmode="numeric" value="${esc(jDay(LO.due))}"><small class="dhint" id="lo_dueH">${esc(dayHint(LO.due))}</small>
      <span>ساخت برای:</span>${Object.keys(purposes).map(k=>`<button type="button" class="chip" data-lofor="${k}" aria-pressed="${LO.for===k}">${purposes[k]}</button>`).join('')}
      <span>روش قالب‌گیری:</span>${Object.keys(PR2.METH||{}).map(k=>`<button type="button" class="chip" data-lometh="${k}" aria-pressed="${LO.meth===k}">${PR2.METH[k]}</button>`).join('')}</div></div>`,H)}

/* the whole order form: the doctor's short questions, the sheet, the drop zone, files, scans of the file, message and buttons */
function loForm(j){takeLabOrderTeethFromMap(j);
  const drop=`<div class="h9drop" id="h9Drop" role="button" tabindex="0" aria-label="انتخاب فایل اسکن یا عکس" data-l8d="1"><b>بارگذاری فایل اسکن / عکس</b><span>برای انتخاب فایل اینجا بزنید، یا فایل را بکشید و اینجا رها کنید</span></div>`;
  let h=`<div class="payform h9form">${workOrderSheetHtml(j)}${drop}${LAB_ORDER_MESSAGE}<div class="btns"><button class="btn" type="button" id="loSend">ارجاع به لابراتوار</button><button class="btn ghost" type="button" id="loCancel">انصراف</button></div></div>`;
  h=insertAboveLabOrderMessage(h,labOrderFilesHtml());
  h=insertAboveLabOrderMessage(h,patientScanPicksHtml());
  if(m59Doc()||(M58L&&PF.id===M58L))h=insertAboveLabOrderMessage(h,LAB_ORDER_FREE_NOTE);
  return m59Doc()?addDoctorOrderQuestions(h,j):h}
const LAB_ORDER_MESSAGE='<div class="msg" id="loMsg"></div>';
function insertAboveLabOrderMessage(h,html){return h.replace(LAB_ORDER_MESSAGE,html+LAB_ORDER_MESSAGE)}

/* sheet → order fields the lab system already understands */
/* applyWorkOrderTeeth: base + voice (voice notes in the note) + lab6 (brand per tooth, typed text) */
function applyWorkOrderTeeth(){const H=LO&&LO.h9;if(!H)return;const base=H.base.filter(isTooth),pon=H.pon.filter(isTooth),all=[...new Set(base.concat(pon))];
  LO.teeth=all;LO.all=[...new Set((LO.all||[]).concat(all))];LO.pon=pon;LO.shade=H.shade;LO.sys=H.brand;LO.doc=H.doc;
  const has=(g,v)=>(H[g]||[]).includes(v);LO.mat=has('itype','Implant (zirconia)')||has('crown','Zirconia')?'زیرکونیا':has('itype','Implant (PFM)')||has('crown','PFM')?'PFM':LO.mat;
  LO.ret=has('itype','پیچ شونده')||has('itype','اسکروسمنت')?'پیچی':has('itype','سمان شونده')?'سمانی':LO.ret;LO.type=pon.length?'بریج':all.length===1?'روکش تک':LO.type;
  const L=[['عکس دهانی',H.photo==='yes'?'دارد':H.photo==='no'?'ندارد':''],['روکش دندانی',H.crown.join('، ')],['ایمپلنت',H.imp.join('، ')],['روکش ایمپلنت',H.itype.concat(H.imat).join('، ')],['نام دستیار',H.asst],['شماره پرونده',H.file],['سن بیمار',H.age]].filter(x=>x[1]).map(x=>x[0]+': '+x[1]);
  LO.note=('برگه‌ی دستورکار — '+L.join(' · ')+(H.draw?' · توضیحات دست‌نویس در تصویر برگه':'')).slice(0,990);
  try{const n=v9Files().length;if(n&&LO&&!/توضیح صوتی/.test(LO.note))LO.note=(LO.note+' · '+fa(n)+' توضیح صوتی پیوست است').slice(0,1000)}catch(e){}
  try{const X=labOrderExtraData(H),k=Object.keys(X.tbrand),ex=[];LO.tbrand=X.tbrand;LO.txt=X.txt;
    if(k.length){LO.sys=[...new Set(Object.values(X.tbrand))].join('، ');ex.push('برند هر دندان: '+k.map(t=>l6Fdi(t)+' '+X.tbrand[t]).join('، '))}
    if(X.txt)ex.push('توضیحات: '+X.txt);if(ex.length)LO.note=(String(LO.note||'')+' · '+ex.join(' · ')).slice(0,1000)}catch(e){}}
function readWorkOrderFields(){if(!LO||!LO.h9)return;document.querySelectorAll('[data-h9f]').forEach(i=>{LO.h9[i.dataset.h9f]=i.value});const d=$('lo_due');if(d){const iso=parseJ(d.value);LO.dueTxt=d.value;LO.due=iso||''}}
/* (loRead calls readWorkOrderFields + applyWorkOrderTeeth: finance/patient-file-extra-tabs.js) */
/* the base / pontic chart is the prosthesis map: save it before the order (the server refuses an order without it) */
async function syncWorkOrderToothMap(){const H=LO&&LO.h9;if(!H||!PF)return;const M={};H.base.forEach(k=>M[k]='a');H.pon.forEach(k=>M[k]='p');if(!Object.keys(M).length)return;
  const cur=(PF.j.pros||{}).map||{};if(JSON.stringify(Object.keys(cur).sort().map(k=>k+cur[k]))===JSON.stringify(Object.keys(M).sort().map(k=>k+M[k])))return;
  const r=await api('prosMap',{id:PF.id,map:M,note:'',by:USERNAME||ROLE_LBL[ROLE]||''});if(r&&r.pros&&PF.j)PF.j.pros=Object.assign(PF.j.pros||{},{map:r.pros.map})}
/* before sending: the base teeth are marked, the tooth map is saved, the sheet image is the first order file. false = stopped, the message is on the form */
async function prepareWorkOrderForSending(){const err=s=>{const m=$('loMsg');if(m){m.className='msg err';m.textContent=s}return false};
  if(LO&&LO.h9){loRead();if(!LO.h9.base.length)return err(H9NEED)}
  try{loRead();await syncWorkOrderToothMap()}catch(e){return err(e.message)}
  if(LO&&LO.h9){try{const f=await drawWorkOrderSheetImage();if(!LOF.some(x=>x.name===f.name))LOF.unshift(f)}catch(e){}}
  return true}

const H9NEED='روی چارت «پایه» دندان‌های پایه را بزنید.';

/* the same for a lab order sent together with a prosthesis session */
async function prepareSessionWorkOrder(){if(!(LO&&LO.h9))return true;
  loRead();if(!LO.h9.base.length){const m=$('l5Msg');if(m){m.className='msg err';m.textContent=H9NEED;m.scrollIntoView({block:'center'})}return false}
  try{loRead();await syncWorkOrderToothMap()}catch(e){const m=$('l5Msg');if(m){m.className='msg err';m.textContent=e.message}return false}
  try{const f=await drawWorkOrderSheetImage();LOF=LOF.filter(x=>!/^برگه-دستورکار-/.test(x.name));LOF.unshift(f)}catch(e){}return true}

var H9SKIP=0;/* read by openPmap (prosthesis/pros2-prosthesis-day-doctor-abutment.js) */
/* sheet clicks */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-h9t],[data-h9o],[data-h9p],#h9Draw');if(!b||!LO||!LO.h9)return;e.stopPropagation();readWorkOrderFields();const H=LO.h9;
  if(b.dataset.h9t){const g=b.dataset.h9t,k=b.dataset.k,o=g==='base'?'pon':'base';H[g]=H[g].includes(k)?H[g].filter(v=>v!==k):H[g].concat(k);H[o]=H[o].filter(v=>v!==k);applyWorkOrderTeeth();renderFile();return}
  if(b.dataset.h9o){const g=b.dataset.h9o,v=b.dataset.v;H[g]=H[g].includes(v)?[]:[v];renderFile();return}
  if(b.dataset.h9p){H.photo=H.photo===b.dataset.h9p?'':b.dataset.h9p;renderFile();return}
  if(b.id==='h9Draw')h9Pad()},true);
document.addEventListener('input',e=>{if(e.target&&e.target.dataset&&e.target.dataset.h9f&&LO&&LO.h9){LO.h9[e.target.dataset.h9f]=e.target.value;if(e.target.dataset.h9f==='shade')LO.shade=e.target.value}});
/* scans: drag and drop */
document.addEventListener('dragover',e=>{const z=e.target.closest&&e.target.closest('.h9form');if(!z)return;e.preventDefault();const d=$('h9Drop');if(d)d.classList.add('on')});
document.addEventListener('dragleave',e=>{const d=$('h9Drop');if(d&&!(e.relatedTarget&&e.relatedTarget.closest&&e.relatedTarget.closest('.h9form')))d.classList.remove('on')});
document.addEventListener('drop',e=>{const z=e.target.closest&&e.target.closest('.h9form');if(!z||!e.dataTransfer)return;e.preventDefault();loRead();
  for(const f of [...e.dataTransfer.files]){if(f.size>120*1024*1024){alertMsg('حجم «'+f.name+'» بیش از ۱۲۰ مگابایت است.');continue}if(!LOF.some(x=>x.name===f.name&&x.size===f.size))LOF.push(f)}renderFile()});
/* prosthesis session: patient summary = name, surgeon, surgery date, medical history, implant brand(s); the rest is the sheet */
function buildWorkOrderSummary(j){const r=fromDoc(PF.id,j.data||{}),h=r.h||{},ses=((j.surg||{}).sessions||[]),ms=medShort(r.med),br=workOrderImplantBrands(j);
  const surgeons=[...new Set(ses.map(s=>s.by).filter(Boolean))],days=[...new Set(ses.map(s=>s.jalali||jd(s.at||s.savedAt)).filter(Boolean))];if(!days.length&&(j.surg||{}).lastDay)days.push(jDay((j.surg||{}).lastDay));
  const kv=[['نام بیمار',h.name||'—'],['پزشک جراح',surgeons.join('، ')||(h.pOnly?'جای دیگر':'—')],['تاریخ جراحی',days.join('، ')||(h.pOnly?'جای دیگر':'—')],['برند ایمپلنت',br.join('، ')||(h.pOnly?'ایمپلنت در جای دیگر':'—')]];
  return `<section class="l4info h9sum"><div class="l2info">${kv.map(([k,v])=>`<div><small>${k}</small><b>${esc(v)}</b></div>`).join('')}</div>
    <div class="meta"><b>سابقه‌ی پزشکی:</b> ${ms?`<span class="late">${esc(ms)}</span>`:'مورد خاصی ثبت نشده'}</div></section>`}

/* ---------- h9b: sheet fields are picked from lists (doctor, brand, assistant, shade); one choice per section;
   the sheet opens for every work of the prosthesis session ---------- */
var H9COL=null;
async function loadLabShadeColors(){if(H9COL)return H9COL;try{const d=await api('labDefs',{},{timeout:8000});H9COL=[...new Set((d.colors||[]).map(x=>String(x).trim()).filter(Boolean))]}catch(e){}
  if(!H9COL||!H9COL.length)H9COL=['A1','A2','A3','A3.5','A4','B1','B2','B3','B4','C1','C2','C3','C4','D2','D3','D4','BL1','BL2','BL3','BL4'];try{if(LO&&LO.h9&&PF&&!$('pfSheet').hidden)renderFile()}catch(e){}return H9COL}
function workOrderFieldOptions(k){const H=LO.h9,uniq=a=>[...new Set(a.map(x=>String(x||'').trim()).filter(Boolean))];
  if(k==='doc')return clinicalNames(uniq([PROSDOC(),USERNAME].concat(docList(),[SURGEON()])));
  if(k==='brand'){let cat=[];try{cat=(SET.catalog||[]).map(c=>c.b)}catch(e){}return uniq((PF&&PF.j?workOrderImplantBrands(PF.j):[]).concat(cat))}
  if(k==='asst')return uniq(SURG_ASSTS());
  if(k==='shade'){if(!H9COL)loadLabShadeColors();return uniq((H9COL||[]).concat(PR2.SHADES||[]))}
  return []}
document.addEventListener('change',e=>{const s=e.target;if(s&&s.tagName==='SELECT'&&s.dataset&&s.dataset.h9f&&LO&&LO.h9){LO.h9[s.dataset.h9f]=s.value;if(s.dataset.h9f==='shade')LO.shade=s.value;if(s.dataset.h9f==='brand')LO.sys=s.value;if(s.dataset.h9f==='doc')LO.doc=s.value}});
