/* R8: the plan doctor sees why the consultant sent the plan back (buildQueueMetaHtml: merged into surgery/roles-live-queue-reception.js) */
/* R4: reception «بیمار رفت» on a patient in the plan doctor's / consultant's cartable */
document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('[data-fx7left]');if(!t)return;e.preventDefault();e.stopPropagation();
  const id=t.dataset.fx7left,x=(typeof queueItems!=='undefined'?queueItems:[]).find(v=>v.id===id)||{},where=['consult','consulting'].includes(x.queue)?'کارتابل مشاور':'کارتابل پزشک طرح درمان';
  const v=await askDialog({title:'بیمار رفت',who:x.name||'',msg:'بیمار از '+where+' برداشته می‌شود و به «پیگیری مردد» می‌رود؛ فردا در «پیگیری‌ها» با او تماس بگیرید.',fields:[{k:'note',l:'توضیح (اختیاری)',type:'textarea',full:1}],ok:'ثبت «بیمار رفت»'});
  if(!v)return;t.disabled=true;try{await api('fx7aLeft',{id,note:v.note||'',by:currentUserName||ROLE_LBL[currentRole]});toast('ثبت شد؛ بیمار به پیگیری مردد رفت.');await pollQueue(true)}catch(err){toast(err.message,true)}finally{t.disabled=false}},true);
