/* Iranian national ID checksum (warning only) */
function isNationalIdComplete(v){const d=toEnglishDigits(v||'').replace(/\D/g,'');return d.length===10}

/* ---------- reception: duplicate check + national id ---------- */
let duplicateCheckTimer=null;
/* cl15 #15 (owner, 2026-12-12): as soon as the national id is typed the server is asked; a repeated one is written in red at once («این کد ملی تکراری است»)
   and the admission is not sent (submitReceptionForm / the server refuse it); this device's own list answers first, the server's answer replaces it */
let duplicateCheckSeq=0;
function showDuplicateNationalIdWarning(x){const el=$('rcDup'),i=$('rc_nid');if(!el)return;if(i)i.classList.toggle('cl15bad',!!x);if(!x){el.hidden=true;el.classList.remove('cl15dup');return}
  el.hidden=false;el.classList.add('cl15dup');el.innerHTML=`<b>این کد ملی تکراری است</b> — برای «${esc(x.name||'بیمار بدون نام')}» ثبت شده؛ با این کد پرونده‌ی تازه ثبت نمی‌شود. <button class="btn sm ghost" type="button" data-file="${esc(x.id)}" data-fname="${esc(x.name||'')}">دیدن پرونده</button>`}
function checkDuplicateNationalId(){const nid=toEnglishDigits(($('rc_nid')||{}).value||'').replace(/\D/g,'');if(nid.length<10||previousFileId||reopenedPatientId)return;const q=++duplicateCheckSeq;
  api('rcp1Dup',{patient:{nid,nophone:1},id:editedPatientId||''},{timeout:12000}).then(j=>{if(q!==duplicateCheckSeq)return;const L=(j.dup||[]).filter(x=>x.f==='nid');const now=toEnglishDigits(($('rc_nid')||{}).value||'').replace(/\D/g,'');if(now!==nid)return;showDuplicateNationalIdWarning(L[0]||null)}).catch(()=>{})}
function scheduleDuplicateCheck(){clearTimeout(duplicateCheckTimer);duplicateCheckTimer=setTimeout(()=>{const el=$('rcDup');if(!el)return;try{checkDuplicateNationalId()}catch(e){}if($('rc_nid'))$('rc_nid').classList.remove('cl15bad');el.classList.remove('cl15dup');const nid=toEnglishDigits($('rc_nid').value).replace(/\D/g,''),ph=toEnglishDigits($('rc_phone').value).replace(/\D/g,''),nm=$('rc_name').value.trim();
    $('rcNidW').hidden=true;
    if(!nid){el.hidden=true;return}
    const hits=[...archiveFiles.map(d=>({id:d.id,name:d.name,nid:d.nid,jalali:d.jalali,st:statusKey(d)})),...queueItems.filter(x=>!archiveFiles.some(a=>a.id===x.id)).map(x=>({id:x.id,name:x.name,nid:x.nid,phone:x.phone,st:'wait'}))]
      .filter(x=>(editedPatientId!==x.id)&&(nid&&toEnglishDigits(x.nid||'')===nid));
    if(!hits.length){el.hidden=true;return}
    const x=hits[0];if(previousFileId||reopenedPatientId){el.hidden=false;el.innerHTML=`این بیمار قبلاً پرونده دارد: <b>${esc(x.name)}</b>${x.jalali?' · تأیید '+esc(x.jalali):''} <button class="btn sm ghost" type="button" data-file="${esc(x.id)}" data-fname="${esc(x.name)}">دیدن پرونده</button>`}else showDuplicateNationalIdWarning(x)},350)}

/* renderMyQueue: this layer (count notice, sound button, quick hint) is merged into surgery/queue.js */
/* 9. reception form: live ✓/✗ (the previous-file banner already exists: scheduleDuplicateCheck) */
function markReceptionFieldValidity(){const ni=$('rc_nid'),ph=$('rc_phone');if(!ni||!ph)return;
  const nv=toEnglishDigits(ni.value).replace(/\D/g,''),pv=toEnglishDigits(ph.value).replace(/\D/g,'');
  const nidOk=nv.length===10&&(()=>{let s=0;for(let i=0;i<9;i++)s+=+nv[i]*(10-i);const r=s%11;return +nv[9]===(r<2?r:11-r)})();
  ni.classList.remove('vok','vbad');void nidOk;
  const phOk=/^09\d{9}$/.test(pv);ph.classList.toggle('vok',phOk);ph.classList.remove('vbad');
}
document.addEventListener('input',e=>{if(e.target&&(e.target.id==='rc_nid'||e.target.id==='rc_phone'))markReceptionFieldValidity()});

/* ---------- id1: patient identity + cheques (owner, 2026-11-05)
   reception: mobile required unless «موبایل ندارد»; a same-name / same-mobile patient asks «همان بیمار قبلی؟» before a new file;
   cheques: number + bank required (consultant sheet, file payment, instalments, settlement) ---------- */
const MOBILE_NUMBER_PATTERN = /^09\d{9}$/;
/* findPatientWithSameNationalId: id1 base (same national id / mobile / name), replaced whole by pl10 (1) (consultant/pl10-duplicate-alarm-national-id.js): duplicate patient = same national id only */
function findPatientWithSameNationalId() { try { const nid = toEnglishDigits(($('rc_nid') || {}).value || '').replace(/\D/g, ''); if (!nid) return null;
  const all = [...archiveFiles.map(d => ({ id: d.id, name: d.name, nid: d.nid, phone: d.phone, jalali: d.jalali })), ...queueItems.filter(x => !archiveFiles.some(a => a.id === x.id)).map(x => ({ id: x.id, name: x.name, nid: x.nid, phone: x.phone }))];
  return all.find(x => x.id !== editedPatientId && toEnglishDigits(x.nid || '').replace(/\D/g, '') === nid) || null } catch (e) { return null } }
