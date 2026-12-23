/* ---- filter bar ---- */
function i2Opts(list,sel,all){return `<option value="">${esc(all||'همه')}</option>`+list.map(([v,l])=>`<option value="${esc(v)}"${String(v)===String(sel)?' selected':''}>${esc(l)}</option>`).join('')}
const i2Uniq=a=>[...new Set(a.filter(Boolean).map(x=>String(x).trim()))].sort((x,y)=>parseFloat(x)-parseFloat(y)||x.localeCompare(y,'fa'));
function i2FiltHTML(d){const f=INV2.f,p=INV2.p,it=INV.items||[],H=[];
  if(d.rg==='r'||d.rg==='asof'){const r=INV2.per;H.push(`<div class="i2dates">${d.rg==='r'?`<label class="f">از<input id="i2From" inputmode="numeric" value="${esc(jDay(r.from))}"></label>`:''}<label class="f">${d.rg==='asof'?'در تاریخ (پایان روز)':'تا'}<input id="i2To" inputmode="numeric" value="${esc(jDay(r.to))}"></label>
    <span class="chips">${I2PRE.map(([k,l])=>`<button type="button" class="chip" data-i2pre="${k}" aria-pressed="${INV2.pk===k}">${l}</button>`).join('')}<button type="button" class="chip" data-i2pre="c" aria-pressed="${INV2.pk==='c'}">دلخواه از / تا</button></span></div>`)}
  const S=[];
  if(d.f.includes('item'))S.push(`<label class="f i2wide">قلم<select id="i2f_item">${i2Opts(it.slice().sort((a,b)=>i2Lbl(a).localeCompare(i2Lbl(b),'fa')).map(i=>[i.id,i2Lbl(i)]),f.item,d.k==='kardex'?'— یک قلم را انتخاب کنید —':'همه‌ی اقلام')}</select></label>`);
  if(d.f.includes('kind'))S.push(`<label class="f">گروه / نوع<select id="i2f_kind">${i2Opts([['fix','فیکسچر'],['hc','هیلینگ و کاور'],['heal','هیلینگ'],['cover','کاور'],['other','مواد مصرفی']],f.kind)}</select></label>`);
  if(d.f.includes('b'))S.push(`<label class="f">برند<select id="i2f_b">${i2Opts(i2Uniq(it.map(i=>i.b)).map(x=>[x,x]),f.b)}</select></label>`);
  if(d.f.includes('sys'))S.push(`<label class="f">سیستم<select id="i2f_sys">${i2Opts(i2Uniq(it.map(i=>i.sys)).map(x=>[x,x]),f.sys)}</select></label>`);
  if(d.f.includes('d'))S.push(`<label class="f">قطر / سایز<select id="i2f_d">${i2Opts(i2Uniq(it.map(i=>i.d)).map(x=>[x,x]),f.d)}</select></label>`);
  if(d.f.includes('l'))S.push(`<label class="f">طول<select id="i2f_l">${i2Opts(i2Uniq(it.map(i=>i.l)).map(x=>[x,x]),f.l)}</select></label>`);
  if(d.f.includes('sup'))S.push(`<label class="f">تأمین‌کننده<select id="i2f_sup">${i2Opts((INV.sups||[]).map(s=>[s.id,s.name]),f.sup)}</select></label>`);
  if(d.f.includes('doc'))S.push(`<label class="f">پزشک<input id="i2f_doc" list="i2dlDoc" value="${esc(f.doc||'')}" placeholder="همه"></label>`);
  if(d.f.includes('by'))S.push(`<label class="f">کاربر ثبت‌کننده<input id="i2f_by" list="i2dlBy" value="${esc(f.by||'')}" placeholder="همه"></label>`);
  if(d.f.includes('type'))S.push(`<label class="f">نوع حرکت<select id="i2f_type">${i2Opts(Object.entries(I2T),f.type)}</select></label>`);
  if(d.p.includes('n'))S.push(`<label class="f">${d.k==='fore'?'نوبت‌های چند روز آینده':d.k==='stale'?'بدون حرکت در چند روز':'میانگین مصرف چند روز اخیر'}<input id="i2p_n" inputmode="numeric" value="${esc(faD(p.n||(d.k==='fore'?30:90)))}"></label>`);
  if(d.p.includes('cover'))S.push(`<label class="f">موجودی برای چند روز<input id="i2p_cover" inputmode="numeric" value="${esc(faD(p.cover||60))}"></label>`);
  if(d.p.includes('mode'))S.push(`<label class="f">معیار<select id="i2p_mode">${[['use','بدون مصرف'],['any','بدون هیچ حرکتی']].map(([v,l])=>`<option value="${v}"${(p.mode||'use')===v?' selected':''}>${l}</option>`).join('')}</select></label>`);
  if(d.p.includes('g'))S.push(`<label class="f">تفکیک<select id="i2p_g">${[['b','برند'],['sys','سیستم'],['size','سایز']].map(([v,l])=>`<option value="${v}"${(p.g||'b')===v?' selected':''}>${l}</option>`).join('')}</select></label>`);
  if(d.p.includes('fg'))S.push(`<label class="f">تفکیک<select id="i2p_fg">${[['b','برند'],['sys','سیستم'],['size','قطر و طول'],['doc','پزشک'],['sup','تأمین‌کننده']].map(([v,l])=>`<option value="${v}"${(p.fg||'b')===v?' selected':''}>${l}</option>`).join('')}</select></label>`);
  if(d.p.includes('mg'))S.push(`<label class="f">تفکیک<select id="i2p_mg">${[['pat','بیمار'],['bg','برند'],['doc','پزشک'],['mon','ماه']].map(([v,l])=>`<option value="${v}"${(p.mg||'pat')===v?' selected':''}>${l}</option>`).join('')}</select></label>`);
  const docs=i2Uniq((INV.moves||[]).filter(m=>m.type==='use').map(m=>m.by)),bys=i2Uniq((INV.moves||[]).map(m=>m.by));
  return H.join('')+(S.length?`<div class="fields i2flt">${S.join('')}</div>`:'')+`<datalist id="i2dlDoc">${docs.map(x=>`<option value="${esc(x)}">`).join('')}</datalist><datalist id="i2dlBy">${bys.map(x=>`<option value="${esc(x)}">`).join('')}</datalist>`+
    `<div class="btns i2go"><button class="btn" type="button" id="i2Go">نمایش گزارش</button><span class="i2x"><button type="button" class="btn ghost sm" data-i2x="x">⬇ اکسل</button><button type="button" class="btn ghost sm" data-i2x="pdf">📄 PDF</button><button type="button" class="btn ghost sm" data-i2x="p">🖨 چاپ</button></span></div>`}
