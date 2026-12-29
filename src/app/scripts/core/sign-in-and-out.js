/* the open session edits, the working role and the tiles are cleared first, then the page goes back to the sign-in form */
function signOut(){forgetSurgeryDaySessions();forgetWorkingRole();
  returnToSignIn();
  try{updateRoleSwitchButton()}catch(e){}
  try{renderSameDaySessions()}catch(e){}}
function returnToSignIn(){activeTile='';delete document.body.dataset.tile;const el=$('tiles');if(el)el.hidden=true;apiConnection.pw='';apiConnection.t='';currentRole='';currentUserName='';requestQueue.list.forEach(j=>{j.aborted=true;j.no(new Error('aborted'))});requestQueue.list=[];if(requestQueue.cur){requestQueue.cur.aborted=true;requestQueue.cur.ctrl&&requestQueue.cur.ctrl.abort()}queueVersion='';seenQueueIds=null;queueItems=[];stopPoll();saveApi();showView('login');$('lg_pw').type='password';$('lgShow').checked=false;prefillSavedPassword();$('lgUrlWrap').hidden=!!API_URL_DEFAULT||IN_GAS;$('lg_url').value=apiConnection.url||''}

/* applies the settings to the page; the attendance button follows the account type */
function applySettings(s){if(s)settings={...DEFAULT_SET,...s};settings.prices=settings.prices||{};syncBrandGroups(settings);try{fillRecep()}catch(e){}try{$('lgClinic').textContent=settings.clinic||'';if(currentRole)$('whoami').textContent=(currentUserName?currentUserName+' · ':'')+(ROLE_LBL[currentRole]||'')+(settings.clinic?' · '+settings.clinic:'')}catch(e){}try{localStorage.setItem('implantPlanSettings',JSON.stringify(settings))}catch(e){}
  if(planForm.status==='new'&&!planFormDirty){planForm=blankForm();renderForm()}else offerAddedGroupsOnOpenForm();markNoUserBodyClass()}
async function hashPassword(t){try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('implant|'+t));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}catch(e){return null}}
const readSavedAuthHashes=()=>{try{return JSON.parse(localStorage.getItem('implantAuth')||'{}')}catch(e){return {}}};
function enterWorkspace(j){currentRole=j.role;if(j.user!==undefined)currentUserName=j.user||'';apiConnection.role=currentRole;saveApi();if(j.settings)applySettings(j.settings);if(j.queue)applyQueue(j.queue);if(j.sender)$('cFrom').textContent=j.sender;$('lgMsg').textContent='';applyRole();openHomePage();startPoll();initBeepAudioContext();processOutbox()}
/* remembered passwords (per role, this device only) + the browser/phone password manager */
const readSavedPasswords=()=>{try{return JSON.parse(localStorage.getItem('implantPw')||'{}')}catch(e){return {}}};
function prefillSavedPassword(){const sv=readSavedPasswords();$('lg_user').value=loginRole;$('lg_pw').value=sv[loginRole]||'';let on=true;try{on=localStorage.getItem('implantPwOn')!=='0'}catch(e){}$('lgSave').checked=on}
function rememberPassword(role,pw){const sv=readSavedPasswords(),on=$('lgSave').checked;if(on&&pw)sv[role]=pw;else delete sv[role];
  try{localStorage.setItem('implantPw',JSON.stringify(sv));localStorage.setItem('implantPwOn',on?'1':'0')}catch(e){}
  if(on&&pw&&window.PasswordCredential&&navigator.credentials&&!IN_APP){try{navigator.credentials.store(new PasswordCredential({id:role,password:pw,name:ROLE_LBL[role]||role})).catch(()=>{})}catch(e){}}}
/* signs in to the role chosen on the page; submitLogin() (core/sign-in-role-choice.js) decides first whether the account has several roles */
async function loginToChosenRole(){const m=$('lgMsg');m.className='msg';m.textContent='در حال ورود…';
  if(!API_URL_DEFAULT&&!IN_GAS)apiConnection.url=$('lg_url').value.trim();apiConnection.pw=$('lg_pw').value;
  // a password that worked on this device before: go straight in with the cached inbox, verify in the background
  const h=await hashPassword(apiConnection.pw);
  if(h&&readSavedAuthHashes()[loginRole]===h&&(!FIRESTORE_ENABLED||apiConnection.t)){let q=null;try{q=JSON.parse(localStorage.getItem('implantQ:'+loginRole)||'null')}catch(e){}
    rememberPassword(loginRole,apiConnection.pw);enterWorkspace({role:loginRole,queue:q});
    api('ping').then(j=>{if(j.role!==currentRole){signOut();$('lgMsg').className='msg err';$('lgMsg').textContent=`این رمز مربوط به ورود ${ROLE_LBL[j.role]||'دیگری'} است.`;return}currentUserName=j.user||'';applySettings(j.settings);applyQueue(j.queue);if(j.sender)$('cFrom').textContent=j.sender}).catch(()=>{});return}
  try{const j=await api('ping');
    if(j.role!==loginRole){apiConnection.pw='';m.className='msg err';m.textContent=`این رمز مربوط به ورود ${ROLE_LBL[j.role]||'دیگری'} است.`;return}
    if(h){const c=readSavedAuthHashes();c[j.role]=h;try{localStorage.setItem('implantAuth',JSON.stringify(c))}catch(e){}}
    rememberPassword(j.role,apiConnection.pw);enterWorkspace(j)}
  catch(e){m.className='msg err';m.textContent=e.message}}
$('lgForm').addEventListener('submit',e=>{e.preventDefault();submitLogin()});
$('lgSave').addEventListener('change',e=>{try{localStorage.setItem('implantPwOn',e.target.checked?'1':'0')}catch(x){}if(!e.target.checked){const sv=readSavedPasswords();delete sv[loginRole];try{localStorage.setItem('implantPw',JSON.stringify(sv))}catch(x){}}});
prefillSavedPassword();
$('lgShow').addEventListener('change',e=>{$('lg_pw').type=e.target.checked?'text':'password'});

var currentUserName='';
