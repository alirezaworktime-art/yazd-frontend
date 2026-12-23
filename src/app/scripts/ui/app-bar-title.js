/* ---------- ttl1: the app-bar title names the section the user is in (not always «طرح درمان ایمپلنت») ---------- */
/* ttlNow — merged patch layers: the views added later (m35 «گزارش پزشکان», m1 «مالی», arc6 paper file) are checked first, in this order; then ttl1 (base).
   Those sections are created hidden by their own files; until then $() finds nothing and the check is skipped. */
function ttlNow(){
  { const el = $('viewDr'); if (el && !el.hidden) return 'گزارش پزشکان'; } /* m35: finance/m35-manager-daily-sheet-like.js */
  { const el = $('viewM1'); if (el && !el.hidden) return 'مالی'; } /* m1: finance/inventory-manager-accountant-only-two.js */
  { const el=$('viewArc6');if(el&&!el.hidden)return 'پرونده‌ی جا مانده'; } /* arc6: archive/arc6-paper-archive-file-editor.js */
  if(!ROLE||!$('viewLogin').hidden)return 'طرح درمان ایمپلنت';
  const vs=$('viewSurg');if(vs&&!vs.hidden)return SURG&&SURG.arc?'بایگانی · پرونده‌ی جا مانده':'روز جراحی';
  const vf=$('viewForm');if(vf&&!vf.hidden)return 'طرح درمان';
  const vl=$('viewLab');if(ROLE==='lab'&&vl&&!vl.hidden){const l=L5T[L5.sec];if(l)return l} /* the lab moves by its own side menu, not by tiles */
  let t=null;try{t=tileList(1).find(x=>x.k===TILE)}catch(e){}
  return t?t.l:(ROLE_LBL&&ROLE_LBL[ROLE]?'کارتابل '+ROLE_LBL[ROLE]:'طرح درمان ایمپلنت')}
function ttlSet(){const el=document.querySelector('.appbar .brand h1');if(!el)return;const v=ttlNow();if(el.textContent!==v)el.textContent=v}
setInterval(ttlSet,1500);
/* ttl1: after «خروج» nothing of the last login stays on the sign-in page (tiles, «همه‌ی بخش‌ها», name, attendance) */
function ttlLoginClean(){['tiles','ux2TT','attBtn','nav'].forEach(id=>{const el=$(id);if(el)el.hidden=true});const w=$('whoami');if(w)w.textContent='';document.querySelectorAll('.tilehd').forEach(x=>x.remove());try{TILE='';UX2.role=''}catch(e){}ttlSet()}
