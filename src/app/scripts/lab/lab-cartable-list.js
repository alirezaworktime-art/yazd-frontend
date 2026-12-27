/* ---------- list of the lab cartable ---------- */
const LAB_ORDER_SEGMENT_FILTERS={new:x=>x.st==='new'||x.st==='redo'||x.st==='recv'||(x.st==='making'&&!(x.steps||[]).length),work:x=>x.st==='making'&&(x.steps||[]).length>0&&!areAllLabStepsFinished(x),send:x=>x.st==='making'&&areAllLabStepsFinished(x),ready:x=>x.st==='ready',done:x=>x.st==='done'||x.st==='cancel'};
function collectLabBenchItems(){const me=labWorkflow.me||{},out=[];
  labBoard.items.filter(x=>x.st==='making').forEach(x=>(x.steps||[]).forEach(s=>{const av=s.st==='acc'||isLabStepAvailable(x.steps,s);if(!av)return;
    const mine=isLabStepMine(s);if(!mine&&!(me.sup&&labWorkflow.all)&&me.id)return;if(labWorkflow.dept&&Number(s.dept)!==labWorkflow.dept)return;out.push({x,s,mine})}));
  return out.sort((a,b)=>((b.s.st==='acc'&&b.s.acc_by===me.id)-(a.s.st==='acc'&&a.s.acc_by===me.id))||(((b.x.data||{}).prio==='urgent')-((a.x.data||{}).prio==='urgent'))||String(a.x.due||'9').localeCompare(String(b.x.due||'9')))}
function renderLabOrderCard(x){const d=x.data||{},td=getTehranDayIso(),late=x.due&&x.due<td&&!['ready','done','cancel'].includes(x.st),me=labWorkflow.me||{},rec=me.recep||me.sup;
  const cur=describeLabCurrentStep(d),pill=x.st==='making'&&areAllLabStepsFinished(x)?'<span class="pill done">آماده‌ی ارسال</span>':`<span class="pill ${LAB_STATUS_CLASSES[x.st]||''}">${esc(LAB_STATUS_LABELS[x.st]||x.st)}</span>`;
  let act='';
  if(LAB_ORDER_SEGMENT_FILTERS.new(x)&&rec)act=`<button class="btn sm main" type="button" data-l2start="${esc(x.id)}">${x.st==='redo'&&(x.steps||[]).length?'شروع اصلاح':'دریافت و شروع کار'}</button>`;
  if(LAB_ORDER_SEGMENT_FILTERS.send(x)&&rec)act=`<button class="btn sm main" type="button" data-l2send="${esc(x.id)}">ارسال به کلینیک</button>`;
  return `<div class="item labcard l2c${d.prio==='urgent'?' l2u':''}"><div class="row1"><div><span class="nm">${esc(x.name)}</span> <span class="meta tnum">#${formatLabOrderNumber(x.no)}</span><div class="meta">${x.age?'سن '+esc(toPersianDigits(x.age))+' · ':''}${esc(d.doc||x.doc||'')} · ثبت ${esc(formatJalaliDate(x.created))}</div></div>${pill}</div>
    <div class="meta">دندان‌ها: <b>${esc(formatFdiTeeth(d.teeth)||'—')}</b>${d.box?' · جعبه '+esc(toPersianDigits(d.box)):''} · تحویل: <span class="${late?'late':''}">${esc(formatJalaliDay(x.due)||'—')}${late?' (گذشته)':''}</span>${d.redo?` · <b class="late">اصلاح ${formatNumber(d.redo)}</b>`:''}</div>
    <div class="spec">${x.ptype&&x.ptype!=='fix'&&PROSTHESIS_WORKFLOW.TL[x.ptype]?'<span>'+esc(PROSTHESIS_WORKFLOW.TL[x.ptype])+'</span>':''}${buildLabOrderSpecsHtml(d)}</div>
    ${buildLabStepDotsHtml(x.steps)}${d.note?`<div class="meta">${esc(d.note)}</div>`:''}${d.redoNote&&x.st==='redo'?`<div class="meta late">اصلاح: ${esc(d.redoNote)}</div>`:''}
    <div class="acts">${act}<button class="btn sm ghost" type="button" data-l2open="${esc(x.id)}">جزئیات و فایل‌ها</button><button class="btn sm ghost" type="button" data-l2prt="${esc(x.id)}">برگه</button><button class="btn sm ghost" type="button" data-l2lbl="${esc(x.id)}">برچسب</button></div>
    ${['done','cancel'].includes(x.st)?'':`<div class="labmsg"><input placeholder="پیام برای کلینیک (مثلاً سؤال درباره‌ی رنگ)" data-lbmsg="${esc(x.id)}"><button class="btn sm ghost" type="button" data-lbsend="${esc(x.id)}">ارسال پیام</button></div>`}</div>`}
