/* ---------- p4: personal accounts + change log (manager) ---------- */
/* Persian name of every recorded action (change log and «عملکرد هر نفر») */
const ACT_L={prosSess:'جلسه‌ی پروتز',prosRef:'ارجاع به پزشک پروتز',labStart:'شروع کار لابراتوار',labStep:'مرحله‌ی لابراتوار',labFile:'فایل لابراتوار',labDefs:'تعریف‌های لابراتوار',save:'ذخیره‌ی طرح',toConsult:'ارسال به مشاور',
  confirm:'تأیید طرح',queueAdd:'پذیرش بیمار',queueUpdate:'ویرایش پذیرش',queueReopen:'ارسال به پزشک',queueDelete:'حذف از صف',queueOpen:'باز کردن از صف',toSurgery:'ارسال به جراحی',surgSave:'ثبت جلسه‌ی جراحی',
  settleDone:'تسویه‌ی اختلاف جراحی',payAdd:'ثبت پرداخت',paySet:'تغییر یا حذف پرداخت',prosSet:'مرحله‌ی پروتز',prosMap:'پایه و پونتیک',labNew:'سفارش لابراتوار',labSet:'تغییر سفارش لابراتوار',apptSave:'ثبت یا جابه‌جایی نوبت',
  apptSet:'وضعیت نوبت',taskDone:'کار پیگیری',undecided:'ثبت تصمیم‌نگرفته',undecidedSet:'نتیجه‌ی پیگیری طرح',patLink:'لینک بیمار',setFile:'فایل PDF طرح',setPhoto:'عکس بیمار',settings:'تغییر تنظیمات',invMove:'ورود یا خروج انبار',
  invItem:'قلم انبار',fileAdd:'افزودن عکس یا مدرک',fileDel:'حذف عکس یا مدرک',userSave:'حساب کاربری',intakeNew:'ساخت فرم آنلاین',intakeDel:'حذف فرم آنلاین',rxSave:'قالب نسخه',rxGive:'دستور و نسخه‌ی بیمار',
  wbSnooze:'پیگیری بازگشت بیمار',attMark:'ورود و خروج',attIps:'اینترنت کلینیک',expAdd:'ثبت هزینه',expDel:'حذف هزینه',cashClose:'بستن صندوق',cin:'ورود امانی',cset:'تسویه با تأمین‌کننده',consign:'امانی',loan:'امانت',
  loanret:'برگشت امانت',assets:'دارایی‌ها',assetSave:'ثبت دارایی',assetLog:'سابقه‌ی دارایی',assetEvent:'رویداد دارایی',kits:'کیت‌ها',kitSave:'ثبت کیت',kitOut:'خروج کیت',kitIn:'برگشت کیت',kitlog:'سابقه‌ی کیت',genNew:'ساخت داده',
  gen:'ساخت داده',chart:'نمودار',bookLost:'انصراف از نوبت',bookUndo:'برگرداندن انصراف',surgStop:'توقف درمان',discharge:'ترخیص',refundPay:'پرداخت استرداد',prosAct:'مرحله‌ی پروتز',lab4New:'سفارش لابراتوار',sendDoc:'ارسال به پزشک',
  apptRef:'ارجاع نوبت به پزشک',evUndo:'برگرداندن تغییر',fxFile:'پرونده‌ی جا مانده',fxNote:'توضیح پرونده',fxArc:'پرونده‌ی جا مانده',finSync:'همگام‌سازی حسابداری',finCatalog:'فهرست حسابداری',finCatSave:'تنظیمات حسابداری',
  finSuggest:'پیشنهاد صورتحساب',finInvSave:'ثبت صورتحساب',finInvVoid:'ابطال صورتحساب',finInvList:'فهرست صورتحساب‌ها',finMove:'دریافت / پرداخت',finChqo:'چک صادره',finChqoList:'چک‌های صادره',finDocVoid:'ابطال سند',
  finRec:'تطبیق بانکی',finJournal:'دفتر روزنامه',finTrial:'تراز',finLedger:'دفتر کل',finParties:'اشخاص',finPayee:'ذی‌نفع',finStatements:'صورت‌های مالی',finDash:'داشبورد مالی',finProfit:'سود',finXl:'دفتر اکسل',
  finXlForm:'فرم ثبت اکسل',finXlWork:'دفتر اکسل',finXlSheet:'برگه‌ی اکسل',finBudget:'بودجه',finTax:'مالیات و بیمه',finPayroll:'حقوق',finPayrollSave:'ثبت حقوق',ping:'ورود',invGet:'انبار',invFin:'خرید و بها',invReport:'گزارش انبار',
  mgrReport:'گزارش مدیریتی',invRecv:'رسید انبار',invCount:'انبارگردانی',invSup:'تأمین‌کننده',invBudget:'بودجه‌ی خرید',invPo:'سفارش خرید',inv3:'انبار (ورود، خروج، امانت)',list:'بایگانی',get:'دیدن پرونده',pdfFull:'PDF کامل پرونده',
  queue:'صف',fx5SurgCancel:'لغو جلسه‌ی جراحی',refundList:'استردادها',fx4Allow:'اجازه‌ی ادامه',fx4Refund:'استرداد',fx4RefundCancel:'لغو استرداد',posList:'کارتخوان‌ها',posSave:'ثبت کارتخوان',events:'تاریخچه',fileGet:'دیدن تصویر',
  userList:'کاربران',auditList:'سابقه‌ی تغییرات',prosList:'پروتزها',lab4Pats:'بیماران لابراتوار',lab4Find:'جست‌وجوی لابراتوار',lab5:'کار لابراتوار',labList:'سفارش‌های لابراتوار',labOrder:'سفارش لابراتوار',
  labRet:'برگشت کار لابراتوار',apptList:'نوبت‌ها',stats:'داشبورد',rxGet:'نسخه',winback:'بازگشت بیماران',attMe:'حضور',attReport:'گزارش حضور',perf:'عملکرد',cashDay:'صندوق روز',accReport:'گزارش حسابداری',
  fa1eBack:'ثبت سهم پزشک پرونده‌های کاغذی',pwShared:'رمز مشترک کارتابل',surgEdit:'ویرایش جلسه‌ی جراحی',surgFix:'اصلاح جلسه‌ی جراحی',m43Save:'تعرفه و سهم پزشکان',m43Apply:'اعمال تعرفه روی صورتحساب‌های امروز',
  surgDrop:'حذف جلسه‌ی تکراری جراحی (مدیر)',
  m1Rep:'گزارش مالی و پرونده‌ها',invCat:'تطبیق قلم انبار با فهرست جراحی',m14Save:'خدمات و پزشکان حسابداری',m14Cat:'خدمات و پزشکان حسابداری',arc6Meta:'پرونده‌ی جا مانده',
  m61:'ادامه‌ی درمان پروتز',hlReturn:'عودت هیلینگ',cl15ChqMark:'علامت چک ثبت‌نشده',depEdit:'اصلاح بیعانه',payEdit:'اصلاح پرداخت',creditMove:'انتقال بستانکاری',
  m50PayMode:'روش پرداخت',rcmJoint:'تسویه‌ی مشترک',rcmRedo:'مبلغ کاشت مجدد',pl10Brand:'انتخاب برند',q7Plan:'انتخاب طرح در پذیرش',q9Allow:'ارجاع به جراحی بدون تسویه',
  m54Close:'بستن پرونده',m54Surg:'ثبت تکمیلی جراحی',fx7aLeft:'رفتن بیمار',fx7aName:'نام بیمار',td1Reshare:'بازسازی سهم پزشکان',sec6:'اصلاح سندهای پرداخت',
  fix5:'اصلاح تسویه‌ی تخفیف نقدی'};
