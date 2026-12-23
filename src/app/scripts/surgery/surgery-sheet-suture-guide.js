/* ---------- m45a (owner, 2026-11-17): surgery sheet —
   (1) «بخیه‌ی این جلسه»: ندارد / جذبی / غیرجذبی (kept with the session; «دو هفته بعد: کشیدن بخیه» follows it);
   (2) «سرجیکال گاید» in the treatment list: jaw + amount, written as a row of «سایر درمان‌ها» (amount from the manager's tariff);
   (3) before a session is saved: a tooth that already got an implant in an earlier session and is recorded as «جدید» again asks for a confirmation.
   The suture draft (implantSurgSut:<id>) is dropped with the session draft once the session is saved (sgDraftDrop in surgCommit, surgery/surgery-day.js).
   td4 #7 (owner, 2026-12-21): no question when the cost differs from the plan; the difference goes to «تسویه اختلاف» as before. ---------- */

const JW_surgerySheetSutureGuide={U:'فک بالا',L:'فک پایین',B:'هر دو فک'},SUT_surgerySheetSutureGuide={no:'بخیه ندارد',abs:'بخیه‌ی جذبی',non:'بخیه‌ی غیرجذبی'},GT_surgerySheetSutureGuide='سرجیکال گاید';
const SK_surgerySheetSutureGuide=id=>sgKey('implantSurgSut:',id);
/* ---- (1) suture ---- */
function sutUI(){if(!SURG)return;const c=document.querySelector('#viewSurg [data-fu="suture"]');if(!c)return;const host=c.closest('label')||c;let w=$('m45Sut');
  if(!w){host.insertAdjacentHTML('beforebegin',`<div id="m45Sut" class="m45sut"><span>بخیه‌ی این جلسه</span><div class="chips" role="group">${Object.keys(SUT_surgerySheetSutureGuide).map(k=>`<button type="button" class="chip" data-m45sut="${k}">${SUT_surgerySheetSutureGuide[k]}</button>`).join('')}</div></div>`);w=$('m45Sut')}
  w.hidden=!!SURG.arc;w.querySelectorAll('[data-m45sut]').forEach(b=>b.setAttribute('aria-pressed',String(SURG.sut===b.dataset.m45sut)))}
function restoreSutureChoice(){try{if(SURG){SURG.sut='';SURG.m45ack='';const d=JSON.parse(localStorage.getItem(SK_surgerySheetSutureGuide(SURG.id))||'null');if(d&&SUT_surgerySheetSutureGuide[d.sut])SURG.sut=d.sut;sutUI();gdChip()}}catch(e){console.error('m45a open',e)}}

/* ---- (2) surgical guide ---- */
const surgicalGuideRow=()=>((SURG&&SURG.oth)||[]).find(o=>String(o.t||'').trim().startsWith(GT_surgerySheetSutureGuide))||null;
const gdJaw=o=>{const t=String((o&&o.t)||'');return /هر دو/.test(t)?'B':/پایین/.test(t)?'L':'U'};
/* a guide the plan already charges is not charged again: the jaws of the plan's guide, and those of a choice the plan does not have */
const gdPlan=()=>{const g=pk1Sgd(SURG&&SURG.rec&&SURG.rec.pay);return g.j==='B'?['U','L']:g.j?[g.j]:[]};
const gdNew=j=>(j==='B'?['U','L']:[j]).filter(k=>!gdPlan().includes(k));
const gdTar=()=>{try{return num((((SET&&SET.prices)||{}).arc_sgd||{}).price)}catch(e){return 0}};
function gdChip(){try{if(!SURG||SURG.arc)return;const B=$('sgPick2');if(!B)return;B.querySelectorAll('[data-m45gd]').forEach(e=>e.remove());const on=!!surgicalGuideRow(),o=B.querySelector('[data-m31oth]'),h=`<button type="button" class="chip sgc${on?' marked':''}" data-m45gd="1" aria-pressed="${on}">${GT_surgerySheetSutureGuide}${on?' ✓':gdPlan().length?' (در طرح)':''}</button>`;if(o)o.insertAdjacentHTML('beforebegin',h);else B.insertAdjacentHTML('beforeend',h)}catch(e){}}

