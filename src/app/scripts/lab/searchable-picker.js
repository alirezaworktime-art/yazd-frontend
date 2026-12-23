/* ===== one shared searchable picker: the native <select> keeps the value and fires «change»; a button + search list sits on top ===== */
const SEARCHABLE_SELECT_SELECTOR='#l6fdep,[data-prd],#l2wt,#l2proc,#l2des,#l5nac,#l5ac,#l5wt,#l6rpR,#l6rpS,#l6rpP,#l2box,#l8box,#l8dcDept,#l8dcCont,#l8ePer,#l8eAct,[data-l6bf="dept"],select[data-ss]';
const getSelectedOptionText=sel=>{const o=sel.options[sel.selectedIndex];return o?o.textContent.trim():'—'};
function syncSearchablePickerButton(sel){const b=sel.nextElementSibling;if(!b||!b.classList.contains('l8ssb'))return;b.querySelector('.l8sst').textContent=getSelectedOptionText(sel);b.disabled=sel.disabled;b.title=getSelectedOptionText(sel)}
function wrapSearchablePicker(sel){if(sel.dataset.l8ss||sel.multiple)return;sel.dataset.l8ss='1';const b=document.createElement('button');b.type='button';b.className='l8ssb';b.setAttribute('aria-haspopup','listbox');b.setAttribute('aria-expanded','false');
  const lab=sel.closest('label'),lt=sel.getAttribute('aria-label')||(lab&&lab.firstChild&&lab.firstChild.nodeType===3?lab.firstChild.textContent.trim():'');if(lt)b.setAttribute('aria-label',lt);
  b.innerHTML='<span class="l8sst"></span><i aria-hidden="true">▾</i>';sel.classList.add('l8ssn');sel.tabIndex=-1;sel.setAttribute('aria-hidden','true');sel.insertAdjacentElement('afterend',b);syncSearchablePickerButton(sel);
  sel.addEventListener('change',()=>syncSearchablePickerButton(sel));try{new MutationObserver(()=>syncSearchablePickerButton(sel)).observe(sel,{childList:true,subtree:true,attributes:true,attributeFilter:['disabled']})}catch(e){}
  b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();openSearchablePicker(sel,b)})}
function closeSearchablePicker(){const p=$('l8ssP');if(p)p.remove();if(labViewState.ss){try{labViewState.ss.b.setAttribute('aria-expanded','false')}catch(e){}labViewState.ss=null}}
function positionSearchablePicker(){const o=labViewState.ss;if(!o)return;if(!o.b.isConnected){closeSearchablePicker();return}const z=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--zm'))||1,r=o.b.getBoundingClientRect(),W=innerWidth/z,H=innerHeight/z;
  const R={l:r.left/z,t:r.top/z,b:r.bottom/z,w:r.width/z},w=Math.min(Math.max(R.w,280),W-16),left=Math.min(Math.max(8,R.l+R.w-w),W-w-8),below=H-R.b-10,above=R.t-10,mh=Math.max(170,Math.min(380,Math.max(below,above)));
  const p=o.p;p.style.width=w+'px';p.style.left=left+'px';p.style.maxHeight=mh+'px';if(below>=Math.min(mh,260)||below>=above){p.style.top=(R.b+4)+'px'}else{p.style.top=Math.max(8,R.t-4-Math.min(mh,p.scrollHeight))+'px'}}
function openSearchablePicker(sel,b){if(labViewState.ss&&labViewState.ss.sel===sel){closeSearchablePicker();return}closeSearchablePicker();if(sel.disabled)return;
  const O=[...sel.options].map((o,i)=>({i,t:o.textContent.trim(),dis:o.disabled}));
  const p=document.createElement('div');p.id='l8ssP';p.className='l8ssp';
  p.innerHTML=`<input type="search" class="l8ssq" placeholder="جست‌وجو…" aria-label="جست‌وجو در فهرست" autocomplete="off"><div class="l8ssl" role="listbox">${O.map(o=>`<button type="button" role="option" class="l8sso" data-i="${o.i}" aria-selected="${o.i===sel.selectedIndex}"${o.dis?' disabled':''}>${esc(o.t||'—')}</button>`).join('')}</div><div class="l8sse" hidden>موردی پیدا نشد.</div>`;
  document.body.appendChild(p);labViewState.ss={sel,b,p};b.setAttribute('aria-expanded','true');positionSearchablePicker();
  const q=p.querySelector('.l8ssq'),L=p.querySelector('.l8ssl');
  q.oninput=()=>{const v=normalizeLabSearchText(q.value);let n=0;L.querySelectorAll('.l8sso').forEach(x=>{const h=!!v&&!normalizeLabSearchText(x.textContent).includes(v);x.hidden=h;if(!h)n++});p.querySelector('.l8sse').hidden=!!n};
  const pick=i=>{sel.selectedIndex=i;sel.dispatchEvent(new Event('input',{bubbles:true}));sel.dispatchEvent(new Event('change',{bubbles:true}));syncSearchablePickerButton(sel);closeSearchablePicker();try{b.focus({preventScroll:true})}catch(e){}};
  L.addEventListener('click',e=>{const o=e.target.closest('.l8sso');if(o&&!o.disabled)pick(Number(o.dataset.i))});
  p.addEventListener('keydown',e=>{const V=[...L.querySelectorAll('.l8sso:not([hidden]):not([disabled])')],k=V.indexOf(document.activeElement);
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeSearchablePicker();b.focus();return}
    if(e.key==='ArrowDown'){e.preventDefault();(V[k+1]||V[0]||q).focus();return}if(e.key==='ArrowUp'){e.preventDefault();(k>0?V[k-1]:q).focus();return}
    if(e.key==='Enter'&&document.activeElement===q){e.preventDefault();if(V[0])pick(Number(V[0].dataset.i))}});
  setTimeout(()=>{const cur=L.querySelector('[aria-selected="true"]');if(cur)cur.scrollIntoView({block:'nearest'});try{q.focus({preventScroll:true})}catch(e){}},10)}
