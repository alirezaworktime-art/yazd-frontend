/* ---------- rcp1 (owner, 2026-12-10): reception (منشی) — non-money requests ----------
   1) a form that is saved shows «ثبت شد» for a moment and closes by itself; a failed save keeps it open with the error (rcpDone — general, any sheet may use it)
   2) post-op prescription / instructions: reception only records that they were given (no printing) — reception/p5 rxGo, archive/ui renderSd, patch-ux
   3) «طرح درمان» on the reception cards and in the file: the full plan, read only (the plan PDF pages; the prices reception already sees)
   4) admission: a national id or mobile already on another file asks «ادامه / انصراف / پرونده‌ی قبلی»; the server refuses it without that yes (rcSend) */
/* rcpDone(sheet, text?, ms?): «✓ ثبت شد» over the sheet, then the sheet closes. Returns a promise. A sheet drawn again meanwhile (mkSheet) is left open. */
function rcpDone(sheet,text,ms){const s=typeof sheet==='string'?$(sheet):sheet;if(text)toast(text);if(!s||s.hidden)return Promise.resolve();
  const old=s.querySelector(':scope>.rcpok');if(old)old.remove();const ov=document.createElement('div');ov.className='rcpok';ov.setAttribute('role','status');ov.innerHTML='<i aria-hidden="true">✓</i><b>ثبت شد</b>';
  const inn=s.firstElementChild;s.appendChild(ov);s.classList.add('rcpbusy');
  /* centred on the panel itself (phone bottom sheets too); nothing in it can be pressed or typed meanwhile */
  try{const b=(inn||s).getBoundingClientRect();ov.style.top=Math.round(b.top+Math.min(b.height,window.innerHeight-b.top)/2)+'px';ov.style.left=Math.round(b.left+b.width/2)+'px'}catch(e){}if(inn)inn.inert=true;
  return new Promise(r=>setTimeout(()=>{const same=ov.isConnected&&s.firstElementChild===inn;ov.remove();s.classList.remove('rcpbusy');if(inn)inn.inert=false;if(same)s.hidden=true;r()},ms||700))}
/* ---------- 4) duplicate national id / mobile ---------- */
const rcp1Dg=v=>toEn(String(v||'')).replace(/\D/g,'');
async function checkReceptionDuplicatePatient(){const p={nid:($('rc_nid')||{}).value||'',phone:($('rc_phone')||{}).value||'',nophone:$('rc_nophone')&&$('rc_nophone').checked?1:0};
  if(rcp1Dg(p.nid).length<5&&(p.nophone||rcp1Dg(p.phone).length<10))return null;
  p.nophone=1;/* cl15 #15: only the national id counts (the same mobile is allowed) */
  if(rcp1Dg(p.nid).length<5)return null;
  try{const j=await api('rcp1Dup',{patient:p,id:RC_EDIT||''},{timeout:12000});const L=(j.dup||[]).filter(x=>x.f==='nid');return L.length?L:null}
  catch(e){/* offline: what this device has; the server still checks on save */
    const nid=rcp1Dg(p.nid),ph=p.nophone?'':rcp1Dg(p.phone),L=[];
    [...ARCHIVE.map(d=>({id:d.id,name:d.name,nid:d.nid,phone:d.phone})),...QITEMS.filter(x=>!ARCHIVE.some(a=>a.id===x.id)).map(x=>({id:x.id,name:x.name,nid:x.nid,phone:x.phone}))].forEach(x=>{if(x.id===RC_EDIT||L.length>=5)return;
      const f=nid.length>=5&&rcp1Dg(x.nid)===nid?'nid':ph.length>=10&&rcp1Dg(x.phone)===ph?'phone':'';if(f)L.push({id:x.id,name:x.name||'',f})});return L.length?L:null}}
/* the answer: 'old' (open the earlier file) or null (back). cl15 #15 (owner, 2026-12-12): a repeated national id is never sent («ادامه» is gone) */
function askReceptionDuplicateChoice(L,allowOld){const x=L[0],nm=x.name||'بیمار بدون نام';
  const more=L.slice(1).map(y=>`<li>${esc(y.name||'بیمار بدون نام')}</li>`).join('');
  const html=`<div class="rcp1box"><p class="rcp1q">این کد ملی تکراری است: برای <b>«${esc(nm)}»</b> ثبت شده و با این کد پرونده‌ی تازه ثبت نمی‌شود.</p>${more?`<p class="note">پرونده‌های دیگر با همین کد ملی:</p><ul class="rcp1more">${more}</ul>`:''}</div>`;
  const p=uxAsk({title:'کد ملی تکراری',fields:[{type:'html',html}],ok:allowOld?'همان بیمار است؛ پرونده‌ی قبلی را باز کن':'برگشت',cancel:allowOld?'برگشت':''});
  return p.then(v=>allowOld&&v?'old':null)}
