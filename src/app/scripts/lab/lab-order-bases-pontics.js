/* ---------- owner, 2026-12-13: lab reception / supervisor change the implant bases and pontics of an order, tooth by tooth
   (none → پایه → پونتیک). The server re-makes the open invoice (the amount follows the teeth) and keeps the change in the order's history; a
   delivered or invoiced order only by the supervisor, and a row that is already in an issued invoice is not changed: the server's warning names the difference. Left of the chart = the patient's right. ---------- */
const FDI_QUADRANT_NUMBERS = [['UR', 1], ['UL', 2], ['LR', 4], ['LL', 3]];
function canEditLabPontics() { const me = labWorkflow.me || {}; return currentRole === 'lab' && !!(me.sup || me.recep) }
function openLabPonticsSheet(lid) { const J = labWorkflow.ord, o = J && J.order; if (!o || o.id !== lid) return; const d = o.data || {}, T = d.teeth || [], P = d.pon || [], num = T.some(k => /^\d/.test(k));
  const key = (q, n) => num ? String(FDI_QUADRANT_NUMBERS.find(x => x[0] === q)[1]) + n : q + n, M = {}; T.forEach(k => M[k] = P.includes(k) ? 'p' : 'a');
  const row = (ql, qr) => `<div class="l15tr">${[8, 7, 6, 5, 4, 3, 2, 1].map(n => btn(key(ql, n), n)).join('')}<i class="l15mid"></i>${[1, 2, 3, 4, 5, 6, 7, 8].map(n => btn(key(qr, n), n)).join('')}</div>`;
  const btn = (k, n) => `<button type="button" class="l15t" data-l15t="${k}" aria-label="دندان ${esc(k)}">${formatNumber(n)}</button>`;
  const sh = createSheet('l15PonSh', `<h3>پایه و پونتیک — #${formatLabOrderNumber(o.no)} ${esc(o.name)}</h3><p class="note">هر دندان را بزنید: بدون کار ← <b>پایه</b> ← <b>پونتیک</b>. سمت چپ نمودار = راست بیمار. مبلغ کار از تعداد دندان‌ها دوباره حساب می‌شود.</p>
    <div class="l15chart">${row('UR', 'UL')}${row('LR', 'LL')}</div><div class="l15sum meta" id="l15PonS"></div><div class="msg" id="l15PonM"></div>
    <div class="btns"><button type="button" class="btn main" id="l15PonOk">ثبت تغییر</button><button type="button" class="btn ghost" id="l15PonNo">انصراف</button></div>`);
  sh.style.zIndex = 67; sh.hidden = false; labPonticsEdit = { lid, M };
  const paint = () => { sh.querySelectorAll('[data-l15t]').forEach(b => { const v = M[b.dataset.l15t] || ''; b.className = 'l15t' + (v ? ' l15' + v : ''); b.title = v === 'a' ? 'پایه' : v === 'p' ? 'پونتیک' : 'بدون کار' });
    const a = Object.keys(M).filter(k => M[k] === 'a').length, p = Object.keys(M).filter(k => M[k] === 'p').length; $('l15PonS').textContent = `پایه: ${formatNumber(a)} · پونتیک: ${formatNumber(p)} · جمع واحد: ${formatNumber(a + p)} (قبلاً ${formatNumber(T.length)})` };
  sh.onclick = e => { const b = e.target.closest && e.target.closest('[data-l15t]'); if (!b) return; const k = b.dataset.l15t, v = M[k] || ''; if (!v) M[k] = 'a'; else if (v === 'a') M[k] = 'p'; else delete M[k]; paint() };
  $('l15PonNo').onclick = () => sh.hidden = true;
  $('l15PonOk').onclick = async () => { const b = $('l15PonOk'), m = $('l15PonM'), ks = Object.keys(M); if (!ks.length) { m.className = 'msg err'; m.textContent = 'دست‌کم یک دندان لازم است.'; return }
    b.disabled = true; m.className = 'msg'; m.textContent = 'در حال ثبت…';
    try { const j = await api('lab5', { op: 'edit', lid, x: { teeth: ks, pon: ks.filter(k => M[k] === 'p') } }); sh.hidden = true; toast(j.same ? 'تغییری نبود.' : 'پایه و پونتیک تغییر کرد' + (j.priced ? '؛ مبلغ از نو حساب شد.' : '.')); /* the server says when the open ledger row followed the teeth; a row in an issued invoice stays, and the warning says what is not billed */
      if (j.warn) askDialog({ title: 'مبلغ سفارش را بررسی کنید', msg: j.warn, ok: 'متوجه شدم', cancel: 'بستن' }); await pollLab(true); openLabOrderSheet(lid) }
    catch (e) { m.className = 'msg err'; m.textContent = e.message; b.disabled = false } };
  paint() }
let labPonticsEdit = null;

__onReady(()=>{document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-l15pon]'); if (b) openLabPonticsSheet(b.dataset.l15pon) });});
