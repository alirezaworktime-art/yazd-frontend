/* paper file, All on X: prosthesis = bases × the All on X tariff, implants = bases × the tariff of their kind (from the brand / system name) */
const M15_TY = { p: 'پلاس', z: 'زایگوما', t: 'تریگوئید', n: 'نازال' }, M15_SUF = { p: 'it', z: 'ir', t: 'ko', n: 'sw' };
const m15Ty = b => { const s = String(b || ''); return /zyg|زایگوما|زیگوما/i.test(s) ? 'z' : /pter|ptg|تریگو|پتریگو/i.test(s) ? 't' : /nasal|نازال/i.test(s) ? 'n' : 'p' };
const m15Pr = ty => { const pl = A6P('aox_cb') || arbDef('it'); return ty === 'z' ? (A6P('aox_z') || pl) : ty === 't' ? (A6P('aox_t') || pl) : ty === 'n' ? (A6P('aox_n') || pl) : pl };
const m15Par = l => { if (typeof A6 === 'undefined' || !A6 || !l || l.k !== 'imp') return null; const id = l.ax || l.id; return A6.lines.find(x => x.id === id && x.k === 'aox') || null };
const m15Groups = l => { const o = {}; (l.teeth || []).forEach(t => { const k = m15Ty(((l.imp || {})[t] || {}).b); (o[k] = o[k] || []).push(t) }); return o };
/* every All on X base keeps its saved tariff (m16Groups) */
function overdentureImplantsAmount (l) { try { const p = m15Par(l); if (!p) return null; if (m2Only() === 'p') return 0; return m16Groups(l, p).reduce((a, g) => a + g.T.length * g.pr, 0) } catch (e) { return null } }
/* save: the implants of an All on X session go as one line per kind, each at its tariff */
function splitPaperAllOnXLinesByKind(action, payload) { try { if (action === 'fxArc' && payload && payload.arc && payload.arc.v6 && A6) { const out = [];
  for (const x of payload.arc.lines || []) { const l = x.k === 'imp' && A6.lines.find(y => y.id === x.id), p = l && l.ax && A6.lines.find(y => y.id === l.ax && y.k === 'aox'); if (!p) { out.push(x); continue }
    const G = m15Groups(l); Object.keys(G).forEach(k => { const T = G[k]; out.push(Object.assign({}, x, { id: String(x.id).slice(0, 36) + '-' + M15_SUF[k], teeth: T, n: T.length, price: m2Only() === 'p' ? 0 : m15Pr(k), imp: Object.fromEntries(T.map(t => { const m = (l.imp || {})[t] || {}; return [t, Object.assign({ b: m.b || '', d: m.d || '', l: m.l || '' }, m.f ? { f: 1 } : {})] })) })) }) }
  payload.arc.lines = out } } catch (e) { } }

/* cost table */
const m15Rows = l => { const p = m15Par(l); if (l.k === 'imp' && l.ax && p) { const G = m15Groups(l); return Object.keys(G).map(k => { const T = G[k], pr = m2Only() === 'p' ? 0 : m15Pr(k), br = [...new Set(T.map(t => ((l.imp || {})[t] || {}).b).filter(Boolean))]; return { lab: 'پایه ایمپلنت All on X — ' + M15_TY[k] + (br.length ? ' (' + br.join('، ') + ')' : '') + ' — ' + toothTxt(T), n: T.length, p: pr, a: T.length * pr } }) }
  if (l.k === 'aox') return [{ lab: 'All on X · پروتز — ' + toothTxt(l.teeth || []), n: num(l.n), p: num(l.price), a: a8Base(l) }]; return a10Rows(l) };
/* the All on X session: the implant tariffs by kind instead of by brand group */
function showAllOnXTariffsByKind(h, l) { if (!l || l.k !== 'aox' || m2Only() === 'p') return h; try { const G = m15Groups(l);
  const sum = `<div class="m15ty"><b>ایمپلنت‌ها (پارت جراحی)</b>${Object.keys(G).length ? Object.keys(G).map(k => `<div class="a6def">${M15_TY[k]}: ${fa(G[k].length)} × ${fa(m15Pr(k))} = <b>${fa(G[k].length * m15Pr(k))}</b></div>`).join('') : '<div class="a6def">پایه‌ها را بزنید</div>'}<small class="note">نوع پایه از نام برند / سیستم شناخته می‌شود (زایگوما، تریگوئید، نازال؛ بقیه پلاس). تعرفه‌ها از تنظیمات «All on X · هر پایه …».</small></div>`;
  let first = true; h = h.replace(/<label class="f">تعرفه‌ی ایمپلنت [\s\S]*?<\/label>/g, () => { if (first) { first = false; return sum } return '' }); if (first) h = h.replace('<div class="a6amt">', sum + '<div class="a6amt">') } catch (e) { } return h }

