const INV3S={chart:1,cons:1,ast:1,kit:1,gen:1};
const I3RD={list:1,consign:1,assets:1,assetLog:1,kits:1,kitlog:1,gen:1,chart:1,loans:1}; /* the other operations write: each carries a sendId, so a repeated send is recorded once */
const i3=(op,o={})=>api('inv3',Object.assign({op},I3RD[op]?{}:{sendId:uuid()},o));
const i3W=()=>ROLE==='inventory';
const I3ST={ok:'سالم / در حال استفاده',repair:'در تعمیر',broken:'خراب',retired:'از رده خارج',sold:'فروخته شده'};
async function inv3Render(B){B.innerHTML='<div class="empty">در حال بارگذاری…</div>';try{await ({chart:i3Chart,cons:i3Cons,ast:i3Assets,kit:i3Kits,gen:i3Gen}[INV.seg])(B)}catch(e){B.innerHTML=`<div class="empty">${esc(e.message)}</div>`}}
/* نمودار: هر برند × سایز — موجود، مصرف دوره، نیاز */
async function i3Chart(B){const days=INV.i3days||90;const j=await i3('chart',{days,cover:60});const G={};j.rows.forEach(r=>(G[r.b]=G[r.b]||[]).push(r));
  const mx=Math.max(1,...j.rows.map(r=>Math.max(r.qty,r.used,r.need)));
  B.innerHTML=`<p class="note">برای هر برند و سایز: <span class="i3lg q">موجود لحظه‌ای</span> · <span class="i3lg u">مصرف ${fa(j.days)} روز اخیر</span> · <span class="i3lg n">نیاز برای سفارش</span> (تا ${fa(j.cover)} روز پوشش، دست‌کم حداقل موجودی). ${INV.price?'':''}</p>
   <div class="chips">${[30,90,180,365].map(d=>`<button type="button" class="chip" data-i3days="${d}" aria-pressed="${d===days}">${fa(d)} روز</button>`).join('')}</div>
   ${Object.keys(G).sort((a,b)=>a.localeCompare(b,'fa')).map(b=>{const R=G[b].sort((x,y)=>(Number(x.d)||0)-(Number(y.d)||0)||(Number(x.l)||0)-(Number(y.l)||0));const tot=R.reduce((a,r)=>({q:a.q+r.qty,u:a.u+r.used,n:a.n+r.need}),{q:0,u:0,n:0});
     return `<section class="card i3c"><h3>${esc(b)} <small class="note">موجود ${fa(tot.q)} · مصرف ${fa(tot.u)} · نیاز ${fa(tot.n)}</small></h3><div class="i3bars">${R.map(r=>`<div class="i3b${r.need?' need':''}${!r.qty?' out':''}"><div class="i3bl"><span class="i3bar q" style="height:${Math.round(r.qty/mx*100)}%" title="موجود ${fa(r.qty)}"></span><span class="i3bar u" style="height:${Math.round(r.used/mx*100)}%" title="مصرف ${fa(r.used)}"></span><span class="i3bar n" style="height:${Math.round(r.need/mx*100)}%" title="نیاز ${fa(r.need)}"></span></div><b>${esc(r.size)}</b><small>${fa(r.qty)} / ${fa(r.used)} / ${fa(r.need)}</small>${r.cq?`<small class="note">امانی ${fa(r.cq)}</small>`:''}</div>`).join('')}</div></section>`}).join('')||'<div class="empty">فیکسچری ثبت نشده.</div>'}`}
/* مصرفی عمومی */
async function i3Gen(B){const j=await i3('gen');const w=i3W();
  B.innerHTML=`<p class="note">اقلام مصرفی غیرتخصصی (دستکش، ماسک، دستمال، گان، مواد شوینده…). ورود با قیمت از «+ ورود کالا» یا این‌جا؛ خروج روزانه با «خروج». در گزارش‌ها گروه «غیرتخصصی».</p>
   ${w?'<div class="btns"><button class="btn" type="button" id="i3GenNew">+ قلم عمومی جدید</button></div>':''}
   <section class="card">${FT('i3gT','مصرفی عمومی',[{k:'name',l:'قلم'},{k:'unit',l:'واحد'},{k:'qty',l:'موجودی',t:'n'},{k:'min',l:'حداقل',t:'n'}].concat(INV.price?[{k:'avg',l:'بهای واحد',t:'m'},{k:'val',l:'ارزش',t:'m',v:r=>r.avg?Math.round(r.avg*Math.max(0,r.qty||0)):0}]:[]),j.rows,{sum:INV.price?['qty','val']:['qty'],act:w?r=>`<button type="button" class="btn sm ghost" data-i3gmv="in" data-id="${esc(r.id)}">ورود</button> <button type="button" class="btn sm ghost" data-i3gmv="out" data-id="${esc(r.id)}">خروج</button>`:undefined,rc:r=>r.qty<=0?'late':r.min&&r.qty<r.min?'warn':'',empty:'قلم عمومی ثبت نشده.'})}</section>`}
