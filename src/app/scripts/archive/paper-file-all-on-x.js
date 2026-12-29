/* ---------- paper files — «All on X» and «اوردنچر» get the tooth chart with brand + size per base (same window as «پایه ایمپلنت») and two prices: implants (per brand group, like «پایه ایمپلنت») + prosthesis (All on X: per base; overdenture: per jaw). The implants travel as a hidden companion «پایه ایمپلنت» line (id = parent id + 'x'), so stock, implant sessions and doctors' shares work as before. Under the patient details: «کامل / فقط ایمپلنت / فقط پروتز» with the rules of the main form. ---------- */
const ALL_ON_X_OVERDENTURE_KINDS = { aox: 1, ovd: 1 };
const TREATMENT_SCOPE_LABELS = { '': 'کامل (ایمپلنت و پروتز)', i: 'فقط ایمپلنت', p: 'فقط پروتز (ایمپلنت در جای دیگر)' };
const IMPLANT_ONLY_HIDDEN_KINDS = { pros: 1, crw: 1, tmp: 1, esx: 1, dnt: 1 };   /* «فقط ایمپلنت»: no prosthesis work */
const PROSTHESIS_ONLY_HIDDEN_KINDS = { ext: 1, ext2: 1, ext3: 1, imp: 1, gbr1: 1, gbr2: 1, gbr3: 1, gbr4: 1, sino1: 1, sino2: 1, sinc1: 1, sinc2: 1, alv1: 1, alv2: 1, alv3: 1, hard1: 1, hard2: 1, hard3: 1, tn1: 1, tn2: 1, tn3: 1, sgd: 1, sub: 1, vip: 1, ram: 1, unc: 1, fgg: 1, reimp: 1 }; /* «فقط پروتز»: no surgery */
const IMPLANT_ONLY_STAGES = ['sut', 'unc', 'impw'], PROSTHESIS_ONLY_HIDDEN_STAGES = ['sut', 'unc', 'impw'];
const buildCompanionImplantLineId = p => String(p.id).slice(0, 30) + 'x';
const getPaperFileTreatmentScope = () => (paperFile && paperFile.only) || '';
const countAllOnXOverdentureUnits = l => !l.teeth || !l.teeth.length ? parseNumber(l.n) : l.k === 'ovd' ? (new Set(l.teeth.map(t => t.slice(0, 1))).size || 1) : l.teeth.length;
const calcCompanionImplantAmount = l => getPaperFileTreatmentScope() === 'p' ? 0 : calcImplantLineAmount(Object.assign({}, l, { k: 'imp' }));
/* keep the companions in step with their parent (same teeth / imp / gp objects) */
function syncAllOnXOverdentureLines() { if (!paperFile) return; const S = paperFile, only = getPaperFileTreatmentScope();
  S.lines = S.lines.filter(l => !(l.ax && !S.lines.some(p => p.id === l.ax && ALL_ON_X_OVERDENTURE_KINDS[p.k])));
  for (const p of S.lines.filter(l => ALL_ON_X_OVERDENTURE_KINDS[l.k])) { p.imp = p.imp || {}; p.gp = p.gp || {};
    if (p.teeth && p.teeth.length) p.n = countAllOnXOverdentureUnits(p);
    if (only === 'i') { if (!p.m2i) { p.pp = parseNumber(p.price); p.m2i = 1 } p.price = 0 } else if (p.m2i) { p.price = p.pp || PAPER_TREATMENT_BY_KEY[p.k].p(p) || 0; delete p.pp; delete p.m2i }
    let c = S.lines.find(l => l.ax === p.id);
    if (only === 'p' || !p.teeth || !p.teeth.length) { if (c) S.lines = S.lines.filter(l => l !== c); continue }
    if (!c) { c = { id: buildCompanionImplantLineId(p), k: 'imp', ax: p.id, ri: 0, txt: '', b: '' }; S.lines.push(c) }
    Object.assign(c, { day: p.day, dayJ: p.dayJ, doc: p.doc, sut: p.sut, teeth: p.teeth, imp: p.imp, gp: p.gp, idg: p.idg, fp: p.fp, n: p.teeth.length, price: 0 }); } }
/* opening: the companions stay out while «پایه ایمپلنت» sessions are joined, then they are folded into their parent */
function companionImplantLines(j) { const a = j && j.data && j.data.arc;
  if (!(a && a.v6 && Array.isArray(a.lines))) return [];
  const P = a.lines.filter(l => ALL_ON_X_OVERDENTURE_KINDS[l.k]).map(l => buildCompanionImplantLineId(l));
  return a.lines.filter(l => l.k === 'imp' && P.includes(String(l.id).replace(/-(ir|ko|it|sw|rt|g\d+|xx|k\d{1,2})$/, ''))) }
