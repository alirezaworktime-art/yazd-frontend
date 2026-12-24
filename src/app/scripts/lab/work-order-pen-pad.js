/* «توضیحات»: a full white page for the pen */
function openWorkOrderDrawingPad(){const H=labOrderDraft.h9;let ov=$('h9Pad');if(ov)ov.remove();ov=document.createElement('div');ov.id='h9Pad';
  ov.innerHTML=`<div class="h9pbar"><b>توضیحات دستورکار</b><span class="h9pw"><button type="button" data-h9w="2" aria-pressed="true">نازک</button><button type="button" data-h9w="4">متوسط</button><button type="button" data-h9w="8">ضخیم</button></span><span class="h9pc"><button type="button" data-h9c="#111" aria-pressed="true" style="--c:#111"></button><button type="button" data-h9c="#0b3b8c" style="--c:#0b3b8c"></button><button type="button" data-h9c="#b3261e" style="--c:#b3261e"></button></span><button type="button" class="btn sm ghost" id="h9Undo">برگشت</button><button type="button" class="btn sm ghost" id="h9Clr">پاک کردن همه</button><button type="button" class="btn sm ghost" id="h9X">انصراف</button><button type="button" class="btn sm main" id="h9Ok">ذخیره</button></div><canvas id="h9C"></canvas>`;
  document.body.appendChild(ov);const cv=$('h9C'),dpr=Math.max(1,window.devicePixelRatio||1);let W=0,Hh=0,ctx,strokes=[],cur=null,pen=false,lw=2,col='#111';
  const size=()=>{const r=cv.getBoundingClientRect();W=r.width;Hh=r.height;cv.width=W*dpr;cv.height=Hh*dpr;ctx=cv.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);redraw()};
  const seg=(s,a,b)=>{ctx.strokeStyle=s.c;ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=s.w*(b.p?0.5+b.p:1);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()};
  const redraw=()=>{ctx.fillStyle='#fff';ctx.fillRect(0,0,W,Hh);if(base)ctx.drawImage(base,0,0,W,W*base.height/base.width);strokes.forEach(s=>{for(let i=1;i<s.p.length;i++)seg(s,s.p[i-1],s.p[i]);if(s.p.length===1){ctx.fillStyle=s.c;ctx.beginPath();ctx.arc(s.p[0].x,s.p[0].y,s.w/2,0,7);ctx.fill()}})};
  let base=null;if(H.draw){base=new Image();base.onload=()=>redraw();base.src=H.draw}
  const pt=e=>{const r=cv.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top,p:e.pointerType==='pen'?e.pressure:0}};
  cv.addEventListener('pointerdown',e=>{if(e.pointerType==='pen')pen=true;if(pen&&e.pointerType==='touch')return;e.preventDefault();cv.setPointerCapture(e.pointerId);cur={c:col,w:lw,p:[pt(e)]};strokes.push(cur);redraw()});
  cv.addEventListener('pointermove',e=>{if(!cur)return;if(pen&&e.pointerType==='touch')return;e.preventDefault();const evs=e.getCoalescedEvents?e.getCoalescedEvents():[e];evs.forEach(v=>{const p=pt(v),l=cur.p[cur.p.length-1];cur.p.push(p);seg(cur,l,p)})});
  const end=()=>{cur=null};cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
  ov.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.h9w){lw=+b.dataset.h9w;ov.querySelectorAll('[data-h9w]').forEach(x=>x.setAttribute('aria-pressed',x===b))}
    if(b.dataset.h9c){col=b.dataset.h9c;ov.querySelectorAll('[data-h9c]').forEach(x=>x.setAttribute('aria-pressed',x===b))}
    if(b.id==='h9Undo'){if(strokes.length)strokes.pop();else base=null;redraw()}
    if(b.id==='h9Clr'){strokes=[];base=null;redraw()}
    if(b.id==='h9X'){ov.remove()}
    if(b.id==='h9Ok'){const empty=!strokes.length&&!base;H.draw=empty?'':cv.toDataURL('image/png');H.drawN=strokes.length;ov.remove();renderFile()}});
  requestAnimationFrame(size);window.addEventListener('resize',size,{once:true})}
