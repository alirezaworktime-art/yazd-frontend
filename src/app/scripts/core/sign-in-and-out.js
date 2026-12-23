/* the open session edits, the working role and the tiles are cleared first, then the page goes back to the sign-in form */
function logout(){forgetSurgeryDaySessions();forgetWorkingRole();
  returnToSignIn();
  try{swShow()}catch(e){}
  try{draw()}catch(e){}}
function returnToSignIn(){TILE='';delete document.body.dataset.tile;const el=$('tiles');if(el)el.hidden=true;API.pw='';API.t='';ROLE='';USERNAME='';RQ.list.forEach(j=>{j.aborted=true;j.no(new Error('aborted'))});RQ.list=[];if(RQ.cur){RQ.cur.aborted=true;RQ.cur.ctrl&&RQ.cur.ctrl.abort()}QV='';QSEEN=null;QITEMS=[];stopPoll();saveApi();show('login');$('lg_pw').type='password';$('lgShow').checked=false;pwPrefill();$('lgUrlWrap').hidden=!!API_URL_DEFAULT||IN_GAS;$('lg_url').value=API.url||''}

/* applySettings layers merged here: base, ux6 (attendance button by account type, at the end) */
function applySettings(s){if(s)SET={...DEFAULT_SET,...s};SET.prices=SET.prices||{};try{fillRecep()}catch(e){}try{$('lgClinic').textContent=SET.clinic||'';if(ROLE)$('whoami').textContent=(USERNAME?USERNAME+' · ':'')+(ROLE_LBL[ROLE]||'')+(SET.clinic?' · '+SET.clinic:'')}catch(e){}try{localStorage.setItem('implantPlanSettings',JSON.stringify(SET))}catch(e){}
  if(F.status==='new'&&!dirty){F=blankForm();renderForm()}markNoUserBodyClass()}
async function sha(t){try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('implant|'+t));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}catch(e){return null}}
const AUTHC=()=>{try{return JSON.parse(localStorage.getItem('implantAuth')||'{}')}catch(e){return {}}};
function enter(j){ROLE=j.role;if(j.user!==undefined)USERNAME=j.user||'';API.role=ROLE;saveApi();if(j.settings)applySettings(j.settings);if(j.queue)applyQueue(j.queue);if(j.sender)$('cFrom').textContent=j.sender;$('lgMsg').textContent='';applyRole();home();startPoll();initBeepAudioContext();processOutbox()}
/* remembered passwords (per role, this device only) + the browser/phone password manager */
const PWS=()=>{try{return JSON.parse(localStorage.getItem('implantPw')||'{}')}catch(e){return {}}};
function pwPrefill(){const sv=PWS();$('lg_user').value=LROLE;$('lg_pw').value=sv[LROLE]||'';let on=true;try{on=localStorage.getItem('implantPwOn')!=='0'}catch(e){}$('lgSave').checked=on}
function pwRemember(role,pw){const sv=PWS(),on=$('lgSave').checked;if(on&&pw)sv[role]=pw;else delete sv[role];
  try{localStorage.setItem('implantPw',JSON.stringify(sv));localStorage.setItem('implantPwOn',on?'1':'0')}catch(e){}
  if(on&&pw&&window.PasswordCredential&&navigator.credentials&&!IN_APP){try{navigator.credentials.store(new PasswordCredential({id:role,password:pw,name:ROLE_LBL[role]||role})).catch(()=>{})}catch(e){}}}
/* signs in to the role chosen on the page; login() (manager/multi-role-accounts.js) decides first whether the account has several roles */
async function loginToChosenRole(){const m=$('lgMsg');m.className='msg';m.textContent='در حال ورود…';
  if(!API_URL_DEFAULT&&!IN_GAS)API.url=$('lg_url').value.trim();API.pw=$('lg_pw').value;
  // a password that worked on this device before: go straight in with the cached inbox, verify in the background
  const h=await sha(API.pw);
  if(h&&AUTHC()[LROLE]===h&&(!FS_ON||API.t)){let q=null;try{q=JSON.parse(localStorage.getItem('implantQ:'+LROLE)||'null')}catch(e){}
    pwRemember(LROLE,API.pw);enter({role:LROLE,queue:q});
    api('ping').then(j=>{if(j.role!==ROLE){logout();$('lgMsg').className='msg err';$('lgMsg').textContent=`این رمز مربوط به ورود ${ROLE_LBL[j.role]||'دیگری'} است.`;return}USERNAME=j.user||'';applySettings(j.settings);applyQueue(j.queue);if(j.sender)$('cFrom').textContent=j.sender}).catch(()=>{});return}
  try{const j=await api('ping');
    if(j.role!==LROLE){API.pw='';m.className='msg err';m.textContent=`این رمز مربوط به ورود ${ROLE_LBL[j.role]||'دیگری'} است.`;return}
    if(h){const c=AUTHC();c[j.role]=h;try{localStorage.setItem('implantAuth',JSON.stringify(c))}catch(e){}}
    pwRemember(j.role,API.pw);enter(j)}
  catch(e){m.className='msg err';m.textContent=e.message}}
$('lgForm').addEventListener('submit',e=>{e.preventDefault();login()});
$('lgSave').addEventListener('change',e=>{try{localStorage.setItem('implantPwOn',e.target.checked?'1':'0')}catch(x){}if(!e.target.checked){const sv=PWS();delete sv[LROLE];try{localStorage.setItem('implantPw',JSON.stringify(sv))}catch(x){}}});
pwPrefill();
$('lgShow').addEventListener('change',e=>{$('lg_pw').type=e.target.checked?'text':'password'});

var USERNAME='';
