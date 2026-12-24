/* ---------- clicks ---------- */
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('button');if(!t)return;
  if(t.dataset.l2open){openLabOrderSheet(t.dataset.l2open);return}
  if(t.dataset.l2start){openLabOrderStart(t.dataset.l2start);return}
  if(t.dataset.l2send){sendLabOrderToClinic(t.dataset.l2send,t);return}
  if(t.dataset.l2step){runLabStepAction(t);return}
  if(t.dataset.l2prt){printLabOrder(t.dataset.l2prt);return}
  if(t.dataset.l2lbl){printLabOrderLabel(t.dataset.l2lbl);return}
  if(t.dataset.l2v3){openLabScanViewer(t.dataset.l2v3);return}
  if(t.dataset.l2dl){downloadLabOrderFile(t.dataset.l2dl,t);return}
  if(t.dataset.l2img){showLabImageFile(t.dataset.l2img);return}
  if(t.dataset.l2fdel){if(t.dataset.armed!=='1'){t.dataset.armed='1';t.textContent='حذف شود؟ دوباره بزنید';setTimeout(()=>{if(t.isConnected){delete t.dataset.armed;t.textContent='حذف'}},4000);return}
    t.disabled=true;api('labFile',{op:'del',fid:t.dataset.l2fdel}).then(()=>{toast('فایل حذف شد.');if(labWorkflow.ord&&labWorkflow.ord.order)loadLabOrder(labWorkflow.ord.order.id,true)}).catch(err=>{alertMsg(err.message);t.disabled=false});return}
  if(t.dataset.l2dept!==undefined){labWorkflow.dept=Number(t.dataset.l2dept)||0;renderLab();return}
  if(t.dataset.l2ds){labWorkflow.dseg=t.dataset.l2ds;const L=currentRole==='lab'?$('lbList'):$('l2DefIn');if(L)renderLabDefinitionsView(L);return}
  if(t.dataset.l2de){editLabDefinition(t.dataset.l2de,t.dataset.id);return}
  if(t.id==='l2colSave'){t.disabled=true;api('labDefs',{op:'colors',x:{colors:$('l2cols').value.split(/[,،\n]/).map(s=>s.trim()).filter(Boolean)}}).then(()=>{toast('ذخیره شد.');return loadLabDefinitions(true)}).catch(err=>alertMsg(err.message)).finally(()=>t.disabled=false);return}
  if(t.id==='l2rGo'){labWorkflow.retF={from:$('l2rf').value.trim(),to:$('l2rt').value.trim()};renderLabReturnsView($('lbList'));return}},true);
document.addEventListener('change',e=>{if(e.target&&e.target.id==='l2All'){labWorkflow.all=e.target.checked;renderLab()}});
document.addEventListener('input',e=>{if(e.target&&e.target.id==='l2Q'){labWorkflow.q=e.target.value;clearTimeout(labWorkflow.qt);labWorkflow.qt=setTimeout(()=>{const p=e.target.selectionStart;renderLab();const i=$('l2Q');if(i){i.focus();try{i.setSelectionRange(p,p)}catch(x){}}},250)}});
