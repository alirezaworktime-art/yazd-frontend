/* ---------- m36 (owner, 2026-11-16): lab cartable by referral. New workbench of our own design: counter tiles + one card per order with the path of its steps
   and one clear next action; «کارهای من» for each person; finish + hand on to the next person; send back to reception; label 90×15 mm; new-work form for
   another clinic without required fields; photo kind of the work order; our own names for the lab menu. ---------- */
const M36 = { tile: '', q: '', stwt: {}, upk: '' };
const m36Fin = s => /ارسال\s*کار\s*نهایی/.test(String((s && s.dname) || ''));
function addLabStepAssignee(action, body) {
  try { if (action === 'labStart' && body && body.asg === undefined) { const s = document.getElementById('m36asg'), sh = document.getElementById('l2StSh'); if (s && sh && !sh.hidden && !s.closest('[hidden]')) body.asg = s.value } } catch (e) { } }
function rememberLabStepWaitTimes(action, body, opt, next) {
  const p = next(action, body, opt);
  if (action === 'labList' && p && p.then) p.then(j => { if (j && j.m36 && j.m36.stwt) M36.stwt = j.m36.stwt }).catch(() => { });
  return p }

/* ===== rows of the workbench ===== */
function labReferralWorkbenchRows() { const me = L2.me || {}, out = [];
  (LB.items || []).filter(x => ['new', 'recv', 'making', 'redo'].includes(x.st) && !(x.data || {}).del).forEach(x => { const S = (x.steps || []).slice().sort((a, b) => a.idx - b.idx), d = x.data || {};
    const cur = S.filter(s => !m36Fin(s) && (s.st === 'acc' || (s.st === 'pend' && isLabStepAvailable(S, s))));
    const state = x.st === 'new' || x.st === 'recv' ? 'new' : x.st === 'redo' ? 'redo' : (S.length && !cur.length ? 'ready' : (cur.some(s => s.st === 'pend' && !s.asg) ? 'ref' : 'hands'));
    const mine = me.id ? cur.filter(s => s.asg === me.id || s.acc_by === me.id) : [];
    out.push({ x, S, cur, state, mine, back: state === 'ref' && !!d.back && cur.some(s => s.id === d.back.sid && !s.asg), late: cur.some(s => { try { return isLabStepLate(x, s) } catch (e) { return false } }), dueLate: !!x.due && x.due < tDay() }) });
  const O = { ref: 0, redo: 1, new: 2, ready: 3, hands: 4 };
  return out.sort((a, b) => (b.back - a.back) || (O[a.state] - O[b.state]) || String(a.x.due || '9').localeCompare(String(b.x.due || '9')) || (a.x.no - b.x.no)) }
const M36_F = { new: r => r.state === 'new' || r.state === 'redo', ref: r => r.state === 'ref', hands: r => r.state === 'hands', back: r => r.back, ready: r => r.state === 'ready',
  mine: r => r.mine.length > 0, m_new: r => r.mine.some(s => s.st === 'pend'), m_do: r => r.mine.some(s => s.st === 'acc'), m_late: r => r.mine.some(s => { try { return isLabStepLate(r.x, s) } catch (e) { return false } }), all: () => true };
const M36_T = { new: ['کار تازه', 'هنوز دریافت و شروع نشده', 'lapis'], ref: ['منتظر ارجاع', 'باید بگویید کار پیش چه کسی برود', 'warn'], hands: ['در دست کارمندان', 'ارجاع شده و در حال انجام', 'accent'], back: ['برگشت خورده', 'کارمند با دلیل پس فرستاده', 'bad'], ready: ['آماده‌ی خروج', 'ساخت تمام شده؛ ارسال به کلینیک', 'ok'],
  mine: ['کارهای من', 'به خود شما ارجاع شده', 'accent'], m_new: ['تازه رسیده', 'هنوز شروع نکرده‌اید', 'lapis'], m_do: ['در حال انجام', 'شروع کرده‌اید', 'accent'], m_late: ['دیرکرد', 'از مهلت گذشته', 'bad'], all: ['همه', 'همه‌ی سفارش‌های باز', 'muted'] };
