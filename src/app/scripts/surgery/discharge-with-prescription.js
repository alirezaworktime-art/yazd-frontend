/* 4. one tap: prescription + discharge */
let RX_DIS='';
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('button[data-sdall]');if(!t)return;RX_DIS=t.dataset.sdall;rxOpen(t.dataset.sdall,t.dataset.sdn)},true);
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#rxGo');if(!t||!RX_DIS||!RX.give||RX.give.pid!==RX_DIS)return;const pid=RX_DIS;
  setTimeout(async function wait(n=0){const m=$('rxMsg');if(m&&m.classList.contains('ok')){try{const c=SDC[pid]||{};await api('discharge',{id:pid,care:true,note:c.note||'',by:($('rc_asst')||{}).value||''});RX_DIS='';delete SDC[pid];toast('تحویل نسخه ثبت شد و بیمار ترخیص شد.');rcpDone('rxSheet');pollQ(true)}catch(err){RX_DIS='';const mm=$('rxMsg');if(mm){mm.className='msg err';mm.textContent='تحویل نسخه ثبت شد ولی ترخیص انجام نشد: '+err.message}else toast(err.message,1)}return}
    if(m&&m.classList.contains('err'))return;if(n<40)setTimeout(()=>wait(n+1),250)},300)});
