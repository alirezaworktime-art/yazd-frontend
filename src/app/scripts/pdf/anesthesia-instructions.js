/* ---------- Anesthesia instructions for the patient (owner, 2026-12-21) ----------
   Printed on its own page of the plan PDF when the plan has «بیهوشی عمومی» or «سدیشن» ticked (or the old anesthesia time).
   The text is the manager's setting «متن بیهوشی» (settings.anesText); empty = the clinic's paper note below. The Eitaa number is a
   build-time value (tools/assets.mjs PHONES, from the private secrets file); while it is not set, the number is left out of the
   line instead of printing the placeholder. */
const DEFAULT_ANES_TEXT = `اقدامات لازم جهت بیهوشی:
موارد ذیل در پیام‌رسان ایتا به شماره‌ی ۰۹۱۲۰۰۰۰۰۰۵ ارسال گردد:
۱) نام و نام خانوادگی بیمار
۲) کد ملی بیمار
۳) سن بیمار
۴) در صورتی که به بیماری خاصی مبتلا می‌باشید نام بیماری و داروهای مصرفی را ارسال بفرمایید
۵) نوع بیمه پایه (بیمه تأمین اجتماعی، بیمه سلامت و یا آزاد)
۶) عکس طرح درمان
۷) شماره تماس جهت ارتباط با شما
۸) بعد از ارسال موارد بالا آزمایشات در سیستم برای شما ثبت و کد رهگیری آزمایشات در ایتا برای شما ارسال خواهد شد (انجام آزمایشات نیازی به ناشتا بودن نمی‌باشد و در کلیه آزمایشگاه‌ها انجام خواهد شد). آزمایشات را انجام داده و عکس جواب آزمایشات در ایتا ارسال گردد
۹) چنانچه سن بیمار بالاتر از ۴۰ می‌باشد مشاوره قلب و داخلی انجام شود و عکس جواب مشاوره‌ها در ایتا ارسال گردد
۱۰) منتظر تماس ما جهت اعلام تاریخ و ساعت درمان باشید`;
/* the placeholder is written in two parts here so the build does not replace this copy of it */
const ANES_PHONE_PLACEHOLDER = '۰۹۱۲۰۰۰۰۰۰' + '۵';
function anesthesiaInstructionText() {
  let t = String(settings.anesText || '').trim() || DEFAULT_ANES_TEXT;
  if (t.includes(ANES_PHONE_PLACEHOLDER)) t = t.replace(new RegExp('\\s*به\\s*شماره‌?ی?\\s*' + ANES_PHONE_PLACEHOLDER, 'g'), '').split(ANES_PHONE_PLACEHOLDER).join('');
  return t
}
/* any of the plan's treatment plans (the chosen one and the alternatives) */
function shouldPrintAnesthesiaInstructions(r, meta) {
  if (!r || (meta && meta.quote)) return false;
  return [r.s, r.s2, ...(Array.isArray(r.sx) ? r.sx : [])].some(s => planHasAnesthesia(s))
}
function anesthesiaInstructionBlocks() {
  const L = anesthesiaInstructionText().split(/\n/), head = L[0] && /:\s*$/.test(L[0]) ? L.shift().replace(/:\s*$/, '') : 'اقدامات لازم جهت بیهوشی';
  return [{ h: 0, pageBreak: true, draw() { } }, buildPdfTitleBlock(head), textBlock('', L.filter(x => x.trim()), { c: '#111' })]
}