function renderLabWorkbenchStep(r, s) { const cur = r.cur.includes(s), back = r.back && (r.x.data.back || {}).sid === s.id;
  let c = 'w', t = 'در نوبت' + (s.asg_name ? ' · ' + s.asg_name : '');
  if (s.st === 'done') { c = 'd'; t = 'انجام شد' + (s.done_name && s.done_name !== 'سامانه' ? ' · ' + s.done_name : '') }
  else if (s.st === 'skip') { c = 'd'; t = 'رد شد' }
  else if (m36Fin(s)) { t = 'با پذیرش' }
  else if (back) { c = 'b'; t = 'برگشت خورده' }
  else if (cur && s.st === 'acc') { c = 'c'; t = 'در حال انجام · ' + (s.acc_name || s.asg_name || '') }
  else if (cur && s.asg) { c = 'c'; t = 'ارجاع به ' + (s.asg_name || '') }
  else if (cur) { c = 'n'; t = 'انجام‌دهنده تعیین نشده' }
  let out = ''; try { const o = typeof m27O === 'function' && !(s.st === 'done' || s.st === 'skip') ? m27O(r.x, s.id) : null; if (o) out = `<span class="pill wait m27o" title="${l6Esc(o.note || '')}">برون‌سپاری: ${l6Esc(o.co)}</span>` } catch (e) { }
  return `<div class="m36st m36st-${c}"><b>${fa(r.S.filter(t => (t.part || '') === (s.part || '')).indexOf(s) + 1)}. ${l6Esc(s.dname)}</b><span>${l6Esc(t)}</span>${out}</div>` }
