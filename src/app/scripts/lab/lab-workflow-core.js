/* ---------- dental lab ---------- */
const labBoard={ver:'',items:[],seg:'new',t:null,seen:null};
/* the lines of every order card: paused-prosthesis warning, redo count, teeth and material, impression method, work type and the current lab step */
function buildLabOrderSpecsHtml(d){const paused=buildPausedProsthesisBadge(d),c=describeLabCurrentStep(d||{});const S=[d.for&&LAB_ORDER_PURPOSES[d.for]&&'ساخت: '+LAB_ORDER_PURPOSES[d.for],d.pon&&d.pon.length&&'پونتیک: '+toothTxt(d.pon),d.type,d.mat,d.meth&&PROSTHESIS_WORKFLOW.METH[d.meth]&&'قالب: '+PROSTHESIS_WORKFLOW.METH[d.meth],d.abut&&'اباتمنت '+d.abut,d.ret,d.shade&&'رنگ '+d.shade,d.sys].filter(Boolean).map(v=>`<span>${esc(v)}</span>`).join('');
  return paused+(d.redo?`<span class="p2redo">اصلاح ${formatNumber(d.redo)}${d.redoFor?' · '+esc(getProsthesisStageLabel(d.redoFor)):''}</span>`:'')+S+(d&&d.wt?`<span>${esc(d.wt)}</span>`:'')+(c?`<span class="l2cur">${esc(c)}</span>`:'')}

function buildLabOrderLogHtml(log){return (log||[]).length?`<ul class="llog">${log.slice(-6).map(g=>`<li class="${g.lab?'lab':''}"><b>${esc(g.st?LAB_STATUS_LABELS[g.st]||g.st:'پیام')}</b>${g.note?' — '+esc(g.note):''}<small>${esc(formatJalaliDateTime(g.at))}${g.by?' · '+esc(g.by):''}</small></li>`).join('')}</ul>`:''}

async function setLabOrderStatus(lid,st,note,btn){if(btn)btn.disabled=true;try{await api('labSet',{lid,st:st||'',note:note||'',by:currentRole==='lab'?'لابراتوار':ROLE_LBL[currentRole]});if(currentRole==='lab')pollLab(true);else{if(currentPatientFile&&!$('pfSheet').hidden)refreshFile();if(!$('viewPros').hidden)loadPros()}toast(st?'وضعیت سفارش: '+(LAB_STATUS_LABELS[st]||st):'پیام ارسال شد.')}catch(e){alertMsg(e.message)}finally{if(btn)btn.disabled=false}}

