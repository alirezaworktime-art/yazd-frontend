
/* ---------- m34 (owner, 2026-11-16): paper files — «پایه ایمپلنت»: «جدید / کاشت مجدد اول / کاشت مجدد دوم» are three independent tabs of one session
   (each tab = its own line: teeth, brand/size, tariff, date, doctor); a new tab takes date and doctor from the tab it was opened from.
   Lines of one session share l.grp (kept on the server). ---------- */
const getImplantGroupKey = l => l.grp || l.id;
const listImplantGroupLines = l => paperFile.lines.filter(x => x.k === 'imp' && !x.ax && getImplantGroupKey(x) === getImplantGroupKey(l));
let activeImplantTabs = {}; /* active tab per group */
const getActiveImplantTab = l => { const g = getImplantGroupKey(l), sib = listImplantGroupLines(l); let a = activeImplantTabs[g]; if (a == null || !sib.some(x => (+x.ri || 0) === a)) a = +(sib[0] || l).ri || 0; return a };
function showImplantSessionTabs(h, l) { if (!l || l.k !== 'imp' || l.ax || !paperFile) return h;
  try { const sib = listImplantGroupLines(l), act = getActiveImplantTab(l), mine = +l.ri || 0;
    const cnt = v => { const x = sib.find(s => (+s.ri || 0) === v); return x && x.teeth && x.teeth.length ? ' (' + formatNumber(x.teeth.length) + ')' : '' };
    h = h.replace(/(<button type="button" class="chip" role="radio" data-a13ri="(\d)" data-l="[^"]*" aria-pressed=")(true|false)(" aria-checked=")(true|false)(">)([^<]*)(<\/button>)/g,
      (m, a, v, p1, b, p2, c, t, e) => (a + (+v === act) + b + (+v === act) + c + t + cnt(+v) + e).replace('data-a13ri=', 'data-m34ri='));
    h = h.replace('<div class="a13ri"><span>این جلسه</span>', '<div class="a13ri"><span>این جلسه (هر کدام جدا)</span>');
    { const gs = [...new Set(paperFile.lines.filter(x => x.k === 'imp' && !x.ax).map(getImplantGroupKey))], gi = gs.indexOf(getImplantGroupKey(l));
      h = h.replace(/<div class="a6lh"><b>[^<]*<\/b>/, '<div class="a6lh"><b>' + (gs.length > 1 ? 'جلسه‌ی ' + formatNumber(gi + 1) : 'جلسه') + ' · ' + esc(PAPER_IMPLANT_ROUND_LABELS[mine] || '') + '</b>');
      if (sib.length > 1) h = h.replace(/(data-a6del="[^"]*">)حذف این جلسه(<\/button>)/, '$1حذف «' + esc(PAPER_IMPLANT_ROUND_LABELS[mine] || '') + '»$2') }
    if (mine !== act) h = h.replace(/^(\s*)<div class="a6l/, '$1<div hidden class="m34off a6l'); } catch (e) {}
  return h }

__onReady(()=>{window.addEventListener('click', e => { const t = e.target && e.target.closest && e.target.closest('[data-m34ri]'); if (!t || !paperFile) return; const l = findPaperLine(t.dataset.l); if (!l || l.k !== 'imp') return;
  e.preventDefault(); e.stopImmediatePropagation(); const v = +t.dataset.m34ri, g = getImplantGroupKey(l), sib = listImplantGroupLines(l);
  let x = sib.find(s => (+s.ri || 0) === v);
  if (!x) { const cur = sib.find(s => (+s.ri || 0) === getActiveImplantTab(l)) || l;
    if (sib.length === 1 && !(cur.teeth || []).length) { cur.ri = v; x = cur }   /* an empty session just changes its kind */
    else { x = addPaperLine('imp'); paperFile.lines.splice(paperFile.lines.indexOf(x), 1); paperFile.lines.splice(paperFile.lines.indexOf(sib[sib.length - 1]) + 1, 0, x);
      Object.assign(x, { ri: v, grp: g, day: cur.day || '', dayJ: cur.dayJ || '', doc: cur.doc || '', teeth: [], imp: {}, n: 0, b: '' }); x.price = v ? 0 : (PAPER_TREATMENT_BY_KEY.imp.p(x) || 0);
      if (!l.grp) sib.forEach(s => { s.grp = g }) } }
  activeImplantTabs[g] = v; paperFile.dirty = true; const sc = window.scrollY; renderPaperFileEditor(); window.scrollTo(0, sc); try { updatePaperMoneyTotals() } catch (x2) {} }, true);});
/* save: an empty tab next to a filled one is dropped; the error for an empty tab opens that tab */
function dropEmptyImplantTabs() { try { if (paperFile) { const G = {}; paperFile.lines.filter(x => x.k === 'imp' && !x.ax).forEach(x => (G[getImplantGroupKey(x)] = G[getImplantGroupKey(x)] || []).push(x));
    for (const g of Object.keys(G)) { const L = G[g]; if (L.length > 1 && L.some(x => (x.teeth || []).length)) { const drop = L.filter(x => !(x.teeth || []).length); if (drop.length) { paperFile.lines = paperFile.lines.filter(x => !drop.includes(x)); if (drop.some(x => (+x.ri || 0) === activeImplantTabs[g])) delete activeImplantTabs[g] } }
      const empty = (G[g] || []).find(x => paperFile.lines.includes(x) && !(x.teeth || []).length); if (empty) activeImplantTabs[g] = +empty.ri || 0 }
    renderPaperFileEditor() } } catch (e) {} }

/* every line keeps its group on the way to the server */
function addPaperFileImplantGroups(action, payload) { try { if (action === 'fxArc' && payload && payload.arc && payload.arc.v6 && paperFile) (payload.arc.lines || []).forEach(x => { if (x.k !== 'imp') return; const l = paperFile.lines.find(y => y.id === x.id); if (l && l.grp) x.grp = l.grp }) } catch (e) {} }

