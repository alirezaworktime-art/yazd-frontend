document.addEventListener('input',e=>{const i=e.target;if(i.dataset.tp){i.value=fmtInput(i.value);if(i.dataset.tp==='crw'&&$('set_aox_pros'))$('set_aox_pros').value=fmtInput(aoxProsTariff({crw:{price:i.value},aox:(SET.prices||{}).aox}));return}if(i.closest('#sSheet')||i.closest('#viewLogin')||i.closest('#viewRecep')||i.closest('#viewInv')||i.closest('#invSheet')||i.closest('#invMvSheet')||i.id==='q')return;
  if(i.dataset.h){F.h[i.dataset.h]=i.value;touch();recalc();return}
  if(i.id==='altText'){F.alt.text=i.value;touch();return}
  if(i.dataset.tx){AS()[i.dataset.tx].text=i.value;touch();recalc();return}
  if(i.dataset.ip&&isMil(i)){AS()[i.dataset.ip].ip[i.dataset.ik]=milVal(i.value);touch();recalc();return}
  if(i.dataset.ip){i.value=fmtInput(i.value);AS()[i.dataset.ip].ip[i.dataset.ik]=i.value;touch();recalc();return}
  if((i.dataset.pr&&i.dataset.i===undefined/* a payroll row (finance) has its own handler */)||i.dataset.bp){i.value=fmtInput(i.value);if(i.dataset.pr){if(i.dataset.pr==='crw'&&!SURG)setPlanCrownPrice(AS(),i.value);else AS()[i.dataset.pr].price=i.value}else AS()[i.dataset.bp].bp[i.dataset.b]=i.value;touch();recalc();return}
  if(i.id==='p_cash'){i.value=fmtInput(i.value);F.pay.cash=i.value;touch();recalc();return}
  if(i.id==='p_cs'||i.id==='p_cp'){F.pay.cash='';const c=$('p_cash');if(c){c.value='';fx7Mark(c,false)}}
  if(i.id&&i.id.startsWith('p_')){F.pay[i.id.slice(2)]=i.value;touch();recalc()}});
/* the doctor types prices in millions: «7» or «7.5» means 7,000,000 / 7,500,000 */
const isMil=i=>ROLE==='doctor'&&(i.classList.contains('mil')||!!i.closest('[data-sec="surg"]'));
function milVal(v){const t=toEn(v).replace(/[,٬\s]/g,'').replace(/[\/٫]/g,'.');const f=parseFloat(t);if(!isFinite(f)||f<=0)return '';return fmtInput(String(Math.round(f<1000?f*MIL:f)))}
document.addEventListener('focusin',e=>{const i=e.target;if(i.tagName==='INPUT'&&i.dataset&&i.dataset.ip&&isMil(i)&&num(i.value)){const n=num(i.value);if(n%1e5===0&&n>=MIL)i.value=String(n/MIL)}});
document.addEventListener('focusout',e=>{const i=e.target;if(i.tagName==='INPUT'&&i.dataset&&i.dataset.ip&&isMil(i))i.value=milVal(i.value)});
document.addEventListener('input',e=>{const i=e.target;if(i.hasAttribute&&i.hasAttribute('data-aoxn')){AS().aox.ip.ln=i.value;touch();e.stopPropagation()}},true);
/* redraw one section card */
function reSec(id){const el=document.querySelector(`[data-sec="${id}"]`);if(el)el.outerHTML=sectionHTML(SEC[id]);recalc();
  try{markSurgeryOrProsthesisOnlyForm()}catch(e){}
  paintSectionBrandSums();
  applyImplantOnlyPlanForm()}

document.addEventListener('change',e=>{const i=e.target;if(i.hasAttribute&&i.hasAttribute('data-cspec')){const sx=AS().cbct;if(i.checked)sx.isel['zx:1']=true;else{delete sx.isel['zx:1'];delete sx.isel['z:1'];delete sx.isel['zs:1']}reSec('cbct');touch();return}
  if(i.dataset&&i.dataset.sp!==undefined&&i.tagName==='SELECT'){const r=AS().imp.sp[Number(i.dataset.sp)];if(r){r[i.dataset.spf]=i.value;touch()}return}});
document.addEventListener('input',e=>{const i=e.target;if(i.dataset&&i.dataset.sp!==undefined&&i.tagName==='INPUT'){const r=AS().imp.sp[Number(i.dataset.sp)];if(r){r[i.dataset.spf]=i.dataset.spf==='b'?i.value:toEn(i.value);touch()}e.stopPropagation()}},true);
document.addEventListener('change',e=>{const i=e.target;if(i.tagName!=='SELECT')return;if(i.dataset.sp!==undefined)return;{const pk=i.closest('.pick');if(pk){pk.querySelector('.pv').textContent=num(i.value)?fa(num(i.value)):'—';pk.classList.toggle('on',!!num(i.value))}}
  if(i.dataset.cnt){AS()[i.dataset.cnt].cnt=i.value}else if(i.dataset.jc){const sid=i.dataset.jc,j=i.dataset.j,sc=AS()[sid];sc.jc[j]=i.value;
    if(SEC[sid].cnt){const lk=!!num(i.value);if(lk)Object.keys(sc.sel).forEach(k=>{if(isTooth(k)&&k[0]===j)delete sc.sel[k]});
      document.querySelectorAll(`.t[data-sid="${sid}"][data-k^="${j}"]`).forEach(b=>{b.disabled=lk;if(lk){b.setAttribute('aria-pressed','false');b.title='تعداد کل این فک انتخاب شده'}else b.removeAttribute('title')})}}else if(i.dataset.icnt){AS()[i.dataset.icnt].icnt[i.dataset.ik]=i.value}else return;
  touch();recalc();if(i.dataset.jc)exRefresh(i.dataset.jc)});
