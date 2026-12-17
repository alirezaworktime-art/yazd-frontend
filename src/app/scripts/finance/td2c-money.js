/* ---------- td2 (owner, 2026-12-17) money group c:
   #7 option 3 «۷۰٪ نقد»: «تعیین تکلیف مالی» shows the rest of the surgery part (and the prosthesis part) as still owed, «مانده … تا روز قالب‌گیری»; the
      patient is never shown settled while it is owed (the 70% still lets the patient go to surgery — the server's referral gate is unchanged)
   #8 the 5% cash discount on the automatic invoice: a negative «تخفیف نقدی» row (inside the clinic discount; doctor shares untouched)
   #9 the patient file header shows «بدهکار» / «بستانکار» for the money roles (the server sends j.owe only to them) ---------- */

/* #8: the cash discount an invoice holds (server column cd = {a, b, p}) */
function td2Cd(v) { try { const c = v && v.cd ? (typeof v.cd === 'string' ? JSON.parse(v.cd) : v.cd) : null; return c && typeof c === 'object' && Number(c.a) > 0 ? c : null } catch (e) { return null } }
function td2CdA(v) { const c = td2Cd(v); return c ? Number(c.a) || 0 : 0 }
function td2CdRow(v) { const c = td2Cd(v); if (!c) return ''; return `<tr class="td2cd"><td>تخفیف نقدی ${fa(c.p || 5)}٪ <small>(پرداخت نقدی کامل پارت جراحی؛ از سهم کلینیک)</small></td><td class="num">${nf(-c.a)}</td></tr>` }

/* #9: the file header — owed now / credit (the same amount as the «بدهکار» / «بستانکار» badge of the cards) */
function td2OweKV(j) { try { if (!j || !j.owe || !['staff', 'consultant', 'manager', 'accountant'].includes(ROLE)) return ''; const w = j.owe, b = j.bal || {};
  let v = '';
  if (Number(w.c) >= 1000) v = `<b class="td2ow c">بستانکار <span class="td2n">${fa(w.c)} تومان</span></b>`;
  else if (Number(w.d) >= 1000) v = `<b class="td2ow d">بدهکار <span class="td2n">${fa(w.d)} تومان</span></b>`;
  else if (Number(b.rest) >= 1000) v = `<span class="td2ow n">مانده‌ی طرح <span class="td2n">${fa(b.rest)} تومان</span></span>`;
  else if (Number(b.total) > 0) v = '<span class="td2ow ok">تسویه</span>';
  return v ? `<span>حساب</span><span>${v}</span>` : '' } catch (e) { return '' } }

/* #7: option 3 in «تعیین تکلیف مالی» */
{ const _o = openPostConfirm; openPostConfirm = function (snap) { const r = _o.apply(this, arguments); try { if (PC && snap && pl10O3(snap)) { const c = chqFor(snap); PC._o3 = { S: Number(c.S) || 0, P: Number(c.P) || 0, C: Number(c.cash) || 0, pct: pl10Pct(snap) } } } catch (e) { } return r } }
function td2O3(k) { const q = PC && PC._o3; if (!q || PC.dep) return; const pS = PC.paidS || 0, pP = PC.paidP || 0, rS = Math.max(0, q.S - pS), rP = Math.max(0, q.P - pP), mS = Math.max(0, q.C - pS);
  if (k === 's') { PC.cashS = rS; PC.cashP = 0; PC.cash = rS; PC.rcash = mS > 0 ? mS : rS }
  else if (k === 'p') { PC.cashS = 0; PC.cashP = rP; PC.cash = rP; PC.rcash = rP }
  else { PC.cashS = rS; PC.cashP = rP; PC.cash = rS + rP; PC.rcash = rS + rP }
  PC.m12 = null; const ci = $('pc_cash'); if (ci) ci.value = PC.rcash ? fa(PC.rcash) : '۰'; try { pcRender() } catch (e) { }
  const sP = `پارت جراحی (${fa(q.pct)}٪ نقد): ` + (mS > 0 ? `تا ${fa(q.pct)}٪ پیش از جراحی <b>${fa(mS)}</b> تومان مانده · ` : `${fa(q.pct)}٪ پیش از جراحی پرداخت شده · `) + (rS > 0 ? `مانده‌ی پارت جراحی <b>${fa(rS)}</b> تومان — تا روز قالب‌گیری؛ <b>تسویه نشده</b>` : 'پارت جراحی تسویه است');
  const pP2 = q.P ? (rP > 0 ? `پارت پروتز: مانده <b>${fa(rP)}</b> تومان — تا روز قالب‌گیری` : 'پارت پروتز تسویه است') : '';
  const n = $('pl11Note'); if (n) { n.innerHTML = (k === 'p' ? [pP2, rS > 0 ? `مانده‌ی پارت جراحی <b>${fa(rS)}</b> تومان — تا روز قالب‌گیری؛ <b>تسویه نشده</b>` : ''] : k === 's' ? [sP] : [sP, pP2]).filter(Boolean).join('<br>'); n.classList.toggle('td2o3', rS + rP > 0) } }
{ const _p = pl11Part; pl11Part = function (k) { const r = _p.apply(this, arguments); try { td2O3(k) } catch (e) { console.error('td2 o3', e) } return r } }
/* after surgery the default part is the prosthesis; while the surgery part is still owed, both */
{ const _l = pcPrevLoad; pcPrevLoad = async function () { const r = await _l.apply(this, arguments); try { const q = PC && PC._o3; if (q && PC.part === 'p' && q.S - (PC.paidS || 0) > 0) pl11Part('b') } catch (e) { } return r } }