function renderLabBench(){const me=labWorkflow.me||{},B=collectLabBenchItems(),D=(labWorkflow.defs&&labWorkflow.defs.depts)||[];
  const mineD=me.sup&&labWorkflow.all?[...new Set(labBoard.items.flatMap(x=>(x.steps||[]).map(s=>Number(s.dept))))]:(me.depts||[]).map(Number);
  const cnt={};collectLabBenchItems().forEach(i=>cnt[i.s.dept]=(cnt[i.s.dept]||0)+1);
  let h=`<div class="l2bar">${me.id?'':'<div class="qwarn" style="flex-basis:100%">با رمز مشترک لابراتوار وارد شده‌اید؛ برای پذیرش و تکمیل مراحل، هر کارمند با حساب شخصی خودش وارد شود.</div>'}
    <div class="chips" id="l2Depts"><button type="button" class="chip" data-l2dept="0" aria-pressed="${!labWorkflow.dept}">همه</button>${D.filter(d=>mineD.includes(d.id)||cnt[d.id]).map(d=>`<button type="button" class="chip" data-l2dept="${d.id}" aria-pressed="${labWorkflow.dept===d.id}">${esc(d.name)}${cnt[d.id]?' ('+formatNumber(cnt[d.id])+')':''}</button>`).join('')}</div>
    ${me.sup?`<label class="chk"><input type="checkbox" id="l2All"${labWorkflow.all?' checked':''}> همه‌ی دپارتمان‌ها</label>`:''}<input type="search" id="l2Q" placeholder="جست‌وجو: بیمار، شماره، نوع کار" value="${esc(labWorkflow.q)}"></div>`;
  const q=toEnglishDigits(labWorkflow.q).toLowerCase(),R=B.filter(({x,s})=>!q||[x.name,String(x.no),(x.data||{}).wt,s.dname,(x.data||{}).doc].join(' ').toLowerCase().includes(q));
  if(!R.length)return h+'<div class="empty">کاری در نوبت شما نیست. وقتی مرحله‌ی قبلیِ یک سفارش تمام شود، اینجا می‌آید.</div>';
  return h+R.map(({x,s,mine})=>{const d=x.data||{},late=isLabStepLate(x,s),dp=findLabDepartment(s.dept),f=dp.flags||{},mineAcc=s.st==='acc'&&(s.acc_by===me.id||me.sup);
    const b=mine&&s.st==='pend'?`<button class="btn sm main" type="button" data-l2step="accept" data-lid="${esc(x.id)}" data-sid="${esc(s.id)}">${f.single?'پذیرش و تکمیل':'پذیرش'}</button>${f.single?'':`<button class="btn sm" type="button" data-l2step="quick" data-lid="${esc(x.id)}" data-sid="${esc(s.id)}">انجام شد</button>`}`:mine&&mineAcc?`<button class="btn sm main" type="button" data-l2step="done" data-lid="${esc(x.id)}" data-sid="${esc(s.id)}">تکمیل</button>`:'';
    return `<div class="item l2w${late?' l2late':''}${d.prio==='urgent'?' l2u':''}"><div class="row1"><div><span class="nm">${esc(x.name)}</span> <span class="meta tnum">#${formatLabOrderNumber(x.no)}</span> <span class="pill ${LAB_STEP_STATUS_CLASSES[s.st]}">${esc(s.dname)}</span>${f.upload?' <span class="pill wait">فایل لازم</span>':''}${f.test?' <span class="pill wait">تست لازم</span>':''}</div><div class="acts">${b}<button class="btn sm ghost" type="button" data-l2open="${esc(x.id)}">جزئیات</button></div></div>
      <div class="meta">${esc(d.wt||'')}${d.wt?' · ':''}دندان ${esc(formatFdiTeeth(d.teeth)||'—')}${d.shade?' · رنگ '+esc(d.shade):''}${d.box?' · جعبه '+esc(toPersianDigits(d.box)):''} · تحویل ${esc(formatJalaliDay(x.due)||'—')}${d.prio==='urgent'?' · <b class="late">فوری</b>':''}</div>
      <div class="meta">${s.st==='acc'?'در دست '+esc(s.acc_name||'')+' · '+formatElapsedTime(s.acc_at):'در نوبت'}${s.asg_name?' · ارجاع به '+esc(s.asg_name):''} · مرحله‌ی ${formatNumber(s.idx+1)} از ${formatNumber((x.steps||[]).length)}${late?' · <b class="late">دیرکرد</b>':''}</div>${buildLabStepDotsHtml(x.steps)}</div>`}).join('')}

