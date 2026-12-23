/* fill defaults on plans that are not confirmed yet */
const M11_OVD = num(SEC.ovd.def), M11_UNC = 500000, M11_UX = ['imp', 'aox', 'ovd'];
const m11P = (k, d) => { try { return num(((SET.prices || {})[k] || {}).price) || d } catch (e) { return d } };
const m11Open = r => !!r && !['confirmed', 'modified'].includes(r.status);
function preparePlanFormDefaults(r) { if (!m11Open(r)) return; r.pay = r.pay || {};
  if (r.pay.unc === undefined || r.pay.unc === '') r.pay.unc = m11P('arc_unc', M11_UNC);
  [r.s].concat(r.sx || []).forEach(S => { const o = S && S.ovd; if (o && !num(o.price)) o.price = fmtInput(m11P('ovd', M11_OVD)) });
  if (ROLE === 'consultant' && r.brand === 'ref' && r.pay.blater === undefined) { r.pay.blater = 1; r.pay.plater = (r.alt && r.alt.mode !== 'none') ? 1 : 0 } }
let M11_SHOW = false;
/* uncover in the surgery part of every implant row */
const m11Unc = (r, x) => { try { if (!r || !r.pay || !M11_UX.includes(x.id)) return 0; const u = num(r.pay.unc); if (!u) return 0; const s = r.s && r.s[x.id]; return s ? qty(s, x) * u : 0 } catch (e) { return 0 } };
/* a brand line «count × tariff = total» names the uncovering when the total holds it, so the line adds up */
const m11UncAdd = (r, x) => m11Unc(r, x) ? ' + آنکاوری' : '';
function addUncoveringCharge(r, x, o) { try { const v = m11Unc(r, x); if (v) { if (x.price === 'brandUnit' || x.price === 'implantBrand') BRANDS.forEach(b => o.brand[b.k] = (o.brand[b.k] || 0) + v); else o.flat = (o.flat || 0) + v } } catch (e) { } }
const m11UncTxt = (r, x) => { const v = m11Unc(r, x); return v ? `آنکاوری (پارت جراحی): ${fa(qty(r.s[x.id], x))} × ${fa(num(r.pay.unc))} = ${fa(v)}` : '' };
function addUncoveringPriceLine(r, x, L) { try { const t = m11UncTxt(r, x); if (t && Array.isArray(L)) L.unshift({ t, c: '#444', s: 16 }) } catch (e) { } return L }

/* consultant — only the chosen treatments */
/* the button of the unchosen treatments in the bar below the form. Here (not in a later script) because a plan restored on reload is drawn before
   the later scripts run */
function mountConsultantMoreButton(){const b=$('m11More'),bar=document.querySelector('#formBar .btns');let x=$('m48BarMore');
  if(!b||ROLE!=='consultant'||(typeof SURG!=='undefined'&&SURG)){if(x)x.remove();return}
  const bt=b.querySelector('button');if(bt){bt.className='m48more';bt.dataset.on=M11_SHOW?'1':'0'}
  if(!bar)return;if(!x){bar.insertAdjacentHTML('afterbegin','<button class="btn" id="m48BarMore" type="button" data-m11more="1"></button>');x=$('m48BarMore')}
  x.textContent=M11_SHOW?'پنهان کردن انتخاب‌نشده‌ها':'درمان‌های انتخاب‌نشده'}
/* mountConsultantMoreButton runs after every call, also after an early exit */
function updateConsultantSectionVisibility(init) { vis: { if (ROLE !== 'consultant' || SURG || !F) break vis; const S = AS(), pv = { s: S, brand: 'ko', pay: {} }; const cards = [...document.querySelectorAll('#viewForm [data-sec]')]; if (!cards.length) break vis;
  const used = c => { try { return !!rowUsed(pv, SEC[c.dataset.sec]) } catch (e) { return true } };
  if (init) cards.forEach(c => c.classList.toggle('m11hide', !used(c)));
  else cards.forEach(c => { if (used(c)) c.classList.remove('m11hide') });
  const hid = cards.filter(c => c.classList.contains('m11hide')), any = cards.some(used);
  if (!any) { cards.forEach(c => c.classList.remove('m11hide')); const b0 = $('m11More'); if (b0) b0.remove(); break vis }
  const last = cards[cards.length - 1]; let b = $('m11More');
  if (!hid.length && !M11_SHOW) { if (b) b.remove(); break vis }
  if (!b) { last.insertAdjacentHTML('afterend', '<div class="btns" id="m11More"><button type="button" class="btn sm ghost" data-m11more="1"></button></div>'); b = $('m11More') }
  document.querySelectorAll('#viewForm .m11hide').forEach(c => c.classList.toggle('m11show', M11_SHOW));
  b.querySelector('button').textContent = M11_SHOW ? 'پنهان کردن درمان‌های انتخاب نشده' : 'درمان‌های انتخاب نشده در طرح درمان' }
  try { mountConsultantMoreButton() } catch (e) { } }
