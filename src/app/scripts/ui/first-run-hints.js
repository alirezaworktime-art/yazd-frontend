/* 8. first-run hints */
const ROLE_HINTS={staff:['«صف من» یعنی کارهایی که الان با شماست؛ هر سطر یک دکمه‌ی اصلی دارد.','مربع‌های بالا بخش‌ها هستند؛ عددشان یعنی چند کار منتظر است.','با جست‌وجوی بالای صفحه هر بیمار را پیدا کنید و همان‌جا نوبت، تماس یا PDF بگیرید.'],
  doctor:['بیمارانی که پذیرش فرستاده اینجا هستند؛ «نوشتن طرح» را بزنید.','بعد از پایان طرح، «ارسال به مشاور» بیمار را به صف مشاور می‌برد.'],
  consultant:['بیماران منتظر مشاوره و تسویه‌ی اختلاف هزینه در «مشاوره» هستند؛ همه‌ی بیماران در «بایگانی».','در فرم طرح، «جمع نقد دریافتی» و «تاریخ اولین چک» را بنویسید؛ چک‌ها خودکار حساب می‌شوند.'],
  surgery:['بیمار ارجاع‌شده برای جراحی اینجا می‌آید؛ «ثبت جراحی» را بزنید.','چکاپ، انکاوری و نوبت‌های پروتز امروز هم زیر همین صف است.']};
/* hintHTML — patch-ux first-run hints + surgery/pa5 one-time notice (uncoverFailureHintHtml, appended for every role); an error in the hints part only drops the hints */
function hintHTML(){let h='';
  try{const H=ROLE_HINTS[currentRole];let seen=false;if(H){try{seen=!!localStorage.getItem('implantHint:'+currentRole)}catch(e){seen=true}}
    if(H&&!seen)h=`<div class="hintc"><b>راهنمای سریع</b><ul>${H.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><button class="btn sm" type="button" id="hintOk">متوجه شدم</button></div>`}catch(e){}
  return h+uncoverFailureHintHtml()}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#hintOk');if(!t)return;try{localStorage.setItem('implantHint:'+currentRole,'1')}catch(x){}const c=t.closest('.hintc');if(c)c.remove()});
