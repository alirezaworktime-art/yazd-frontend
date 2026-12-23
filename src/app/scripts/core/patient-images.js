/* ---------- p4: patient images / radiographs ---------- */
const IMAGE_KINDS=[['opg','OPG (پانورکس)'],['cbct','CBCT'],['pre','گرافی / عکس قبل از جراحی'],['intra','عکس داخل دهان'],['post','گرافی / عکس بعد از جراحی'],['doc','مدارک و فرم‌ها'],['other','سایر']],IMAGE_KIND_LABELS=Object.fromEntries(IMAGE_KINDS);
let imageUploadState={kind:'opg',busy:false},imageViewerState=null;
const canImg=()=>currentRole==='staff'||currentRole==='consultant';
/* buildPatientImagesTabHtml — base + pk3 (stage / tooth tags: the tag picker before the upload buttons, a stage filter, a label on each tagged image) */
function buildPatientImagesTabHtml(j){const F=j.files||[];let h='';
  if(canImg())h+=`<div class="payform"><b>افزودن عکس، رادیوگرافی یا مدرک</b><div class="chips" style="margin:8px 0">${IMAGE_KINDS.map(([k,l])=>`<button type="button" class="chip" data-imk="${k}" aria-pressed="${imageUploadState.kind===k}">${l}</button>`).join('')}</div>
    <div class="fx3up"><label class="btn${imageUploadState.busy?' disabled':''}">📷 عکس با دوربین<input type="file" id="imgCam" accept="image/*" capture="environment" hidden${imageUploadState.busy?' disabled':''}></label><label class="btn ghost${imageUploadState.busy?' disabled':''}">🖼 از گالری یا فایل<input type="file" id="imgIn" accept="image/*,application/pdf" multiple hidden${imageUploadState.busy?' disabled':''}></label><label class="btn ghost${imageUploadState.busy?' disabled':''}">🖨 از اسکنر<input type="file" id="imgScan" accept="image/*,application/pdf" multiple hidden${imageUploadState.busy?' disabled':''}></label></div><div class="fx3drop" id="fx3Drop">فایل اسکن‌شده یا عکس را اینجا بکشید و رها کنید</div><p class="note">اسکنر: عکس یا برگه را با برنامه‌ی اسکنر کامپیوتر به‌صورت JPG یا PDF اسکن کنید، بعد «از اسکنر» را بزنید و فایل را از پوشه‌ی اسکن انتخاب کنید (یا همین‌جا بکشید). در آیفون، «از گالری یا فایل» ← «اسکن اسناد» هم کار می‌کند.</p><p class="note" id="imgMsg">${imageUploadState.busy?esc(imageUploadState.busy):'عکس‌ها خودکار کوچک می‌شوند تا سریع باز شوند. PDF تا حدود ۱٫۴ مگابایت.'}</p></div>`;
  if(!F.length)h+='<div class="empty">هنوز عکس یا مدرکی برای این بیمار ثبت نشده.</div>';
  else{h+=photoCompareHtml(F);
  h+=radiographGroupsHtml(F);} /* q6: grouped before / after surgery, delete per file */
  /* pk3 */
  try{const F2=j.files||[];
  if(canImg())h=h.replace('<div class="fx3up">',stageNoteTagsHtml(j)+'<div class="fx3up">');
  const sts=[...new Set(F2.map(f=>parseImageTag(f).st).filter(Boolean))];
  if(sts.length){const ch=`<div class="chips pk3filt"><button type="button" class="chip" data-pk3f="" aria-pressed="${!stageNotesState.filt}">همه</button>${sts.map(k=>`<button type="button" class="chip" data-pk3f="${k}" aria-pressed="${stageNotesState.filt===k}">${NOTE_STAGE_LABELS[k]||k}</button>`).join('')}</div>`;const i=h.indexOf('<h3 class="pf-h">');h=i>=0?h.slice(0,i)+ch+h.slice(i):h+ch}
  F2.forEach(f=>{const t=parseImageTag(f);if(!t.st&&!t.t.length)return;const tx=buildImageTagText(t);h=h.replace(`data-imv="${esc(f.id)}" title="${esc(f.name||'')}">`,`data-imv="${esc(f.id)}" title="${esc(f.name||'')}" data-pk3st="${t.st}"${stageNotesState.filt&&t.st!==stageNotesState.filt?' hidden':''}><small class="pk3lbl">${esc(tx)}</small>`)});
  if(stageNotesState.filt)F2.forEach(f=>{const t=parseImageTag(f);if(!t.st&&!stageNotesState.filt)return;if(!t.st)h=h.replace(`data-imv="${esc(f.id)}" title="${esc(f.name||'')}">`,`data-imv="${esc(f.id)}" title="${esc(f.name||'')}" hidden>`)})}catch(e){}return h}
