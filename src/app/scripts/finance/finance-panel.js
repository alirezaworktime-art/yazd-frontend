/* ---------- panel ---------- */
async function loadFin(){const N=$('finNav');N.innerHTML=xlNav();
  $('finMain').innerHTML='<div class="empty">در حال بارگذاری…</div>';try{await finCat(true);await finRender()}catch(e){$('finMain').innerHTML=`<div class="empty">${esc(e.message)}</div>`}}
async function finRender(){document.querySelectorAll('[data-fsec]').forEach(b=>b.setAttribute('aria-current',b.dataset.fsec===FIN.sec));const M=$('finMain'),s=FIN.sec;
  const head=t=>`<div class="qhead"><h2>${esc(t)}</h2></div><div class="msg" id="finMsg"></div>`;M.innerHTML=head(xlSecName(s))+'<div id="finB"><div class="empty">در حال بارگذاری…</div></div>';
  try{await (FREND[s]||(()=>{}))($('finB'))}catch(e){$('finB').innerHTML=`<div class="empty">${esc(e.message)}</div>`}}
const FREND={};
/* dashboard */
FREND.dash=async B=>{const [y,m]=jYM(),months=[];for(let i=5;i>=0;i--){let yy=y,mm=m-i;while(mm<1){mm+=12;yy--}months.push(jmRange(yy,mm))}
  const j=await api('finDash',{months:months.map(x=>({k:x.k,from:x.from,to:x.to}))}),g=k=>(j.pl.find(x=>x.g===k)||{}).v||0,inc=g('4'),cost=-(g('5')+g('6')),cashB=j.balances.reduce((a,b)=>a+b.b,0);
  const mx=Math.max(1,...j.months.map(x=>Math.max(x.inc,x.exp)));
  B.innerHTML=`<div class="kpis fk"><div class="kpi"><b>${nf(cashB)}</b><span>موجودی صندوق، بانک و کارتخوان</span></div><div class="kpi"><b>${nf(j.ar)}</b><span>طلب از بیماران</span></div><div class="kpi"><b>${nf(j.docPay)}</b><span>بدهی سهم پزشکان و همکاران</span></div>
    <div class="kpi"><b>${nf(inc-cost)}</b><span>سود ۳۰ روز اخیر (درآمد ${nf(inc)} − هزینه ${nf(cost)})</span></div><div class="kpi"><b>${nf(j.chqIn.s)}</b><span>${fa(j.chqIn.n)} چک دریافتنی تا ۷ روز آینده</span></div><div class="kpi"><b>${nf(j.chqOut.s)}</b><span>${fa(j.chqOut.n)} چک پرداختنی تا ۷ روز آینده</span></div></div>
    <div class="fcols"><section class="card"><h3>درآمد و هزینه‌ی ۶ ماه اخیر</h3><div class="fbars">${j.months.map((x,i)=>`<div class="fbr"><span>${esc(months[i].l)}</span><div><i class="in" style="width:${Math.round(x.inc*100/mx)}%"></i><i class="ex" style="width:${Math.round(x.exp*100/mx)}%"></i></div><small>${nf(x.inc)} / ${nf(x.exp)}</small></div>`).join('')}</div><p class="note"><i class="lg in"></i> درآمد خالص <i class="lg ex"></i> هزینه</p>
      ${FT('fdM','درآمد و هزینه‌ی ماهانه',[{k:'l',l:'ماه'},{k:'inc',l:'درآمد',t:'m'},{k:'exp',l:'هزینه',t:'m'},{k:'p',l:'سود',t:'m'}],j.months.map((x,i)=>({l:months[i].l,inc:x.inc,exp:x.exp,p:x.inc-x.exp})),{sum:['inc','exp','p']})}</section>
    <section class="card">${FT('fdB','موجودی حساب‌های نقد و بانک',[{k:'name',l:'حساب'},{k:'acc',l:'کد'},{k:'b',l:'مانده',t:'m'}],j.balances,{sum:['b']})}</section></div>`};
