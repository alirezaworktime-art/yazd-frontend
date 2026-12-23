/* ---------- consent + signature ---------- */
const DEFAULT_CONSENT=`اینجانب {name} با آگاهی کامل و با رضایت شخصی، انجام طرح درمان ایمپلنت و درمان‌های همراه آن را که توسط پزشک معالج در {clinic} برایم توضیح داده شده است، می‌پذیرم.
۱. روش درمان، مراحل، مدت تقریبی درمان و گزینه‌های درمانی جایگزین برای من توضیح داده شد و فرصت پرسیدن سؤال داشتم.
۲. می‌دانم که مانند هر جراحی دیگری، عوارضی مانند درد، تورم، کبودی، خونریزی، عفونت، بی‌حسی موقت یا در موارد نادر طولانی لب و چانه، درگیری سینوس و عدم جوش خوردن یا از دست رفتن ایمپلنت ممکن است رخ دهد و در این صورت درمان تکمیلی لازم می‌شود.
۳. سابقه‌ی پزشکی، داروهای مصرفی و حساسیت‌های خود را به‌طور کامل و صحیح اعلام کرده‌ام و مسئولیت اعلام نکردن آن‌ها با خودم است.
۴. متعهد می‌شوم دستورات بهداشتی و دارویی پزشک را رعایت کنم، در نوبت‌های کنترل حاضر شوم و از استعمال دخانیات در دوره‌ی درمان پرهیز کنم.
۵. هزینه‌ها و شرایط پرداخت که در این طرح درمان نوشته شده است را مطالعه کرده و می‌پذیرم. قیمت‌ها تقریبی است و تغییر طرح درمان می‌تواند هزینه را تغییر دهد.`;
const consentText=r=>(settings.consent||DEFAULT_CONSENT).replace(/\{name\}/g,(r.h.name||'').trim()||'……………').replace(/\{clinic\}/g,settings.clinic||'کلینیک')+consentClausesText(r)+(typeof buildConsentDocumentsText==='function'?buildConsentDocumentsText(r):'');/* cl15 #13: contract + forms (consultant/cl15-consents.js) */

/* ---- cons2: extra consent clauses chosen by the plan ---- */
const DEFAULT_CONSENT_CLAUSES={
 ext:'کشیدن دندان‌ها: به اطلاع من رسیده که به نظر پزشک معالج دندان‌های تعیین‌شده در این طرح قابلیت نگهداری ندارند. با علم به این موضوع، رضایت کامل خود را از کشیدن این دندان‌ها اعلام می‌دارم.',
 nerve:'جراحی نزدیک به عصب: به اطلاع من رسیده که جراحی دندان‌های تعیین‌شده نیاز به جراحی دارد و احتمال آسیب دیدن عصب و بی‌حسی موقت یا دائمی لب، چانه و فک وجود دارد. با علم به این عوارض، رضایت کامل خود را از انجام این جراحی اعلام می‌دارم.',
 sed:'درمان تحت بیهوشی یا آرام‌بخشی: به اطلاع من رسیده که درمان نیاز به بیهوشی یا آرام‌بخشی (سدیشن) دارد و کادر درمان اطلاعات کافی در خصوص آن و عوارض احتمالی‌اش را در اختیار من گذاشته‌اند. بدین وسیله رضایت کامل خود را از انجام بیهوشی یا آرام‌بخشی اعلام می‌دارم.',
 minor:'بیمار زیر ۱۸ سال است. اینجانب ……………………… به عنوان ولی یا قیم قانونی بیمار، این رضایت‌نامه را خوانده و با آگاهی کامل امضا می‌کنم.'};
const CONSENT_CLAUSE_LABELS={ext:'کشیدن دندان‌ها (کشیدن کامل یا ۸ دندان و بیشتر)',nerve:'جراحی نزدیک به عصب (دندان نهفته یا تیک «نزدیک به عصب»)',sed:'بیهوشی یا سدیشن (بخش «زمان بیهوشی»)',minor:'ولی یا قیم برای بیمار زیر ۱۸ سال'};
/* anesthesia in a plan: «بیهوشی عمومی» or «سدیشن» ticked, or the old anesthesia time (text / count) */
function planHasAnesthesia(S){const an=(S&&S.anes)||{},ai=an.isel||{};return !!((an.text&&String(an.text).trim())||parseNumber(an.cnt)||ai['ga:on']||ai['sd:on'])}
function consentClauseKeys(r){const S=(r&&r.s)||{},K=[];const sel=x=>x&&x.sel?x.sel:{};
  const ext=S.ext||{};const nExt=Object.keys(sel(ext)).filter(k=>sel(ext)[k]).length,jc=ext.jc||{};
  if(nExt>=8||parseNumber(jc.U)>=8||parseNumber(jc.L)>=8||(parseNumber(jc.U)&&parseNumber(jc.L)))K.push('ext');
  const sg=S.surg||{},cs=S.cons||{};
  const isel=sg.isel||{};if(Object.keys(sel(sg)).some(k=>sel(sg)[k])||Object.keys(isel).some(k=>isel[k])||Object.keys(sel(cs)).some(k=>sel(cs)[k]&&/عصب/.test(k)))K.push('nerve');
  if(planHasAnesthesia(S))K.push('sed');
  const age=parseNumber((r&&r.h&&r.h.age)||'');if(age&&age<18)K.push('minor');
  return K}
/* cl15 #13: «نزدیک به عصب» and «بیهوشی» are the clinic's own full forms now (consultant/cl15-consents.js), not short clauses */
function consentClausesText(r){const C=Object.assign({},DEFAULT_CONSENT_CLAUSES,settings.cons2||{});const K=consentClauseKeys(r).filter(k=>C[k]&&!(typeof buildConsentDocumentsText==='function'&&(k==='nerve'||k==='sed')));if(!K.length)return '';
  return '\n\nبندهای تکمیلی:\n'+K.map((k,i)=>(i+1)+'. '+C[k]).join('\n')}