function i2FiltRead(){const d=I2D[INV2.rep],g=id=>{const e=$(id);return e?String(e.value).trim():undefined},f={};
  ['item','kind','b','sys','d','l','sup','doc','by','type'].forEach(k=>{const v=g('i2f_'+k);if(v!==undefined)f[k]=v});INV2.f=Object.assign(INV2.f,f);
  const p=INV2.p;[['n'],['cover']].forEach(([k])=>{const v=g('i2p_'+k);if(v!==undefined)p[k]=num(v)||''});['mode','g','fg','mg'].forEach(k=>{const v=g('i2p_'+k);if(v!==undefined)p[k]=v});
  if($('i2To')){const t=parseJ($('i2To').value),fr=$('i2From')?parseJ($('i2From').value):INV2.per.from;if(!t||!fr)return 'تاریخ را درست بنویسید (مثل ۱۴۰۵/۰۸/۰۱).';if(d.rg==='r'&&fr>t)return 'تاریخ «از» بعد از «تا» است.';INV2.per={from:d.rg==='r'?fr:INV2.per.from,to:t}}
  return ''}
function i2FiltSum(){const d=I2D[INV2.rep],f=INV2.f,L=[],it=k=>(INV.items||[]).find(i=>i.id===k);
  if(d.f.includes('item')&&f.item)L.push('قلم: '+i2Lbl(it(f.item)));if(d.f.includes('kind')&&f.kind)L.push('گروه: '+({fix:'فیکسچر',hc:'هیلینگ و کاور',heal:'هیلینگ',cover:'کاور',other:'مواد مصرفی'}[f.kind]||f.kind));
  [['b','برند'],['sys','سیستم'],['d','قطر / سایز'],['l','طول'],['doc','پزشک'],['by','کاربر']].forEach(([k,l])=>{if(d.f.includes(k)&&f[k])L.push(l+': '+f[k])});
  if(d.f.includes('sup')&&f.sup)L.push('تأمین‌کننده: '+i2SupN(f.sup));if(d.f.includes('type')&&f.type)L.push('نوع حرکت: '+I2T[f.type]);return L.join(' · ')||'بدون فیلتر'}
function i2RangeTxt(j){const d=I2D[INV2.rep];if(d.rg==='asof')return 'در تاریخ '+jDay(j?j.to:INV2.per.to)+' (پایان روز)';if(d.rg==='none')return 'وضعیت '+(d.k==='fore'?'نوبت‌های '+fa((j&&j.n)||INV2.p.n||30)+' روز آینده':'امروز ')+jDay(tDay());return 'از '+jDay(j?j.from:INV2.per.from)+' تا '+jDay(j?j.to:INV2.per.to)}