__onReady(()=>{document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-m11more]'); if (!t) return; e.preventDefault(); M11_SHOW = !M11_SHOW; updateConsultantSectionVisibility(false) });});
/* consultant — «کامل / فقط پایه ایمپلنت / فقط پروتز» */
function m11Mode() { if (ROLE !== 'consultant' || SURG || !F || !F.h) { const x = $('m11Mode'); if (x) x.remove(); return } let w = $('m11Mode'); const sn = $('staffNote');
  if (!w) { if (!sn) return; sn.insertAdjacentHTML('afterend', '<div class="chips m11mode" id="m11Mode"></div>'); w = $('m11Mode') }
  const m = F.h.iOnly ? 'i' : F.h.pOnly ? 'p' : '';
  w.innerHTML = '<span class="sgh">نوع درمان:</span>' + [['', 'کامل (ایمپلنت + پروتز)'], ['i', 'فقط پایه ایمپلنت'], ['p', 'فقط پروتز']].map(([k, l]) => `<button type="button" class="chip" data-m11m="${k}" aria-pressed="${k === m}">${l}</button>`).join('') }
__onReady(()=>{document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-m11m]'); if (!t || !F || !F.h || ROLE !== 'consultant') return; e.preventDefault(); const m = t.dataset.m11m;
  F.h.iOnly = m === 'i' ? 1 : 0; F.h.pOnly = m === 'p' ? 1 : 0; if (m) F.h.oOnly = 0; touch(); try { markSurgeryOrProsthesisOnlyForm() } catch (x) { } recalc(); m11Mode(); try { pSumRender() } catch (x) { } });});

/* All on X → only Italian or Korean: these brand groups are disabled */
const m11Aox = S => { try { const s = S && S.aox; return !!(s && (qty(s, SEC.aox) || chipSel(s))) } catch (e) { return false } };
const M11_NB = ['ir', 'sw', 'rt'];
/* the title of a brand not allowed for All on X (here for the same reason) */
const M57_AT = 'برای All on X فقط برند ایتالیایی یا کره‌ای';
const m57Tit = root => { try { (root || document).querySelectorAll('.m11off').forEach(b => { if (b.title) b.title = M57_AT }) } catch (e) { } };
/* m57Tit runs after every call, also after an early exit */
function updateConsultantBrandTotals() { br: { if (!['consultant', 'staff'].includes(ROLE) || SURG || !F) break br; const bt = $('brandTotals'); if (!bt) break br; const on = m11Aox(AS());
  M11_NB.forEach(k => bt.querySelectorAll(`[data-brand="${k}"]`).forEach(b => { b.disabled = on; b.classList.toggle('m11off', on); if (on) b.title = 'برای All on X فقط برند ایتالیایی'; else b.removeAttribute('title') })) }
  try { m57Tit($('brandTotals')) } catch (e) { } }
/* after a calculation: brand buttons, hidden sections, and the uncovering line under the implant sections */
function refreshConsultantTotalsAndSections() { try { updateConsultantBrandTotals(); updateConsultantSectionVisibility(false);
  if (!SURG && F) M11_UX.forEach(id => { const el = document.getElementById('calc_' + id); if (!el) return; el.querySelectorAll('.m11unc').forEach(z => z.remove()); const t = m11UncTxt({ s: AS(), pay: F.pay }, SEC[id]); if (t) el.insertAdjacentHTML('beforeend', `<div class="m11unc">${esc(t)}</div>`) }) } catch (e) { } }