document.addEventListener('pointerdown',e=>{const o=labViewState.ss;if(o&&!o.p.contains(e.target)&&!o.b.contains(e.target))closeSearchablePicker()},true);
window.addEventListener('resize',()=>{if(labViewState.ss)positionSearchablePicker()});
document.addEventListener('scroll',e=>{const o=labViewState.ss;if(o&&!o.p.contains(e.target))positionSearchablePicker()},true);
/* checklists (staff departments, test items): a search box above long lists */
function addCheckboxListSearch(box){box.dataset.l8q='1';if(box.querySelectorAll('label').length<8)return;const i=document.createElement('input');i.type='search';i.className='l8chq';i.placeholder='جست‌وجو…';i.setAttribute('aria-label','جست‌وجو در فهرست');box.insertAdjacentElement('beforebegin',i);i.oninput=()=>{const v=normalizeLabSearchText(i.value);box.querySelectorAll('label').forEach(l=>l.hidden=!!v&&!normalizeLabSearchText(l.textContent).includes(v))}}
function scanSearchablePickers(){document.querySelectorAll(SEARCHABLE_SELECT_SELECTOR).forEach(s=>{if(s.tagName==='SELECT'&&!s.dataset.l8ss)wrapSearchablePicker(s)});
  if(currentRole==='lab')document.querySelectorAll('#viewLab select:not([data-l8ss]),.sheet:not([hidden]) select:not([data-l8ss])').forEach(s=>{if(s.options.length>=12)wrapSearchablePicker(s)});
  document.querySelectorAll('.l5dps:not([data-l8q]),.l6chk:not([data-l8q])').forEach(addCheckboxListSearch);
  document.querySelectorAll('#h9Drop:not([data-l8d])').forEach(d=>{d.dataset.l8d='1';d.setAttribute('role','button');d.tabIndex=0;d.setAttribute('aria-label','انتخاب فایل اسکن یا عکس')})}
{let t=0;new MutationObserver(()=>{if(t)return;t=requestAnimationFrame(()=>{t=0;try{scanSearchablePickers()}catch(e){}})}).observe(document.documentElement,{childList:true,subtree:true})}
/* ===== multi-selects: all chosen names instead of «n مورد»; always searchable ===== */
function buildMultiSelectHtml(id,label,opts,sel){sel=(sel||[]).map(String);const names=opts.filter(([v])=>sel.includes(String(v))).map(([,l])=>l);
  return `<div class="f l6msf"><span>${escapeTextOrEmpty(label)}</span><details class="l6ms" id="${id}"><summary class="l8mss">${names.length?escapeTextOrEmpty(names.join('، ')):'همه'}</summary><div class="l6msb"><input type="search" class="l6mq" placeholder="جست‌وجو" aria-label="جست‌وجو در ${escapeTextOrEmpty(label)}">${opts.map(([v,l])=>`<label><input type="checkbox" value="${escapeTextOrEmpty(v)}"${sel.includes(String(v))?' checked':''}> ${escapeTextOrEmpty(l)}</label>`).join('')||'<small class="meta">—</small>'}</div></details></div>`}
document.addEventListener('change',e=>{const d=e.target&&e.target.closest&&e.target.closest('details.l6ms');if(!d)return;const n=[...d.querySelectorAll('input[type=checkbox]:checked')].map(i=>i.closest('label').textContent.trim());const s=d.querySelector('summary');s.textContent=n.length?n.join('، '):'همه';s.classList.add('l8mss')});
document.addEventListener('input',e=>{const t=e.target;if(!t||!t.classList||!t.classList.contains('l6mq'))return;const v=normalizeLabSearchText(t.value);t.closest('.l6msb').querySelectorAll('label').forEach(l=>l.hidden=!!v&&!normalizeLabSearchText(l.textContent).includes(v))},true);

/* ---------- m28 (owner, 2026-11-13, full-site test): three fixes. (1) error messages raised outside the patient form were written into a hidden box and never seen (about 70 places in the lab cartable, inventory…) — they now show as a red toast; (2) roles without access to the card-reader list no longer ask the server for it on every patient file ---------- */
/* (1) alertMsg: the red toast outside the patient form is now part of the single definition in pdf/confirm-flow.js */
/* (2) is in ensurePos, finance/pos-which-card-reader-received.js */
/* (3) the searchable dropdown stayed open after its tab was redrawn (live refresh or another tab); picking from it then did nothing and threw */
function closePickerOfRedrawnList(){try{if(labViewState.ss&&(!labViewState.ss.sel.isConnected||!labViewState.ss.b.isConnected))closeSearchablePicker()}catch(e){}}

__onReady(()=>{document.addEventListener('click',e=>{try{if(labViewState.ss&&e.target.closest&&e.target.closest('#l8ssP')&&!labViewState.ss.sel.isConnected){e.preventDefault();e.stopPropagation();closeSearchablePicker()}}catch(x){}},true);});
