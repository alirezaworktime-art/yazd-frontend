/* audit2 money W1 (owner): every line of a person's form is linked to one recorded work of the day (wk) or to none («بدون کار»). The list shows what is
   free of each work (its quantity less what other live forms and this form hold); removing a linked line asks whether the work is free on purpose or
   goes back to the automatic invoice. The server checks every link again. */
const fiL=t=>String(t??'').replace(/\d+/g,(m,o,x)=>/[A-Za-z]$/.test(x.slice(0,o))?m:faD(m));/* Persian digits; a tooth code (UR6) stays as the chart writes it */
const fiJ=(s,d)=>{try{const x=typeof s==='string'?JSON.parse(s):s;return x||d}catch(e){return d}};
const fiW=k=>((FIN.inv&&FIN.inv.works)||[]).find(w=>w.wk===k);
/* audit2 money W9 (fa1-d) + W10: a line linked to a work takes units of it — the units the server hands this form (finance/044 wkuAssign): every
   live form keeps the units it bills (w.wku[].h), then the forms in their order (no; a new form after the others) and their free marks take the units
   nobody keeps, lowest number first, then new units; this form's lines of the work take its units in turn. A unit the ledger recorded (same payee and
   service / work code) is shown with its recorded amount and share, the others with today's tariff and share — exactly what the server (wkuForm)
   saves for a line without a typed price; null: nothing recorded applies. W11: every linked LINE is its own holder (form id + «#» + its key wkl, which
   the page sends back on every save; a new line «@» + its row until the server gives it a key) — a line keeps its own units when another line of the
   same work is removed or marked free (wkHeld[].l: the holder of another form's line) */
const fiNil=x=>x===undefined||x===null||x==='';
const fiAsg=(U,H)=>{const N=Object.keys(U).map(Number).filter(n=>n>=1).sort((a,b)=>(U[a].o?1:0)-(U[b].o?1:0)||(!U[a].t||!U[b].t?a-b:(Number(U[a].a)||0)-(Number(U[b].a)||0)||(Number(U[a].f)||0)-(Number(U[b].f)||0)||(String(U[a].t)<String(U[b].t)?-1:String(U[a].t)>String(U[b].t)?1:a-b)))/* W20: the units on a tooth the work still does first (wkuAssign); W23: then by recorded amount, share and tooth (wkOrd), never by number alone */,A={},us=new Set(),iv=FIN.inv,rs=u=>!!u&&!!u.v&&(u.vf!==iv.id||iv.lines.some(x=>x&&x.wk===u.vk&&Number(x.qty)>0))/* audit2 money W27: a reserved unit is never kept by a line either (wkuAssign) — a line saved before the cover arose gives it up */,B={}/* audit2 money W27: a line owns its own units — not a replacement (x) while the unit it stands in for exists, but that unit (wkOwn) */,rx=(u,n)=>!!u&&!!u.x&&String(u.h||'')===u.x.h&&!!U[u.x.n]&&Number(u.x.n)!==Number(n),wo=(n,h)=>(String(U[n].h||'')===h&&!(rx(U[n],n)&&U[n].x.h===h))||!!(B[h]&&B[h].has(Number(n))),own=(x,h)=>{if(!x.keep||!h)return;for(const n of N){if(A[x.h].length>=x.d)break;if(!us.has(n)&&!rs(U[n])&&wo(n,h)){A[x.h].push(n);us.add(n)}}};N.forEach(n=>{const u=U[n];if(rx(u,n))(B[u.x.h]=B[u.x.h]||new Set()).add(Number(u.x.n))});H.forEach(x=>{A[x.h]=A[x.h]||[];own(x,x.h)});H.forEach(x=>own(x,x.f));
  /* audit2 money W26: a unit the cover reserves (v — its tooth is what a form's held unit of the same person stands for) is never taken as free (the server's wkuAssign reserves it first); only the form that holds that unit, once it no longer links that work, frees it */
  const pool=N.filter(n=>!us.has(n)&&!rs(U[n]));H.forEach(x=>{while(A[x.h].length<x.d&&pool.length)A[x.h].push(pool.shift())});let nx=N.reduce((m,n)=>Math.max(m,n),0)+1;H.forEach(x=>{while(A[x.h].length<x.d)A[x.h].push(nx++);A[x.h].sort((a,b)=>a-b)});return A};
