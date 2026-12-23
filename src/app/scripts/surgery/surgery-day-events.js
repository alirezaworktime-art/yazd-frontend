document.addEventListener('click',e=>{if(SURG&&e.target.closest&&e.target.closest('#surgSecs'))setTimeout(renderPick,0)});
document.addEventListener('click',async e=>{const t=e.target.closest('button');if(!t)return;
  if(t.dataset.sgsec){const id=t.dataset.sgsec;if(SURG.openSecs.has(id))SURG.openSecs.delete(id);else SURG.openSecs=new Set([id]);renderSurg();if(SURG.openSecs.has(id)){const el=document.querySelector(`#surgSecs [data-sec="${id}"]`);if(el)el.scrollIntoView({behavior:'smooth',block:'nearest'})}return}
  if(t.dataset.impedit){openImp(t.dataset.impedit,t.dataset.impsid);return}
  if(t.dataset.sgas&&SURG){SURG.asst=t.dataset.sgas;try{localStorage.setItem('implantAsst',JSON.stringify({d:jalali(new Date()).slash,n:SURG.asst}))}catch(e){}renderAsst();renderSurg();return}
  if(t.dataset.sga2&&SURG){const id=t.dataset.sga2;SURG.sa2[id]=SURG_ASSTS().find(n=>n!==(SURG.sa[id]||SURG.asst))||SURG_ASSTS()[0];reSec(id);return}
  if(t.dataset.unc&&SURG){SURG.unc=Number(t.dataset.unc);document.querySelectorAll('[data-unc]').forEach(b=>b.setAttribute('aria-pressed',b===t));return}
  if(t.dataset.rcs){const S=$(t.dataset.rcs);S.value=t.dataset.v;S.dispatchEvent(new Event('change',{bubbles:true}));t.parentNode.querySelectorAll('.rc').forEach(b=>b.setAttribute('aria-pressed',b===t));return}
  if(t.id==='srOk'){surgCommit(t);return}if(t.id==='srBack'){$('sgRev').hidden=true;return}
  if(t.dataset.rs){IMPRS=t.dataset.rs;xlRsBtns();return}if(t.dataset.ht){IMPH=t.dataset.ht;document.querySelectorAll('#impSheet [data-ht]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.ht===IMPH));return}
  if(t.id==='impOk'){impSave();return}if(t.id==='impDel'){impDel();return}if(t.id==='impClose'){$('impSheet').hidden=true;return}
  if(t.id==='sgSave'||t.id==='sgGo'){surgSave(t);if($('sgRev').hidden&&$('sgMsg').textContent)$('sgMsg').scrollIntoView({behavior:'smooth',block:'center'});return}if(t.id==='sgBack'){show('queue');return}
  if(t.id==='sdClose'){$('sgDone').hidden=true;return}
  if(t.id==='sdRep'||t.id==='sdCard'){if(!SD)return;t.disabled=true;try{await surgDownload(t.id==='sdCard'?'card':'rep',SD.rec,SD.sg)}catch(err){$('sdMsg').className='msg err';$('sdMsg').textContent=err.message}finally{t.disabled=false}return}
  if(t.id==='sdSettle'){if(!SD)return;t.disabled=true;try{const pays=stPays();if(pays===null)return;const rf=stRefund();if(rf===false)return;await api('settleDone',{id:SD.rec.id,refund:rf,note:$('sd_note').value.trim(),pays,by:ROLE==='staff'?(($('rc_asst')||{}).value||ROLE_LBL[ROLE]):ROLE_LBL[ROLE]});$('sgDone').hidden=true;toast('تسویه ثبت شد'+(pays.length?' و پرداخت در پرونده نشست.':'.'));if(PF&&!$('pfSheet').hidden)refreshFile();pollQ(true);if(!$('viewList').hidden)loadList()}catch(err){$('sdMsg').className='msg err';$('sdMsg').textContent=err.message}finally{t.disabled=false}return}
  if(t.dataset.tosurg){t.disabled=true;try{await api('toSurgery',{id:t.dataset.tosurg});toast('به کارتابل جراحی فرستاده شد.');loadList();pollQ(true)}catch(err){toast(err.message)}finally{t.disabled=false}return}
  if(t.dataset.srep||t.dataset.scard||t.dataset.settle){const id=t.dataset.srep||t.dataset.scard||t.dataset.settle;t.disabled=true;
    try{const o=await surgRecord(id);if(t.dataset.settle)openDone(o.r,o.sg,true);else await surgDownload(t.dataset.scard?'card':'rep',o.r,o.sg)}catch(err){alertMsg(err.message)}finally{t.disabled=false}return}});
document.addEventListener('change',e=>{if(SURG&&e.target.dataset&&e.target.dataset.sgasst2){const id=e.target.dataset.sgasst2;if(!e.target.value)delete SURG.sa2[id];else SURG.sa2[id]=e.target.value;if(!e.target.value)reSec(id);return}
  if(SURG&&e.target.dataset&&e.target.dataset.sgasst){const id=e.target.dataset.sgasst;if(!e.target.value||e.target.value===SURG.asst||(!SURG.arc&&e.target.value===td1Surg()))delete SURG.sa[id];/* td4: the card's «پزشک انجام‌دهنده»; the surgeon = no mark */else SURG.sa[id]=e.target.value;try{if(!SURG.arc)reSec(id)}catch(x){}return}
  if(SURG&&e.target.id==='sg_unc'){SURG.uncT=true;$('sgUncM').hidden=!e.target.checked;return}});
document.addEventListener('change',e=>{if(e.target.id==='imp_dS'&&e.target.value!=='__')setTimeout(impSync,0);if(e.target.id==='in_dS'&&e.target.value!=='__')setTimeout(invNewSync,0)});
document.addEventListener('change',e=>{if(['imp_dS','imp_lS'].includes(e.target.id))impStock();if(e.target.id==='imp_cat'){impSync();return}
  if(['imp_dS','imp_lS','imp_hS'].includes(e.target.id)){const I=$(e.target.id.replace('S','').replace('imp_h','imp_hs'));if(e.target.value==='__'){I.hidden=false;I.value='';I.focus()}else{I.hidden=true;I.value=e.target.value}}});
