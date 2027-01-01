/* ---- the brand of the patient ---- */
function patientBrandText(r){try{if(!r||!r.s||!r.s.imp)return '';const used=getSectionQuantity(r.s.imp,PLAN_SECTION_BY_ID.imp)>0||['aox','ovd','zyg','sub'].some(k=>PLAN_SECTION_BY_ID[k]&&r.s[k]&&getSectionQuantity(r.s[k],PLAN_SECTION_BY_ID[k])>0);if(!used)return '';
  const b=r.brand&&r.brand!=='ref'?planBrandText(r):'هنوز انتخاب نشده';let sp='';try{const L=(r.s.imp.sp||[]).filter(x=>x&&x.k&&r.s.imp.sel[x.k]&&x.b);if(L.length)sp=' · موارد خاص: '+L.map(x=>toothTxt([x.k])+' '+x.b).join('، ')}catch(e){}
  return 'برند ایمپلنت بیمار: '+b+sp}catch(e){return ''}}
function showPlanBrandLine(){try{const el=$('sgPlan');if(el&&surgeryDay&&!surgeryDay.arc){const old=el.querySelector('.m46b');if(old)old.remove();const t=patientBrandText(surgeryDay.rec);if(t)el.insertAdjacentHTML('afterbegin',`<p class="m46b">${esc(t)}</p>`)}}catch(e){console.error('m46a brand',e)}}

function showPlanBrand(){if(currentPatientFile&&currentPatientFile.j&&(currentPatientFile.tab||'tl')==='tl'&&!((currentPatientFile.j.surg||{}).arc)){const box=document.querySelector('#pfBody .tl');if(box&&!box.querySelector('.m46b')){const el=[...box.querySelectorAll('.tl-i')].find(x=>{const b=x.querySelector('b');return b&&b.textContent.trim()==='تأیید طرح درمان'});
    const t=el&&patientBrandText(fromDoc(currentPatientFile.id,currentPatientFile.j.data||{}));if(el&&t)el.querySelector('div').insertAdjacentHTML('beforeend',`<p class="m46b">${esc(t)}</p>`)}}}

/* ---------- owner, 2026-12-12: on the surgery day every implant is charged for the brand / kind actually placed ----------
   kind of the fixture placed (saveImplantWindow: catalog group g, brand b, system sys): زایگوما / نازال / تریگوئید by its name → the plan's «موارد خاص» tariff
   of that kind (imp.ip.spz/spn/spt; empty: today's settings, as the plan form getDefaultSpecialImplantTariff); otherwise its price group (catalog g; a fixture typed by hand:
   Root / Straumann by name, else the plan's brand) → the plan's tariff of that group (imp.bp), else today's settings, Root 21,000,000.
   Teeth without a placed fixture keep the plan's own marking (the plan's rule). Used by surgActual. */
function settingsBrandGroupPrice(g) { const P = ((settings && settings.prices) || {}).imp || {}; return parseNumber((P.bp || {})[g]) || (g === 'rt' ? 21000000 : 0) }
/* a fixture of an added group (owner, 2026-12-29): the plan's price of that group, else the price recorded with the fixture (m.gp), else today's tariff; no rule by name and never
   another group's price. The invoice follows the same order (server finance/service-doctor-and-price.js) */
const addedGroupFixturePrice = (P, m) => parseNumber(((P || {}).bp || {})[m.g]) || parseNumber(m.gp) || settingsBrandGroupPrice(m.g);
/* the plan has no price for the added group of the fixture on tooth k: today's tariff is recorded with the fixture, so a later tariff does not move the session. old = the fixture it replaces on the form */
function keepAddedGroupPrice(k, m, old) { delete m.gp; if (!isOwnBrandGroup(m.g) || parseNumber((surgeryDay.rec.s.imp.bp || {})[m.g])) return; const p = recordedGroupPrice(k, m.g) || (old && old.g === m.g && parseNumber(old.gp)) || settingsBrandGroupPrice(m.g); if (p) m.gp = p }
/* correcting a session: what was recorded on tooth k comes first, also after another brand was picked in between or the tooth was taken off and put back */
const getRecordedFixture = k => ((getCorrectedSession() || {}).old || {}).imp?.[k] || null;
/* also a fixture taken off, or given another group, by an earlier correction (gpWas, kept by the server) */
const recordedGroupPrice = (k, g) => { const r = getRecordedFixture(k), was = ((getCorrectedSession() || {}).old || {}).gpWas; return (r && r.g === g && parseNumber(r.gp)) || parseNumber(((was || {})[k] || {})[g]) };
/* the group recorded with the same brand on tooth k (second: of the second fixture), whatever the brand's group is now; undefined = not recorded there */
function recordedBrandGroup(k, b, sys, second) { const r = getRecordedFixture(k), f = second ? r && r.f2 : r; if (!f || !f.b || buildImplantSystemKey(f.b, f.sys) !== buildImplantSystemKey(b, sys)) return undefined;
  return (second ? f.g : r.f2 && r.g1 !== undefined ? r.g1 : r.g) || '' }
