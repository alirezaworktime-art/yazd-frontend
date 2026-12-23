/* option 3 («۷۰٪ نقد، بقیه روز قالب‌گیری»): here because the form is priced while the later scripts are still loading */
const pl10O3 = r => !!(r && r.pay && String(r.pay.opt) === '3');
const pl10Pct = r => { const v = Number(toEn(String((r && r.pay && r.pay.c3) || '')).replace(/[^\d.]/g, '')); return v > 0 && v <= 100 ? v : 70 };
const pl10Cash = (r, S, P) => Math.round((S + P) * pl10Pct(r) / 100 / 1e5) * 1e5;
const o3sCash=(r,S)=>Math.round((Number(S)||0)*pl10Pct(r)/100/1e5)*1e5;
const o3sRest=(S,P,C)=>`مانده ${fa(Math.max(0,S+P-C))} بدون چک، هر زمان و هر مبلغ تا روز قالب‌گیری`;

/* ---------- patch-pay3: جمع نقد دریافتی + تاریخ اولین چک در فرم مشاور؛ استرداد به بیمار از راه حسابداری ---------- */
const cashTot=r=>{const p=(r&&r.pay)||{};const v=String(p.cash===undefined||p.cash===null?'':p.cash).trim();if(v==='')return null;const C=num(v);/* fix6b: the discounted total typed = 100% cash */try{const S=partS(r),G=S+partP(r),d=discPct(r),dS=rnd(cashDiscBase(r,S)*d/100);if(d>0&&S>0&&C<G&&C>=S-dS)return Math.min(G,C+dS)}catch(e){}return C};/* cl15 #9: cash that covers the surgery part after its discount */
const partS=r=>{try{const T=totals(r);return T.surg[effBrand(r)]||0}catch(e){return 0}};
const partP=r=>{try{return totals(r).pros||0}catch(e){return 0}};
/* the cash is taken from the surgery part first; what is left goes to the prosthesis part */
function cashParts(r){const C=cashTot(r);if(C===null)return null;const S=partS(r),P=partP(r),cS=Math.min(S,C),cP=Math.min(P,Math.max(0,C-cS));return {C,S,P,cS,cP,extra:Math.max(0,C-cS-cP)}}
const fracS=r=>{const c=cashParts(r);if(!c)return pctS(r)/100;return c.cS<=1?0:c.cS};
const fracP=r=>{const c=cashParts(r);if(!c)return pctP(r)/100;return c.cP<=1?0:c.cP};
function chqDates(r,n){const iso=parseJ(((r&&r.pay)||{}).chq1||'');if(!iso)return [];const out=[];for(let i=0;i<n;i++)out.push(jAddM(iso,i));return out}
/* cashNoteRender: patch-pay3 base + fix6b A9 (100% cash with discount) + o3s (option 3: no note) */
function cashNoteRender(){const el=$('cashNote');try{if(F&&F.pay&&String(F.pay.opt)==='3'){if(el)el.innerHTML='';return}}catch(e){}if(!el)return;const cp=cashParts(F),p=F.pay||{},L=[];
  if(cp){L.push(`نقد ${fa(cp.C)} تومان: پارت جراحی ${fa(cp.cS)} (${fa(pctS(F))}٪)${cp.P?' · پارت پروتز '+fa(cp.cP)+' ('+fa(pctP(F))+'٪)':''}${cp.extra?' · <b>'+fa(cp.extra)+' تومان بیشتر از جمع طرح</b>':''}`);
    const a=$('p_cs'),b=$('p_cp');if(a){a.value=String(Math.round(pctS(F)));fx7Mark(a,false)}if(b){b.value=String(Math.round(pctP(F)));fx7Mark(b,false)}}
  const iso=parseJ(p.chq1||'');if(String(p.chq1||'').trim()&&!iso)L.push('<b>تاریخ اولین چک درست نیست (مثال: ۱۴۰۵/۰۹/۰۱).</b>');
  else if(iso){try{const c=chqFor(F),n=c.chq.length;if(n){const D=chqDates(F,n);L.push(`سررسید ${fa(n)} چک: `+D.map((d,i)=>`${jDay(d)} (${fa(c.chq[i].amount)})`).join('، '))}}catch(e){}}
  el.innerHTML=L.join('<br>');el.hidden=!L.length;
  try{const p=F.pay||{},raw=String(p.cash==null?'':p.cash).trim();
  if(raw!==''&&discOn(F)){const C=num(raw),net=planTotal(F),G=partS(F)+partP(F),ex=C-net;el.hidden=false;el.innerHTML='نقد '+fa(C)+' تومان = <b>پارت جراحی ۱۰۰٪ نقد با '+fa(discPct(F))+'٪ تخفیف</b> (جمع طرح '+fa(G)+' تومان، با تخفیف '+fa(net)+' تومان)'+(ex>0?' · <b>'+fa(ex)+' تومان بیشتر از جمع با تخفیف</b>':'')}}catch(e){}}
function payBlockDates(r){try{const iso=parseJ(((r&&r.pay)||{}).chq1||'');if(!iso)return '';const n=chqFor(r).chq.length;if(!n)return '';return 'سررسید چک‌ها: '+chqDates(r,n).map(d=>jDay(d)).join('، ')}catch(e){return ''}}

/* A2: parts stored at confirm = what the signed texts ask for */
function splitSurgeryProsthesisPaid(r,S0,P0,T){try{if(discOn(r)){const S=Math.max(0,S0-planCashDisc(r,S0));return {S,P:Math.max(0,T-S)}}}catch(e){}return {S:S0+P0>0?Math.round(S0*T/(S0+P0)):0,P:S0+P0>0?T-Math.round(S0*T/(S0+P0)):0}}

/* ---------- o3s (owner, 2026-11-27): option 3 = the agreed % (default 70) of the SURGERY part as cash before surgery; the rest (rest of the surgery part + prosthesis) has no cheque and is paid any time, any amount, until the impression day ---------- */
/* o3sCash / o3sRest are in prosthesis/plan-price-calculation.js, before their first use */
/* reception's collection sheet + everything that reads chqFor: before and after surgery only pct% of the surgery part is asked */
/* (chqFor: merged into finance/fin2.js) */
/* (cashFor and payText: merged into prosthesis/calc.js) */
/* the consultant's form: the % field and its note */
/* updatePlanPaymentOptionsUI: the % field label and note are set in its single definition (consultant/pl10-duplicate-alarm-national-id.js) */
/* patient PDF: cash column = pct% of the surgery part, nothing in the prosthesis column, no cheques (in pdfCashAmount / pdfChequeCellText); the «other brands» line */

/* reception: suggested payments (two rows for the rest: surgery part s, prosthesis part p) and no cheque plan — in paySugs and chqGen */
