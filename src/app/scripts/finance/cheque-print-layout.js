/* ---------- m7: cheque print laid out for the clinic's cheque (بانک مهر ایران، صیادی ۱۷۵×۸۰ میلی‌متر): تاریخ (عدد + حروف)، مبلغ به حروف (ریال)، در وجه، کد ملی، مبلغ به عدد (ریال) + «چاپ آزمایشی» with the field boxes ---------- */
/* positions in mm from the cheque's left / top edge (measured on the owner's photo); [left, top, width, align] */
const CHEQUE_PRINT_FIELDS = { day: [108, 15.5, 32, 'c'], dayW: [70, 21, 66, 'r'], amtW: [20, 32.5, 110, 'r'], to: [92, 41.5, 72, 'r'], nid: [38, 40.5, 34, 'c'], amt: [12, 56.5, 57, 'r'] };
function chequePrintHtml(o, test) {
  const E = x => esc(String(x == null ? '' : x)), dx = o.dx || 0, dy = o.dy || 0;
  const box = (k, html, cls) => { const [l, t, w, al] = CHEQUE_PRINT_FIELDS[k]; return `<div class="t ${cls || ''}" style="left:${(l - dx).toFixed(1)}mm;top:${(t + dy).toFixed(1)}mm;width:${w}mm;text-align:${al === 'c' ? 'center' : al === 'l' ? 'left' : 'right'}">${html}</div>` };
  const fr = test ? `<div class="fr" style="left:${(-dx).toFixed(1)}mm;top:${dy.toFixed(1)}mm"></div>` : '';
  return `<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><title>چک</title><style>@page{size:175mm 80mm;margin:0}html,body{margin:0;width:175mm;height:80mm;overflow:hidden}body{position:relative;font-family:Vazirmatn,Tahoma,sans-serif;font-size:11.5pt;color:#000}
.t{position:absolute;height:6mm;line-height:6mm;white-space:nowrap;overflow:hidden;font-weight:700}.n{direction:ltr;unicode-bidi:isolate;letter-spacing:.6mm}.big{font-size:13pt}
.fr{position:absolute;width:175mm;height:80mm;box-sizing:border-box;border:.3mm dashed #888}${test ? '.t{outline:.25mm dashed #c00}' : ''}</style></head><body>${fr}
${box('day', `<span class="n">${E(toPersianDigits(toEnglishDigits(formatJalaliDay(o.iso))))}</span>`)}${box('dayW', E(convertJalaliDateToWords(o.iso)))}
${box('amtW', E(convertNumberToPersianWords(o.v)) + (o.u === 't' ? ' تومان' : ''))}${box('to', E(o.to))}${o.nid ? box('nid', `<span class="n">${E(toPersianDigits(toEnglishDigits(o.nid)))}</span>`) : ''}
${box('amt', `<span class="n big">${E(formatNumber(o.v))}</span>`)}</body></html>`
}
function readChequePrintForm(test) {
  const m = $('cpMsg'), a = parseInt(toEnglishDigits($('cp_amt').value).replace(/[^\d]/g, ''), 10) || (test ? 8000000 : 0), iso = parseJalaliDate($('cp_day').value.trim()) || (test ? getTehranDayIso() : ''), to = $('cp_to').value.trim() || (test ? 'سید محمد علوی کیا' : '');
  if (!a) { m.className = 'msg err'; m.textContent = 'مبلغ را وارد کنید.'; return null } if (!iso) { m.className = 'msg err'; m.textContent = 'تاریخ را درست وارد کنید.'; return null } if (!to) { m.className = 'msg err'; m.textContent = '«در وجه» را بنویسید.'; return null }
  const u = chequePrintState.unit || 'r', o = { iso, to, u, v: u === 'r' ? a * 10 : a, nid: $('cp_nid').value.trim() || (test ? '0011758244' : ''), dx: parseFloat(toEnglishDigits($('cp_dx').value)) || 0, dy: parseFloat(toEnglishDigits($('cp_dy').value)) || 0 };
  chequePrintSettings.set('dx', String(o.dx)); chequePrintSettings.set('dy', String(o.dy)); chequePrintSettings.set('unit', u); if (!test) { chequePrintSettings.set('to', to); chequePrintSettings.set('nid', $('cp_nid').value.trim()) }
  return o
}
/* printChq: m7 (replaces the first version of the patient file tabs) */
function printChq() { const o = readChequePrintForm(false); if (!o) return; printHTML(chequePrintHtml(o, false)); const m = $('cpMsg'); m.className = 'msg ok'; m.textContent = 'به پرینتر فرستاده شد. در پنجره‌ی چاپ اندازه را «۱۰۰٪ / Actual size» بگذارید.' }
__onReady(()=>{document.addEventListener('click', e => { if (!e.target || e.target.id !== 'cpTest') return; const o = readChequePrintForm(true); if (!o) return; printHTML(chequePrintHtml(o, true)); const m = $('cpMsg'); m.className = 'msg ok'; m.textContent = 'برگه‌ی آزمایشی فرستاده شد: آن را روی چک بگذارید و جلوی نور ببینید؛ اگر جابه‌جا بود، «جابه‌جایی» را تنظیم کنید.' });});

/* ---------- m8: the cheques of «تعیین تکلیف مالی» (برگه‌ی چک‌های طرح، چاپ چندتایی buildChequeSheetDocument) use the m7 layout of the clinic's Mehr Iran cheque too ---------- */
/* buildChequeSheetDocument: m8 (replaces the pros2 version) + m10 (2) (the «در وجه» chosen in the collection sheet, with its national id only when it is the saved payee) */
function buildChequeSheetDocument(list) {
  const pe = selectedPaymentPayee(), u = chequePrintSettings.get('unit', 'r'), to = pe ? pe : chequePrintSettings.get('to', settings.clinic || ''), nid = pe ? (chequePrintSettings.get('to', '') === pe ? chequePrintSettings.get('nid', '') : '') : chequePrintSettings.get('nid', ''), dx = parseFloat(chequePrintSettings.get('dx', '0')) || 0, dy = parseFloat(chequePrintSettings.get('dy', '0')) || 0;
  const pages = (list || []).map(x => { const o = { iso: x.due, to, nid, u, v: u === 'r' ? (Number(x.amount) || 0) * 10 : (Number(x.amount) || 0), dx, dy }, h = chequePrintHtml(o, false); return '<div class="pg">' + h.replace(/^[\s\S]*<body>/, '').replace(/<\/body>[\s\S]*$/, '') + '</div>' });
  const h0 = chequePrintHtml({ iso: getTehranDayIso(), to, nid, u, v: 1, dx, dy }, false), st = /<style>([\s\S]*?)<\/style>/.exec(h0)[1].replace('html,body{margin:0;width:175mm;height:80mm;overflow:hidden}', 'html,body{margin:0;width:175mm}').replace('body{position:relative;', 'body{');
  return `<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><title>چک</title><style>${st}
.pg{position:relative;width:175mm;height:80mm;overflow:hidden;page-break-after:always;break-after:page}.pg:last-child{page-break-after:auto;break-after:auto}</style></head><body>${pages.join('')}</body></html>`
}
