/* pdf2: the works of one surgery session, one line each — the same works, descriptions and doctors as the surgery report (surgBlocks) */
function listSurgerySessionTimelineLines(ss){const S=restorePlanSections(ss.s||{}),L=[],im=ss.imp||{},ik=Object.keys(im).sort();
  PLAN_SECTIONS.filter(x=>isSectionUsed({s:S,brand:'ko',pay:{}},x)).forEach(x=>{const who=(SURGEON_ONLY_SECTIONS.includes(x.id)?'':surgeryUnitDoctorsText(Object.assign({},ss,{s:S}),x))||(SURGEON_ONLY_SECTIONS.includes(x.id)?(ss.by||getDefaultSurgeon()):((ss.sa||{})[x.id]||ss.asst||ss.by||''))+((ss.sa2||{})[x.id]&&!SURGEON_ONLY_SECTIONS.includes(x.id)?' و '+ss.sa2[x.id]:'');
    if(x.id==='imp'&&ik.length){ik.forEach(k=>L.push(x.t+' — '+toothTxt([k])+' · '+describeImplantDetails(im[k])+(who?' · '+who:'')));const rest=Object.keys(S.imp.sel).filter(k=>S.imp.sel[k]&&isTooth(k)&&!im[k]);if(rest.length)L.push(x.t+' — '+toothTxt(rest)+(who?' · '+who:''));return}
    L.push(x.t+' — '+(describePlanSection(S,x)||'—')+(who?' · '+who:''))});
  if(!PLAN_SECTIONS.some(x=>x.id==='imp'&&isSectionUsed({s:S,brand:'ko',pay:{}},x)))ik.forEach(k=>L.push('ایمپلنت — '+toothTxt([k])+' · '+describeImplantDetails(im[k])));
  /* «سایر خدمات» of the session: one line each, added by m46c (surgery/m46c-surgery-sheet-was-work.js; amounts only for the money roles) */
  if(ss.note)L.push('توضیحات: '+ss.note);
  {const w=[ss.by?'جراح: '+ss.by:'',ss.asst?'دستیار: '+ss.asst:''].filter(Boolean).join(' · ');if(w)L.push(w)}
  return L}
/* describeImplant with the Latin parts (brand, Ø × L) isolated, so they read in place inside the Persian line */
function describeImplantDetails(m){if(!m)return '';const I=t=>'⁦'+t+'⁩',b=[m.b,m.sys].filter(Boolean).join(' '),d=(m.d?'Ø'+m.d:'')+(m.d&&m.l?' × ':'')+(m.l?'L'+m.l:'');
  return [b?I(b):'',d?I(d):'',m.ht?baseCoverLabel(m.ht)+(m.hs?' '+m.hs:''):'',m.rs&&m.rs!=='new'?IMPLANT_REASON_LABELS[m.rs]:''].filter(Boolean).join(' · ')}
