const jawLocked=(x,j)=>!!x.cnt&&!!num(AS()[x.id].jc[j]);
const EXG=['imp','aox','ovd'],IMPSECS=EXG;
/* is this jaw (U/L) used by section id in sections S? implant: teeth or total count; All on X / overdenture: the jaw's chip (or, on surgery day, its teeth) */
function jawUseOne(S,id,j){const s=S&&S[id];if(!s)return false;if(id==='imp')return !!(teethSel(s,j)||num((s.jc||{})[j]));const gi=j==='U'?'0':'1';
  return Object.keys(s.sel||{}).some(k=>s.sel[k]&&(isTooth(k)?k[0]===j:k.split(':')[0]===gi))}
/* name of the other treatment that already holds this jaw (plan and surgery day), or '' */
function xBlock(id,j){if(SURG)return '';const S=AS();if(!S)return '';
  if(id==='crw'){if(S.aox&&jawChip(S.aox,j))return 'All on X';if(S.imp&&teethSel(S.imp,j)+num(S.imp.jc[j])>6)return 'پایه ایمپلنت (فول)';if(S.ext&&num(S.ext.jc[j]))return 'Full EXT'}
  if(id==='aox'&&S.sub&&(teethSel(S.sub,j)||num(S.sub.jc[j])))return SEC.sub.t;
  if(id==='sub'&&S.aox&&jawChip(S.aox,j))return 'All on X';return ''}
function enforceLocks(){if(SURG)return;const c=AS().crw;if(!c)return;let ch=[];['U','L'].forEach(j=>{if(!xBlock('crw',j))return;let x=false;Object.keys(c.sel).forEach(k=>{if(isTooth(k)&&k[0]===j&&c.sel[k]){delete c.sel[k];x=true}});if(num(c.jc[j])){c.jc[j]='';x=true}if(x)ch.push(j==='U'?'بالا':'پایین')});
  if(ch.length)toast('«فقط روکش» فک '+ch.join(' و ')+' پاک شد؛ این فک درمان کامل دارد.')}
function jawBlocked(id,j){const xb=xBlock(id,j);if(xb)return xb;if(!EXG.includes(id))return '';const Ss=SURG?[SURG.s,SURG.plan]:[AS()];if(Ss.some(S=>jawUseOne(S,id,j)))return '';for(const o of EXG){if(o!==id&&Ss.some(S=>jawUseOne(S,o,j)))return SEC[o].t}return ''}
/* exRefresh: base + pl9 (consultant/pl9-implant-pontic-never-same.js: implant / pontic redraw each other; also on surgery day) */
function exRefresh(sid){if(!SURG&&SEC[sid]&&(SEC[sid].cnt||sid==='aox'))reSec(sid);if(EXG.includes(sid))EXG.forEach(o=>{if(o!==sid)reSec(o)});if(!SURG){const D={imp:['crw'],aox:['crw','sub'],ext:['crw'],sub:['aox']}[sid];if(D){enforceLocks();D.forEach(o=>{if(SEC[o])reSec(o)})}}
  try { const o = sid === 'imp' ? 'pon' : sid === 'pon' ? 'imp' : ''; if (o && document.querySelector(`[data-sec="${o}"]`)) reSec(o) } catch (e) { }
}
function lockNote(x){if(SURG||!['crw','sub','aox'].includes(x.id))return '';const L=['U','L'].map(j=>[j,xBlock(x.id,j)]).filter(a=>a[1]);return L.length?`<p class="lockn">🔒 ${L.map(([j,r])=>`فک ${j==='U'?'بالا':'پایین'}: به خاطر «${esc(r)}» قفل است`).join(' · ')}</p>`:''}
