/* ---- 3. photos: camera / gallery or file / scanner, drag and drop, before–after side by side ---- */
document.addEventListener('change',e=>{const t=e.target;if(t&&(t.id==='imgCam'||t.id==='imgScan')&&t.files&&t.files.length&&!IMG.busy){const F2=[...t.files];t.value='';imgUpload(F2)}});
document.addEventListener('dragover',e=>{const d=e.target.closest&&e.target.closest('#fx3Drop');if(!d)return;e.preventDefault();d.classList.add('on')});
document.addEventListener('dragleave',e=>{const d=e.target.closest&&e.target.closest('#fx3Drop');if(d)d.classList.remove('on')});
document.addEventListener('drop',e=>{const d=e.target.closest&&e.target.closest('#fx3Drop');if(!d)return;e.preventDefault();d.classList.remove('on');const F2=[...(e.dataTransfer&&e.dataTransfer.files||[])];if(F2.length&&!IMG.busy)imgUpload(F2)});
const fx3Pair=F=>{const P=(F||[]).filter(f=>f.kind==='pre'&&f.mime!=='application/pdf').sort((a,b)=>a.at<b.at?-1:1),Q=(F||[]).filter(f=>f.kind==='post'&&f.mime!=='application/pdf').sort((a,b)=>a.at<b.at?1:-1);return P.length&&Q.length?[P,Q]:null};
function photoCompareHtml(F){const pq=fx3Pair(F);if(!pq)return '';const [P,Q]=pq,a=P[0],b=Q[0];
  const fig=(f,l)=>`<figure><button type="button" class="imth" data-imv="${esc(f.id)}" title="${esc(f.name||'')}">${f.thumb?`<img src="${esc(f.thumb)}" alt="${l}">`:''}</button><figcaption>${l} · ${esc(jd(f.at))}</figcaption></figure>`;
  return `<h3 class="pf-h">مقایسه‌ی قبل و بعد از درمان</h3><div class="fx3cmp">${fig(a,'قبل')}${fig(b,'بعد')}</div>${P.length+Q.length>2?'<p class="note">اولین عکس «قبل» و آخرین عکس «بعد» کنار هم آمده‌اند؛ بقیه پایین‌تر.</p>':''}`}
async function photoComparePdfImages(j){const pq=fx3Pair(j.files);if(!pq)return [];try{const g=async f=>{const r=await api('fileGet',{fid:f.id});const im=await new Promise(z=>{const i=new Image();i.onload=()=>z(i);i.onerror=()=>z(null);i.src='data:'+r.file.mime+';base64,'+r.file.data});return im};
  const [a,b]=await Promise.all([g(pq[0][0]),g(pq[1][0])]);if(!a||!b)return [];const w=Math.floor((C.R-C.L-30)/2),ha=w*a.height/a.width,hb=w*b.height/b.width,h=Math.min(Math.max(ha,hb),700),da=pq[0][0].at,db=pq[1][0].at;
  return [ffTitle('مقایسه‌ی قبل و بعد از درمان'),{h:h+50,keep:true,draw(cx,top){[[a,C.R-w,'قبل · '+jd(da)],[b,C.L,'بعد · '+jd(db)]].forEach(([im,x,l])=>{const s=Math.min(w/im.width,h/im.height),iw=im.width*s,ih=im.height*s;cx.drawImage(im,x+(w-iw)/2,top+6,iw,ih);box(cx,x,top+6,w,h,null,'#bbb',1);T(cx,l,x+w/2,top+h+28,{s:18,w:700,a:'center'})})}}]}catch(e){return []}}
/* ---- consultant: the settings sheet also opens for the manager ---- */
