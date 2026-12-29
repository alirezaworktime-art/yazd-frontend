/* phone helpers for WhatsApp / SMS */
const intlPhone=p=>{let d=toEnglishDigits(p||'').replace(/\D/g,'');if(d.startsWith('0098'))d=d.slice(4);else if(d.startsWith('98')&&d.length===12)d=d;else if(d.startsWith('0'))d='98'+d.slice(1);else if(d.length===10)d='98'+d;return d.length===12?d:''};
const buildWhatsAppLink=(p,t)=>{const n=intlPhone(p);return n?`https://wa.me/${n}?text=${encodeURIComponent(t||'')}`:''};
const buildSmsLink=(p,t)=>{const n=intlPhone(p);return n?`sms:+${n}?body=${encodeURIComponent(t||'')}`:''};
const buildFollowUpMessage=(kind,name)=>{const c=settings.clinic||'کلینیک';const n=name?name+' عزیز':'بیمار عزیز';return {numb:`${n}، سلام. از ${c} تماس می‌گیریم. آیا بی‌حسی ناحیه‌ی جراحی برطرف شده است؟ اگر هنوز بی‌حس است یا درد شدید دارید لطفاً اطلاع دهید.`,
  week:`${n}، سلام. از ${c} تماس می‌گیریم. حال عمومی شما بعد از جراحی چطور است؟ اگر تورم، درد یا خونریزی غیرعادی دارید لطفاً اطلاع دهید.`,
  suture:`${n}، سلام. از ${c} تماس می‌گیریم. زمان کشیدن بخیه‌ی شما رسیده است؛ لطفاً برای تعیین نوبت با ما هماهنگ کنید.`,
  uncover:`${n}، سلام. از ${c} تماس می‌گیریم. زمان آنکاوری ایمپلنت‌های شما رسیده است؛ لطفاً برای تعیین نوبت با ما هماهنگ کنید.`,
  pweek:`${n}، سلام. از ${c} تماس می‌گیریم. پروتز جدیدتان راحت است؟ اگر درد، لقی یا گیر کردن غذا دارید لطفاً اطلاع دهید.`,labready:`${n}، سلام. از ${c} تماس می‌گیریم. کار پروتز شما از لابراتوار آماده شده است؛ لطفاً برای تعیین نوبت با ما هماهنگ کنید.`,
  recall:`${n}، سلام. از ${c} تماس می‌گیریم. زمان چکاپ دوره‌ای ایمپلنت‌های شما رسیده است؛ معاینه‌ی منظم عمر ایمپلنت را بیشتر می‌کند. لطفاً برای تعیین نوبت با ما هماهنگ کنید.`,
  fol:`${n}، سلام. از ${c} تماس می‌گیریم. خواستیم بپرسیم درباره‌ی طرح درمانتان تصمیم گرفته‌اید؟ اگر سؤالی درباره‌ی درمان یا شرایط پرداخت دارید خوشحال می‌شویم کمک کنیم.`}[kind]||`${n}، سلام. از ${c} تماس می‌گیریم.`};

/* ---------- consultant: plain-language summary for the patient ---------- */
function patientSummary(){const r=planForm,pv=getPlanView(r,1),T=calcPlanTotals(pv),b=getEffectiveBrand(r),bn=needBrand(r)?[getBrandGroupName(b),b===r.brand?exactBrandText(r):''].filter(Boolean).join(' · '):'',lines=listPlanSectionLines(r.s);const pt=buildPaymentTermsText(pv,b);
  const L=[`${r.h.name?r.h.name+' عزیز':'بیمار عزیز'}، سلام. خلاصه‌ی طرح درمان شما در ${settings.clinic||'کلینیک'}:`];
  lines.forEach(l=>L.push('• '+l.t+': '+l.d));
  L.push(`جمع کل${bn?' (برند '+bn+')':''}: ${formatNumber(T.surg[b]+T.pros)} تومان`+(T.pros?` (جراحی ${formatNumber(T.surg[b])} + پروتز ${formatNumber(T.pros)})`:''));
  if(pt.surg)L.push('پرداخت پارت جراحی: '+pt.surg);if(pt.pros)L.push('پرداخت پارت پروتز: '+pt.pros);
  L.push('قیمت‌ها تقریبی است.');if(settings.phone)L.push('هماهنگی: '+settings.phone);return addBrandSplitLine(L.join('\n'))}
