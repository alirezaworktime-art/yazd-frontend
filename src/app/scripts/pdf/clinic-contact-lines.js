/* ---------- the clinic's phones at the top of the treatment-plan sheet (owner, 2026-12-23) ----------
   «شماره پشتیبانی» (mobile / landline with its extension) and «انتقادات و پیشنهادات», under the header of the first page of the plan PDF.
   The support mobile is also the number a patient who wants the treatment texts (consultant/undecided-plan-sms.js), unless the manager set another in
   settings. The numbers are build-time values (tools/assets.mjs PHONES, from the private secrets file); one that is not set is left out. */
const CLINIC_TEL = { support: '09120000004', complaints: '09120000001', landline: '09120000006', extension: '2' };
function clinicPhone(k) { const v = String(CLINIC_TEL[k] || ''); return !v || /^0912000000\d$/.test(v) ? '' : v }
/* digits with a separator are kept left to right inside the Persian line (else the two parts of a landline are drawn back to front) */
const phoneText = v => '\u2066' + toPersianDigits(v) + '\u2069';
function clinicContactLines() {
  const m = clinicPhone('support'), l = clinicPhone('landline'), c = clinicPhone('complaints'), L = [];
  const s = [m && phoneText(m), l && phoneText(l) + ' داخلی ' + toPersianDigits(CLINIC_TEL.extension)].filter(Boolean).join(' / ');
  if (s) L.push(['شماره پشتیبانی:', s]); if (c) L.push(['انتقادات و پیشنهادات:', phoneText(c)]);
  return L }
/* one row: support on the right half, complaints on the left half of the sheet */
function clinicContactBlock() { const L = clinicContactLines(); if (!L.length) return null;
  return { h: 56, draw(cx, top) { drawPdfBox(cx, PDF_COLUMNS.L, top, PDF_COLUMNS.R - PDF_COLUMNS.L, 44, PDF_FAINT_COLOR, PDF_RULE_COLOR, 1.2); const w = (PDF_COLUMNS.R - PDF_COLUMNS.L) * 0.56;
    L.forEach(([k, v], i) => { const x = PDF_COLUMNS.R - 14 - i * w; drawPdfText(cx, k, x, top + 23, { s: 17, c: '#555' }); drawPdfText(cx, v, x - measurePdfTextWidth(cx, k, { s: 17 }) - 10, top + 23, { s: 20, w: 800 }) }) } } }
