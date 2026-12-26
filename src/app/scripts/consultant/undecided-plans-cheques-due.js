/* ---------- consultant: undecided plans, cheques due ---------- */
let undecidedForm={why:''},UND_ALL=false;
function renderConx(){const w=$('conxW');w.hidden=currentRole!=='consultant'||!HAS_SERVER;if(w.hidden)return;const td=getTehranDayIso();
  /* a plan changed after surgery waits for the re-confirmation (task «reconf», closed by the confirm) */
  {const R=receptionTasks.filter(t=>!t.done&&t.kind==='reconf');$('rcfW').hidden=!R.length;$('rcfList').innerHTML=R.map(t=>`<div class="item"><div class="row1"><div><span class="nm">${esc(t.name||'')}</span><div class="meta"><b class="late">طرح بعد از جراحی تغییر کرد؛ تأیید دوباره و امضای بیمار لازم است.</b></div><div class="meta">تا این تأیید، جلسه‌ی بعد جراحی و تحویل پروتز انجام نمی‌شود.</div></div><span class="pill ${countDaysBetween(t.due,td)<0?'settle':'wait'}">${buildDueDateLabel(t.due)}</span></div>
    <div class="acts"><button class="btn sm" type="button" data-open="${esc(t.plan)}">باز کردن طرح و تأیید</button><button class="btn sm ghost" type="button" data-file="${esc(t.plan)}" data-fname="${esc(t.name||'')}">پرونده</button></div></div>`).join('')}
  $('chqList').innerHTML=dueCheques.length?dueCheques.map(c=>{const n=countDaysBetween(c.due,td);return `<div class="item"><div class="row1"><div><span class="nm">${esc(c.name)}</span><div class="meta">چک ${formatNumber(c.amount)} تومان${c.no?' · شماره '+esc(toPersianDigits(c.no)):''}${c.bank?' · '+esc(c.bank):''}</div></div><span class="pill ${c.st==='bounce'?'settle':n<0?'settle':n===0?'wait':''}">${c.st==='bounce'?'برگشت خورده':buildDueDateLabel(c.due)}</span></div>
    <div class="acts"><button class="btn sm ghost" type="button" data-chqp="${esc(c.id)}">🖨 چاپ چک</button><button class="btn sm" type="button" data-pyst="ok" data-pid="${esc(c.id)}">وصول شد</button>${c.st==='wait'?`<button class="btn sm ghost" type="button" data-pyst="bounce" data-pid="${esc(c.id)}">برگشت خورد</button>`:''}<button class="btn sm ghost" type="button" data-file="${esc(c.plan)}" data-fname="${esc(c.name)}" data-ftab="pay">پرونده</button></div></div>`}).join(''):'<div class="empty">چکی در ۷ روز آینده سررسید ندارد.</div>';
  const und=Object.fromEntries(undecidedPlans.map(u=>[u.id,u])),T=receptionTasks.filter(t=>!t.done&&(t.kind==='fol1'||t.kind==='fol4')),due=T.filter(t=>countDaysBetween(t.due,td)<=0);
  const card=(u,t)=>{const L=u.lost||{};return `<div class="item${t&&countDaysBetween(t.due,td)<0?' late':''}"><div class="row1"><div><span class="nm">${esc(u.name)}</span><div class="meta">${L.r?'دلیل: '+esc(L.r):''}${L.note?' — '+esc(L.note):''}${u.total?' · طرح '+formatNumber(u.total)+' تومان':''}</div><div class="meta">${t?(t.kind==='fol1'?'پیگیری یک هفته بعد':'پیگیری چهار هفته بعد'):'تصمیم‌نگرفته از '+esc(formatJalaliDate(L.at))}</div></div>${t?`<span class="pill ${countDaysBetween(t.due,td)<0?'settle':'wait'}">${buildDueDateLabel(t.due)}</span>`:''}</div>
    <div class="acts">${u.phone?`<a class="btn sm ghost" href="tel:${esc(toEnglishDigits(u.phone))}">تماس</a>${buildWhatsAppLink(u.phone)?`<a class="btn sm ghost" target="_blank" rel="noopener" href="${buildWhatsAppLink(u.phone,buildFollowUpMessage('fol',u.name))}">واتس‌اپ</a>`:''}`:''}
      ${t?`<button class="btn sm ghost" type="button" data-tdone="${esc(t.id)}">پیگیری شد</button>`:''}<button class="btn sm" type="button" data-undto="back" data-uid="${esc(u.id)}">بیمار برگشت؛ به کارتابل</button><button class="btn sm" type="button" data-tosurg="${esc(u.id)}">ارجاع به جراح</button><button class="btn sm ghost" type="button" data-undto="lost" data-uid="${esc(u.id)}">انصراف قطعی</button><button class="btn sm ghost" type="button" data-file="${esc(u.id)}" data-fname="${esc(u.name)}">پرونده</button></div></div>`};
  const rows=UND_ALL?undecidedPlans.map(u=>card(u,T.find(t=>t.plan===u.id&&countDaysBetween(t.due,td)<=0))):due.filter(t=>und[t.plan]).map(t=>card(und[t.plan],t));
  $('folList').innerHTML=rows.length?rows.join(''):`<div class="empty">${undecidedPlans.length?'امروز پیگیری‌ای سررسید نشده.':'طرح تأییدنشده‌ای در انتظار نیست. اگر بیمار تصمیم نگرفت، در فرم «تصمیم نگرفت» را بزنید.'}</div>`;
  const b=$('undAll');b.hidden=!undecidedPlans.length;b.textContent=UND_ALL?'فقط پیگیری‌های امروز':`همه‌ی تصمیم‌نگرفته‌ها (${formatNumber(undecidedPlans.length)})`}