/* the group has no tariff anywhere: the fixture is not recorded, so it is never charged nothing or another group's price */
const missingGroupTariffText = (m, k) => m && isOwnBrandGroup(m.g) && !recordedGroupPrice(k, m.g) && !addedGroupFixturePrice(surgeryDay.rec.s.imp, m) ? `گروه «${getBrandGroupName(m.g)}» تعرفه ندارد. اول مشاور یا مدیر تعرفه‌ی آن را در تنظیمات بنویسد.` : '';
function surgeryToothImplantPrice(P, m, b, planTy) {
  if (m && isOwnBrandGroup(m.g)) return addedGroupFixturePrice(P, m);
  if (isOwnBrandGroup(planTy)) { const v = m && m.b ? 0 : parseNumber((P.bp || {})[planTy]); if (v) return v; planTy = '' } /* no fixture yet: as the plan counted it */
  const ip = P.ip || {}, nm = m ? String(m.b || '') + ' ' + String(m.sys || '') : '', ty = (m && String(nm).trim() ? detectSpecialImplantType(nm) : '') || (m && m.b ? '' : planTy || ''); /* a fixture with no name keeps the plan's own special kind */
  if (ty === 'z' || ty === 'n' || ty === 't') { const v = parseNumber(ip['sp' + ty]) || parseNumber(typeof getDefaultSpecialImplantTariff === 'function' ? getDefaultSpecialImplantTariff(ty) : 0); if (v) return v }
  let g = (ty === 'rt' || ty === 'sw') ? ty : m && m.g ? m.g : b; if (!BRANDS.some(x => x.k === g)) g = b;
  return parseNumber((P.bp || {})[g]) || settingsBrandGroupPrice(g) || parseNumber((P.bp || {})[b]) }
/* the bases of an overdenture placed with another group than the plan's (b): what their fixtures cost more or less than the plan's group, which the section is counted with. Only in a session with
   ovp (owner, 2026-12-29: «برند کاشته‌شده»): sent by this page with a new session, a session recorded before keeps its cost, corrected too. A re-implanted base stays as it was. The invoice
   follows the same rule (server surgery/overdenture-fixture-price.js) */
const overdentureByFixture = () => { const e = surgeryDay && getCorrectedSession(); return !surgeryDay.arc && (!e || !!Number(e.old.ovp)) };
function overdentureFixtureDifference(P, ss, S, b) { if (!Number(ss.ovp)) return 0; const im = ss.imp || {};
  return Object.keys(S.ovd.sel).filter(k => S.ovd.sel[k] && isTooth(k)).reduce((t, k) => { const m = im[k]; if (!m || !m.b || m.rs === 'redo' || ((m.g || b) === b && (isOwnBrandGroup(b) || !detectSpecialImplantType(m.b + ' ' + (m.sys || ''))))) return t;
    return t + surgeryToothImplantPrice(P.imp, m, b, '') - parseNumber((P.imp.bp || {})[b]) }, 0) }
/* the plan's special implant of a tooth on the open surgery sheet («موارد خاص» of the plan): { ty, name, d, l } or null; ty is empty for a brand typed in an older plan */
function plannedSpecialImplant(k, sid) { try { if (!surgeryDay || surgeryDay.arc || (sid || 'imp') !== 'imp') return null; const r = (surgeryDay.rec.s.imp.sp || []).find(x => x && x.k === k && x.b); if (!r) return null; const g = getSpecialRowGroup(r), ty = getSpecialRowType(r), t = SPECIAL_IMPLANT_TYPES.find(x => x[1] === ty), n = v => toEnglishDigits(String(v == null ? '' : v)).trim();
  return { ty, g: isOwnBrandGroup(g) ? g : '', name: t ? t[0] : String(r.b).trim(), d: n(r.d), l: n(r.l) } } catch (e) { return null } }
const getCatalogRowGroup = (b, sys) => (listCatalogSystems().find(c => buildImplantSystemKey(c.b, c.sys) === buildImplantSystemKey(b, sys)) || {}).g || '';
/* a brand typed by hand: the added group it belongs to by the catalogue or by the name of the group, else '' (its price goes by its name) */
function typedAddedGroup(b, sys) { const g = getCatalogRowGroup(b, sys) || (findCatalogRowByName(b, listCatalogSystems()) || {}).g || (BRANDS.find(x => x.own && normalizeBrandText(x.n) === normalizeBrandText(b)) || {}).k; return isOwnBrandGroup(g) ? g : '' }
/* the fixture (brand b, system sys) is of the planned kind */
const isPlannedSpecialKind = (p, b, sys) => { const nm = [b, sys].filter(Boolean).join(' '); return !!p && !!nm && (p.g ? getCatalogRowGroup(b, sys || '') === p.g : p.ty ? detectSpecialImplantType(nm) === p.ty : nm.toLowerCase().includes(p.name.toLowerCase())) };
/* the plan's special implant of a tooth, and whether the brand chosen for it is that kind (implant window, list of the session, review) */
function plannedSpecialNote(p, b, sys, typed) { const size = [p.d ? 'Ø' + p.d : '', p.l ? 'L' + p.l : ''].filter(Boolean).join(' × '), plan = 'در طرح: ' + p.name + (size ? ' · \u2066' + size + '\u2069' : '');
  if (isPlannedSpecialKind(p, b, sys)) return plan; if (typed && p.ty) return plan + `. برای حساب شدن با تعرفه‌ی ${p.name}، کلمه‌ی «${p.name}» را در برند بنویسید.`;
  return b ? `در طرح «${p.name}» بود؛ هزینه با برند انتخاب‌شده حساب می‌شود.` : plan + '؛ برند آن را انتخاب کنید.' }
/* the plan's own special marking of a tooth (imp.sp rows): z / n / t / rt / sw or '' */
function planSpecialImplantType(P, k) { try { if (!P || !P.ip || !P.ip.m43) return ''; const r = (P.sp || []).find(x => x && x.k === k); if (!r) return ''; const g = getSpecialRowGroup(r); return isOwnBrandGroup(g) ? g : detectSpecialImplantType(r.b) } catch (e) { return '' } }
