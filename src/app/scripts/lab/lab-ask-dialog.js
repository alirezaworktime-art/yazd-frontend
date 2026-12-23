/* ---------- a small form dialog ---------- */
/* a lab record that must not be saved twice (payment, manual row, …): the same content sent again after an error keeps its sendId, so the server
   answers with the first result; after a success (or 10 minutes) the same content is a new record */
const LAB_SENDS={};
/* a record was deleted or undone: the same content sent now is a new record */
const forgetLabSends=()=>{for(const k in LAB_SENDS)delete LAB_SENDS[k]};
async function sendLabOnce(body){const k=JSON.stringify(body);let x=LAB_SENDS[k];if(!x||Date.now()-x.at>6e5)x=LAB_SENDS[k]={id:uuid(),at:Date.now()};const j=await api('lab5',Object.assign({},body,{sendId:x.id}));delete LAB_SENDS[k];return j}
/* askLabDialog: the in-app dialog of ux5 (askDialog); the older own sheet was dead (ux5 replaced it). m26 follows below as layer 1 (extra account fields). */
function showLabDialog(title,fields,okL){return askDialog({title,fields:(fields||[]).map(f=>Object.assign({},f)),ok:okL||'ثبت',danger:/حذف|ابطال|باطل|لغو|برگشت/.test(okL||'')})}
/* askLabDialog layer 1 (was app/scripts/lab/lab-definition-fields.js) */
function askLabDialog(title,fields,okL){try{if(editedLabAccount&&Array.isArray(fields)&&fields.some(f=>f&&f.k==='phone')&&!fields.some(f=>f&&String(f.k||'').startsWith('e_'))){const a=(((labOrSessionState.boot||{}).accts)||[]).find(x=>x.id===editedLabAccount.id),x=parseLabAccountExtras(a),i=fields.findIndex(f=>f&&f.k==='phone');
  fields=fields.map(f=>f&&f.k==='phone'?Object.assign({},f,{l:'موبایل (اصلی)'}):f);
  const ex=LAB_ACCOUNT_EXTRA_FIELDS.map(([k,l])=>({k:'e_'+k,l,v:x[k]||'',full:k==='addr'?1:0}));fields=fields.slice(0,i+1).concat(ex,fields.slice(i+1))}}catch(e){}return showLabDialog.call(this,title,fields,okL)}
