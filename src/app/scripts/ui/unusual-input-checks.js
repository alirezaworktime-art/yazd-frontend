/* undo toast: 10 s, and a plain message no longer wipes a live «برگرداندن» button (it goes to a second line) */
/* (the 10 s undo toast is merged into toastUndo in reception/patch-ux.js) */
/* toast: the second message line under a live undo button is now part of the single definition in pdf/background-send-queue-doctor-never.js */
/* (2) accuracy: Jalali years outside 1350–1430 are not dates (a Gregorian 2026/11/04 or a typo like 140/8/1) */
/* more money fields take digits only (same check and message as the fx7 ones) */
const UX8_AMT='#py_amt,#mv_amt,#by_amt,#by_vat,#xf_amt,#xf_fee,#ac_cnt,#p2_months,[data-vl="dr"],[data-vl="cr"]';
__onReady(()=>{document.addEventListener('input',e=>{const t=e.target;if(t&&t.matches&&t.matches(UX8_AMT))fx7Mark(t,fx7AmtBad(t.value))},true);
window.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('button.btn,button[id$="Go"],button[data-mvgo]');if(!t||t.classList.contains('ghost')||t.classList.contains('chip'))return;
  const c=t.closest('.sheet,form,.card,[role=dialog]');if(!c)return;const bad=[...c.querySelectorAll(UX8_AMT)].find(i=>!i.disabled&&i.offsetParent&&fx7AmtBad(i.value));if(!bad)return;
  e.preventDefault();e.stopImmediatePropagation();fx7Mark(bad,true);try{bad.focus()}catch(x){}toast(FX7_AMT_MSG,true)},true);});
/* api guard: dates typed but not understood, tiny payments, past appointments / lab dates; stable ids for a retry after an error */
const UX8_RAW={rcv:'mv_day',buy:'by_day',xfer:'xf_day'};
const ux8Bad=msg=>{const e=new Error(msg);e.ux8=1;return e};
const ux8Fp=(a,p)=>{try{const q=Object.assign({},p);delete q.sendId;return a+'|'+JSON.stringify(q)}catch(e){return ''}};
/* short key of a text: the installment-cheque id has to fit the server's 60 characters */
const ux8Key=s=>{let a=2166136261,b=5381;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,16777619);b=Math.imul(b,33)^c}return (a>>>0).toString(36)+(b>>>0).toString(36)};
const UX8_WR=/Add|Save|Set|New|Move|Close|Recv|Count|Del|Ref|confirm|toConsult|discharge|surg|queue|undecided|settle|refund|fx|lab|pros|appt|pay|file|book|rx|inv|fin|cash|exp|intake|user/;
const UX8_RD=/^(ping|list|get|queue|stats|events|apptList|prosList|labList|invGet|finGet|finInvList|cashDay|accReport|mgrReport|invReport|refundList|posList|rxGet|fileGet|pdfFull|patLink|arc6Meta|lab5|undecided)$/;
async function confirmUnusualInputs(action,payload,opt,next){payload=payload||{};
  if(action==='finMove'&&payload.m){const m=payload.m,id=UX8_RAW[m.t],raw=id?(($(id)||{}).value||'').trim():m.t==='voucher'?String((typeof FIN!=='undefined'&&FIN.vday)||'').trim():'';if(raw&&!m.day)throw ux8Bad('تاریخ را درست بنویسید (مثل ۱۴۰۵/۰۸/۱۵).')}
  if(action==='finPayrollSave'){const raw=(($('pr_day')||{}).value||'').trim();if(raw&&!payload.day)throw ux8Bad('تاریخ سند حقوق را درست بنویسید.')}
  if(action==='payAdd'&&payload.pay&&!payload._ux8){const n=Number(payload.pay.amount)||0;if(n>0&&n<100000){const ok=await uxAsk({title:'مبلغ کم است',msg:'مبلغ '+money(n)+' است. مبلغ‌ها به تومان‌اند (نه میلیون). درست است؟',ok:'بله، همین مبلغ',cancel:'نه، اصلاح می‌کنم'});if(!ok)throw ux8Bad('ثبت نشد؛ مبلغ را اصلاح کنید.')}}
  if(action==='payAdd'&&payload.pay&&payload.pay.kind==='chq'&&!payload.pid&&/^قسط /.test(String(payload.pay.note||''))&&PF&&payload.id===PF.id)payload.pid=('ic-'+ux8Key([payload.id,payload.pay.due,payload.pay.amount,payload.pay.part||'',toEn(String(payload.pay.no||'')).trim()].join('|'))+'-'+payload.id).slice(0,60); /* number and part are in the id: two cheques with the same date and amount are two rows, a resend of one cheque is still one */
  if(action==='apptSave'&&payload.appt&&!payload.aid&&!payload._ux8){const d=payload.appt.day;if(d&&d<tDay()){const ok=await uxAsk({title:'تاریخ گذشته',msg:'تاریخ این نوبت ('+jDay(d)+') گذشته است. نوبت با همین تاریخ ثبت شود؟',ok:'بله، ثبت شود',cancel:'نه، اصلاح می‌کنم'});if(!ok)throw ux8Bad('ثبت نشد؛ تاریخ را اصلاح کنید.')}}
  if((action==='labNew'||action==='lab4New')&&payload.order&&!payload._ux8){const d=payload.order.due;if(d&&d<tDay()){const ok=await uxAsk({title:'تاریخ تحویل گذشته',msg:'تاریخ تحویل لابراتوار ('+jDay(d)+') گذشته است. همین ثبت شود؟',ok:'بله',cancel:'نه، اصلاح می‌کنم'});if(!ok)throw ux8Bad('ثبت نشد؛ تاریخ تحویل را اصلاح کنید.')}}
  let fp='';if(['finMove','expAdd','invMove','finChqo','finXlWork','fx4Refund','inv3'].includes(action)&&payload.sendId){fp=ux8Fp(action,payload);const old=UX8.sid[fp];if(old&&old.t>Date.now()-15*60000)payload.sendId=old.id;else UX8.sid[fp]={id:payload.sendId,t:Date.now()}}
  const r=await next(action,payload,opt);if(fp)delete UX8.sid[fp];else if((action==='finXlWork'&&payload.op==='del')||(action==='finChqo'&&/^(void|bounce)$/.test(payload.op))||action==='fx4RefundCancel')UX8.sid={};/* the record was seen and taken back: the same form typed again is a new one */if(!UX8_RD.test(action)&&UX8_WR.test(action))UX8.dirty=false;return r}