let GD_surgerySheetSutureGuide={j:'U',amt:''};
function gdDraw(){const nw=gdNew(GD_surgerySheetSutureGuide.j),had=gdPlan().filter(k=>GD_surgerySheetSutureGuide.j==='B'||GD_surgerySheetSutureGuide.j===k).map(k=>JW_surgerySheetSutureGuide[k]).join(' و ');const s=mkSheet('m45Gd',`<h3>${GT_surgerySheetSutureGuide}</h3><p class="note">فکی که گاید برایش ساخته شد را انتخاب کنید. این ردیف در «سایر درمان‌ها»ی همین جلسه نوشته می‌شود.</p>
    <div class="chips" role="group">${Object.keys(JW_surgerySheetSutureGuide).map(k=>`<button type="button" class="chip" data-m45j="${k}" aria-pressed="${GD_surgerySheetSutureGuide.j===k}">${JW_surgerySheetSutureGuide[k]}</button>`).join('')}</div>
    ${had?`<p class="note" id="m45GdP">گاید ${had} در طرح درمان هست و هزینه‌اش حساب شده است؛ ${nw.length?'فقط '+JW_surgerySheetSutureGuide[nw[0]]+' اضافه می‌شود':'مبلغی اضافه نمی‌شود'}.</p>`:''}
    ${nw.length?`<label class="f">مبلغ (تومان)<input id="m45GdA" class="price" inputmode="numeric" value="${esc(GD_surgerySheetSutureGuide.amt?fmtInput(String(GD_surgerySheetSutureGuide.amt)):'')}" placeholder="${gdTar()?'':'خالی = تعرفه‌ی مدیر'}"></label>
    <small class="note" id="m45GdN">${gdTar()?'تعرفه‌ی مدیر: '+fa(gdTar())+' تومان برای هر فک':'اگر خالی بماند، مبلغ از تعرفه‌ی سرجیکال گاید در تنظیمات مدیر حساب می‌شود.'}</small>`:''}
    <div class="btns"><button type="button" class="btn" id="m45GdOk">ثبت</button>${surgicalGuideRow()?'<button type="button" class="btn ghost danger" id="m45GdDel">حذف گاید از این جلسه</button>':''}<button type="button" class="btn ghost" id="m45GdNo">بستن</button></div>`);s.hidden=false}
function gdOpen(){const o=surgicalGuideRow();const p=gdPlan(),j=o?gdJaw(o):p.length>1?'B':p[0]||'U';GD_surgerySheetSutureGuide={j,amt:o?num(o.amt||''):(gdTar()*gdNew(j).length||'')};gdDraw()}
function gdSet(del){SURG.oth=(SURG.oth||[]).filter(o=>!String(o.t||'').trim().startsWith(GT_surgerySheetSutureGuide)&&(String(o.t||'').trim()||String(o.amt||'').trim()));
  if(!del){const nw=gdNew(GD_surgerySheetSutureGuide.j);SURG.oth.push({t:GT_surgerySheetSutureGuide+' — '+JW_surgerySheetSutureGuide[GD_surgerySheetSutureGuide.j==='B'&&nw.length===1?nw[0]:GD_surgerySheetSutureGuide.j],amt:nw.length&&GD_surgerySheetSutureGuide.amt?String(GD_surgerySheetSutureGuide.amt):''})}SURG.m31oth=SURG.oth.length>0;SURG.dirty=true;try{keepSurgeryOtherTreatments()}catch(e){}$('m45Gd').hidden=true;renderSurg()}
/* ---- (3) the same tooth again ---- */
function repeatedImplants(){const had={};(SURG.prev||[]).forEach((ss,i)=>Object.keys((ss&&ss.imp)||{}).forEach(k=>{const m=ss.imp[k]||{};if(m.rs==='fail'&&!Number(m.rep))return;had[k.replace(/b+$/,'')]=ss.n||i+1}));
  return Object.keys(SURG.imp||{}).filter(k=>isTooth(k)&&had[k]&&(SURG.imp[k]||{}).b&&!['redo','fail'].includes((SURG.imp[k]||{}).rs)).map(k=>({k,n:had[k]}))}
