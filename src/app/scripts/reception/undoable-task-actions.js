/* undo toast: it stays 10 s; el._ux8u lets a plain toast() keep a live undo button. undo() returns the server's answer: what it warns of (an invoice the accountant made by hand) is shown */
function toastUndo(text,undo){const el=$('toast');el.innerHTML='';el.className='toast';const s=document.createElement('span');s.textContent=text;el.appendChild(s);
  if(undo){const b=document.createElement('button');b.type='button';b.className='tundo';b.textContent='برگرداندن';b.onclick=async()=>{b.disabled=true;try{const r=await undo();el.hidden=true;toast('برگردانده شد.');if(r&&r.warn)askDialog({title:'حسابداری را بررسی کنید',msg:r.warn,ok:'متوجه شدم',cancel:'بستن'})}catch(e){toast(e.message,1)}};el.appendChild(b)}
  el.hidden=false;clearTimeout(el._t);el._ux8u=Date.now()+10000;el._t=setTimeout(()=>{el.hidden=true;el._ux8u=0},10000)}
const APPOINTMENT_STATUS_MESSAGES={done:'انجام شد',noshow:'نیامد',cancel:'نوبت لغو شد'};
document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('button[data-ast]');if(!t||t.disabled)return;e.preventDefault();e.stopImmediatePropagation();
  const aid=t.dataset.aid,st=t.dataset.ast;if(st==='done'&&openUncoverDoneSheet(aid))return;t.disabled=true;
  try{const rj=await api('apptSet',{aid,st});if(rj&&rj.warn)askDialog({title:'حسابداری را بررسی کنید',msg:rj.warn,ok:'متوجه شدم',cancel:'بستن'});
    toastUndo(rj&&rj.noUndo?'نوبت برگردانده شد.':APPOINTMENT_STATUS_MESSAGES[st]||'ثبت شد',rj&&rj.noUndo?null:async()=>{const r=rj&&rj.ev?await api('evUndo',{eid:rj.ev,by:($('rc_asst')||{}).value||ROLE_LBL[currentRole]||''}):await api('apptSet',{aid,st:'set'});pollQueue(true);if(currentPatientFile&&!$('pfSheet').hidden)refreshFile();try{if(!$('viewCal').hidden)loadCal()}catch(x){}return r});
    try{if(!$('viewCal').hidden)await loadCal()}catch(x){}pollQueue(true);if(currentPatientFile&&!$('pfSheet').hidden)refreshFile()}catch(err){alertMsg(err.message)}finally{t.disabled=false}},true);
document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('button[data-booklost]');if(!t||t.disabled)return;e.preventDefault();e.stopImmediatePropagation();
  const id=t.dataset.booklost;t.disabled=true;
  try{await api('bookLost',{id,by:($('rc_asst')||{}).value||ROLE_LBL[currentRole]});toastUndo('انصراف ثبت شد و به بایگانی رفت.',async()=>{await api('bookUndo',{id});pollQueue(true)});pollQueue(true)}catch(err){alertMsg(err.message)}finally{t.disabled=false}},true);
document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('button[data-tdone]');if(!t||t.disabled)return;e.preventDefault();e.stopImmediatePropagation();
  const id=t.dataset.tdone;t.disabled=true;
  try{await api('taskDone',{id,by:($('rc_asst')||{}).value||ROLE_LBL[currentRole]});const x=(typeof receptionTasks!=='undefined'?receptionTasks:[]).find(v=>v.id===id);if(x){x.done=1;try{renderTasks()}catch(y){}}toastUndo('انجام شد.',async()=>{const r=await api('taskDone',{id,undo:1});if(x){x.done=0;try{renderTasks()}catch(y){}}pollQueue(true);return r});pollQueue(true)}catch(err){alertMsg(err.message)}finally{t.disabled=false}},true);
