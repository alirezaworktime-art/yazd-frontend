/* ---------- m48a (owner, 2026-11-18) — page only:
   (1) money boxes get thousands separators while typing (also when a digit is edited in the middle); «نقد دریافتی امروز», the payment amount and the cheque amounts of
       «تعیین تکلیف مالی» also show the amount in words (میلیون / هزار) under the box;
   (2) plan form: «بیمار نیاز به مشاوره‌ی دندانپزشک عمومی دارد» (F.h.gen, note F.h.genN) — a banner for the consultant in the form and for everyone in the patient file;
   (3) consultant: the button «درمان‌های انتخاب نشده در طرح درمان» is large and coloured, and is also in the floating bar at the bottom;
   (5) the file comments (typed and pen) are printed in «PDF طرح» and in the PDF of paper files; pen comments show their image in «همه‌ی توضیح‌ها», which can be printed;
   (7) bug: after an error in «ثبت نهایی» (brand not chosen …) the next press skipped the four «نتیجه‌ی مشاوره» choices and used the old one. ---------- */
/* (1) */
const groupDigitsByThousands=v=>toEnglishDigits(String(v)).replace(/[^\d]/g,'').replace(/^0+(?=\d)/,'').replace(/\B(?=(\d{3})+(?!\d))/g,',');
function tomanAmountInWords(n){n=Math.floor(Number(n)||0);if(n<1000)return n?formatNumber(n)+' تومان':'';const P=[];const b=Math.floor(n/1e9),m=Math.floor(n%1e9/1e6),k=Math.floor(n%1e6/1e3),r=n%1e3;if(b)P.push(formatNumber(b)+' میلیارد');if(m)P.push(formatNumber(m)+' میلیون');if(k)P.push(formatNumber(k)+' هزار');if(r)P.push(formatNumber(r));return P.join(' و ')+' تومان'}
const isMoneyInput=i=>!!i&&i.tagName==='INPUT'&&i.matches&&i.matches('input.price,input.mny,#pc_cash,#py_amount,[data-m12a]')&&!i.readOnly&&!i.disabled;
const hasMoneyWordsHint=i=>i.matches('#pc_cash,#py_amount,[data-m12a],#pl9_rcv');
function showMoneyWordsHint(i){try{if(!i||!hasMoneyWordsHint(i))return;let w=i.nextElementSibling;if(!w||!w.classList||!w.classList.contains('m48w')){w=document.createElement('small');w.className='m48w';i.insertAdjacentElement('afterend',w)}w.textContent=tomanAmountInWords(parseNumber(i.value))}catch(e){}}
__onReady(()=>{document.addEventListener('input',e=>{const i=e.target;if(!isMoneyInput(i))return;try{const raw=i.value,en=toEnglishDigits(raw);
  if(!/[.\/٫%]/.test(en)&&en.replace(/[^\d]/g,'').length>=4){const f=groupDigitsByThousands(raw);if(f!==raw){let pos=null;try{pos=i.selectionStart}catch(x){}const right=pos==null?0:toEnglishDigits(raw.slice(pos)).replace(/[^\d]/g,'').length;i.value=f;
      if(pos!=null&&document.activeElement===i){let c=f.length,d=0;while(c>0&&d<right){c--;if(/\d/.test(f[c]))d++}try{i.setSelectionRange(c,c)}catch(x){}}}}
  showMoneyWordsHint(i)}catch(x){}});
document.addEventListener('focusin',e=>{const i=e.target;if(isMoneyInput(i))showMoneyWordsHint(i)});});