/* m1Rep carries several works: the row names the one that was done */
const M1REP_L={ptDel:'حذف کامل پرونده',ptRest:'برگرداندن پرونده‌ی حذف‌شده',drRxc:'کد رهگیری دارو',drMapSave:'جدول تطبیق گزارش پزشکان'};
function auditActionLabel(r){let s={};if(r.action==='m1Rep')try{s=JSON.parse(r.info||'{}')}catch(e){}return M1REP_L[s.op]||ACT_L[r.action]||r.action}
const UA={users:[],items:[],f:{from:'',to:'',user:'',act:''},edit:null,more:true};
function uaInfo(r){let s={};try{s=JSON.parse(r.info||'{}')}catch(e){}const o=[];
  if(s.patient)o.push(s.patient);if(s.pay)o.push((PAY_K[s.pay.kind]||s.pay.kind||'')+' '+fa(s.pay.amount||0)+(s.pay.due?' · سررسید '+jDay(s.pay.due):''));
  if(s.pays)o.push(fa(s.pays.n)+' پرداخت، جمع '+fa(s.pays.sum));if(s.appt)o.push((AKL[s.appt.kind]||'')+' '+(s.appt.day?jDay(s.appt.day):'')+' '+faD(s.appt.time||''));
  if(s.stage)o.push(PSTN[s.stage]||s.stage);if(s.st)o.push(String(s.st));if(s.rep)o.push('تکرار');if(s.undo)o.push('برگرداندن');if(s.file)o.push(IMKL[s.file.kind]||'');
  if(s.user)o.push(s.user.name+' ('+(ROLE_LBL[s.user.role]||s.user.role)+')'+(s.user.active===false?' · غیرفعال':'')+(s.user.pw?' · رمز تغییر کرد':''));
  if(s.settings)o.push(fa(s.settings.length)+' مورد');if(s.note)o.push('«'+s.note+'»');if(s.teeth)o.push(fa(s.teeth)+' دندان');return o.join(' · ')}
async function loadUsers(more){try{if(!more){const u=await api('userList');UA.users=u.items||[];UA.items=[]}
    const f=UA.f,p={limit:200};if(f.from)p.from=parseJ(f.from);if(f.to)p.to=parseJ(f.to);if(f.user)p.user=f.user;if(f.act)p.act=f.act;if(more&&UA.items.length)p.before=UA.items[UA.items.length-1].n;
    const a=await api('auditList',p);UA.items=UA.items.concat(a.items||[]);UA.more=(a.items||[]).length>=200;renderUsers()}catch(e){$('uaList').innerHTML=`<div class="empty">${esc(e.message)}</div>`}}
