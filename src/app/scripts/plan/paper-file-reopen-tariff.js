/* ---------- m16: paper files — editing never changes what was saved (owner, 2026-11-11): (1) «پایه ایمپلنت» sessions entered as separate rows (e.g. different tariffs on the same day) stay separate on reopening, and every row keeps its own saved tariff (before: rows of the same day + doctor were joined and one tariff of the brand group won → 6 × 30M); (2) All on X implants keep their saved tariff per base on reopening; a new or re-branded base takes the tariff of its kind ---------- */
const m16Pr = (p, t, ty) => { const s = p && p.tp && p.tp[t]; return s && s.ty === ty ? s.pr : m15Pr(ty) };
const m16Groups = (l, p) => { const o = {}; (l.teeth || []).forEach(t => { const ty = m15Ty(((l.imp || {})[t] || {}).b), pr = m16Pr(p, t, ty), k = ty + '|' + pr; (o[k] = o[k] || { ty, pr, T: [] }).T.push(t) }); return Object.values(o) };
/* (overdentureImplantsAmount now uses m16Groups: finance/layer.js) */
/* reopening: the saved tariff of every All on X base */
{ const _f = a6From; a6From = function (j) { const S = _f.apply(this, arguments); try { const a = j && j.data && j.data.arc; if (a && a.v6 && Array.isArray(a.lines)) S.lines.filter(l => l.k === 'aox').forEach(p => { const cid = m2Cid(p), tp = {};
  a.lines.filter(l => l.k === 'imp' && String(l.id).replace(/-(ir|ko|it|sw|rt|xx|k\d{1,2})$/, '') === cid).forEach(c => (c.teeth || []).forEach(t => { const m = (c.imp || {})[t] || {}; tp[t] = { ty: m15Ty(m.b), pr: num(c.price) } }));
  if (Object.keys(tp).length) p.tp = tp }) } catch (e) { } return S } }
/* save: one line per kind + tariff */
{ const _a = api; api = function (action, payload) { try { if (action === 'fxArc' && payload && payload.arc && payload.arc.v6 && A6) { const out = [];
  for (const x of payload.arc.lines || []) { const l = x.k === 'imp' && A6.lines.find(y => y.id === x.id), p = l && l.ax && A6.lines.find(y => y.id === l.ax && y.k === 'aox'); if (!p) { out.push(x); continue }
    m16Groups(l, p).forEach((g, i) => out.push(Object.assign({}, x, { id: String(x.id).slice(0, 32) + '-k' + (i + 1), teeth: g.T, n: g.T.length, price: m2Only() === 'p' ? 0 : g.pr, imp: Object.fromEntries(g.T.map(t => { const m = (l.imp || {})[t] || {}; return [t, Object.assign({ b: m.b || '', d: m.d || '', l: m.l || '' }, m.f ? { f: 1 } : {})] })) }))) }
  payload.arc.lines = out } } catch (e) { } return _a.apply(this, arguments) } }
/* table + session panel by kind and tariff */
const m16Rows = l => { const p = m15Par(l); if (l.k === 'imp' && l.ax && p) return m16Groups(l, p).map(g => { const pr = m2Only() === 'p' ? 0 : g.pr, br = [...new Set(g.T.map(t => ((l.imp || {})[t] || {}).b).filter(Boolean))]; return { lab: 'پایه ایمپلنت All on X — ' + M15_TY[g.ty] + (br.length ? ' (' + br.join('، ') + ')' : '') + ' — ' + toothTxt(g.T), n: g.T.length, p: pr, a: g.T.length * pr } }); return m15Rows(l) };
{ const _l = a6Line; a6Line = function (l) { let h = _l.apply(this, arguments); if (!l || l.k !== 'aox' || m2Only() === 'p') return h; try { const G = m16Groups(l, l);
  const rows = G.length ? G.map(g => `<div class="a6def">${M15_TY[g.ty]}: ${fa(g.T.length)} × ${fa(g.pr)} = <b>${fa(g.T.length * g.pr)}</b>${l.tp && g.T.every(t => l.tp[t] && l.tp[t].ty === g.ty) && g.pr !== m15Pr(g.ty) ? ' <small>(تعرفه‌ی ثبت‌شده)</small>' : ''}</div>`).join('') : '<div class="a6def">پایه‌ها را بزنید</div>';
  h = h.replace(/(<div class="m15ty"><b>[^<]*<\/b>)[\s\S]*?(<small class="note">)/, '$1' + rows + '$2') } catch (e) { } return h } }
