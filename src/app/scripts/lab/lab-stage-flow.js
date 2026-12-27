/* ---------- owner, 2026-12-27: the order page like the lab's other site: the work panel of the chosen stage, the path of stages as numbered circles
   (one per part), and the buttons that change the path. The work itself is done by the operations that were here before (referral, start, finish with
   file and next person, note, back to reception, go to a stage, test). ---------- */
/* the stage tapped on the path (sid '' = the current one), the day and the teeth chosen for its finish */
const labStageChoice={lid:'',sid:'',fin:false,day:'',teethOf:'',teeth:[]};
const LAB_STAGE_ICONS={
  person:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 20c0-3.3 3.6-5.5 8-5.5s8 2.2 8 5.5',add:'M12 5v14M5 12h14',go:'M19 12H5M11 6l-6 6 6 6',
  del:'M5 7h14M10 7V4.5h4V7M7 7l1 12.5h8L17 7M10.5 11v5M13.5 11v5',par:'M9 5v14M15 5v14',test:'M4 12l16-7-6 15-3-6-7-2'};
const buildLabStageIcon=k=>`<svg class="lsf-i" viewBox="0 0 24 24" aria-hidden="true"><path d="${LAB_STAGE_ICONS[k]}"/></svg>`;
const sortLabSteps=S=>(S||[]).slice().sort((a,b)=>a.idx-b.idx);
const areLabStepsParallel=(a,b)=>!!a&&!!b&&a.grp>0&&a.grp===b.grp;
const listLabPartSteps=(S,s)=>S.filter(t=>(t.part||'')===(s.part||''));
/* who looks at the page: rec = reception or supervisor (all buttons), sup = supervisor, work = the order is in the making and the viewer is the lab */
function getLabStageViewer(J){const o=J.order,me=labWorkflow.me||{},lab=currentRole==='lab',sup=lab&&isLabSupervisor();return {me,lab,sup,rec:lab&&(sup||!!me.recep),work:lab&&o.st==='making'&&!(o.data||{}).del}}
const isLabStepOfViewer=(s,me)=>!!me.id&&(s.asg===me.id||s.acc_by===me.id);
/* the stage the panel is about: the tapped one, otherwise the current one (for a plain employee first his own); a tapped stage that was finished or reopened since then is let go */
function chooseLabStage(J){const S=sortLabSteps(J.steps),V=getLabStageViewer(J),c=labStageChoice;if(c.lid!==J.order.id)Object.assign(c,{lid:J.order.id,sid:'',fin:false,day:'',teethOf:'',teeth:[]});
  const t=c.sid&&S.find(s=>s.id===c.sid);if(t&&isLabStepFinished(t)===c.fin)return t;c.sid='';
  const W=S.filter(s=>!isFinalShippingStep(s)),cur=W.filter(s=>s.st==='acc').concat(W.filter(s=>s.st==='pend'&&isLabStepAvailable(S,s)));
  return (!V.rec&&(cur.find(s=>isLabStepOfViewer(s,V.me))||W.find(s=>!isLabStepFinished(s)&&isLabStepOfViewer(s,V.me))))||cur[0]||W.find(s=>!isLabStepFinished(s))||W[W.length-1]||S[S.length-1]}
const listLabStageTeeth=(o,s)=>{const p=findLabStepPart(o,s);return ((p?p.teeth:(o.data||{}).teeth)||[]).slice().sort((a,b)=>convertQuadrantToothToFdi(a).localeCompare(convertQuadrantToothToFdi(b)))};

