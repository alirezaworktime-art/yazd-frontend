/* uploadLabOrderFiles: earlier versions replaced by the layer below (dead at run time), folded away */
/* uploadLabOrderFiles layer 1 (was app/scripts/lab/file-upload.js) */
async function uploadLabOrderFiles(lid, files) { const M = $('l2upM'), k = $('l2fk') ? $('l2fk').value : 'other'; let ok = 0; const bad = [];
  for (const f of files) { try { await uploadLabOrderFile(lid, f, k, p => { if (M) M.textContent = f.name + ' — ' + formatNumber(Math.round(p * 100)) + '٪' }); ok++ } catch (e) { bad.push(f.name + ': ' + e.message) } }
  if (M) M.textContent = ''; if (ok) toast(formatNumber(ok) + ' فایل بارگذاری شد.'); if (bad.length) alertMsg('بارگذاری نشد:\n' + bad.join('\n')); loadLabOrder(lid, true); if (currentRole === 'lab') pollLab(true) }
const encodeBytesToBase64=u8=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(',')[1]||'');r.onerror=()=>rej(new Error('خواندن فایل ناموفق بود'));r.readAsDataURL(new Blob([u8]))});
/* uploadLabOrderFile: base + voice (voice notes go as «other») + lab8 (long names cut, progress rows, errors shown in the row) + up2 (a failed file is thrown when the caller follows the progress) + m36 (photo kind of the work order) */
async function uploadLabOrderFile(lid,file,kind,onp){if(file&&file.l15k)kind=file.l15k;/* lab15 #8: the kind of the box it was dropped in */try { if (referralBenchState.upk && kind === 'photo') kind = /^برگه-دستورکار-/.test(file.name || '') ? 'ophoto' : referralBenchState.upk } catch (e) { }
  const n0 = (labViewState.up || []).length;if(file&&file.name&&file.name.length>120){const m=file.name.match(/(\.[A-Za-z0-9]{1,16})$/),ext=m?m[1]:'';file=new File([file],file.name.slice(0,119-ext.length).trim()+'…'+ext,{type:file.type})}
  const r=addLabUploadRow(file);r.retry=()=>uploadLabOrderFile(lid,file,kind);
  try{const k=file&&AUDIO_FILE_PATTERN.test(file.name)?'other':kind,up=q=>{setLabUploadProgress(r,q);if(onp)onp(q)};if(file.size>120*1024*1024)throw new Error('حجم «'+file.name+'» بیش از ۱۲۰ مگابایت است.');
  let buf=new Uint8Array(await file.arrayBuffer()),gz=0;
  if(window.CompressionStream&&!/\.(jpe?g|png|webp|heic|mp4|mov|zip|rar|7z|pdf)$/i.test(file.name)){try{const z=new Uint8Array(await new Response(new Blob([buf]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());if(z.length<buf.length*0.92){buf=z;gz=1}}catch(e){}}
  const CH=1050000,n=Math.max(1,Math.ceil(buf.length/CH));const b=await api('labFile',{op:'begin',lid,kind:k,name:file.name,size:file.size,gz,n});
  for(let i=0;i<n;i++){const d=await encodeBytesToBase64(buf.subarray(i*CH,(i+1)*CH));let ok=false,err=null;for(let t=0;t<3&&!ok;t++){try{await api('labFile',{op:'chunk',fid:b.id,i,d},{timeout:120000});ok=true}catch(e){err=e;await new Promise(r=>setTimeout(r,1500))}}if(!ok)throw err;up((i+1)/n)}
    setLabUploadProgress(r,1,'')}catch(e){setLabUploadProgress(r,null,(e&&e.message)||'خطا')}
  const u = (labViewState.up || [])[n0];
  if (u && u.el && u.el.classList.contains('bad')) { const e = new Error(((u.el.querySelector('.l8upp') || {}).textContent || 'خطا').replace(/^خطا: /, '')); if (onp) throw e; }}
async function fetchLabFileBlob(f,onp){if(labWorkflow.blobs.has(f.id))return labWorkflow.blobs.get(f.id);const P=[];for(let i=0;i<f.n;i++){const j=await api('labFile',{op:'get',fid:f.id,i},{timeout:120000});const s=atob(j.d),u=new Uint8Array(s.length);for(let k=0;k<s.length;k++)u[k]=s.charCodeAt(k);P.push(u);if(onp)onp((i+1)/f.n)}
  let bl=new Blob(P);if(f.gz){if(!window.DecompressionStream)throw new Error('این مرورگر فایل فشرده را باز نمی‌کند؛ Chrome را به‌روز کنید.');bl=await new Response(bl.stream().pipeThrough(new DecompressionStream('gzip'))).blob()}
  if(labWorkflow.blobs.size>4)labWorkflow.blobs.delete(labWorkflow.blobs.keys().next().value);labWorkflow.blobs.set(f.id,bl);return bl}
const findOpenLabOrderFile=id=>((labWorkflow.ord&&labWorkflow.ord.files)||[]).find(f=>f.id===id);

/* download with the work's name: «شماره-بیمار-نام فایل» */
/* downloadLabOrderFile — single definition (fe2): base core/3d-viewer-stl-ply-scans.js (download with the file name) replaced by lab5 (download as «شماره-بیمار-نام فایل»); the base never ran after load */
async function downloadLabOrderFile(fid,b){const f=findOpenLabOrderFile(fid);if(!f)return;const o=(labWorkflow.ord&&labWorkflow.ord.order)||{};if(b)b.disabled=true;
  try{const bl=await fetchLabFileBlob(f,p=>{if(b)b.textContent=formatNumber(Math.round(p*100))+'٪'});downloadBlob(bl,buildLabDownloadName(o.no,o.name,f.name))}catch(e){alertMsg(e.message)}finally{if(b){b.disabled=false;b.textContent='دانلود'}}}
const buildLabDownloadName=(no,pn,fn)=>[no?String(no):'',String(pn||'').replace(/[\\/:*?"<>|]/g,'').trim(),fn].filter(Boolean).join('-');
