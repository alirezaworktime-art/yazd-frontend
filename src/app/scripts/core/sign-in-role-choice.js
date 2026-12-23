/* ---------- m42 (owner, 2026-11-17): staff accounts — (1) a person with several roles picks the cartable after login and may switch later;
   (2) the manager ticks several roles for one account; (3) the manager switches the shared password of a cartable off / on. ---------- */

const ALL_multiRoleAccounts=['staff','doctor','consultant','surgery','lab','inventory','manager','accountant'];
const L_multiRoleAccounts=r=>r==='surgery'?'پزشک (جراحی، چکاپ، پروتز)':(ROLE_LBL[r]||r);
const M_multiRoleAccounts={save:null};
/* every request says which cartable this person is working in */
function addWorkingRole(action,payload,opt,next){
  if(action==='userSave'&&M_multiRoleAccounts.save&&payload&&payload.u){payload=Object.assign({},payload,{u:Object.assign({},payload.u,{roles:M_multiRoleAccounts.save})});M_multiRoleAccounts.save=null}
  if(API.as&&!(payload&&payload.as))payload=Object.assign({as:API.as},payload||{});return next(action,payload,opt)}

const MULTI=()=>{try{return JSON.parse(localStorage.getItem('implantMulti')||'{}')}catch(e){return {}}};
const mark=(h,on)=>{if(!h)return;try{const m=MULTI();if(on)m[h]=1;else delete m[h];localStorage.setItem('implantMulti',JSON.stringify(m))}catch(e){}};
const setTile=r=>{LROLE=r;document.querySelectorAll('[data-lrole]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lrole===r));try{$('lgPwLbl').textContent='رمز ورود '+(ROLE_LBL[r]||'')}catch(e){}};
function askAccountRole(roles,title,cb){const s=mkSheet('m42Ch',`<h3>${esc(title)}</h3><p class="note">با همین رمز به این کارتابل‌ها دسترسی دارید. یکی را انتخاب کنید.</p><div class="m42t">${roles.map(r=>`<button type="button" class="btn${r===ROLE?' ghost':''}" data-m42pick="${r}">${esc(L_multiRoleAccounts(r))}${r===ROLE?' (الان)':''}</button>`).join('')}</div><div class="btns"><button type="button" class="btn ghost" data-m42pick="">انصراف</button></div>`);
  s.setAttribute('role','dialog');s.setAttribute('aria-modal','true');s.hidden=false;M_multiRoleAccounts.cb=cb;const f=s.querySelector('[data-m42pick]');if(f)f.focus()}
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-m42pick]');if(!t)return;const s=$('m42Ch');if(s)s.hidden=true;const cb=M_multiRoleAccounts.cb;M_multiRoleAccounts.cb=null;if(cb)cb(t.dataset.m42pick||'')});});
const swBtn=()=>{let b=$('m42Sw');if(!b){const o=$('tabOut');if(!o)return null;b=document.createElement('button');b.type='button';b.className='tab';b.id='m42Sw';b.title='تغییر کارتابل';b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h13l-3-3M20 16H7l3 3"/></svg><span>تغییر کارتابل</span>';b.hidden=true;o.parentNode.insertBefore(b,o)}return b};
const swShow=()=>{const b=swBtn();if(b)b.hidden=!(ROLE&&Array.isArray(API.roles)&&API.roles.length>1)};

function forgetWorkingRole(){API.as='';API.roles=null;const s=$('m42Ch');if(s)s.hidden=true;M_multiRoleAccounts.cb=null}

async function login(){const m=$('lgMsg'),pw=$('lg_pw').value;API.as='';API.roles=null;
  if(!CF_ON||FS_ON||IN_GAS)return loginToChosenRole();
  let h=null;try{h=await sha(pw)}catch(e){}
  if(h&&AUTHC()[LROLE]===h&&!MULTI()[h]){API.as=LROLE;const r=loginToChosenRole();   // known on this device: straight in, roles learnt in the background
    api('ping').then(j=>{if(Array.isArray(j.roles)){API.roles=j.roles;saveApi();if(j.roles.length>1){mark(h,true);try{const c=AUTHC();delete c[LROLE];localStorage.setItem('implantAuth',JSON.stringify(c))}catch(e){}}swShow()}}).catch(()=>{});return r}
  m.className='msg';m.textContent='در حال ورود…';API.pw=pw;let j;
  try{j=await api('ping')}catch(e){m.className='msg err';m.textContent=e.message;return}
  const fin=(k,keep)=>{if(h&&keep){const c=AUTHC();c[k.role]=h;try{localStorage.setItem('implantAuth',JSON.stringify(c))}catch(e){}}pwRemember(k.role,pw);enter(k)};
  if(!Array.isArray(j.roles)){if(j.role!==LROLE){API.pw='';m.className='msg err';m.textContent=`این رمز مربوط به ورود ${ROLE_LBL[j.role]||'دیگری'} است.`;return}fin(j,true);return}
  API.roles=j.roles;
  if(j.roles.length<2){mark(h,false);setTile(j.role);API.as=j.role;fin(j,true);return}
  mark(h,true);m.textContent='';
  askAccountRole(j.roles,'سلام '+(j.user||'')+'؛ کدام کارتابل؟',async r=>{if(!r){API.pw='';API.roles=null;return}
    API.as=r;setTile(r);m.className='msg';m.textContent='در حال ورود…';try{const k=await api('ping');API.roles=k.roles||j.roles;fin(k,false)}catch(e){m.className='msg err';m.textContent=e.message}})}

__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#m42Sw');if(!t)return;
  if(typeof dirty!=='undefined'&&dirty&&!$('viewForm').hidden){alertMsg('اول فرم را ذخیره کنید.');return}
  const roles=API.roles||[];askAccountRole(roles,'تغییر کارتابل',async r=>{if(!r||r===ROLE)return;const pw=API.pw;logout();API.pw=pw;API.roles=roles;API.as=r;setTile(r);const m=$('lgMsg');m.className='msg';m.textContent='در حال ورود…';
    try{const k=await api('ping');API.roles=k.roles||roles;enter(k)}catch(e2){m.className='msg err';m.textContent=e2.message}})});
/* after a reload */
try{if(API.pw&&ROLE)swShow()}catch(e){}});