/* whose share a line pays: a clinic-income line's doctor (sp), else its payee — as the server's finInvCalc */
const fiShP=l=>{const p=((FIN.cat||{}).payees||[]).find(x=>x.id===l.payee);return l.sp&&(!p||p.kind==='clinic')?l.sp:l.payee};
const fiUA=(l,i,tar,fee)=>{const v=FIN.inv,w=l&&l.wk?fiW(l.wk):null,q=Math.round(Number(l&&l.qty)||0);if(!w||!l.svc||/^svpk/.test(l.svc)||q<=0)return null;const WU=Array.isArray(w.wku)?w.wku:[];
  const k=l.wk,me=v.id||'\u0001new',rq=x=>Math.round(Number(x)||0),Rm={},No={},Lm={},L=[],hl=(x,j)=>me+'#'+(x&&x.wkl?x.wkl:'@'+j),lk=x=>x&&x.wk===k&&x.svc&&Number(x.qty)>0,add=(h,f,d,no)=>{if(!Lm[h]){Lm[h]={h,f,d:0,keep:1,no};L.push(Lm[h])}Lm[h].d+=d};
  (v.wkHeld||[]).forEach(z=>{if(z.wk!==k||z.inv===v.id||z.cov)return;No[z.inv]=Number(z.no)||0;if(z.fr)Rm[z.inv]=(Rm[z.inv]||0)+rq(z.qty);else add(z.l||z.inv,z.inv,rq(z.qty),No[z.inv])});
  v.lines.forEach((x,j)=>{if(lk(x))add(hl(x,j),me,rq(x.qty),v.id?Number(v.no)||0:Infinity)});L.sort((a,b)=>a.no-b.no);
  const mh=hl(l,i),o=v.lines.reduce((a,x,j)=>a+(j<i&&lk(x)&&hl(x,j)===mh?rq(x.qty):0),0),fm=(v.fr||[]).filter(z=>z.wk===k).reduce((a,z)=>a+rq(z.qty),0);
  const H=L.filter(x=>x.d>0).concat(Object.keys(Rm).map(h=>({h:'f:'+h,d:Rm[h],keep:1,no:No[h]})).sort((a,b)=>a.no-b.no),fm?[{h:'f:'+me,d:fm,keep:1}]:[]);
  /* audit2 money W17 (D1): a unit THIS form held on a tooth its work no longer does follows that tooth to this work once the form releases it (its line
     relinked here, or its free mark taken off) — at its recorded amount and the share it will take (wkf), exactly as the server saves it */
  /* audit2 money W18 (verifier round 17, Q1) / W20: released also when the line keeps FEWER units than it held — a holder keeps its own units up to its
     quantity in the server's order (wkf hu: the units on a tooth its work still does first, then number order); a held unit on a gone tooth beyond that
     goes itself and follows its tooth with its own recorded amount and share; a kept one stays with the form (W20: no swap) — exactly as the server saves it */
  const dOf=u=>/^f:/.test(String(u.h))?(v.fr||[]).reduce((a,z)=>a+(z&&z.wk===u.k?rq(z.qty):0),0):v.lines.reduce((a,x,j)=>a+(x&&x.wk===u.k&&x.svc&&Number(x.qty)>0&&hl(x,j)===u.h?rq(x.qty):0),0);
  const fol=u=>{const d=dOf(u),HU=Array.isArray(u.hu)?u.hu:null,i=HU?HU.findIndex(x=>x.n===u.n):-1;if(!HU||i<0)return d<=0?u:null;return i>=d?u:null};
  const WF=v.id?(Array.isArray(w.wkf)?w.wkf:[]).filter(u=>u&&u.inv===v.id).map(fol).filter(Boolean):[];
  if(!WU.length&&!WF.length)return null;
  const U={};WU.forEach(u=>{U[u.n]=u});let mx=WU.reduce((a,u)=>Math.max(a,Number(u.n)||0),0);WF.forEach(u=>{mx++;U[mx]=Object.assign({},u,{n:mx,h:'a'})});const ns=(fiAsg(U,H)[mh]||[]).slice(o,o+q),ft=fee(l.svc,fiShP(l)),P=[];let m=0,a=0,f=0;
  /* W17 (wkuOn): a recorded unit keeps its amount whoever the line pays; the share is its recorded one for that person (g), else today's */
  ns.forEach(n=>{const u=U[n];if(u&&(u.s===l.svc||(w.wkc&&u.c===w.wkc&&(l.svc===w.svc||l.svc===w.wkns)))){m++;a+=Number(u.a)||0;f+=u.z?ft:u.p===l.payee?Number(u.f)||0:u.g&&u.g[l.payee]!==undefined?Number(u.g[l.payee])||0:ft;P.push(Number(u.a)||0)}else{a+=tar;f+=ft;P.push(tar)}});
  return m?{a,f,p:P.every(x=>x===P[0])?P[0]:Math.round(a/q)}:null};
