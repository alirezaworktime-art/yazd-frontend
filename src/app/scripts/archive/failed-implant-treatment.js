
/* ---------- m29 (owner, 2026-11-14): paper files («پرونده‌ی جا مانده») — (1) treatment «فیلد شدن ایمپلنت» beside «پایه ایمپلنت», with «کاشت مجدد N ماه بعد» (a reception task
   on that date); (2) «معاینه» and «پیگیری» as the patient's next step (sub-stages with a date; the main stage is not changed); (3) reception finds a paper file by name,
   file number or national id (quick search and archive) and continues it with «ادامه‌ی درمان» ---------- */
const REIMPLANT_REMINDER_MONTHS=[1,2,3,4,5,6,7,8,9,10,11,12,18,24],FOLLOW_UP_SUB_STAGES={exam:'معاینه',fup:'پیگیری'};
/* what was placed on that tooth before the failure (from the «پایه ایمپلنت» lines of this file) */
function failedImplantPreviousLines(l){try{return (l.teeth||[]).map(t=>{const c=paperFile.lines.filter(x=>(x.k==='imp'||x.k==='sub'||x.k==='reimp')&&x.id!==l.id&&(x.teeth||[]).includes(t)&&x.day&&(!l.day||x.day<=l.day)).sort((p,q)=>String(q.day).localeCompare(String(p.day)))[0];if(!c)return '';const m=(c.imp||{})[t]||{},b=m.b||c.b||'';return toothTxt([t])+': '+(b||'برند نامشخص')+(m.d||m.l?' '+toPersianDigits(String(m.d||'؟'))+'×'+toPersianDigits(String(m.l||'؟')):'')+' (کاشت '+formatJalaliDay(c.day)+')'}).filter(Boolean).join(' · ')}catch(e){return ''}}
const buildReimplantReminderText=l=>{try{if(!l.rm||!l.day)return '';let d=addMonths(l.day,Number(l.rm));if(d<getTehranDayIso())d=getTehranDayIso();return 'در '+formatJalaliDay(d)+' در کارتابل منشی «کاشت دوباره‌ی ایمپلنت — نوبت جراحی بدهید» می‌آید.'}catch(e){return ''}};
function showFailedImplantLine(h,l){if(!l||l.k!=='ifail')return h;try{
  const rm=`<label class="f m29rm">کاشت مجدد<select data-m29rm="${l.id}"><option value="">بدون نوبت خودکار</option>${REIMPLANT_REMINDER_MONTHS.map(n=>`<option value="${n}"${Number(l.rm)===n?' selected':''}>${formatNumber(n)} ماه بعد</option>`).join('')}</select><small class="a6def" data-m29h="${l.id}">${esc(buildReimplantReminderText(l))}</small></label>`;
  h=h.replace(/<label class="f">تعرفه‌ی هر واحد[\s\S]*?<\/label><div class="a6amt">[\s\S]*?<\/div>/,rm);
  h=h.replace(/<div class="a6sut">[\s\S]*?<\/div><\/div>/,'');
  const i=h.indexOf('<div class="a8ds"');if(i>=0)h=h.slice(0,i)+'</div>';
  const w=failedImplantPreviousLines(l);h=h.replace(/<p class="note a6tn">[\s\S]*?<\/p>/,`<p class="note a6tn">${l.teeth.length?'ایمپلنت شکست‌خورده: '+esc(toothTxt(l.teeth))+(w?'<br><span class="m29was">'+esc(w)+'</span>':''):'دندانِ ایمپلنتی که شکست خورده را بزنید'} · بدون هزینه</p>`)}catch(e){}return h}

__onReady(()=>{document.addEventListener('change',e=>{const t=e.target;if(!t||!t.dataset||!t.dataset.m29rm||!paperFile)return;const l=paperFile.lines.find(x=>x.id===t.dataset.m29rm);if(!l)return;l.rm=t.value;paperFile.dirty=true;const s=document.querySelector(`[data-m29h="${l.id}"]`);if(s)s.textContent=buildReimplantReminderText(l)});});
/* the next step: two sub-stages */
function restoreFollowUpSubStage(S,j){try{const sb=((((j||{}).data||{}).arc)||{}).sub;if(sb&&FOLLOW_UP_SUB_STAGES[sb.k]){S.open=true;S.stage=sb.k;S.dueJ=formatJalaliDay(sb.due);S.dueTouched=true;S.m29due0=sb.due}}catch(e){}}

function validateFollowUpDate(){try{const S=paperFile;if(S){S.m29due=undefined;if(S.open&&FOLLOW_UP_SUB_STAGES[S.stage]){const m=$('a6Msg'),nm=FOLLOW_UP_SUB_STAGES[S.stage],due=parseJalaliDate(S.dueJ||''),bad=t=>{m.className='msg err';m.textContent=t;const n=$('a6Due');if(n){n.scrollIntoView({behavior:'smooth',block:'center'});try{n.focus({preventScroll:true})}catch(x){}}return false};
  if(!due)return bad('تاریخ '+nm+' را درست بزنید.');if(due<getTehranDayIso()&&due!==S.m29due0)return bad('تاریخ '+nm+' نمی‌تواند گذشته باشد.');S.m29due=due}}}catch(e){}return true}

function addPaperFileFailedImplants(action,payload){try{if(action==='fxArc'&&payload&&payload.arc&&payload.arc.v6&&paperFile){(payload.arc.lines||[]).forEach(x=>{if(x.k!=='ifail')return;const l=paperFile.lines.find(y=>y.id===x.id);if(l){x.rm=l.rm||'';x.price=0}});
  if(payload.arc.open&&FOLLOW_UP_SUB_STAGES[payload.arc.stage]&&paperFile.m29due)payload.arc.due=paperFile.m29due}}catch(e){}}

/* (3) continue a paper file from the quick search and the archive */
__onReady(()=>{document.addEventListener('click',async e=>{const t=e.target&&e.target.closest&&e.target.closest('[data-m29arc]');if(!t||t.disabled)return;e.preventDefault();e.stopImmediatePropagation();t.disabled=true;
  try{const j=await api('get',{id:t.dataset.m29arc},{timeout:12000});if(j&&j.data&&j.data.arc){if(!j.id)j.id=t.dataset.m29arc;openPaperFile(j)}else toast('این پرونده از پرونده‌های جا مانده نیست.',1)}catch(err){toast('باز نشد: '+err.message,1)}finally{t.disabled=false}},true);});