function renderLabWorkbenchCard(r) { const x = r.x, d = x.data || {}, me = L2.me || {}, rec = l8Rec(), sup = l5Sup(), id = l6Esc(x.id), B = [], many = r.cur.length > 1, pl = s => { const q = s.part && (d.parts || []).find(v => v.p === s.part); return q ? q.label : '' }, sfx = s => many ? ' «' + l6Esc(s.dname) + (pl(s) ? ' · ' + l6Esc(pl(s)) : '') + '»' : '';
  if ((rec || !!(L2.me || {}).nw) && (r.state === 'new' || r.state === 'redo')) B.push(`<button type="button" class="btn m36b-lapis" data-l2start="${id}">${r.state === 'redo' && r.S.length ? 'شروع اصلاح' : 'دریافت و شروع کار'}</button>`);
  if (rec && r.state === 'ready') B.push(`<button type="button" class="btn m36b-ok" data-l2send="${id}">خروج و ارسال به کلینیک</button>`, `<button type="button" class="btn ghost" data-l2lbl="${id}">چاپ برچسب</button>`);
  r.cur.forEach(s => { const a = `data-lid="${id}" data-sid="${l6Esc(s.id)}"`, mP = me.id && s.st === 'pend' && s.asg === me.id, mA = me.id && s.st === 'acc' && s.acc_by === me.id;
    if (mP) B.push(`<button type="button" class="btn m36b-lapis" data-m36="acc" ${a}>شروع کار${sfx(s)}</button>`);
    if (mA) B.push(`<button type="button" class="btn m36b-ok" data-m36="done" ${a}>پایان و فرستادن به نفر بعد${sfx(s)}</button>`);
    if (mP || mA) B.push(`<button type="button" class="btn ghost m36b-bad" data-m36="back" ${a}>برگشت به پذیرش${sfx(s)}</button>`);
    if (rec && s.st === 'pend' && !s.asg) B.push(`<button type="button" class="btn m36b-warn" data-m36="ref" ${a}>${r.back ? 'ارجاع دوباره' : 'ارجاع به انجام‌دهنده'}${sfx(s)}</button>`);
    if (sup && !mP && !mA && s.asg && s.st === 'pend') B.push(`<button type="button" class="btn ghost" data-m36="accfor" ${a}>شروع به نام ${l6Esc(s.asg_name || '')}</button>`);
    if (sup && !mA && s.st === 'acc') B.push(`<button type="button" class="btn ghost" data-m36="done" ${a}>ثبت پایان${sfx(s)}</button>`);
    if (rec && s.asg && !mP && !mA) B.push(`<button type="button" class="btn ghost" data-m36="ref" ${a}>تغییر انجام‌دهنده${sfx(s)}</button>`) });
  try { if (canReturnLabStage(x)) B.push(`<button type="button" class="btn ghost m36b-bad" data-lb1="${id}">برگشت به مراحل قبلی</button>`) } catch (e) { }
  B.push(`<button type="button" class="btn ghost" data-l4open="${id}">برگه و فایل‌ها</button>`);
  if (rec) B.push(`<button type="button" class="btn ghost m36more" data-l6b="more" data-lid="${id}" data-sid="${l6Esc((r.cur[0] || {}).id || '')}" aria-label="کارهای بیشتر">بیشتر</button>`);
  const T = d.teeth || [], who = [d.acctName || d.clinic || '', x.doc || d.doc || ''].filter(Boolean).join(' · '), mineL = r.mine.length ? `<div class="m36mine">مرحله‌ی شما: <b>${r.mine.map(s => l6Esc(s.dname) + (pl(s) ? ' (' + l6Esc(pl(s)) + ')' : '')).join('، ')}</b>${r.mine.some(s => (l2Dept(s.dept).flags || {}).upload) ? ' · فایل لازم است' : ''}</div>` : '';
  const bk = r.back ? `<div class="m36bk"><b>برگشت از ${l6Esc(d.back.from || '')} (${l6Esc(d.back.dname || '')}):</b> ${l6Esc(d.back.text || '')}</div>` : (r.state === 'redo' && d.redoNote ? `<div class="m36bk"><b>برگشت از کلینیک:</b> ${l6Esc(d.redoNote)}</div>` : '');
  return `<article class="m36card${r.late || r.dueLate ? ' m36late' : ''}" data-m36card="${id}"><div class="m36hd"><div class="m36id"><b class="m36no tnum">#${l2No(x.no)}</b><div><div class="m36nm">${l6Esc(x.name)}${d.prio === 'urgent' ? ' <span class="pill bad">فوری</span>' : ''}${d.test ? ' <span class="pill wait">در حال تست</span>' : ''}</div>${(() => { try { const z = typeof labPausedProsthesisBadge === 'function' ? labPausedProsthesisBadge(d) : ''; return z ? '<div class="m23pzr">' + z + '</div>' : '' } catch (e) { return '' } })()}<div class="meta">${l6Esc(who || '—')}</div></div>
      ${T.length ? labToothCrossHtml(T) : ''}<div class="m36wt"><div>${l6Wt(x)}</div><div class="meta${r.dueLate ? ' late' : ''}">تحویل: ${l6Esc(jDay(x.due) || '—')}${d.box ? ' · جعبه ' + l6Esc(faD(d.box)) : ''}${d.shade ? ' · رنگ ' + l6Esc(d.shade) : ''}</div></div></div>
    <div class="m36acts">${B.join('')}</div></div>${mineL}${bk}${r.S.length ? [...new Set(r.S.map(s => s.part || ''))].map(pt => { const q = pt && (d.parts || []).find(v => v.p === pt); return `${q ? `<div class="m36pt"><small class="l6pt">${l6Esc(q.label)}</small> ${l6Esc(q.wt || '')}</div>` : ''}<div class="m36track">${r.S.filter(s => (s.part || '') === pt).map(s => renderLabWorkbenchStep(r, s)).join('')}</div>` }).join('') : (r.state === 'new' ? '<div class="meta">مرحله‌ها بعد از «دریافت و شروع کار» ساخته می‌شوند.</div>' : '')}</article>` }
