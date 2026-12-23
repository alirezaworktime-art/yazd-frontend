/* ---------- the sheet's layout helpers (sig1 fix) ---------- */
/* --sg1bar: the sticky button bar's height, so a control scrolled into view stops above it; sg1more: the consent text continues below (fade) */
function layoutSignatureSheet(){try{const I=document.querySelector('#sgnSheet>.in'),b=I&&I.querySelector(':scope>.btns:last-child');if(I&&b)I.style.setProperty('--sg1bar',Math.ceil(b.getBoundingClientRect().height)+'px');
  const t=$('sgnTxt'),w=$('sgnTxtW');if(t&&w)w.classList.toggle('sg1more',t.scrollHeight-t.scrollTop-t.clientHeight>1)}catch(e){}}
(function(){const t=$('sgnTxt'),I=document.querySelector('#sgnSheet>.in');if(!t||!I)return;t.addEventListener('scroll',layoutSignatureSheet,{passive:true});window.addEventListener('resize',layoutSignatureSheet);
  if(typeof ResizeObserver==='function'){const ro=new ResizeObserver(()=>layoutSignatureSheet());ro.observe(t);ro.observe(I);const b=I.querySelector(':scope>.btns:last-child');if(b)ro.observe(b)}})();
/* a message of the sheet («بیمار هنوز امضا نکرده.», the guardian name, …) is scrolled into view above the sticky button bar whenever it gets text:
   the empty line takes no room, so a message can make the sheet scroll, or appear below the part in view (sig1 fix) */
function showSignatureSheetMessage(){try{const sh=$('sgnSheet'),m=$('sgnMsg'),I=sh&&sh.querySelector(':scope>.in'),b=I&&I.querySelector(':scope>.btns:last-child');
  if(!m||!I||!b||sh.hidden||!(m.textContent||'').trim())return;const r=m.getBoundingClientRect();if(!r.height)return;const ir=I.getBoundingClientRect(),bt=b.getBoundingClientRect().top;
  if(r.bottom>bt-8)I.scrollTop+=Math.ceil(r.bottom-(bt-8));else if(r.top<ir.top+8)I.scrollTop-=Math.ceil(ir.top+8-r.top)}catch(e){}}
(function(){const m=$('sgnMsg');if(!m||typeof MutationObserver!=='function')return;
  new MutationObserver(()=>{showSignatureSheetMessage();requestAnimationFrame(showSignatureSheetMessage)}).observe(m,{childList:true,characterData:true,subtree:true})})();
