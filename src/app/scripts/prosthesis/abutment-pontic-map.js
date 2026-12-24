let toothRoleMapState=null;
const TOOTH_ROLE_NAMES={'':'','a':'پایه','p':'پونتیک'};
function buildToothRoleChartHtml(){const row=j=>{let r='',l='';for(let i=8;i>=1;i--)r+=buildToothRoleButtonHtml(j+'R'+i,i);for(let i=1;i<=8;i++)l+=buildToothRoleButtonHtml(j+'L'+i,i);return `<div class="jw"><div class="hf">${r}</div><span class="md"></span><div class="hf">${l}</div></div>`};
  return `<div class="pmap">${row('U')}${row('L')}<div class="sides"><span>راست بیمار</span><span>چپ بیمار</span></div></div>`}
function buildToothRoleButtonHtml(k,i){const v=toothRoleMapState.map[k]||'';return `<button type="button" class="pm-t${toothRoleMapState.imp[k]?' imp':''}" data-pmk="${k}" data-v="${v}" title="${esc(toothTxt([k]))}">${formatNumber(i)}<small>${TOOTH_ROLE_NAMES[v]||'&nbsp;'}</small></button>`}
/* no chart while the lab order of this patient is being opened from the card, nor within 3 s after openProsthesisLabOrder (toothMapPromptSkipUntil) */
async function openPmap(id,name){if(prosthesisCardOrderPlanId&&prosthesisCardOrderPlanId===id&&labOrderDraft&&currentPatientFile&&currentPatientFile.id===id)return;if(Date.now()<toothMapPromptSkipUntil)return;
  if(!id){alertMsg('این نوبت به پرونده‌ای وصل نیست.');return}let j;try{j=await api('get',{id})}catch(e){alertMsg(e.message);return}
  const imp=implantsOf(j),pr=j.pros||{},M=Object.assign({},pr.map||{});if(!Object.keys(M).length)Object.keys(imp).forEach(k=>M[k]='a');
  if(!name){try{name=fromDoc(id,j.data||{}).h.name||''}catch(e){}}toothRoleMapState={id,name,map:M,imp};
  const s=createSheet('pmSheet',`<h3>پایه و پونتیک · ${esc(name||'')}</h3><p class="note">روی هر دندان بزنید: یک بار «پایه»، دو بار «پونتیک»، سه بار پاک. دندان‌هایی که در جراحی ایمپلنت گرفته‌اند خط‌دار هستند${Object.keys(imp).length?' ('+esc(toothTxt(Object.keys(imp)))+')':''}.</p>
    <div id="pmChart">${buildToothRoleChartHtml()}</div><div class="pmleg"><span><i class="kdot" style="background:var(--accent)"></i>پایه</span><span><i class="kdot" style="background:var(--warn)"></i>پونتیک</span></div><p class="note" id="pmSum"></p>
    <label class="f">توضیح برای پرونده و لابراتوار (اختیاری)<input id="pm_note" value="${esc(pr.mapNote||'')}"></label><div class="msg" id="pmMsg"></div>
    <div class="btns"><button class="btn" type="button" id="pmSave" style="flex:1">ثبت</button><button class="btn ghost" type="button" id="pmClose">بستن</button></div>`);
  renderToothRoleSummary();s.hidden=false}

function renderToothRoleSummary(){const M=toothRoleMapState.map,A=Object.keys(M).filter(k=>M[k]==='a'),P=Object.keys(M).filter(k=>M[k]==='p');$('pmSum').innerHTML=`پایه‌ها: <b>${esc(toothTxt(A)||'—')}</b> · پونتیک: <b>${esc(toothTxt(P)||'—')}</b> · مجموع واحدها: ${formatNumber(A.length+P.length)}`}
document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('button');if(!t)return;
  if(t.dataset.pmap!==undefined){openPmap(t.dataset.pmap,t.dataset.pmn||(currentPatientFile&&currentPatientFile.id===t.dataset.pmap?currentPatientFile.name:''));return}
  if(t.dataset.pmk&&toothRoleMapState){const k=t.dataset.pmk,v=toothRoleMapState.map[k]||'',nx=v===''?'a':v==='a'?'p':'';if(nx)toothRoleMapState.map[k]=nx;else delete toothRoleMapState.map[k];t.dataset.v=nx;t.querySelector('small').innerHTML=TOOTH_ROLE_NAMES[nx]||'&nbsp;';renderToothRoleSummary();return}
  if(t.id==='pmClose'){$('pmSheet').hidden=true;return}
  if(t.id==='pmSave'&&toothRoleMapState){t.disabled=true;try{await api('prosMap',{id:toothRoleMapState.id,map:toothRoleMapState.map,note:$('pm_note').value.trim(),by:ROLE_LBL[currentRole]||''});$('pmSheet').hidden=true;toast('پایه و پونتیک ثبت شد.');if(!$('viewPday').hidden)loadPday();if(currentPatientFile&&!$('pfSheet').hidden)refreshFile();if(!$('viewPros').hidden)loadPros()}catch(err){$('pmMsg').className='msg err';$('pmMsg').textContent=err.message}finally{t.disabled=false}return}
  if(t.dataset.prept){const c=t.closest('.prrep').querySelector('.chips');c.hidden=!c.hidden;return}
  if(t.dataset.prep&&currentPatientFile){prosSet(currentPatientFile.id,t.dataset.prep,'تکرار مرحله',t,1);return}});

const getProsthesisToothMap=j=>(j&&j.pros&&j.pros.map)||{};
const hasAbutmentTeeth=j=>Object.values(getProsthesisToothMap(j)).includes('a');
/* the teeth of a lab order are the abutments and pontics of the tooth map */
function takeLabOrderTeethFromMap(j){const M=getProsthesisToothMap(j),K=Object.keys(M);
  if(K.length){labOrderDraft.all=K;labOrderDraft.pon=K.filter(k=>M[k]==='p');if(!labOrderDraft.teeth.length||labOrderDraft.teeth.some(k=>!K.includes(k)))labOrderDraft.teeth=K.slice()}else{labOrderDraft.all=[];labOrderDraft.teeth=[];labOrderDraft.pon=[]}}