/* mode: '' = «می‌خواهد فکر کند», 'lost' = «پشیمان شد و رفت», 'other' = «سایر» (the typed text is required; it goes to reception's follow-ups like «فکر کند») */
function openUndecided(mode){delete $('unGo').dataset.sid;/* the send id belongs to one patient's form */undecidedForm={why:'',mode:mode||''};const L=undecidedForm.mode==='lost',O=undecidedForm.mode==='other';if(O)undecidedForm.why='سایر';$('unTitle').textContent=L?'بیمار پشیمان شد و رفت':O?'نتیجه‌ی مشاوره: سایر':'بیمار می‌خواهد فکر کند';$('unNote').textContent=L?'طرح ذخیره و انصراف بیمار ثبت می‌شود.':(O?'متن را بنویسید. ':'')+'طرح ذخیره می‌شود و از کارتابل بیرون می‌رود. یک هفته و چهار هفته‌ی بعد در «پیگیری‌ها»ی پذیرش یادآوری می‌شود تا با بیمار تماس بگیرند.';$('unGo').textContent=L?'ثبت انصراف':'ثبت و پیگیری بعداً';{const g=$('unWhyG');if(g)g.hidden=O;const l=$('unNoteL');if(l)l.textContent=O?'متن «سایر» (الزامی)':'توضیح (اختیاری)';$('un_note').placeholder=O?'مثلاً: منتظر جواب بیمه است':'مثلاً: بعد از عید تماس بگیریم'}$('unWhy').innerHTML=UNDECIDED_REASONS.map(w=>`<button type="button" class="chip" data-unw="${w}" aria-pressed="false">${w}</button>`).join('');$('un_note').value='';$('unMsg').textContent='';$('unSheet').hidden=false}
/* typing the text clears the «write the text» message */
__onReady(()=>{document.addEventListener('input',e=>{if(e.target&&e.target.id==='un_note'){const m=$('unMsg');if(m&&m.textContent)m.textContent=''}})});
/* saves an undecided / lost patient: the reason «استعلام قیمت» stores planForm.quote before the save; the «think» PDF carries the SMS block (patientTabsState.think is on while saving);
   after a successful save the plan PDF downloads. patientTabsState, loadKoreanSmsNumber and PRICE_QUOTE_REASON come from later scripts and are read only when the button is clicked;
   the SMS and PDF parts run only once their file has run (flags koreanSmsReady, undecidedPdfDownloadReady). */
