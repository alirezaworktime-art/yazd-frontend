/* ---------- email text ---------- */
function brandLines(r,label){const T0=totals(r),out=[label];
  brandsFor(PV(r,1)).forEach(b=>out.push(`  ${b.n}${b.k===r.brand?' (انتخاب بیمار)':''}: جمع ${fa(T0.surg[b.k]+T0.pros)} تومان · پیش‌پرداخت نقد ${fa(cashFor(r,T0.surg[b.k],T0.pros))}`));return out}
function summaryText(r){const out=[];
  out.push(`طرح درمان ایمپلنت بیمار: ${r.h.name||'—'}`);if(r.h.nid)out.push('کد ملی: '+r.h.nid);out.push('تاریخ تأیید: '+(r.jalali||''));
  if(r.h.doc)out.push('پزشک: '+r.h.doc);if(r.h.asst)out.push('دستیار: '+r.h.asst);out.push('');
  out.push(...brandLines(PV(r,1),r.alt.mode!=='none'?'طرح اول، هزینه به تفکیک برند ایمپلنت:':'هزینه به تفکیک برند ایمپلنت:'));
  if(r.alt.mode==='full'&&(r.sx||r.s2)){(r.sx||[r.s2]).forEach((sx,i)=>{out.push('');out.push(...brandLines(PV(r,i+2),'طرح '+fa(i+2)+'، هزینه به تفکیک برند ایمپلنت:'))})}
  else if(r.alt.mode==='text'&&(r.alt.text||'').trim()){out.push('');out.push('طرح درمان پیشنهادی دوم:');out.push(r.alt.text)}
  out.push('');out.push('فایل PDF کامل طرح درمان پیوست است.');return out.join('\n')}
const mailFor=r=>({subject:`طرح درمان ایمپلنت - ${r.h.name} - ${r.jalali}`+((r.edits||0)>0?' (ویرایش شده)':''),body:summaryText(r)});

/* ---------- patient link ---------- */
let PL=null;
function snapFor(r){const pv=PV(r,1),T=totals(pv),b=effBrand(r),bn=needBrand(r)?(BRANDS.find(x=>x.k===b)||{}).n:'';let pt={};try{pt=payText(pv,b)}catch(e){}
  return {lines:secLines(r.s).map(l=>({t:l.t,d:l.d})),total:T.surg[b]+T.pros,surg:T.surg[b],pros:T.pros,brand:bn,pay:pt,doc:r.h.doc||''}}
const linkUrl=tok=>(CF_URL||(location.origin+'/'))+'p#'+tok;
async function openLink(renew){if(!PF)return;const m=$('plMsg');$('plSheet').hidden=false;m.className='msg';m.textContent='در حال ساخت لینک…';$('pl_url').value='';
  try{const r=fromDoc(PF.id,PF.j.data||{});const j=await api('patLink',{id:PF.id,snap:snapFor(r),renew:!!renew});PL={tok:j.tok,phone:r.h.phone||'',name:r.h.name||''};const u=linkUrl(j.tok);$('pl_url').value=u;
    const txt=`${PL.name?PL.name+' عزیز':'بیمار عزیز'}، سلام. پرونده‌ی درمان شما در ${SET.clinic||'کلینیک'} (طرح درمان، نوبت‌ها و پرداخت‌ها) از این لینک قابل مشاهده است:\n${u}`;
    const w=waLink(PL.phone,txt),s=smsLink(PL.phone,txt);$('plWa').href=w||('https://wa.me/?text='+encodeURIComponent(txt));$('plSms').href=s||('sms:?body='+encodeURIComponent(txt));
    m.className='msg ok';m.textContent=renew?'لینک تازه ساخته شد؛ لینک قبلی دیگر کار نمی‌کند.':'لینک آماده است.';PF.j.link=true}
  catch(e){m.className='msg err';m.textContent=e.message}}
