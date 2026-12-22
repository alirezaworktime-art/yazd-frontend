/* ---------- q6: patient radiographs and photos in two groups — «قبل از جراحی» (OPG, CBCT, pre-op, intra-oral) and «بعد از جراحی» (post-op) — plus documents.
   Reception / consultant upload (several files, JPG or PDF), tap to view, delete each file alone. The doctor sees the same thumbnails in the plan form,
   on the surgery-day page, in the prosthesis session and in the uncover / visit sheet. ---------- */
const Q6_G=[['pre','گرافی و عکس‌های قبل از جراحی',['opg','cbct','pre','intra']],['post','گرافی و عکس‌های بعد از جراحی',['post']],['doc','مدارک و سایر',['doc','other']]];
const q6Kind=f=>IMKL[f.kind]?f.kind:'other';
function radiographThumbHtml(f,del){return `<div class="q6it"><button type="button" class="imth" data-imv="${esc(f.id)}" title="${esc(f.name||'')}">${f.thumb?`<img src="${esc(f.thumb)}" alt="" loading="lazy">`:`<span class="pdf">PDF</span>`}<small class="q6kind">${esc(IMKL[q6Kind(f)]||'')}</small><small>${esc(jd(f.at))}${f.by?' · '+esc(f.by):''}</small></button>${del?`<button type="button" class="q6del" data-q6del="${esc(f.id)}" title="حذف این فایل" aria-label="حذف">×</button>`:''}</div>`}
function radiographGroupsHtml(F){const del=canImg();let h='';Q6_G.forEach(([g,l,ks])=>{const L=F.filter(f=>ks.includes(q6Kind(f)));if(!L.length)return;h+=`<div class="q6grp" data-q6g="${g}"><h3 class="pf-h">${l} <small class="note">${fa(L.length)}</small></h3><div class="imgrid">${L.map(f=>radiographThumbHtml(f,del)).join('')}</div></div>`});return h}
__onReady(()=>{document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('[data-q6del]');if(!t)return;e.preventDefault();e.stopPropagation();
  if(t.dataset.armed!=='1'){t.dataset.armed='1';t.textContent='حذف شود؟';setTimeout(()=>{if(t.isConnected){delete t.dataset.armed;t.textContent='×'}},4000);return}
  t.disabled=true;try{await api('fileDel',{fid:t.dataset.q6del});toast('فایل از پرونده حذف شد.');Q6C={};if(typeof refreshFile==='function'&&PF&&!$('pfSheet').hidden)refreshFile();else{const w=t.closest('.q6it');if(w)w.remove()}}catch(err){alertMsg(err.message);t.disabled=false}},true);});
/* compact strip for the other pages (read-only here; the viewer still offers delete to reception / consultant) */
let Q6C={};
async function loadPatientRadiographFiles(id){const c=Q6C[id];if(c&&Date.now()-c.at<45000)return c.files;try{const j=await api('get',{id},{timeout:12000});const files=(j&&j.files)||[];Q6C[id]={at:Date.now(),files};return files}catch(e){return (c&&c.files)||[]}}
function radiographStripHtml(files,id){const pre=files.filter(f=>Q6_G[0][2].includes(q6Kind(f))),post=files.filter(f=>Q6_G[1][2].includes(q6Kind(f)));if(!pre.length&&!post.length)return `<div class="q6strip" data-q6plan="${esc(id)}"><h4>گرافی و عکس‌ها</h4><p class="note" style="margin:0">هنوز عکس یا گرافی‌ای برای این بیمار ثبت نشده (پذیرش یا مشاور از «تصاویر» پرونده اضافه می‌کنند).</p></div>`;
  const row=(l,L)=>`<div class="q6lbl">${l} (${fa(L.length)})</div><div class="q6row">${L.map(f=>radiographThumbHtml(f,false)).join('')}</div>`;
  return `<div class="q6strip" data-q6plan="${esc(id)}"><h4>گرافی و عکس‌ها <small class="note">برای بزرگ‌نمایی بزنید</small></h4>${pre.length?row('قبل از جراحی',pre):''}${post.length?row('بعد از جراحی',post):''}</div>`}
/* doctor / consultant form: after the patient card */
function renderForm__9(){const r=renderForm__8.apply(this,arguments);try{const pc=$('pCard');if(pc&&F&&F.id&&['doctor','consultant','manager'].includes(ROLE)){const ex=document.querySelector('#viewForm .q6strip');if(!ex||ex.dataset.q6plan!==F.id){if(ex)ex.remove();const id=F.id;loadPatientRadiographFiles(id).then(files=>{const pc2=$('pCard');if(pc2&&F&&F.id===id&&!document.querySelector('#viewForm .q6strip')){const n=pc2.nextElementSibling;(n&&n.classList&&n.classList.contains('pk3n')?n:pc2).insertAdjacentHTML('afterend',radiographStripHtml(files,id))}})}}}catch(e){}return r}

/* surgery day */
function openSurg__5(x){const r=openSurg__4.apply(this,arguments);try{const m=$('sgMed');if(m&&x&&x.id){document.querySelectorAll('#viewSurg .q6strip').forEach(e=>e.remove());loadPatientRadiographFiles(x.id).then(files=>{const m2=$('sgMed');if(m2&&!document.querySelector('#viewSurg .q6strip'))m2.insertAdjacentHTML('afterend',radiographStripHtml(files,x.id))})}}catch(e){}return r}

/* prosthesis session page */
function renderProsthesisSession__3(){const r=renderProsthesisSession__2.apply(this,arguments);try{const b=$('pfBody');if(b&&PF&&PF.id&&PF.j){const w=b.querySelector('.l5work');(w||b).insertAdjacentHTML(w?'afterend':'afterbegin',radiographStripHtml(PF.j.files||[],PF.id))}}catch(e){}return r}
