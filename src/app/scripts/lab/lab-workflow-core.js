/* ---------- dental lab ---------- */
const LB={ver:'',items:[],seg:'new',t:null,seen:null};
/* the lines of every order card: paused-prosthesis warning, redo count, teeth and material, impression method, work type and the current lab step */
function labSpecs(d){const paused=labPausedProsthesisBadge(d),c=labCurrentStepText(d||{});const S=[d.for&&LFOR[d.for]&&'ساخت: '+LFOR[d.for],d.pon&&d.pon.length&&'پونتیک: '+toothTxt(d.pon),d.type,d.mat,d.meth&&PR2.METH[d.meth]&&'قالب: '+PR2.METH[d.meth],d.abut&&'اباتمنت '+d.abut,d.ret,d.shade&&'رنگ '+d.shade,d.sys].filter(Boolean).map(v=>`<span>${esc(v)}</span>`).join('');
  return paused+(d.redo?`<span class="p2redo">اصلاح ${fa(d.redo)}${d.redoFor?' · '+esc(pr2Lbl(d.redoFor)):''}</span>`:'')+S+(d&&d.wt?`<span>${esc(d.wt)}</span>`:'')+(c?`<span class="l2cur">${esc(c)}</span>`:'')}

function labLog(log){return (log||[]).length?`<ul class="llog">${log.slice(-6).map(g=>`<li class="${g.lab?'lab':''}"><b>${esc(g.st?LST[g.st]||g.st:'پیام')}</b>${g.note?' — '+esc(g.note):''}<small>${esc(jt(g.at))}${g.by?' · '+esc(g.by):''}</small></li>`).join('')}</ul>`:''}

async function labSet(lid,st,note,btn){if(btn)btn.disabled=true;try{await api('labSet',{lid,st:st||'',note:note||'',by:ROLE==='lab'?'لابراتوار':ROLE_LBL[ROLE]});if(ROLE==='lab')pollLab(true);else{if(PF&&!$('pfSheet').hidden)refreshFile();if(!$('viewPros').hidden)loadPros()}toast(st?'وضعیت سفارش: '+(LST[st]||st):'پیام ارسال شد.')}catch(e){alertMsg(e.message)}finally{if(btn)btn.disabled=false}}

