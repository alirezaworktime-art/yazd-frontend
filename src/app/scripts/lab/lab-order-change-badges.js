/* notices: new files and changed tooth counts */
function showLabNewFileNotices(){if(ROLE!=='lab')return;let S=L5.seenNf;if(!S){try{S=JSON.parse(localStorage.getItem('l5nf')||'null')}catch(e){S=null}
    if(!S){S={};LB.items.forEach(x=>S[x.id]=x.nf||0);try{localStorage.setItem('l5nf',JSON.stringify(S))}catch(e){}}L5.seenNf=S}
  const fresh=[];LB.items.forEach(x=>{if(S[x.id]===undefined){S[x.id]=x.nf||0;return}const k=x.id+':'+(x.nf||0),c=(x.data||{}).cntChange;
    if((x.nf||0)>S[x.id]&&!L5.notified[k]){L5.notified[k]=1;fresh.push(`فایل تازه برای #${l2No(x.no)} ${x.name}`)}
    if(c&&!c.seen&&!L5.notified[x.id+':c'+c.at]){L5.notified[x.id+':c'+c.at]=1;fresh.push(`تعداد دندان #${l2No(x.no)} ${x.name}: ${fa(c.from)} ← ${fa(c.to)}`)}});
  if(fresh.length){try{beep()}catch(e){}toast(fresh.slice(0,2).join(' · ')+(fresh.length>2?` (+${fa(fresh.length-2)})`:''))}}
/* the badges of one order: paused prosthesis, new files and changes, a note for the lab, returned order */
function labOrderChangeBadges(x){let h=labOrderEditBadges(x);
  try{h+=labStageNotesBadge(x)}catch(e){}
  try{h=labPausedProsthesisBadge(x&&x.data)+h}catch(e){}
  try{h+=labReturnedOrderBadge(x)}catch(e){}return h}
function labOrderEditBadges(x){const S=L5.seenNf||{},d=x.data||{},c=d.cntChange,nf=(x.nf||0)-(S[x.id]??(x.nf||0));
  return (nf>0?`<span class="l5bd">فایل تازه +${fa(nf)}</span>`:'')+(c&&!c.seen?`<span class="l5bd warn">تعداد دندان: ${fa(c.from)} ← ${fa(c.to)}</span>`:'')+((Number(d.edits)||0)>0?`<span class="l5bd soft">ویرایش‌شده</span>`:'')}

function markLabOrderSeen(lid){const x=LB.items.find(i=>i.id===lid);if(L5.seenNf&&x){L5.seenNf[lid]=x.nf||0;try{localStorage.setItem('l5nf',JSON.stringify(L5.seenNf))}catch(e){}}
  const c=x&&(x.data||{}).cntChange;if(c&&!c.seen){c.seen=1;api('lab5',{op:'seen',lid}).catch(()=>{})}}

/* ---------- m23 (owner, 2026-11-13): lab ↔ prosthesis — paused-prosthesis warning on lab orders, «اصلاح» before the lab starts is an edit, past delivery date and same-day impression ask first ---------- */
function labPausedProsthesisBadge(d){const z=d&&d.pz;if(!z)return '';return `<span class="m23pz" title="${esc(z.note||'')}">پروتز بیمار متوقف است${z.stop?' — بیمار ادامه نمی‌دهد':z.until?' · تماس دوباره '+esc(jDay(z.until)):''}</span>`}