/* the accounts page: the lab's staff are a list of their own under the other accounts */
function renderUsers(){const lab=UA.users.filter(u=>u.role==='lab');
  renderAccountList(UA.users.filter(u=>u.role!=='lab'));
  renderLabStaffAccounts(lab);
  renderAccountRoles();
  try{loadSharedPasswords()}catch(e){}}
function renderAccountList(U){const e=UA.edit||{};
  $('uaUsers').innerHTML=U.length?U.map(u=>`<div class="item${u.active?'':' off'}"><div class="row1"><div><span class="nm">${esc(u.name)}</span><div class="meta">${esc(ROLE_LBL[u.role]||u.role)}${u.active?'':' · <b class="late">غیرفعال</b>'}</div></div>
    <div class="acts"><button class="btn sm ghost" type="button" data-uedit="${esc(u.id)}">ویرایش / رمز تازه</button><button class="btn sm ghost" type="button" data-uact="${esc(u.id)}">${u.active?'غیرفعال کردن':'فعال کردن'}</button></div></div></div>`).join(''):'<div class="empty">هنوز حساب شخصی ساخته نشده. رمزهای مشترک هر نقش مثل قبل کار می‌کنند.</div>';
  $('uaFormT').textContent=e.id?'ویرایش حساب «'+e.name+'»':'حساب تازه';$('ua_name').value=e.name||'';$('ua_role').value=e.role||'staff';$('ua_pw').value='';$('ua_pw').placeholder=e.id?'خالی بگذارید تا رمز عوض نشود':'دست‌کم ۶ حرف یا رقم';$('uaCancel').hidden=!e.id;
  const us=[...new Set(U.map(u=>u.name))];$('ua_fuser').innerHTML='<option value="">همه</option>'+us.map(n=>`<option${UA.f.user===n?' selected':''}>${esc(n)}</option>`).join('');
  $('ua_fact').innerHTML='<option value="">همه‌ی کارها</option>'+Object.keys(ACT_L).map(k=>`<option value="${k}"${UA.f.act===k?' selected':''}>${esc(ACT_L[k])}</option>`).join('');
  $('uaList').innerHTML=UA.items.length?UA.items.map(r=>`<div class="item ua"><div class="row1"><div><span class="nm">${esc(auditActionLabel(r))}</span>${r.pname?` <span class="meta">· ${esc(r.pname)}</span>`:''}<div class="meta">${esc(uaInfo(r))}</div></div>
    <div class="meta" style="text-align:left;min-width:min-content"><span style="white-space:nowrap">${esc(jt(r.at))}</span><br><b>${esc(r.who||r.user||'رمز مشترک')}</b>${r.wk==='r'?'':' · '+esc(ROLE_LBL[r.role]||r.role)}</div></div></div>`).join('')+(UA.more?'<button class="btn ghost" type="button" id="uaMore" style="width:100%;margin-top:8px">موارد قدیمی‌تر</button>':''):'<div class="empty">در این بازه کاری ثبت نشده.</div>'}

document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('button');if(!t)return;
  if(t.id==='tabUsers'){if(dirty&&!$('viewForm').hidden){alertMsg('اول فرم را ذخیره کنید.');return}show('users');return}
  if(t.dataset.uedit){UA.edit=UA.users.find(u=>u.id===t.dataset.uedit)||null;renderUsers();$('ua_name').focus();return}
  if(t.id==='uaCancel'){UA.edit=null;renderUsers();return}
  if(t.id==='uaGen'){const A='abcdefghjkmnpqrstuvwxyz23456789';let p='';const r=crypto.getRandomValues(new Uint32Array(8));r.forEach(v=>p+=A[v%A.length]);$('ua_pw').value=p;$('ua_pw').type='text';return}
  if(t.id==='uaSave'){const m=$('uaMsg');t.disabled=true;try{await api('userSave',{u:{id:UA.edit&&UA.edit.id||'',name:$('ua_name').value,role:$('ua_role').value,pw:$('ua_pw').value,lab:readLabStaffAccountForm(),active:UA.edit?(!!UA.edit.active||(!UA.edit.hp&&!!$('ua_pw').value)):true}});m.className='msg ok';m.textContent='ذخیره شد. رمز را به خود شخص بدهید؛ با همان نقش و این رمز وارد می‌شود.';UA.edit=null;loadUsers()}catch(err){m.className='msg err';m.textContent=err.message}finally{t.disabled=false}return}
  if(t.dataset.uact){const u=UA.users.find(x=>x.id===t.dataset.uact);if(!u)return;t.disabled=true;try{await api('userSave',{u:{id:u.id,name:u.name,role:u.role,active:!u.active}});loadUsers()}catch(err){alertMsg(err.message)}finally{t.disabled=false}return}
  if(t.id==='uaFilter'){UA.f={from:$('ua_from').value.trim(),to:$('ua_to').value.trim(),user:$('ua_fuser').value,act:$('ua_fact').value};loadUsers();return}
  if(t.id==='uaMore'){loadUsers(true);return}});
