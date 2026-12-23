const qTime=iso=>{try{return new Date(iso).toLocaleTimeString('fa-IR',{hour:'2-digit',minute:'2-digit'})}catch(e){return ''}};
const QLBL={waiting:['wait','منتظر پزشک'],reviewing:['wait','منتظر پزشک'],consult:['wait','منتظر مشاور'],consulting:['rev','نزد مشاور'],done:['done','ثبت شد'],surgery:['surg','در جراحی'],surgdone:['done','جراحی انجام شد'],surgpart:['surg','جراحی ناتمام'],undecided:['wait','تصمیم نگرفته'],lost:['fail','انصراف داد']};
function waitPill(x){const q=x.queue==='reviewing'?'waiting':x.queue;/* «نزد پزشک» still counts as waiting */if(!((q==='waiting'&&ROLE!=='consultant')||(q==='consult'&&ROLE==='consultant')))return '';const at=q==='consult'?(x.consultAt||x.queuedAt):x.queuedAt;if(!at)return '';const m=Math.max(0,Math.round((Date.now()-Date.parse(at))/60000));return `<span class="wt${m>=40?' w2':m>=20?' w1':''}">⏱ ${waitTxt(m)}</span>`}

setInterval(()=>{try{if((ROLE==='doctor'||ROLE==='consultant')&&!$('viewQueue').hidden&&!document.hidden)renderQ()}catch(e){}},60000);
function qPill(x){if(ROLE==='consultant'&&x.settle==='pending'){const d=x.surg&&((x.surg.diff||0)-(x.surg.settledDiff||0))||0;return `<span class="pill settle">تسویه اختلاف ${d>0?'+':'−'}${fa(Math.abs(d))}</span>`}
  const l=QLBL[x.queue]||['draft',x.queue];return `<span class="pill ${l[0]}">${l[1]}</span>`}
/* audit2 #33: the plan changed after it was confirmed (after surgery) — the next surgery step and the delivery wait for the consultant's re-confirmation */
function planChangedWaitBadge(x){return x&&x.fx4w?'<b class="late fx4w">⚠ طرح تغییر کرده؛ منتظر تأیید دوباره‌ی مشاور</b>':''}
/* qMeta: base + arc6 R8 (archive/arc6-paper-archive-file-editor.js: why the consultant sent the plan back) */
function qMeta(x){const s=[x.age?'سن '+faD(x.age):'',x.city?x.city:'',x.phone?faD(x.phone):'',x.nid?'کد ملی '+faD(x.nid):'',ROLE==='surgery'?'در جراحی از ساعت '+qTime(x.surgAt):'پذیرش '+qTime(x.queuedAt),ROLE==='surgery'&&x.surgN?fa(x.surgN)+' جلسه ثبت شده':'',x.asst&&ROLE!=='surgery'?'توسط '+x.asst:''].filter(Boolean).map(esc).join(' · ');return x&&x.back?s+` · <b class="fx7bk">${esc('↩ برگشت از مشاور: '+x.back)}</b>`:s}
function renderSurgQ(){const now=QITEMS.filter(x=>x.queue==='surgery'),wait=QITEMS.filter(x=>x.wait&&x.queue!=='surgery');
  const card=(x,i,w)=>`<button type="button" class="qitem${FRESH.has(x.id)?' fresh':''}" data-qopen="${esc(x.id)}">
      <div class="row1"><div>${i!=null?`<span class="qn">${fa(i+1)}</span>`:''}<span class="nm">${esc(x.name)}</span></div>${w?`<span class="pill">${x.jalali?'تأیید '+esc(x.jalali):'تأییدشده'}</span>`:qPill(x)}</div>
      <div class="meta">${w?[x.age?'سن '+faD(x.age):'',x.phone?faD(x.phone):'',x.nid?'کد ملی '+faD(x.nid):'',x.surgN?fa(x.surgN)+' جلسه ثبت شده':''].filter(Boolean).map(esc).join('، '):qMeta(x)}</div>${x.fx4w?`<div class="meta">${planChangedWaitBadge(x)}</div>`:''}${medShort(x.med)?`<div class="qwarn">⚠ ${esc(medShort(x.med))}</div>`:''}${!w&&x.note?`<div class="nt">${esc(x.note)}</div>`:''}</button>`;
  $('qList').innerHTML=now.length?now.map((x,i)=>`<div class="fx7sq">${card(x,i,false)}<div class="fx7sqa"><button class="btn sm ghost" type="button" data-fx5sc="${esc(x.id)}">امروز جراحی نشد</button></div></div>`).join(''):'<div class="empty">بیماری برای جراحی ارجاع نشده. منشی بیمار را با «ارجاع به جراح» می‌فرستد.</div>';
  $('qWaitW').hidden=!wait.length;const q=toEn($('qS').value.trim()).toLowerCase();
  const rows=wait.filter(x=>!q||String(x.name||'').toLowerCase().includes(q)||toEn(x.nid||'').includes(q)||toEn(x.phone||'').includes(q)).sort((a,b)=>String(b.doneAt||'').localeCompare(String(a.doneAt||'')));
  $('qWait').innerHTML=rows.length?rows.slice(0,q?60:30).map(x=>card(x,null,true)).join('')+(rows.length>(q?60:30)?`<p class="note">${fa(rows.length-(q?60:30))} بیمار دیگر؛ برای پیدا کردن، نام را جستجو کنید.</p>`:''):'<div class="empty">بیماری با این مشخصات پیدا نشد.</div>'}
