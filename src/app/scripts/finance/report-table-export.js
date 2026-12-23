/* ---------- p6: accounting panel (accountant role) ---------- */
/* every table on the panel is drawn with FT(), which keeps its data for Excel and print */
const FTD={};
const FMON=['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند'];
const nf=v=>{const n=Math.round(Number(v)||0);return n<0?'('+fa(-n)+')':fa(n)};
function ftCell(c,r){const v=c.v?c.v(r):r[c.k];if(c.t==='m')return v===''||v==null?'':nf(v);if(c.t==='d')return v?jDay(String(v).slice(0,10)):'';if(c.t==='n')return v===''||v==null?'':fa(v);if(c.t==='p')return v===''||v==null?'':i2P(v);return v??''}
function ftExp(c,r){const v=c.v?c.v(r):r[c.k];if(c.t==='m'||c.t==='n'||c.t==='p')return v===''||v==null?'':Number(v)||0;if(c.t==='d')return v?toEn(jDay(String(v).slice(0,10))):'';return c.x?c.x(r):String(v??'').replace(/<[^>]*>/g,'')}
function FT(id,title,cols,rows,o={}){FTD[id]={title,cols,rows,sub:o.sub||'',sum:o.sum||[],land:o.land};const cap=o.cap||400,R=rows.slice(0,cap);
  const sums=(o.sum||[]).length?cols.map(c=>o.sum.includes(c.k)?rows.reduce((a,r)=>a+(Number(c.v?c.v(r):r[c.k])||0),0):null):null;
  return `<div class="ftw" data-ft="${id}"><div class="fth"><b>${esc(title)}</b>${o.sub?`<small class="note">${esc(o.sub)}</small>`:''}<span class="ftn">${fa(rows.length)} ردیف</span><span class="ftx"><button type="button" class="btn sm ghost" data-fx="x:${id}">⬇ اکسل</button><button type="button" class="btn sm ghost" data-fx="p:${id}">🖨 چاپ / PDF</button></span></div>
    <div class="ftsc"><table class="tbl ftbl"><thead><tr>${cols.map(c=>`<th${c.t==='m'||c.t==='n'?' class="num"':''}>${esc(c.l)}</th>`).join('')}${o.act?'<th></th>':''}</tr></thead><tbody>${R.length?R.map((r,i)=>`<tr${o.rc?` class="${o.rc(r)}"`:''}>${cols.map(c=>`<td${c.t==='m'||c.t==='n'?' class="num"':''}>${c.f?c.f(r):esc(ftCell(c,r))}</td>`).join('')}${o.act?`<td class="acts">${o.act(r,i)}</td>`:''}</tr>`).join(''):`<tr><td colspan="${cols.length+(o.act?1:0)}" class="empty"><span>${esc(o.empty||'موردی نیست.')}</span></td></tr>`}</tbody>
    ${sums?`<tfoot><tr>${cols.map((c,i)=>`<td${sums[i]!==null?' class="num"':''}>${i===0?'جمع':sums[i]!==null?nf(sums[i]):''}</td>`).join('')}${o.act?'<td></td>':''}</tr></tfoot>`:''}</table></div>${rows.length>cap?`<p class="note">${fa(cap)} ردیف از ${fa(rows.length)} نمایش داده شد؛ خروجی اکسل و چاپ همه را دارد.</p>`:''}</div>`}
function ftSheet(id){const d=FTD[id];if(!d)return null;const sums=d.sum.length?d.cols.map((c,i)=>i===0?'جمع':d.sum.includes(c.k)?d.rows.reduce((a,r)=>a+(Number(c.v?c.v(r):r[c.k])||0),0):''):null;
  return {name:d.title,title:d.title+(SET.clinic?' — '+SET.clinic:''),sub:[d.sub,'مبالغ به تومان','تهیه: '+(USERNAME||ROLE_LBL[ROLE]||'')+' · '+toEn(jalali(new Date()).slash)].filter(Boolean).join(' · '),head:d.cols.map(c=>c.l),rows:d.rows.map(r=>d.cols.map(c=>ftExp(c,r))),foot:sums}}
/* the printed table(s) of one FT table: a table wider than the paper (W px) wraps its headings; when that is not enough it is printed in parts, each part
   with the row number, date, file number and name again, so no column falls off the paper */
