/* ---------- owner, 2026-12-12: reception call note at the end of the treatment-plan sheet ----------
   Printed for every accepted plan (surgery today or a later appointment): status confirmed / modified, not a price quote and not the
   «فکر کند» / «انصراف» PDF (meta.undecided). The two numbers are build-time values (tools/assets.mjs PHONES, from the private secrets
   file on the laptop and the server); a build without them prints no call note. */
const RECEPTION_CALL_PHONES = { r: '09120000003', s: '09120000004' };
/* the number is shown digit by digit (toPersianDigits keeps the leading zero, no thousands separators). Fail-safe (2026-12-13): while either number is
   not set on the server (missing, or still the placeholder) the call note is not printed at all. */
const isReceptionPhoneSet = k => { const v = String(RECEPTION_CALL_PHONES[k] || ''); return /^09\d{9}$/.test(v) && v !== '0912000000' + (k === 'r' ? '3' : '4') };
function receptionCallPhone(k) { return toPersianDigits(String(RECEPTION_CALL_PHONES[k] || '')) }
function shouldPrintReceptionCallNote(r, meta) { return !!(isReceptionPhoneSet('r') && isReceptionPhoneSet('s') && r && (r.status === 'confirmed' || r.status === 'modified') && !(meta && (meta.quote || meta.undecided))) }
function receptionCallNoteLines() {
  return [`سلام و عرض ادب، واحد پذیرش از طریق شماره‌ی ${receptionCallPhone('r')} جهت اخذ نوبت ایمپلنت با شما تماس خواهند گرفت؛ لطفاً پاسخگو باشید. چنانچه تا سه هفته‌ی آینده با شما تماس گرفته نشد، به پشتیبانی خود به شماره‌ی ${receptionCallPhone('s')} اطلاع دهید.`,
    'زمان پاسخگویی: هر روز به‌جز روزهای تعطیل، از ساعت ۷:۳۰ صبح الی ۱۵.']
}
