/* -- attendance: personal accounts, only from the clinic internet -- */
async function attOpen(){const s=mkSheet('attSheet',`<h3>حضور و غیاب${USERNAME?' · '+esc(USERNAME):''}</h3><div id="attB"><div class="empty">در حال بارگذاری…</div></div><div class="msg" id="attMsg"></div>${ROLE==='manager'?'<div id="attIpB"></div>':''}<div class="btns"><button class="btn ghost" type="button" id="attClose">بستن</button></div>`);s.hidden=false;attLoad()}
async function attLoad(){try{const j=await api('attMe'),B=$('attB');if(!B)return;let h='';
    if(!j.personal)h='<p class="note">ثبت ورود و خروج با حساب شخصی است. مدیر در بخش «کاربران» برای شما حساب می‌سازد؛ بعد با همان نقش و رمز شخصی خودتان وارد شوید.</p>';
    else{const R=j.rows||[],open=R.find(r=>!r.outAt);h=R.length?`<div class="list">${R.map(r=>`<div class="item"><div class="row1"><span>ورود <b>${esc(tmF(r.inAt))}</b></span><span>${r.outAt?'خروج <b>'+esc(tmF(r.outAt))+'</b> · '+esc(hrs(r)):'<span class="pill done">حاضر</span>'}</span></div></div>`).join('')}</div>`:'<p class="note">امروز هنوز ورودی ثبت نکرده‌اید.</p>';
      h+=!j.set?'<p class="msg err">مدیر هنوز اینترنت کلینیک را ثبت نکرده است.</p>':!j.inside?'<p class="msg err">این دستگاه به اینترنت (وای‌فای) کلینیک وصل نیست؛ ثبت فقط داخل کلینیک ممکن است.</p>':
        `<div class="btns"><button class="btn" type="button" data-attm="${open?'out':'in'}">${open?'ثبت خروج':'ثبت ورود'}</button></div>`}
    B.innerHTML=h;if(ROLE==='manager')attIpLoad()}catch(e){$('attB').innerHTML=`<div class="empty">${esc(e.message)}</div>`}}
