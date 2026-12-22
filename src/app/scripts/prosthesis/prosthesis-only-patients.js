/* ---------- ponly: prosthesis-only patients, abutment/pontic required in the lab order, full patient info for the prosthesis doctor ---------- */
const l4Map=j=>(j&&j.pros&&j.pros.map)||{};
const l4HasA=j=>Object.values(l4Map(j)).includes('a');
/* reception */
/* rcReset / rcEdit «فقط پروتز»: merged into surgery/roles-live-queue-reception.js */
/* prosthesis doctor: patient info on top of the lab order */
function prosthesisPatientInfoHtml(j){const r=fromDoc(PF.id,j.data||{}),h=r.h||{},imp=implantsOf(j),ms=medShort(r.med);let lines=[];try{lines=secLines(r.s||{})}catch(e){}
  const kv=[['نام',h.name],['سن',h.age&&faD(h.age)],['موبایل',h.phone&&faD(h.phone)],['پزشک طرح',h.doc],['پذیرش',h.date]].filter(x=>x[1]);
  return `<section class="l4info"><div class="row1"><b>اطلاعات بیمار</b>${h.pOnly?'<span class="pill wait">فقط پروتز · ایمپلنت در جای دیگر</span>':''}</div>
    <div class="l2info">${kv.map(([k,v])=>`<div><small>${k}</small><b>${esc(v)}</b></div>`).join('')}</div>
    <div class="meta"><b>سابقه‌ی پزشکی:</b> ${ms?`<span class="late">${esc(ms)}</span>`:'مورد خاصی ثبت نشده'}${r.note?' · '+esc(r.note):''}</div>
    ${lines.length?`<div class="meta"><b>طرح تأییدشده:</b> ${lines.map(l=>esc(l.t)+(l.d&&l.d!=='—'?' ('+esc(l.d)+')':'')).join(' · ')}</div>`:''}
    <div class="meta"><b>ایمپلنت‌ها:</b> ${Object.keys(imp).length?Object.keys(imp).map(k=>esc(toothTxt([k]))+' '+esc(impTxt(imp[k]))).join('؛ '):h.pOnly?'در جای دیگر کاشته شده؛ برند و سیستم را در «سیستم ایمپلنت» بنویسید':'در جلسات جراحی ثبت نشده'}</div></section>`}

/* the teeth of a lab order are the abutments and pontics of the tooth map */
function takeLabOrderTeethFromMap(j){const M=l4Map(j),K=Object.keys(M);
  if(K.length){LO.all=K;LO.pon=K.filter(k=>M[k]==='p');if(!LO.teeth.length||LO.teeth.some(k=>!K.includes(k)))LO.teeth=K.slice()}else{LO.all=[];LO.teeth=[];LO.pon=[]}}