/* the outcome lacks its reason, or the text of «سایر»: said on the sheet */
function showOutcomeGap(){const m=$('unMsg');if(!undecidedForm.why){m.className='msg err';m.textContent='دلیل را انتخاب کنید.';return true}
  if(undecidedForm.mode==='other'&&!$('un_note').value.trim()){m.className='msg err';m.textContent='متن «سایر» را بنویسید.';$('un_note').focus();return true}return false}
/* refer: the consent sheet for the surgeon opens next («ثبت نتیجه و ارجاع به جراح»), so no message of the plain outcome covers it */
async function sendUndecided(t,refer){
  let saved = ''; /* the answer: the id of the plan whose outcome was recorded */
  const m57 = typeof koreanSmsReady !== 'undefined', m17 = typeof undecidedPdfDownloadReady !== 'undefined';
  if (m57) { patientTabsState.think = !(undecidedForm && undecidedForm.mode === 'lost'); try { if (patientTabsState.think) await loadKoreanSmsNumber(true) } catch (e) { } }
  try {
    /* what the plan was before the save */
    const F0 = planForm, nm = String((F0 && F0.h && F0.h.name) || '').trim();
    if(undecidedForm&&undecidedForm.why===PRICE_QUOTE_REASON){const u=parseJalaliDate(($('fx3_until')||{}).value||'');planForm.quote={at:getTehranDayIso(),until:u&&u>=getTehranDayIso()?u:addDays(getTehranDayIso(),30)}}
    const m=$('unMsg'),O=undecidedForm.mode==='other';if(!showOutcomeGap()){t.disabled=true;if(!t.dataset.sid)t.dataset.sid=uuid();
  try{const d=toDoc(planForm);d.updatedAt=new Date().toISOString();const name=planForm.h.name.trim();
    const uj=await api('undecided',{record:{id:planForm.id,data:d,name,nid:planForm.h.nid||'',status:'draft',total:planTotal(planForm),...PLAN_TOTAL_MARK},reason:undecidedForm.why,note:$('un_note').value.trim(),...(O?{out:'other'}:{}),sendId:t.dataset.sid});delete t.dataset.sid;
    if(undecidedForm.mode==='lost')await api('undecidedSet',{id:uj.id||planForm.id,to:'lost',reason:undecidedForm.why,note:$('un_note').value.trim()});
    saved=uj.id||planForm.id;$('unSheet').hidden=true;leaveForm(refer?'':undecidedForm.mode==='lost'?`انصراف ${name} ثبت شد.`:`${name}: در «پیگیری‌ها»ی پذیرش، یک هفته و چهار هفته‌ی بعد یادآوری می‌شود.`);pollQueue(true)}
  catch(e){m.className='msg err';m.textContent=e.message}finally{t.disabled=false}}
    /* PDF only when the plan was saved and left (also runs after the «choose a reason» message, where it does nothing) */
    if (m17) try { if (planForm === F0 || !nm || !$('unSheet').hidden) return saved; /* not saved: no PDF */
      const j = toJalaliDate(new Date()), fname = `${safeName(nm)} - ${j.dash}.pdf`, R = Object.assign({}, F0, { jalali: j.slash, pdfName: fname });
      const pdf = await buildPDF(R, { jalali: j.slash, undecided: 1 }); downloadBlob(pdf.blob, fname) }
    catch (e) { alertMsg('ثبت انجام شد ولی PDF ساخته نشد: ' + (e && e.message || e)) }
    return saved;
  } finally { if (m57) patientTabsState.think = false } }

/* ---------- consultant outcome «مردد» (think / «تصمیم نگرفت») and «انصراف» (lost): after a successful save the plan PDF downloads on the consultant's device, same content and file name as the other outcomes (owner, 2026-11-11); download only, nothing stored on the server ---------- */
var undecidedPdfDownloadReady = 1;
