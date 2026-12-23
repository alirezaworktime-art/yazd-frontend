/* clicks */
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-fxclose],[data-fxfile],#fxFnGo,[data-fxsdset],[data-ntadd],[data-fxnedit],[data-ntall],[data-fxnk],#fxNtGo,#fxNtDel,#fxNtClr,.pbar .ps[data-ntst],#fxArcNew,#fxArcOnly,[data-fxarced],#fxImpAdd,[data-fxirm],[data-fxaopen],#fxaGo');if(!t)return;
  e.preventDefault();e.stopPropagation();const d=t.dataset;
  if(d.fxclose){fxClose(d.fxclose);return}
  if(d.fxfile!==undefined&&t.hasAttribute('data-fxfile')){fxFileOpen(d.fxfile,d.fxcur||'');return}
  if(t.id==='fxFnGo'){fxFileSet(d.id,$('fxFnIn').value,t).then(ok=>{if(ok)rcpDone('fxFnSheet')});return}
  if(d.fxsdset){const i=document.querySelector('[data-fxsdin="'+CSS.escape(d.fxsdset)+'"]');fxFileSet(d.fxsdset,i?i.value:'',t);return}
  if(d.ntadd){ntOpen(d.ntadd,{name:d.ntn||''});return}
  if(d.fxnedit){const n=((PF&&PF.j&&PF.j.notes)||[]).find(x=>x.id===d.fxnedit);if(n)ntOpen(PF.id,{note:n});return}
  if(d.ntall){PF.ntAll=true;renderFile();return}
  if(d.fxnk){ntKind(d.fxnk);return}
  if(t.id==='fxNtGo'){ntSave(t);return}if(t.id==='fxNtDel'){ntDel(t);return}if(t.id==='fxNtClr'){if(FXPAD)FXPAD.clear();return}
  if(d.ntst&&PF){ntOpen(PF.id,{stage:d.ntst});return}
  if(t.id==='fxArcNew'){fxArcOpen(null);return}
  if(t.id==='fxArcOnly'){FXARC=!FXARC;renderList();return}
  if(d.fxarced){if(PF&&PF.j&&PF.id===d.fxarced)fxArcOpen(PF.j);return}
  if(t.id==='fxImpAdd'){fxArcRead();FXA.imps.push({});fxArcRender();return}
  if(d.fxirm!==undefined&&t.hasAttribute('data-fxirm')){fxArcRead();FXA.imps.splice(Number(d.fxirm),1);fxArcRender();return}
  if(d.fxaopen!==undefined&&t.hasAttribute('data-fxaopen')){fxArcRead();FXA.open=d.fxaopen==='1';fxArcRender();return}
  if(t.id==='fxaGo'){fxArcSave(t);return}},true);
document.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const t=e.target.closest&&e.target.closest('.pbar .ps[data-ntst]');if(!t||!PF)return;e.preventDefault();ntOpen(PF.id,{stage:t.dataset.ntst})});
document.addEventListener('change',e=>{const t=e.target;if(t&&t.id==='fxa_type'&&FXA){fxArcRead();FXA.stage='';fxArcRender()}});
