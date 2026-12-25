/* ---------- one in-app dialog (owner, 2026-11-04) ---------- */
/* one in-app confirmation dialog: askDialog / confirmDialog / promptDialog; askLabDialog and every «دوباره بزنید» button use it */
var activeDialog=null;
/* the in-app dialog. The «بیمار مشابه» question gets a clearer text (who was found, what matched); the «خروج بدون ذخیره» questions (paper file, archive surgery day)
   ask the same thing as askUnsavedDataAction. formatTimestampAsJalaliDay / askUnsavedDataAction / savePaperSurgeryForm / savePaperFile come from later files (only used when such a question is asked). */
function askDialog(o){
  try { if (o && o.title === 'بیمار مشابه' && typeof o.msg === 'string') { const m = o.msg.match(/ثبت شده است: ([\s\S]*?)\. اگر همان بیمار/); const who = m ? m[1] : '';
    const L = who.split(' ؛ ').map(x => x.trim()).filter(Boolean);
    o = Object.assign({}, o, { title: 'بیمار با مشخصات مشابه پیدا شد', msg: '',
      fields: [{ type: 'html', html: `<div class="m33dup"><p>${L.length > 1 ? 'این بیماران' : 'این بیمار'} قبلاً در بایگانی هست${L.length > 1 ? 'ند' : ''}:</p><ul>${L.map(x => `<li>${esc(toPersianDigits(x.replace(/ثبت (\d{4}-\d\d-\d\d)/, (m, d) => 'ثبت ' + formatTimestampAsJalaliDay(d))))}</li>`).join('')}</ul><p class="note">اگر بیمار شما <b>شخص دیگری</b> است (فقط هم‌نام یا شبیه)، «بیمار دیگری است، ثبت شود» را بزنید.<br>اگر <b>همان بیمار</b> است، «نه» را بزنید و پرونده‌ی قبلی را از بایگانی باز کنید.</p></div>` }],
      ok: 'بیمار دیگری است، ثبت شود', cancel: 'نه، همان بیمار است' }) } } catch (e) {}
  if (o && o.title === 'خروج بدون ذخیره') {
  const save = async () => { if (surgeryDay && surgeryDay.arc) { await savePaperSurgeryForm($('fxaGo') || document.createElement('button')); return false } if (paperFile && $('a6Save')) { await savePaperFile($('a6Save')); return false } return false };
  return askUnsavedDataAction({ save: async () => { await save(); return true } }).then(a => a === 'drop') }
  o=o||{};return new Promise(res=>{if(activeDialog){try{activeDialog.done(null)}catch(e){}}
  const F=o.fields||[];
  /* a field with box: a framed box with that title around it, and its note */
  const fld=(f,i)=>f.box?`<div class="sgcntb"><h4>${esc(f.box)}</h4>${f.type==='html'?f.html:fldInput(f,i)}${f.note?`<p class="note">${esc(f.note)}</p>`:''}</div>`:f.type==='html'?f.html:fldInput(f,i);
  const fldInput=(f,i)=>`<label class="f${f.full?' full':''}">${esc(f.l||'')}${f.type==='textarea'?`<textarea data-ak="${i}" rows="3">${esc(f.v||'')}</textarea>`:f.type==='select'?`<select data-ak="${i}">${(f.opts||[]).map(([v,l])=>`<option value="${esc(v)}"${String(v)===String(f.v??'')?' selected':''}>${esc(l)}</option>`).join('')}</select>`:`<input data-ak="${i}" value="${esc(f.v??'')}"${f.type==='num'?' inputmode="numeric" dir="ltr" class="ltr"':''}${f.type==='date'?' data-jd="1" placeholder="مثلاً '+esc(formatJalaliDay(getTehranDayIso()))+'"':''}${f.ph?` placeholder="${esc(f.ph)}"`:''}${f.list?` list="${f.list}"`:''}>`}</label>`;
  const s=createSheet('uxAskSh',`<h3 id="uxAskT">${esc(o.title||'تأیید')}</h3>${o.who?`<p class="uxwho">${esc(o.who)}</p>`:''}${o.msg?`<p class="uxmsg">${esc(o.msg)}</p>`:''}${F.length?`<div class="fields">${F.map(fld).join('')}</div>`:''}<div class="msg" id="uxAskM" role="alert"></div><div class="btns"><button class="btn${o.danger?' danger':''}" type="button" id="uxAskOk">${esc(o.ok||'تأیید')}</button><button class="btn ghost" type="button" id="uxAskNo">${esc(o.cancel||'انصراف')}</button></div>`);
  s.setAttribute('role','dialog');s.setAttribute('aria-modal','true');s.setAttribute('aria-labelledby','uxAskT');
  const prev=document.activeElement;s.hidden=false;
  const done=v=>{if(!activeDialog||activeDialog.s!==s)return;activeDialog=null;s.hidden=true;try{if(prev&&prev.isConnected&&prev.focus)prev.focus({preventScroll:true})}catch(e){}res(v)};
  activeDialog={s,done};
  const ok=()=>{if(!F.length){done(true);return}const out={};F.forEach((f,i)=>{const e=s.querySelector(`[data-ak="${i}"]`);if(e&&f.k)out[f.k]=f.type==='num'?toEnglishDigits(e.value.trim()):e.value.trim()});
    const bad=F.find(f=>f.req&&f.k&&!out[f.k]);if(bad){const m=$('uxAskM');m.className='msg err';m.textContent=(bad.l||'این مورد')+' را بنویسید.';const e=s.querySelector(`[data-ak="${F.indexOf(bad)}"]`);if(e)e.focus();return}
    const nb=F.find(f=>f.type==='num'&&f.k&&out[f.k]!==''&&!/^-?\d+(\.\d+)?$/.test(String(out[f.k]).replace(/[,٬\s]/g,'')));if(nb){const m=$('uxAskM');m.className='msg err';m.textContent=(nb.l||'عدد')+' باید عدد باشد.';return}
    F.forEach(f=>{if(f.type==='num'&&f.k)out[f.k]=String(out[f.k]).replace(/[,٬\s]/g,'')});done(out)};
  $('uxAskOk').onclick=ok;$('uxAskNo').onclick=()=>done(null);
  s.querySelectorAll('input[data-ak]').forEach(e=>e.addEventListener('keydown',ev=>{if(ev.key==='Enter'&&!ev.isComposing){ev.preventDefault();ok()}}));
  setTimeout(()=>{const f=s.querySelector('[data-ak]');try{(f||$('uxAskOk')).focus({preventScroll:true})}catch(e){}},30)})}