/* ---- the panel ---- */
function buildLabStagePanelHtml(J,s){const V=getLabStageViewer(J);if(!V.work||!s)return '';const o=J.order,S=sortLabSteps(J.steps),a=`data-lid="${esc(o.id)}" data-sid="${esc(s.id)}"`;
  const fin=isFinalShippingStep(s),done=isLabStepFinished(s),mine=isLabStepOfViewer(s,V.me),av=s.st==='pend'&&isLabStepAvailable(S,s),part=findLabStepPart(o,s);
  const head='<h3 class="lsf-t">جهت تکمیل این مرحله از این بخش اقدام کنید</h3>',box=(row,btns,hint)=>`${head}<div class="lsf-panel"><div class="lsf-row">${row}</div>${btns?`<div class="lsf-btns">${btns}</div>`:''}${hint?`<p class="lsf-hint">${hint}</p>`:''}</div>`;
  const cell=(l,v,c)=>`<div class="lsf-f${c?' '+c:''}"><span>${l}</span><b>${esc(v)}</b></div>`,stage=cell('مرحله'+(part?' · '+esc(part.label):''),s.dname,'lsf-stage');
  if(!V.rec&&!mine)return `${head}<div class="lsf-panel"><p class="lsf-hint">مرحله‌ی «${esc(s.dname)}» به شما ارجاع نشده است.</p></div>`;
  const btn=(cls,attr,l,on)=>`<button class="btn lsf-b ${cls}" type="button" ${attr}${on?'':' disabled'}>${l}</button>`;
  const finishAll=V.sup?btn('lsf-pale',`data-l6a="finish" data-lid="${esc(o.id)}"`,'تکمیل همه مراحل',!areAllLabStepsFinished({steps:S})):'',note=V.sup||isLabStepMine(s)?btn('lsf-blue',`data-l2step="note" ${a}`,'ثبت یادداشت',true):'';
  if(done||fin)return box(stage+(done?cell('انجام‌دهنده',s.st==='skip'?'رد شده'+(s.done_name?' · '+s.done_name:''):s.done_name||'—')+cell('تاریخ',formatJalaliDateTime(s.done_at)||'—'):''),finishAll+(fin?'':note),areAllLabStepsFinished({steps:S})?'همه‌ی مراحل انجام شده؛ سفارش آماده‌ی ارسال است.':fin?'این مرحله بعد از پایان ساخت خودکار انجام می‌شود.':'این مرحله انجام شده است.'+(V.rec?' برای باز کردن دوباره «رفتن به مرحله» را بزنید.':''));
  /* the employee: reception and the supervisor refer by choosing, a plain employee sees his own name */
  const who=s.asg||s.acc_by||'',whoN=s.asg?s.asg_name:s.acc_name,L=listLabStaffOptions(labWorkflow.defs||{},s.dept).opts;if(who&&!L.some(([v])=>v===who))L.unshift([who,whoN||'—']);
  const emp=V.rec?`<label class="lsf-f lsf-emp"><span>کارمند</span><span class="lsf-sel">${buildLabStageIcon('person')}<select id="labStageEmployee" aria-label="انتخاب کارمند" ${a}><option value="">انتخاب کارمند</option>${L.map(([v,l])=>`<option value="${esc(v)}"${v===who?' selected':''}>${esc(l)}</option>`).join('')}</select></span></label>`:cell('کارمند',whoN||V.me.name||'—');
  const T=listLabStageTeeth(o,s),dc=Number(s.dc)||0,key=s.id+':'+dc+':'+T.join();if(labStageChoice.teethOf!==key){labStageChoice.teethOf=key;labStageChoice.teeth=T.slice(Math.min(dc,Math.max(0,T.length-1)));labStageChoice.day=''}
  const day=`<label class="lsf-f lsf-day"><span>تاریخ</span><input id="labStageDay" data-jd="1" inputmode="numeric" autocomplete="off" value="${esc(labStageChoice.day||formatJalaliDay(getTehranDayIso()))}"></label>`;
  const teeth=T.length?`<div class="lsf-f lsf-teeth"><span>دندان‌ها</span><div class="lsf-tags" id="labStageTeeth">${buildLabStageTeethHtml(T)}</div></div>`:'';
  /* start: for oneself, or by the supervisor for the chosen employee; finish: the one who started it, or the supervisor */
  const self=mine||(!who&&V.me.id&&V.me.id!=='shared'),accFor=!self&&V.sup&&!!s.asg,canAcc=av&&(self||accFor),canDone=s.st==='acc'&&(s.acc_by===V.me.id||V.sup);
  const hint=s.st==='acc'?`در دست <b>${esc(s.acc_name||'')}</b> از ${esc(formatJalaliDateTime(s.acc_at))}${dc?' · انجام‌شده: '+formatNumber(dc)+' از '+formatNumber(Math.max(1,T.length))+' دندان':''}`:!av?(whoN?'ارجاع به <b>'+esc(whoN)+'</b>؛ ':'')+'هنوز نوبت این مرحله نرسیده است.':!who?'هنوز به کسی ارجاع نشده؛ کارمند را انتخاب کنید.':self?'نوبت این مرحله است؛ برای شروع «پذیرش» را بزنید.':'منتظر پذیرش <b>'+esc(whoN||'')+'</b>';
  return box(stage+emp+day+teeth,btn('lsf-green',`data-m36="done" data-lsf-picks="1" ${a}`,'تکمیل',canDone)+finishAll+note+(s.st==='acc'?'':btn('lsf-dark',`data-m36="${accFor?'accfor':'acc'}" ${a}`,'پذیرش',canAcc))+(mine&&(av||s.st==='acc')?btn('lsf-line',`data-m36="back" ${a}`,'برگشت به پذیرش',true):''),hint+(isLabStepLate(Object.assign({},o,{steps:S}),s)?' · <b class="late">دیر</b>':''))}
