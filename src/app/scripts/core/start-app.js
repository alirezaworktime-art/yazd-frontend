/* ---------- boot ---------- */
planForm=blankForm();
try{const s=JSON.parse(localStorage.getItem('implantPlanSettings')||'null');if(s)settings={...DEFAULT_SET,...s};syncBrandGroups(settings)}catch(e){}
try{$('lgClinic').textContent=settings.clinic||''}catch(e){}
renderForm();
if((apiConnection.url||IN_GAS||FIRESTORE_ENABLED)&&apiConnection.pw&&apiConnection.role&&(!FIRESTORE_ENABLED||apiConnection.t)){currentRole=apiConnection.role;applyRole();openHomePage();startPoll();processOutbox();
  api('ping').then(j=>{if(j.role!==currentRole){currentRole=j.role;apiConnection.role=currentRole;saveApi();applyRole();openHomePage()}currentUserName=j.user||'';applySettings(j.settings);applyQueue(j.queue);if(j.sender)$('cFrom').textContent=j.sender}).catch(()=>{})}
else if((apiConnection.url||IN_GAS||FIRESTORE_ENABLED)&&apiConnection.pw){api('ping').then(j=>{currentRole=j.role;apiConnection.role=currentRole;saveApi();applySettings(j.settings);if(j.sender)$('cFrom').textContent=j.sender;applyRole();openHomePage();startPoll();processOutbox()}).catch(err=>{signOut();$('lgMsg').className='msg err';$('lgMsg').textContent=err.message})}
else signOut();
