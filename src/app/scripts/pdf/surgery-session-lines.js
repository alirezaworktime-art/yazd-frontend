/* pdf2: the works of one surgery session, one line each — the same works, descriptions and doctors as the surgery report (surgBlocks) */
function pdf2SesLines(ss){const S=secFrom(ss.s||{}),L=[],im=ss.imp||{},ik=Object.keys(im).sort();
  SECTIONS.filter(x=>rowUsed({s:S,brand:'ko',pay:{}},x)).forEach(x=>{const who=(SOLO.includes(x.id)?'':surgeryUnitDoctorsText(Object.assign({},ss,{s:S}),x))||(SOLO.includes(x.id)?(ss.by||SURGEON()):((ss.sa||{})[x.id]||ss.asst||ss.by||''))+((ss.sa2||{})[x.id]&&!SOLO.includes(x.id)?' و '+ss.sa2[x.id]:'');
    if(x.id==='imp'&&ik.length){ik.forEach(k=>L.push(x.t+' — '+toothTxt([k])+' · '+pdf2ImpTxt(im[k])+(who?' · '+who:'')));const rest=Object.keys(S.imp.sel).filter(k=>S.imp.sel[k]&&isTooth(k)&&!im[k]);if(rest.length)L.push(x.t+' — '+toothTxt(rest)+(who?' · '+who:''));return}
    L.push(x.t+' — '+(secDesc(S,x)||'—')+(who?' · '+who:''))});
  if(!SECTIONS.some(x=>x.id==='imp'&&rowUsed({s:S,brand:'ko',pay:{}},x)))ik.forEach(k=>L.push('ایمپلنت — '+toothTxt([k])+' · '+pdf2ImpTxt(im[k])));
  /* «سایر خدمات» of the session: one line each, added by m46c (surgery/m46c-surgery-sheet-was-work.js; amounts only for the money roles) */
  if(ss.note)L.push('توضیحات: '+ss.note);
  {const w=[ss.by?'جراح: '+ss.by:'',ss.asst?'دستیار: '+ss.asst:''].filter(Boolean).join(' · ');if(w)L.push(w)}
  return L}
/* impTxt with the Latin parts (brand, Ø × L) isolated, so they read in place inside the Persian line */
function pdf2ImpTxt(m){if(!m)return '';const I=t=>'⁦'+t+'⁩',b=[m.b,m.sys].filter(Boolean).join(' '),d=(m.d?'Ø'+m.d:'')+(m.d&&m.l?' × ':'')+(m.l?'L'+m.l:'');
  return [b?I(b):'',d?I(d):'',m.ht?baseCoverLabel(m.ht)+(m.hs?' '+m.hs:''):'',m.rs&&m.rs!=='new'?XL_RS[m.rs]:''].filter(Boolean).join(' · ')}
