/* ---------- a small form dialog ---------- */
/* l2Ask: the in-app dialog of ux5 (uxAsk); the older own sheet was dead (ux5 replaced it). m26 follows below as layer 1 (extra account fields). */
function l2Ask__0(title,fields,okL){return uxAsk({title,fields:(fields||[]).map(f=>Object.assign({},f)),ok:okL||'ثبت',danger:/حذف|ابطال|باطل|لغو|برگشت/.test(okL||'')})}
/* l2Ask layer 1 (was app/scripts/lab/m26-lab-definitions-like-lab.js) */
function l2Ask(title,fields,okL){try{if(M26_AC&&Array.isArray(fields)&&fields.some(f=>f&&f.k==='phone')&&!fields.some(f=>f&&String(f.k||'').startsWith('e_'))){const a=(((L5.boot||{}).accts)||[]).find(x=>x.id===M26_AC.id),x=m26Ext(a),i=fields.findIndex(f=>f&&f.k==='phone');
  fields=fields.map(f=>f&&f.k==='phone'?Object.assign({},f,{l:'موبایل (اصلی)'}):f);
  const ex=M26_F.map(([k,l])=>({k:'e_'+k,l,v:x[k]||'',full:k==='addr'?1:0}));fields=fields.slice(0,i+1).concat(ex,fields.slice(i+1))}}catch(e){}return l2Ask__0.call(this,title,fields,okL)}
