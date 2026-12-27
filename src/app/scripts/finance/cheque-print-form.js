/* cheque printing */
function convertNumberToPersianWords(n){n=Math.floor(Math.abs(+n||0));if(!n)return 'صفر';const O=['','یک','دو','سه','چهار','پنج','شش','هفت','هشت','نه'],T=['ده','یازده','دوازده','سیزده','چهارده','پانزده','شانزده','هفده','هجده','نوزده'],D=['','','بیست','سی','چهل','پنجاه','شصت','هفتاد','هشتاد','نود'],H=['','یکصد','دویست','سیصد','چهارصد','پانصد','ششصد','هفتصد','هشتصد','نهصد'],S=['','هزار','میلیون','میلیارد','هزار میلیارد'];
  const three=x=>{const h=Math.floor(x/100),r=x%100,p=[];if(h)p.push(H[h]);if(r>=10&&r<20)p.push(T[r-10]);else{const d=Math.floor(r/10),o=r%10;if(d)p.push(D[d]);if(o)p.push(O[o])}return p.join(' و ')};
  const parts=[];let i=0;while(n>0){const c=n%1000;if(c)parts.unshift(three(c)+(S[i]?' '+S[i]:''));n=Math.floor(n/1000);i++}return parts.join(' و ')}
function convertOrdinalToPersianWords(n){const w=convertNumberToPersianWords(n);return n===1?'یکم':w.endsWith('سه')?w.slice(0,-2)+'سوم':w.endsWith('سی')?w+'‌ام':w+'م'}
function convertJalaliDateToWords(iso){const p=toEnglishDigits(formatJalaliDay(iso)).split('/').map(Number);return `${convertOrdinalToPersianWords(p[2])} ${PERSIAN_MONTH_NAMES[p[1]-1]} ${convertNumberToPersianWords(p[0])}`}
const chequePrintSettings={get(k,d){try{const v=localStorage.getItem('implantChq_'+k);return v===null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem('implantChq_'+k,v)}catch(e){}}};
let chequePrintState={unit:'r'};
function openChq(o={}){chequePrintState=Object.assign({unit:chequePrintSettings.get('unit','r')},o);$('cp_to').value=o.to||chequePrintSettings.get('to',settings.clinic||'');$('cp_nid').value=chequePrintSettings.get('nid','');$('cp_amt').value=o.amount?formatNumber(o.amount):'';$('cp_day').value=o.due?formatJalaliDay(o.due):'';$('cp_for').value=o.for||'';
  $('cp_dx').value=chequePrintSettings.get('dx','0');$('cp_dy').value=chequePrintSettings.get('dy','0');$('cpMsg').textContent='';updateChequePrintHints();$('cpSheet').hidden=false}
