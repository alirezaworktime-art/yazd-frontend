const PERSIAN_NUMBER_FORMAT=new Intl.NumberFormat('fa-IR');
const formatNumber=n=>PERSIAN_NUMBER_FORMAT.format(Math.round(n));
const toEnglishDigits=s=>String(s||'').replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
const parseNumber=s=>Number(toEnglishDigits(s).replace(/[^\d]/g,''))||0;
/* a rate, percent, quantity or number of hours with a decimal part: «۷٫۵», «۷/۵», «7,5» and «۷٬۵» are 7.5 (not for amounts, where a comma separates thousands) */
const normalizeDecimalText=s=>toEnglishDigits(s).trim().replace(/[٫٬،,\/]/g,'.');
/* a typed percent as plain digits */
const percentText=s=>normalizeDecimalText(s).replace(/[^\d.]/g,'');
const fmtInput=v=>{const n=parseNumber(v);return n?n.toLocaleString('en-US'):''};
const toPersianDigits=s=>String(s??'').replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
/* a percent written beside the amount counted with it keeps its decimal part: 62.5 is «۶۲.۵» (formatNumber would write ۶۳) */
const formatPlainPercent=v=>toPersianDigits(String(Number(v)||0));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const formatToman=n=>formatNumber(n)+' تومان';

const parseWholeNumber=v=>parseInt(toEnglishDigits(v||'').replace(/[^\d]/g,''),10)||0;
