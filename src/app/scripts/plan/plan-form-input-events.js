document.addEventListener('input',e=>{const i=e.target;if(i.dataset.tp){i.value=fmtInput(i.value);if(i.dataset.tp==='crw'&&$('set_aox_pros'))$('set_aox_pros').value=fmtInput(getAllOnXProsthesisTariff({crw:{price:i.value},aox:(settings.prices||{}).aox}));return}if(i.closest('#sSheet')||i.closest('#viewLogin')||i.closest('#viewRecep')||i.closest('#viewInv')||i.closest('#invSheet')||i.closest('#invMvSheet')||i.id==='q')return;
  if(i.dataset.h){planForm.h[i.dataset.h]=i.value;markPlanChanged();recalcPlanForm();return}
  if(i.id==='altText'){planForm.alt.text=i.value;markPlanChanged();return}
  if(i.dataset.tx){getActiveSections()[i.dataset.tx].text=i.value;markPlanChanged();recalcPlanForm();return}
  if(i.dataset.ip&&isMil(i)){getActiveSections()[i.dataset.ip].ip[i.dataset.ik]=parseMillionShorthand(i.value);markPlanChanged();recalcPlanForm();return}
  if(i.dataset.ip){i.value=fmtInput(i.value);getActiveSections()[i.dataset.ip].ip[i.dataset.ik]=i.value;markPlanChanged();recalcPlanForm();return}
  if((i.dataset.pr&&i.dataset.i===undefined/* a payroll row (finance) has its own handler */)||i.dataset.bp){i.value=fmtInput(i.value);if(i.dataset.pr){if(i.dataset.pr==='crw'&&!surgeryDay)setPlanCrownPrice(getActiveSections(),i.value);else getActiveSections()[i.dataset.pr].price=i.value}else getActiveSections()[i.dataset.bp].bp[i.dataset.b]=i.value;markPlanChanged();recalcPlanForm();return}
  if(i.id==='p_cash'){i.value=fmtInput(i.value);planForm.pay.cash=i.value;markPlanChanged();recalcPlanForm();return}
  if(i.id==='p_cs'||i.id==='p_cp'){planForm.pay.cash='';const c=$('p_cash');if(c){c.value='';markInvalidAmountInput(c,false)}}
  if(i.id&&i.id.startsWith('p_')){if(isDecimalPercentBox(i)){const t=percentText(i.value);if(i.value!==t){let c=null;try{c=percentText(i.value.slice(0,i.selectionStart)).length}catch(x){}i.value=t;try{if(c!==null)i.setSelectionRange(c,c)/* the cursor stays where it was */}catch(x){}}}planForm.pay[i.id.slice(2)]=i.value;markPlanChanged();recalcPlanForm()}});
/* the two percents of the payment terms that may have a decimal part («تخفیف کلی» in percent, the cash percent of option 3): «۲/۵», «۲٫۵» and «2,5» are kept as 2.5,
   the only form the count reads (page and server drop every other separator, which made 25 of it); the box shows that text as it is typed */
const isDecimalPercentBox=i=>i.id==='p_c3'||(i.id==='p_gdv'&&planForm.pay.gdm==='p');
/* the doctor types prices in millions: «7» or «7.5» means 7,000,000 / 7,500,000 */
const isMil=i=>currentRole==='doctor'&&(i.classList.contains('mil')||!!i.closest('[data-sec="surg"]'));
function parseMillionShorthand(v){const t=toEnglishDigits(v).replace(/[,٬\s]/g,'').replace(/[\/٫]/g,'.');const f=parseFloat(t);if(!isFinite(f)||f<=0)return '';return fmtInput(String(Math.round(f<1000?f*ONE_MILLION:f)))}
document.addEventListener('focusin',e=>{const i=e.target;if(i.tagName==='INPUT'&&i.dataset&&i.dataset.ip&&isMil(i)&&parseNumber(i.value)){const n=parseNumber(i.value);if(n%1e5===0&&n>=ONE_MILLION)i.value=String(n/ONE_MILLION)}});
document.addEventListener('focusout',e=>{const i=e.target;if(i.tagName==='INPUT'&&i.dataset&&i.dataset.ip&&isMil(i))i.value=parseMillionShorthand(i.value)});
document.addEventListener('input',e=>{const i=e.target;if(i.hasAttribute&&i.hasAttribute('data-aoxn')){getActiveSections().aox.ip.ln=i.value;markPlanChanged();e.stopPropagation()}},true);
/* redraw one section card */
function rerenderPlanSection(id){const el=document.querySelector(`[data-sec="${id}"]`);if(el)el.outerHTML=sectionHTML(PLAN_SECTION_BY_ID[id]);recalcPlanForm();
  try{markSurgeryOrProsthesisOnlyForm()}catch(e){}
  paintSectionBrandSums();
  applyImplantOnlyPlanForm()}

document.addEventListener('change',e=>{const i=e.target;if(i.hasAttribute&&i.hasAttribute('data-cspec')){const sx=getActiveSections().cbct;if(i.checked)sx.isel['zx:1']=true;else{delete sx.isel['zx:1'];delete sx.isel['z:1'];delete sx.isel['zs:1']}rerenderPlanSection('cbct');markPlanChanged();return}
  if(i.dataset&&i.dataset.sp!==undefined&&i.tagName==='SELECT'){const sp=getActiveSections().imp.sp,r=sp[Number(i.dataset.sp)];
    /* one special row per tooth (a tooth has one special price): the tooth of another row is refused, that row is the one to change */
    if(r&&i.dataset.spf==='k'&&isTooth(i.value)&&sp.some(x=>x&&x!==r&&x.k===i.value)){i.value=r.k||'';toast('این دندان یک مورد خاص دارد؛ همان ردیف را تغییر دهید.',true);return}
    if(r){r[i.dataset.spf]=i.value;markPlanChanged()}return}});
document.addEventListener('input',e=>{const i=e.target;if(i.dataset&&i.dataset.sp!==undefined&&i.tagName==='INPUT'){const r=getActiveSections().imp.sp[Number(i.dataset.sp)];if(r){r[i.dataset.spf]=i.dataset.spf==='b'?i.value:toEnglishDigits(i.value);markPlanChanged()}e.stopPropagation()}},true);
document.addEventListener('change',e=>{const i=e.target;if(i.tagName!=='SELECT')return;if(i.dataset.sp!==undefined)return;{const pk=i.closest('.pick');if(pk){pk.querySelector('.pv').textContent=parseNumber(i.value)?formatNumber(parseNumber(i.value)):'—';pk.classList.toggle('on',!!parseNumber(i.value))}}
  if(i.dataset.cnt){getActiveSections()[i.dataset.cnt].cnt=i.value}else if(i.dataset.jc){const sid=i.dataset.jc,j=i.dataset.j,sc=getActiveSections()[sid];sc.jc[j]=i.value;
    if(PLAN_SECTION_BY_ID[sid].cnt){const lk=!!parseNumber(i.value);if(lk)Object.keys(sc.sel).forEach(k=>{if(isTooth(k)&&k[0]===j)delete sc.sel[k]});
      document.querySelectorAll(`.t[data-sid="${sid}"][data-k^="${j}"]`).forEach(b=>{b.disabled=lk;if(lk){b.setAttribute('aria-pressed','false');b.title='تعداد کل این فک انتخاب شده'}else b.removeAttribute('title')})}}else if(i.dataset.icnt){getActiveSections()[i.dataset.icnt].icnt[i.dataset.ik]=i.value}else return;
  markPlanChanged();recalcPlanForm();if(i.dataset.jc)refreshRelatedSections(i.dataset.jc)});
