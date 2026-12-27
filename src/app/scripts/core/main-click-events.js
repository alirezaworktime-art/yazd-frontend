document.addEventListener('click',async e=>{const t=e.target.closest('button');if(!t)return;
  if(t.dataset.lrole){loginRole=t.dataset.lrole;document.querySelectorAll('[data-lrole]').forEach(b=>b.setAttribute('aria-pressed',b===t));$('lgPwLbl').textContent='رمز ورود '+(ROLE_LBL[loginRole]||'');prefillSavedPassword();$('lg_pw').focus();return}
  if(t.id==='tabOut'){if(planFormDirty&&!t.dataset.armed){t.dataset.armed='1';alertMsg('تغییرات این فرم ذخیره نشده. برای خروج دوباره بزنید.');setTimeout(()=>delete t.dataset.armed,4000);return}delete t.dataset.armed;signOut();return}
  if(t.id==='tabQueue'){if(planFormDirty&&!t.dataset.armed){t.dataset.armed='1';alertMsg('تغییرات این فرم ذخیره نشده. برای رفتن به کارتابل دوباره بزنید.');setTimeout(()=>delete t.dataset.armed,4000);return}
    delete t.dataset.armed;planFormDirty=false;showView('queue');pollQueue(true);return}
  if(t.id==='tabRecep'){showView('recep');pollQueue(true);return}
  if(t.dataset.qopen){openQueuePatient(t);return}
  if(t.id==='rcSend'){submitReceptionForm(t);return}
  if(t.id==='rcCancel'){resetReceptionForm();$('rcMsg').textContent='';$('rcSheet').hidden=true;return}
  if(t.dataset.qedit){editQueuePatient(t.dataset.qedit);return}
  if(t.dataset.qdel){if(!t.dataset.armed){t.dataset.armed='1';t.textContent='مطمئنید؟ دوباره بزنید';setTimeout(()=>{if(t.isConnected){delete t.dataset.armed;t.textContent='حذف از صف'}},4000);return}
    t.disabled=true;try{await api('queueDelete',{id:t.dataset.qdel});if(editedPatientId===t.dataset.qdel)resetReceptionForm();pollQueue(true)}catch(err){$('rcMsg').className='msg err';$('rcMsg').textContent=err.message;t.disabled=false}return}
  if(t.id==='tabList'){if(planFormDirty&&!t.dataset.armed){t.dataset.armed='1';alertMsg('تغییرات این فرم ذخیره نشده. برای رفتن به بایگانی دوباره بزنید.');setTimeout(()=>delete t.dataset.armed,4000);return}
    delete t.dataset.armed;showView('list');loadList();return}
  if(t.id==='tabNew'){openForm(blankForm());return}
  if(t.id==='tabSet'){$('set_recep').value=(settings.recep||[]).join('\n');try{$('set_hol').value=(settings.holidays||[]).map(d=>formatJalaliDay(d+'T12:00:00Z')).join('\n')}catch(e){}$('setPriceW').hidden=currentRole==='doctor';$('set_invpw').value='';$('set_invpwN').textContent=settings.invPwSet?'رمز انباردار تعیین شده است. برای عوض کردنش رمز تازه را بنویسید؛ خالی بماند عوض نمی‌شود.':'هنوز رمزی برای انباردار تعیین نشده. یک رمز (حداقل ۴ حرف، متفاوت با رمزهای دیگر) بنویسید و ذخیره کنید.';$('set_surgpw').value='';$('set_surgpwN').textContent=settings.surgPwSet?'رمز دستیار جراحی تعیین شده است. برای عوض کردنش رمز تازه را بنویسید؛ خالی بماند عوض نمی‌شود.':'هنوز رمزی برای دستیار جراحی تعیین نشده. یک رمز (حداقل ۴ حرف، متفاوت با رمزهای دیگر) بنویسید و ذخیره کنید.';$('set_cat').value=formatCatalogText(settings.catalog||[]);$('set_to').value=settings.recipient||'';$('set_clinic').value=settings.clinic||'';$('set_doctor').value=settings.doctor||'';$('set_phone').value=settings.phone||'';renderPriceSettings();$('sMsg').textContent='';$('sSheet').hidden=false;return}
  if(t.id==='sClose'){$('sSheet').hidden=true;return}
  if(t.id==='sOut'){$('sSheet').hidden=true;signOut();return}
  if(t.id==='sSave'){const to=$('set_to').value.trim(),m=$('sMsg');
    if(to&&!validEmail(to)){m.className='msg err';m.textContent='ایمیل گیرنده درست نیست.';return}
    const s={recipient:to,clinic:$('set_clinic').value.trim(),doctor:$('set_doctor').value.trim(),phone:$('set_phone').value.trim(),prices:readPriceSettings(),recep:$('set_recep').value.split(/\n+/).map(x=>x.trim()).filter(Boolean).slice(0,30),holidays:$('set_hol').value.split(/\n+/).map(x=>parseJalaliDate(x.trim())).filter(Boolean).slice(0,60)};
    const cat=parseCatalogText($('set_cat').value);if(cat.err){m.className='msg err';m.textContent=cat.err;return}const s2=Object.assign({},s,{catalog:cat.list});s2.docs=$('set_docs').value.split(/\n+/).map(x=>x.trim()).filter(Boolean).slice(0,30);s2.surgeon=$('set_surgeon').value.trim();{const o={};document.querySelectorAll('[data-cons2]').forEach(t=>{o[t.dataset.cons2]=t.value.trim()});s2.cons2=o}s2.prosDoc=($('set_prosdoc')||{value:''}).value.trim();s2.assts=$('set_assts').value.split(/\n+/).map(x=>x.trim()).filter(Boolean).slice(0,20);if($('set_nonclin'))s2.nonClin=$('set_nonclin').value.split(/\n+/).map(x=>x.trim()).filter(Boolean).slice(0,30);s2.cap=$('set_cap').value.trim();s2.consent=$('set_consent').value.trim()===DEFAULT_CONSENT.trim()?'':$('set_consent').value.trim();if($('set_anes')){const a=$('set_anes').value.trim();s2.anesText=a===DEFAULT_ANES_TEXT.trim()?'':a}const lpw=$('set_labpw').value;if(lpw)s2.labPw=lpw;const mpw=$('set_mgrpw').value;if(mpw)s2.mgrPw=mpw;
    t.disabled=true;try{const j=await api('settings',{settings:HAS_SERVER?s2:s});applySettings(j.settings||s);$('set_surgpw').value='';$('set_invpw').value='';$('set_labpw').value='';$('set_mgrpw').value='';if(FIRESTORE_ENABLED||HAS_SERVER)api('gasSettings',{settings:s},{prio:'bg'}).catch(()=>{});m.className='msg ok';m.textContent='ذخیره شد. روی هر دو لپ‌تاپ اعمال می‌شود.'}
    catch(err){m.className='msg err';m.textContent='ذخیره نشد: '+err.message}finally{t.disabled=false}return}
  if(t.id==='saveBtn'){
    t.disabled=true;try{if(planForm.status==='new')planForm.status='draft';await saveRecord(planForm);t.textContent='ذخیره شد';setTimeout(()=>t.textContent='ذخیره پیش‌نویس',1600)}catch(err){alertMsg('ذخیره نشد: '+err.message)}finally{t.disabled=false}return}
  if(t.dataset.pick){const n=Number(t.dataset.pick),b=confirmFlowState.btn;confirmFlowState.undo={s:planForm.s,s2:planForm.s2,sx:planForm.sx,alt:planForm.alt,status:planForm.status,_dirty:planFormDirty};if(n>=2){if(planForm.alt.mode!=='full'||!planForm.sx||!planForm.sx[n-2]){$('pkMsg').className='msg err';$('pkMsg').textContent='این طرح فقط توضیحی است؛ پزشک باید آن را به‌صورت طرح کامل (جای طرح ۱) بنویسد.';return}planForm.s=planForm.sx[n-2]}
    archiveConsultantPlanChoice(n);currentPlanNumber=1;markPlanChanged();renderForm();$('pkSheet').hidden=true;if(b){b.dataset.picked='1';b.click();delete b.dataset.picked}return}
  if(t.id==='pkClose'){$('pkSheet').hidden=true;delete planForm._next;return}
  if(t.id==='confirmBtn'&&currentRole==='consultant'&&HAS_SERVER&&!planForm._next&&!(planForm.status==='confirmed'||planForm.status==='modified')){toggleUndecidedOutcomes(1);$('outSheet').hidden=false;return}
  if(t.id==='confirmBtn'&&currentRole==='consultant'&&HAS_SERVER&&!planForm._next&&planForm.id&&!t.dataset.picked&&!t.dataset.signed){if(t.dataset.a2q)return;t.dataset.a2q='1';let need=false;try{need=await checkOutcomeStillNeeded(planForm.id)}finally{delete t.dataset.a2q}if(need){toggleUndecidedOutcomes(!need.s);$('outSheet').hidden=false;return}}
  if(t.id==='outClose'){$('outSheet').hidden=true;toggleUndecidedOutcomes(1);return}
  if(t.dataset.out){const o=t.dataset.out;$('outSheet').hidden=true;if(o==='lost'||o==='think'||o==='other'){openUndecided(o==='think'?'':o);return}planForm._next=o==='refer'?'today':o;planForm._refer=o==='refer';$('confirmBtn').click();return}
  if(t.id==='confirmBtn'&&currentRole!=='doctor'&&planForm.alt&&planForm.alt.mode!=='none'&&!t.dataset.picked&&!t.dataset.signed){confirmFlowState.btn=t;$('pkMsg').textContent='';renderPlanPicker();$('pkSheet').hidden=false;return}
  if(t.id==='confirmBtn'){if(currentRole==='doctor')sendToConsult(t);else if(currentRole==='consultant'&&HAS_SERVER&&!t.dataset.signed)openSign(t);else finalizePlan(t);return}
  if(t.id==='cGo'){confirmPlan();return}
  if(t.id==='cDl'){if(lastPDF)downloadBlob(lastPDF.blob,lastPDF.name);return}
  if(t.id==='cPrint'){if(lastPDF)openForPrint(lastPDF.blob);return}
  if(t.id==='cClose'){$('cSheet').hidden=true;if(shouldReturnToQueue&&currentRole==='doctor'){shouldReturnToQueue=false;showView('queue');pollQueue(true)}return}
  if(t.dataset.open){t.disabled=true;try{openForm(await fetchRecord(t.dataset.open))}catch(err){alertMsg('باز نشد: '+err.message)}finally{t.disabled=false}return}
  if(t.dataset.pdf){t.disabled=true;const old=t.textContent;t.textContent='در حال ساخت…';
    try{const r=await fetchRecord(t.dataset.pdf);const p=await buildPDF(r,{jalali:r.jalali});downloadBlob(p.blob,r.pdfName||(safeName(r.h.name)+'.pdf'))}
    catch(err){alertMsg('PDF ساخته نشد: '+err.message)}finally{t.disabled=false;t.textContent=old}return}
  if(t.dataset.resend){if(!t.dataset.armed){t.dataset.armed='1';t.textContent='ارسال به '+(settings.recipient||'؟')+'؟ دوباره بزنید';setTimeout(()=>{if(t.dataset.armed){delete t.dataset.armed;t.textContent='ارسال دوباره'}},4000);return}
    delete t.dataset.armed;if(!validEmail(settings.recipient)){alertMsg('ایمیل گیرنده تعیین نشده.');return}
    t.disabled=true;t.textContent='در حال ارسال…';
    try{const r=await fetchRecord(t.dataset.resend);const j=await api('resend',{id:r.id,mail:mailFor(r)});t.textContent=j.emailStatus==='sent'?'ارسال شد':'ارسال نشد';if(HAS_SERVER)await api('setFile',{id:r.id,emailStatus:j.emailStatus||'',emailError:j.emailError||''},{prio:'bg'}).catch(()=>{})}
    catch(err){t.textContent='ارسال نشد';alertMsg(err.message)}finally{t.disabled=false;loadList()}return}
  if(surgeryDay&&FIXTURE_SECTIONS.includes(t.dataset.sid)&&isTooth(t.dataset.k||'')){if(!t.disabled)openImp(t.dataset.k,t.dataset.sid);return}
  if(t.classList.contains('t')&&Date.now()-lastToothDragAt<700)return;
  if(t.dataset.sid&&t.dataset.k){if(t.disabled)return;const s=getActiveSections()[t.dataset.sid],k=t.dataset.k,on=!s.sel[k];
    if(!surgeryDay&&t.dataset.sid==='aox'&&on&&!chipSel(s))setAoxProsPrice(getActiveSections());
    if(t.dataset.single){Object.keys(s.sel).forEach(o=>{if(!isTooth(o)&&o.split(':')[0]===t.dataset.g)s.sel[o]=false});document.querySelectorAll(`.chip[data-sid="${t.dataset.sid}"][data-g="${t.dataset.g}"]`).forEach(c=>c.setAttribute('aria-pressed','false'))}
    s.sel[k]=on;t.setAttribute('aria-pressed',on);
    if(surgeryDay&&PLAN_SECTION_BY_ID[t.dataset.sid].sgt&&!isTooth(k)){const j=t.dataset.g==='0'?'U':'L';if(!hasJawChip(s,j))Object.keys(s.sel).forEach(o=>{if(isTooth(o)&&o[0]===j){delete s.sel[o];delete surgeryDay.imp[o]}});rerenderPlanSection(t.dataset.sid);renderImps()}
    markPlanChanged();recalcPlanForm();refreshRelatedSections(t.dataset.sid);return}
  if(t.dataset.aok!==undefined){const sx=getActiveSections().aox;if(t.dataset.aok)sx.isel['ko:ok']=true;else{delete sx.isel['ko:ok'];if(planForm&&planForm.brand==='ko')planForm.brand='ref'}rerenderPlanSection('aox');markPlanChanged();recalcPlanForm();return}/* «کره‌ای هم مجاز» */
  if(t.dataset.aot!==undefined){setAoxLong(getActiveSections(),!!t.dataset.aot);rerenderPlanSection('aox');markPlanChanged();recalcPlanForm();return}
  if(t.dataset.cmode!==undefined){const sx=getActiveSections().cbct;if(t.dataset.cmode){sx.isel['m:ct']=true;['q1','q2','q3','q4'].forEach(q=>sx.sel[q]=true)}else if(sx.isel['m:ct']){delete sx.isel['m:ct'];['q1','q2','q3','q4'].forEach(q=>sx.sel[q]=false)}rerenderPlanSection('cbct');markPlanChanged();recalcPlanForm();return}
  if(t.hasAttribute('data-spadd')){const sx=getActiveSections().imp;sx.sp=sx.sp||[];sx.sp.push({k:'',b:'',d:'',l:''});rerenderPlanSection('imp');markPlanChanged();const r=document.querySelectorAll('[data-sec="imp"] .sp-row');if(r.length)r[r.length-1].querySelector('select').focus();return}
  if(t.dataset.spdel){getActiveSections().imp.sp.splice(Number(t.dataset.spdel),1);rerenderPlanSection('imp');markPlanChanged();return}
  if(t.dataset.isid){if(t.disabled)return;const x=PLAN_SECTION_BY_ID[t.dataset.isid],s=getActiveSections()[t.dataset.isid],k=t.dataset.ik,on=!s.isel[k];s.isel[k]=on;t.setAttribute('aria-pressed',on);
    if(x.id==='cbct'&&on&&(k==='z:1'||k==='zs:1')){const o=k==='z:1'?'zs:1':'z:1';delete s.isel[o];const ob=document.querySelector(`[data-isid="cbct"][data-ik="${o}"]`);if(ob)ob.setAttribute('aria-pressed','false')}
    const ti=(x.items||[]).find(it=>it.tn&&k.startsWith(it.k+':'));if(ti){if(!on){const q=k.split(':')[1];Object.keys(s.isel).forEach(z=>{if(z.startsWith(ti.k+'n:'+q))delete s.isel[z]})}rerenderPlanSection(x.id);markPlanChanged();return}
    const tq=(x.items||[]).find(it=>it.tn&&k.startsWith(it.k+'n:'));if(tq){const q=k.split(':')[1].slice(0,2);if(on&&!s.isel[tq.k+':'+q])s.isel[tq.k+':'+q]=true;markPlanChanged();recalcPlanForm();return}
    const qi=(x.items||[]).find(it=>it.qn&&k.startsWith(it.k+':'));if(qi){if(on&&!parseNumber(s.icnt[k]))s.icnt[k]='1';if(!on)delete s.icnt[k];rerenderPlanSection(x.id);markPlanChanged();return}
    if((x.items||[]).some(it=>isPricedPerQuadrant(x,it)&&k.startsWith(it.k+':'))){rerenderPlanSection(x.id);markPlanChanged();return}
    if(x.excl&&x.excl[k]){const o=x.excl[k];if(on)s.isel[o]=false;const ob=document.querySelector(`[data-isid="${x.id}"][data-ik="${o}"]`);if(ob){ob.disabled=on;if(on)ob.setAttribute('aria-pressed','false')}}markPlanChanged();recalcPlanForm();return}
  if(t.dataset.plan){currentPlanNumber=Number(t.dataset.plan);renderForm();window.scrollTo(0,0);return}
  if(t.id==='altAdd'){if(planForm.alt.mode==='full'){planForm.sx=planForm.sx||[];planForm.sx.push(planCopy(planForm.s));planForm.s2=planForm.sx[0];currentPlanNumber=planForm.sx.length+1;markPlanChanged();renderForm();window.scrollTo(0,0);return}$('aSheet').hidden=false;return}
  if(t.dataset.alt){$('aSheet').hidden=true;planForm.alt.mode=t.dataset.alt;if(planForm.alt.mode==='full'){planForm.sx=[planCopy(planForm.s)];planForm.s2=planForm.sx[0]}currentPlanNumber=2;markPlanChanged();renderForm();window.scrollTo(0,0);return}
  if(t.id==='aClose'){$('aSheet').hidden=true;return}
  if(t.id==='altDel'){if(!t.dataset.armed){t.dataset.armed='1';t.textContent='مطمئنید؟ دوباره بزنید';setTimeout(()=>{if(t.isConnected){delete t.dataset.armed;t.textContent='حذف این طرح'}},4000);return}
    if(planForm.alt.mode==='full'&&planForm.sx&&planForm.sx.length>1){planForm.sx.splice(currentPlanNumber-2,1);planForm.s2=planForm.sx[0];currentPlanNumber=1;markPlanChanged();renderForm();return}
    planForm.alt={mode:'none',text:''};planForm.s2=null;planForm.sx=[];currentPlanNumber=1;markPlanChanged();renderForm();return}
  if(t.dataset.brand){planForm.brand=t.dataset.brand;markPlanChanged();recalcPlanForm();return}
  if(t.dataset.opt){planForm.pay.opt=t.dataset.opt;markPlanChanged();recalcPlanForm();return}
});
