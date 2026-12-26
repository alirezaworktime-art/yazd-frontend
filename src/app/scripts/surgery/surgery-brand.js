/* ---- the brand of the patient ---- */
function patientBrandText(r){try{if(!r||!r.s||!r.s.imp)return '';const used=getSectionQuantity(r.s.imp,PLAN_SECTION_BY_ID.imp)>0||['aox','ovd','zyg','sub'].some(k=>PLAN_SECTION_BY_ID[k]&&r.s[k]&&getSectionQuantity(r.s[k],PLAN_SECTION_BY_ID[k])>0);if(!used)return '';
  const b=r.brand&&r.brand!=='ref'?getReferralBrandGroupName(r.brand):'هنوز انتخاب نشده';let sp='';try{const L=(r.s.imp.sp||[]).filter(x=>x&&x.k&&r.s.imp.sel[x.k]&&x.b);if(L.length)sp=' · موارد خاص: '+L.map(x=>toothTxt([x.k])+' '+x.b).join('، ')}catch(e){}
  return 'برند ایمپلنت بیمار: '+b+sp}catch(e){return ''}}
function showPlanBrandLine(){try{const el=$('sgPlan');if(el&&surgeryDay&&!surgeryDay.arc){const old=el.querySelector('.m46b');if(old)old.remove();const t=patientBrandText(surgeryDay.rec);if(t)el.insertAdjacentHTML('afterbegin',`<p class="m46b">${esc(t)}</p>`)}}catch(e){console.error('m46a brand',e)}}

function showPlanBrand(){if(currentPatientFile&&currentPatientFile.j&&(currentPatientFile.tab||'tl')==='tl'&&!((currentPatientFile.j.surg||{}).arc)){const box=document.querySelector('#pfBody .tl');if(box&&!box.querySelector('.m46b')){const el=[...box.querySelectorAll('.tl-i')].find(x=>{const b=x.querySelector('b');return b&&b.textContent.trim()==='تأیید طرح درمان'});
    const t=el&&patientBrandText(fromDoc(currentPatientFile.id,currentPatientFile.j.data||{}));if(el&&t)el.querySelector('div').insertAdjacentHTML('beforeend',`<p class="m46b">${esc(t)}</p>`)}}}

/* ---------- owner, 2026-12-12: on the surgery day every implant is charged for the brand / kind actually placed ----------
   kind of the fixture placed (saveImplantWindow: catalog group g, brand b, system sys): زایگوما / نازال / تریگوئید by its name → the plan's «موارد خاص» tariff
   of that kind (imp.ip.spz/spn/spt; empty: today's settings, as the plan form getDefaultSpecialImplantTariff); otherwise its price group (catalog g; a fixture typed by hand:
   Root / Straumann by name, else the plan's brand) → the plan's tariff of that group (imp.bp), else today's settings, Root 21,000,000.
   Teeth without a placed fixture keep the plan's own marking (the plan's rule). Used by surgActual; surgeryToothImplant also names what is charged:
   g = the price group, or z / n / t */
function settingsBrandGroupPrice(g) { const P = ((settings && settings.prices) || {}).imp || {}; return parseNumber((P.bp || {})[g]) || (g === 'rt' ? 21000000 : 0) }
const surgeryToothImplantPrice = (P, m, b, planTy) => surgeryToothImplant(P, m, b, planTy).p;
function surgeryToothImplant(P, m, b, planTy) {
  const ip = P.ip || {}, nm = m ? String(m.b || '') + ' ' + String(m.sys || '') : '', ty = (m && String(nm).trim() ? detectSpecialImplantType(nm) : '') || (m && m.b ? '' : planTy || ''); /* a fixture with no name keeps the plan's own special kind */
  if (ty === 'z' || ty === 'n' || ty === 't') { const v = parseNumber(ip['sp' + ty]) || parseNumber(typeof getDefaultSpecialImplantTariff === 'function' ? getDefaultSpecialImplantTariff(ty) : 0); if (v) return { g: ty, p: v } }
  let g = (ty === 'rt' || ty === 'sw') ? ty : m && m.g ? m.g : b; if (!BRANDS.some(x => x.k === g)) g = b;
  const p = parseNumber((P.bp || {})[g]) || settingsBrandGroupPrice(g); return p ? { g, p } : { g: b, p: parseNumber((P.bp || {})[b]) } }
/* the plan's special implant of a tooth on the open surgery sheet («موارد خاص» of the plan): { ty, name, d, l } or null; ty is empty for a brand typed in an older plan */
function plannedSpecialImplant(k, sid) { try { if (!surgeryDay || surgeryDay.arc || (sid || 'imp') !== 'imp') return null; const r = (surgeryDay.rec.s.imp.sp || []).find(x => x && x.k === k && x.b); if (!r) return null; const ty = detectSpecialImplantType(r.b), t = SPECIAL_IMPLANT_TYPES.find(x => x[1] === ty), n = v => toEnglishDigits(String(v == null ? '' : v)).trim();
  return { ty, name: t ? t[0] : String(r.b).trim(), d: n(r.d), l: n(r.l) } } catch (e) { return null } }
/* the fixture (brand b, system sys) is of the planned kind */
const isPlannedSpecialKind = (p, b, sys) => { const nm = [b, sys].filter(Boolean).join(' '); return !!p && !!nm && (p.ty ? detectSpecialImplantType(nm) === p.ty : nm.toLowerCase().includes(p.name.toLowerCase())) };
/* the plan's special implant of a tooth, and whether the brand chosen for it is that kind (implant window, list of the session, review) */
function plannedSpecialNote(p, b, sys, typed) { const size = [p.d ? 'Ø' + p.d : '', p.l ? 'L' + p.l : ''].filter(Boolean).join(' × '), plan = 'در طرح: ' + p.name + (size ? ' · \u2066' + size + '\u2069' : '');
  if (isPlannedSpecialKind(p, b, sys)) return plan; if (typed && p.ty) return plan + `. برای حساب شدن با تعرفه‌ی ${p.name}، کلمه‌ی «${p.name}» را در برند بنویسید.`;
  return b ? `در طرح «${p.name}» بود؛ هزینه با برند انتخاب‌شده حساب می‌شود.` : plan + '؛ برند آن را انتخاب کنید.' }
/* the plan's own special marking of a tooth (imp.sp rows; a row without a kind marks nothing, as in the plan's price): z / n / t / rt / sw or '' */
function planSpecialImplantType(P, k) { try { if (!P || !P.ip || !P.ip.m43) return ''; const r = (P.sp || []).find(x => x && x.k === k && x.b); return r ? detectSpecialImplantType(r.b) : '' } catch (e) { return '' } }