async function prepareImageFile(file){
  if(file.type==='application/pdf'){if(file.size>1.4e6)throw new Error(file.name+': فایل PDF بزرگ‌تر از ۱٫۴ مگابایت است.');
    const d=await new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(',')[1]);r.onerror=()=>rej(new Error('خواندن فایل ممکن نشد.'));r.readAsDataURL(file)});return {mime:'application/pdf',data:d,thumb:''}}
  if(!/^image\//.test(file.type||''))throw new Error((file.name||'فایل')+': فقط عکس یا PDF قابل ثبت است.');
  let bmp;try{bmp=await createImageBitmap(file)}catch(e){throw new Error((file.name||'عکس')+': این نوع عکس خوانده نشد. لطفاً عکس را با فرمت JPG بفرستید.')}
  const draw=(max,q)=>{const s=Math.min(1,max/Math.max(bmp.width,bmp.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(bmp.width*s));c.height=Math.max(1,Math.round(bmp.height*s));const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(bmp,0,0,c.width,c.height);return c.toDataURL('image/jpeg',q)};
  let d=draw(2200,0.85);if(d.length>1.85e6)d=draw(1800,0.75);if(d.length>1.85e6)d=draw(1400,0.7);
  return {mime:'image/jpeg',data:d.split(',')[1],thumb:draw(260,0.7)}}
/* uploadPatientImages — one definition of the old layers: up2 (3D scan / archive files go to the scan box, the rest continues here),
   arc10 (a PDF too big to keep becomes page images), then the base upload. */
async function uploadPatientImages(files){{const S=[...files].filter(f=>SCAN_FILE_PATTERN.test(f.name)),R=[...files].filter(f=>!SCAN_FILE_PATTERN.test(f.name));if(S.length)await uploadPatientScans(S);if(!R.length)return;files=R}
  {let F;try{F=await expandPdfFilesToImages(files,2200,(i,n)=>{const m=$('imgMsg');if(m){m.className='note';m.textContent=`تبدیل PDF: صفحه‌ی ${formatNumber(i)} از ${formatNumber(n)}…`}},false)}catch(e){alertMsg(e.message);return}files=F}
  if(!currentPatientFile||!files.length)return;const id=currentPatientFile.id,errs=[];let ok=0;
  for(let i=0;i<files.length;i++){imageUploadState.busy=`در حال ارسال ${formatNumber(i+1)} از ${formatNumber(files.length)}…`;const m=$('imgMsg');if(m){m.className='note';m.textContent=imageUploadState.busy}
    try{const p=await prepareImageFile(files[i]);await api('fileAdd',{id,sendId:uuid(),file:{kind:imageUploadState.kind,name:files[i].name||'',mime:p.mime,data:p.data,thumb:p.thumb}},{timeout:90000});ok++}catch(e){errs.push(e.message)}}
  imageUploadState.busy=false;if(ok)toast(formatNumber(ok)+' فایل در پرونده ثبت شد.');if(errs.length)alertMsg(errs.join('\n'));if(currentPatientFile&&currentPatientFile.id===id)refreshFile()}
async function openImageViewer(fid){imageViewerState={fid};const s=createSheet('imgSheet',`<h3 id="imvT">در حال باز کردن…</h3><div id="imvB" class="imvb"><div class="empty">در حال بارگذاری…</div></div><div class="msg" id="imvMsg"></div>
  <div class="btns" style="flex-wrap:wrap"><a class="btn ghost" id="imvDl" href="#" download>دانلود</a>${canImg()?'<button class="btn ghost danger" type="button" id="imvDel">حذف از پرونده</button>':''}<button class="btn ghost" type="button" id="imvClose">بستن</button></div>`);s.hidden=false;
  try{const j=await api('fileGet',{fid},{timeout:90000}),f=j.file;if(!imageViewerState||imageViewerState.fid!==fid)return;
    $('imvT').textContent=(IMAGE_KIND_LABELS[f.kind]||'فایل')+' · '+formatJalaliDate(f.at)+(f.by?' · '+f.by:'');const nm=(f.name||'file').replace(/[\\/:*?"<>|]/g,'_');
    if(f.mime==='application/pdf'){const b=new Blob([Uint8Array.from(atob(f.data),c=>c.charCodeAt(0))],{type:'application/pdf'}),u=URL.createObjectURL(b);imageViewerState.url=u;
      $('imvB').innerHTML=`<iframe src="${u}" title="PDF" style="width:100%;height:calc(70vh / var(--zm,1));border:0;border-radius:10px;background:#fff"></iframe>`;$('imvDl').href=u;$('imvDl').download=/\.pdf$/i.test(nm)?nm:nm+'.pdf'}
    else{const u='data:'+f.mime+';base64,'+f.data;$('imvB').innerHTML=`<img src="${u}" alt="" style="max-width:100%;height:auto;display:block;margin:auto;border-radius:10px">`;$('imvDl').href=u;$('imvDl').download=nm.replace(/\.[a-z0-9]+$/i,'')+'.jpg'}}
  catch(e){$('imvB').innerHTML=`<div class="empty">${esc(e.message)}</div>`}}
function closeImageViewer(){const s=$('imgSheet');if(s)s.hidden=true;if(imageViewerState&&imageViewerState.url)URL.revokeObjectURL(imageViewerState.url);imageViewerState=null}
document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('button,a');if(!t)return;
  if(t.dataset.imk){imageUploadState.kind=t.dataset.imk;document.querySelectorAll('[data-imk]').forEach(b=>b.setAttribute('aria-pressed',b===t));return}
  if(t.dataset.imv){openImageViewer(t.dataset.imv);return}
  if(t.id==='imvClose'){closeImageViewer();return}
  if(t.id==='imvDel'&&imageViewerState){if(t.dataset.armed!=='1'){t.dataset.armed='1';t.textContent='برای حذف دوباره بزنید';setTimeout(()=>{if(t.isConnected){t.dataset.armed='';t.textContent='حذف از پرونده'}},4000);return}
    t.disabled=true;try{await api('fileDel',{fid:imageViewerState.fid});closeImageViewer();toast('فایل از پرونده حذف شد.');refreshFile()}catch(err){$('imvMsg').className='msg err';$('imvMsg').textContent=err.message;t.disabled=false}return}});
document.addEventListener('change',e=>{const t=e.target;if(t&&t.id==='imgIn'&&t.files&&t.files.length&&!imageUploadState.busy){const F=[...t.files];t.value='';uploadPatientImages(F)}});
