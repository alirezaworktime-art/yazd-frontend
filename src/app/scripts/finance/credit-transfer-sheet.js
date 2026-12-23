/* 2 the credit transfer sheet */
let PMV = null;
function pmvOpen(id) { const j = PF && PF.j; if (!j) return; const cr = j.bal && Number(j.bal.credit) > 0 ? Number(j.bal.credit) : 0; if (!cr) return;
  PMV = { from: id, to: null, credit: cr, mid: uuid().replace(/-/g, '').slice(0, 20) };
  const s = mkSheet('pmvSheet', `<h3>انتقال بستانکاری</h3><p class="note">بستانکاری این پرونده: <b>${money(cr)}</b>. مبلغ از این پرونده کم و به پرداخت‌های پرونده‌ی دیگر اضافه می‌شود (پول تازه نیست و در صندوق نمی‌آید).</p>
    <div class="fields"><label class="f">پرونده‌ی مقصد<input id="pmvQ" placeholder="نام، شماره‌ی پرونده یا موبایل" autocomplete="off"></label></div><div class="list rjfound" id="pmvFound"></div>
    <div class="fields"><label class="f">مبلغ انتقال (تومان)<input id="pmvAmt" class="price" inputmode="numeric" value="${esc(fmtInput(String(cr)))}"></label><label class="f">توضیح<input id="pmvNote" placeholder="مثلاً برای جراحی برادر بیمار"></label></div>
    <div class="msg" id="pmvMsg"></div><div class="btns"><button class="btn" type="button" id="pmvSave">ثبت انتقال</button><button class="btn ghost" type="button" id="pmvClose">بستن</button></div>`);
  s.hidden = false; setTimeout(() => { try { $('pmvQ').focus() } catch (e) { } }, 60) }
let PMV_T = 0;
async function pmvFind(q) { const box = $('pmvFound'); if (!box || !PMV) return; q = String(q || '').trim(); if (q.length < 2) { box.innerHTML = ''; return }
  let L = []; try { L = (await api('creditMove', { op: 'find', q, ids: [PMV.from] })).items || [] } catch (e) { box.innerHTML = `<div class="empty">${esc(e.message)}</div>`; return }
  box.innerHTML = L.length ? L.map(x => `<button type="button" class="item rjpick" data-pmvpick="${esc(x.id)}" data-pmvn="${esc(x.name)}"><span class="nm">${esc(x.name || '—')}</span><span class="meta">${x.file ? 'پرونده ' + esc(faD(x.file)) : ''}${x.phone ? ' · ' + esc(faD(x.phone)) : ''}</span></button>`).join('') : '<div class="empty">پرونده‌ی تأییدشده‌ای با این مشخصات نیست.</div>' }
async function pmvSave(btn) { const m = $('pmvMsg'), bad = t => { m.className = 'msg err'; m.textContent = t };
  if (!PMV || !PMV.to) return bad('پرونده‌ی مقصد را از فهرست انتخاب کنید.');
  const a = rcmN(($('pmvAmt') || {}).value); if (!a) return bad('مبلغ انتقال را بنویسید.'); if (a > PMV.credit) return bad('مبلغ از بستانکاری (' + fa(PMV.credit) + ' تومان) بیشتر است.');
  btn.disabled = true; m.className = 'msg'; m.textContent = 'در حال ثبت…';
  try { await api('creditMove', { from: PMV.from, to: PMV.to.id, amount: a, mid: PMV.mid, note: String(($('pmvNote') || {}).value || '').trim(), by: rcmWho(), sendId: uuid() }); toast(fa(a) + ' تومان به پرونده‌ی ' + PMV.to.name + ' منتقل شد.'); $('pmvSheet').hidden = true; const id = PMV.from, t = PMV.to.id; PMV = null; pcxAfter(id); try { delete PL10_GET[t] } catch (x) { } }
  catch (err) { bad(err.message); btn.disabled = false } }
