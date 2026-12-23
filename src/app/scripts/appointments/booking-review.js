/* bk1: booking review */
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-bk1day],[data-bk1v],#bkmX');if(!t)return;
  if(t.id==='bkmX'){bookingReviewPick.day='';return}
  if(t.dataset.bk1day){e.preventDefault();e.stopPropagation();bookingReviewPick.day=t.dataset.bk1day;openBookingModeSheet();return}
  if(t.dataset.bk1v){e.preventDefault();e.stopPropagation();const k=(receptionTasks||[]).find(x=>x.id===t.dataset.bk1v);if(!k)return;
    openAppt({plan:k.plan,name:k.name,phone:k.phone,kind:k.kind==='pweek'?'chkp':'postop',note:'از تماس پیگیری: '+((TASK_LABELS[k.kind]||[k.kind])[0]),lock:1})}},true);});
