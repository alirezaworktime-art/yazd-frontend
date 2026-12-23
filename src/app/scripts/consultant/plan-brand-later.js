/* (4) brand later: a fifth choice in the treatment total */
const pl10BL = () => !!(F && F.pay && F.pay.blater && F.brand === 'ref');
function addPlanBrandButton() { const bt = $('brandTotals'); if (!bt || ROLE === 'doctor' || !bt.querySelector('[data-brand]') || !needBrand(F)) return; /* no brand to choose: no «later» choice (the «ارجاع به مشاور» card alone) */ if (!bt.querySelector('[data-pl10bl]')) bt.insertAdjacentHTML('beforeend', `<button type="button" class="tot ref pl10bl" data-pl10bl="1" aria-pressed="false"><small>برند</small><b>بیمار بعداً انتخاب می‌کند</b><small>روز درمان به پذیرش می‌گوید</small></button>`);
  const on = pl10BL(); bt.querySelector('[data-pl10bl]').setAttribute('aria-pressed', String(on)); const rf = bt.querySelector('[data-brand="ref"]'); if (rf && on) rf.setAttribute('aria-pressed', 'false') }
__onReady(()=>{document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-pl10bl],#brandTotals [data-brand]'); if (!t || !F || !F.pay) return; if (t.dataset.pl10bl) { e.preventDefault(); e.stopImmediatePropagation(); F.brand = 'ref'; F.pay.blater = 1; touch(); recalc(); return } F.pay.blater = 0 }, true);});
/* reception: a «brand later» plan first asks the brand; then the same collection sheet with that brand's amounts */
/* openPatientBrandSheet: base + m11 (8) (All on X: Iranian/Swiss chips off) + m57a (1) (title) */
function openPatientBrandSheet(snap) { const pv = PV(snap, 1), T = totals(pv), id = snap.id;
  const s = mkSheet('pl10BrSh', `<h3>برند ایمپلنت بیمار · ${esc((snap.h || {}).name || '')}</h3><p class="note">مشاور «بیمار بعداً انتخاب می‌کند» زده است. برندی را که بیمار می‌گوید بزنید؛ مبلغ و نقد و چک‌ها با همان شرایط مشاور حساب می‌شود.</p>
    <div class="brand-totals pl10brs">${brandsFor(PV(snap, 1)).map(b => { const r2 = Object.assign({}, snap, { brand: b.k }); return `<button type="button" class="tot" data-pl10br="${b.k}"><small>${b.n}</small><b>${fa(planTotal(r2))}</b><small>نقد: ${fa(cashFor(PV(r2, 1), T.surg[b.k], T.pros))}</small></button>` }).join('')}</div>
    <div class="msg" id="pl10BrMsg"></div><div class="btns"><button class="btn ghost" type="button" id="pl10BrX">بعداً</button></div>`); s.hidden = false;
  s.onclick = async ev => { const b = ev.target.closest('button'); if (!b) return; if (b.id === 'pl10BrX') { s.hidden = true; return } const k = b.dataset.pl10br; if (!k) return; const m = $('pl10BrMsg'), r2 = Object.assign({}, snap, { brand: k }), T2 = totals(PV(r2, 1));
    b.disabled = true; m.className = 'msg'; m.textContent = 'در حال ثبت…';
    try { await api('pl10Brand', { id, brand: k, total: planTotal(r2), parts: { S: T2.surg[k] || 0, P: T2.pros || 0 }, cash: pl10O3(r2) ? pl10Cash(r2, T2.surg[k] || 0, T2.pros || 0) : null }); s.hidden = true; toast('برند ثبت شد.'); const j = await api('get', { id }); openPostConfirm(fromDoc(id, j.data || {})) }
    catch (err) { m.className = 'msg err'; m.textContent = err.message; b.disabled = false } }
  try { const S = PV(snap, 1).s; if (m11Aox(S)) { const sh = $('pl10BrSh'); if (sh) M11_NB.forEach(k => sh.querySelectorAll(`[data-pl10br="${k}"]`).forEach(b => { b.disabled = true; b.classList.add('m11off'); b.title = 'برای All on X فقط برند ایتالیایی' })) } } catch (e) { }
  try { m57Tit($('pl10BrSh')) } catch (e) { } }
