/* ---------- cl15 #11 (owner, 2026-12-12): reception call note at the end of the treatment-plan sheet ----------
   Printed for every accepted plan (surgery today or a later appointment): status confirmed / modified, not a price quote and not the
   «فکر کند» / «انصراف» PDF (meta.undecided). The two numbers are build-time values (tools/assets.mjs PHONES, from the private secrets
   file on the laptop and the server); a build without them leaves a blank line for the number instead of the placeholder. */
const CL15_TEL = { r: '09120000003', s: '09120000004' };
function cl15Tel(k) { const v = CL15_TEL[k], ph = '0912000000' + (k === 'r' ? '3' : '4'); return v === ph ? '..................' : fa(v) }
function cl15CallOn(r, meta) { return !!(r && (r.status === 'confirmed' || r.status === 'modified') && !(meta && (meta.quote || meta.undecided))) }
function cl15CallLines() {
  return [`سلام و عرض ادب، واحد پذیرش از طریق شماره‌ی ${cl15Tel('r')} جهت اخذ نوبت ایمپلنت با شما تماس خواهند گرفت؛ لطفاً پاسخگو باشید. چنانچه تا سه هفته‌ی آینده با شما تماس گرفته نشد، به پشتیبانی خود به شماره‌ی ${cl15Tel('s')} اطلاع دهید.`,
    'زمان پاسخگویی: هر روز به‌جز روزهای تعطیل، از ساعت ۷:۳۰ صبح الی ۱۵.']
}