function ftPrintParts(d,W,sums){const cx=document.createElement('canvas').getContext('2d'),M={},all=d.cols.map((_,i)=>i),P=13;
  const w=(t,b)=>{t=String(t??'');const k=(b?'b':'')+t;if(M[k]===undefined)M[k]=t?Math.max(...['Vazirmatn,Tahoma,sans-serif','Tahoma,sans-serif'].map(f=>{cx.font=(b?'bold ':'')+'10.5px '+f;return cx.measureText(t).width}))*1.03:0;return M[k]};
  const word=(t,b)=>String(t??'').split(/\s+/).reduce((a,x)=>Math.max(a,w(x.slice(0,30),b)),0); /* a longer one is broken (td.lw) */
  const C=d.cols.map((c,i)=>{const num=c.t==='m'||c.t==='n';let body=word(c.l,1),txt=0;d.rows.forEach(r=>{const t=ftCell(c,r);if(num)body=Math.max(body,w(t));else{body=Math.max(body,word(t));txt=Math.max(txt,Math.min(w(t),110))}});
    if(sums)body=Math.max(body,w(i===0?'جمع':sums[i]!==null?nf(sums[i]):'',1));return {full:Math.max(body,num?w(c.l,1):0)+P,min:body+P,fit:Math.max(body,txt)+P}});
  const sum=(L,k)=>L.reduce((a,i)=>a+C[i][k],0);if(sum(all,'full')<=W)return [{cols:all}];if(sum(all,'min')<=W)return [{cols:all,wrap:1}];
  let id=all.filter(i=>i===0||/^(day|file|name)$/.test(d.cols[i].k));if(sum(id,'fit')>W/2)id=[0];const base=w(fa(d.rows.length))+w('ردیف',1)+P+sum(id,'fit'),out=[];let cur=[],x=base;
  all.filter(i=>!id.includes(i)).forEach(i=>{if(cur.length&&x+C[i].fit>W){out.push(cur);cur=[];x=base}cur.push(i);x+=C[i].fit});out.push(cur);
  return out.map(L=>({cols:id.concat(L).sort((a,b)=>a-b),wrap:1,no:1}))}
function ftPrintDoc(ids,title){const T=ids.map(id=>FTD[id]).filter(Boolean);const land=T.some(d=>d.land||d.cols.length>7);
  return `<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><title>${esc(title||T[0].title)}</title><style>@page{size:A4 ${land?'landscape':'portrait'};margin:10mm}body{font-family:Vazirmatn,Tahoma,sans-serif;color:#111;font-size:10.5px}
  .hd{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid #0a7680;padding-bottom:6px;margin-bottom:8px}.hd b{font-size:15px;color:#0a7680}h2{font-size:13px;margin:14px 0 4px}small{color:#555}
  table{width:100%;border-collapse:collapse;page-break-inside:auto}tr{page-break-inside:avoid}th,td{border:1px solid #bbb;padding:3px 5px;text-align:right;vertical-align:top}th{background:#e6f1f1}td.num,th.num{text-align:left;font-variant-numeric:tabular-nums;white-space:nowrap}tfoot td{font-weight:700;background:#f3f3f3}table.wr th{white-space:normal}td.lw{overflow-wrap:anywhere}h2{break-after:avoid}
  .sg{display:flex;justify-content:space-around;margin-top:30px}.sg div{border-top:1px solid #999;padding-top:4px;min-width:140px;text-align:center}</style></head><body>
  <div class="hd"><div><b>${esc(SET.clinic||'')}</b><br><small>${esc(title||T[0].title)}</small></div><div><small>تاریخ چاپ: ${esc(jalali(new Date()).slash)}<br>تهیه‌کننده: ${esc(USERNAME||ROLE_LBL[ROLE]||'')}</small></div></div>
  ${T.map(d=>{const sums=d.sum.length?d.cols.map(c=>d.sum.includes(c.k)?d.rows.reduce((a,r)=>a+(Number(c.v?c.v(r):r[c.k])||0),0):null):null;
    return ftPrintParts(d,land?1040:710,sums).map((p,n,A)=>{const L=p.cols.map(i=>[d.cols[i],i]);
      return `<h2>${esc(d.title)} ${d.sub?`<small>${esc(d.sub)}</small>`:''}${A.length>1?` <small>· بخش ${fa(n+1)} از ${fa(A.length)}</small>`:''}</h2><table${p.wrap?' class="wr"':''}><thead><tr>${p.no?'<th>ردیف</th>':''}${L.map(([c])=>`<th${c.t==='m'||c.t==='n'?' class="num"':''}>${esc(c.l)}</th>`).join('')}</tr></thead><tbody>${d.rows.map((r,k)=>`<tr>${p.no?`<td>${fa(k+1)}</td>`:''}${L.map(([c])=>`<td${c.t==='m'||c.t==='n'?' class="num"':/\S{31}/.test(ftCell(c,r))?' class="lw"':''}>${esc(ftCell(c,r))}</td>`).join('')}</tr>`).join('')}</tbody>${sums&&(!p.no||L.some(([,i])=>sums[i]!==null))?`<tfoot><tr>${p.no?'<td></td>':''}${L.map(([c,i])=>`<td class="num">${i===0?'جمع':sums[i]!==null?nf(sums[i]):''}</td>`).join('')}</tr></tfoot>`:''}</table>`}).join('')}).join('')}
  <p><small>مبالغ به تومان؛ اعداد داخل پرانتز منفی است.</small></p><div class="sg"><div>تهیه‌کننده</div><div>حسابدار</div><div>مدیر</div></div></body></html>`}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-fx]');if(!t)return;const [k,id]=t.dataset.fx.split(':');
  if(k==='x'){const ids=id.split(','),S=ids.map(ftSheet).filter(Boolean);if(S.length)xlsx(S,(FTD[ids[0]]||{}).title||'report');return}
  if(k==='p'){const ids=id.split(',');printHTML(ftPrintDoc(ids))}});