const fiFree=(k,skip)=>{const v=FIN.inv,w=fiW(k);if(!w)return 0;const o=(v.wkHeld||[]).filter(z=>z.wk===k&&z.inv!==v.id).reduce((a,z)=>a+(Number(z.qty)||0),0),m=v.lines.reduce((a,l,i)=>a+(i!==skip&&l.wk===k?Number(l.qty)||0:0),0)+(v.fr||[]).filter(z=>z.wk===k).reduce((a,z)=>a+(Number(z.qty)||0),0);return Math.max(0,(Number(w.qty)||0)-o-m)};
function fiWkSel(l,i){const v=FIN.inv;if(!v||!v.wkOn)return '';const cur=l.wk?fiW(l.wk):null,gone=!!l.wk&&!cur,f=cur?fiFree(l.wk,i):0,over=cur&&(Number(l.qty)||0)>f;
  return `<label class="fiwk${gone||over?' bad':''}"><span>کار</span><select data-fil="wk" data-i="${i}" aria-label="کار انجام‌شده‌ی این ردیف"><option value="">بدون کار (خدمت اضافه)</option>${gone?`<option value="${esc(l.wk)}" selected>دیگر نیست · ${esc(fiL(l.wkn||l.wk))}</option>`:''}${(v.works||[]).map(w=>{const g=fiFree(w.wk,i);return `<option value="${esc(w.wk)}"${w.wk===l.wk?' selected':''}${w.wk!==l.wk&&g<=0?' disabled':''}>آزاد ${fa(g)} · ${esc(fiL(w.wkn||w.name||''))}</option>`}).join('')}</select></label>${gone?'<small class="fiwkm">این کار دیگر در کارهای ثبت‌شده‌ی این روز نیست؛ کار درست را انتخاب کنید یا «بدون کار».</small>':''}${over?`<small class="fiwkm">تعداد این ردیف بیشتر از آزادِ این کار (${fa(f)}) است.</small>`:''}`}
function fiWkTop(){const v=FIN.inv;if(!v||!v.wkOn)return '';const W=(v.wkw||[]).slice(),fg=(v.fr||[]).filter(z=>!fiW(z.wk));fg.forEach(z=>W.push('«'+(z.wkn||z.wk)+'» (رایگان) دیگر در کارهای ثبت‌شده‌ی این روز نیست'));
  /* audit2 money W7: a work of the day without a service row is on no invoice — always named here */
  /* audit2 money W20 (P6): this form's line still bills a work's OLD service (the work's service / brand changed in the session) */
  (v.wkSvcW||[]).forEach(z=>{if(v.id&&z.inv===v.id&&!W.includes(z.t))W.push(z.t)});
  (v.wkMiss||[]).forEach(m=>{const t='«'+(m.wkn||m.wk)+'»';if(!W.some(x=>String(x).includes(t)))W.push(t+': خدمتِ این کار در فهرست خدمات پیدا نشد؛ روی هیچ صورتحسابی نیامد — خدمت را در فهرست خدمات درست کنید یا کار را دستی ثبت کنید')});
  return (W.length?`<div class="msg err fiwkw" role="alert"><b>هشدار حسابداری:</b><ul>${W.map(t=>`<li>${esc(fiL(t))}</li>`).join('')}</ul></div>`:'')+'<p class="note">هر ردیف به یکی از کارهای ثبت‌شده‌ی این روز وصل است (ستون «کار»)؛ ردیفی که به کاری وصل نیست خدمت اضافه است و کاری را از صورتحساب خودکار برنمی‌دارد.</p>'}