/* ---------- lab2: lab workflow — departments, steps, workbench, files, returns, printing ---------- */
const labWorkflow={me:null,defs:null,dv:'',all:false,dept:0,q:'',ord:null,ret:null,retF:{from:'',to:''},dseg:'dept',blobs:new Map()};
const LAB_STEP_STATUS_LABELS={pend:'در نوبت',acc:'در دست',done:'انجام شد',skip:'رد شد'},LAB_STEP_STATUS_CLASSES={pend:'',acc:'rev',done:'done',skip:'draft'};
const LAB_FILE_KIND_LABELS={scan:'اسکن / قالب دیجیتال',design:'فایل طرح',photo:'عکس',ophoto:'عکس دستورکار',pphoto:'عکس بیمار',other:'سایر'};
const LAB_RETURN_KIND_LABELS={client_return:'برگشت از کلینیک (اصلاح)',refresh:'برگشت به مرحله در لابراتوار',renew:'شروع دوباره'};
const convertQuadrantToothToFdi=k=>{const q={UR:1,UL:2,LL:3,LR:4}[String(k).slice(0,2)];return q?q+String(k).slice(2):String(k)};
const formatLabOrderNumber=v=>toPersianDigits(String(v||0));
const formatFdiTeeth=t=>(t||[]).map(convertQuadrantToothToFdi).sort().map(formatNumber).join(' ');
const isLabStepFinished=s=>s.st==='done'||s.st==='skip';
const areAllLabStepsFinished=x=>{const s=x.steps||[];return s.length>0&&s.every(isLabStepFinished)};
/* isLabStepAvailable: base + lab6 (only the steps of the same part) */
function isLabStepAvailable(steps,s){if(s&&s.part)steps=(steps||[]).filter(t=>(t.part||'')===s.part);if(s.st!=='pend')return false;for(const t of steps){if(t.idx>=s.idx)continue;if(t.grp>0&&t.grp===s.grp)continue;if(!isLabStepFinished(t))return false}return true}
const isLabStepMine=s=>{const me=labWorkflow.me||{};return !!me.id&&(me.sup||(s.asg?s.asg===me.id:((me.depts||[]).map(Number).includes(Number(s.dept))||(me.free||[]).map(Number).includes(Number(s.dept)))))};
const findLabDepartment=id=>(labWorkflow.defs&&labWorkflow.defs.depts.find(d=>d.id===Number(id)))||{flags:{}};
const formatFileSize=b=>b>=1e6?formatNumber(Math.round(b/1e5)/10)+' مگابایت':formatNumber(Math.max(1,Math.round(b/1e3)))+' کیلوبایت';
const formatElapsedTime=iso=>{if(!iso)return '';const m=Math.max(0,Math.round((Date.now()-Date.parse(iso))/6e4));return m<60?formatNumber(m)+' دقیقه':m<1440?formatNumber(Math.round(m/60))+' ساعت':formatNumber(Math.round(m/1440))+' روز'};
async function loadLabDefinitions(force){if(labWorkflow.defs&&!force&&(!labWorkflow.dv||labWorkflow.defs.v===labWorkflow.dv))return labWorkflow.defs;const j=await api('labDefs',{op:'get'});labWorkflow.defs=j;labWorkflow.dv=j.v;return j}
function buildLabStepDotsHtml(steps){return (steps||[]).length?`<div class="l2dots" aria-hidden="true">${steps.map(s=>`<i class="${s.st}" title="${esc(s.dname+' · '+LAB_STEP_STATUS_LABELS[s.st])}"></i>`).join('')}</div>`:''}
function describeLabCurrentStep(d){const c=d&&d.cur;if(!c||!c.t)return '';return c.all?'همه‌ی مراحل ساخت انجام شد':`مرحله‌ی ${formatNumber(c.n+1>c.t?c.t:c.n+1)} از ${formatNumber(c.t)}${c.d?': '+c.d:''}${c.by?' · در دست '+c.by:''}`}
function buildLabOrderOpenButtonHtml(l){return `<div class="acts" style="margin-top:6px"><button class="btn sm ghost" type="button" data-l2open="${esc(l.id)}">مراحل، فایل‌ها و اسکن${l.no?' · #'+formatLabOrderNumber(l.no):''}</button></div>`}

/* ---------- lab: lateness of steps, what plain staff may not do, orders still to be sent ---------- */
var labStageFilter={stage:'all'};

/* W4: the lateness of a waiting step counts only its own part */
function isLabStepLate(x,s){const f=findLabDepartment(s.dept).flags||{},now=Date.now(),pt=s.part||'';
  if(s.st==='pend'){const lim=(+f.acceptMin||0)*6e4+(+f.acceptDay||0)*864e5;if(!lim)return false;const prev=(x.steps||[]).filter(t=>t.idx<s.idx&&(t.part||'')===pt&&t.done_at&&!(t.grp&&t.grp===s.grp)).map(t=>t.done_at).sort().pop()||(x.data||{}).startAt||x.upd;return prev&&now-Date.parse(prev)>lim}
  if(s.st==='acc'){const lim=(+f.doneMin||0)*6e4+(+f.doneDay||0)*864e5;return !!lim&&s.acc_at&&now-Date.parse(s.acc_at)>lim}return false}
/* A3: actions plain staff cannot do are not shown */
const canEditLabOrders=()=>{const me=labWorkflow.me||{};return isLabSupervisor()||!!me.recep};
function hideLabEditButtons(root){if(!root||canEditLabOrders())return;root.querySelectorAll('[data-l5edit],[data-l6a="renew"],[data-l6a="renewall"],[data-l6a="reproc"],[data-l6a="test"],[data-l6a="finish"]').forEach(b=>b.remove())}

/* ---------- lab8: lab cartable — centers + doctors, boxes, «نظارت», upload, mandatory implant fields, workbench by order, 70×40 label, searchable pickers, process delete, department change ---------- */
var labViewState={evF:{from:'',to:'',user:'',act:'',q:''},boxF:'all',boxQ:'',showHid:0,ss:null,up:[],upT:0};
const normalizeLabSearchText=s=>toEnglishDigits(String(s??'')).replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[‌‏]/g,' ').toLowerCase().trim();
const isLabReceptionOrSupervisor=()=>{const me=labWorkflow.me||{};return isLabSupervisor()||!!me.recep};