/* the tiles, the side cards and «صف من» run after every branch above them */
function renderQ(){try{renderKpi()}catch(e){}try{renderConx();renderSurgAppts();renderRecepAppts()}catch(e){console.error(e)}
  if(ROLE==='surgery'){const b=$('qBadge'),w=QITEMS.filter(x=>x.queue==='surgery').length;b.hidden=!w;b.textContent=fa(w);renderSurgQ();document.title=(w?`(${fa(w)}) `:'')+'کارتابل جراحی · طرح درمان ایمپلنت'}else{
  $('qWaitW').hidden=true;
  const active=QITEMS.filter(x=>x.queue!=='done'&&!SENDING.has(x.id));
  const b=$('qBadge');const w=QITEMS.filter(x=>x.queue===NEWQ[ROLE]&&!SENDING.has(x.id)).length;b.hidden=!w;b.textContent=fa(w);
  if(ROLE!=='staff'){
    $('qList').innerHTML=active.length?active.map((x,i)=>`<button type="button" class="qitem${FRESH.has(x.id)?' fresh':''}" data-qopen="${esc(x.id)}">
      <div class="row1"><div><span class="qn">${fa(i+1)}</span><span class="nm">${esc(x.name)}</span>${pdfIco(x.id,x.name)}</div><span class="qpw">${waitPill(x)}${qPill(x)}</span></div>
      <div class="meta">${qMeta(x)}</div>${medShort(x.med)?`<div class="qwarn">⚠ ${esc(medShort(x.med))}</div>`:''}${x.note?`<div class="nt">${esc(x.note)}</div>`:''}</button>`).join(''):(ROLE==='consultant'?'<div class="empty">طرح درمانی منتظر مشاور نیست.</div>':ROLE==='surgery'?'<div class="empty">بیماری برای جراحی فرستاده نشده.</div>':'<div class="empty">بیماری در صف انتظار نیست.</div>');
    document.title=(w?`(${fa(w)}) `:'')+'کارتابل '+ROLE_LBL[ROLE]+' · طرح درمان ایمپلنت'}
  else{
    const td=tDay(),OWN=QITEMS.filter(rOwn),OTH=QITEMS.filter(x=>!rOwn(x)),G=[['all','همه',OWN.length]],qs={},as={},os={};OWN.forEach(x=>{const k=(x.queue==='reviewing'?'waiting':x.queue)||'none';qs[k]=(qs[k]||0)+1});OTH.forEach(x=>{const k=x.queue||'none';os[k]=(os[k]||0)+1});
    Object.keys(QLBL).concat(Object.keys(qs).filter(k=>!QLBL[k])).forEach(k=>{if(qs[k])G.push(['q:'+k,(QLBL[k]||[0,'سایر'])[1],qs[k]])});
    const TA=[];
    if(!G.some(g=>g[0]===RQF))RQF='all';
    $('rChips').innerHTML=G.map(([k,l,n])=>`<button type="button" class="chip" data-rqf="${k}" aria-pressed="${RQF===k}">${esc(l)} <b>${fa(n)}</b></button>`).join('')+(Object.keys(os).length?`<span class="chip static">در مراحل دیگر: ${Object.keys(os).map(k=>(QLBL[k]||[0,'سایر'])[1]+' '+fa(os[k])).join(' · ')}</span>`:'');
    if(RQF.startsWith('a:')){const A=TA.filter(a=>a.kind===RQF.slice(2)).sort((a,b)=>(a.time||'99').localeCompare(b.time||'99'));$('rList').innerHTML=A.map(a=>apptCard(Object.assign({},a))).join('')||'<div class="empty">موردی نیست.</div>'}else{
    const QV=RQF==='all'?OWN:OWN.filter(x=>((x.queue==='reviewing'?'waiting':x.queue)||'none')===RQF.slice(2));
    $('rList').innerHTML=QV.length?QV.map((x,i)=>`<div class="item"><div class="row1"><div><span class="qn">${fa(i+1)}</span><span class="nm">${esc(x.name)}</span>${pdfIco(x.id,x.name)}
      <div class="meta">${qMeta(x)}</div>${x.note?`<div class="meta">${esc(x.note)}</div>`:''}</div>${qPill(x)}</div>
      ${['waiting','reviewing','consult','consulting'].includes(x.queue)?`<div class="acts">${x.queue==='waiting'?`<button class="btn sm ghost" data-qedit="${esc(x.id)}" type="button">ویرایش</button>${(x.qdOk!==undefined?x.qdOk:x.status==='queued'&&!x.back)?`<button class="btn sm ghost" data-qdel="${esc(x.id)}" type="button">حذف از صف</button>`:''}`:''}<button class="btn sm ghost" data-fx7left="${esc(x.id)}" type="button">بیمار رفت</button></div>`:['confirmed','modified'].includes(x.status)?`<div class="acts">${moreMenu(settleMenuItem(x.id))}</div>`:''}</div>`).join(''):'<div class="empty">امروز بیماری در مرحله‌ی طرح درمان نیست. بیماران جراحی‌شده و صف نوبت‌دهی در کاشی‌های خودشان هستند.</div>'}}}
  try{renderTiles();if(ROLE==='staff')renderSd();if(ROLE==='surgery')renderSurgeryTodayAppointments();tileEmpty()}catch(e){console.error(e)}
  try{mqInit();if(document.body.dataset.tile==='q')renderMyQ();renderTiles()}catch(e){console.error(e)}
  decorateChequeAmountItems()}

