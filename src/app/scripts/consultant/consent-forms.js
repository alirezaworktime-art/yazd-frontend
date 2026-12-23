/* (surgActual − calcReimplantReduction: merged into surgery/surgery-day.js) */
/* g) replacing a returned / exchanged cheque: the number of the old cheque goes into the note (shown in lists and Excel) */
/* h) who signs the consent: the patient, or a guardian with name and relation */
function readGuardianSigner() { if (!planForm) return; const g = document.querySelector('#sgnSheet [data-ex1g="1"]'); const on = g && g.getAttribute('aria-pressed') === 'true';
  if (!on) { delete planForm.h.guard; return true } const name = ($('ex1_gname') || {}).value || '', rel = ($('ex1_grel') || {}).value || '';
  if (!name.trim()) { $('sgnMsg').className = 'msg err'; $('sgnMsg').textContent = 'نام ولی / قیم را بنویسید.'; return false }
  planForm.h.guard = { name: name.trim().slice(0, 80), rel: rel.trim().slice(0, 40) }; return true }
function bindGuardianChips() { document.querySelectorAll('#sgnSheet [data-ex1g]').forEach(t => { t.onclick = () => { document.querySelectorAll('#sgnSheet [data-ex1g]').forEach(b => b.setAttribute('aria-pressed', String(b === t))); const w = $('ex1GW'); if (w) w.hidden = t.dataset.ex1g !== '1' } }) }
/* openSign: the guardian chips are set in its single definition (consultant/consent-signature.js) */

/* ---------- cl15 #13 (owner, 2026-12-12): the clinic's implant contract and its three consent forms join the consent ----------
   Texts: the owner's Word files (REV.4 قرارداد ایمپلنت, رضایت‌نامه‌ی دندان سالم / نزدیک به عصب / بیهوشی), word for word except the blanks.
   - the contract: for every plan (it is signed when the patient accepts); the payment lines come from this patient's own terms (buildPaymentTermsText).
   - healthy tooth: the plan doctor's chip «دندان سالم» (section رضایت‌نامه).
   - near the nerve: the chip «نزدیک به عصب» or an impacted-tooth surgery (consentClauseKeys 'nerve'); replaces the short cons2 clause.
   - anesthesia: the chip «بیهوشی» or the plan's anesthesia time (consentClauseKeys 'sed'); replaces the short cons2 clause.
   Blanks are filled from the file (name, national id, paper / site file number); what the file does not have stays a blank line. */
const CONSENT_BLANK_LINE = '……………………';
function consentPatientIdentity(r) { const h = (r && r.h) || {}; return { name: String(h.name || '').trim() || CONSENT_BLANK_LINE, nid: h.nid ? toPersianDigits(String(h.nid)) : CONSENT_BLANK_LINE, file: h.file ? toPersianDigits(String(h.file)) : CONSENT_BLANK_LINE } }
function hasConsultChipMatch(r, re) { const s = ((r && r.s) || {}).cons || {}, sel = s.sel || {}; return Object.keys(sel).some(k => sel[k] && re.test(k)) }
function consentFormKeys(r) { const K = []; let c2 = []; try { c2 = consentClauseKeys(r) } catch (e) { }
  if (hasConsultChipMatch(r, /سالم/)) K.push('healthy'); if (c2.includes('nerve') || hasConsultChipMatch(r, /عصب/)) K.push('nerve'); if (c2.includes('sed') || hasConsultChipMatch(r, /بیهوشی/)) K.push('anes'); return K }
