/* the treatment-plan step in «سیر درمان» before the final approval */
const hasPlan=j=>{try{if(['consult','consulting','undecided'].includes(j.queue))return true;if(j.queue!=='lost')return false;const r=fromDoc(j.id||(currentPatientFile&&currentPatientFile.id)||'',j.data||{});return !/طرحی ثبت نشده/.test(planViewHTML(r.s))}catch(e){return false}};
const planAt=j=>{let at=j.updatedAt||j.queuedAt||j.createdAt;if(j.lost&&j.lost.at&&String(at)>String(j.lost.at))at=j.lost.at;if(String(at)<String(j.createdAt||''))at=j.createdAt;return at};
/* the path bar on top of the file: «طرح درمان» is done once the plan was given to the patient (it stayed empty until the final approval) */
function pathBar(j){try{if(j&&!j.consultAt&&!(j.status==='confirmed'||j.status==='modified')&&hasPlan(j))return drawPathBar(Object.assign({},j,{consultAt:planAt(j)}))}catch(e){console.error('m42b bar',e)}return drawPathBar(j)}

function addTreatmentPlanStep(){if(currentPatientFile&&currentPatientFile.j&&(currentPatientFile.tab||'tl')==='tl'){const j=currentPatientFile.j,box=document.querySelector('#pfBody .tl');
    if(box&&!j.jalali&&!box.querySelector('.m42bp')){const r=fromDoc(currentPatientFile.id,j.data||{}),h=r.h||{};
      if(hasPlan(j)){const price=FIN_patientFileTreatmentCourse()||currentRole==='accountant';const at=planAt(j);
        const st=j.queue==='undecided'?'مشاوره شد؛ بیمار هنوز تصمیم نگرفته':j.queue==='lost'?'بیمار انصراف داد':['consult','consulting'].includes(j.queue)?'در انتظار مشاوره':'هنوز تأیید نهایی نشده';
        const el=document.createElement('div');el.className='tl-i m42bp';el.innerHTML=`<i></i><div><b>طرح درمان نوشته شد</b><small>${esc(formatJalaliDateTime(at))}</small><p>${esc([h.doc?'پزشک: '+h.doc:'',price&&Number(j.total)?'جمع '+formatNumber(Number(j.total))+' تومان':'',st].filter(Boolean).join(' · '))}</p></div>`;
        const first=[...box.querySelectorAll('.tl-i')].find(x=>(x.querySelector('b')||{}).textContent==='پذیرش');if(first)first.after(el);else box.prepend(el)}}}}
