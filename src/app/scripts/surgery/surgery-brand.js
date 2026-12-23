/* ---- (2) the brand of the patient ---- */
function patientBrandText(r){try{if(!r||!r.s||!r.s.imp)return '';const used=getSectionQuantity(r.s.imp,PLAN_SECTION_BY_ID.imp)>0||['aox','ovd','zyg','sub'].some(k=>PLAN_SECTION_BY_ID[k]&&r.s[k]&&getSectionQuantity(r.s[k],PLAN_SECTION_BY_ID[k])>0);if(!used)return '';
  const b=r.brand&&r.brand!=='ref'?getReferralBrandGroupName(r.brand):'هنوز انتخاب نشده';let sp='';try{const L=(r.s.imp.sp||[]).filter(x=>x&&x.k&&r.s.imp.sel[x.k]&&x.b);if(L.length)sp=' · موارد خاص: '+L.map(x=>toothTxt([x.k])+' '+x.b).join('، ')}catch(e){}
  return 'برند ایمپلنت بیمار: '+b+sp}catch(e){return ''}}
function showPlanBrandLine(){try{const el=$('sgPlan');if(el&&surgeryDay&&!surgeryDay.arc){const old=el.querySelector('.m46b');if(old)old.remove();const t=patientBrandText(surgeryDay.rec);if(t)el.insertAdjacentHTML('afterbegin',`<p class="m46b">${esc(t)}</p>`)}}catch(e){console.error('m46a brand',e)}}

function showPlanBrand(){if(currentPatientFile&&currentPatientFile.j&&(currentPatientFile.tab||'tl')==='tl'&&!((currentPatientFile.j.surg||{}).arc)){const box=document.querySelector('#pfBody .tl');if(box&&!box.querySelector('.m46b')){const el=[...box.querySelectorAll('.tl-i')].find(x=>{const b=x.querySelector('b');return b&&b.textContent.trim()==='تأیید طرح درمان'});
    const t=el&&patientBrandText(fromDoc(currentPatientFile.id,currentPatientFile.j.data||{}));if(el&&t)el.querySelector('div').insertAdjacentHTML('beforeend',`<p class="m46b">${esc(t)}</p>`)}}}

/* ---------- cl15 #12 (owner, 2026-12-12): on the surgery day every implant is charged for the brand / kind actually placed ----------
   kind of the fixture placed (saveImplantWindow: catalog group g, brand b, system sys): زایگوما / نازال / تریگوئید by its name → the plan's «موارد خاص» tariff
   of that kind (imp.ip.spz/spn/spt; empty: today's settings, as the plan form getDefaultSpecialImplantTariff); otherwise its price group (catalog g; a fixture typed by hand:
   Root / Straumann by name, else the plan's brand) → the plan's tariff of that group (imp.bp), else today's settings, Root 21,000,000.
   Teeth without a placed fixture keep the plan's own marking (the old m55 rule). Used by surgActual (surgery/surgery-day.js). */
function settingsBrandGroupPrice(g) { const P = ((settings && settings.prices) || {}).imp || {}; return parseNumber((P.bp || {})[g]) || (g === 'rt' ? 21000000 : 0) }
function surgeryToothImplantPrice(P, m, b, planTy) {
  const ip = P.ip || {}, nm = m ? String(m.b || '') + ' ' + String(m.sys || '') : '', ty = (m && String(nm).trim() ? detectSpecialImplantType(nm) : '') || (m && m.b ? '' : planTy || ''); /* a fixture with no name keeps the plan's own special kind */
  if (ty === 'z' || ty === 'n' || ty === 't') { const v = parseNumber(ip['sp' + ty]) || parseNumber(typeof getDefaultSpecialImplantTariff === 'function' ? getDefaultSpecialImplantTariff(ty) : 0); if (v) return v }
  let g = (ty === 'rt' || ty === 'sw') ? ty : m && m.g ? m.g : b; if (!BRANDS.some(x => x.k === g)) g = b;
  return parseNumber((P.bp || {})[g]) || settingsBrandGroupPrice(g) || parseNumber((P.bp || {})[b]) }
/* the plan's own special marking of a tooth (imp.sp rows, m43 on): z / n / t / rt / sw or '' */
function planSpecialImplantType(P, k) { try { if (!P || !P.ip || !P.ip.m43) return ''; const r = (P.sp || []).find(x => x && x.k === k); return r ? detectSpecialImplantType(r.b) : '' } catch (e) { return '' } }
