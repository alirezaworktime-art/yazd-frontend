/* ---- view ---- */
/* i2Segs / i2Render merge three layers: inv2 (rep/cnt/po), pa9 (storekeeper tab «ifin»: i9On, i9View) and fix6b A7 (storekeeper tab «icat»: renderInventoryCatalogView). */
function i2Segs(){const r=i2Read();document.querySelectorAll('[data-iseg="rep"],[data-iseg="po"]').forEach(b=>b.hidden=!r);document.querySelectorAll('[data-iseg="cnt"]').forEach(b=>b.hidden=!i2Write());
  if((!r&&['rep','po'].includes(INV.seg))||(!i2Write()&&INV.seg==='cnt'))INV.seg='fix';
  document.querySelectorAll('[data-iseg="ifin"]').forEach(b=>b.hidden=!i9On());if(!i9On()&&INV.seg==='ifin')INV.seg='fix';
  document.querySelectorAll('[data-iseg="icat"]').forEach(b=>b.hidden=ROLE!=='inventory');if(ROLE!=='inventory'&&INV.seg==='icat')INV.seg='fix'}
function i2Render(B,force){$('invTools').hidden=true;if(INV.seg==='icat')return renderInventoryCatalogView(B,force);if(INV.seg==='ifin')return i9View(B,force);const v=INV.seg,cur=B.querySelector('[data-i2view]');if(cur&&cur.dataset.i2view===v&&!force){if(v==='cnt')i2CntDiff();return}
  if(v==='rep')return i2RepView(B);if(v==='cnt')return i2CntView(B);if(v==='po')return i2PoView(B)}
function i2RepView(B){if(!INV2.per){INV2.per=i2Range('m');INV2.pk='m'}const d=I2D[INV2.rep];
  B.innerHTML=`<div class="i2rep" data-i2view="rep"><aside class="i2nav">${I2R.map(([g,L])=>`<div class="i2grp"><b>${esc(g)}</b>${L.map(([k,t])=>`<button type="button" class="i2card" data-i2rep="${k}" aria-current="${k===INV2.rep}">${esc(t)}</button>`).join('')}</div>`).join('')}</aside>
    <section class="i2main"><label class="f i2sel">گزارش<select id="i2Sel">${I2R.map(([g,L])=>`<optgroup label="${esc(g)}">${L.map(([k,t])=>`<option value="${k}"${k===INV2.rep?' selected':''}>${esc(t)}</option>`).join('')}</optgroup>`).join('')}</select></label><div class="i2hd"><h3>${esc(d.t)}</h3><small class="note" id="i2Rng">${esc(i2RangeTxt(INV2.res&&INV2.res.kind===d.k?INV2.res:null))}</small></div><div class="i2bar">${i2FiltHTML(d)}</div><div class="msg" id="i2Msg"></div><div id="i2Out">${INV2.res&&INV2.res.kind===d.k?'':'<div class="empty">بازه و فیلترها را انتخاب کنید و «نمایش گزارش» را بزنید.</div>'}</div></section></div>`;
  if(INV2.res&&INV2.res.kind===d.k)i2Show(INV2.res);
  hideDuplicateInventoryReports(B)}

async function i2Run(){const d=I2D[INV2.rep],m=$('i2Msg'),e=i2FiltRead();if(e){m.className='msg err';m.textContent=e;return}
  if(d.k==='kardex'&&!INV2.f.item){m.className='msg err';m.textContent='برای کاردکس یک قلم را انتخاب کنید.';return}
  const f={};d.f.forEach(k=>{if(INV2.f[k])f[k]=INV2.f[k]});const p={};d.p.forEach(k=>{if(INV2.p[k]!==undefined&&INV2.p[k]!=='')p[k]=INV2.p[k]});
  if(d.k==='bud')p.months=i2Months(INV2.per.from,INV2.per.to).map(x=>({k:x.k,from:x.from,to:x.to}));
  m.className='msg';m.textContent='در حال ساختن گزارش…';INV2.busy=true;
  try{const j=await api('invReport',{kind:d.k,from:INV2.per.from,to:INV2.per.to,f,p},{timeout:30000});INV2.res=j;m.textContent='';i2Show(j)}
  catch(err){m.className='msg err';m.textContent=err.message}finally{INV2.busy=false}}