/* ---------- lab2: lab workflow — departments, steps, workbench, files, returns, printing ---------- */
const L2={me:null,defs:null,dv:'',all:false,dept:0,q:'',ord:null,ret:null,retF:{from:'',to:''},dseg:'dept',blobs:new Map()};
const L2_STL={pend:'در نوبت',acc:'در دست',done:'انجام شد',skip:'رد شد'},L2_STC={pend:'',acc:'rev',done:'done',skip:'draft'};
const L2_FKL={scan:'اسکن / قالب دیجیتال',design:'فایل طرح',photo:'عکس',ophoto:'عکس دستورکار',pphoto:'عکس بیمار',other:'سایر'};
const L2_RK={client_return:'برگشت از کلینیک (اصلاح)',refresh:'برگشت به مرحله در لابراتوار',renew:'شروع دوباره'};
const l2Fdi=k=>{const q={UR:1,UL:2,LL:3,LR:4}[String(k).slice(0,2)];return q?q+String(k).slice(2):String(k)};
const l2No=v=>faD(String(v||0));
const l2Teeth=t=>(t||[]).map(l2Fdi).sort().map(fa).join(' ');
const l2Done=s=>s.st==='done'||s.st==='skip';
const l2All=x=>{const s=x.steps||[];return s.length>0&&s.every(l2Done)};
/* isLabStepAvailable: base + lab6 (only the steps of the same part) */
function isLabStepAvailable(steps,s){if(s&&s.part)steps=(steps||[]).filter(t=>(t.part||'')===s.part);if(s.st!=='pend')return false;for(const t of steps){if(t.idx>=s.idx)continue;if(t.grp>0&&t.grp===s.grp)continue;if(!l2Done(t))return false}return true}
const l2Mine=s=>{const me=L2.me||{};return !!me.id&&(me.sup||(s.asg?s.asg===me.id:((me.depts||[]).map(Number).includes(Number(s.dept))||(me.free||[]).map(Number).includes(Number(s.dept)))))};
const l2Dept=id=>(L2.defs&&L2.defs.depts.find(d=>d.id===Number(id)))||{flags:{}};
const l2Size=b=>b>=1e6?fa(Math.round(b/1e5)/10)+' مگابایت':fa(Math.max(1,Math.round(b/1e3)))+' کیلوبایت';
const l2Ago=iso=>{if(!iso)return '';const m=Math.max(0,Math.round((Date.now()-Date.parse(iso))/6e4));return m<60?fa(m)+' دقیقه':m<1440?fa(Math.round(m/60))+' ساعت':fa(Math.round(m/1440))+' روز'};
async function l2Defs(force){if(L2.defs&&!force&&(!L2.dv||L2.defs.v===L2.dv))return L2.defs;const j=await api('labDefs',{op:'get'});L2.defs=j;L2.dv=j.v;return j}
function labStepDotsHtml(steps){return (steps||[]).length?`<div class="l2dots" aria-hidden="true">${steps.map(s=>`<i class="${s.st}" title="${esc(s.dname+' · '+L2_STL[s.st])}"></i>`).join('')}</div>`:''}
function labCurrentStepText(d){const c=d&&d.cur;if(!c||!c.t)return '';return c.all?'همه‌ی مراحل ساخت انجام شد':`مرحله‌ی ${fa(c.n+1>c.t?c.t:c.n+1)} از ${fa(c.t)}${c.d?': '+c.d:''}${c.by?' · در دست '+c.by:''}`}
function labOrderOpenButtonHtml(l){return `<div class="acts" style="margin-top:6px"><button class="btn sm ghost" type="button" data-l2open="${esc(l.id)}">مراحل، فایل‌ها و اسکن${l.no?' · #'+l2No(l.no):''}</button></div>`}

/* ---------- lab: lateness of steps, what plain staff may not do, orders still to be sent ---------- */
var L7={stage:'all'};

/* W4: the lateness of a waiting step counts only its own part */
function isLabStepLate(x,s){const f=l2Dept(s.dept).flags||{},now=Date.now(),pt=s.part||'';
  if(s.st==='pend'){const lim=(+f.acceptMin||0)*6e4+(+f.acceptDay||0)*864e5;if(!lim)return false;const prev=(x.steps||[]).filter(t=>t.idx<s.idx&&(t.part||'')===pt&&t.done_at&&!(t.grp&&t.grp===s.grp)).map(t=>t.done_at).sort().pop()||(x.data||{}).startAt||x.upd;return prev&&now-Date.parse(prev)>lim}
  if(s.st==='acc'){const lim=(+f.doneMin||0)*6e4+(+f.doneDay||0)*864e5;return !!lim&&s.acc_at&&now-Date.parse(s.acc_at)>lim}return false}
/* A3: actions plain staff cannot do are not shown */
const l7Rec=()=>{const me=L2.me||{};return l5Sup()||!!me.recep};
function hideLabEditButtons(root){if(!root||l7Rec())return;root.querySelectorAll('[data-l5edit],[data-l6a="renew"],[data-l6a="renewall"],[data-l6a="reproc"],[data-l6a="test"],[data-l6a="finish"]').forEach(b=>b.remove())}

/* ---------- lab8: lab cartable — centers + doctors, boxes, «نظارت», upload, mandatory implant fields, workbench by order, 70×40 label, searchable pickers, process delete, department change ---------- */
var L8={evF:{from:'',to:'',user:'',act:'',q:''},boxF:'all',boxQ:'',showHid:0,ss:null,up:[],upT:0};
const l8N=s=>toEn(String(s??'')).replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[‌‏]/g,' ').toLowerCase().trim();
const l8Rec=()=>{const me=L2.me||{};return l5Sup()||!!me.recep};