function consentPaymentTerms(r) { let t = {}; try { t = buildPaymentTermsText(getPlanView(r, 1), getEffectiveBrand(r)) || {} } catch (e) { } return { s: t.surg || CONSENT_BLANK_LINE, p: t.pros || 'این طرح پارت پروتز ندارد.' } }
function implantContractText(r) { const w = consentPatientIdentity(r), p = consentPaymentTerms(r);
  return `قرارداد ایمپلنت
این قرارداد فی مابین بیمار و کلینیک دندانپزشکی شهید رهنمون (علوی) منعقد میگردد. که از این پس طرف اول قرارداد با نام کلینیک و طرف دوم قرارداد با نام بیمار ذکر خواهد شد.
این قرارداد در 12 بند تنظیم شده است و بیمار با مطالعه دقیق قرارداد و با امضاء و اثر انگشت در پایان قرارداد موافقت خود را با کلیه بندهای موجود در قرارداد تایید مینماید.
ایمپلنتها در این مرکز به صورت دو پارتی میباشد:
پارت اول: پارت جراحی
پارت دوم: پارت پروتز (روکش)
شرایط پرداخت در پارت جراحی: ${p.s}
شرایط پرداخت در پارت پروتز (روکش): ${p.p}
مراحل کاشت ایمپلنت:
در مرحله جراحی پایه های ایمپلنت در فک قرار داده خواهد شد و پس از بهبودی کامل لثه (که طبق نظر پزشک متخصص فک و صورت بین 3 الی 4 ماه بطول می انجامد) واحد پذیرش جهت اخذ نوبت برای مرحله دوم جراحی (بستن پیچهای فرم دهنده لثه) با بیمار تماس خواهند گرفت (در صورت عدم فیل شدن (خارج شدن پایه)). مجددا واحد پذیرش بعد از گذشت 10 الی 14 روز بعد از مرحله دوم جراحی جهت اولین جلسه قالبگیری با بیمار تماس خواهند گرفت.
جلسه تحویل روکش ها 25 الی 45 روز بعد از جلسه قالبگیری میباشد.
تبصره: در تعدادی از بیماران به علت آناتومی فک و تعداد ایمپلنت بالا طبق نظر پزشک تعداد جلسات قالبگیری بین 3 الی 5 جلسه و مدت زمان تحویل روکش ها بعضا تا 3 ماه بطول می انجامد.
2) گارانتی ایمپلنتها:
پایه های ایمپلنت دارای 10 سال گارانتی میباشد.
پارت پروتز (روکش ایمپلنت) دارای 5 ماه گارانتی میباشد.
در صورت گذشت مدت زمانهای اعلام شده نیاز به درمان خاصی برای پایه و یا روکش باشد هزینه آن برعهده بیمار خواهد بود.
3) در صورتی که به هر علتی پایه های ایمپلنت فیل گردد (خارج شود) مراحل جراحی بدون هزینه دوباره تکرار میگردد. لازم بذکر است جراحی مجدد ایمپلنت بدون هزینه میباشد و در صورت جراحی های جانبی هزینه های آن بر عهده خود بیمار میباشد.
4) در صورتی که به هر علتی پایه های ایمپلنتها فیل شود (خارج شود) 3 ماه بعد از آن واحد پذیرش جهت کاشت مجدد با بیمار تماس خواهند گرفت و چنانچه تحت هر شرایطی حداکثر 4 ماه بعد از خارج شدن پایه های ایمپلنت بیمار جهت کاشت مجدد مراجعه ننماید گارانتی ایمپلنتها باطل و هزینه کاشت مجدد بر عهده بیمار خواهد بود.
5) مبالغ مرحله پروتز (روکش) به قیمت روز محاسبه خواهد شد و هزینه آن در جلسه اول قالبگیری دریافت خواهد شد. در برخی از بیماران تعداد روکش های اعلام شده در پارت جراحی بصورت تقریبی میباشد و این امکان وجود دارد که در زمان طراحی روکش ها تعداد آن ها کمتر و یا بیشتر شود.
6) در صورتی که واحد پذیرش جهت مرحله قالبگیری با بیمار تماس و به هر علتی بیمار پاسخگو نباشد و یا در نوبت داده شده مراجعه نکند با گذشت مدت زمان 4 ماه از تاریخ جراحی، گارانتی ایمپلنتها باطل میگردد و کلینیک هیچگونه مسئولیتی در قبال جبران خسارتهای احتمالی برای پایه ها نخواهد داشت.
7) در صورتی که واحد پذیرش جهت تحویل روکش با بیمار تماس بگیرند و به هر علتی بیمار پاسخگو نباشد و یا در نوبت داده شده مراجعه نکند با گذشت مدت زمان یک ماه از تاریخ اولین تماس واحد پذیرش، گارانتی ایمپلنتها باطل و چنانچه منجر به قالبگیری مجدد شود هزینه قالبگیری و اصلاحیه روکش و یا ساخت مجدد بر عهده بیمار خواهد بود.
8) در صورتی که مراجعه کننده به بیماری خاصی مبتلا باشد و در پرونده خود ذکر ننماید عواقب و عوارض آن بر عهده بیمار خواهد بود.
9) در صورتی که به بیمار اطلاع داده شود تا جهت معاینه بعد از ایمپلنت و یا انجام جراحی های جانبی در تاریخ مشخصی به کلینیک مراجعه نماید و بیمار تحت هر شرایطی مراجعه ننماید عواقب و عوارض آن بر عهده بیمار میباشد و همچنین در صورتی که آسیبی به پایه های ایمپلنت و روکش ها وارد شود گارانتی آن باطل و کلینیک هیچگونه مسئولیتی در قبال جبران خسارت نخواهد داشت.
در صورتی که بیمار به تعهدات مالی خود عمل نکند (عدم ثبت چک، عدم وصول چک، عدم تحویل چک و غیره) گارانتی ایمپلنتها از طرف شرکت باطل و صدور گارانتی مجدد مشروط به پرداخت 30 درصد هزینه کل پارت جراحی و یا پارت پروتز (روکش) میباشد.
داروهای تجویز شده و همچنین مراقبتها و دستورالعملهای تجویز شده بعد از جراحی و بعد از تحویل روکش برای بیمار لازم الاجرا میباشد و در صورت عدم رعایت دستورالعملها عواقب و عوارض بجا مانده بر عهده بیمار میباشد.
گرافی های (OPG، CBCT) بیمار تا دوهفته بعد از تاریخ جراحی در کلینیک نگهداری خواهد شد لذا بیمارانی که نیاز به گرافی خود دارند یک هفته بعد از تاریخ جراحی جهت تحویل گرافی ها به کلینیک مراجعه بفرمایند.
اینجانب ${w.name} با کد ملی ${w.nid} و شماره پرونده ${w.file} ضمن پذیرش طرح درمان پیشنهادی پزشک معالج و همچنین مطالعه دقیق کلیه بندهای قرارداد ایمپلنت موافقت خود را با انجام درمان پیشنهادی اعلام می دارم و پزشکان و کادر درمان این مرکز را از کلیه اقدامات درمانی که در مورد نامبرده به اجرا خواهند گذاشت بری الذمه و بری الدیه میدانم.` }
function consentFormText(k, r) { const w = consentPatientIdentity(r), head = 'اینجانب ' + w.name + ' فرزند ' + CONSENT_BLANK_LINE + ' به شماره ملی ' + w.nid;
  if (k === 'healthy') return `رضایت‌نامه‌ی دندان سالم
موضوع: رضایت درمان
${head} با توجه به اینکه نظر پزشک معالج به آن است که دندانهایم قابلیت نگهداری دارد لذا با علم به این موضوع رضایت کامل خود را از کشیدن کلیه دندانهایم اعلام میدارم و پزشکان و کادر درمان را از کلیه اقدامات درمانی که در مورد اینجانب به اجرا خواهند گذاشت را بری الذمه و بری الدیه میدانم.`;
  if (k === 'nerve') return `رضایت‌نامه‌ی نزدیک به عصب
موضوع: رضایت درمان
${head} با توجه به اینکه دندان ${CONSENT_BLANK_LINE} نیاز به جراحی دارد و کادر درمان عواقب احتمالی آن که آسیب دیدن عصب و بی حسی فک میباشد را به اطلاع اینجانب رسانده اند لذا رضایت کامل خود را از انجام این طرح درمان اعلام میدارم و پزشکان و کادر درمان را از کلیه اقدامات درمانی که در مورد اینجانب به اجرا خواهند گذاشت را بری الذمه و بری الدیه میدانم.`;
  if (k === 'anes') return `رضایت‌نامه‌ی بیهوشی
موضوع: رضایت درمان تحت بیهوشی
اینجانب ${w.name} با توجه به اینکه جهت درمان دندانها نیاز به بیهوشی کامل میباشد و کادر درمان اطلاعات کافی در خصوص بیهوشی و عواقب آن را در اختیار اینجانب گذاشته اند بدین وسیله رضایت کامل خود را از انجام بیهوشی فوق اعلام میدارم و پزشکان و کادر درمان این مرکز را از کلیه اقدامات درمانی که در مورد نامبرده به اجرا خواهند گذاشت بری الذمه و بری الدیه میدانم.
شاهد: ${CONSENT_BLANK_LINE}`;
  return '' }
/* everything added after the clinic's consent text: the contract, then each form this plan needs (consentText, consultant/consent-signature.js) */
function buildConsentDocumentsText(r) { try { return '\n\n' + implantContractText(r) + consentFormKeys(r).map(k => '\n\n' + consentFormText(k, r)).join('') } catch (e) { console.error('cl15 consents', e); return '' } }
