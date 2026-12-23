/* ---------- 4) duplicate national id / mobile ---------- */
const extractDigits=v=>toEnglishDigits(String(v||'')).replace(/\D/g,'');
async function checkReceptionDuplicatePatient(){const p={nid:($('rc_nid')||{}).value||'',phone:($('rc_phone')||{}).value||'',nophone:$('rc_nophone')&&$('rc_nophone').checked?1:0};
  if(extractDigits(p.nid).length<5&&(p.nophone||extractDigits(p.phone).length<10))return null;
  p.nophone=1;/* cl15 #15: only the national id counts (the same mobile is allowed) */
  if(extractDigits(p.nid).length<5)return null;
  try{const j=await api('rcp1Dup',{patient:p,id:editedPatientId||''},{timeout:12000});const L=(j.dup||[]).filter(x=>x.f==='nid');return L.length?L:null}
  catch(e){/* offline: what this device has; the server still checks on save */
    const nid=extractDigits(p.nid),ph=p.nophone?'':extractDigits(p.phone),L=[];
    [...archiveFiles.map(d=>({id:d.id,name:d.name,nid:d.nid,phone:d.phone})),...queueItems.filter(x=>!archiveFiles.some(a=>a.id===x.id)).map(x=>({id:x.id,name:x.name,nid:x.nid,phone:x.phone}))].forEach(x=>{if(x.id===editedPatientId||L.length>=5)return;
      const f=nid.length>=5&&extractDigits(x.nid)===nid?'nid':ph.length>=10&&extractDigits(x.phone)===ph?'phone':'';if(f)L.push({id:x.id,name:x.name||'',f})});return L.length?L:null}}
/* the answer: 'old' (open the earlier file) or null (back). cl15 #15 (owner, 2026-12-12): a repeated national id is never sent («ادامه» is gone) */
function askReceptionDuplicateChoice(L,allowOld){const x=L[0],nm=x.name||'بیمار بدون نام';
  const more=L.slice(1).map(y=>`<li>${esc(y.name||'بیمار بدون نام')}</li>`).join('');
  const html=`<div class="rcp1box"><p class="rcp1q">این کد ملی تکراری است: برای <b>«${esc(nm)}»</b> ثبت شده و با این کد پرونده‌ی تازه ثبت نمی‌شود.</p>${more?`<p class="note">پرونده‌های دیگر با همین کد ملی:</p><ul class="rcp1more">${more}</ul>`:''}</div>`;
  const p=askDialog({title:'کد ملی تکراری',fields:[{type:'html',html}],ok:allowOld?'همان بیمار است؛ پرونده‌ی قبلی را باز کن':'برگشت',cancel:allowOld?'برگشت':''});
  return p.then(v=>allowOld&&v?'old':null)}
async function useExistingReceptionPatient(h){const x=h[0]||h,nm=($('rc_name').value||'').trim(),p2=$('rc_phone').value;
  /* already in the doctor's or the consultant's cartable: nothing to send, the form closes */
  const q=(queueItems.find(v=>v.id===x.id)||{}).queue||'';if(['waiting','reviewing','consult','consulting'].includes(q)){toast((x.name||'این بیمار')+' همین الان در کارتابل است.');resetReceptionForm();$('rcMsg').textContent='';$('rcSheet').hidden=true;return}
  $('rcMsg').textContent='';await sendToDoctor(x.id,x.name||nm,x.phone||p2);
  const mm=$('rcMsg');if(mm&&!$('rcSheet').hidden){mm.className='msg';mm.textContent=(mm.textContent?mm.textContent+' ':'')+'پرونده‌ی قبلی باز شد؛ دوباره «ارسال» را بزنید.'}}
