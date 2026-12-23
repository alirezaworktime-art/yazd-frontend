/* ---------- archive filters ---------- */
let archiveStageFilter='all';
const statusKey=d=>d.queue==='undecided'?'und':d.queue==='lost'?'lost':d.settle==='pending'?'settle':d.queue==='surgery'?'surg':d.queue==='surgdone'?'sdone':(d.status==='queued'||['waiting','reviewing','consult','consulting'].includes(d.queue))?'wait':d.status==='draft'?'draft':'conf';

/* ---------- fx2: archive stage filters · per-section calendars for reception · forgotten files with dated visits and payments · Jalali date picker ---------- */
/* ---- 1. archive: one filter per stage ---- */
var ARCHIVE_STAGE_FILTERS=[['all','همه'],['draft','پیش‌نویس'],['wait','در انتظار پزشک'],['cons','مشاوره'],['conf','تأییدشده، منتظر جراحی'],['surg','در جراحی'],['settle','منتظر تسویه'],['sdone','جراحی‌شده'],['tmp','موقت فوری'],['heal','ترمیم و آنکاوری'],['impr','قالب‌گیری'],['lab','لابراتوار'],['try','امتحان پروتز'],['deliv','منتظر تحویل'],['done','تحویل‌شده'],['stop','متوقف یا شکست'],['und','تصمیم‌نگرفته'],['lost','انصراف']];
function archiveStageKey(d){const q=d.queue||'',p=d.pst||'';
  if(q==='undecided')return 'und';if(q==='lost')return 'lost';if(d.settle==='pending')return 'settle';
  if(p){if(p==='done')return 'done';if(p==='deliv')return 'deliv';if(p==='lab')return 'lab';if(p==='impr')return 'impr';if(p==='heal')return 'heal';if(p==='tmpd'||p==='tmpx')return 'tmp';if(p==='fail'||p==='pause')return 'stop';return 'try'}
  if(q==='surgery'||q==='surgpart')return 'surg';if(q==='surgdone')return 'sdone';
  if(q==='consult'||q==='consulting')return 'cons';if(d.status==='queued'||q==='waiting'||q==='reviewing')return 'wait';if(d.status==='draft')return 'draft';return 'conf'}
/* one filter per stage, with the number of files in it */
function renderFilt(files=archiveFiles){const el=$('lFilt');if(!el)return;const n={};files.forEach(d=>{const k=archiveStageKey(d);n[k]=(n[k]||0)+1});n.all=files.length;if(archiveStageFilter!=='all'&&!n[archiveStageFilter])archiveStageFilter='all';
  el.innerHTML=ARCHIVE_STAGE_FILTERS.filter(([k])=>k==='all'||n[k]).map(([k,l])=>`<button type="button" class="chip" data-lfilt="${k}" aria-pressed="${archiveStageFilter===k}">${l} <span class="cnt">${formatNumber(n[k]||0)}</span></button>`).join('')}
/* ---- 2. forgotten (paper) files: big button on top of the archive ---- */
/* renderPaperFileBar: fx1 base replaced by fx2 (big button) */
function renderPaperFileBar(){const el=$('fxArcBar');if(!el)return;const n=(archiveFiles||[]).filter(d=>d.arc).length;
  el.innerHTML=(canSetFileNumber()?'<button class="btn fx2big" type="button" id="fxArcNew"><b>+ افزودن پرونده‌ی جا مانده</b><small>بیماران قبلی و پرونده‌های کاغذی — همه‌ی اطلاعات، درمان‌ها و پرداخت‌ها به تفکیک تاریخ</small></button>':'')+`<button class="chip" type="button" id="fxArcOnly" aria-pressed="${paperFilesOnlyFilter}">فقط پرونده‌های جا مانده / کاغذی (${formatNumber(n)})</button>`}
