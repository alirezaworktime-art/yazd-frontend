/* ---- manager: several roles for one account ---- */
function rolesBox(){let b=$('m42Roles');if(b)return b;const sel=$('ua_role');if(!sel)return null;const lab=sel.closest('label');b=document.createElement('div');b.id='m42Roles';b.setAttribute('role','group');b.setAttribute('aria-label','نقش‌ها');
  b.innerHTML=ALL_multiRoleAccounts.map(r=>`<label><input type="checkbox" data-m42r="${r}">${esc(getCartableRoleLabel(r))}</label>`).join('');
  const w=document.createElement('div');w.className='f full';w.id='m42RolesW';w.innerHTML='<span>نقش‌ها (یک یا چند مورد)</span>';w.appendChild(b);const n=document.createElement('p');n.className='note';n.style.margin='0';n.textContent='کسی که چند نقش دارد با یک رمز وارد می‌شود و بعد از ورود کارتابل را انتخاب می‌کند.';w.appendChild(n);
  lab.hidden=true;lab.after(w);b.addEventListener('change',syncPrimaryRoleSelect);return b}
const readPickedRoles=()=>[...document.querySelectorAll('#m42Roles [data-m42r]:checked')].map(x=>x.dataset.m42r);
function syncPrimaryRoleSelect(){const p=readPickedRoles(),sel=$('ua_role');if(!sel)return;const v=p.includes('lab')?'lab':(p[0]||sel.value);if(sel.value!==v){sel.value=v}sel.dispatchEvent(new Event('change'))}
function renderAccountRoles(){try{const b=rolesBox();if(b){const e=accountsView.edit,R=e?(Array.isArray(e.roles)&&e.roles.length?e.roles:[e.role]):['staff'];
    b.querySelectorAll('[data-m42r]').forEach(x=>{x.checked=R.includes(x.dataset.m42r)});const sel=$('ua_role'),v=R.includes('lab')?'lab':R[0];if(sel&&sel.value!==v){sel.value=v;sel.dispatchEvent(new Event('change'))}}
    (accountsView.users||[]).forEach(u=>{if(!Array.isArray(u.roles)||u.roles.length<2)return;const bt=document.querySelector('#uaUsers [data-uedit="'+(window.CSS&&CSS.escape?CSS.escape(u.id):u.id)+'"]');const it=bt&&bt.closest('.item'),mt=it&&it.querySelector('.meta');if(!mt||mt.dataset.m42)return;mt.dataset.m42='1';
      mt.insertAdjacentHTML('afterbegin',`<b>${esc(u.roles.map(r=>ROLE_LBL[r]||r).join('، '))}</b>${u.role==='lab'?' · ':''}`);if(u.role!=='lab'){[...mt.childNodes].forEach(n=>{if(n.nodeType===3&&n.textContent.trim()===(ROLE_LBL[u.role]||u.role))n.textContent=''})}})}catch(e){console.error('m42 users',e)}}

__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#uaSave');if(!t||!$('m42Roles'))return;const p=readPickedRoles();
  if(!p.length){e.preventDefault();e.stopImmediatePropagation();const m=$('uaMsg');m.className='msg err';m.textContent='دست‌کم یک نقش انتخاب کنید.';return}multiRoleState.save=p},true);});
