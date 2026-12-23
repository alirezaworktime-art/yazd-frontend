
/* ---------- arc11: paper files — (1) next stage «آنکاوری»: 1…7 months after the last treatment; (2) «ایمپلنت مجدد» inside «پایه ایمپلنت» (which tooth was re-implanted,
   price typed by the clinic, default 0); (3) «جراحی GBR*» beside GBR ۱/۲/۳, with a count, GBR tariff ---------- */

__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-a11re]');if(!t||!paperFile)return;e.preventDefault();e.stopPropagation();
  paperFile.op.add('imp');paperFile.op.add('reimp');const l=addPaperLine('reimp');paperFile.dirty=true;const sc=window.scrollY;renderPaperFileEditor();window.scrollTo(0,sc);
  const el=document.querySelector(`.a6l[data-l="${l.id}"]`);if(el)el.scrollIntoView({behavior:'smooth',block:'nearest'})},true);});
/* (1) uncover: 1…7 months after the last treatment */
const getLastPaperTreatmentDay=()=>paperFile.lines.map(l=>l.day).filter(Boolean).sort().pop()||getTehranDayIso();
function showUncoverMonthsChoice(){const i=$('a6Due');if(!i||!paperFile||paperFile.stage!=='unc')return;const lab=i.closest('label');if(!lab||$('a11M'))return;
  const last=getLastPaperTreatmentDay(),cur=paperFile.dueJ?parseJalaliDate(paperFile.dueJ):'';
  const d=document.createElement('div');d.id='a11M';d.className='a11m';
  d.innerHTML=`<span>آنکاوری چند ماه بعد از آخرین درمان (${esc(formatJalaliDay(last))})</span><div class="chips" role="group" aria-label="آنکاوری چند ماه بعد">${[1,2,3,4,5,6,7].map(m=>`<button type="button" class="chip" data-a11m="${m}" aria-pressed="${!!cur&&cur===addMonths(last,m)}">${formatNumber(m)} ماه بعد</button>`).join('')}</div>`;
  lab.parentNode.insertBefore(d,lab)}
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-a11m]');if(!t||!paperFile)return;e.preventDefault();e.stopPropagation();
  const m=+t.dataset.a11m,last=getLastPaperTreatmentDay();let d=addMonths(last,m);const clamp=d<getTehranDayIso();if(clamp)d=getTehranDayIso();
  paperFile.dueTouched=true;paperFile.dueJ=formatJalaliDay(d);paperFile.dirty=true;const i=$('a6Due');if(i)i.value=paperFile.dueJ;
  const hh=$('a6DueH');if(hh)hh.textContent=clamp?`${formatNumber(m)} ماه بعد از آخرین درمان گذشته است؛ امروز گذاشته شد. تاریخ درست را بزنید.`:`${formatNumber(m)} ماه بعد از آخرین درمان`;
  document.querySelectorAll('[data-a11m]').forEach(b=>b.setAttribute('aria-pressed',String(b===t)))},true);
/* typing a date by hand clears the month chips */
document.addEventListener('input',e=>{if(e.target&&e.target.id==='a6Due')document.querySelectorAll('[data-a11m]').forEach(b=>b.setAttribute('aria-pressed','false'))});});
