/* ---------- the sum of each brand (qty × unit price) is shown under its own brand input ---------- */
function paintSectionBrandSums(){try{if(typeof planForm==='undefined'||!planForm||surgeryDay)return;const S=getActiveSections();document.querySelectorAll('small.q2sum').forEach(el=>{const x=PLAN_SECTION_BY_ID[el.dataset.q2s],s=S[el.dataset.q2s];if(!x||!s){el.innerHTML='';return}const q=getSectionQuantity(s,x),u=parseNumber((s.bp||{})[el.dataset.q2b]);el.innerHTML=q&&u?`${formatNumber(q)} × ${formatNumber(u)} = <b>${formatNumber(q*u)}</b>`:''})}catch(e){}}

/* ---------- owner, 2026-11-17: the patient file shows the implant cost split by brand — «count × tariff» for every brand group — in «سیر درمان»:
   under «تأیید طرح درمان» (the plan: plan brand + the special teeth of other brands) and under every surgery session (the fixtures that were really
   placed). A zygoma / nasal / pterygoid implant has its own line and tariff (z / n / t), as in the price of the plan and of the surgery. Only for the roles
   that see prices. ---------- */

const getImplantBrandGroupName=g=>{const b=BRANDS.find(x=>x.k===g);return b?b.n:SPECIAL_IMPLANT_TYPE_NAMES[g]||g};
const canSee=()=>['consultant','staff','manager','accountant'].includes(currentRole);
const implantsByBrandText=G=>{const K=Object.keys(G).filter(g=>G[g].n>0).sort((a,b)=>BRANDS.findIndex(x=>x.k===a)-BRANDS.findIndex(x=>x.k===b));if(!K.length)return '';const sum=K.reduce((a,g)=>a+G[g].n*G[g].p,0);
  return K.map(g=>`${getImplantBrandGroupName(g)} ${formatNumber(G[g].n)} × ${formatNumber(G[g].p)}`).join(' + ')+(K.length>1?' = '+formatNumber(sum):'')};
function planImplantsByBrand(r){try{const s=r&&r.s&&r.s.imp;if(!s||!r.brand||r.brand==='ref')return null;const q=getSectionQuantity(s,PLAN_SECTION_BY_ID.imp);if(!q)return null;const b=getEffectiveBrand(r),M=brandGroupImplantMix(s),Z=specialImplantMix(s),G={},n=q-M.n-Z.n;
  if(n<0)return null;/* a plan agreed when two rows on one tooth were both priced: more special prices than implants, which no «count × tariff» line says */
  if(n>0)G[b]={n,p:parseNumber(s.bp[b])};Object.keys(M.by||{}).forEach(g=>{G[g]=G[g]||{n:0,p:parseNumber(s.bp[g])};G[g].n+=M.by[g]});Object.keys(Z.by).forEach(k=>{G[k]={n:Z.by[k],p:parseNumber(s.ip['sp'+k])}});return G}catch(e){return null}}
function sessionImplantsByBrand(r,ss){try{const b=getEffectiveBrand(r),P=r.s,S=restorePlanSections(ss.s||{}),im=ss.imp||{},G={};let redo=0;
  Object.keys(S.imp.sel).filter(k=>S.imp.sel[k]&&isTooth(k)).forEach(k=>{const m=im[k]||{};if(m.rs==='redo'){redo++;return}const x=surgeryToothImplant(P.imp,im[k],b,planSpecialImplantType(P.imp,k));/* as it is charged */G[x.g]=G[x.g]||{n:0,p:x.p};G[x.g].n++});
  const jc=['U','L'].reduce((a,j)=>a+parseNumber(S.imp.jc[j]),0);if(jc){G[b]=G[b]||{n:0,p:parseNumber(P.imp.bp[b])};G[b].n+=jc}return {G,redo}}catch(e){return null}}
function showImplantsByBrand(){if(currentPatientFile&&currentPatientFile.j&&(currentPatientFile.tab||'tl')==='tl'&&canSee()&&!((currentPatientFile.j.surg||{}).arc)){const j=currentPatientFile.j,r=fromDoc(currentPatientFile.id,j.data||{}),box=document.querySelector('#pfBody .tl');
    if(box){const items=[...box.querySelectorAll('.tl-i')],find=t=>items.find(x=>{const b=x.querySelector('b');return b&&b.textContent.trim()===t}),add=(el,label,t)=>{if(el&&t&&!el.querySelector('.m43g'))el.querySelector('div').insertAdjacentHTML('beforeend',`<p class="m43g">${esc(label)}: <bdi dir="ltr">${esc(t)}</bdi></p>`)};
      const G=planImplantsByBrand(r);if(G)add(find('تأیید طرح درمان'),'ایمپلنت در طرح به تفکیک برند',implantsByBrandText(G));
      ((j.surg||{}).sessions||[]).forEach(ss=>{const o=sessionImplantsByBrand(r,ss);if(!o)return;const t=implantsByBrandText(o.G);add(find(`جلسه‌ی ${formatNumber(ss.n||0)} جراحی`),'ایمپلنت‌های کاشته‌شده به تفکیک برند',t+(o.redo?(t?' · ':'')+`کاشت مجدد ${formatNumber(o.redo)} (رایگان)`:''))})}}}

/* the text the consultant gives the patient */
function addBrandSplitLine(t){try{const G=planImplantsByBrand(planForm);if(G&&Object.keys(G).filter(g=>G[g].n>0).length>1){const L=t.split('\n'),i=L.findIndex(x=>x.startsWith('جمع کل'));if(i>=0){L.splice(i,0,'ایمپلنت به تفکیک برند: '+implantsByBrandText(G));t=L.join('\n')}}}catch(e){}return t}
