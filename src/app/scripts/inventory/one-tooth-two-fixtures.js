/* ---------- m44a (owner, 2026-11-17): surgery sheet — «فیل اولیه» + «کاشت» on one tooth are two fixtures, each with its own brand and size. In the
   implant window, with «فیل اولیه» and «فیکسچر دوم کاشته شد», the second fixture can be chosen apart (default: the same as the first). Both leave the
   store; the patient pays the tariff of the brand that was placed. ---------- */

const M_oneToothTwoFixtures={ci:'',b:'',sys:'',d:'',l:''};
const cat_oneToothTwoFixtures=()=>{try{return catM()}catch(e){return []}};
const cur_oneToothTwoFixtures=()=>{const c=cat_oneToothTwoFixtures()[M_oneToothTwoFixtures.ci];return c||null};
function ui_oneToothTwoFixtures(){const rw=$('ex1RepW');if(!rw)return;let w=$('m44W');
  if(!w){rw.insertAdjacentHTML('afterend',`<div id="m44W" class="m44w" hidden><small>فیکسچر دوم — همانی که بعد از فیل، روی همین دندان کاشته شد</small>
    <select id="m44cat" aria-label="برند فیکسچر دوم"></select><input id="m44b" placeholder="برند فیکسچر دوم" hidden>
    <div class="m44g" id="m44G" hidden><input id="m44d" list="m44dL" inputmode="decimal" placeholder="قطر" aria-label="قطر فیکسچر دوم"><input id="m44l" list="m44lL" inputmode="decimal" placeholder="طول" aria-label="طول فیکسچر دوم"></div>
    <datalist id="m44dL"></datalist><datalist id="m44lL"></datalist><small id="m44St" hidden></small></div>`);w=$('m44W')}
  const show=!rw.hidden&&IMPRS==='fail'&&Number(EX1_IMP.rep)===1;w.hidden=!show;if(!show)return;
  const S=$('m44cat'),C=cat_oneToothTwoFixtures();S.innerHTML='<option value="">همان برند و سایز فیکسچر اول</option>'+C.map((c,i)=>`<option value="${i}">${esc(c.b+(c.sys?' · '+c.sys:''))}${GRPN[c.g]?' ('+GRPN[c.g]+')':''}</option>`).join('')+'<option value="m">سایر (نوشتن دستی)</option>';S.value=M_oneToothTwoFixtures.ci;
  const on=M_oneToothTwoFixtures.ci!=='',c=cur_oneToothTwoFixtures();$('m44b').hidden=M_oneToothTwoFixtures.ci!=='m';$('m44G').hidden=!on;$('m44b').value=M_oneToothTwoFixtures.b;$('m44d').value=M_oneToothTwoFixtures.d;$('m44l').value=M_oneToothTwoFixtures.l;
  $('m44dL').innerHTML=c&&c.d?c.d.map(x=>`<option value="${esc(x)}">`).join(''):'';let LL=[];try{LL=(c&&catLens(c,toEn(M_oneToothTwoFixtures.d).trim()))||[]}catch(e){}$('m44lL').innerHTML=LL.map(x=>`<option value="${esc(x)}">`).join('');
  stock()}
function stock(){const el=$('m44St');if(!el)return;const c=cur_oneToothTwoFixtures(),b=c?c.b:M_oneToothTwoFixtures.b,sys=c?c.sys:'',d=toEn(M_oneToothTwoFixtures.d).trim(),l=toEn(M_oneToothTwoFixtures.l).trim();if(M_oneToothTwoFixtures.ci===''||!INV.loaded||!b||!d||!l){el.hidden=true;return}
  const i=INV.items.find(x=>x.kind==='fix'&&sysKey(x.b,x.sys)===sysKey(b,sys)&&nk(x.d)===nk(d)&&nk(x.l)===nk(l)),q=i?Number(i.qty)||0:0;el.hidden=false;el.style.color=q>0?'':'var(--bad)';
  el.textContent=q>0?`موجودی انبار فیکسچر دوم: ${fa(q)} عدد (با ثبت جلسه یکی کم می‌شود)`:'فیکسچر دوم با این سایز در انبار موجود نیست؛ با ثبت جلسه موجودی منفی می‌شود و انباردار باخبر می‌شود.'}
