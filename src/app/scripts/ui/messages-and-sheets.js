const $=id=>document.getElementById(id);
const validEmail=s=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s||'');
/* alertMsg — one definition of the old layers: m30 (outside the patient form, a message starting with «#» is information → normal toast),
   m28 (outside the patient form → red toast), base (inside the form → the editNote box). */
function alertMsg(t){try{const f=$('viewForm');if((!f||f.hidden||f.offsetParent===null)&&/^#/.test(String(t||''))){toast(String(t));return}}catch(e){}
  try{const f=$('viewForm');if(!f||f.hidden||f.offsetParent===null){toast(String(t==null?'':t),1);return}}catch(e){}
  const b=$('editNote');b.hidden=false;b.textContent=t;b.scrollIntoView({behavior:'smooth',block:'center'})}

/* while a live «برگرداندن» undo button shows, a plain message goes to a second line and keeps the button */
function toast(t,bad){
  if(orderEditedBeforeLabStartAt&&Date.now()-orderEditedBeforeLabStartAt<5000&&!bad&&/^وضعیت سفارش/.test(String(t||''))){orderEditedBeforeLabStartAt=0;t='لابراتوار هنوز این سفارش را شروع نکرده بود؛ اصلاح به‌عنوان ویرایش سفارش ثبت شد و برگشتی حساب نمی‌شود.'}
  const el=$('toast');const live=el&&el._ux8u&&el._ux8u>Date.now()&&!el.hidden&&el.querySelector('.tundo:not(:disabled)');
  if(live){let s=el.querySelector('.ux8m');if(!s){s=document.createElement('div');s.className='ux8m';el.appendChild(s)}s.textContent=t;s.classList.toggle('err',!!bad);return}
  el.textContent=t;el.className='toast'+(bad?' err':'');el.hidden=false;clearTimeout(el._t);el._t=setTimeout(()=>el.hidden=true,6000)}

function showQueueError(t){const el=$('qList');el.insertAdjacentHTML('afterbegin',`<div class="banner">${esc(t)}</div>`)}

const createSheet=(id,inner)=>{let s=$(id);if(!s){s=document.createElement('div');s.className='sheet';s.id=id;s.hidden=true;document.body.appendChild(s)}s.innerHTML='<div class="in">'+inner+'</div>';return s};

const confirmBySecondTap=(t,lbl)=>{if(t.dataset.armed==='1')return true;const o=t.textContent;t.dataset.armed='1';t.textContent=lbl||'برای تأیید دوباره بزنید';setTimeout(()=>{if(t.isConnected){t.dataset.armed='';t.textContent=o}},4000);return false};
async function copyTxt(s){try{await navigator.clipboard.writeText(s);toast('کپی شد.')}catch(e){const i=document.createElement('textarea');i.value=s;document.body.appendChild(i);i.select();try{document.execCommand('copy');toast('کپی شد.')}catch(x){alertMsg(s)}i.remove()}}

/* ---------- rcp1 (owner, 2026-12-10): reception (منشی) — non-money requests ----------
   1) a form that is saved shows «ثبت شد» for a moment and closes by itself; a failed save keeps it open with the error (showSavedAndClose — general, any sheet may use it)
   2) post-op prescription / instructions: reception only records that they were given (no printing) — reception/p5 rxGo, archive/ui renderDischargeSection, patch-ux
   3) «طرح درمان» on the reception cards and in the file: the full plan, read only (the plan PDF pages; the prices reception already sees)
   4) admission: a national id or mobile already on another file asks «ادامه / انصراف / پرونده‌ی قبلی»; the server refuses it without that yes (submitReceptionForm) */
/* showSavedAndClose(sheet, text?, ms?): «✓ ثبت شد» over the sheet, then the sheet closes. Returns a promise. A sheet drawn again meanwhile (createSheet) is left open. */
function showSavedAndClose(sheet,text,ms){const s=typeof sheet==='string'?$(sheet):sheet;if(text)toast(text);if(!s||s.hidden)return Promise.resolve();
  const old=s.querySelector(':scope>.rcpok');if(old)old.remove();const ov=document.createElement('div');ov.className='rcpok';ov.setAttribute('role','status');ov.innerHTML='<i aria-hidden="true">✓</i><b>ثبت شد</b>';
  const inn=s.firstElementChild;s.appendChild(ov);s.classList.add('rcpbusy');
  /* centred on the panel itself (phone bottom sheets too); nothing in it can be pressed or typed meanwhile */
  try{const b=(inn||s).getBoundingClientRect();ov.style.top=Math.round(b.top+Math.min(b.height,window.innerHeight-b.top)/2)+'px';ov.style.left=Math.round(b.left+b.width/2)+'px'}catch(e){}if(inn)inn.inert=true;
  return new Promise(r=>setTimeout(()=>{const same=ov.isConnected&&s.firstElementChild===inn;ov.remove();s.classList.remove('rcpbusy');if(inn)inn.inert=false;if(same)s.hidden=true;r()},ms||700))}