function updateChequePrintHints(){const a=parseInt(toEnglishDigits($('cp_amt').value).replace(/[^\d]/g,''),10)||0,u=chequePrintState.unit||'r',v=u==='r'?a*10:a;
  $('cp_amtH').textContent=a?`روی چک: ${convertNumberToPersianWords(v)} ${u==='r'?'ریال':'تومان'}`:'';const iso=parseJalaliDate($('cp_day').value.trim());$('cp_dayH').textContent=iso?convertJalaliDateToWords(iso):'';
  document.querySelectorAll('[data-cpu]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.cpu===u))}
/* reception: before the impression the cheques of the surgery part only (a message names the others); the prosthesis cheques, opened or due, in a table and a sum of their own */
function printChqReceipt(){if(!currentPatientFile||!currentPatientFile.j)return;const j=currentPatientFile.j,r=fromDoc(currentPatientFile.id,j.data||{}),h=r.h||{},closed=isProsthesisMoneyHidden(j),apart=showsProsthesisApart(j),A=(j.pays||[]).filter(p=>p.kind==='chq'&&p.st!=='del').sort((a,b)=>(a.due||'').localeCompare(b.due||'')),S=closed||apart?A.filter(p=>!isProsthesisPay(p)):A,Q=A.filter(p=>!S.includes(p));
  if(!A.length){alertMsg('چکی برای این بیمار ثبت نشده.');return}if(closed&&!S.length){alertMsg(`چکی برای پارت جراحی ثبت نشده؛ ${formatNumber(Q.length)} چک برای پروتز است. اول «علی‌الحساب پارت پروتز» را باز کنید.`);return}
  const E=x=>esc(String(x??'')),table=(C,title)=>{const tot=C.reduce((x,p)=>x+(Number(p.amount)||0),0);return `${title?`<h2>${title}</h2>`:''}<table><thead><tr><th>ردیف</th><th>شماره چک</th><th>بانک</th><th>سررسید</th><th>مبلغ (تومان)</th><th>وضعیت</th></tr></thead><tbody>${C.map((p,i)=>`<tr><td>${formatNumber(i+1)}</td><td>${E(toPersianDigits(p.no||'—'))}</td><td>${E(p.bank||'—')}</td><td>${E(toPersianDigits(toEnglishDigits(formatJalaliDay(p.due))))}</td><td>${formatNumber(p.amount)}</td><td>${E((PAYMENT_STATUS_PILLS[p.st]||['',p.st||''])[1])}</td></tr>`).join('')}
<tr class="tot"><td colspan="4">جمع (${formatNumber(C.length)} چک)</td><td colspan="2">${formatNumber(tot)}</td></tr></tbody></table>
<p>جمع به حروف: <b>${E(convertNumberToPersianWords(tot))} تومان</b></p>`};
  if(closed&&Q.length)toast(`${formatNumber(Q.length)} چک پروتز در این رسید نیست.`);
  printHTML(`<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><title>رسید چک‌ها</title><style>@page{size:A5;margin:12mm}body{font-family:Vazirmatn,Tahoma,sans-serif;font-size:10.5pt;color:#000}h1{font-size:14pt;margin:0 0 2mm;text-align:center}h2{font-size:11pt;margin:5mm 0 0}.sub{text-align:center;margin:0 0 6mm;color:#333}table{width:100%;border-collapse:collapse;margin:4mm 0}th,td{border:1px solid #555;padding:2mm;text-align:center}th{background:#eee}.tot{font-weight:700}.sig{display:flex;justify-content:space-between;margin-top:16mm}.sig div{width:45%;border-top:1px solid #000;padding-top:2mm;text-align:center}</style></head><body>
<h1>${E(settings.clinic||'کلینیک')}</h1><p class="sub">رسید دریافت چک — تاریخ ${E(toPersianDigits(toEnglishDigits(formatJalaliDay(getTehranDayIso()))))}</p>
<p>بیمار: <b>${E(h.name||'')}</b>${h.nid?' — کد ملی '+E(toPersianDigits(h.nid)):''}${h.phone?' — موبایل '+E(toPersianDigits(h.phone)):''}</p>
${S.length?table(S,closed||apart?'پارت جراحی':''):''}${apart&&Q.length?table(Q,'پارت پروتز'):''}<div class="sig"><div>امضای بیمار</div><div>امضای مشاور / کلینیک</div></div></body></html>`)}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('button');if(!t)return;
  if(t.id==='cpOpen'){openChq();return}
  if(t.dataset.chqp!==undefined){const id=t.dataset.chqp,P=[...dueCheques,...((currentPatientFile&&currentPatientFile.j&&currentPatientFile.j.pays)||[])].find(x=>x.id===id);let nm='';try{nm=P&&P.name||(currentPatientFile?fromDoc(currentPatientFile.id,currentPatientFile.j.data||{}).h.name:'')}catch(x){}openChq(P?{amount:P.amount,due:P.due,for:nm?'طرح درمان '+nm:''}:{for:nm?'طرح درمان '+nm:''});return}
  if(t.hasAttribute('data-chqr')){printChqReceipt();return}
  if(t.dataset.cpu){chequePrintState.unit=t.dataset.cpu;updateChequePrintHints();return}
  if(t.id==='cpGo'){printChq();return}
  if(t.id==='cpClose'){$('cpSheet').hidden=true;return}});
document.addEventListener('input',e=>{if(e.target&&(e.target.id==='cp_amt'||e.target.id==='cp_day'))updateChequePrintHints()});