const tmF=iso=>{try{return new Date(iso).toLocaleTimeString('fa-IR',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Tehran'})}catch(e){return ''}};
const mins=r=>r.outAt?Math.max(0,Math.round((Date.parse(r.outAt)-Date.parse(r.inAt))/6e4)):0;
const hm=m=>fa(Math.floor(m/60))+':'+faD(String(m%60).padStart(2,'0'));
const hrs=r=>hm(mins(r))+' ساعت';
async function attIpLoad(op,k){try{const j=await api('attIps',op?{op,k,label:op==='add'?'اینترنت کلینیک':''}:{});const B=$('attIpB');if(!B)return;
  B.innerHTML=`<h3 class="pf-h">اینترنت کلینیک</h3><p class="note">از یک دستگاه که به وای‌فای کلینیک وصل است «ثبت اینترنت همین دستگاه» را بزنید. اگر کلینیک چند اینترنت دارد، از هر کدام یک بار. اگر شرکت اینترنت آدرس را عوض کند، دوباره ثبت کنید.</p>
   <div class="list">${(j.ips||[]).map(x=>`<div class="item"><div class="row1"><span class="ltr">${esc(x.k)}${x.k===j.mine?' <span class="pill done">همین دستگاه</span>':''}</span><button class="btn sm ghost" type="button" data-attipdel="${esc(x.k)}">حذف</button></div></div>`).join('')||'<div class="empty">هنوز ثبت نشده.</div>'}</div>
   <div class="btns"><button class="btn sm" type="button" id="attIpAdd"${(j.ips||[]).some(x=>x.k===j.mine)?' disabled':''}>ثبت اینترنت همین دستگاه به‌عنوان اینترنت کلینیک</button></div>`}catch(e){toast(e.message,1)}}
document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('button');if(!t)return;
  if(t.id==='attBtn'){attOpen();return}
  if(t.id==='attClose'){$('attSheet').hidden=true;return}
  if(t.dataset.attm){const m=$('attMsg');t.disabled=true;try{await api('attMark',{type:t.dataset.attm});m.className='msg ok';m.textContent=t.dataset.attm==='in'?'ورود ثبت شد.':'خروج ثبت شد.';toast(m.textContent);attLoad();rcpDone('attSheet')}catch(err){m.className='msg err';m.textContent=err.message;t.disabled=false}return}
  if(t.id==='attIpAdd'){t.disabled=true;await attIpLoad('add');attLoad();return}
  if(t.dataset.attipdel){if(!arm2(t))return;await attIpLoad('del',t.dataset.attipdel);return}});

/* -- manager: attendance report + performance per person -- */
const ATP={from:'',to:''};
async function loadAttPerf(){const W=$('apW');if(!W)return;const p={};const f=parseJ(ATP.from),to=parseJ(ATP.to);if(f)p.from=f;if(to)p.to=to;
  $('apAtt').innerHTML=$('apPerf').innerHTML='<div class="empty">در حال بارگذاری…</div>';
  try{const [a,pf]=await Promise.all([api('attReport',p),api('perf',p)]);
    $('apRange').textContent='از '+jDay(a.from)+' تا '+jDay(a.to);
    const by={};(a.rows||[]).forEach(r=>{const x=by[r.uid]=by[r.uid]||{name:r.name,role:r.role,days:new Set(),m:0,open:0,rows:[]};x.days.add(r.day);x.m+=mins(r);if(!r.outAt)x.open++;x.rows.push(r)});
    const P=Object.values(by).sort((x,y)=>y.m-x.m);
    $('apAtt').innerHTML=P.length?`<table class="tbl"><thead><tr><th>نام</th><th>روز حضور</th><th>جمع ساعت</th><th>میانگین روزانه</th><th>خروج ثبت‌نشده</th></tr></thead><tbody>${P.map(x=>`<tr><td><b>${esc(x.name)}</b><br><small class="note">${esc(ROLE_LBL[x.role]||x.role)}</small></td><td>${fa(x.days.size)}</td><td>${hm(x.m)}</td><td>${hm(Math.round(x.m/Math.max(1,x.days.size)))}</td><td>${x.open?'<b class="late">'+fa(x.open)+'</b>':'—'}</td></tr>`).join('')}</tbody></table>
      <details style="margin-top:8px"><summary>جزئیات روزبه‌روز</summary><div class="list">${(a.rows||[]).slice().reverse().map(r=>`<div class="item"><div class="row1"><span><b>${esc(r.name)}</b> · ${esc(jDay(r.day))}</span><span>${esc(tmF(r.inAt))} تا ${r.outAt?esc(tmF(r.outAt))+' · '+esc(hrs(r)):'<b class="late">بدون خروج</b>'}</span></div></div>`).join('')}</div></details>`:'<div class="empty">در این بازه ورودی ثبت نشده. هر نفر با حساب شخصی، از اینترنت کلینیک، دکمه‌ی ⏱ بالای صفحه را می‌زند.</div>';
    const pp=pf.people||[],mx=Math.max(1,...pp.map(x=>x.n));
    $('apPerf').innerHTML=(pp.length?`<div class="hbars">${pp.map(x=>{const top=Object.entries(x.acts).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([k,n])=>(ACT_L[k]||k)+' '+fa(n)).join('، ');
        return `<div class="pfr"><div class="hbar"><span><b>${esc(x.name)}</b><br><small class="note">${esc(ROLE_LBL[x.role]||x.role)}</small></span><span class="tr"><i style="width:${Math.round(x.n*100/mx)}%"></i></span><span class="v">${fa(x.n)} کار</span></div>
          <div class="note">${esc(top)}${x.pay?' · پرداخت ثبت‌شده '+money(x.pay):''}${x.ap?' · نوبت انجام‌شده '+fa(x.ap.done)+(x.ap.noshow?'، نیامده '+fa(x.ap.noshow):''):''}</div></div>`}).join('')}</div>`:'<div class="empty">در این بازه کاری ثبت نشده.</div>')+
      ((pf.docs||[]).length?`<h3 class="pf-h">پزشکان (طرح‌های ساخته‌شده در این بازه)</h3><table class="tbl"><thead><tr><th>پزشک</th><th>طرح</th><th>پذیرفته‌شده</th><th>درصد پذیرش</th><th>مبلغ پذیرفته‌شده</th></tr></thead><tbody>${pf.docs.map(d=>`<tr><td>${esc(d.doc)}</td><td>${fa(d.plans)}</td><td>${fa(d.conf)}</td><td>${fa(Math.round(d.conf*100/Math.max(1,d.plans)))}٪</td><td>${money(d.value)}</td></tr>`).join('')}</tbody></table>`:'')+
      '<p class="note">شمار کارها از سابقه‌ی تغییرات می‌آید (هر ثبت، پرداخت، نوبت و…). کارهای با رمز مشترک جدا نمایش داده می‌شود؛ برای سنجش دقیق هر نفر، همه با حساب شخصی کار کنند.</p>'}
  catch(e){$('apAtt').innerHTML=`<div class="empty">${esc(e.message)}</div>`;$('apPerf').innerHTML=''}}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('button');if(!t)return;if(t.id==='apGo'){ATP.from=$('ap_from').value.trim();ATP.to=$('ap_to').value.trim();loadAttPerf()}});
