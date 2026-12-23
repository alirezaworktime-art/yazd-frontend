const isJawCountLocked=(x,j)=>!!x.cnt&&!!parseNumber(getActiveSections()[x.id].jc[j]);
const EXCLUSIVE_JAW_SECTIONS=['imp','aox','ovd'],FIXTURE_SECTIONS=EXCLUSIVE_JAW_SECTIONS;
/* is this jaw (U/L) used by section id in sections S? implant: teeth or total count; All on X / overdenture: the jaw's chip (or, on surgery day, its teeth) */
function isJawUsedBySection(S,id,j){const s=S&&S[id];if(!s)return false;if(id==='imp')return !!(teethSel(s,j)||parseNumber((s.jc||{})[j]));const gi=j==='U'?'0':'1';
  return Object.keys(s.sel||{}).some(k=>s.sel[k]&&(isTooth(k)?k[0]===j:k.split(':')[0]===gi))}
/* name of the other treatment that already holds this jaw (plan and surgery day), or '' */
function getPlanJawConflict(id,j){if(surgeryDay)return '';const S=getActiveSections();if(!S)return '';
  if(id==='crw'){if(S.aox&&hasJawChip(S.aox,j))return 'All on X';if(S.imp&&teethSel(S.imp,j)+parseNumber(S.imp.jc[j])>6)return 'پایه ایمپلنت (فول)';if(S.ext&&parseNumber(S.ext.jc[j]))return 'Full EXT'}
  if(id==='aox'&&S.sub&&(teethSel(S.sub,j)||parseNumber(S.sub.jc[j])))return PLAN_SECTION_BY_ID.sub.t;
  if(id==='sub'&&S.aox&&hasJawChip(S.aox,j))return 'All on X';return ''}
function enforceLocks(){if(surgeryDay)return;const c=getActiveSections().crw;if(!c)return;let ch=[];['U','L'].forEach(j=>{if(!getPlanJawConflict('crw',j))return;let x=false;Object.keys(c.sel).forEach(k=>{if(isTooth(k)&&k[0]===j&&c.sel[k]){delete c.sel[k];x=true}});if(parseNumber(c.jc[j])){c.jc[j]='';x=true}if(x)ch.push(j==='U'?'بالا':'پایین')});
  if(ch.length)toast('«فقط روکش» فک '+ch.join(' و ')+' پاک شد؛ این فک درمان کامل دارد.')}
function getJawBlockingTreatment(id,j){const xb=getPlanJawConflict(id,j);if(xb)return xb;if(!EXCLUSIVE_JAW_SECTIONS.includes(id))return '';const Ss=surgeryDay?[surgeryDay.s,surgeryDay.plan]:[getActiveSections()];if(Ss.some(S=>isJawUsedBySection(S,id,j)))return '';for(const o of EXCLUSIVE_JAW_SECTIONS){if(o!==id&&Ss.some(S=>isJawUsedBySection(S,o,j)))return PLAN_SECTION_BY_ID[o].t}return ''}
/* refreshRelatedSections: base + pl9 (consultant/pl9-implant-pontic-never-same.js: implant / pontic redraw each other; also on surgery day) */
function refreshRelatedSections(sid){if(!surgeryDay&&PLAN_SECTION_BY_ID[sid]&&(PLAN_SECTION_BY_ID[sid].cnt||sid==='aox'))rerenderPlanSection(sid);if(EXCLUSIVE_JAW_SECTIONS.includes(sid))EXCLUSIVE_JAW_SECTIONS.forEach(o=>{if(o!==sid)rerenderPlanSection(o)});if(!surgeryDay){const D={imp:['crw'],aox:['crw','sub'],ext:['crw'],sub:['aox']}[sid];if(D){enforceLocks();D.forEach(o=>{if(PLAN_SECTION_BY_ID[o])rerenderPlanSection(o)})}}
  try { const o = sid === 'imp' ? 'pon' : sid === 'pon' ? 'imp' : ''; if (o && document.querySelector(`[data-sec="${o}"]`)) rerenderPlanSection(o) } catch (e) { }
}
function lockNote(x){if(surgeryDay||!['crw','sub','aox'].includes(x.id))return '';const L=['U','L'].map(j=>[j,getPlanJawConflict(x.id,j)]).filter(a=>a[1]);return L.length?`<p class="lockn">🔒 ${L.map(([j,r])=>`فک ${j==='U'?'بالا':'پایین'}: به خاطر «${esc(r)}» قفل است`).join(' · ')}</p>`:''}
