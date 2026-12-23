const SURGEON=()=>SET.surgeon||'دکتر علویکیا',ASSTS=()=>{const L=(SET.assts&&SET.assts.length?SET.assts:['دکتر صادقی','دکتر اکبرپور','دکتر باصری']);return !L.includes('پزشک کلینیک')?L.concat(['پزشک کلینیک']):L};
/* names the manager lists under «نه جراحی، نه پروتز» (settings nonClin) are left out of the surgery, GBR and prosthesis doctor lists; a name already saved on a record (keep) stays */
const isNonClinical=n=>{const k=normN(n);return !!k&&(SET.nonClin||[]).some(x=>normN(x)===k)};
const clinicalNames=(L,keep)=>{const o=(L||[]).filter(n=>!isNonClinical(n));[].concat(keep||[]).forEach(v=>{if(v&&!o.includes(v))o.push(v)});return o};
const SURG_ASSTS=keep=>clinicalNames(ASSTS(),keep);
const SOLO=['imp','ovd','aox','sub','pon'];
/* asstSel: base + arc5 (archive/arc5-paper-file-each-treatment.js: a paper file gets its date / performer head) + m9 (surgery/no-per-section-assistant-menu.js: no per-section menu on the surgery day) */
/* cl15 #10 (owner, 2026-12-12): no «پزشک دستیار امروز» on the surgery day; paper files (SURG.arc) keep their old head.
   td4 (owner, 2026-12-21): every treatment card (not implants / All on X / overdenture / subperiosteal) has its «پزشک انجام‌دهنده» menu: on a card
   with a chart it is the doctor a tap on the chart marks (several doctors per card; unmarked = the surgeon); on a card without one (e.g. anaesthesia)
   it is the doctor of that service. GBR on the surgery day splits its counts per doctor inside the card (surgery-day-gbr-totals.js), so no menu there. */
function renderSurgerySectionAssistantSelect(x){if(x.id==='gbr'&&!SURG.arc)return '';const v=(SURG.sa||{})[x.id]||'',sur=td1Surg(),cur=v||sur;
  return `<span class="sgasw cl15as" style="--c:${m9Col(cur)}"><label class="sgdl"><small>پزشک انجام‌دهنده</small><select class="sgas" data-sgasst="${x.id}" title="پزشک را انتخاب کنید، بعد دندان‌ها/ناحیه‌هایی را که او انجام داد روی نمودار همین کارت بزنید (بقیه با جراح)"><option value="">${esc(sur)} (جراح)</option>${SURG_ASSTS(v).filter(n=>n!==sur).map(n=>`<option value="${esc(n)}" ${n===v?'selected':''}>${esc(n)}</option>`).join('')}</select></label></span>`}
function asstSel(x){if (x && m9On(x.id)) return renderSurgerySectionAssistantSelect(x);if(SURG&&SURG.arc)return arcSecHead(x);if(!SURG)return '';if(SOLO.includes(x.id))return `<span class="sgdoc">جراح: ${esc(SURG.arc?($('sg_by').value.trim()||'—'):SURGEON())}</span>`;if(!SURG.asst)return renderSurgerySectionAssistantSelect(x);const v=SURG.sa[x.id]||SURG.asst,v2=SURG.sa2[x.id];
  const opts=(cur,lbl)=>SURG_ASSTS(cur).map(n=>`<option value="${esc(n)}" ${n===cur?'selected':''}>${lbl}${esc(n)}</option>`).join('');
  return `<span class="sgasw"><select class="sgas" data-sgasst="${x.id}" title="پزشک دستیار این بخش">${opts(v,'دستیار: ')}</select>${v2!==undefined?`<select class="sgas" data-sgasst2="${x.id}" title="دستیار دوم"><option value="">✕ حذف دستیار دوم</option>${opts(v2,'دستیار ۲: ')}</select>`:`<button type="button" class="sgadd" data-sga2="${x.id}" title="افزودن دستیار دوم">+</button>`}</span>`}
function renderAsst(){try{const g=$('sgAsst').closest('.grp');if(g)g.hidden=!(SURG&&SURG.arc)}catch(e){}/* cl15 #10: only paper files keep «پزشک دستیار امروز» */$('sgAsst').innerHTML=SURG_ASSTS(SURG&&SURG.asst).map(n=>`<button type="button" class="chip" data-sgas="${esc(n)}" aria-pressed="${SURG&&SURG.asst===n}">${esc(n)}</button>`).join('')}