let RQF='all';
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-rqf]');if(!t)return;RQF=t.dataset.rqf;renderQ()});
async function qOpen(t){if(t.disabled)return;const id=t.dataset.qopen,x=QITEMS.find(v=>v.id===id);
  if(ROLE==='surgery'&&x){/* sgo1: the patient stays in the open-patients bar (consultant/m57a.js) */const tab=()=>{try{if(SURG&&SURG.id===id){addConsultantPatientTab(id,(SURG.rec&&SURG.rec.h&&SURG.rec.h.name)||x.name);m57Bar()}}catch(e){}};if(x.data){openSurg(x);tab();return}
    t.disabled=true;t.classList.add('loading');try{const j=await api('get',{id});openSurg(Object.assign({},x,{file:j,data:j.data||{},surg:j.surg||{sessions:[]},jalali:j.jalali||x.jalali}));tab()}catch(e){if(e.message!=='aborted')alert0(e.message)}finally{t.disabled=false;t.classList.remove('loading')}return}
  if(ROLE==='consultant'&&x&&x.settle==='pending'&&x.queue==='surgdone'){openSettle(x);return}
  const docName=()=>SET.doctor?SET.doctor.split('·')[0].trim():'';
  const meta=(r,j)=>{['status','jalali','emailStatus','pdfName','edits'].forEach(k=>{if(j&&j[k]!==undefined&&j[k]!==''&&j[k]!==null)r[k]=j[k]});if(!r.h.doc)r.h.doc=docName();return r};
  const mark=()=>{if(x){if(ROLE==='doctor'&&x.queue==='waiting')x.queue='reviewing';if(ROLE==='consultant'&&x.queue==='consult')x.queue='consulting'}
    api('queueOpen',{id},{prio:'bg'}).then(()=>pollQ(true)).catch(()=>{})};
  const loc=newestDoc(id,null);
  // the inbox already carries the plan (or a newer copy is on this device): open at once, tell the server in the background
  if(x&&(x.data||loc)){const nd=newestDoc(id,x.data||null),d=nd||x.data||{},r=fromDoc(id,d),isLoc=!!(nd&&loc&&nd.updatedAt===loc.updatedAt);
    if(!r.h.name)Object.assign(r.h,{name:x.name,nid:x.nid,date:x.date||r.h.date,phone:x.phone,age:x.age,asst:x.asst,city:x.city||'',ref:x.ref||''});
    if(!r.note&&x.note)r.note=x.note;if(x.med&&!Object.keys(r.med.y).length)r.med=medNorm(x.med);
    if(r.status==='queued')r.status='draft';
    meta(r,x);openForm(r);if(isLoc){dirty=true;toast('آخرین تغییراتِ ذخیره‌نشده‌ی این بیمار روی این دستگاه بازیابی شد.')}
    mark();return}
  if(ROLE==='doctor'&&x&&x.status==='queued'){ // nothing saved yet: open instantly from the inbox data
    const r=blankForm();r.id=id;r.status='draft';Object.assign(r.h,{name:x.name,nid:x.nid,date:x.date||r.h.date,phone:x.phone,age:x.age,asst:x.asst,city:x.city||'',ref:x.ref||'',doc:docName()});r.note=x.note;r.med=medNorm(x.med);
    openForm(r);mark();return}
  t.disabled=true;t.classList.add('loading');
  try{const j=await api('queueOpen',{id});const sd=j.data||{},nd=newestDoc(id,sd);const r=meta(fromDoc(id,nd||sd),j);
    openForm(r);if(nd){dirty=true;toast('آخرین تغییراتِ ذخیره‌نشده‌ی این بیمار روی این دستگاه بازیابی شد.')}pollQ(true)}
  catch(e){if(e.message!=='aborted')alert0(e.message)}finally{t.disabled=false;t.classList.remove('loading')}}
