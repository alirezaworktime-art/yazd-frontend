let PM=null;
const PM_N={'':'','a':'پایه','p':'پونتیک'};
function pmChart(){const row=j=>{let r='',l='';for(let i=8;i>=1;i--)r+=pmBtn(j+'R'+i,i);for(let i=1;i<=8;i++)l+=pmBtn(j+'L'+i,i);return `<div class="jw"><div class="hf">${r}</div><span class="md"></span><div class="hf">${l}</div></div>`};
  return `<div class="pmap">${row('U')}${row('L')}<div class="sides"><span>راست بیمار</span><span>چپ بیمار</span></div></div>`}
function pmBtn(k,i){const v=PM.map[k]||'';return `<button type="button" class="pm-t${PM.imp[k]?' imp':''}" data-pmk="${k}" data-v="${v}" title="${esc(toothTxt([k]))}">${fa(i)}<small>${PM_N[v]||'&nbsp;'}</small></button>`}
/* no chart while the lab order of this patient is being opened from the card, nor within 3 s after openProsthesisLabOrder (H9SKIP) */
async function openPmap(id,name){if(M58L&&M58L===id&&LO&&PF&&PF.id===id)return;if(Date.now()<H9SKIP)return;
  if(!id){alertMsg('این نوبت به پرونده‌ای وصل نیست.');return}let j;try{j=await api('get',{id})}catch(e){alertMsg(e.message);return}
  const imp=implantsOf(j),pr=j.pros||{},M=Object.assign({},pr.map||{});if(!Object.keys(M).length)Object.keys(imp).forEach(k=>M[k]='a');
  if(!name){try{name=fromDoc(id,j.data||{}).h.name||''}catch(e){}}PM={id,name,map:M,imp};
  const s=mkSheet('pmSheet',`<h3>پایه و پونتیک · ${esc(name||'')}</h3><p class="note">روی هر دندان بزنید: یک بار «پایه»، دو بار «پونتیک»، سه بار پاک. دندان‌هایی که در جراحی ایمپلنت گرفته‌اند خط‌دار هستند${Object.keys(imp).length?' ('+esc(toothTxt(Object.keys(imp)))+')':''}.</p>
    <div id="pmChart">${pmChart()}</div><div class="pmleg"><span><i class="kdot" style="background:var(--accent)"></i>پایه</span><span><i class="kdot" style="background:var(--warn)"></i>پونتیک</span></div><p class="note" id="pmSum"></p>
    <label class="f">توضیح برای پرونده و لابراتوار (اختیاری)<input id="pm_note" value="${esc(pr.mapNote||'')}"></label><div class="msg" id="pmMsg"></div>
    <div class="btns"><button class="btn" type="button" id="pmSave" style="flex:1">ثبت</button><button class="btn ghost" type="button" id="pmClose">بستن</button></div>`);
  pmSum();s.hidden=false}

function pmSum(){const M=PM.map,A=Object.keys(M).filter(k=>M[k]==='a'),P=Object.keys(M).filter(k=>M[k]==='p');$('pmSum').innerHTML=`پایه‌ها: <b>${esc(toothTxt(A)||'—')}</b> · پونتیک: <b>${esc(toothTxt(P)||'—')}</b> · مجموع واحدها: ${fa(A.length+P.length)}`}
document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('button');if(!t)return;
  if(t.dataset.pmap!==undefined){openPmap(t.dataset.pmap,t.dataset.pmn||(PF&&PF.id===t.dataset.pmap?PF.name:''));return}
  if(t.dataset.pmk&&PM){const k=t.dataset.pmk,v=PM.map[k]||'',nx=v===''?'a':v==='a'?'p':'';if(nx)PM.map[k]=nx;else delete PM.map[k];t.dataset.v=nx;t.querySelector('small').innerHTML=PM_N[nx]||'&nbsp;';pmSum();return}
  if(t.id==='pmClose'){$('pmSheet').hidden=true;return}
  if(t.id==='pmSave'&&PM){t.disabled=true;try{await api('prosMap',{id:PM.id,map:PM.map,note:$('pm_note').value.trim(),by:ROLE_LBL[ROLE]||''});$('pmSheet').hidden=true;toast('پایه و پونتیک ثبت شد.');if(!$('viewPday').hidden)loadPday();if(PF&&!$('pfSheet').hidden)refreshFile();if(!$('viewPros').hidden)loadPros()}catch(err){$('pmMsg').className='msg err';$('pmMsg').textContent=err.message}finally{t.disabled=false}return}
  if(t.dataset.prept){const c=t.closest('.prrep').querySelector('.chips');c.hidden=!c.hidden;return}
  if(t.dataset.prep&&PF){prosSet(PF.id,t.dataset.prep,'تکرار مرحله',t,1);return}});

const l4Map=j=>(j&&j.pros&&j.pros.map)||{};
const l4HasA=j=>Object.values(l4Map(j)).includes('a');
/* the teeth of a lab order are the abutments and pontics of the tooth map */
function takeLabOrderTeethFromMap(j){const M=l4Map(j),K=Object.keys(M);
  if(K.length){LO.all=K;LO.pon=K.filter(k=>M[k]==='p');if(!LO.teeth.length||LO.teeth.some(k=>!K.includes(k)))LO.teeth=K.slice()}else{LO.all=[];LO.teeth=[];LO.pon=[]}}