const confirmDialog=(msg,ok,danger,title)=>askDialog({title:title||ok||'تأیید',msg,ok:ok||'تأیید',danger:danger===undefined?/حذف|ابطال|باطل|لغو|انصراف|برگشت|غیرفعال/.test(ok||''):danger}).then(v=>!!v);
const promptDialog=(label,def,type,ok,title)=>askDialog({title:title||label.replace(/[:：]\s*$/,''),fields:[{k:'v',l:label.replace(/[:：]\s*$/,''),type:type||'text',v:def==null?'':(type==='num'?toPersianDigits(String(def)):String(def))}],ok:ok||'ثبت'}).then(v=>v?v.v:null);
/* Esc and a click on the dark backdrop cancel the dialog */
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&activeDialog){e.preventDefault();e.stopImmediatePropagation();activeDialog.done(null)}},true);
document.addEventListener('pointerdown',e=>{if(activeDialog&&e.target===activeDialog.s){e.stopImmediatePropagation();activeDialog.done(null)}},true);
document.addEventListener('click',e=>{if(activeDialog&&e.target===activeDialog.s){e.stopImmediatePropagation();e.preventDefault()}},true);
/* every «… دوباره بزنید» button: the dialog asks instead of a second tap */
const TAP_AGAIN_PATTERN=/دوباره بزنید|دوباره بزن/;
document.addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('button,[role=button],a');if(b&&!b.dataset.armed&&!b._uxGo)b._uxTxt=b.textContent.trim()},true);
function buildButtonSelector(b){const a=[...b.attributes].filter(x=>x.name.startsWith('data-')&&x.name!=='data-armed').map(x=>`[${x.name}="${CSS.escape(x.value)}"]`).join('');return a?b.tagName.toLowerCase()+a:''}
function findCardPatientName(b){const c=b.closest('.item,.qitem,.task,.mqi,tr,.bcard,.l6card,[class*="item"],.card,li');if(!c)return '';const n=c.querySelector('.nm b,.nm,.name,[data-fname],h3,b,strong,.bnm');const t=n?n.textContent.trim().replace(/\s+/g,' '):'';return t&&t.length<60&&!/دوباره بزنید/.test(t)?t:''}
async function confirmArmedButton(b){if(b._uxBusy)return;b._uxBusy=true;const armedTxt=b.textContent.trim(),orig=b._uxTxt||armedTxt.replace(TAP_AGAIN_PATTERN,'').replace(/[؟?]\s*$/,'').trim(),sel=buildButtonSelector(b),who=findCardPatientName(b);
  let q=armedTxt.replace(TAP_AGAIN_PATTERN,'').trim();if(!q||/^(مطمئنید|مطمئن هستید)[؟?]?$/.test(q)||q.length<4)q=`«${orig}» انجام شود؟`;
  b.textContent=orig;
  const yes=await askDialog({title:orig,who:who?('بیمار / مورد: '+who):'',msg:q,ok:orig,danger:/حذف|ابطال|باطل|لغو|انصراف|برگشت|غیرفعال/.test(orig)}).then(v=>!!v).finally(()=>{b._uxBusy=false});
  let t=b.isConnected?b:(sel?document.querySelector(sel):null);
  if(!yes){if(b.isConnected){delete b.dataset.armed;b.textContent=orig}return}
  if(!t){toast('صفحه به‌روز شد؛ دوباره بزنید.',1);return}
  t._uxGo=true;if(!t.dataset.armed)t.dataset.armed='1';if(t.disabled)t.disabled=false;try{t.click()}finally{setTimeout(()=>{t._uxGo=false},0)}}
new MutationObserver(ms=>{for(const m of ms){const b=m.target;if(!b||!b.dataset||!b.dataset.armed||b._uxGo||b._uxBusy)continue;if(!TAP_AGAIN_PATTERN.test(b.textContent)){continue}confirmArmedButton(b)}}).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['data-armed']});
/* some handlers set data-armed before the text; check again when the text changes */
new MutationObserver(ms=>{for(const m of ms){const b=m.target&&(m.target.nodeType===1?m.target:m.target.parentElement);const btn=b&&b.closest&&b.closest('[data-armed]');if(btn&&!btn._uxGo&&!btn._uxBusy&&TAP_AGAIN_PATTERN.test(btn.textContent))confirmArmedButton(btn)}}).observe(document.documentElement,{subtree:true,childList:true,characterData:true});