/* the chosen teeth as tags; the others in a small list behind «+» */
function buildLabStageTeethHtml(T,open){const on=T.filter(k=>labStageChoice.teeth.includes(k)),off=T.filter(k=>!on.includes(k)),n=k=>formatNumber(convertQuadrantToothToFdi(k));
  return `${on.map(k=>`<span class="lsf-tag tnum">${n(k)}<button type="button" data-lsf="tooth" data-k="${esc(k)}" aria-label="برداشتن دندان ${n(k)}">×</button></span>`).join('')||'<span class="lsf-none">دندانی انتخاب نشده</span>'}${off.length?`<button type="button" class="lsf-plus" data-lsf="teeth" aria-expanded="${!!open}" aria-label="افزودن دندان">+</button><div class="lsf-menu"${open?'':' hidden'}>${off.map(k=>`<button type="button" class="tnum" data-lsf="tooth" data-k="${esc(k)}">${n(k)}</button>`).join('')}</div>`:''}`}
/* what was chosen in the panel, for the finish window; null after a message */
function readLabStagePicks(){const T=$('labStageTeeth'),i=$('labStageDay'),n=T?labStageChoice.teeth.length:1,td=getTehranDayIso(),day=i&&i.value.trim()?parseJalaliDate(i.value):td,s=labWorkflow.ord&&(labWorkflow.ord.steps||[]).find(x=>x.id===(i&&i.closest('.lsf-panel').querySelector('[data-m36="done"]').dataset.sid));
  if(!n){alertMsg('دست‌کم یک دندان را انتخاب کنید.');return null}if(!day){alertMsg('تاریخ را درست بنویسید؛ مثل '+formatJalaliDay(td)+'.');return null}if(day>td){alertMsg('تاریخ تکمیل نمی‌تواند بعد از امروز باشد.');return null}
  if(s&&s.acc_at&&day<getTehranDayIso(new Date(s.acc_at))){alertMsg('تاریخ تکمیل نمی‌تواند پیش از پذیرش این مرحله ('+formatJalaliDay(getTehranDayIso(new Date(s.acc_at)))+') باشد.');return null}
  return {n,day:day===td?'':day}}

/* ---- the path ---- */
function buildLabStagePathHtml(J,s){const S=sortLabSteps(J.steps),V=getLabStageViewer(J),parts=[...new Set(S.map(x=>x.part||''))],P=(J.order.data||{}).parts||[];
  return `<h3 class="lsf-t">مراحل سفارش طبق پروسه کاری</h3>${parts.map(pt=>{const L=S.filter(x=>(x.part||'')===pt),p=P.find(q=>q.p===pt);
    return `<div class="lsf-path">${p?`<div class="lsf-part"><b>${esc(p.label)}</b>${(p.teeth||[]).length?`<span class="tnum">${esc(formatFdiTeeth(p.teeth))}</span>`:''}</div>`:''}<div class="lsf-steps" data-part="${esc(pt)}"><ol>${L.map((x,i)=>{const fin=isLabStepFinished(x),cur=!fin&&(x.st==='acc'||(J.order.st==='making'&&isLabStepAvailable(S,x))),par=areLabStepsParallel(L[i-1],x)||areLabStepsParallel(L[i+1],x),T=V.work?'button':'span';
      const st=x.st==='skip'?'رد شد':fin?'انجام شد':x.st==='acc'?'در دست':cur?'نوبت این مرحله':'در نوبت';
      return `<li class="${[fin?'lsf-done':'',cur?'lsf-cur':'',par?'lsf-par':'',V.work&&s&&s.id===x.id?'lsf-on':''].filter(Boolean).join(' ')}"><${T} class="lsf-s"${V.work?` type="button" data-lsf="pick" data-sid="${esc(x.id)}" aria-pressed="${!!(s&&s.id===x.id)}"`:''} title="${esc(x.dname+' · '+st+(par?' · موازی':''))}"><i class="tnum">${formatNumber(i+1)}</i><span>${esc(x.dname)}</span>${x.st==='skip'?'<small>رد شد</small>':''}</${T}></li>`}).join('')}</ol></div></div>`}).join('')}`}

