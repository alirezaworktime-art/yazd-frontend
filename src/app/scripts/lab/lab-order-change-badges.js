/* notices: new files and changed tooth counts */
function showLabNewFileNotices(){if(currentRole!=='lab')return;let S=labOrSessionState.seenNf;if(!S){try{S=JSON.parse(localStorage.getItem('l5nf')||'null')}catch(e){S=null}
    if(!S){S={};labBoard.items.forEach(x=>S[x.id]=x.nf||0);try{localStorage.setItem('l5nf',JSON.stringify(S))}catch(e){}}labOrSessionState.seenNf=S}
  const fresh=[];labBoard.items.forEach(x=>{if(S[x.id]===undefined){S[x.id]=x.nf||0;return}const k=x.id+':'+(x.nf||0),c=(x.data||{}).cntChange;
    if((x.nf||0)>S[x.id]&&!labOrSessionState.notified[k]){labOrSessionState.notified[k]=1;fresh.push(`فایل تازه برای #${formatLabOrderNumber(x.no)} ${x.name}`)}
    if(c&&!c.seen&&!labOrSessionState.notified[x.id+':c'+c.at]){labOrSessionState.notified[x.id+':c'+c.at]=1;fresh.push(`تعداد دندان #${formatLabOrderNumber(x.no)} ${x.name}: ${formatNumber(c.from)} ← ${formatNumber(c.to)}`)}});
  if(fresh.length){try{playBeep()}catch(e){}toast(fresh.slice(0,2).join(' · ')+(fresh.length>2?` (+${formatNumber(fresh.length-2)})`:''))}}
/* the badges of one order: paused prosthesis, new files and changes, a note for the lab, returned order */
function buildLabOrderBadgesHtml(x){let h=buildLabOrderEditBadgesHtml(x);
  try{h+=labStageNotesBadge(x)}catch(e){}
  try{h=buildPausedProsthesisBadge(x&&x.data)+h}catch(e){}
  try{h+=buildReturnedOrderBadge(x)}catch(e){}return h}
function buildLabOrderEditBadgesHtml(x){const S=labOrSessionState.seenNf||{},d=x.data||{},c=d.cntChange,nf=(x.nf||0)-(S[x.id]??(x.nf||0));
  return (nf>0?`<span class="l5bd">فایل تازه +${formatNumber(nf)}</span>`:'')+(c&&!c.seen?`<span class="l5bd warn">تعداد دندان: ${formatNumber(c.from)} ← ${formatNumber(c.to)}</span>`:'')+((Number(d.edits)||0)>0?`<span class="l5bd soft">ویرایش‌شده</span>`:'')}

function markLabOrderSeen(lid){const x=labBoard.items.find(i=>i.id===lid);if(labOrSessionState.seenNf&&x){labOrSessionState.seenNf[lid]=x.nf||0;try{localStorage.setItem('l5nf',JSON.stringify(labOrSessionState.seenNf))}catch(e){}}
  const c=x&&(x.data||{}).cntChange;if(c&&!c.seen){c.seen=1;api('lab5',{op:'seen',lid}).catch(()=>{})}}

/* ---------- m23 (owner, 2026-11-13): lab ↔ prosthesis — paused-prosthesis warning on lab orders, «اصلاح» before the lab starts is an edit, past delivery date and same-day impression ask first ---------- */
function buildPausedProsthesisBadge(d){const z=d&&d.pz;if(!z)return '';return `<span class="m23pz" title="${esc(z.note||'')}">پروتز بیمار متوقف است${z.stop?' — بیمار ادامه نمی‌دهد':z.until?' · تماس دوباره '+esc(formatJalaliDay(z.until)):''}</span>`}
