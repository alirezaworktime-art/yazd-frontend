/* Iranian national ID checksum (warning only) */
function nidOk(v){const d=toEn(v||'').replace(/\D/g,'');return d.length===10}

/* ---------- reception: duplicate check + national id ---------- */
let DUP_T=null;
/* cl15 #15 (owner, 2026-12-12): as soon as the national id is typed the server is asked; a repeated one is written in red at once («این کد ملی تکراری است»)
   and the admission is not sent (rcSend / the server refuse it); this device's own list answers first, the server's answer replaces it */
let CL15_DQ=0;
function showDuplicateNationalIdWarning(x){const el=$('rcDup'),i=$('rc_nid');if(!el)return;if(i)i.classList.toggle('cl15bad',!!x);if(!x){el.hidden=true;el.classList.remove('cl15dup');return}
  el.hidden=false;el.classList.add('cl15dup');el.innerHTML=`<b>این کد ملی تکراری است</b> — برای «${esc(x.name||'بیمار بدون نام')}» ثبت شده؛ با این کد پرونده‌ی تازه ثبت نمی‌شود. <button class="btn sm ghost" type="button" data-file="${esc(x.id)}" data-fname="${esc(x.name||'')}">دیدن پرونده</button>`}
function checkDuplicateNationalId(){const nid=toEn(($('rc_nid')||{}).value||'').replace(/\D/g,'');if(nid.length<10||RC_PREV||RC_REOPEN)return;const q=++CL15_DQ;
  api('rcp1Dup',{patient:{nid,nophone:1},id:RC_EDIT||''},{timeout:12000}).then(j=>{if(q!==CL15_DQ)return;const L=(j.dup||[]).filter(x=>x.f==='nid');const now=toEn(($('rc_nid')||{}).value||'').replace(/\D/g,'');if(now!==nid)return;showDuplicateNationalIdWarning(L[0]||null)}).catch(()=>{})}
function rcDupCheck(){clearTimeout(DUP_T);DUP_T=setTimeout(()=>{const el=$('rcDup');if(!el)return;try{checkDuplicateNationalId()}catch(e){}if($('rc_nid'))$('rc_nid').classList.remove('cl15bad');el.classList.remove('cl15dup');const nid=toEn($('rc_nid').value).replace(/\D/g,''),ph=toEn($('rc_phone').value).replace(/\D/g,''),nm=$('rc_name').value.trim();
    $('rcNidW').hidden=true;
    if(!nid){el.hidden=true;return}
    const hits=[...ARCHIVE.map(d=>({id:d.id,name:d.name,nid:d.nid,jalali:d.jalali,st:statusKey(d)})),...QITEMS.filter(x=>!ARCHIVE.some(a=>a.id===x.id)).map(x=>({id:x.id,name:x.name,nid:x.nid,phone:x.phone,st:'wait'}))]
      .filter(x=>(RC_EDIT!==x.id)&&(nid&&toEn(x.nid||'')===nid));
    if(!hits.length){el.hidden=true;return}
    const x=hits[0];if(RC_PREV||RC_REOPEN){el.hidden=false;el.innerHTML=`این بیمار قبلاً پرونده دارد: <b>${esc(x.name)}</b>${x.jalali?' · تأیید '+esc(x.jalali):''} <button class="btn sm ghost" type="button" data-file="${esc(x.id)}" data-fname="${esc(x.name)}">دیدن پرونده</button>`}else showDuplicateNationalIdWarning(x)},350)}

/* renderMyQ: this layer (count notice, sound button, quick hint) is merged into surgery/queue.js */
/* 9. reception form: live ✓/✗ (the previous-file banner already exists: rcDupCheck) */
function rcLive(){const ni=$('rc_nid'),ph=$('rc_phone');if(!ni||!ph)return;
  const nv=toEn(ni.value).replace(/\D/g,''),pv=toEn(ph.value).replace(/\D/g,'');
  const nidOk=nv.length===10&&(()=>{let s=0;for(let i=0;i<9;i++)s+=+nv[i]*(10-i);const r=s%11;return +nv[9]===(r<2?r:11-r)})();
  ni.classList.remove('vok','vbad');void nidOk;
  const phOk=/^09\d{9}$/.test(pv);ph.classList.toggle('vok',phOk);ph.classList.remove('vbad');
}
document.addEventListener('input',e=>{if(e.target&&(e.target.id==='rc_nid'||e.target.id==='rc_phone'))rcLive()});

/* ---------- id1: patient identity + cheques (owner, 2026-11-05)
   reception: mobile required unless «موبایل ندارد»; a same-name / same-mobile patient asks «همان بیمار قبلی؟» before a new file;
   cheques: number + bank required (consultant sheet, file payment, instalments, settlement) ---------- */
const ID1_PH = /^09\d{9}$/;
/* id1Hit: id1 base (same national id / mobile / name), replaced whole by pl10 (1) (consultant/pl10-duplicate-alarm-national-id.js): duplicate patient = same national id only */
function id1Hit() { try { const nid = toEn(($('rc_nid') || {}).value || '').replace(/\D/g, ''); if (!nid) return null;
  const all = [...ARCHIVE.map(d => ({ id: d.id, name: d.name, nid: d.nid, phone: d.phone, jalali: d.jalali })), ...QITEMS.filter(x => !ARCHIVE.some(a => a.id === x.id)).map(x => ({ id: x.id, name: x.name, nid: x.nid, phone: x.phone }))];
  return all.find(x => x.id !== RC_EDIT && toEn(x.nid || '').replace(/\D/g, '') === nid) || null } catch (e) { return null } }
