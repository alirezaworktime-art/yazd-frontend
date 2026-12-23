/* ---------- q4: «فقط ایمپلنت» (reception tick): the doctor/consultant form hides the prosthesis sections (روکش، روکش موقت، پروتز All on X / ساب‌پریوستئال) and the consultant's prosthesis cash/cheque fields; only the surgery part is calculated (pl11 already zeroes the prosthesis part). ---------- */
function applyImplantOnlyPlanForm(){try{if(typeof planForm==='undefined'||!planForm||!planForm.h||(typeof surgeryDay!=='undefined'&&surgeryDay))return;const io=!!planForm.h.iOnly;
  ['crw','tmp'].forEach(id=>{const c=document.querySelector('[data-sec="'+id+'"]');if(c)c.classList.toggle('q4hide',io)});
  ['pr_aox','pr_sub'].forEach(id=>{const e=$(id),l=e&&e.closest('label');if(l)l.classList.toggle('q4hide',io)});
  const cp=$('p_cp');if(cp){const f=cp.closest('.fields'),g=f&&f.previousElementSibling;[f,(g&&g.classList.contains('grp'))?g:null,$('payPros')].forEach(e=>{if(e)e.classList.toggle('q4hide',io)})}
  const h=$('pl11Tag');if(h&&io)h.textContent='فقط ایمپلنت — پروتز در جای دیگر انجام می‌شود؛ بخش‌های پروتز و نقد/چک پروتز در این طرح خاموش است.'}catch(e){}}

/* fill defaults on plans that are not confirmed yet */
const DEFAULT_OVERDENTURE_TARIFF = parseNumber(PLAN_SECTION_BY_ID.ovd.def), DEFAULT_UNCOVER_TARIFF = 500000, UNCOVER_CHARGED_SECTIONS = ['imp', 'aox', 'ovd'];
const getTariffOrDefault = (k, d) => { try { return parseNumber(((settings.prices || {})[k] || {}).price) || d } catch (e) { return d } };
const isPlanOpenForEdit = r => !!r && !['confirmed', 'modified'].includes(r.status);
function preparePlanFormDefaults(r) { if (!isPlanOpenForEdit(r)) return; r.pay = r.pay || {};
  if (r.pay.unc === undefined || r.pay.unc === '') r.pay.unc = getTariffOrDefault('arc_unc', DEFAULT_UNCOVER_TARIFF);
  [r.s].concat(r.sx || []).forEach(S => { const o = S && S.ovd; if (o && !parseNumber(o.price)) o.price = fmtInput(getTariffOrDefault('ovd', DEFAULT_OVERDENTURE_TARIFF)) });
  if (currentRole === 'consultant' && r.brand === 'ref' && r.pay.blater === undefined) { r.pay.blater = 1; r.pay.plater = (r.alt && r.alt.mode !== 'none') ? 1 : 0 } }
/* uncover in the surgery part of every implant row */
const calcUncoverCharge = (r, x) => { try { if (!r || !r.pay || !UNCOVER_CHARGED_SECTIONS.includes(x.id)) return 0; const u = parseNumber(r.pay.unc); if (!u) return 0; const s = r.s && r.s[x.id]; return s ? getSectionQuantity(s, x) * u : 0 } catch (e) { return 0 } };
function addUncoveringCharge(r, x, o) { try { const v = calcUncoverCharge(r, x); if (v) { if (x.price === 'brandUnit' || x.price === 'implantBrand') BRANDS.forEach(b => o.brand[b.k] = (o.brand[b.k] || 0) + v); else o.flat = (o.flat || 0) + v } } catch (e) { } }
const buildUncoverChargeText = (r, x) => { const v = calcUncoverCharge(r, x); return v ? `آنکاوری (پارت جراحی): ${formatNumber(getSectionQuantity(r.s[x.id], x))} × ${formatNumber(parseNumber(r.pay.unc))} = ${formatNumber(v)}` : '' };
function addUncoveringPriceLine(r, x, L) { try { const t = buildUncoverChargeText(r, x); if (t && Array.isArray(L)) L.unshift({ t, c: '#444', s: 16 }) } catch (e) { } return L }