let I2TB=[];
/* filters are kept per report (an item chosen for the kardex does not narrow the other reports) */
function i2SetRep(k){INV2.fs[INV2.rep]=INV2.f;INV2.rep=k;INV2.f=INV2.fs[k]||(INV2.fs[k]={});i2Render($('invBody'),true)}
function i2Show(j){const d=I2D[j.kind],O=$('i2Out');if(!O)return;const r=$('i2Rng');if(r)r.textContent=i2RangeTxt(j);I2TB=[];INV2.chart=null;
  const L=j.items||{},lb=id=>i2Lbl(L[id]),T=(id,title,cols,rows,o={})=>{I2TB.push(id);return FT('i2'+id,title,cols,rows,Object.assign({cap:500},o))};
  const html=(I2V[j.kind]||(()=>''))(j,T,lb);O.innerHTML=(j.trunc?'<div class="banner">نتیجه بیش از ۳۰٬۰۰۰ حرکت داشت؛ بازه را کوتاه‌تر کنید.</div>':'')+html+(INV2.chart?i2ChartHTML(INV2.chart):'');
  const info='بازه: '+i2RangeTxt(j)+' · فیلترها: '+i2FiltSum();I2TB.forEach((id,i)=>{const x=FTD['i2'+id];if(x&&!i)x.sub=info+(x.sub?' · '+x.sub:'')})}
/* column helpers */
const cI=(lb,k='item')=>({k,l:'قلم',v:r=>lb(r[k])});
const cD=(k,l='تاریخ')=>({k,l,t:'d'});
const cN=(k,l)=>({k,l,t:'n'});
const cM=(k,l)=>({k,l,t:'m'});
const cP=(k,l)=>({k,l,t:'p'});
const cS=(k,l,v)=>({k,l,v});
const cE={k:'est',l:'ارزش',v:r=>r.est?'تخمینی':''};
const cPat=()=>({k:'name',l:'بیمار',v:r=>r.name||'—',f:r=>['manager','accountant'].includes(ROLE)&&r.ref?`<button type="button" class="lnk" data-file="${esc(r.ref)}" data-fname="${esc(r.name||'')}">${esc(r.name||'—')}</button>`:esc(r.name||'—')});
const i2Spec=s=>s?invLbl(Object.assign({kind:'fix'},s)):'';
function i2Grp(rows,key,lab,fields){const A={};rows.forEach(r=>{const k=key(r),x=A[k]||(A[k]={k,l:lab(r)});fields.forEach(([f,fn])=>{x[f]=(x[f]||0)+(fn?fn(r):(Number(r[f])||0))})});return Object.values(A)}
function i2ChartHTML(c){const mx=Math.max(1,...c.bars.map(b=>b.v));return `<section class="sys i2chart"><div class="sys-h"><b>${esc(c.title)}</b></div><div class="usage">${c.bars.map(b=>`<div class="ubar"><span>${esc(b.l)}</span><i style="width:${Math.max(2,b.v/mx*100)}%"></i><b>${nf(b.v)}</b></div>`).join('')}</div></section>`}
function i2BudForm(j){const ms=i2Months(j.from,j.to);return `<div class="i2bud"><b>ثبت بودجه</b><div class="fields"><label class="f">ماه<select id="i2bMon">${ms.map(m=>`<option value="${m.k}">${esc(m.l)}</option>`).join('')}</select></label><label class="f">گروه<select id="i2bGrp">${Object.entries(I2G).map(([k,l])=>`<option value="${k}">${esc(l)}</option>`).join('')}</select></label><label class="f">مبلغ (تومان)<input id="i2bAmt" inputmode="numeric" class="mny"></label><button type="button" class="btn sm" id="i2bSave">ذخیره‌ی بودجه</button></div></div>`}

/* ---- inventory for the manager / accountant: only «گزارش‌ها» and the two stock tabs; the report select (duplicate of the side list) and the duplicate reports go ---- */
const M1_IDUP = ['users', 'bysup', 'pers', 'kpi'];
function hideDuplicateInventoryReports(B) { try { if (ROLE === 'manager' || ROLE === 'accountant') { const s = B.querySelector('.i2sel'); if (s) s.remove(); M1_IDUP.forEach(k => { const b = B.querySelector(`.i2card[data-i2rep="${k}"]`); if (b) b.remove() }) } } catch (e) {} }
