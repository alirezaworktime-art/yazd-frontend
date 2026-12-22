/* ---------- dental lab ---------- */
const LB={ver:'',items:[],seg:'new',t:null,seen:null};
/* the lines of every order card: paused-prosthesis warning, redo count, teeth and material, impression method, work type and the current lab step */
function labSpecs(d){const paused=labPausedProsthesisBadge(d),c=labCurrentStepText(d||{});const S=[d.for&&LFOR[d.for]&&'ساخت: '+LFOR[d.for],d.pon&&d.pon.length&&'پونتیک: '+toothTxt(d.pon),d.type,d.mat,d.meth&&PR2.METH[d.meth]&&'قالب: '+PR2.METH[d.meth],d.abut&&'اباتمنت '+d.abut,d.ret,d.shade&&'رنگ '+d.shade,d.sys].filter(Boolean).map(v=>`<span>${esc(v)}</span>`).join('');
  return paused+(d.redo?`<span class="p2redo">اصلاح ${fa(d.redo)}${d.redoFor?' · '+esc(pr2Lbl(d.redoFor)):''}</span>`:'')+S+(d&&d.wt?`<span>${esc(d.wt)}</span>`:'')+(c?`<span class="l2cur">${esc(c)}</span>`:'')}

function labLog(log){return (log||[]).length?`<ul class="llog">${log.slice(-6).map(g=>`<li class="${g.lab?'lab':''}"><b>${esc(g.st?LST[g.st]||g.st:'پیام')}</b>${g.note?' — '+esc(g.note):''}<small>${esc(jt(g.at))}${g.by?' · '+esc(g.by):''}</small></li>`).join('')}</ul>`:''}

async function labSet(lid,st,note,btn){if(btn)btn.disabled=true;try{await api('labSet',{lid,st:st||'',note:note||'',by:ROLE==='lab'?'لابراتوار':ROLE_LBL[ROLE]});if(ROLE==='lab')pollLab(true);else{if(PF&&!$('pfSheet').hidden)refreshFile();if(!$('viewPros').hidden)loadPros()}toast(st?'وضعیت سفارش: '+(LST[st]||st):'پیام ارسال شد.')}catch(e){alertMsg(e.message)}finally{if(btn)btn.disabled=false}}
