const accountsView={users:[],items:[],f:{from:'',to:'',user:'',act:''},edit:null,more:true};
function describeLogEntry(r){let s={};try{s=JSON.parse(r.info||'{}')}catch(e){}const o=[];
  if(s.patient)o.push(s.patient);if(s.pay)o.push((PAYMENT_KIND_NAMES[s.pay.kind]||s.pay.kind||'')+' '+formatNumber(s.pay.amount||0)+(s.pay.due?' · سررسید '+formatJalaliDay(s.pay.due):''));
  if(s.pays)o.push(formatNumber(s.pays.n)+' پرداخت، جمع '+formatNumber(s.pays.sum));if(s.appt)o.push((APPOINTMENT_KIND_LABELS[s.appt.kind]||'')+' '+(s.appt.day?formatJalaliDay(s.appt.day):'')+' '+toPersianDigits(s.appt.time||''));
  if(s.stage)o.push(PROSTHESIS_STAGE_NAMES[s.stage]||s.stage);if(s.st)o.push(String(s.st));if(s.rep)o.push('تکرار');if(s.undo)o.push('برگرداندن');if(s.file)o.push(IMAGE_KIND_LABELS[s.file.kind]||'');
  if(s.user)o.push(s.user.name+' ('+(ROLE_LBL[s.user.role]||s.user.role)+')'+(s.user.active===false?' · غیرفعال':'')+(s.user.pw?' · رمز تغییر کرد':''));
  if(s.settings)o.push(formatNumber(s.settings.length)+' مورد');if(s.note)o.push('«'+s.note+'»');if(s.teeth)o.push(formatNumber(s.teeth)+' دندان');return o.join(' · ')}
async function loadUsers(more){try{if(!more){const u=await api('userList');accountsView.users=u.items||[];accountsView.items=[]}
    const f=accountsView.f,p={limit:200};if(f.from)p.from=parseJalaliDate(f.from);if(f.to)p.to=parseJalaliDate(f.to);if(f.user)p.user=f.user;if(f.act)p.act=f.act;if(more&&accountsView.items.length)p.before=accountsView.items[accountsView.items.length-1].n;
    const a=await api('auditList',p);accountsView.items=accountsView.items.concat(a.items||[]);accountsView.more=(a.items||[]).length>=200;renderUsers()}catch(e){$('uaList').innerHTML=`<div class="empty">${esc(e.message)}</div>`}}
/* the accounts page: the lab's staff are a list of their own under the other accounts */
function renderUsers(){const lab=accountsView.users.filter(u=>u.role==='lab');
  renderAccountList(accountsView.users.filter(u=>u.role!=='lab'));
  renderLabStaffAccounts(lab);
  renderAccountRoles();
  try{loadSharedPasswords()}catch(e){}}
function renderAccountList(U){const e=accountsView.edit||{};
  $('uaUsers').innerHTML=U.length?U.map(u=>`<div class="item${u.active?'':' off'}"><div class="row1"><div><span class="nm">${esc(u.name)}</span><div class="meta">${esc(ROLE_LBL[u.role]||u.role)}${u.active?'':' · <b class="late">غیرفعال</b>'}</div></div>
    <div class="acts"><button class="btn sm ghost" type="button" data-uedit="${esc(u.id)}">ویرایش / رمز تازه</button><button class="btn sm ghost" type="button" data-uact="${esc(u.id)}">${u.active?'غیرفعال کردن':'فعال کردن'}</button></div></div></div>`).join(''):'<div class="empty">هنوز حساب شخصی ساخته نشده. رمزهای مشترک هر نقش مثل قبل کار می‌کنند.</div>';
  $('uaFormT').textContent=e.id?'ویرایش حساب «'+e.name+'»':'حساب تازه';$('ua_name').value=e.name||'';$('ua_role').value=e.role||'staff';$('ua_pw').value='';$('ua_pw').placeholder=e.id?'خالی بگذارید تا رمز عوض نشود':'دست‌کم ۶ حرف یا رقم';$('uaCancel').hidden=!e.id;
  const us=[...new Set(U.map(u=>u.name))];$('ua_fuser').innerHTML='<option value="">همه</option>'+us.map(n=>`<option${accountsView.f.user===n?' selected':''}>${esc(n)}</option>`).join('');
  $('ua_fact').innerHTML='<option value="">همه‌ی کارها</option>'+Object.keys(ACTION_LABELS).map(k=>`<option value="${k}"${accountsView.f.act===k?' selected':''}>${esc(ACTION_LABELS[k])}</option>`).join('');
  $('uaList').innerHTML=accountsView.items.length?accountsView.items.map(r=>`<div class="item ua"><div class="row1"><div><span class="nm">${esc(auditActionLabel(r))}</span>${r.pname?` <span class="meta">· ${esc(r.pname)}</span>`:''}<div class="meta">${esc(describeLogEntry(r))}</div></div>
    <div class="meta" style="text-align:left;min-width:min-content"><span style="white-space:nowrap">${esc(formatJalaliDateTime(r.at))}</span><br><b>${esc(r.who||r.user||'رمز مشترک')}</b>${r.wk==='r'?'':' · '+esc(ROLE_LBL[r.role]||r.role)}</div></div></div>`).join('')+(accountsView.more?'<button class="btn ghost" type="button" id="uaMore" style="width:100%;margin-top:8px">موارد قدیمی‌تر</button>':''):'<div class="empty">در این بازه کاری ثبت نشده.</div>'}

document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('button');if(!t)return;
  if(t.id==='tabUsers'){if(planFormDirty&&!$('viewForm').hidden){alertMsg('اول فرم را ذخیره کنید.');return}showView('users');return}
  if(t.dataset.uedit){accountsView.edit=accountsView.users.find(u=>u.id===t.dataset.uedit)||null;renderUsers();$('ua_name').focus();return}
  if(t.id==='uaCancel'){accountsView.edit=null;renderUsers();return}
  if(t.id==='uaGen'){const A='abcdefghjkmnpqrstuvwxyz23456789';let p='';const r=crypto.getRandomValues(new Uint32Array(8));r.forEach(v=>p+=A[v%A.length]);$('ua_pw').value=p;$('ua_pw').type='text';return}
  if(t.id==='uaSave'){const m=$('uaMsg');t.disabled=true;try{await api('userSave',{u:{id:accountsView.edit&&accountsView.edit.id||'',name:$('ua_name').value,role:$('ua_role').value,pw:$('ua_pw').value,lab:readLabStaffAccountForm(),active:accountsView.edit?(!!accountsView.edit.active||(!accountsView.edit.hp&&!!$('ua_pw').value)):true}});m.className='msg ok';m.textContent='ذخیره شد. رمز را به خود شخص بدهید؛ با همان نقش و این رمز وارد می‌شود.';accountsView.edit=null;loadUsers()}catch(err){m.className='msg err';m.textContent=err.message}finally{t.disabled=false}return}
  if(t.dataset.uact){const u=accountsView.users.find(x=>x.id===t.dataset.uact);if(!u)return;t.disabled=true;try{await api('userSave',{u:{id:u.id,name:u.name,role:u.role,active:!u.active}});loadUsers()}catch(err){alertMsg(err.message)}finally{t.disabled=false}return}
  if(t.id==='uaFilter'){accountsView.f={from:$('ua_from').value.trim(),to:$('ua_to').value.trim(),user:$('ua_fuser').value,act:$('ua_fact').value};loadUsers();return}
  if(t.id==='uaMore'){loadUsers(true);return}});