function fiFrBox(){const v=FIN.inv;if(!v||!(v.fr||[]).length)return '';
  return `<div class="fifr"><b>کارهای رایگان (عمداً بدون هزینه):</b><div class="fifrl">${v.fr.map((z,j)=>`<span class="fifrc">${esc(fiL(z.wkn||z.wk))} × ${fa(Number(z.qty)||0)}<button type="button" class="btn sm ghost" data-fifr="${j}" aria-label="برداشتن علامت رایگان">✕</button></span>`).join('')}</div><small class="note">کار رایگان در صورتحساب خودکار هم حساب نمی‌شود؛ با برداشتن علامت، به صورتحساب خودکار برمی‌گردد.</small></div>`}
/* removing a linked line: «رایگان» keeps a free mark for that work on this form; «برگشت به صورتحساب خودکار» leaves no mark */
function fiDelAsk(l){return new Promise(res=>{if(UXA){try{UXA.done(null)}catch(e){}}
  const s=mkSheet('fiDelSh',`<h3 id="fiDelT">حذف ردیف «${esc(fiL(l.wkn||l.name||''))}»</h3><p class="uxmsg">این ردیف به یک کار انجام‌شده‌ی همین روز وصل است. این کار چه شود؟</p>
    <div class="fidelc${XL_LITE()?' one':''}"><button class="btn" type="button" id="fiDelAuto"><b>برگشت به صورتحساب خودکار</b><small>کار در صورتحساب خودکار همین روز حساب می‌شود.</small></button>${XL_LITE()?'':'<button class="btn ghost" type="button" id="fiDelFree"><b>رایگان (عمداً بدون هزینه)</b><small>کار در هیچ صورتحسابی حساب نمی‌شود و علامت «رایگان» در این فرم می‌ماند.</small></button>'}</div>${XL_LITE()?'<p class="note">علامت «رایگان» را فقط حسابدار می‌گذارد.</p>':''}
    <div class="btns"><button class="btn ghost" type="button" id="fiDelNo">انصراف</button></div>`);
  s.setAttribute('role','dialog');s.setAttribute('aria-modal','true');s.setAttribute('aria-labelledby','fiDelT');s.hidden=false;
  const done=v=>{if(!UXA||UXA.s!==s)return;UXA=null;s.hidden=true;res(v)};UXA={s,done};
  $('fiDelAuto').onclick=()=>done('auto');if($('fiDelFree'))$('fiDelFree').onclick=()=>done('free');$('fiDelNo').onclick=()=>done(null);setTimeout(()=>{try{$('fiDelAuto').focus({preventScroll:true})}catch(e){}},30)})}
async function fiDel(i){fiRead();const v=FIN.inv,l=v.lines[i];if(!l)return;
  if(l.wk&&(!v.wkOn||fiW(l.wk))&&l.svc&&(Number(l.qty)||0)>0){const a=await fiDelAsk(l);/* audit2 money W1 R2: asked even before the works of the day have loaded */if(!a||FIN.inv!==v||v.lines[i]!==l)return;
    if(a==='free'){const z=(v.fr=v.fr||[]).find(x=>x.wk===l.wk);if(z)z.qty=(Number(z.qty)||0)+(Number(l.qty)||0);else v.fr.push({wk:l.wk,qty:Number(l.qty)||0,wkn:(fiW(l.wk)||{}).wkn||l.wkn||''})}}
  v.lines.splice(i,1);fiDraw()}
