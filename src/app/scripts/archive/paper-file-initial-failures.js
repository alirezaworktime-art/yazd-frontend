/* ---- «فیل اولیه» (owner 2026-11-10): per tooth, in the brand / size window of «پایه ایمپلنت», All on X and overdenture; its tariff is a box of the session (default = the brand tariff) ---- */
const m3F = (l, t) => !!(((l && l.imp) || {})[t] || {}).f;
const m3Nf = l => (l.teeth || []).filter(t => m3F(l, t)).length;
__onReady(()=>{document.addEventListener('pointerdown', e => { const b = e.target && e.target.closest && e.target.closest('[data-m3f]'); if (!b || !ARB.p) return; e.preventDefault(); ARB.p.f = b.dataset.m3f === '1'; b.closest('.chips').querySelectorAll('[data-m3f]').forEach(x => x.setAttribute('aria-pressed', String(x === b))) }, true);
document.addEventListener('keydown', e => { const b = e.target && e.target.closest && e.target.closest('[data-m3f]'); if (!b || !ARB.p || (e.key !== 'Enter' && e.key !== ' ')) return; e.preventDefault(); ARB.p.f = b.dataset.m3f === '1'; b.closest('.chips').querySelectorAll('[data-m3f]').forEach(x => x.setAttribute('aria-pressed', String(x === b))) }, true);});
/* tooth buttons say «فیل اولیه»; a tariff box for the failed ones (implant, All on X and overdenture sessions) */
function markInitialFailures(h, l) {
  if (!l || !(l.k === 'imp' || M2_AX[l.k])) return h; try {
  (l.teeth || []).filter(t => m3F(l, t)).forEach(t => { h = h.replace(new RegExp(`(<button type="button" class="arbc[^"]*" data-arbt="${t}" data-l="${l.id}">[\\s\\S]*?)</button>`), '$1 <i class="m3f">فیل اولیه</i></button>') });
  const nf = m3Nf(l); if (nf && a6Money0() && !(M2_AX[l.k] && m2Only() === 'p')) { const box = `<label class="f m3fp">تعرفه‌ی ایمپلنت فیل اولیه (هر عدد، تومان)<input data-m3fp="${l.id}" inputmode="numeric" class="price" placeholder="مثل تعرفه‌ی برند" value="${l.fp != null && l.fp !== '' ? (+l.fp === 0 ? '0' : esc(fmtInput(String(l.fp)))) : ''}"><small class="a6def">${fa(nf)} عدد فیل اولیه${l.fp != null && l.fp !== '' ? '' : ' — خالی = همان تعرفه‌ی برند'}</small></label>`;
    if (h.includes('<div class="a6amt"><span>مبلغ</span><b data-arbamt')) h = h.replace('<div class="a6amt"><span>مبلغ</span><b data-arbamt', box + '<div class="a6amt"><span>مبلغ</span><b data-arbamt'); else h = h.replace('<div class="m2tot">', box + '<div class="m2tot">') } } catch (e) {} return h }

__onReady(()=>{document.addEventListener('input', e => { const i = e.target; if (!i || !i.dataset || !i.dataset.m3fp || !A6) return; const l = a6L(i.dataset.m3fp); if (!l) return; const raw = toEn(i.value).replace(/[^\d]/g, ''); l.fp = raw === '' ? '' : Number(raw); i.value = raw === '' ? '' : +raw === 0 ? '0' : fmtInput(i.value); A6.dirty = true;
  try { syncAllOnXOverdentureLines() } catch (x) {} const a = document.querySelector(`[data-arbamt="${l.id}"]`); if (a) a.textContent = fa(arbAmt(l)); try { updateAllOnXOverdentureTotals() } catch (x) {} try { a6MoneyLite() } catch (x) {} });});
/* file box and PDF */
/* arbBr «فیل اولیه» (m3): merged into archive/arcb1-paper-archive-file-implant.js */
/* paper file: the failed-implant tariff (fp) goes with its line */
function addPaperFileFailedImplantTariff(action, payload) { try { if (action === 'fxArc' && payload && payload.arc && payload.arc.v6 && A6) payload.arc.lines = (payload.arc.lines || []).map(x => { const l = A6.lines.find(y => y.id === x.id); return l && l.fp != null && l.fp !== '' && m3Nf(l) ? Object.assign({}, x, { fp: l.fp }) : x }) } catch (e) {} }