function foldCompanionImplants(S, j, comp) {
  try { const a = j && j.data && j.data.arc; S.only = (a && ['i', 'p'].includes(a.only)) ? a.only : '';
    for (const p of S.lines.filter(l => ALL_ON_X_OVERDENTURE_KINDS[l.k])) { p.imp = p.imp || {}; p.gp = p.gp || {}; const cid = buildCompanionImplantLineId(p);
      const C = comp.filter(l => String(l.id).replace(/-(ir|ko|it|sw|rt|g\d+|xx|k\d{1,2})$/, '') === cid);
      for (const c of C) { const kind = /-k\d{1,2}$/.test(c.id), gs = [...new Set((c.teeth || []).map(t => ((c.imp || {})[t] || {}).b).filter(Boolean).map(getCatalogBrandGroup))], g = !kind ? getStoredLineGroup(c, C) : gs.length === 1 ? gs[0] : '';/* -k1, -k2: the lines of All on X are by kind, not by group */
        (c.teeth || []).forEach(t => { if (!p.teeth.includes(t)) p.teeth.push(t); const m = (c.imp || {})[t]; if (m && m.b) p.imp[t] = { b: m.b, d: m.d || '', l: m.l || '', ...(kind ? {} : { g }) } });
        if (g) { p.gp[g] = parseNumber(c.price); if (String(c.id) === cid) p.idg = g } if (c.fp != null && c.fp !== '') p.fp = parseNumber(c.fp);
        (c.teeth || []).forEach(t => { const m = (c.imp || {})[t]; if (m && m.f && p.imp[t]) p.imp[t].f = 1 }); } }
  } catch (e) {} }

/* one All on X / overdenture session */
function updateAllOnXOverdentureTotals() { if (!paperFile) return; for (const l of paperFile.lines.filter(x => ALL_ON_X_OVERDENTURE_KINDS[x.k])) { const o = getPaperFileTreatmentScope(), i = calcCompanionImplantAmount(l), p = o === 'i' ? 0 : calcPaperLineAmount(l);
  const s = (k, v) => { const e = document.querySelector(`[data-${k}="${l.id}"]`); if (e) e.textContent = formatNumber(v) }; s('m2ia', i); s('m2pa', p); s('m2ta', i + p) } }
__onReady(()=>{document.addEventListener('input', () => { try { if (paperFile && !$('viewArc6').hidden) updateAllOnXOverdentureTotals() } catch (e) {} });
/* teeth: brand + size window (not for «فقط پروتز»), chips of the kind */
window.addEventListener('click', e => { const t = e.target && e.target.closest && e.target.closest('button'); if (!t || !paperFile) return; const d = t.dataset;
  if (d.m2only !== undefined) { e.preventDefault(); paperFile.only = d.m2only; paperFile.dirty = true; syncAllOnXOverdentureLines(); const sc = window.scrollY; renderPaperFileEditor(); window.scrollTo(0, sc); return }
  if (d.a6t || d.arbt) { const l = findPaperLine(d.l); if (!l || !ALL_ON_X_OVERDENTURE_KINDS[l.k]) return; if (getPaperFileTreatmentScope() === 'p') { if (d.arbt) { e.preventDefault(); e.stopImmediatePropagation() } return } e.preventDefault(); e.stopImmediatePropagation(); openImplantPicker(l, d.a6t || d.arbt) } }, true);});
/* save: rules of the kind; every base has brand and size (unless «فقط پروتز») */
function allOnXOverdentureLinesOk() { try { syncAllOnXOverdentureLines(); const S = paperFile, o = getPaperFileTreatmentScope(), m = $('a6Msg'), err = (t, sel) => { m.className = 'msg err'; m.textContent = t; const n = sel && document.querySelector(sel); if (n) n.scrollIntoView({ behavior: 'smooth', block: 'center' }); return false };
    if (o) { const N = o === 'i' ? IMPLANT_ONLY_HIDDEN_KINDS : PROSTHESIS_ONLY_HIDDEN_KINDS, bad = S.lines.filter(l => !l.ax && N[l.k]); if (bad.length) return err(TREATMENT_SCOPE_LABELS[o] + ': «' + getPaperLineLabel(bad[0]) + '» در این نوع درمان نیست؛ آن را حذف کنید یا نوع درمان را عوض کنید.', `.a6l[data-l="${bad[0].id}"]`) }
    for (const l of S.lines.filter(x => ALL_ON_X_OVERDENTURE_KINDS[x.k])) { if (!l.teeth.length && !parseNumber(l.n)) return err(getPaperLineLabel(l) + ': دندان‌های پایه را بزنید.', `.a6l[data-l="${l.id}"]`);
      if (o !== 'p') { const miss = listTeethMissingImplantDetails(l); if (miss.length) return err(getPaperLineLabel(l) + ': برای پایه‌ی ' + toothTxt(miss) + ' برند، قطر و طول را انتخاب کنید (روی دندان بزنید).', `[data-arbt="${miss[0]}"][data-l="${l.id}"]`) } } } catch (e) {}
  return true }
