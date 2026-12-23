/* stage notes: date automatic, writer + recipients by hand */
let noteFormState = null;
/* a stage note carries its writer (required) and its recipients */
function addNoteAuthorAndRecipients(action, payload) {
  if (action === 'fxNote' && payload && (payload.op === 'add' || payload.op === 'edit')) { const b = $('nt2By'); payload.author = b ? b.value.trim() : (payload.author || ''); payload.to = noteFormState ? noteFormState.to.slice() : (payload.to || []);
    if (!payload.author) { if (b) b.focus(); throw new Error('نویسنده‌ی توضیح را بنویسید.') } } }

/* ---------- pk3: (1) notes (date · author · recipient) on every stage screen — reception edit sheet, plan form (doctor / consultant), surgery day,
   prosthesis session, the patient file and the lab's order card; each screen shows «+ توضیح» with the stage preset and the notes addressed to this login first.
   (2) patient images carry a stage + teeth tag (stored in the file's note as [st=…;t=…]), with a stage filter in «تصاویر». ---------- */
var stageNotesState={cache:{},tag:{st:'',t:[]},filt:''};
const ROLE_NOTE_RECIPIENTS={doctor:['plan'],surgery:['surg','unc','pros'],consultant:['cons'],staff:['staff'],lab:['lab']};
const ROLE_NOTE_STAGE={doctor:'plan',consultant:'cons',surgery:'surg',staff:'reg',lab:'lab'};
const readNoteRecipients=n=>{try{return JSON.parse(n.tos||'[]')}catch(e){return []}};
const isNoteForMyRole=n=>{const T=ROLE_NOTE_RECIPIENTS[currentRole]||[];return readNoteRecipients(n).some(k=>T.includes(k))};
async function loadPlanStageNotes(plan,force){const c=stageNotesState.cache[plan];if(!force&&c&&Date.now()-c.at<45000)return c.n;try{const r=await api('fxNote',{op:'list',id:plan},{prio:'bg',timeout:12000});const n=(r.notes||[]).slice();stageNotesState.cache[plan]={n,at:Date.now(),stage:r.stage||''};return n}catch(e){return c?c.n:[]}}
function stageNoteItemHtml(n,mine){let h=buildNoteItemHtml(n).replace('<div class="fxn">',`<div class="fxn${mine?' pk3mine':''}">`).split('data-fxnedit=').join('data-pk3ed=');if(currentRole==='lab'&&n.role!=='lab')h=h.replace(/<button class="btn sm ghost" type="button" data-pk3ed="[^"]*">ویرایش<\/button>/,'');return h}
function stageNotesPanelHtml(plan,stage,o={}){if(!plan)return '';const can=typeof NOTE_WRITER_ROLES!=='undefined'&&NOTE_WRITER_ROLES[currentRole];
  return `<section class="pk3n" data-pk3plan="${esc(plan)}" data-pk3st="${esc(stage||'')}"><div class="pk3h"><b>توضیح‌ها${o.lab?' برای لابراتوار':''}</b><small class="note" data-pk3n></small>${can?`<button class="btn sm" type="button" data-pk3add="${esc(plan)}" data-pk3n2="${esc(o.name||'')}">+ توضیح</button>`:''}</div><div class="pk3l" data-pk3l><p class="note">در حال خواندن…</p></div></section>`}
async function fillStageNotesPanel(sec,force){const plan=sec.dataset.pk3plan;if(!plan)return;let N=await loadPlanStageNotes(plan,force);if(currentRole==='lab')N=N.filter(n=>isNoteForMyRole(n)||n.role==='lab');if(!sec.isConnected)return;const box=sec.querySelector('[data-pk3l]'),cnt=sec.querySelector('[data-pk3n]');
  const mine=N.filter(isNoteForMyRole).reverse(),rest=N.filter(n=>!isNoteForMyRole(n)).reverse(),open=sec.dataset.pk3open==='1',show=open?rest:rest.slice(0,2);
  if(cnt)cnt.textContent=N.length?`${formatNumber(N.length)} توضیح${mine.length?' · '+formatNumber(mine.length)+' برای شما':''}`:'';
  box.innerHTML=(mine.length?`<div class="pk3mh">برای شما</div>`+mine.map(n=>stageNoteItemHtml(n,true)).join(''):'')+(show.length?(mine.length?'<div class="pk3mh">سایر</div>':'')+show.map(n=>stageNoteItemHtml(n,false)).join(''):'')+(rest.length>2&&!open?`<button class="btn ghost sm" type="button" data-pk3more="1" style="width:100%">نمایش همه‌ی توضیح‌ها (${formatNumber(N.length)})</button>`:'')+(!N.length?'<p class="note">هنوز توضیحی ثبت نشده.</p>':'')}
function mountStageNotesPanel(host,plan,stage,o={},where){if(!host||!plan)return;const old=host.querySelector(':scope > .pk3n, :scope .pk3n[data-pk3plan]');if(old&&old.dataset.pk3plan===plan){old.dataset.pk3st=stage||old.dataset.pk3st;fillStageNotesPanel(old);return}if(old)old.remove();host.insertAdjacentHTML(where||'afterbegin',stageNotesPanelHtml(plan,stage,o));const s=host.querySelector('.pk3n[data-pk3plan]');if(s)fillStageNotesPanel(s)}
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-pk3add],[data-pk3more],[data-pk3ed]');if(!t)return;e.preventDefault();e.stopPropagation();const sec=t.closest('.pk3n');
  if(t.dataset.pk3more){sec.dataset.pk3open='1';fillStageNotesPanel(sec);return}
  if(t.dataset.pk3ed){const c=stageNotesState.cache[sec.dataset.pk3plan];const n=c&&c.n.find(x=>x.id===t.dataset.pk3ed);if(n)openNoteEditor(sec.dataset.pk3plan,{note:n});return}
  openNoteEditor(t.dataset.pk3add,{stage:sec.dataset.pk3st||ROLE_NOTE_STAGE[currentRole]||'',name:t.dataset.pk3n2||''})},true);});
