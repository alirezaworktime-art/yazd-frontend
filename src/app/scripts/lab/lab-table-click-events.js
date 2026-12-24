/* delegated clicks */
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-l6menu],[data-l6a],[data-l6b],[data-l6bv],[data-l6tab],[data-l6pg],[data-l6bfx],[data-l6mo],[data-l6agg],[data-l6fst],[data-l6fdel],[data-l6fpay]');if(!t)return;
  if(t.dataset.l6menu){openLabOrderMenu(t.dataset.l6menu);return}
  if(t.dataset.l6a){e.stopPropagation();runLabOrderAction(t.dataset.l6a,t.dataset.lid,t);return}
  if(t.dataset.l6b){runLabBenchOperation(t);return}
  if(t.dataset.l6bv){labTablesState.bv=t.dataset.l6bv;labOrSessionState.mine=labTablesState.bv==='mine'?1:0;renderLab();return}
  if(t.dataset.l6tab){labTablesState.bt=t.dataset.l6tab;labTablesState.bpage=0;renderLab();return}
  if(t.dataset.l6pg){labTablesState.bpage=Math.max(0,labTablesState.bpage+Number(t.dataset.l6pg));renderLab();return}
  if(t.dataset.l6bfx){labTablesState.bf={};labTablesState.bpage=0;renderLab();return}
  if(t.dataset.l6mo){const o={};if(t.dataset.acct)o.acct=t.dataset.acct;if(t.dataset.fac)o.fac=t.dataset.fac;if(t.dataset.prt)o.prt=1;goToLabLedgerView(t.dataset.l6mo,o);return}
  if(t.dataset.l6agg){showLabAccountBreakdown(t.dataset.acct,t.dataset.l6agg);return}
  if(t.dataset.l6fst){api('lab5',{op:'facSt',id:t.dataset.l6fst,st:t.dataset.st}).then(()=>renderLab()).catch(x=>alertMsg(x.message));return}
  if(t.dataset.l6fdel){confirmDialog('فاکتور حذف شود؟ ردیف‌هایش به دفتر معین (صادرنشده) برمی‌گردند.','حذف فاکتور',true).then(ok=>{if(ok)api('lab5',{op:'facDel',id:t.dataset.l6fdel}).then(()=>{forgetLabSends();toast('فاکتور حذف شد.');renderLab()}).catch(x=>alertMsg(x.message))});return}
  if(t.dataset.l6fpay){recordLabAccountPayment(labTablesState.mo.acct,t.dataset.l6fpay,()=>renderLab());return}});