/* an All on X / overdenture session: base chips, implant tariffs per brand group, totals */
function showAllOnXOverdentureSession(h, l) { if (!l || !ALL_ON_X_OVERDENTURE_KINDS[l.k]) return h; try {
  const o = getPaperFileTreatmentScope(), money = canSeePaperMoney(), G = groupTeethByBrandGroup(l), miss = o === 'p' ? [] : listTeethMissingImplantDetails(l), u = countAllOnXOverdentureUnits(l), uL = l.k === 'aox' ? 'پایه' : 'فک';
  h = h.replace(/<p class="note a6tn">[\s\S]*?<\/p>/, `<p class="note a6tn">${l.teeth.length ? 'پایه‌ها: ' + esc(toothTxt(l.teeth)) + ' · ' + formatNumber(l.teeth.length) + ' ایمپلنت' + (l.k === 'ovd' ? ' · ' + formatNumber(u) + ' فک' : '') : 'دندان‌های پایه را بزنید'}</p>`);
  const chips = l.teeth.length && o !== 'p' ? `<div class="arbl">${l.teeth.map(t => { const m = (l.imp || {})[t] || {}, ok = m.b && m.d && m.l; return `<button type="button" class="arbc${ok ? '' : ' bad'}" data-arbt="${t}" data-l="${l.id}"><b>${esc(toothTxt([t]))}</b> ${ok ? esc(m.b) + ' · ' + toPersianDigits(String(m.d)) + '×' + toPersianDigits(String(m.l)) : 'برند و سایز را بزنید'}</button>` }).join('')}</div>${miss.length ? '<p class="note arbm">برای ' + formatNumber(miss.length) + ' پایه برند و سایز ثبت نشده؛ روی آن بزنید.</p>' : ''}` : '';
  const ip = money && o !== 'p' ? Object.keys(G).filter(Boolean).sort(compareBrandGroups).map(g => { const p = getImplantLineTariff(l, g), d = getDefaultImplantTariff(g); return `<label class="f">تعرفه‌ی ایمپلنت ${esc(getBrandGroupName(g))} (هر عدد، تومان)<input data-arbgp="${g}" data-l="${l.id}" inputmode="numeric" class="price" value="${esc(fmtInput(String(p)))}"><small class="a6def">${formatNumber(G[g].length)} عدد = <b data-arbga="${l.id}-${g}">${formatNumber(G[g].length * p)}</b>${p !== d ? ' · پیش‌فرض ' + formatNumber(d) + ' <button type="button" class="lnk" data-arbdef="' + g + '" data-l="' + l.id + '">برگرداندن</button>' : ''}</small></label>` }).join('') : '';
  if (o === 'i') h = h.replace(/<label class="f">تعرفه‌ی هر واحد \(تومان\)[\s\S]*?<\/b><\/div>/, '');
  else h = h.replace('تعرفه‌ی هر واحد (تومان)', 'تعرفه‌ی پروتز هر ' + uL + ' (تومان)').replace(/(<div class="a6amt"><span>)مبلغ(<\/span>)/, '$1پروتز (' + formatNumber(u) + ' ' + uL + ')$2');
  const tot = money ? `<div class="m2tot"><span>ایمپلنت‌ها <b data-m2ia="${l.id}">${formatNumber(calcCompanionImplantAmount(l))}</b></span><span>پروتز <b data-m2pa="${l.id}">${formatNumber(o === 'i' ? 0 : calcPaperLineAmount(l))}</b></span><span>مبلغ این جلسه <b data-m2ta="${l.id}">${formatNumber(calcCompanionImplantAmount(l) + (o === 'i' ? 0 : calcPaperLineAmount(l)))}</b></span></div>` : '';
  h = h.replace('<div class="a6sut">', `${chips}${ip ? '<div class="arbp">' + ip + '</div>' : ''}${tot}<div class="a6sut">`);
  } catch (e) {} return h }
/* the session «only» flag and the All on X / overdenture lines (teeth, implants, units, price) */
function addPaperFileAllOnXLines(action, payload) {
  try { if (action === 'fxArc' && payload && payload.arc && payload.arc.v6 && paperFile) { payload.arc.only = getPaperFileTreatmentScope();
    payload.arc.lines = (payload.arc.lines || []).map(x => { const l = ALL_ON_X_OVERDENTURE_KINDS[x.k] && paperFile.lines.find(y => y.id === x.id); if (!l) return x;
      return Object.assign({}, x, { teeth: l.teeth.slice(), imp: Object.fromEntries(l.teeth.map(t => { const m = (l.imp || {})[t] || {}; return [t, Object.assign({ b: m.b || '', d: m.d || '', l: m.l || '' }, m.f ? { f: 1 } : {})] })), jn: countAllOnXOverdentureUnits(l), price: getPaperFileTreatmentScope() === 'i' ? 0 : x.price }) }) } } catch (e) {} }
