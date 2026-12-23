const m31OthList=()=>((SURG&&SURG.oth)||[]).map(o=>Object.assign({t:String(o.t||'').trim(),amt:num(o.amt||'')},o.u?{u:1}:{})).filter(o=>o.t||o.amt);
/* td4 #5 (owner, 2026-12-21): the amount typed in a row is the price of ONE unit (row.u = 1) and the row costs count × amount (count = the row's «تعداد»,
   else its teeth, else 1). A row saved before td4 has no u: its amount stays the row's whole cost. One rule for the patient cost, the summary and the prints. */
const otherServiceCount=x=>Math.max(1,Math.min(99,Number(x&&x.n)||(x&&Array.isArray(x.teeth)?x.teeth.length:0)||1));
const otherServiceRowTotal=(o,x)=>{const a=Number(o&&o.amt)||0;return o&&o.u?a*otherServiceCount(x):a};
const otherServiceAmountText=(o,x)=>{const a=Number(o&&o.amt)||0;if(!a)return '';const n=otherServiceCount(x);return o&&o.u&&n>1?fa(n)+' × '+fa(a)+' = '+fa(a*n)+' تومان':fa(otherServiceRowTotal(o,x))+' تومان'};
const m31OthAny=()=>m31OthList().some(o=>o.t);
function surgeryOtherTreatmentsCardHtml(){const L=SURG.oth&&SURG.oth.length?SURG.oth:(SURG.oth=[{t:'',amt:'',u:1}]);
  return `<section class="card m31c" id="m31Oth" data-kind="surg"><h2><span class="h2t">سایر درمان‌ها</span><span class="sgdoc">کاری که در فهرست نیست</span></h2><p class="note">نام درمان و مبلغ آن را بنویسید. مبلغ به «هزینه‌ی کارهای انجام‌شده» اضافه می‌شود؛ اگر رایگان است مبلغ را خالی بگذارید.</p>
  ${L.map((o,i)=>`<div class="m31or"><input data-m31on="${i}" maxlength="80" placeholder="نام درمان" value="${esc(o.t||'')}" aria-label="نام درمان ${fa(i+1)}"><input data-m31oa="${i}" inputmode="numeric" class="price" placeholder="${o.u?'مبلغ هر عدد (تومان)':'مبلغ کل (تومان)'}" value="${esc(o.amt?fmtInput(String(num(o.amt))):'')}" aria-label="${o.u?'مبلغ هر عدد':'مبلغ کل'} ${fa(i+1)}"><button type="button" class="btn sm ghost" data-m31ox="${i}" aria-label="حذف ردیف ${fa(i+1)}">×</button></div>`).join('')}
  <div class="acts"><button type="button" class="btn sm ghost" data-m31oadd="1"${L.length>=20?' disabled':''}>+ ردیف دیگر</button><span class="note" id="m31OSum">${m31OthSum()}</span></div></section>`}
const m31OthSum=()=>{const s=((SURG&&SURG.oth)||[]).reduce((a,o)=>a+otherServiceRowTotal({amt:num(o.amt||''),u:o.u},o.x),0);return s?'جمع: '+fa(s)+' تومان':''};
function restoreOtherServicesDraft(){try{if(SURG){SURG.oth=[];const d=JSON.parse(localStorage.getItem(M31K(SURG.id))||'null');if(d&&Array.isArray(d.oth)){SURG.oth=d.oth.slice(0,20).map(o=>Object.assign({t:String(o.t||''),amt:String(o.amt||'')},o.u?{u:1}:{}));SURG.m31oth=SURG.oth.length>0}renderSurg()}}catch(e){}}
/* the session, the review and the money */
function otherServicesHaveNames(){const m=$('sgMsg');try{if(SURG){const bad=m31OthList().find(o=>!o.t);if(bad){m.className='msg err';m.textContent='در «سایر درمان‌ها» برای مبلغ '+fa(bad.amt)+' نام درمان نوشته نشده است.';SURG.m31oth=true;renderSurg();const c=$('m31Oth');if(c)c.scrollIntoView({behavior:'smooth',block:'center'});return false}}}catch(e){}return true}
function addOtherServicesToReview(){try{if(SURG&&SGP&&SGP.ses){const L=m31OthList().filter(o=>o.t),XS=SURG.oth.filter(o=>String(o.t||'').trim()).map(o=>o.x) /* td4 #5: each row's own extras, by its place (two rows may share a name) */;if(L.length){SGP.ses.oth=L;const b=$('srBody');if(b)b.insertAdjacentHTML('beforeend',`<h4 style="margin:6px 0 2px">سایر درمان‌ها</h4><ul class="rvl">${L.map((o,i)=>`<li><b>${esc(o.t)}</b>${o.amt?' — '+otherServiceAmountText(o,XS[i]):' — بدون مبلغ'}</li>`).join('')}</ul>`)}else delete SGP.ses.oth}}catch(e){}}