/* errors raised above show in the usual place: the callers already catch and show e.message */
/* (4) typed data is not lost: warn before closing / reloading the page, and before «طرح درمان دوباره» clears a half-typed admission */
const UX8_F=/^(rc_|mv_|by_|xf_|py_|ae_|ac_|lo_|vf|pr_|ic_|ap_|st_|rf_|pc_|p2_|inv|ir_|ex_)/;
__onReady(()=>{document.addEventListener('input',e=>{const t=e.target;if(!t||!t.matches||!t.matches('input,textarea,select')||t.type==='search'||t.type==='checkbox'&&!t.closest('.sheet'))return;
  if(t.closest('#uxAskSh,#lgSheet,.lgbox,#login'))return;if(/جست|search|filter|فیلتر/i.test((t.placeholder||'')+(t.id||'')+(t.className||'')))return;
  if(t.closest('.sheet:not([hidden])')||UX8_F.test(t.id||'')||t.closest('#viewFin,#viewInv,#viewLab,#viewAcc,#viewArc6'))UX8.dirty=true},true);
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('.sheet .btn.ghost,[id$="Cancel"],[id$="Close"]:not(#acClose)');if(t&&/انصراف|بستن|بی‌خیال|لغو/.test(t.textContent||''))setTimeout(()=>{if(!document.querySelector('.sheet:not([hidden]):not(#uxAskSh)'))UX8.dirty=false},0)},true);
window.addEventListener('beforeunload',e=>{if(UX8.dirty&&ROLE){e.preventDefault();e.returnValue=''}});});
/* (sendToDoctor: the half-filled form question is merged into surgery/roles-live-queue-reception.js) */