async function useExistingReceptionPatient(h){const x=h[0]||h,nm=($('rc_name').value||'').trim(),p2=$('rc_phone').value;
  /* already in the doctor's or the consultant's cartable: nothing to send, the form closes */
  const q=(QITEMS.find(v=>v.id===x.id)||{}).queue||'';if(['waiting','reviewing','consult','consulting'].includes(q)){toast((x.name||'این بیمار')+' همین الان در کارتابل است.');rcReset();$('rcMsg').textContent='';$('rcSheet').hidden=true;return}
  $('rcMsg').textContent='';await sendToDoctor(x.id,x.name||nm,x.phone||p2);
  const mm=$('rcMsg');if(mm&&!$('rcSheet').hidden){mm.className='msg';mm.textContent=(mm.textContent?mm.textContent+' ':'')+'پرونده‌ی قبلی باز شد؛ دوباره «ارسال» را بزنید.'}}
/* ---------- 3) the full plan, read only ---------- */
let RCP_PL=0;
async function rcpPlan(id,name){const tok=++RCP_PL;const s=mkSheet('rcpPlSheet',`<h3>طرح درمان · ${esc(name||'')}</h3><p class="note">فقط برای دیدن؛ تغییر طرح با پزشک و مشاور است. برای بزرگ‌تر دیدن روی صفحه بزنید.</p><div class="rcppl" id="rcpPlBody"><div class="empty">در حال آماده کردن طرح…</div></div>
  <div class="btns"><button class="btn ghost" type="button" id="rcpPlClose" style="flex:1">بستن</button></div>`);s.classList.add('wide');s.hidden=false;
  const body=()=>tok===RCP_PL&&!s.hidden?$('rcpPlBody'):null;
  try{const r=await fetchRecord(id);if(!body())return;
    if(!r||r.status==='draft'||r.status==='queued'||r.status==='new'){body().innerHTML='<div class="empty">طرح درمان این بیمار هنوز نهایی نشده است.</div>';return}
    const pdf=await buildPDF(r,{jalali:r.jalali});const b=body();if(!b)return;
    b.innerHTML=(pdf.previews||[]).map((u,i)=>`<img src="${u}" alt="طرح درمان — صفحه‌ی ${fa(i+1)}" loading="lazy">`).join('')||'<div class="empty">طرحی ثبت نشده.</div>'}
  catch(e){const b=body();if(b)b.innerHTML=`<div class="empty">${esc(e.message||'خطا')}</div>`}}
__onReady(()=>{document.addEventListener('click',e=>{const im=e.target.closest&&e.target.closest('#rcpPlBody img');if(im){const b=$('rcpPlBody');b.classList.toggle('zm');if(b.classList.contains('zm'))im.scrollIntoView({block:'nearest',inline:'center'});return}
  const t=e.target.closest&&e.target.closest('button');if(!t)return;
  if(t.dataset.rcpplan){e.preventDefault();rcpPlan(t.dataset.rcpplan,t.dataset.rcpn||'');return}
  if(t.id==='rcpPlClose'){RCP_PL++;$('rcpPlSheet').hidden=true}});});
/* the button sits next to «پرونده» on every reception card of a patient that has a plan (not «معاینه‌ی امروز» or the online forms), and in the file */
const RCP_NOPL=new Set(['rList','ikList']);
function rcpDeco(){if(ROLE!=='staff')return;const v=$('viewRecep');
  if(v&&!v.hidden)v.querySelectorAll('button[data-file]').forEach(b=>{const L=b.closest('.list,#myq');if(!L||RCP_NOPL.has(L.id)||b.closest('.sheet'))return;const box=b.parentElement;if(!box||box.querySelector('[data-rcpplan]'))return;
    const n=document.createElement('button');n.type='button';n.className='btn sm ghost';n.dataset.rcpplan=b.dataset.file;n.dataset.rcpn=b.dataset.fname||'';n.textContent='طرح درمان';b.insertAdjacentElement('afterend',n)});
  const A=$('pfActs');if(A&&PF&&PF.j&&!A.querySelector('[data-rcpplan]')&&!['draft','queued'].includes(PF.j.status||'draft')){const n=document.createElement('button');n.type='button';n.className='btn sm';n.dataset.rcpplan=PF.id;n.dataset.rcpn=((PF.j.data||{}).h||{}).name||'';n.textContent='طرح درمان';A.insertBefore(n,A.firstChild)}}
__onReady(()=>{{let q=0;const run=()=>{q=0;try{rcpDeco()}catch(e){}};new MutationObserver(()=>{if(!q)q=requestAnimationFrame(run)}).observe(document.body,{childList:true,subtree:true})}});
