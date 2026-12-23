var NOTE_STAGE_LABELS={reg:'پذیرش',plan:'طرح درمان',cons:'مشاوره',surg:'جراحی',sut:'بخیه و ترخیص',unc:'آنکاوری',impr:'قالب‌گیری',lab:'لابراتوار',try:'امتحان پروتز',deliv:'تحویل پروتز',chk:'چکاپ و پیگیری',arc:'بایگانی (پرونده‌ی کاغذی)',other:'سایر'};
var JOURNEY_STAGE_KEYS=['reg','plan','cons','surg','sut','unc','impr','lab','deliv'];
var NOTE_WRITER_ROLES={staff:1,doctor:1,consultant:1,surgery:1,accountant:1,lab:1,manager:1,inventory:1};
var nextFileNumber='',fileNumberDrafts={},paperFilesOnlyFilter=false,noteDraft=null,notePad=null,paperFileForm=null;
const canSetFileNumber=()=>currentRole==='staff'||currentRole==='consultant';
const getCurrentUserLabelForNotes=()=>currentUserName||(($('rc_asst')||{}).value)||ROLE_LBL[currentRole]||'';
function openHtmlSheet(id,html){let s=$(id);if(!s){s=document.createElement('div');s.className='sheet';s.id=id;s.hidden=true;document.body.appendChild(s)}const o=s.firstElementChild,keep=!s.hidden&&o?o.scrollTop:0;s.innerHTML='<div class="in">'+html+'</div>';s.hidden=false;if(keep)s.firstElementChild.scrollTop=keep;return s}
function hideSheet(id){const s=$(id);if(s)s.hidden=true}
/* queue: the next free file number */
function readNextFileNumber(j){if(j&&!j.same&&j.fnext!==undefined)nextFileNumber=String(j.fnext||'')}

/* ---- 1. file number ---- */
async function openFileNumberSheet(id,cur){let nx='';if(!cur){try{const r=await api('fxFile',{op:'next'});nx=r.next||''}catch(e){}}
  openHtmlSheet('fxFnSheet',`<h3>شماره پرونده</h3><p class="note">شماره پرونده‌ی بیمار بعد از جراحی توسط پذیرش داده می‌شود. شماره‌ی پیشنهادی، شماره‌ی بعدی آزاد است؛ می‌توانید آن را عوض کنید. شماره‌ی تکراری پذیرفته نمی‌شود.</p>
  <label class="f">شماره پرونده<input id="fxFnIn" inputmode="numeric" maxlength="20" value="${esc(cur?toPersianDigits(cur):toPersianDigits(nx))}"></label><div class="msg" id="fxFnMsg"></div>
  <div class="btns"><button class="btn" type="button" id="fxFnGo" data-id="${esc(id)}" style="flex:1">ثبت شماره پرونده</button><button class="btn ghost" type="button" data-fxclose="fxFnSheet">انصراف</button></div>`);setTimeout(()=>{try{$('fxFnIn').focus();$('fxFnIn').select()}catch(e){}},60)}
async function saveFileNumber(id,v,btn){if(btn)btn.disabled=true;try{const r=await api('fxFile',{op:'set',id,file:toEnglishDigits(String(v||'')).trim(),by:getCurrentUserLabelForNotes()});toast('شماره پرونده '+toPersianDigits(r.file)+' ثبت شد.');delete fileNumberDrafts[id];pollQueue(true);if(currentPatientFile&&currentPatientFile.id===id&&!$('pfSheet').hidden)refreshFile();return true}
  catch(e){const m=$('fxFnMsg');if(m&&!$('fxFnSheet').hidden){m.className='msg err';m.textContent=e.message}else alertMsg(e.message);return false}finally{if(btn)btn.disabled=false}}
function buildDischargeFileNumberRowHtml(x){const ok=!!x.fno,v=fileNumberDrafts[x.id]!==undefined?fileNumberDrafts[x.id]:toPersianDigits(nextFileNumber||'');
  return `<div class="sdr${ok?' ok':''}"><span class="ck">${ok?'✓':''}</span><div class="tx">${ok?'شماره پرونده: <b>'+esc(toPersianDigits(x.fno))+'</b>':'<b class="late">شماره پرونده داده نشده</b>'}<small>${ok?'':'شماره‌ی بعدی پیشنهاد شده؛ در صورت نیاز عوضش کنید. بدون شماره پرونده ترخیص ممکن نیست.'}</small></div>${ok?`<button class="btn sm ghost" type="button" data-fxfile="${esc(x.id)}" data-fxcur="${esc(x.fno)}">ویرایش</button>`:`<input class="fxsdin" data-fxsdin="${esc(x.id)}" inputmode="numeric" maxlength="20" value="${esc(v)}" aria-label="شماره پرونده"><button class="btn sm" type="button" data-fxsdset="${esc(x.id)}">ثبت</button>`}</div>`}
document.addEventListener('input',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.fxsdin)fileNumberDrafts[t.dataset.fxsdin]=t.value});
/* ---- patient file: file number, notes section, path-bar note buttons, archive box ---- */

function addFileNumberAndNotes(){if(!currentPatientFile||!currentPatientFile.j)return;const {id,j}=currentPatientFile,h=(j.data||{}).h||{},B=$('pfBody');if(!B)return;
  const kv=B.querySelector('.pf-head .kv');if(kv&&!kv.querySelector('[data-fxrow]')){const a=document.createElement('span');a.textContent='شماره پرونده';a.dataset.fxrow='1';const b=document.createElement('span');
    b.innerHTML=(h.file?'<b>'+esc(toPersianDigits(h.file))+'</b>':'<span class="fxmiss">داده نشده</span>')+(canSetFileNumber()?` <button class="btn sm ghost" type="button" data-fxfile="${esc(id)}" data-fxcur="${esc(h.file||'')}">${h.file?'ویرایش':'ثبت شماره'}</button>`:'');kv.prepend(b);kv.prepend(a)}
  const pb=B.querySelector('.pbar');if(pb){const N=j.notes||[];pb.querySelectorAll('.ps').forEach((s,i)=>{const k=JOURNEY_STAGE_KEYS[i];if(!k)return;const n=N.filter(x=>x.stage===k).length;
      if(NOTE_WRITER_ROLES[currentRole]){s.dataset.ntst=k;s.title='توضیح برای مرحله‌ی '+NOTE_STAGE_LABELS[k];s.setAttribute('role','button');s.tabIndex=0}if(n){const b=s.querySelector('b');if(b&&!b.querySelector('.ntc'))b.insertAdjacentHTML('beforeend','<em class="ntc">'+formatNumber(n)+'</em>')}});
    pb.insertAdjacentHTML('afterend',buildPaperFileInfoHtml(id,j)+buildNotesSectionHtml(id,j))}}
