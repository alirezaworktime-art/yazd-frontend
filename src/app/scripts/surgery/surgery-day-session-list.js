/* ---------- m42d (owner, 2026-11-17): surgery-day cartable — the sessions recorded today are listed with «ویرایش جلسه»; the surgery sheet opens
   filled with what was recorded, and «ثبت جلسه» replaces the session (the server returns the fixtures to the store and recomputes the money). ---------- */
(function(){
const M={edit:null,items:[],t:0,busy:false};
{const _a=api;api=function(action,payload,opt){if(action==='surgSave'&&M.edit&&payload&&payload.id===M.edit.id){action='surgEdit';payload=Object.assign({},payload,{n:M.edit.n,seen:M.edit.seen})}const p=_a.call(this,action,payload,opt);if(action==='surgSave'||action==='surgEdit')p.then(()=>{M.t=0},()=>{});return p}}
function box(){let b=$('m42dBox');if(b)return b;const t=$('qTitle');if(!t)return null;b=document.createElement('section');b.id='m42dBox';b.className='card';b.hidden=true;(t.closest('.qhead')||t).after(b);return b}
function draw(){const b=box();if(!b)return;const on=ROLE==='surgery'&&M.items.length>0;b.hidden=!on;if(!on){b.innerHTML='';return}
  b.innerHTML=`<h3>جلسه‌های ثبت‌شده‌ی امروز</h3><p class="note" style="margin:0 0 4px">اگر چیزی جا افتاده یا اشتباه ثبت شده، همان جلسه را ویرایش کنید؛ انبار و مبلغ خودکار اصلاح می‌شود. جلسه‌های روزهای قبل: در پرونده‌ی بیمار «اصلاح جلسه‌ی جراحی».</p>`+
    M.items.map(i=>`<div class="m42row"><div><span class="nm">${esc(i.name||'')}</span><div class="meta">جلسه‌ی ${fa(i.n)} · ${esc(jt(i.at))}${i.by?' · '+esc(i.by):''}${i.fin?' · پایان جراحی':''}${i.edits?' · '+fa(i.edits)+' بار ویرایش':''}</div></div><button type="button" class="btn sm ghost" data-m42de="${esc(i.id)}" data-n="${i.n}">ویرایش جلسه</button></div>`).join('')}
/* M.t = when the list was last asked for (0 after a session is recorded or edited here; login asks from two places within a moment: once is enough;
   after a failed read only a forced one asks again at once, not every poll) */
async function load(force){if(ROLE!=='surgery'){M.items=[];draw();return}if(Date.now()-M.t<(force?2000:30000)){draw();return}M.t=Date.now();try{const r=await api('surgEditList',{},{prio:'bg'});M.items=r.items||[];draw()}catch(e){M.t-=2000}}
{const _q=applyQueue;applyQueue=function(){const r=_q.apply(this,arguments);try{if(ROLE==='surgery')load(false)}catch(e){}return r}}
{const _s=show;show=function(v){const r=_s.apply(this,arguments);try{if(v!=='surg'&&M.edit)sgEditEnd();if(v==='queue'&&ROLE==='surgery')setTimeout(()=>load(true),400)}catch(e){}return r}}
{const _lo=logout;logout=function(){M.items=[];M.t=0;const r=_lo.apply(this,arguments);try{draw()}catch(e){}return r}}
/* the correction ends: called by sgEditEnd (surgery/surgery-day.js) */
function end(){if(!M.edit)return;M.edit=null;const b=$('m42dBan');if(b)b.remove()}
async function startEdit(id,n){if(M.busy)return;M.busy=true;try{
  const j=await api('get',{id},{timeout:12000}),sg=j.surg||{},S=sg.sessions||[];
  if(S.length!==n||!S[n-1]){toast('این جلسه دیگر آخرین جلسه‌ی این بیمار نیست؛ ویرایش نمی‌شود.',1);M.t=0;load(true);return}
  const ses=S[n-1],h=(j.data||{}).h||{};
  if(!sgEditStart(id,n,ses)){toast('حافظه‌ی این دستگاه پر است؛ ویرایش باز نشد.',1);return}
  M.edit={id,n,old:ses,seen:{s:surgerySessionMarks(S)}};
  openSurg({fix:1,file:j,id,name:h.name||'',nid:h.nid||'',phone:h.phone||'',age:h.age||'',data:j.data,surg:Object.assign({},sg,{sessions:S.slice(0,-1),finished:false}),photo:j.photo||''});
  if(!SURG||SURG.id!==id){sgEditEnd();return}
  try{$('sg_fin').checked=!!sg.finished||j.queue==='surgdone';if($('sg_tmp'))$('sg_tmp').checked=!!Number(ses.tmp)}catch(e){}
  try{$('sgName').textContent=$('sgName').textContent+' · ویرایش';const old=$('m42dBan');if(old)old.remove();const d=document.createElement('div');d.id='m42dBan';d.className='banner info';d.setAttribute('role','status');
    d.textContent='در حال ویرایش جلسه‌ی '+fa(n)+' که امروز ثبت شده است. هر چه لازم است کم و زیاد کنید و «ثبت جلسه» را بزنید؛ ثبت قبلی جایگزین می‌شود و انبار و مبلغ دوباره حساب می‌شود. اگر بدون ثبت بیرون بروید، جلسه‌ی قبلی سر جایش می‌ماند.';
    const v=$('viewSurg');v.insertBefore(d,v.firstChild)}catch(e){}
  try{const t=$('toast');if(t)t.hidden=true}catch(e){}
  }catch(e){toast(e.message,1)}finally{M.busy=false}}
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-m42de]');if(!t)return;e.preventDefault();startEdit(t.dataset.m42de,Number(t.dataset.n))});});
try{if(typeof ACT_L==='object')Object.assign(ACT_L,{surgEdit:'ویرایش جلسه‌ی جراحی'})}catch(e){}
__onReady(()=>{try{if(ROLE==='surgery')setTimeout(()=>load(true),1500)}catch(e){}});
window.m42d={load,startEdit,end,state:()=>M};
})();