const m31SesOth=ss=>(ss&&Array.isArray(ss.oth)?ss.oth:[]).reduce((a,o,i)=>a+otherServiceRowTotal(o,(Array.isArray(ss.othx)?ss.othx:[])[i]),0);

/* ---------- m46c (owner, 2026-11-17): surgery sheet «سایر خدمات» (was «سایر درمان‌ها») — for work nobody expected, so the session never stops:
   every row has the name of the service, the amount, and now the teeth (tooth chart), a count and the doctor who did it. Kept with the session
   (session.othx beside session.oth); shown in the review and in the patient file. ---------- */

const XK_surgeryOtherServices=id=>sgKey('implantSurgOthX:',id),LBL_surgeryOtherServices='سایر خدمات';
const X_surgeryOtherServices=o=>o.x||(o.x={teeth:[],n:'',doc:''});
const docs=()=>{const L=[];const put=n=>{n=String(n||'').trim();if(n&&!L.includes(n))L.push(n)};try{put($('sg_by').value);put(SURGEON());SURG_ASSTS().forEach(put);clinicalNames(SET.docs).forEach(put)}catch(e){}return L};
const otherServiceRows=()=>((SURG&&SURG.oth)||[]).filter(o=>String(o.t||'').trim());
const otherServiceExtrasText=x=>{const P=[];if(x&&x.teeth&&x.teeth.length)P.push('دندان '+toothTxt(x.teeth));if(x&&Number(x.n))P.push(fa(Number(x.n))+' عدد');if(x&&x.doc)P.push(x.doc);return P.join(' · ')};
function rename(){try{const c=document.querySelector('#sgPick2 [data-m31oth]');if(c)c.firstChild.nodeValue=c.firstChild.nodeValue.replace('سایر درمان‌ها',LBL_surgeryOtherServices);const h=document.querySelector('#m31Oth .h2t');if(h)h.textContent=LBL_surgeryOtherServices;const s=document.querySelector('#m31Oth .sgdoc');if(s)s.textContent='کاری که انتظارش نبود یا در فهرست نیست';
    const n=document.querySelector('#m31Oth p.note');if(n&&!n.dataset.m46){n.dataset.m46='1';n.textContent='نام خدمت و مبلغ یک عدد را بنویسید؛ دندان‌ها، تعداد و پزشک انجام‌دهنده را هم می‌توانید ثبت کنید. هزینه = تعداد × مبلغ (تعداد خالی: به تعداد دندان‌های انتخاب‌شده، بدون دندان یک عدد) و به «هزینه‌ی کارهای انجام‌شده» اضافه می‌شود؛ اگر رایگان است یا مبلغ را نمی‌دانید خالی بگذارید.'}}catch(e){}}
function extras(){try{if(!SURG||!SURG.oth)return;const D=docs();document.querySelectorAll('#m31Oth .m31or').forEach((r,i)=>{const o=SURG.oth[i];if(!o||(r.nextElementSibling&&r.nextElementSibling.classList.contains('m46x')))return;const x=X_surgeryOtherServices(o);
    r.insertAdjacentHTML('afterend',`<div class="m46x"><button type="button" class="btn sm ghost" data-m46t="${i}">${x.teeth.length?'دندان‌ها: '+esc(toothTxt(x.teeth)):'انتخاب دندان‌ها (اختیاری)'}</button><input data-m46n="${i}" inputmode="numeric" placeholder="تعداد" value="${esc(x.n?fa(Number(x.n)):'')}" aria-label="تعداد ${fa(i+1)}"><select data-m46d="${i}" aria-label="پزشک انجام‌دهنده ${fa(i+1)}"><option value="">پزشک انجام‌دهنده…</option>${D.concat(x.doc&&!D.includes(x.doc)?[x.doc]:[]).map(d=>`<option${d===x.doc?' selected':''}>${esc(d)}</option>`).join('')}</select></div>`)})}catch(e){console.error('m46c',e)}}