/* ---- the buttons that change the path (reception and the supervisor) ---- */
function buildLabStagePillsHtml(J,s){const V=getLabStageViewer(J);if(!V.work||!V.rec||!s)return '';const o=J.order,S=sortLabSteps(J.steps),P=listLabPartSteps(S,s),p=P[P.indexOf(s)-1],lid=`data-lid="${esc(o.id)}"`,a=lid+` data-sid="${esc(s.id)}"`,fin=isFinalShippingStep(s);
  const wait=s.st==='pend'&&!Number(s.dc)&&!fin,isPar=areLabStepsParallel(p,s),pill=(cls,icon,attr,l,on,why)=>`<button class="btn lsf-b lsf-p ${cls}" type="button" ${attr}${on?'':` disabled title="${esc(why)}"`}>${buildLabStageIcon(icon)}${l}</button>`;
  return `<div class="lsf-pills">${pill('lsf-green','add',`data-lsf="add" ${a}`,'اضافه کردن مرحله',true)}${pill('lsf-teal','go',`data-lb1="${esc(o.id)}" data-sid="${esc(s.id)}"`,'رفتن به مرحله',canReturnLabStage(Object.assign({},o,{steps:S})),'مرحله‌ی دیگری برای رفتن نیست')}${pill('lsf-red','del',`data-lsf="del" ${a}`,'حذف کردن مرحله',wait&&P.some(x=>x!==s&&!isLabStepFinished(x)&&!isFinalShippingStep(x)),'فقط مرحله‌ی شروع‌نشده، و نه تنها مرحله‌ی باقی‌مانده')}${pill('lsf-blue','par',`data-lsf="par" data-on="${isPar?0:1}" ${a}`,isPar?'لغو موازی بودن مرحله':'موازی کردن مرحله',wait&&!!p&&(isPar||!isLabStepFinished(p)),'فقط مرحله‌ی شروع‌نشده‌ای که مرحله‌ی قبلش تمام نشده')}${pill('lsf-pink','test',`data-l6a="test" ${lid}`,'ارسال برای تست',true)}</div>`}

/* the whole section; the table of the steps comes from renderLabOrderBase and stays closed below it */
function buildLabStageFlowHtml(J){const s=chooseLabStage(J),d=J.order.data||{},V=getLabStageViewer(J),panel=buildLabStagePanelHtml(J,s),pills=buildLabStagePillsHtml(J,s);
  return `${V.lab&&d.back?`<div class="m36bk"><b>برگشت از ${esc(d.back.from||'')} (${esc(d.back.dname||'')}):</b> ${esc(d.back.text||'')}</div>`:''}${panel}${buildLabStagePathHtml(J,s)}${pills}${drawLabCancelButtons(J.order,d)}`}
/* the chosen (or current) circle is brought into view inside its own row; the page itself does not move */
function centerLabStagePath(){document.querySelectorAll('#l2In .lsf-steps').forEach(b=>{const e=b.querySelector('.lsf-on')||b.querySelector('.lsf-cur');if(!e)return;const r=e.getBoundingClientRect(),q=b.getBoundingClientRect();b.scrollLeft+=((r.left+r.right)-(q.left+q.right))/2/(window.ZM?ZM():1)})}
function redrawLabStageFlow(){const b=document.querySelector('#l2In .lsf-live'),J=labWorkflow.ord;if(!b||!J||!J.order)return;const at=[...b.querySelectorAll('.lsf-steps')].map(x=>x.scrollLeft);b.innerHTML=buildLabStageFlowHtml(J);b.querySelectorAll('.lsf-steps').forEach((x,i)=>{x.scrollLeft=at[i]||0})}