/* after a note is saved / edited / deleted: refresh every panel of that plan */
/* (a) plan form: doctor / consultant */
function mountPlanFormStageNotes(){try{const pc=$('pCard');if(pc&&planForm&&planForm.id&&['doctor','consultant'].includes(currentRole))mountStageNotesPanel(pc.parentElement,planForm.id,ROLE_NOTE_STAGE[currentRole],{name:(planForm.h||{}).name||''},pc.nextSibling?'afterbegin':'beforeend');
  if(pc&&planForm&&planForm.id){const s=pc.parentElement.querySelector('.pk3n');if(s&&s.previousElementSibling!==pc)pc.insertAdjacentElement('afterend',s)}}catch(e){}}

/* (b) surgery day */
function showSurgeryStageNotes(x){try{const m=$('sgMed');if(m&&x&&x.id){const old=document.querySelector('#sgMed ~ .pk3n');if(old)old.remove();m.insertAdjacentHTML('afterend',stageNotesPanelHtml(x.id,'surg',{name:x.name||''}));fillStageNotesPanel(document.querySelector('#sgMed ~ .pk3n'))}}catch(e){}}

/* (c) prosthesis session («جلسه‌ی پروتز») + the «پزشک» login's file: the notes block near the top */
function addStageNotesToProsthesisSession(){const b=$('pfBody');if(b&&currentPatientFile&&currentPatientFile.id){const st=currentPatientFile.j&&currentPatientFile.j.ntStage||'impr';const ro=b.querySelector('.l5ro');b.insertAdjacentHTML(ro?'afterbegin':'afterbegin',stageNotesPanelHtml(currentPatientFile.id,st,{name:$('pfTitle').textContent.replace(/^.*·\s*/,'')}));if(ro)ro.insertAdjacentElement('afterend',b.querySelector('.pk3n'));fillStageNotesPanel(b.querySelector('.pk3n'))}}

/* (d) reception: editing a queued patient */
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#rcClose,#rcCancel,#rcSend');if(!t)return;setTimeout(()=>{const old=document.querySelector('#rcSheet .pk3n');if(old&&!editedPatientId)old.remove()},400)});});
/* (e) the lab: notes addressed to the lab ride with the order list (server) → a badge on the order; the order detail shows the panel; «+ توضیح» = stage «لابراتوار» */

function labStageNotesBadge(x){const N=Array.isArray(x&&x.notes)?x.notes:[];return N.length?`<span class="pill wait pk3bd" title="${esc(N[0].text||'')}">📝 توضیح برای لاب (${formatNumber(N.length)})</span>`:''}
/* a saved, edited or deleted note refreshes the notes panels of that plan */
function refreshStageNotesAfterNoteSave(action,payload,opt,next){const r=next(action,payload,opt);try{if(action==='fxNote'&&payload&&['add','edit','del'].includes(payload.op)&&r&&r.then)r.then(()=>{delete stageNotesState.cache[payload.id];document.querySelectorAll(`.pk3n[data-pk3plan="${payload.id}"]`).forEach(s=>fillStageNotesPanel(s,true))}).catch(()=>{})}catch(e){}return r}