/* each row's extras by its place among the named rows (td4 #5: two rows may share a name and must keep their own count, teeth and doctor) */
const extrasList=L=>L.map(([t,x])=>x&&((x.teeth||[]).length||x.n||x.doc)?{t:String(t||'').trim(),teeth:(x.teeth||[]).slice(),n:x.n?String(x.n):'',doc:x.doc||''}:null);
const saveExtras=(id,a)=>{if(a.some(Boolean))localStorage.setItem(XK_surgeryOtherServices(id),JSON.stringify({d:jalali(new Date()).slash,a}));else localStorage.removeItem(XK_surgeryOtherServices(id))};
const stash=()=>{try{if(!SURG)return;saveExtras(SURG.id,extrasList(otherServiceRows().map(o=>[o.t,o.x])))}catch(e){}};
const keep=()=>{try{if(typeof keepSurgeryOtherTreatments==='function')keepSurgeryOtherTreatments()}catch(e){}stash()};

/* extras typed today come back when the same session is opened again on this tablet (draft, same-day edit) */
function restoreOtherServiceDetails(){try{if(SURG&&Array.isArray(SURG.oth)){const d=JSON.parse(localStorage.getItem(XK_surgeryOtherServices(SURG.id))||'null');if(d&&(d.a||d.m))otherServiceRows().forEach((o,i)=>{const k=String(o.t||'').trim(),e=Array.isArray(d.a)?d.a[i]:d.m&&d.m[k] /* d.m: kept by name before td4 */,e0=!o.x||(!(o.x.teeth||[]).length&&!o.x.n&&!o.x.doc);if(e&&(!d.a||e.t===k)&&e0)o.x={teeth:(e.teeth||[]).slice(),n:e.n||'',doc:e.doc||''}});try{renderSurgeryFailureCards()}catch(e){}}}catch(e){}}

/* tooth chart */
let TI_surgeryOtherServices=-1;
function chart(){const o=SURG.oth[TI_surgeryOtherServices];if(!o)return;const x=X_surgeryOtherServices(o),tb=(k,n)=>`<button type="button" class="t" data-m46k="${k}" aria-pressed="${x.teeth.includes(k)}">${n}</button>`,half=(q,rev)=>(rev?[8,7,6,5,4,3,2,1]:[1,2,3,4,5,6,7,8]).map(n=>tb(q+n,n)).join('');
  const s=mkSheet('m46T',`<h3>دندان‌های «${esc(String(o.t||'').trim()||'خدمت')}»</h3><div class="chart"><div class="chart-in" style="--n:8"><div class="jaw"><span class="jlabel">بالا</span><div class="half">${half('UR',1)}</div><span class="mid"></span><div class="half">${half('UL',0)}</div></div><div class="jaw"><span class="jlabel">پایین</span><div class="half">${half('LR',1)}</div><span class="mid"></span><div class="half">${half('LL',0)}</div></div></div></div><p class="note" id="m46TN">${x.teeth.length?esc(toothTxt(x.teeth)):'دندانی انتخاب نشده.'}</p><div class="btns"><button type="button" class="btn" id="m46TOk">تأیید</button><button type="button" class="btn ghost" id="m46TClr">پاک کردن</button></div>`);s.hidden=false}
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target&&e.target.closest&&e.target.closest('button');if(!t||!SURG||!SURG.oth)return;const d=t.dataset;
  if(d.m46t!==undefined){TI_surgeryOtherServices=Number(d.m46t);chart();return}
  if(d.m46k){const o=SURG.oth[TI_surgeryOtherServices];if(!o)return;const x=X_surgeryOtherServices(o),i=x.teeth.indexOf(d.m46k),auto=!x.n||Number(x.n)===x.teeth.length;if(i>=0)x.teeth.splice(i,1);else x.teeth.push(d.m46k);x.teeth.sort();if(auto)x.n=x.teeth.length?String(x.teeth.length):'';SURG.dirty=true;t.setAttribute('aria-pressed',String(i<0));const n=$('m46TN');if(n)n.textContent=x.teeth.length?toothTxt(x.teeth):'دندانی انتخاب نشده.';const sm=$('m31OSum');if(sm)sm.textContent=m31OthSum();return}
  if(t.id==='m46TClr'){const o=SURG.oth[TI_surgeryOtherServices];if(o){const x=X_surgeryOtherServices(o);if(Number(x.n)===x.teeth.length)x.n='';x.teeth=[]}chart();return}
  if(t.id==='m46TOk'){$('m46T').hidden=true;keep();try{renderSurgeryFailureCards()}catch(x){}return}});