/* the lab list, then the data of the side menu and the workbench counts (a parallel request would cancel the first poll) */
async function pollLab(force){if(!(currentRole!=='lab'||document.hidden&&!force)){
  try{const j=await api('labList',{ver:force?'':labBoard.ver},{prio:'poll'});$('lbLive').classList.remove('off');$('lbLive').textContent='زنده';
    if(j.me)labWorkflow.me=j.me;if(j.dv&&(!labWorkflow.defs||labWorkflow.defs.v!==j.dv)){labWorkflow.dv=j.dv;await loadLabDefinitions(true).catch(()=>{})}
    if(!j.same){labBoard.ver=j.ver;const prev=labBoard.seen;labBoard.items=j.items||[];labBoard.seen=new Set(labBoard.items.map(x=>x.id+':'+x.st));
    if(prev&&labBoard.items.some(x=>(x.st==='new'||x.st==='redo')&&!prev.has(x.id+':'+x.st)))playBeep();
    const fo=document.activeElement;if(!(fo&&fo.id==='l2Q'))renderLab();
    labWorkflow.ordStale=true}
    /* the open order is drawn again, but not under the hands of a person who is choosing in its stage panel: then at a later poll */
    if(labWorkflow.ordStale&&!isLabStagePanelBusy()){labWorkflow.ordStale=false;if(labWorkflow.ord&&$('l2Sheet')&&!$('l2Sheet').hidden)loadLabOrder(labWorkflow.ord.id,true)}}
  catch(e){if(e.message!=='aborted'){$('lbLive').classList.add('off');$('lbLive').textContent='اتصال قطع است؛ دوباره تلاش می‌شود…'}}}
  if(currentRole==='lab'&&!labOrSessionState.boot&&!labOrSessionState.booting){labOrSessionState.booting=1;loadLabBootData().then(()=>{labOrSessionState.booting=0;renderLabSideMenu()}).catch(()=>{labOrSessionState.booting=0})}
  try{if(currentRole==='lab'&&labOrSessionState.sec==='bench'&&labTablesState.bv==='tbl'&&!labTablesState.statsBusy){labTablesState.statsBusy=1;loadLabBenchStats().finally(()=>{labTablesState.statsBusy=0})}}catch(e){}}

/* after a reload the lab view was drawn empty until the first poll (about 10 s later): load the list right away */
__onReady(()=>{{let n=0;const t=setInterval(()=>{try{if(++n>20){clearInterval(t);return}if(typeof currentRole==='undefined'||currentRole!=='lab')return;clearInterval(t);const v=$('viewLab');if(v&&!v.hidden&&!labBoard.ver)Promise.resolve(pollLab(true)).catch(()=>{})}catch(e){clearInterval(t)}},300)}});
