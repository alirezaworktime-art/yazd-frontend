/* ---------- finding a patient by the text of a search box: file number, name, national id or mobile (owner, 2026-12-26: the same everywhere) ----------
   Every patient search box of the page goes through searchPatients. The server has the same rules for its own searches
   (yazd-backend archive/patient-text-search.js): change both together. The lab has its own search. */
/* one spelling for a text: Persian and Arabic letters and digits, half-spaces, vowel marks */
const normalizeSearchText=s=>toEnglishDigits(String(s??'')).toLowerCase().replace(/[يىئ]/g,'ی').replace(/[كڪ]/g,'ک').replace(/[آأإٱ]/g,'ا').replace(/[ةۀەہھ]/g,'ه').replace(/ؤ/g,'و')
  .replace(/[\u0621\u0640\u064B-\u065F\u0670\u00AD\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g,'').replace(/\s+/g,' ').trim();
/* names and file numbers without spaces, kept: the archive has thousands and is searched at every key */
const compactSearchTexts=new Map();
function getCompactSearchText(s){if(s===undefined||s===null||s==='')return '';let v=compactSearchTexts.get(s);if(v===undefined){if(compactSearchTexts.size>40000)compactSearchTexts.clear();v=normalizeSearchText(s).replace(/ /g,'');compactSearchTexts.set(s,v)}return v}
/* a mobile without +98, 0098, 98 or the leading 0 */
const getMobileCore=d=>d.replace(/^(0098|98(?=\d{10}$)|0)/,'');
/* the typed text as the matcher reads it; null when nothing is typed */
function parsePatientSearch(text){const t=normalizeSearchText(text);if(!t)return null;const digits=/^[\d +().-]*\d[\d +().-]*$/.test(t)?t.replace(/\D/g,''):'';
  const abroad=digits.startsWith('0098')?digits.slice(4):t.startsWith('+98')?digits.slice(2):digits.startsWith('989')?digits.slice(2):'';
  return {words:t.split(' '),joined:t.replace(/ /g,''),digits,abroad:abroad.replace(/^0/,'')}}
/* 1 = exactly this file number, 2 = the name (its words in any order) or a part of the file number, 3 = the national id or the mobile, 0 = no;
   onlyFullNumbers: a national id or mobile counts only when all of it is typed */
function rankPatientMatch(q,x,onlyFullNumbers){const file=getCompactSearchText(x.fno);if(file&&file===q.joined)return 1;
  const name=getCompactSearchText(x.name);if(q.words.every(w=>name.includes(w))||(file&&file.includes(q.joined)))return 2;
  if(q.digits.length<3)return 0;const nid=toEnglishDigits(x.nid).replace(/\D/g,''),core=getMobileCore(toEnglishDigits(x.phone).replace(/\D/g,'')),phone=core&&'0'+core;
  if(onlyFullNumbers)return q.digits.length>=10&&(nid===q.digits||(core.length===10&&core===getMobileCore(q.digits)))?3:0;
  return nid.includes(q.digits)||phone.includes(q.digits)||(q.abroad.length>=3&&phone.startsWith('0'+q.abroad))?3:0}
/* the rows ({name, nid, phone, fno}) the text finds, best first and otherwise in their own order; every row when nothing is typed.
   The manager's page has no national ids and mobiles: a whole number is looked up on the server, then redraw() is called (rows then need their id) */
function searchPatients(rows,text,redraw){const q=parsePatientSearch(text);if(!q)return rows;const ids=needsServerNumberSearch(q)?lookUpWholeNumber(q.digits,redraw):null,groups=[[],[],[]];
  rows.forEach(x=>{const k=rankPatientMatch(q,x)||(ids&&ids.has(x.id)?3:0);if(k)groups[k-1].push(x)});return groups[0].concat(groups[1],groups[2])}

const needsServerNumberSearch=q=>!!q&&currentRole==='manager'&&q.digits.length>=10;
/* the last whole number the manager looked up: at = when it was asked, then answered; ids = its patients (null while waiting), error = the answer did not come */
let wholeNumberSearch={number:'',at:0,ids:null,error:'',wait:null,redraw:null};
function startWholeNumberSearch(number,ids){const S=wholeNumberSearch={number,at:Date.now(),ids,error:'',wait:null,redraw:null};
  S.wait=api('nt3',{op:'find',q:number}).then(j=>{S.ids=new Set((j.items||[]).map(x=>x.id))},e=>{S.error=e.message||'جستجو انجام نشد.'}).then(()=>{S.at=Date.now();if(S===wholeNumberSearch&&S.redraw)S.redraw()});return S}
/* asked again after a minute (the patients found before stay until the answer), or a second after it failed: not at once, as redraw() comes back here */
function lookUpWholeNumber(number,redraw){let S=wholeNumberSearch;const same=S.number===number;if(!same||Date.now()-S.at>(S.error?1000:60000))S=startWholeNumberSearch(number,same?S.ids:null);S.redraw=redraw;return S.ids}
/* added to an empty result when the manager typed a part of a number: only the whole number finds */
function getWholeNumberHint(text){const q=parsePatientSearch(text);return q&&currentRole==='manager'&&q.digits.length>=4&&q.digits.length<10?' کد ملی یا موبایل را کامل بنویسید.':''}
/* the line of an empty result: still looking, not answered, or nobody (plain) */
function noPatientFoundText(text,plain){const q=parsePatientSearch(text);if(!q||currentRole!=='manager')return plain;
  if(needsServerNumberSearch(q)&&wholeNumberSearch.number===q.digits){if(wholeNumberSearch.error)return 'جستجو انجام نشد: '+wholeNumberSearch.error;if(!wholeNumberSearch.ids)return 'در حال جستجو…'}
  return plain+getWholeNumberHint(text)}

/* what can be typed, in the boxes that are always in the page */
const getPatientSearchHint=()=>currentRole==='manager'?'شماره پرونده، نام، کد ملی یا موبایل کامل':'شماره پرونده، نام، کد ملی یا موبایل';
function setPatientSearchHints(){['q','rS','qS','prQ','pdQ'].forEach(id=>{const e=$(id);if(e){e.placeholder=getPatientSearchHint();e.setAttribute('aria-label','جستجوی بیمار با '+getPatientSearchHint())}})}