/* the lab workbench: a plain employee sees only his own work, everybody else the referral workbench */
function buildLabWorkbenchHtml() { return isPlainLabEmployee() ? buildEmployeeCartableHtml() : buildReferralWorkbenchHtml() }
function buildReferralWorkbenchHtml() { const R = labReferralWorkbenchRows(), me = L2.me || {}, rec = l8Rec(), anyMine = R.some(M36_F.mine);
  const K = rec ? ['new', 'ref', 'hands', 'back', 'ready'].concat(anyMine ? ['mine'] : []) : ['m_new', 'm_do', 'm_late'];
  const n = k => R.filter(M36_F[k]).length;
  if (!K.includes(M36.tile) && M36.tile !== 'all') M36.tile = '';
  const tile = M36.tile || (rec ? (['ref', 'new', 'ready', 'hands'].find(k => n(k)) || 'ref') : 'mine_all');
  const q = toEn(String(M36.q || '').trim()).toLowerCase();
  const base = rec ? R : R.filter(M36_F.mine);
  let P = q ? R.filter(r => toEn([l2No(r.x.no), r.x.no, r.x.name, (r.x.data || {}).acctName, (r.x.data || {}).clinic, r.x.doc, (r.x.data || {}).doc, (r.x.data || {}).box].join(' ')).toLowerCase().includes(q)) : (tile === 'mine_all' ? base : R.filter(M36_F[tile] || (() => true)));
  const ttl = q ? 'نتیجه‌ی جست‌وجو' : tile === 'mine_all' ? 'همه‌ی کارهای من' : (M36_T[tile] || [''])[0];
  const tiles = K.map(k => { const [l, s, c] = M36_T[k], on = !q && tile === k; return `<button type="button" class="m36tile m36c-${c}${on ? ' on' : ''}" data-m36tile="${k}" aria-pressed="${on}"><span class="m36n">${fa(n(k))}</span><span class="m36l">${l}</span><span class="m36s">${s}</span></button>` }).join('');
  const head = `<div class="m36top"><div>${rec ? '' : '<h2 class="m36h">کارهای من</h2>'}<div class="meta">${rec ? 'هر سفارش یک کارت؛ دکمه‌ی رنگی کار بعدی را می‌گوید.' : l6Esc(me.name || '') + ' · فقط کارهایی که به شما ارجاع شده'}</div></div>
    <div class="m36tools"><input id="m36q" value="${l6Esc(M36.q || '')}" placeholder="جست‌وجو: شماره سفارش یا نام بیمار" aria-label="جست‌وجوی سفارش">${rec ? `<button type="button" class="btn" data-l5sec="o/new">+ کار تازه</button>` : ''}</div></div>`;
  const warn = me.id ? '' : '<div class="qwarn">با رمز مشترک لابراتوار وارد شده‌اید. هر مرحله باید به یک کارمند ارجاع شود؛ با این حساب می‌توانید به نام او شروع و پایان را ثبت کنید.</div>';
  return `<div class="m36">${head}${warn}<div class="m36tiles">${tiles}</div><h3 class="m36sec">${l6Esc(ttl)} <span class="meta">— ${fa(P.length)} سفارش</span>${!q && tile !== 'all' && rec ? ` <button type="button" class="btn sm ghost" data-m36tile="all">نمایش همه</button>` : ''}</h3>${P.slice(0, 200).map(renderLabWorkbenchCard).join('') || '<div class="empty m36empty">موردی نیست.</div>'}</div>` }

function markLabWorkbenchOpen() { try { const on = ROLE === 'lab' && L5.sec === 'bench'; if (on) L6.bv = 'tbl'; document.body.classList.toggle('m36bench', !!on) } catch (e) { } }

__onReady(()=>{document.addEventListener('input', e => { const t = e.target; if (t && t.id === 'm36q') { M36.q = t.value; clearTimeout(M36.qt); M36.qt = setTimeout(() => { try { if (L5.sec === 'bench') renderLab() } catch (x) { } }, 300) } });});