const spec=()=>{if(M_oneToothTwoFixtures.ci==='')return null;const c=cur_oneToothTwoFixtures();return {b:c?c.b:M_oneToothTwoFixtures.b.trim(),sys:c?c.sys:'',g:c?c.g:'',d:toEn(M_oneToothTwoFixtures.d).trim(),l:toEn(M_oneToothTwoFixtures.l).trim()}};
function openImp__3(k,sid){const r=openImp__2.apply(this,arguments);try{const m=(SURG&&SURG.imp[k])||{},f=m.f2;M_oneToothTwoFixtures.ci='';M_oneToothTwoFixtures.b='';M_oneToothTwoFixtures.sys='';M_oneToothTwoFixtures.d='';M_oneToothTwoFixtures.l='';
  if(f&&f.b){const i=cat_oneToothTwoFixtures().findIndex(c=>c.b===f.b&&(c.sys||'')===(f.sys||''));M_oneToothTwoFixtures.ci=i>=0?String(i):'m';M_oneToothTwoFixtures.b=f.b;M_oneToothTwoFixtures.sys=f.sys||'';M_oneToothTwoFixtures.d=f.d||'';M_oneToothTwoFixtures.l=f.l||''}ui_oneToothTwoFixtures()}catch(e){console.error('m44a open',e)}return r}

function ex1ImpUI(){const r=ex1ImpUI__0.apply(this,arguments);try{ui_oneToothTwoFixtures()}catch(e){}return r}

__onReady(()=>{document.addEventListener('change',e=>{const t=e.target;if(!t||!t.id)return;if(t.id==='m44cat'){M_oneToothTwoFixtures.ci=t.value;if(M_oneToothTwoFixtures.ci!=='m')M_oneToothTwoFixtures.b='';const c=cur_oneToothTwoFixtures();if(c){if(c.d&&M_oneToothTwoFixtures.d&&!c.d.includes(M_oneToothTwoFixtures.d))M_oneToothTwoFixtures.d='';M_oneToothTwoFixtures.l=''}ui_oneToothTwoFixtures()}});
document.addEventListener('input',e=>{const t=e.target;if(!t||!t.id)return;if(t.id==='m44b')M_oneToothTwoFixtures.b=t.value;else if(t.id==='m44d'){M_oneToothTwoFixtures.d=t.value;const c=cur_oneToothTwoFixtures();let LL=[];try{LL=(c&&catLens(c,toEn(M_oneToothTwoFixtures.d).trim()))||[]}catch(x){}$('m44lL').innerHTML=LL.map(x=>`<option value="${esc(x)}">`).join('')}else if(t.id==='m44l')M_oneToothTwoFixtures.l=t.value;else return;stock()});
document.addEventListener('click',e=>{const t=e.target&&e.target.closest&&e.target.closest('#ex1RepW [data-ex1rep]');if(t)setTimeout(()=>{try{ui_oneToothTwoFixtures()}catch(x){}},0)});});
function impSave(){let f=null;try{if(SURG&&IMPRS==='fail'&&Number(EX1_IMP.rep)===1){f=spec();if(f&&(!f.b||!f.d||!f.l)){const m=$('impMsg');m.className='msg err';m.textContent=!f.b?'برند فیکسچر دوم را بنویسید.':'قطر و طول فیکسچر دوم را وارد کنید (یا «همان برند و سایز فیکسچر اول»).';return}}}catch(e){f=null}
  const k=IMPK,r=impSave__2.apply(this,arguments);try{const m=SURG&&SURG.imp[k];if(m&&$('impSheet').hidden){if(f&&m.rs==='fail'&&Number(m.rep)){m.f2=f;if(f.g){m.g1=m.g||'';m.g=f.g}}else{delete m.f2;delete m.g1}renderImps()}}catch(e){console.error('m44a save',e)}return r}

const f2Txt=f=>[f.b,f.sys].filter(Boolean).join(' ')+` · Ø${f.d} × L${f.l}`;
function renderImps(){const r=renderImps__5.apply(this,arguments);try{document.querySelectorAll('#sgImps [data-impedit],#m31Pf [data-m31t]').forEach(b=>{const m=SURG&&SURG.imp[b.dataset.impedit||b.dataset.m31t];if(m&&m.f2&&m.f2.b&&!b.querySelector('.m44t'))b.insertAdjacentHTML('beforeend','<small class="ex1tag m44t"> · فیکسچر دوم: '+esc(f2Txt(m.f2))+'</small>')})}catch(e){}return r}

window.m44a={state:()=>M_oneToothTwoFixtures,f2Txt};
