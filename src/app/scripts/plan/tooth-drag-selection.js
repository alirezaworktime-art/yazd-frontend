/* drag across tooth numbers to select (or clear) a run of teeth */
let DRAG=null,DRAGCLICK=0;
function dragSet(k,v){AS()[DRAG.sid].sel[k]=v;document.querySelectorAll(`.chart .t[data-sid="${DRAG.sid}"][data-k="${k}"]`).forEach(x=>x.setAttribute('aria-pressed',v))}
function dragApply(b){const k=b.dataset.k;if(!DRAG||b.disabled||b.dataset.sid!==DRAG.sid)return;const P=DRAG.path,i=P.indexOf(k);if(i>=0&&i===P.length-1)return;if(i>=0){while(P.length-1>i){const x=P.pop();dragSet(x,DRAG.orig[x])}}else{P.push(k);DRAG.orig[k]=!!AS()[DRAG.sid].sel[k];dragSet(k,DRAG.on)}touch();recalc()}
document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('.chart .t[data-sid]');if(!b||b.disabled||e.button>0)return;if(SURG&&IMPSECS.includes(b.dataset.sid))return;
  DRAG={sid:b.dataset.sid,on:b.getAttribute('aria-pressed')!=='true',path:[],orig:{}};dragApply(b);DRAGCLICK=Date.now()});
document.addEventListener('pointermove',e=>{if(!DRAG)return;if(e.pointerType==='mouse'&&!(e.buttons&1)){const s0=DRAG.sid;DRAG=null;DRAGCLICK=Date.now();exRefresh(s0);return}const el=document.elementFromPoint(e.clientX,e.clientY),b=el&&el.closest&&el.closest('.chart .t[data-sid]');if(b)dragApply(b)});
['pointerup','pointercancel'].forEach(ev=>document.addEventListener(ev,e=>{if(DRAG){if(e.type==='pointercancel'&&DRAG.path.length===1)dragSet(DRAG.path[0],DRAG.orig[DRAG.path[0]]);DRAGCLICK=Date.now();const sid=DRAG.sid;DRAG=null;exRefresh(sid);if(e.type==='pointercancel'){touch();recalc()}}}));
