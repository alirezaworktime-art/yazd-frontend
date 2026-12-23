/* ---------- m31 (owner, 2026-11-16, before the surgery part goes live): surgery sheet — (1) a «فیل اولیه» entry in the treatment list: tap it, tap the tooth, and the implant window opens
   (brand / size like «پایه ایمپلنت») with the reason «فیل اولیه» already chosen; (2) «سایر درمان‌ها»: free name + amount rows of the session (session.oth), added to the actual cost ---------- */
const m31Fails=()=>{try{return Object.keys(SURG.s.imp.sel||{}).filter(k=>SURG.s.imp.sel[k]&&isTooth(k)&&(SURG.imp[k]||{}).rs==='fail').sort()}catch(e){return []}};
const M31K=id=>sgKey('implantSurgOth:',id);
function keepSurgeryOtherTreatments(){try{if(!SURG)return;const L=(SURG.oth||[]).filter(o=>String(o.t||'').trim()||String(o.amt||'').trim());if(L.length)localStorage.setItem(M31K(SURG.id),JSON.stringify({d:jalali(new Date()).slash,oth:L}));else localStorage.removeItem(M31K(SURG.id))}catch(e){}}
function initialFailureCardHtml(){const F=m31Fails(),tb=(k,n)=>{const j=k[0],blk=(()=>{try{return jawBlocked('imp',j)}catch(e){return ''}})(),on=F.includes(k),other=!on&&!!SURG.s.imp.sel[k];
    return `<button type="button" class="t${other?' pl':''}" data-m31t="${k}" aria-pressed="${on}"${blk&&!on?' disabled title="'+esc(blk)+'"':''}>${n}</button>`};
  const half=(q,rev)=>(rev?[7,6,5,4,3,2,1]:[1,2,3,4,5,6,7]).map(n=>tb(q+n,n)).join('');
  return `<section class="card m31c" id="m31Pf" data-kind="surg"><h2><span class="h2t">فیل اولیه</span><span class="sgdoc">ایمپلنتی که همین جلسه فیل شد</span></h2><p class="note">دندان را بزنید؛ پنجره‌ی برند و سایز مثل «پایه ایمپلنت» باز می‌شود و دلیل «فیل اولیه» انتخاب شده است. همان‌جا بگویید فیکسچر دوم کاشته شد یا برداشته شد.</p>
  <div class="chart"><div class="chart-in" style="--n:7"><div class="jaw"><span class="jlabel">بالا</span><div class="half">${half('UR',1)}</div><span class="mid"></span><div class="half">${half('UL',0)}</div></div><div class="jaw"><span class="jlabel">پایین</span><div class="half">${half('LR',1)}</div><span class="mid"></span><div class="half">${half('LL',0)}</div></div></div></div>
  <div class="m31fl">${F.length?F.map(k=>`<button type="button" class="btn sm ghost" data-m31t="${k}">${esc(toothTxt([k]))} — ${esc(impTxt(SURG.imp[k])||'')}${esc((typeof ex1ImpTag==='function'&&ex1ImpTag(SURG.imp[k]))||'')}</button>`).join(''):'<span class="note">هنوز ایمپلنتی با «فیل اولیه» ثبت نشده.</span>'}</div></section>`}
function renderSurgeryFailureCards(){
  try{const W=SURG&&$('surgSecs');if(W){W.querySelectorAll('.m31c').forEach(e=>e.remove());if(SURG.m31pf)W.insertAdjacentHTML('afterbegin',initialFailureCardHtml());if(SURG.m31oth)W.insertAdjacentHTML('beforeend',surgeryOtherTreatmentsCardHtml())}}catch(e){}
  rename();extras()}

function renderSurgeryFailureChips(){
  try{const A=$('sgPick'),B=$('sgPick2');if(SURG&&A&&B){document.querySelectorAll('#sgPick [data-m31pf],#sgPick2 [data-m31pf],#sgPick2 [data-m31oth]').forEach(e=>e.remove());
  const nf=m31Fails().length,pf=`<button type="button" class="chip sgc${nf?' marked':''}" data-m31pf="1" aria-pressed="${!!SURG.m31pf}">فیل اولیه${nf?' ✓':''}</button>`,imp=document.querySelector('#sgPick [data-sgsec="imp"],#sgPick2 [data-sgsec="imp"]');
  if(imp)imp.insertAdjacentHTML('afterend',pf);else B.insertAdjacentHTML('beforeend',pf);
  B.insertAdjacentHTML('beforeend',`<button type="button" class="chip sgc${m31OthAny()?' marked':''}" data-m31oth="1" aria-pressed="${!!SURG.m31oth}">سایر درمان‌ها${m31OthAny()?' ✓':''}</button>`)}}catch(e){}
  rename()}

