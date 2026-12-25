/* ---------- owner, 2026-11-17: surgery-day cartable — the sessions recorded today are listed with «ویرایش جلسه»; the surgery sheet opens
   filled with what was recorded, and «ثبت جلسه» replaces the session (the server returns the fixtures to the store and recomputes the money). ---------- */

const sameDaySessions={edit:null,items:[],t:0,busy:false};
function sendSurgeryDaySessionEdit(action,payload,opt,next){if(action==='surgSave'&&sameDaySessions.edit&&payload&&payload.id===sameDaySessions.edit.id){action='surgEdit';payload=Object.assign({},payload,{n:sameDaySessions.edit.n,seen:sameDaySessions.edit.seen})}
  const prev=action==='surgEdit'&&surgeryDay?surgeryDay.prev:[],p=action==='surgEdit'?recordCorrectedSession(action,payload,opt,next,rec=>surgerySaveAmounts(rec,prev.concat([payload.session]))):next(action,payload,opt);if(action==='surgSave'||action==='surgEdit')p.then(()=>{sameDaySessions.t=0},()=>{});return p}

function box_surgeryDaySessionList(){let b=$('m42dBox');if(b)return b;const t=$('qTitle');if(!t)return null;b=document.createElement('section');b.id='m42dBox';b.className='card';b.hidden=true;(t.closest('.qhead')||t).after(b);return b}
function renderSameDaySessions(){const b=box_surgeryDaySessionList();if(!b)return;const on=currentRole==='surgery'&&sameDaySessions.items.length>0;b.hidden=!on;if(!on){b.innerHTML='';return}
  b.innerHTML=`<h3>جلسه‌های ثبت‌شده‌ی امروز</h3><p class="note" style="margin:0 0 4px">اگر چیزی جا افتاده یا اشتباه ثبت شده، همان جلسه را ویرایش کنید؛ انبار و مبلغ خودکار اصلاح می‌شود. جلسه‌های روزهای قبل: در پرونده‌ی بیمار «اصلاح جلسه‌ی جراحی».</p>`+
    sameDaySessions.items.map(i=>`<div class="m42row"><div><span class="nm">${esc(i.name||'')}</span><div class="meta">جلسه‌ی ${formatNumber(i.n)} · ${esc(formatJalaliDateTime(i.at))}${i.by?' · '+esc(i.by):''}${i.fin?' · پایان جراحی':''}${i.edits?' · '+formatNumber(i.edits)+' بار ویرایش':''}</div></div><button type="button" class="btn sm ghost" data-m42de="${esc(i.id)}" data-n="${i.n}">ویرایش جلسه</button></div>`).join('')}
/* sameDaySessions.t = when the list was last asked for (0 after a session is recorded or edited here; login asks from two places within a moment: once is enough;
   after a failed read only a forced one asks again at once, not every poll) */
async function loadSameDaySessions(force){if(currentRole!=='surgery'){sameDaySessions.items=[];renderSameDaySessions();return}if(Date.now()-sameDaySessions.t<(force?2000:30000)){renderSameDaySessions();return}sameDaySessions.t=Date.now();try{const r=await api('surgEditList',{},{prio:'bg'});sameDaySessions.items=r.items||[];renderSameDaySessions()}catch(e){sameDaySessions.t-=2000}}

function leaveSurgeryDaySessionEdit(v){try{if(v!=='surg'&&sameDaySessions.edit)clearSurgeryCorrection();if(v==='queue'&&currentRole==='surgery')setTimeout(()=>loadSameDaySessions(true),400)}catch(e){}}

/* the correction ends: called by clearSurgeryCorrection */
function endSameDaySessionEdit(){if(!sameDaySessions.edit)return;sameDaySessions.edit=null;const b=$('m42dBan');if(b)b.remove()}

function forgetSurgeryDaySessions(){sameDaySessions.items=[];sameDaySessions.t=0}

async function editSameDaySession(id,n){if(sameDaySessions.busy)return;sameDaySessions.busy=true;try{
  const j=await api('get',{id},{timeout:12000}),sg=j.surg||{},S=sg.sessions||[];
  if(S.length!==n||!S[n-1]){toast('این جلسه دیگر آخرین جلسه‌ی این بیمار نیست؛ ویرایش نمی‌شود.',1);sameDaySessions.t=0;loadSameDaySessions(true);return}
  const ses=S[n-1],h=(j.data||{}).h||{};
  if(!prepareSurgeryCorrectionDraft(id,n,ses,S.slice(0,n-1))){toast('حافظه‌ی این دستگاه پر است؛ ویرایش باز نشد.',1);return}
  sameDaySessions.edit={id,n,old:ses,seen:{s:surgerySessionMarks(S),v:(j.data||{})._v}};
  openSurg({fix:1,file:j,id,name:h.name||'',nid:h.nid||'',phone:h.phone||'',age:h.age||'',data:j.data,surg:Object.assign({},sg,{sessions:S.slice(0,-1),finished:false}),photo:j.photo||''});
  if(!surgeryDay||surgeryDay.id!==id){clearSurgeryCorrection();return}
  try{$('sg_fin').checked=!!sg.finished||j.queue==='surgdone';if($('sg_tmp'))$('sg_tmp').checked=!!Number(ses.tmp)}catch(e){}
  try{$('sgName').textContent=$('sgName').textContent+' · ویرایش';const old=$('m42dBan');if(old)old.remove();const d=document.createElement('div');d.id='m42dBan';d.className='banner info';d.setAttribute('role','status');
    d.textContent='در حال ویرایش جلسه‌ی '+formatNumber(n)+' که امروز ثبت شده است. هر چه لازم است کم و زیاد کنید و «ثبت جلسه» را بزنید؛ ثبت قبلی جایگزین می‌شود و انبار و مبلغ دوباره حساب می‌شود. اگر بدون ثبت بیرون بروید، جلسه‌ی قبلی سر جایش می‌ماند.';
    const v=$('viewSurg');v.insertBefore(d,v.firstChild)}catch(e){}
  try{const t=$('toast');if(t)t.hidden=true}catch(e){}
  }catch(e){toast(e.message,1)}finally{sameDaySessions.busy=false}}
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-m42de]');if(!t)return;e.preventDefault();editSameDaySession(t.dataset.m42de,Number(t.dataset.n))});});
__onReady(()=>{try{if(currentRole==='surgery')setTimeout(()=>loadSameDaySessions(true),1500)}catch(e){}});