function askAboutRepeatedImplant(t){try{if(SURG&&!SURG.arc){const D=repeatedImplants(),key=D.map(d=>d.k).sort().join();
    if(D.length&&SURG.m45ack!==key){uxAsk({title:'این دندان قبلاً ایمپلنت گرفته است',msg:D.map(d=>toothTxt([d.k])+' در جلسه‌ی '+fa(d.n)).join('؛ ')+' ایمپلنت گرفته و حالا دوباره «جدید» ثبت شده است. اگر ایمپلنت قبلی فیل شده، روی دندان بزنید و دلیل را «کاشت مجدد» بگذارید (فیکسچر رایگان حساب می‌شود). همین‌طور «جدید» ثبت شود؟',ok:'بله، «جدید» ثبت شود',cancel:'برمی‌گردم و اصلاح می‌کنم'}).then(y=>{if(y&&SURG){SURG.m45ack=key;surgSave(t)}});return true}}}catch(e){console.error('m45a dup',e)}return false}
function addSutureToReview(){try{if(SURG&&typeof SGP!=='undefined'&&SGP&&SGP.ses){if(SUT_surgerySheetSutureGuide[SURG.sut]){SGP.ses.sut=SURG.sut;const b=$('srBody');if(b&&!b.querySelector('.m45r'))b.insertAdjacentHTML('beforeend',`<p class="m45r" style="margin:6px 0 0"><b>بخیه:</b> ${SUT_surgerySheetSutureGuide[SURG.sut]}</p>`)}else delete SGP.ses.sut}}catch(e){}}

__onReady(()=>{document.addEventListener('click',e=>{const t=e.target&&e.target.closest&&e.target.closest('button');if(!t||!SURG)return;const d=t.dataset;
  if(d.m45sut){SURG.sut=SURG.sut===d.m45sut?'':d.m45sut;SURG.dirty=true;try{if(SURG.sut)localStorage.setItem(SK_surgerySheetSutureGuide(SURG.id),JSON.stringify({d:jalali(new Date()).slash,sut:SURG.sut}));else localStorage.removeItem(SK_surgerySheetSutureGuide(SURG.id))}catch(x){}
    const c=document.querySelector('#viewSurg [data-fu="suture"]');if(c&&SURG.sut){const want=SURG.sut==='non';if(c.checked!==want){c.checked=want;c.dispatchEvent(new Event('change',{bubbles:true}))}}sutUI();return}
  if(d.m45gd){gdOpen();return}
  if(d.m45j){GD_surgerySheetSutureGuide.j=d.m45j;const i=$('m45GdA');GD_surgerySheetSutureGuide.amt=i?num(i.value):GD_surgerySheetSutureGuide.amt;const T=gdTar();if(T){const o=surgicalGuideRow();if(!o||num(o.amt||'')===T*gdNew(gdJaw(o)).length||!GD_surgerySheetSutureGuide.amt)GD_surgerySheetSutureGuide.amt=T*gdNew(GD_surgerySheetSutureGuide.j).length}gdDraw();return}
  if(t.id==='m45GdOk'){const i=$('m45GdA');if(i)GD_surgerySheetSutureGuide.amt=num(i.value);gdSet(false);return}
  if(t.id==='m45GdDel'){gdSet(true);return}
  if(t.id==='m45GdNo'){$('m45Gd').hidden=true;return}});});
/* the patient file shows the suture kind of each session */
function showSutureOfSessions(){if(PF&&PF.j&&(PF.tab||'tl')==='tl'){const box=document.querySelector('#pfBody .tl');if(box){const items=[...box.querySelectorAll('.tl-i')];
    (((PF.j.surg||{}).sessions)||[]).forEach(ss=>{if(!SUT_surgerySheetSutureGuide[ss.sut])return;const el=items.find(x=>{const b=x.querySelector('b');return b&&b.textContent.trim()===`جلسه‌ی ${fa(ss.n||0)} جراحی`});if(el&&!el.querySelector('.m45s'))el.querySelector('div').insertAdjacentHTML('beforeend',`<p class="m45s">${SUT_surgerySheetSutureGuide[ss.sut]}</p>`)})}}}