function redrawInitialFailureCard(){try{if(SURG&&SURG.m31pf){const e=$('m31Pf');if(e)e.outerHTML=initialFailureCardHtml();else renderSurgeryFailureCards()}}catch(e){}}
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target&&e.target.closest&&e.target.closest('[data-m31pf],[data-m31oth],[data-m31t],[data-m31ox],[data-m31oadd]');if(!t||!SURG||t.disabled)return;
  if(t.dataset.m31pf){SURG.m31pf=!SURG.m31pf;renderSurg();const c=$('m31Pf');if(c)c.scrollIntoView({behavior:'smooth',block:'center'});return}
  if(t.dataset.m31oth){SURG.m31oth=!SURG.m31oth;renderSurg();const c=$('m31Oth');if(c){c.scrollIntoView({behavior:'smooth',block:'center'});const f=c.querySelector('[data-m31on]');if(f&&!f.value)try{f.focus({preventScroll:true})}catch(x){}}return}
  if(t.dataset.m31t){const k=t.dataset.m31t;openImp(k,'imp');try{IMPRS='fail';xlRsBtns();if(typeof ex1ImpUI==='function')ex1ImpUI()}catch(x){}return}
  if(t.dataset.m31ox){SURG.oth.splice(Number(t.dataset.m31ox),1);SURG.dirty=true;keepSurgeryOtherTreatments();renderSurgeryFailureCards();renderSurgeryFailureChips();return}
  if(t.dataset.m31oadd){if(SURG.oth.length<20)SURG.oth.push({t:'',amt:'',u:1});renderSurgeryFailureCards();const I=document.querySelectorAll('#m31Oth [data-m31on]');if(I.length)I[I.length-1].focus();return}});
document.addEventListener('input',e=>{const i=e.target;if(!i||!i.dataset||!SURG||!SURG.oth)return;
  if(i.dataset.m31on!==undefined){const o=SURG.oth[Number(i.dataset.m31on)];if(o){o.t=i.value;SURG.dirty=true;keepSurgeryOtherTreatments();renderSurgeryFailureChips()}}
  else if(i.dataset.m31oa!==undefined){const o=SURG.oth[Number(i.dataset.m31oa)];if(o){const n=num(i.value);o.amt=n?String(n):'';i.value=n?fmtInput(String(n)):'';SURG.dirty=true;keepSurgeryOtherTreatments();const s=$('m31OSum');if(s)s.textContent=m31OthSum();renderSurgeryFailureChips()}}});});
/* (surgActual + m31SesOth: merged into surgery/surgery-day.js) */
function forgetSurgeryDraftAfterSave(action,payload,opt,next){const p=next(action,payload,opt);try{if(action==='surgSave'&&payload&&payload.id){const k=M31K(payload.id);Promise.resolve(p).then(()=>{try{localStorage.removeItem(k)}catch(e){}}).catch(()=>{})}}catch(e){}return p}

/* (openDone «سایر درمان‌ها»: merged into surgery/surgery-day.js) */

/* ---------- m50c (owner, 2026-11-18): surgery day — the «فیل اولیه» choice moves from the plan treatments (right panel, beside «پایه ایمپلنت»)
   to the top of the out-of-plan list (left panel): it is recorded only if it happens. Page only. ---------- */
function styleInitialFailureChip() { try { const B = $('sgPick2'); if (!B) return; const pf = document.querySelector('#sgPick [data-m31pf],#sgPick2 [data-m31pf]'); if (!pf) return; pf.classList.add('m50cpf'); const hd = B.querySelector('.sgh'), first = hd ? hd.nextElementSibling : B.firstElementChild; if (first !== pf) { if (hd) hd.insertAdjacentElement('afterend', pf); else B.insertBefore(pf, B.firstElementChild) } } catch (e) { } }