/* ---- actions ---- */
/* choosing an employee refers the stage to him; a stage in hand is asked first, because its start is taken back */
async function referLabStageFromPanel(sel){const J=labWorkflow.ord,s=J&&(J.steps||[]).find(x=>x.id===sel.dataset.sid);if(!s)return;const uid=sel.value,nm=((sel.selectedOptions[0]||{}).textContent||'').split(' · ')[0];
  if(uid===(s.asg||''))return;
  if(s.st==='acc'&&uid!==s.acc_by&&!await confirmDialog('«'+s.dname+'» در دست '+(s.acc_name||'')+' است. پذیرش او برداشته شود و مرحله '+(uid?'به '+nm+' ارجاع شود؟':'بدون ارجاع بماند؟'),uid?'ارجاع':'برداشتن ارجاع',false)){redrawLabStageFlow();return}
  sel.disabled=true;try{await api('labStep',{lid:sel.dataset.lid,sid:s.id,op:'assign',uid});showDoneAndRefreshLab(uid?'به '+nm+' ارجاع شد.':'ارجاع برداشته شد.')}catch(e){alertMsg(e.message);redrawLabStageFlow()}}
/* where a stage may be added: before the first open stage of a part, or after a stage with nothing finished behind it; parallel stages count as one place */
function listLabStagePlaces(P){const W=P.filter(s=>!isFinalShippingStep(s)),R=[];W.forEach(s=>{const r=R[R.length-1];if(r&&areLabStepsParallel(r[r.length-1],s))r.push(s);else R.push([s])});
  const n=s=>formatNumber(P.indexOf(s)+1)+'. '+s.dname,nm=r=>r.map(n).join(' و '),out=[];const f=W.find(s=>!isLabStepFinished(s));if(f)out.push({v:'before:'+f.id,l:'پیش از '+n(f),sids:[]});
  R.forEach((r,i)=>{const open=r.find(s=>!isLabStepFinished(s)),nx=R[i+1];if(open||!nx||!isLabStepFinished(nx[0]))out.push({v:'after:'+(open||r[r.length-1]).id,l:'بعد از '+nm(r),sids:r.map(s=>s.id)})});return out}
async function openLabStageAdd(lid,sid){const J=labWorkflow.ord;if(!J||!J.order||J.order.id!==lid)return;let D;try{D=await loadLabDefinitions()}catch(e){alertMsg(e.message);return}
  const o=J.order,S=sortLabSteps(J.steps),parts=[...new Set(S.map(s=>s.part||''))],lbl=pt=>(((o.data||{}).parts||[]).find(q=>q.p===pt)||{}).label||'بخش';let sel='';
  const opts=parts.map(pt=>{const L=listLabStagePlaces(S.filter(s=>(s.part||'')===pt)),m=L.find(x=>x.sids.includes(sid));if(m)sel=m.v;const h=L.map(x=>`<option value="${esc(x.v)}"${m===x?' selected':''}>${esc(x.l)}</option>`).join('');return parts.length>1?`<optgroup label="${esc(lbl(pt))}">${h}</optgroup>`:h}).join('');
  const sh=createSheet('labStageAddSh',`<h3>اضافه کردن مرحله — #${formatLabOrderNumber(o.no)} ${esc(o.name)}</h3><div class="fields"><label class="f full">۱. مرحله‌ی تازه (دپارتمان)<select id="labStageAddDept" data-ss="1"><option value="">— انتخاب کنید —</option>${D.depts.filter(d=>d.active&&!isFinalShippingStep({dname:d.name})).map(d=>`<option value="${d.id}">${esc(d.name)}</option>`).join('')}</select></label>
    <label class="f full">۲. کجا اضافه شود؟<select id="labStageAddAt">${sel?'':'<option value="">— انتخاب کنید —</option>'}${opts}</select></label><label class="f full">۳. توضیح (اختیاری)<input id="labStageAddNote"></label></div>
    <div class="msg" id="labStageAddM" role="alert"></div><div class="btns"><button class="btn" type="button" id="labStageAddOk">اضافه کردن</button><button class="btn ghost" type="button" id="labStageAddNo">انصراف</button></div>`);
  sh.style.zIndex=66;sh.hidden=false;$('labStageAddNo').onclick=()=>sh.hidden=true;
  $('labStageAddOk').onclick=async()=>{const b=$('labStageAddOk'),m=$('labStageAddM'),dept=$('labStageAddDept').value,[at,to]=$('labStageAddAt').value.split(':'),say=t=>{m.className='msg err';m.textContent=t};if(!dept)return say('دپارتمان مرحله‌ی تازه را انتخاب کنید.');if(!to)return say('جای مرحله را انتخاب کنید.');
    b.disabled=true;m.className='msg';m.textContent='در حال ثبت…';try{const j=await sendLabOnce({op:'stageAdd',lid,sid:to,at,dept,note:$('labStageAddNote').value.trim()});sh.hidden=true;Object.assign(labStageChoice,{lid,sid:j.sid||'',fin:false});showDoneAndRefreshLab('مرحله اضافه شد.')}catch(e){say(e.message)}finally{b.disabled=false}}}
