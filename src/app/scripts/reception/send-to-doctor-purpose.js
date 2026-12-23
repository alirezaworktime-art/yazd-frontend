/* ---------- appt2 (owner, 2026-10-30): «ارسال به پزشک» asks what for; each purpose lands in the matching doctor section ---------- */
const DOCTOR_REFERRAL_PURPOSES=[['plan','طرح درمان','کارتابل پزشک طرح درمان'],['surg','جراحی','پزشک — بخش جراحی'],['uncover','آنکاوری','پزشک — بخش انکاوری'],['suture','کشیدن بخیه','پزشک — ویزیت و کشیدن بخیه'],['chks','ویزیت / چکاپ بعد از جراحی','پزشک — ویزیت و کشیدن بخیه'],['impr','قالب‌گیری','پزشک پروتز'],['rscr','امتحان رزین پیچ‌شونده','پزشک پروتز'],['rabt','امتحان رزین اباتمنت','پزشک پروتز'],['deliv','تحویل کار نهایی','پزشک پروتز'],['chkp','چکاپ پروتز','پزشک پروتز']];
var doctorReferral=null;
function openDoctorReferral(pid,name,phone){doctorReferral={pid:pid||'',name:name||'',phone:phone||''};
  const s=createSheet('sdSheet',`<h3>ارجاع به پزشک${name?' · '+esc(name):''}</h3><p class="note">برای چه کاری؟ بیمار در همان بخشِ کارتابل پزشک می‌نشیند.</p><div class="sdp">${DOCTOR_REFERRAL_PURPOSES.map(([k,l,w])=>`<button type="button" class="sdpb kp-${k==='plan'?'plan':getAppointmentKindGroup(k)}" data-sdp="${k}"${k==='surg'&&!pid?' disabled':''}><b>${esc(l)}</b><small>${esc(w)}</small></button>`).join('')}</div><div class="msg" id="sdMsg"></div><div class="btns"><button type="button" class="btn ghost" id="sdX">بستن</button></div>`);s.hidden=false}
async function sendDoctorReferral(k,b){if(!doctorReferral)return;const m=$('sdMsg');if(k==='plan'){$('sdSheet').hidden=true;sendToDoctor(doctorReferral.pid,doctorReferral.name,doctorReferral.phone);return}
  b.disabled=true;m.className='msg';m.textContent='در حال ارسال…';
  try{const j=await api('sendDoc',{id:doctorReferral.pid,kind:k,name:doctorReferral.name,phone:doctorReferral.phone,by:currentUserName||ROLE_LBL[currentRole]});showSavedAndClose('sdSheet');const L=DOCTOR_REFERRAL_PURPOSES.find(x=>x[0]===k)||[];toast((k==='surg'?'به جراح ارجاع شد.':'به پزشک ارجاع شد: '+L[1])+(j.made?' (نوبت امروز ساخته شد)':''));bookedAppointments.ver=null;await pollQueue(true);if(currentPatientFile&&!$('pfSheet').hidden)refreshFile()}
  catch(e){m.className='msg err';m.textContent=e.message;b.disabled=false}}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-sdp],#sdX');if(!t)return;if(t.id==='sdX'){$('sdSheet').hidden=true;return}sendDoctorReferral(t.dataset.sdp,t)},true);

/* ---- perf1: capped work lists + unchanged-queue skip ---- */
let queueHash='',dischargeListLimit=30,dischargeListTotal=0,dischargeListDrawing=false,myQueueLimit=30,myQueueTotal=0,myQueueDrawing=false;
const taskListLimits={};
const buildShowMoreButtonHtml=(k,tot,cap)=>tot>cap?`<button class="btn sm ghost capmore" type="button" data-capmore="${k}">نمایش ${formatNumber(Math.min(30,tot-cap))} مورد دیگر (${formatNumber(tot-cap)} مانده)</button>`:'';
/* renderMyQueue: the capped-list layer is merged into surgery/queue.js */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-capmore]');if(!b)return;const k=b.dataset.capmore;
  if(k==='sd'){dischargeListLimit+=30;renderDischargeSection()}else if(k==='mq'){myQueueLimit+=30;renderMyQueue()}else if(k.startsWith('t:')){const t=k.slice(2);taskListLimits[t]=(taskListLimits[t]||30)+30;renderTasks()}});
