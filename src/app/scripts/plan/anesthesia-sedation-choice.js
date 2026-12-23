/* (9) anesthesia / sedation: the chosen option's own tariff replaces the old single price */
function applyAnesthesiaTariff(r, x, o) { try { if (x && x.id === 'anes') { const s = r.s[x.id], it = (x.items || []).find(i => itemQty(s, i)); if (it) o.flat = parseNumber(s.ip[it.k]) } } catch (e) { } }

__onReady(()=>{document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-pl9an]'); if (!t) return; e.preventDefault(); const s = getActiveSections().anes; if (!s) return; const k = t.dataset.pl9an, was = !!s.isel[k + ':on'];
  Object.keys(s.isel).forEach(z => { if (/^(ga|sd):/.test(z)) delete s.isel[z] }); if (!was) s.isel[k + ':on'] = true; if (surgeryDay) surgeryDay.dirty = true; else markPlanChanged(); rerenderPlanSection('anes') }, true);});
/* anesthesia / sedation: the kind chips and a price for each */
function addAnesthesiaChoices(x, h) {
  try { if (x.id === 'anes') { const s = getActiveSections()[x.id]; const on = k => !!Object.keys(s.isel || {}).some(z => s.isel[z] && z.startsWith(k + ':'));
      const ch = `<div class="chips pl9an" role="group" aria-label="نوع">${x.items.map(it => `<button type="button" class="chip" data-pl9an="${it.k}" aria-pressed="${on(it.k)}">${it.l}</button>`).join('')}</div>`;
      const pr = surgeryDay ? '' : `<div class="fields">${x.items.map(it => `<label class="f">قیمت ${it.l}<input class="price" inputmode="numeric" data-ip="anes" data-ik="${it.k}" value="${esc(s.ip[it.k] || '')}"></label>`).join('')}</div>`;
      h = h.replace('</h2>', '</h2>' + ch); if (!surgeryDay) { h = h.replace(/<label class="f">قیمت<input id="pr_anes"[^>]*><\/label>/, m0 => (parseNumber(s.price) && !x.items.some(it => on(it.k))) ? m0 : ''); const i = h.lastIndexOf('<div class="calc" id="calc_anes">'); if (i >= 0) h = h.slice(0, i) + pr + h.slice(i) } } } catch (e) { }
  return h }
