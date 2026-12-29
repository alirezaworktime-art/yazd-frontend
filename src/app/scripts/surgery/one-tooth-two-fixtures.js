/* ---------- owner, 2026-11-17: surgery sheet — «فیل اولیه» + «کاشت» on one tooth are two fixtures, each with its own brand and size. In the
   implant window, with «فیل اولیه» and «فیکسچر دوم کاشته شد», the second fixture can be chosen apart (default: the same as the first). Both leave the
   store; the patient pays the tariff of the brand that was placed. ---------- */

const secondFixtureForm={ci:'',b:'',sys:'',d:'',l:''};
const cat_oneToothTwoFixtures=()=>{try{return listCatalogSystems()}catch(e){return []}};
const cur_oneToothTwoFixtures=()=>{const c=cat_oneToothTwoFixtures()[secondFixtureForm.ci];return c||null};
function ui_oneToothTwoFixtures(){const rw=$('ex1RepW');if(!rw)return;let w=$('m44W');
  if(!w){rw.insertAdjacentHTML('afterend',`<div id="m44W" class="m44w" hidden><small>فیکسچر دوم — همانی که بعد از فیل، روی همین دندان کاشته شد</small>
    <select id="m44cat" aria-label="برند فیکسچر دوم"></select><input id="m44b" placeholder="برند فیکسچر دوم" hidden>
    <div class="m44g" id="m44G" hidden><input id="m44d" list="m44dL" inputmode="decimal" placeholder="قطر" aria-label="قطر فیکسچر دوم"><input id="m44l" list="m44lL" inputmode="decimal" placeholder="طول" aria-label="طول فیکسچر دوم"></div>
    <datalist id="m44dL"></datalist><datalist id="m44lL"></datalist><small id="m44St" hidden></small></div>`);w=$('m44W')}
  const show=!rw.hidden&&selectedImplantReason==='fail'&&Number(implantLoanAndFailure.rep)===1;w.hidden=!show;if(!show)return;
  const S=$('m44cat'),C=cat_oneToothTwoFixtures();S.innerHTML='<option value="">همان برند و سایز فیکسچر اول</option>'+buildCatalogOptionsHtml(C[secondFixtureForm.ci])+'<option value="m">سایر (نوشتن دستی)</option>';S.value=secondFixtureForm.ci;
  const on=secondFixtureForm.ci!=='',c=cur_oneToothTwoFixtures();$('m44b').hidden=secondFixtureForm.ci!=='m';$('m44G').hidden=!on;$('m44b').value=secondFixtureForm.b;$('m44d').value=secondFixtureForm.d;$('m44l').value=secondFixtureForm.l;
  $('m44dL').innerHTML=c&&c.d?c.d.map(x=>`<option value="${esc(x)}">`).join(''):'';let LL=[];try{LL=(c&&listLengthsForDiameter(c,toEnglishDigits(secondFixtureForm.d).trim()))||[]}catch(e){}$('m44lL').innerHTML=LL.map(x=>`<option value="${esc(x)}">`).join('');
  showSecondFixtureStock()}
function showSecondFixtureStock(){const el=$('m44St');if(!el)return;const c=cur_oneToothTwoFixtures(),b=c?c.b:secondFixtureForm.b,sys=c?c.sys:'',d=toEnglishDigits(secondFixtureForm.d).trim(),l=toEnglishDigits(secondFixtureForm.l).trim();if(secondFixtureForm.ci===''||!inventoryState.loaded||!b||!d||!l){el.hidden=true;return}
  const i=inventoryState.items.find(x=>x.kind==='fix'&&buildImplantSystemKey(x.b,x.sys)===buildImplantSystemKey(b,sys)&&normalizeSizeKey(x.d)===normalizeSizeKey(d)&&normalizeSizeKey(x.l)===normalizeSizeKey(l)),q=i?Number(i.qty)||0:0;el.hidden=false;el.style.color=q>0?'':'var(--bad)';
  el.textContent=q>0?`موجودی انبار فیکسچر دوم: ${formatNumber(q)} عدد (با ثبت جلسه یکی کم می‌شود)`:'فیکسچر دوم با این سایز در انبار موجود نیست؛ با ثبت جلسه موجودی منفی می‌شود و انباردار باخبر می‌شود.'}
