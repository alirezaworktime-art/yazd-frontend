/* ======================= treatment flow: appointments, prosthesis & lab, payments, follow-ups, consent, patient link, dashboard ======================= */
const AKL={surg:'جراحی ایمپلنت',uncover:'آنکاوری',tooth:'دندان نهفته',soft:'بافت نرم',impr:'قالب‌گیری',tryin:'امتحان پروتز',rscr:'امتحان رزین پیچ‌شونده',rabt:'امتحان رزین اباتمنت',deliv:'تحویل کار نهایی',pother:'سایر (پروتز)',chks:'چکاپ جراحی',postop:'پیگیری بعد از جراحی',suture:'کشیدن بخیه',chkp:'چکاپ پروتز',check:'چکاپ دوره‌ای',other:'ویزیت',visit:'ویزیت اول',rpr:'ترمیم / سفت کردن پیچ',rmv:'برداشتن ایمپلنت'};
const AGRP={sg:['surg','uncover','tooth','soft'],pr:['impr','tryin','rscr','rabt','deliv','pother','rpr'],cs:['chks','postop','suture','rmv'],cp:['chkp','check'],ot:['other']},AFL={surg:'ایمپلنت',deliv:'تحویل'};
const apG=k=>AGRP.sg.includes(k)||AGRP.cs.includes(k)?'sg':AGRP.pr.includes(k)||AGRP.cp.includes(k)?'pr':'';
const kGrp=k=>AGRP.sg.includes(k)?'sg':AGRP.pr.includes(k)?'pr':AGRP.cs.includes(k)||AGRP.cp.includes(k)?'ck':'ot';
const TGRP={book:'sg',uncover:'sg',suture:'sg',labready:'pr',pweek:'pr',recall:'ck',fol1:'fl',fol4:'fl',numb:'fl',week:'fl',reconf:'fl',reno:'sg',fol3:'fl',impr:'pr',pcall:'pr',pfail:'sg',repair:'pr',collect:'fl',paylost:'fl',payok:'fl',aexam:'sg',afup:'fl',gen:'fl',stuckq:'fl',stucks:'sg',nodis:'fl',chqdue:'fl',payokl:'fl'};
const kDots=its=>{const c={};its.forEach(a=>{const g=kGrp(a.kind);c[g]=(c[g]||0)+1});return ['sg','pr','ck','ot'].filter(g=>c[g]).map(g=>`<i class="kdot k-${g}"></i>`).join('')};
const aDur=k=>k==='surg'?120:k==='tooth'||k==='soft'?60:AGRP.cs.includes(k)||AGRP.cp.includes(k)?20:45;
/* prosthesis stages: labels, and the order in which they are offered */
const PSTN={heal:'ترمیم و آنکاوری',impr:'قالب‌گیری',lab:'لابراتوار',tryin:'تست رزین',rabt:'تست رزین اباتمنت',deliv:'تحویل روکش نهایی',done:'تحویل شد',tmpd:'موقت فوری تحویل شد',tmpx:'موقت فوری All-on-X',jig:'تست جیگ',frame:'تست فریم',bite:'موم و بایت',fail:'شکست ایمپلنت',pause:'توقف به خواست بیمار',repair:'مشکل بعد از تحویل'};
const PST=['tmpd','tmpx','heal','impr','jig','lab','rabt','frame','bite','tryin','deliv','done','fail','pause'].map(k=>[k,PSTN[k]]);
const LFOR={tryin:'رزین پیچ‌شونده',rabt:'رزین اباتمنت',deliv:'کار نهایی',abut:'اباتمنت',tmp:'پروتز موقت',frame:'فریم (برای تست)',bite:'موم و بایت',jig:'جیگ (برای تست)'},LFOR_DEF={impr:'tryin',tryin:'rabt',rabt:'deliv',lab:'deliv',heal:'tryin',tmpd:'tryin',tmpx:'tmp'};
const LST={new:'سفارش جدید',recv:'دریافت در لابراتوار',making:'در حال ساخت',ready:'آماده؛ ارسال شد',redo:'برگشت برای اصلاح',done:'تحویل بیمار شد',cancel:'لغو شد'};
const LSTC={new:'wait',recv:'rev',making:'rev',ready:'done',redo:'settle',done:'done',cancel:''};
const PAY_K={cash:'نقد',card:'کارت / واریز',chq:'چک',arc:'پرداخت قبلی (پرونده‌ی کاغذی)'},PAY_ST={ok:['done','دریافت شد'],wait:['wait','در انتظار سررسید'],bounce:['settle','برگشت خورد']};
const FX3QW='استعلام قیمت؛ برند را بعداً انتخاب می‌کند';/* this reason opens the price quote */
const UN_WHY=[FX3QW,'قیمت','ترس از جراحی','زمان مناسب نیست','مشورت با خانواده','مقایسه با کلینیک دیگر','سایر'];