document.addEventListener('input',e=>{const i=e.target;if(!i||!i.dataset||i.dataset.m46n===undefined||!SURG||!SURG.oth)return;const o=SURG.oth[Number(i.dataset.m46n)];if(!o)return;const n=Math.min(99,num(i.value));X_surgeryOtherServices(o).n=n?String(n):'';i.value=n?fa(n):'';SURG.dirty=true;keep();const sm=$('m31OSum');if(sm)sm.textContent=m31OthSum()});
document.addEventListener('input',e=>{const i=e.target;if(i&&i.dataset&&i.dataset.m31on!==undefined&&SURG)setTimeout(stash,0)});
document.addEventListener('change',e=>{const s=e.target;if(!s||!s.dataset||s.dataset.m46d===undefined||!SURG||!SURG.oth)return;const o=SURG.oth[Number(s.dataset.m46d)];if(!o)return;X_surgeryOtherServices(o).doc=s.value;SURG.dirty=true;keep()});});
/* the session and the review */
function addOtherServiceDetailsToReview(){try{if(SURG&&typeof SGP!=='undefined'&&SGP&&SGP.ses){const R=otherServiceRows(),L=R.map(o=>{const x=o.x||{};return {teeth:(x.teeth||[]).slice(),n:Number(x.n)||0,doc:x.doc||''}});
    if(Array.isArray(SGP.ses.oth)&&SGP.ses.oth.length===L.length&&L.some(x=>x.teeth.length||x.n||x.doc)){SGP.ses.othx=L;stash();
      const b=$('srBody');if(b){const h4=[...b.querySelectorAll('h4')].find(h=>/سایر درمان‌ها|سایر خدمات/.test(h.textContent));if(h4){h4.textContent=LBL_surgeryOtherServices;const ul=h4.nextElementSibling;if(ul)[...ul.querySelectorAll('li')].forEach((li,i)=>{const tx=otherServiceExtrasText(L[i]);if(tx&&!li.querySelector('.m46r'))li.insertAdjacentHTML('beforeend',` <small class="m46r">(${esc(tx)})</small>`)})}}}
    else delete SGP.ses.othx}}catch(e){console.error('m46c save',e)}}

/* patient file: the other services of every session */
function showOtherServicesOfSessions(){if(PF&&PF.j&&(PF.tab||'tl')==='tl'){const box=document.querySelector('#pfBody .tl');if(box){const items=[...box.querySelectorAll('.tl-i')],price=['consultant','staff','manager','accountant'].includes(ROLE);
    (((PF.j.surg||{}).sessions)||[]).forEach(ss=>{const O=Array.isArray(ss.oth)?ss.oth:[];if(!O.length)return;const el=items.find(x=>{const b=x.querySelector('b');return b&&b.textContent.trim()===`جلسه‌ی ${fa(ss.n||0)} جراحی`});if(!el||el.querySelector('.m46o'))return;
      /* pdf2: each other service on its own line, after the works of the session */
      const li=O.map((o,i)=>{const tx=otherServiceExtrasText((ss.othx||[])[i]);return `<li>${LBL_surgeryOtherServices} — ${esc(o.t)+(tx?' ('+esc(tx)+')':'')+(price&&o.amt?' — '+otherServiceAmountText(o,(ss.othx||[])[i]):'')}</li>`}).join(''),ul=el.querySelector('.tl-w');
      if(ul){ul.classList.add('m46o');const last=[...ul.children].reverse().find(x=>/^(توضیحات|جراح|دستیار): /.test(x.textContent));let at=last;while(at&&at.previousElementSibling&&/^(توضیحات|جراح|دستیار): /.test(at.previousElementSibling.textContent))at=at.previousElementSibling;if(at)at.insertAdjacentHTML('beforebegin',li);else ul.insertAdjacentHTML('beforeend',li)}
      else el.querySelector('div').insertAdjacentHTML('beforeend',`<ul class="tl-w m46o">${li}</ul>`)})}}}

/* td4 #5: a recorded session opened for a correction brings back each row's teeth, count and doctor (the count prices the row) */
const keepSessionExtras=(id,ses)=>{try{const O=Array.isArray(ses&&ses.oth)?ses.oth:[],X=Array.isArray(ses&&ses.othx)?ses.othx:[];saveExtras(id,extrasList(O.map((o,i)=>[o&&o.t,X[i]]).filter(([t])=>String(t||'').trim())))}catch(e){}};
