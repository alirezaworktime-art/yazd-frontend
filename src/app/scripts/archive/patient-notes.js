/* ---- 2. notes ---- */
function createHandwritingPad(cv){const cx=cv.getContext('2d');let dn=false,last=null,dirty=false;const ink='#14213d';
  const reset=()=>{cx.fillStyle='#fff';cx.fillRect(0,0,cv.width,cv.height);dirty=false};reset();cx.lineCap='round';cx.lineJoin='round';
  const pt=e=>{const r=cv.getBoundingClientRect();return [(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height]};
  const seg=(a,b,w)=>{cx.strokeStyle=ink;cx.lineWidth=w;cx.beginPath();cx.moveTo(a[0],a[1]);cx.lineTo(b[0],b[1]);cx.stroke()};
  cv.onpointerdown=e=>{e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(x){}dn=true;last=pt(e);cx.fillStyle=ink;cx.beginPath();cx.arc(last[0],last[1],1.8,0,7);cx.fill();dirty=true};
  cv.onpointermove=e=>{if(!dn)return;e.preventDefault();const L=e.getCoalescedEvents?e.getCoalescedEvents():[e];(L.length?L:[e]).forEach(ev=>{const p=pt(ev),w=ev.pointerType==='pen'&&ev.pressure?1.6+ev.pressure*4:3.4;seg(last,p,w);last=p});dirty=true};
  cv.onpointerup=cv.onpointercancel=cv.onpointerleave=()=>{dn=false};
  return {clear:reset,dirty:()=>dirty,load(src){if(!src)return;const im=new Image();im.onload=()=>{cx.drawImage(im,0,0,cv.width,cv.height);dirty=true};im.src=src},
    data(){let u=cv.toDataURL('image/png');if(u.length>600000)u=cv.toDataURL('image/jpeg',.8);return u}}}
/* note sheet: automatic date, writer and recipients; the lab's stage is fixed. The parts after the form also run when the role may not write notes. */
async function openNoteEditor(plan,o={}){if(NOTE_WRITER_ROLES[currentRole]){let stage=o.stage||'',note=o.note||null;
  if(!stage&&!note){if(currentPatientFile&&currentPatientFile.id===plan&&currentPatientFile.j&&currentPatientFile.j.ntStage)stage=currentPatientFile.j.ntStage;else{try{const r=await api('fxNote',{op:'list',id:plan});stage=r.stage||''}catch(e){}}}
  if(note)stage=note.stage;noteDraft={plan,nid:note?note.id:'',kind:note?note.kind:(o.kind||'text')};
  const opts=Object.keys(NOTE_STAGE_LABELS).map(k=>`<option value="${k}"${k===(stage||'other')?' selected':''}>${NOTE_STAGE_LABELS[k]}</option>`).join('');
  openHtmlSheet('fxNtSheet',`<h3>${note?'ویرایش توضیح':'توضیح تازه'}${o.name?' · '+esc(o.name):''}</h3>
  <label class="f">مرحله<select id="fxNtSt">${opts}</select></label>
  <div class="chips" role="group" aria-label="نوع توضیح"><button class="chip" type="button" data-fxnk="text">⌨ تایپی</button><button class="chip" type="button" data-fxnk="pen">✎ با قلم</button></div>
  <label class="f" id="fxNtTxW">متن توضیح<textarea id="fxNtTx" rows="5" maxlength="4000">${esc(note&&note.kind==='text'?note.text||'':'')}</textarea></label>
  <div id="fxNtPenW" hidden><div class="sigpad fxpad"><canvas id="fxNtCv" width="1000" height="560" aria-label="محل نوشتن با قلم"></canvas><span>با قلم یا انگشت اینجا بنویسید</span></div>
   <div class="btns"><button class="btn sm ghost" type="button" id="fxNtClr">پاک کردن نوشته</button></div>
   <label class="f">توضیح کوتاه تایپی (اختیاری)<input id="fxNtCap" maxlength="300" value="${esc(note&&note.kind==='pen'?note.text||'':'')}"></label></div>
  <div class="msg" id="fxNtMsg"></div>
  <div class="btns" style="flex-wrap:wrap"><button class="btn" type="button" id="fxNtGo" style="flex:1">ذخیره</button>${note?'<button class="btn ghost danger" type="button" id="fxNtDel">حذف</button>':''}<button class="btn ghost" type="button" data-fxclose="fxNtSheet">انصراف</button></div>`);
  notePad=createHandwritingPad($('fxNtCv'));if(note&&note.kind==='pen')notePad.load(note.img);setNoteKind(noteDraft.kind);setTimeout(()=>{try{if(noteDraft.kind==='text')$('fxNtTx').focus()}catch(e){}},80)}
  try { const n = o.note || null, st = $('fxNtSt'); if (st && noteDraft) {
    noteFormState = { to: n && n.tos ? (() => { try { return JSON.parse(n.tos) } catch (e) { return [] } })() : [] };
    st.closest('label').insertAdjacentHTML('afterend', `${buildNoteAuthorDatalistHtml()}<div class="nt2r"><label class="f">تاریخ<input value="${esc(n ? formatJalaliDateTime(n.at) : 'امروز — خودکار')}" disabled></label><label class="f">نویسنده *<input id="nt2By" list="nt2Names" maxlength="60" value="${esc(n ? (n.author || n.by || '') : '')}" placeholder="نام نویسنده" autocomplete="off"></label></div>
      <div class="grp"><span>برای (گیرنده)</span><div class="chips" role="group">${buildNoteRecipientChipsHtml(noteFormState.to, 'data-nt2to')}</div></div>`) } } catch (e) { }
  try{if(currentRole==='lab'){const s=$('fxNtSt');if(s){s.value='lab';s.disabled=true}}}catch(e){}
  try { if (currentRole === 'doctor' && !(o && o.note)) { const b = $('nt2By'); if (b) b.value = 'دکتر علویکیا' } } catch (e) { }
  /* a personal account: the writer is the signed-in name and cannot be typed over */
  try{const b=$('nt2By');if(b&&currentUserName){const n=o&&o.note;b.value=n?(n.author||n.by||currentUserName):currentUserName;b.readOnly=true;b.classList.add('nt3lock');b.title='نام حساب واردشده؛ خودکار'}}catch(e){}
  try{const s=$('fxNtSheet');if(s&&s.nextElementSibling)document.body.appendChild(s)}catch(e){}}

function setNoteKind(k){noteDraft.kind=k;document.querySelectorAll('[data-fxnk]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.fxnk===k)));$('fxNtTxW').hidden=k!=='text';$('fxNtPenW').hidden=k!=='pen'}
async function saveNote(btn){if(!noteDraft)return;const m=$('fxNtMsg'),stage=$('fxNtSt').value,b={op:noteDraft.nid?'edit':'add',id:noteDraft.plan,nid:noteDraft.nid,stage,kind:noteDraft.kind,by:getCurrentUserLabelForNotes()};
  if(noteDraft.kind==='text'){b.text=$('fxNtTx').value.trim();if(!b.text){m.className='msg err';m.textContent='متن توضیح خالی است.';return}}
  else{if(!notePad||!notePad.dirty()){m.className='msg err';m.textContent='چیزی با قلم نوشته نشده.';return}b.img=notePad.data();b.text=$('fxNtCap').value.trim()}
  /* the same text sent again after a lost answer is stored once */const sb=JSON.stringify([b,noteFormState&&noteFormState.to,($('nt2By')||{}).value]);if(noteDraft.sb!==sb){noteDraft.sb=sb;noteDraft.sid=uuid()}b.sendId=noteDraft.sid;
  btn.disabled=true;try{await api('fxNote',b,{timeout:20000});showSavedAndClose('fxNtSheet');toast(noteDraft.nid?'توضیح ویرایش شد.':'توضیح ثبت شد.');const p=noteDraft.plan;noteDraft=null;if(currentPatientFile&&currentPatientFile.id===p&&!$('pfSheet').hidden)refreshFile()}
  catch(e){m.className='msg err';m.textContent=e.message}finally{btn.disabled=false}}
async function deleteNote(btn){if(!noteDraft||!noteDraft.nid)return;if(!btn.dataset.armed){btn.dataset.armed='1';btn.textContent='برای حذف دوباره بزنید';setTimeout(()=>{if(btn.isConnected){delete btn.dataset.armed;btn.textContent='حذف'}},4000);return}
  btn.disabled=true;try{await api('fxNote',{op:'del',id:noteDraft.plan,nid:noteDraft.nid,by:getCurrentUserLabelForNotes()});hideSheet('fxNtSheet');toast('توضیح حذف شد.');const p=noteDraft.plan;noteDraft=null;if(currentPatientFile&&currentPatientFile.id===p)refreshFile()}catch(e){$('fxNtMsg').className='msg err';$('fxNtMsg').textContent=e.message;btn.disabled=false}}
/* buildNoteItemHtml — finance/nt2 (writer and recipients) replaced the first archive/fx1 version */
function buildNoteItemHtml(n) { const can = NOTE_WRITER_ROLES[currentRole] && (currentRole === 'manager' || !n.role || n.role === currentRole); let to = []; try { to = JSON.parse(n.tos || '[]') } catch (e) { }
  return `<div class="fxn"><div class="fxn-h"><b>${esc(NOTE_STAGE_LABELS[n.stage] || 'سایر')}</b><small>${esc(formatJalaliDateTime(n.at))} · نویسنده: ${esc((typeof formatPerformerWithRecorder === 'function' ? formatPerformerWithRecorder(n.author || n.by || ROLE_LBL[n.role] || '', n.wrec) : '') || n.author || n.by || ROLE_LBL[n.role] || '')}${n.role && ROLE_LBL[n.role] && (n.author || n.by) ? ' <span class="nt3r">' + esc(noteCartableLabel(n.role)) + '</span>' : ''}${to.length ? ' · برای ' + esc(to.map(k => NOTE_RECIPIENT_LABELS[k] || k).join('، ')) : ''}${n.upd ? ' · ویرایش ' + esc(formatJalaliDateTime(n.upd)) + (n.updBy || (typeof getRecorderName === 'function' && getRecorderName(n.wupd)) ? ' (' + esc(typeof formatPerformerWithRecorder === 'function' && n.wupd ? formatPerformerWithRecorder(n.updBy, n.wupd) : n.updBy) + ')' : '') : ''}</small>${can ? `<button class="btn sm ghost" type="button" data-fxnedit="${esc(n.id)}">ویرایش</button>` : ''}</div>${n.kind === 'pen' && n.img ? `<img class="fxn-img" src="${esc(n.img)}" alt="نوشته‌ی دستی ${esc(NOTE_STAGE_LABELS[n.stage] || '')}">` : ''}${n.text ? `<p>${esc(n.text)}</p>` : ''}</div>` }
function buildNotesSectionHtml(id,j){const N=(j.notes||[]).slice().reverse(),all=currentPatientFile&&currentPatientFile.ntAll,show=all?N:N.slice(0,3);
  return `<section class="fxnotes" aria-label="توضیحات"><div class="fxn-top"><h3 class="pf-h">توضیحات${N.length?' <small>('+formatNumber(N.length)+')</small>':''}</h3>${NOTE_WRITER_ROLES[currentRole]?`<button class="btn sm" type="button" data-ntadd="${esc(id)}">+ توضیح</button>`:''}</div>
   ${N.length?show.map(buildNoteItemHtml).join(''):'<p class="note">هنوز توضیحی ثبت نشده.'+(NOTE_WRITER_ROLES[currentRole]?' برای هر مرحله (روی نام مرحله در نوار بالا بزنید) می‌توانید تایپی یا با قلم توضیح بنویسید.':'')+'</p>'}
   ${N.length>3&&!all?`<button class="btn ghost sm" type="button" data-ntall="1" style="width:100%;margin-top:6px">نمایش همه‌ی توضیحات (${formatNumber(N.length)})</button>`:''}</section>`}
async function buildNotePdfItems(j){const N=j.notes||[];if(!N.length)return [];const out=[buildPdfSectionTitle('توضیحات پرونده')];
  for(const n of N){const hd=formatJalaliDateTime(n.at)+' · '+(NOTE_STAGE_LABELS[n.stage]||'سایر')+' · '+(n.by||ROLE_LBL[n.role]||'')+(n.upd?' · ویرایش‌شده '+formatJalaliDateTime(n.upd):'');
    if(n.kind==='pen'&&n.img){const im=await new Promise(z=>{const i=new Image();i.onload=()=>z(i);i.onerror=()=>z(null);i.src=n.img});
      if(im){const w=Math.min(PDF_COLUMNS.R-PDF_COLUMNS.L-20,760),h=Math.round(w*im.height/im.width);out.push({h:h+56,keep:true,draw(cx,top){drawPdfText(cx,hd,PDF_COLUMNS.R,top+18,{s:18,w:700,c:'#333'});cx.drawImage(im,PDF_COLUMNS.R-w,top+38,w,h);drawPdfBox(cx,PDF_COLUMNS.R-w,top+38,w,h,null,'#bbb',1)}})}
      else out.push(textBlock(hd,['(نوشته‌ی دستی نمایش داده نشد)']));
      if(n.text)out.push(textBlock('',String(n.text).split('\n')))}
    else out.push(textBlock(hd,String(n.text||'').split('\n')))}
  return out}

const NOTES_PRINT_CSS='body{font-family:Vazirmatn,Tahoma,sans-serif;font-size:12pt;color:#111;margin:14mm}h1{font-size:15pt;margin:0 0 4mm}.m42bc{border:1px solid #999;border-radius:6px;padding:3mm 4mm;margin:0 0 3mm;break-inside:avoid}.m42bh{display:flex;justify-content:space-between;gap:6mm;font-size:10.5pt}.m42bh small{color:#444}p{margin:2mm 0 0;white-space:pre-wrap}img{max-width:100%;margin-top:2mm;border:1px solid #bbb}';
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#m48CmPrint');if(!t||!currentPatientFile||!currentPatientFile.j)return;e.preventDefault();const L=document.querySelector('#pfBody .m42bl');if(!L)return;const h=(currentPatientFile.j.data||{}).h||{};
  printHTML(`<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><title>توضیح‌های پرونده</title><style>${NOTES_PRINT_CSS}</style></head><body><h1>توضیح‌های پرونده‌ی ${esc(h.name||'بیمار')}${h.file?' · شماره پرونده '+esc(toPersianDigits(String(h.file))):''}</h1>${L.innerHTML}</body></html>`)},true);});
/* (5) PDFs */
async function loadPatientNotes(id){try{if(currentPatientFile&&currentPatientFile.id===id&&currentPatientFile.j&&Array.isArray(currentPatientFile.j.notes))return currentPatientFile.j.notes;return await loadPlanStageNotes(id,true)}catch(e){return []}}
async function buildNotesPdfBlocks(j){try{const nb=await buildNotePdfItems(j||{});return nb.length?[buildPdfGapBlock(16)].concat(nb):[]}catch(e){return []}}
/* buildPDF: the notes blocks (window.M48PB) are now part of the single definition in pdf/built-pdf-writer-a4-pages.js */
