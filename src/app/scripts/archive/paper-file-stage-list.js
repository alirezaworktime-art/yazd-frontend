/* arc7: paper files — no prosthesis type, one stage list; archive edit opens the paper editor; path bar «مرحله‌ی بعدی» */
const PAPER_FILE_STAGES=[['sut','منتظر کشیدن بخیه'],['unc','منتظر آنکاوری'],['impw','منتظر کاشت ایمپلنت (ادامه‌ی جراحی ناتمام)'],['imprw','منتظر قالب‌گیری'],['lab','مرحله‌ی «ساخت پروتز در لابراتوار»'],['rabt','مرحله‌ی «امتحان اباتمنت»'],['frame','مرحله‌ی «امتحان فریم»'],['jig','مرحله‌ی «تست جیگ»'],['bite','مرحله‌ی «ثبت بایت»'],['tryin','مرحله‌ی «امتحان پروتز»'],['deliv','مرحله‌ی «تحویل پروتز»']];
const PROSTHESIS_TYPE_BY_STAGE={jig:'aox',bite:'ovd'};
/* the type is chosen for the stage (jig → All-on-X, bite → overdenture, else single/bridge) so the server's path check passes */
/* reopen restores the saved open-flag and stage (arc6 reset them to closed / imprw on every open) */
function restoreOpenFlagAndStage(r,j){try{const a=(j&&j.data&&j.data.arc)||{};if(a.v6){if(a.open!==undefined)r.open=!!a.open;if(a.stage&&PAPER_FILE_STAGES.some(x=>x[0]===a.stage))r.stage=a.stage}r.type=PROSTHESIS_TYPE_BY_STAGE[r.stage]||'fix'}catch(e){}}

__onReady(()=>{document.addEventListener('change',e=>{const i=e.target;if(i&&i.id==='a6Stage'&&paperFile){paperFile.type=PROSTHESIS_TYPE_BY_STAGE[i.value]||'fix'}},true);});
function setProsthesisTypeFromStage(){try{if(paperFile)paperFile.type=PROSTHESIS_TYPE_BY_STAGE[paperFile.stage]||'fix'}catch(e){}}

/* archive row: paper file → paper editor */
__onReady(()=>{document.addEventListener('click',async e=>{const t=e.target&&e.target.closest&&e.target.closest('button[data-open][data-a7arc]');if(!t||t.disabled)return;e.preventDefault();e.stopImmediatePropagation();
  t.disabled=true;try{const j=await api('get',{id:t.dataset.open},{timeout:12000});if(j&&j.data&&j.data.arc)openPaperFile(j);else openForm(await fetchRecord(t.dataset.open))}catch(err){alertMsg('باز نشد: '+err.message)}finally{t.disabled=false}},true);});