/* ---------- m16: paper files — editing never changes what was saved (owner, 2026-11-11): (1) «پایه ایمپلنت» sessions entered as separate rows (e.g. different tariffs on the same day) stay separate on reopening, and every row keeps its own saved tariff (before: rows of the same day + doctor were joined and one tariff of the brand group won → 6 × 30M); (2) All on X implants keep their saved tariff per base on reopening; a new or re-branded base takes the tariff of its kind ---------- */
const m16Pr = (p, t, ty) => { const s = p && p.tp && p.tp[t]; return s && s.ty === ty ? s.pr : m15Pr(ty) };
const m16Groups = (l, p) => { const o = {}; (l.teeth || []).forEach(t => { const ty = m15Ty(((l.imp || {})[t] || {}).b), pr = m16Pr(p, t, ty), k = ty + '|' + pr; (o[k] = o[k] || { ty, pr, T: [] }).T.push(t) }); return Object.values(o) };
/* (overdentureImplantsAmount now uses m16Groups: finance/layer.js) */
/* reopening: the saved tariff of every All on X base */
function readSavedAllOnXTariffs(S, j) { try { const a = j && j.data && j.data.arc; if (a && a.v6 && Array.isArray(a.lines)) S.lines.filter(l => l.k === 'aox').forEach(p => { const cid = m2Cid(p), tp = {};
  a.lines.filter(l => l.k === 'imp' && String(l.id).replace(/-(ir|ko|it|sw|rt|xx|k\d{1,2})$/, '') === cid).forEach(c => (c.teeth || []).forEach(t => { const m = (c.imp || {})[t] || {}; tp[t] = { ty: m15Ty(m.b), pr: num(c.price) } }));
  if (Object.keys(tp).length) p.tp = tp }) } catch (e) { } }

/* save: one line per kind + tariff */
function splitPaperAllOnXLinesByTariff(action, payload) { try { if (action === 'fxArc' && payload && payload.arc && payload.arc.v6 && A6) { const out = [];
  for (const x of payload.arc.lines || []) { const l = x.k === 'imp' && A6.lines.find(y => y.id === x.id), p = l && l.ax && A6.lines.find(y => y.id === l.ax && y.k === 'aox'); if (!p) { out.push(x); continue }
    m16Groups(l, p).forEach((g, i) => out.push(Object.assign({}, x, { id: String(x.id).slice(0, 32) + '-k' + (i + 1), teeth: g.T, n: g.T.length, price: m2Only() === 'p' ? 0 : g.pr, imp: Object.fromEntries(g.T.map(t => { const m = (l.imp || {})[t] || {}; return [t, Object.assign({ b: m.b || '', d: m.d || '', l: m.l || '' }, m.f ? { f: 1 } : {})] })) }))) }
  payload.arc.lines = out } } catch (e) { } }

/* table + session panel by kind and tariff */
const m16Rows = l => { const p = m15Par(l); if (l.k === 'imp' && l.ax && p) return m16Groups(l, p).map(g => { const pr = m2Only() === 'p' ? 0 : g.pr, br = [...new Set(g.T.map(t => ((l.imp || {})[t] || {}).b).filter(Boolean))]; return { lab: 'پایه ایمپلنت All on X — ' + M15_TY[g.ty] + (br.length ? ' (' + br.join('، ') + ')' : '') + ' — ' + toothTxt(g.T), n: g.T.length, p: pr, a: g.T.length * pr } }); return m15Rows(l) };
function showSavedAllOnXTariffs(h, l) { if (!l || l.k !== 'aox' || m2Only() === 'p') return h; try { const G = m16Groups(l, l);
  const rows = G.length ? G.map(g => `<div class="a6def">${M15_TY[g.ty]}: ${fa(g.T.length)} × ${fa(g.pr)} = <b>${fa(g.T.length * g.pr)}</b>${l.tp && g.T.every(t => l.tp[t] && l.tp[t].ty === g.ty) && g.pr !== m15Pr(g.ty) ? ' <small>(تعرفه‌ی ثبت‌شده)</small>' : ''}</div>`).join('') : '<div class="a6def">پایه‌ها را بزنید</div>';
  h = h.replace(/(<div class="m15ty"><b>[^<]*<\/b>)[\s\S]*?(<small class="note">)/, '$1' + rows + '$2') } catch (e) { } return h }