const readSecondFixtureSpec=()=>{if(secondFixtureForm.ci==='')return null;const c=cur_oneToothTwoFixtures(),b=c?c.b:secondFixtureForm.b.trim(),sys=c?c.sys:'',g=recordedBrandGroup(editedImplantTooth,b,sys,true);return {b,sys,g:g!==undefined?g:c?c.g:typedAddedGroup(b,sys),d:toEnglishDigits(secondFixtureForm.d).trim(),l:toEnglishDigits(secondFixtureForm.l).trim()}};
function showSecondFixtureOfImplant(k){try{const m=(surgeryDay&&surgeryDay.imp[k])||{},f=m.f2;secondFixtureForm.ci='';secondFixtureForm.b='';secondFixtureForm.sys='';secondFixtureForm.d='';secondFixtureForm.l='';
  if(f&&f.b){const i=cat_oneToothTwoFixtures().findIndex(c=>c.b===f.b&&(c.sys||'')===(f.sys||''));secondFixtureForm.ci=i>=0?String(i):'m';secondFixtureForm.b=f.b;secondFixtureForm.sys=f.sys||'';secondFixtureForm.d=f.d||'';secondFixtureForm.l=f.l||''}ui_oneToothTwoFixtures()}catch(e){console.error('m44a open',e)}}

__onReady(()=>{document.addEventListener('change',e=>{const t=e.target;if(!t||!t.id)return;if(t.id==='m44cat'){secondFixtureForm.ci=t.value;if(secondFixtureForm.ci!=='m')secondFixtureForm.b='';const c=cur_oneToothTwoFixtures();if(c){if(c.d&&secondFixtureForm.d&&!c.d.includes(secondFixtureForm.d))secondFixtureForm.d='';secondFixtureForm.l=''}ui_oneToothTwoFixtures()}});
document.addEventListener('input',e=>{const t=e.target;if(!t||!t.id)return;if(t.id==='m44b')secondFixtureForm.b=t.value;else if(t.id==='m44d'){secondFixtureForm.d=t.value;const c=cur_oneToothTwoFixtures();let LL=[];try{LL=(c&&listLengthsForDiameter(c,toEnglishDigits(secondFixtureForm.d).trim()))||[]}catch(x){}$('m44lL').innerHTML=LL.map(x=>`<option value="${esc(x)}">`).join('')}else if(t.id==='m44l')secondFixtureForm.l=t.value;else return;showSecondFixtureStock()});
document.addEventListener('click',e=>{const t=e.target&&e.target.closest&&e.target.closest('#ex1RepW [data-ex1rep]');if(t)setTimeout(()=>{try{ui_oneToothTwoFixtures()}catch(x){}},0)});});
/* the second fixture of the window: null = none / the same as the first, false = something is missing (the message is shown) */
function secondFixtureToSave(){let f=null;try{if(surgeryDay&&selectedImplantReason==='fail'&&Number(implantLoanAndFailure.rep)===1){f=readSecondFixtureSpec();if(f&&(!f.b||!f.d||!f.l)){const m=$('impMsg');m.className='msg err';m.textContent=!f.b?'برند فیکسچر دوم را بنویسید.':'قطر و طول فیکسچر دوم را وارد کنید (یا «همان برند و سایز فیکسچر اول»).';return false}const t=missingGroupTariffText(f,editedImplantTooth);if(t){showImplantTariffMessage(t);return false}}}catch(e){f=null}return f}
function saveSecondFixture(k,f,old){try{const m=surgeryDay&&surgeryDay.imp[k];if(m&&$('impSheet').hidden){if(f&&m.rs==='fail'&&Number(m.rep)){m.f2=f;if(f.g){m.g1=m.g||'';m.g=f.g;keepAddedGroupPrice(k,m,old)}}else{delete m.f2;delete m.g1}renderImps()}}catch(e){console.error('m44a save',e)}}

const secondFixtureText=f=>[f.b,f.sys].filter(Boolean).join(' ')+` · Ø${f.d} × L${f.l}`;
function tagSecondFixtures(){try{document.querySelectorAll('#sgImps [data-impedit],#m31Pf [data-m31t]').forEach(b=>{const m=surgeryDay&&surgeryDay.imp[b.dataset.impedit||b.dataset.m31t];if(m&&m.f2&&m.f2.b&&!b.querySelector('.m44t'))b.insertAdjacentHTML('beforeend','<small class="ex1tag m44t"> · فیکسچر دوم: '+esc(secondFixtureText(m.f2))+'</small>')})}catch(e){}}
