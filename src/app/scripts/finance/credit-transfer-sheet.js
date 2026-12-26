/* 2 the credit transfer sheet */
let creditTransfer = null;
function openCreditTransferSheet(id) { const j = currentPatientFile && currentPatientFile.j; if (!j) return; const cr = j.bal && Number(j.bal.credit) > 0 ? Number(j.bal.credit) : 0; if (!cr) return;
  creditTransfer = { from: id, to: null, credit: cr, mid: uuid().replace(/-/g, '').slice(0, 20) };
  const s = createSheet('pmvSheet', `<h3>انتقال بستانکاری</h3><p class="note">بستانکاری این پرونده: <b>${formatToman(cr)}</b>. مبلغ از این پرونده کم و به پرداخت‌های پرونده‌ی دیگر اضافه می‌شود (پول تازه نیست و در صندوق نمی‌آید).</p>
    <div class="fields"><label class="f">پرونده‌ی مقصد<input id="pmvQ" placeholder="نام، شماره‌ی پرونده یا موبایل" autocomplete="off"></label></div><div class="list rjfound" id="pmvFound"></div>
    <div class="fields"><label class="f">مبلغ انتقال (تومان)<input id="pmvAmt" class="price" inputmode="numeric" value="${esc(fmtInput(String(cr)))}"></label><label class="f">توضیح<input id="pmvNote" placeholder="مثلاً برای جراحی برادر بیمار"></label></div>
    <div class="msg" id="pmvMsg"></div><div class="btns"><button class="btn" type="button" id="pmvSave">ثبت انتقال</button><button class="btn ghost" type="button" id="pmvClose">بستن</button></div>`);
  s.hidden = false; setTimeout(() => { try { $('pmvQ').focus() } catch (e) { } }, 60) }
let creditTransferSearchTimer = 0;
async function findCreditTransferFile(q) { const box = $('pmvFound'); if (!box || !creditTransfer) return; q = String(q || '').trim(); if (q.length < 2) { box.innerHTML = ''; return }
  let L = []; try { L = (await api('creditMove', { op: 'find', q, ids: [creditTransfer.from] })).items || [] } catch (e) { box.innerHTML = `<div class="empty">${esc(e.message)}</div>`; return }
  box.innerHTML = L.length ? L.map(x => `<button type="button" class="item rjpick" data-pmvpick="${esc(x.id)}" data-pmvn="${esc(x.name)}"><span class="nm">${esc(x.name || '—')}</span><span class="meta">${x.file ? 'پرونده ' + esc(toPersianDigits(x.file)) : ''}${x.phone ? ' · ' + esc(toPersianDigits(x.phone)) : ''}</span></button>`).join('') : '<div class="empty">پرونده‌ی تأییدشده‌ای با این مشخصات نیست.</div>' }
async function saveCreditTransfer(btn) { const m = $('pmvMsg'), bad = t => { m.className = 'msg err'; m.textContent = t };
  if (!creditTransfer || !creditTransfer.to) return bad('پرونده‌ی مقصد را از فهرست انتخاب کنید.');
  const a = parseAmountText(($('pmvAmt') || {}).value); if (!a) return bad('مبلغ انتقال را بنویسید.'); if (a > creditTransfer.credit) return bad('مبلغ از بستانکاری (' + formatNumber(creditTransfer.credit) + ' تومان) بیشتر است.');
  btn.disabled = true; m.className = 'msg'; m.textContent = 'در حال ثبت…';
  try { await api('creditMove', { from: creditTransfer.from, to: creditTransfer.to.id, amount: a, mid: creditTransfer.mid, note: String(($('pmvNote') || {}).value || '').trim(), by: getCurrentUserLabel(), sendId: uuid() }); toast(formatNumber(a) + ' تومان به پرونده‌ی ' + creditTransfer.to.name + ' منتقل شد.'); $('pmvSheet').hidden = true; const id = creditTransfer.from, t = creditTransfer.to.id; creditTransfer = null; refreshAfterPaymentChange(id); try { delete fetchedPlansById[t] } catch (x) { } }
  catch (err) { bad(err.message); btn.disabled = false } }
/* undoing a transfer; files that gave credit to each other: the server names the transfers that only go back together and asks first (TRRING). null = not confirmed */
async function undoCreditTransfer(grp, reason) { const send = x => api('creditMove', { op: 'undo', grp, reason, by: getCurrentUserLabel(), sendId: uuid(), ...x });
  try { return await send({}) } catch (e) { const m = /^TRRING\|(\d+)\|([\s\S]*)$/.exec((e && e.message) || ''); if (!m) throw e;
    return await confirmDialog(m[2], 'همه برگردانده شوند', true, 'انتقال‌های متقابل') ? send({ ring: 1 }) : null } }