async function deleteLabStage(lid,sid){const {s}=findLabOrderStep(lid,sid);if(!s||!await confirmDialog('مرحله‌ی «'+s.dname+'» از مسیر این سفارش حذف شود؟'+(s.asg_name?' ارجاع '+s.asg_name+' هم برداشته می‌شود.':''),'حذف مرحله',true))return;
  await api('lab5',{op:'stageDel',lid,sid});labStageChoice.sid='';forgetLabSends();showDoneAndRefreshLab('مرحله حذف شد.')}
async function setLabStageParallel(lid,sid,on){const J=labWorkflow.ord,S=sortLabSteps(J&&J.steps),s=S.find(x=>x.id===sid);if(!s)return;const P=listLabPartSteps(S,s),p=P[P.indexOf(s)-1];if(!p)return;
  if(!await confirmDialog(on?'«'+s.dname+'» هم‌زمان با «'+p.dname+'» انجام شود؟':'«'+s.dname+'» دیگر موازی نباشد و بعد از «'+p.dname+'» انجام شود؟',on?'موازی کردن':'لغو موازی',false))return;
  await api('lab5',{op:'stagePar',lid,sid,on:on?1:0});showDoneAndRefreshLab(on?'مرحله موازی شد.':'مرحله دیگر موازی نیست.')}
document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('[data-lsf]');if(!t||t.disabled){document.querySelectorAll('#l2In .lsf-menu:not([hidden])').forEach(m=>{if(!m.contains(e.target)){m.hidden=true;m.previousElementSibling.setAttribute('aria-expanded','false')}});return}
  const J=labWorkflow.ord,op=t.dataset.lsf;if(!J||!J.order)return;
  if(op==='pick'){const s=(J.steps||[]).find(x=>x.id===t.dataset.sid);if(!s)return;Object.assign(labStageChoice,{sid:s.id,fin:isLabStepFinished(s)});redrawLabStageFlow();const c=document.querySelector(`#l2In .lsf-s[data-sid="${CSS.escape(s.id)}"]`);if(c)c.focus({preventScroll:true});return}
  if(op==='teeth'){const m=t.nextElementSibling;m.hidden=!m.hidden;t.setAttribute('aria-expanded',String(!m.hidden));return}
  if(op==='tooth'){const k=t.dataset.k,c=labStageChoice,add=!c.teeth.includes(k),b=$('labStageTeeth'),s=chooseLabStage(J);c.teeth=add?c.teeth.concat([k]):c.teeth.filter(x=>x!==k);b.innerHTML=buildLabStageTeethHtml(listLabStageTeeth(J.order,s),add);return}
  try{if(op==='add')await openLabStageAdd(t.dataset.lid,t.dataset.sid);else if(op==='del')await deleteLabStage(t.dataset.lid,t.dataset.sid);else if(op==='par')await setLabStageParallel(t.dataset.lid,t.dataset.sid,t.dataset.on==='1')}catch(x){alertMsg(x.message)}});
/* somebody is writing the day, has the calendar or the list of employees open, or is choosing teeth */
function isLabStagePanelBusy(){const f=document.activeElement,s=$('l2Sheet');if(!s||s.hidden)return false;return !!(f&&(f.id==='labStageDay'||f.id==='labStageEmployee'))||!!(datePickerState&&datePickerState.inp&&datePickerState.inp.id==='labStageDay')||!!document.querySelector('#l2In .lsf-menu:not([hidden])')}
document.addEventListener('input',e=>{if(e.target&&e.target.id==='labStageDay')labStageChoice.day=e.target.value});
document.addEventListener('change',e=>{const t=e.target;if(!t)return;if(t.id==='labStageEmployee')referLabStageFromPanel(t);else if(t.id==='labStageDay')labStageChoice.day=t.value});
