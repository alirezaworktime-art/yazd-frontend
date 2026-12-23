/* ---------- q4: «فقط ایمپلنت» (reception tick): the doctor/consultant form hides the prosthesis sections (روکش، روکش موقت، پروتز All on X / ساب‌پریوستئال) and the consultant's prosthesis cash/cheque fields; only the surgery part is calculated (pl11 already zeroes the prosthesis part). ---------- */
function applyImplantOnlyPlanForm(){try{if(typeof F==='undefined'||!F||!F.h||(typeof SURG!=='undefined'&&SURG))return;const io=!!F.h.iOnly;
  ['crw','tmp'].forEach(id=>{const c=document.querySelector('[data-sec="'+id+'"]');if(c)c.classList.toggle('q4hide',io)});
  ['pr_aox','pr_sub'].forEach(id=>{const e=$(id),l=e&&e.closest('label');if(l)l.classList.toggle('q4hide',io)});
  const cp=$('p_cp');if(cp){const f=cp.closest('.fields'),g=f&&f.previousElementSibling;[f,(g&&g.classList.contains('grp'))?g:null,$('payPros')].forEach(e=>{if(e)e.classList.toggle('q4hide',io)})}
  const h=$('pl11Tag');if(h&&io)h.textContent='فقط ایمپلنت — پروتز در جای دیگر انجام می‌شود؛ بخش‌های پروتز و نقد/چک پروتز در این طرح خاموش است.'}catch(e){}}

/* fill defaults on plans that are not confirmed yet */
const M11_OVD = num(SEC.ovd.def), M11_UNC = 500000, M11_UX = ['imp', 'aox', 'ovd'];
const m11P = (k, d) => { try { return num(((SET.prices || {})[k] || {}).price) || d } catch (e) { return d } };
const m11Open = r => !!r && !['confirmed', 'modified'].includes(r.status);
function preparePlanFormDefaults(r) { if (!m11Open(r)) return; r.pay = r.pay || {};
  if (r.pay.unc === undefined || r.pay.unc === '') r.pay.unc = m11P('arc_unc', M11_UNC);
  [r.s].concat(r.sx || []).forEach(S => { const o = S && S.ovd; if (o && !num(o.price)) o.price = fmtInput(m11P('ovd', M11_OVD)) });
  if (ROLE === 'consultant' && r.brand === 'ref' && r.pay.blater === undefined) { r.pay.blater = 1; r.pay.plater = (r.alt && r.alt.mode !== 'none') ? 1 : 0 } }
/* uncover in the surgery part of every implant row */
const m11Unc = (r, x) => { try { if (!r || !r.pay || !M11_UX.includes(x.id)) return 0; const u = num(r.pay.unc); if (!u) return 0; const s = r.s && r.s[x.id]; return s ? qty(s, x) * u : 0 } catch (e) { return 0 } };
function addUncoveringCharge(r, x, o) { try { const v = m11Unc(r, x); if (v) { if (x.price === 'brandUnit' || x.price === 'implantBrand') BRANDS.forEach(b => o.brand[b.k] = (o.brand[b.k] || 0) + v); else o.flat = (o.flat || 0) + v } } catch (e) { } }
const m11UncTxt = (r, x) => { const v = m11Unc(r, x); return v ? `آنکاوری (پارت جراحی): ${fa(qty(r.s[x.id], x))} × ${fa(num(r.pay.unc))} = ${fa(v)}` : '' };
function addUncoveringPriceLine(r, x, L) { try { const t = m11UncTxt(r, x); if (t && Array.isArray(L)) L.unshift({ t, c: '#444', s: 16 }) } catch (e) { } return L }
