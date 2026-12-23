/* ---------- m42 (owner, 2026-11-17): staff accounts — (1) a person with several roles picks the cartable after login and may switch later;
   (2) the manager ticks several roles for one account; (3) the manager switches the shared password of a cartable off / on. ---------- */

const ALL_multiRoleAccounts=['staff','doctor','consultant','surgery','lab','inventory','manager','accountant'];
const getCartableRoleLabel=r=>r==='surgery'?'پزشک (جراحی، چکاپ، پروتز)':(ROLE_LBL[r]||r);
const multiRoleState={save:null};
/* every request says which cartable this person is working in */
function addWorkingRole(action,payload,opt,next){
  if(action==='userSave'&&multiRoleState.save&&payload&&payload.u){payload=Object.assign({},payload,{u:Object.assign({},payload.u,{roles:multiRoleState.save})});multiRoleState.save=null}
  if(apiConnection.as&&!(payload&&payload.as))payload=Object.assign({as:apiConnection.as},payload||{});return next(action,payload,opt)}

const readMultiRoleLogins=()=>{try{return JSON.parse(localStorage.getItem('implantMulti')||'{}')}catch(e){return {}}};
const markMultiRoleLogin=(h,on)=>{if(!h)return;try{const m=readMultiRoleLogins();if(on)m[h]=1;else delete m[h];localStorage.setItem('implantMulti',JSON.stringify(m))}catch(e){}};
const setTile=r=>{loginRole=r;document.querySelectorAll('[data-lrole]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lrole===r));try{$('lgPwLbl').textContent='رمز ورود '+(ROLE_LBL[r]||'')}catch(e){}};
function askAccountRole(roles,title,cb){const s=createSheet('m42Ch',`<h3>${esc(title)}</h3><p class="note">با همین رمز به این کارتابل‌ها دسترسی دارید. یکی را انتخاب کنید.</p><div class="m42t">${roles.map(r=>`<button type="button" class="btn${r===currentRole?' ghost':''}" data-m42pick="${r}">${esc(getCartableRoleLabel(r))}${r===currentRole?' (الان)':''}</button>`).join('')}</div><div class="btns"><button type="button" class="btn ghost" data-m42pick="">انصراف</button></div>`);
  s.setAttribute('role','dialog');s.setAttribute('aria-modal','true');s.hidden=false;multiRoleState.cb=cb;const f=s.querySelector('[data-m42pick]');if(f)f.focus()}
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-m42pick]');if(!t)return;const s=$('m42Ch');if(s)s.hidden=true;const cb=multiRoleState.cb;multiRoleState.cb=null;if(cb)cb(t.dataset.m42pick||'')});});
const ensureRoleSwitchButton=()=>{let b=$('m42Sw');if(!b){const o=$('tabOut');if(!o)return null;b=document.createElement('button');b.type='button';b.className='tab';b.id='m42Sw';b.title='تغییر کارتابل';b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h13l-3-3M20 16H7l3 3"/></svg><span>تغییر کارتابل</span>';b.hidden=true;o.parentNode.insertBefore(b,o)}return b};
const updateRoleSwitchButton=()=>{const b=ensureRoleSwitchButton();if(b)b.hidden=!(currentRole&&Array.isArray(apiConnection.roles)&&apiConnection.roles.length>1)};

function forgetWorkingRole(){apiConnection.as='';apiConnection.roles=null;const s=$('m42Ch');if(s)s.hidden=true;multiRoleState.cb=null}

async function submitLogin(){const m=$('lgMsg'),pw=$('lg_pw').value;apiConnection.as='';apiConnection.roles=null;
  if(!HAS_SERVER||FIRESTORE_ENABLED||IN_GAS)return loginToChosenRole();
  let h=null;try{h=await hashPassword(pw)}catch(e){}
  if(h&&readSavedAuthHashes()[loginRole]===h&&!readMultiRoleLogins()[h]){apiConnection.as=loginRole;const r=loginToChosenRole();   // known on this device: straight in, roles learnt in the background
    api('ping').then(j=>{if(Array.isArray(j.roles)){apiConnection.roles=j.roles;saveApi();if(j.roles.length>1){markMultiRoleLogin(h,true);try{const c=readSavedAuthHashes();delete c[loginRole];localStorage.setItem('implantAuth',JSON.stringify(c))}catch(e){}}updateRoleSwitchButton()}}).catch(()=>{});return r}
  m.className='msg';m.textContent='در حال ورود…';apiConnection.pw=pw;let j;
  try{j=await api('ping')}catch(e){m.className='msg err';m.textContent=e.message;return}
  const fin=(k,keep)=>{if(h&&keep){const c=readSavedAuthHashes();c[k.role]=h;try{localStorage.setItem('implantAuth',JSON.stringify(c))}catch(e){}}rememberPassword(k.role,pw);enterWorkspace(k)};
  if(!Array.isArray(j.roles)){if(j.role!==loginRole){apiConnection.pw='';m.className='msg err';m.textContent=`این رمز مربوط به ورود ${ROLE_LBL[j.role]||'دیگری'} است.`;return}fin(j,true);return}
  apiConnection.roles=j.roles;
  if(j.roles.length<2){markMultiRoleLogin(h,false);setTile(j.role);apiConnection.as=j.role;fin(j,true);return}
  markMultiRoleLogin(h,true);m.textContent='';
  askAccountRole(j.roles,'سلام '+(j.user||'')+'؛ کدام کارتابل؟',async r=>{if(!r){apiConnection.pw='';apiConnection.roles=null;return}
    apiConnection.as=r;setTile(r);m.className='msg';m.textContent='در حال ورود…';try{const k=await api('ping');apiConnection.roles=k.roles||j.roles;fin(k,false)}catch(e){m.className='msg err';m.textContent=e.message}})}

__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#m42Sw');if(!t)return;
  if(typeof planFormDirty!=='undefined'&&planFormDirty&&!$('viewForm').hidden){alertMsg('اول فرم را ذخیره کنید.');return}
  const roles=apiConnection.roles||[];askAccountRole(roles,'تغییر کارتابل',async r=>{if(!r||r===currentRole)return;const pw=apiConnection.pw;signOut();apiConnection.pw=pw;apiConnection.roles=roles;apiConnection.as=r;setTile(r);const m=$('lgMsg');m.className='msg';m.textContent='در حال ورود…';
    try{const k=await api('ping');apiConnection.roles=k.roles||roles;enterWorkspace(k)}catch(e2){m.className='msg err';m.textContent=e2.message}})});
/* after a reload */
try{if(apiConnection.pw&&currentRole)updateRoleSwitchButton()}catch(e){}});
