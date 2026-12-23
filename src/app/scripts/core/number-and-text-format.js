const FA_NF=new Intl.NumberFormat('fa-IR');
const fa=n=>FA_NF.format(Math.round(n));
const toEn=s=>String(s||'').replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
const num=s=>Number(toEn(s).replace(/[^\d]/g,''))||0;
/* a rate, percent, quantity or number of hours with a decimal part: «۷٫۵», «۷/۵», «7,5» and «۷٬۵» are 7.5 (not for amounts, where a comma separates thousands) */
const decEn=s=>toEn(s).trim().replace(/[٫٬،,\/]/g,'.');
/* a typed percent as plain digits */
const percentText=s=>decEn(s).replace(/[^\d.]/g,'');
const fmtInput=v=>{const n=num(v);return n?n.toLocaleString('en-US'):''};
const faD=s=>String(s??'').replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const money=n=>fa(n)+' تومان';

const mnum=v=>parseInt(toEn(v||'').replace(/[^\d]/g,''),10)||0;
