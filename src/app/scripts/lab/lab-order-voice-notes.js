/* ---------- voice: «توضیحات صوتی» in the work-order sheet — recorded in the app, sent with the order, played in the lab ---------- */
const AUDIO_FILE_PATTERN=/\.(webm|ogg|oga|m4a|mp3|wav|aac)$/i;var voiceRecording=null;
function pickRecordingMimeType(){const C=['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/ogg;codecs=opus','audio/ogg'];try{for(const c of C)if(window.MediaRecorder&&MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(c))return c}catch(e){}return ''}
const getAudioFileExtension=m=>/mp4|aac|m4a/.test(m)?'m4a':/ogg/.test(m)?'ogg':'webm';
const formatRecordingTime=s=>{s=Math.max(0,Math.round(s));return formatNumber(Math.floor(s/60))+':'+String(s%60).padStart(2,'0').replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d])};
function buildVoiceNotesHtml(){const H=labOrderDraft.h9,L=H.voice||[],rec=voiceRecording&&voiceRecording.on;
  return `<div class="v9"><div class="v9hd"><span>توضیحات صوتی :</span>${window.MediaRecorder?`<button type="button" class="btn sm ${rec?'danger':'main'}" id="v9Rec">${rec?'■ پایان ضبط':'🎙 ضبط صدا'}</button>${rec?`<b class="v9t" id="v9Tm">${formatRecordingTime((Date.now()-voiceRecording.t0)/1000)}</b><i class="v9dot"></i>`:''}`:'<small class="note">این مرورگر ضبط صدا ندارد.</small>'}</div>
    ${L.length?`<ul class="v9l">${L.map((v,i)=>`<li><audio controls preload="metadata" src="${v.url}"></audio><small>${formatRecordingTime(v.sec)}</small><button type="button" class="btn sm ghost" data-v9x="${i}" aria-label="حذف">×</button></li>`).join('')}</ul>`:''}</div>`}

async function startVoiceRecording(){if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){alertMsg('دسترسی به میکروفون در این مرورگر ممکن نیست.');return}
  let st;try{st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}})}catch(e){alertMsg('اجازه‌ی میکروفون داده نشد. در تنظیمات مرورگر، میکروفون را برای این سایت مجاز کنید.');return}
  const mime=pickRecordingMimeType();let mr;try{mr=mime?new MediaRecorder(st,{mimeType:mime,audioBitsPerSecond:48000}):new MediaRecorder(st)}catch(e){st.getTracks().forEach(t=>t.stop());alertMsg('ضبط صدا شروع نشد: '+e.message);return}
  const ch=[];voiceRecording={on:true,t0:Date.now(),mr,st,ch,tick:setInterval(()=>{const e=$('v9Tm');if(e&&voiceRecording)e.textContent=formatRecordingTime((Date.now()-voiceRecording.t0)/1000);if(voiceRecording&&Date.now()-voiceRecording.t0>5*60*1000)stopVoiceRecording()},500)};
  mr.ondataavailable=e=>{if(e.data&&e.data.size)ch.push(e.data)};
  mr.onstop=()=>{const sec=(Date.now()-voiceRecording.t0)/1000,type=mr.mimeType||mime||'audio/webm';clearInterval(voiceRecording.tick);st.getTracks().forEach(t=>t.stop());voiceRecording=null;
    if(ch.length&&labOrderDraft&&labOrderDraft.h9){const b=new Blob(ch,{type}),H=labOrderDraft.h9;H.voice=H.voice||[];const n=H.voice.length+1;
      const f=new File([b],`توضیح-صوتی-${n}-${(H.name||'بیمار').replace(/[\\/:*?"<>|]/g,'')}.${getAudioFileExtension(type)}`,{type});H.voice.push({file:f,url:URL.createObjectURL(b),sec})}
    renderFile()};
  mr.start(1000);renderFile()}
function stopVoiceRecording(){if(voiceRecording&&voiceRecording.mr&&voiceRecording.mr.state!=='inactive')voiceRecording.mr.stop()}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#v9Rec,[data-v9x]');if(!b||!labOrderDraft||!labOrderDraft.h9)return;e.stopPropagation();readWorkOrderFields();
  if(b.id==='v9Rec'){if(voiceRecording&&voiceRecording.on)stopVoiceRecording();else startVoiceRecording();return}
  if(b.dataset.v9x!==undefined){const i=+b.dataset.v9x,v=labOrderDraft.h9.voice[i];if(v)try{URL.revokeObjectURL(v.url)}catch(e){}labOrderDraft.h9.voice.splice(i,1);renderFile()}},true);
/* stop a recording if the sheet closes; voice files go with the order (kind «other») */
function stopVoiceRecordingWhenOrderClosed(){if(voiceRecording&&voiceRecording.on&&!document.getElementById('v9Rec')&&!(labOrderDraft&&labOrderDraft.h9))stopVoiceRecording()}

function listVoiceNoteFiles(){return ((labOrderDraft&&labOrderDraft.h9&&labOrderDraft.h9.voice)||[]).map(v=>v.file)}
function warnIfVoiceRecording(){if(!(voiceRecording&&voiceRecording.on))return false;alertMsg('اول ضبط صدا را تمام کنید.');return true}
function addVoiceFilesToOrder(){if(!(labOrderDraft&&labOrderDraft.h9))return;const V=listVoiceNoteFiles();labOrderDraftFiles=labOrderDraftFiles.filter(f=>!AUDIO_FILE_PATTERN.test(f.name)).concat(V)}

/* lab / file view: play voice notes */
async function playLabVoiceNote(fid){const f=findOpenLabOrderFile(fid);if(!f)return;try{const bl=await fetchLabFileBlob(f),u=URL.createObjectURL(bl);const s=createSheet('v9Sh',`<h3 dir="ltr">${esc(f.name)}</h3><audio controls autoplay src="${u}" style="width:100%"></audio><div class="btns"><button class="btn ghost" type="button" id="v9ShX">بستن</button></div>`);s.style.zIndex=70;s.hidden=false;
  $('v9ShX').onclick=()=>{const a=s.querySelector('audio');if(a)a.pause();s.hidden=true;URL.revokeObjectURL(u)}}catch(e){alertMsg(e.message)}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-l2aud]');if(!b)return;e.stopPropagation();playLabVoiceNote(b.dataset.l2aud)},true);
