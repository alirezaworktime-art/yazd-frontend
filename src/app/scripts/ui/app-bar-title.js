/* ---------- the app-bar title names the section the user is in (not always «طرح درمان ایمپلنت») ---------- */
/* the views of later scripts («گزارش پزشکان», «مالی», the paper file) are checked first, in this order; then the section of the page.
   Those views are created hidden by their own files; until then $() finds nothing and the check is skipped. */
function getAppBarTitle(){
  { const el = $('viewDr'); if (el && !el.hidden) return 'گزارش پزشکان'; }
  { const el = $('viewM1'); if (el && !el.hidden) return 'مالی'; }
  { const el=$('viewArc6');if(el&&!el.hidden)return 'پرونده‌ی جا مانده'; }
  if(!currentRole||!$('viewLogin').hidden)return 'طرح درمان ایمپلنت';
  const vs=$('viewSurg');if(vs&&!vs.hidden)return surgeryDay&&surgeryDay.arc?'بایگانی · پرونده‌ی جا مانده':'روز جراحی';
  const vf=$('viewForm');if(vf&&!vf.hidden)return 'طرح درمان';
  const vl=$('viewLab');if(currentRole==='lab'&&vl&&!vl.hidden){const l=LAB_SECTION_TITLES[labOrSessionState.sec];if(l)return l} /* the lab moves by its own side menu, not by tiles */
  let t=null;try{t=tileList(1).find(x=>x.k===activeTile)}catch(e){}
  return t?t.l:(ROLE_LBL&&ROLE_LBL[currentRole]?'کارتابل '+ROLE_LBL[currentRole]:'طرح درمان ایمپلنت')}
function updateAppBarTitle(){const el=document.querySelector('.appbar .brand h1');if(!el)return;const v=getAppBarTitle();if(el.textContent!==v)el.textContent=v}
setInterval(updateAppBarTitle,1500);
/* after «خروج» nothing of the last login stays on the sign-in page (tiles, «همه‌ی بخش‌ها», name, attendance) */
function hideWorkspaceWhenSignedOut(){['tiles','ux2TT','attBtn','nav'].forEach(id=>{const el=$(id);if(el)el.hidden=true});const w=$('whoami');if(w)w.textContent='';document.querySelectorAll('.tilehd').forEach(x=>x.remove());try{activeTile='';tileStripState.role=''}catch(e){}updateAppBarTitle()}
