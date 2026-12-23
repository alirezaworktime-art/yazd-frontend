/* ---------- arc6: paper (archive) file editor — every treatment with its own sessions (date, doctor, teeth / count, tariff, suture),
   levels ۱/۲/۳, uncovering on the right list and «بستن هیلینگ» on the left, panels stay open, discount (clinic + doctor share),
   earlier payments with method (cash / card-to-card / POS / cheque), «حساب تسویه است» / «مانده‌ی بدهی طبق پرونده», paper file number,
   duplicate warnings, no silent change of the total; PDF of a paper file; dated payments in «مالی بیماران» ---------- */
/* the paper-file treatments: k key, t name, s side of the list (R surgery, L prosthesis, X not listed), g group with one button, m what is counted (t teeth, n number),
   u unit when it is not a tooth, p default price of one unit, hid old treatment kept only for old files. Order = order on the page.
   Levels ۲ and ۳ use their own tariff (lv_…b / lv_…c); empty = the tariff of the treatment. Closing a healing is free for the patient. */
const A6CAT=[
 {k:'ext',t:'کشیدن دندان ۱',s:'R',g:'extg',m:'t',p:()=>A6P('ext')},{k:'ext2',t:'کشیدن دندان ۲',s:'R',g:'extg',m:'t',p:()=>A6P('lv_extb')||A6P('ext')},{k:'ext3',t:'کشیدن دندان ۳',s:'R',g:'extg',m:'t',p:()=>A6P('lv_extc')||A6P('ext')},
 {k:'imp',t:'پایه ایمپلنت',s:'R',m:'t',p:l=>A6PB(l&&l.b)},
 {k:'ifail',t:'فیلد شدن ایمپلنت',s:'R',m:'t',p:()=>0},
 {k:'gbr1',t:'جراحی GBR ۱',s:'R',g:'gbr',m:'n',p:()=>A6P('gbr')},{k:'gbr2',t:'جراحی GBR ۲',s:'R',g:'gbr',m:'n',p:()=>A6P('lv_gbrb')||A6P('gbr')},{k:'gbr3',t:'جراحی GBR ۳',s:'R',g:'gbr',m:'n',p:()=>A6P('lv_gbrc')||A6P('gbr')},{k:'gbr4',t:'جراحی GBR*',s:'R',g:'gbr',m:'n',p:()=>A6P('gbr')},
 {k:'sino1',t:'سینوس لیفت باز ۱',s:'R',g:'sin',m:'n',p:()=>A6P('sin_o')},{k:'sino2',t:'سینوس لیفت باز ۲',s:'R',g:'sin',m:'n',p:()=>A6P('lv_sinob')||A6P('sin_o')},
 {k:'sinc1',t:'سینوس لیفت بسته ۱',s:'R',g:'sin',m:'n',p:()=>A6P('sin_c')},{k:'sinc2',t:'سینوس لیفت بسته ۲',s:'R',g:'sin',m:'n',p:()=>A6P('lv_sincb')||A6P('sin_c')},
 {k:'alv1',t:'آلوئولوپلاستی ۱',s:'R',g:'alv',m:'n',p:()=>A6P('alv')},{k:'alv2',t:'آلوئولوپلاستی ۲',s:'R',g:'alv',m:'n',p:()=>A6P('lv_alvb')||A6P('alv')},{k:'alv3',t:'آلوئولوپلاستی ۳',s:'R',g:'alv',m:'n',p:()=>A6P('lv_alvc')||A6P('alv')},
 {k:'hard1',t:'جراحی نسج سخت ۱',s:'R',g:'hard',m:'n',p:()=>A6P('hard'),hid:1},{k:'hard2',t:'جراحی نسج سخت ۲',s:'R',g:'hard',m:'n',p:()=>A6P('lv_hardb')||A6P('hard'),hid:1},{k:'hard3',t:'جراحی نسج سخت ۳',s:'R',g:'hard',m:'n',p:()=>A6P('lv_hardc')||A6P('hard'),hid:1},
 {k:'tn1',t:'جراحی دندان نهفته ۱',s:'R',g:'tn',m:'n',p:()=>A6P('surg_w')||A6P('surg_c')},{k:'tn2',t:'جراحی دندان نهفته ۲',s:'R',g:'tn',m:'n',p:()=>A6P('lv_tnb')||A6P('surg_w')||A6P('surg_c')},{k:'tn3',t:'جراحی دندان نهفته ۳',s:'R',g:'tn',m:'n',p:()=>A6P('lv_tnc')||A6P('surg_w')||A6P('surg_c')},
 {k:'pon',t:'پایه پونتیک',s:'R',m:'t',p:()=>A6P('pon')},
 {k:'sgd',t:'سرجیکال گاید',s:'R',m:'t',p:()=>A6P('arc_sgd')},
 {k:'sub',t:'ایمپلنت ساب‌پریوستئال',s:'R',m:'t',p:()=>A6P('sub')},
 {k:'aox',t:'All on X',s:'R',m:'t',u:'پایه',p:()=>aoxProsTariff((SET&&SET.prices)||{})},
 {k:'vip',t:'جراحی VIP / GBR',s:'R',m:'n',p:()=>A6P('vip_cgf')},
 {k:'ram',t:'پیوند استخوان بلاک راموس',s:'R',m:'t',p:()=>A6P('ram')},
 {k:'ovd',t:'اوردنچر',s:'R',m:'t',u:'فک',p:()=>A6P('ovd')||M11_OVD},
 {k:'unc',t:'آنکاوری',s:'R',m:'n',p:()=>A6P('arc_unc')||500000},
 {k:'heal',t:'بستن هیلینگ',s:'R',m:'n',p:()=>0},{k:'heal2',t:'بستن هیلینگ مجدد',s:'R',m:'n',p:()=>0},
 {k:'pros',t:'مراحل پروتز',s:'L',m:'n',p:l=>prosthesisStepDefaultPrice(l)},
 {k:'crw',t:'فقط روکش',s:'L',m:'t',p:()=>A6P('crw')},
 {k:'fgg',t:'FGG و وستیبولوپلاستی',s:'L',m:'n',p:()=>A6P('fgg')},
 {k:'tmp',t:'روکش موقت PMMA',s:'L',m:'t',p:()=>A6P('tmp')},
 {k:'esx',t:'روکش موقت Essix',s:'L',m:'n',u:'فک',p:()=>A6P('tmp_es')},{k:'dnt',t:'روکش موقت دنچر',s:'L',m:'n',u:'فک',p:()=>A6P('tmp_dn')},
 {k:'cbct',t:'CT scan',s:'L',m:'n',p:()=>A6P('cbct')},
 {k:'anes',t:'زمان بیهوشی',s:'L',m:'n',p:()=>A6P('anes')},
 {k:'oth',t:'سایر درمان‌ها',s:'L',m:'n',p:()=>0},
 {k:'reimp',t:'ایمپلنت مجدد',s:'X',m:'t',p:()=>0}];
const A6G={gbr:'جراحی GBR',sin:'سینوس لیفت',alv:'آلوئولوپلاستی',hard:'جراحی نسج سخت',tn:'جراحی دندان نهفته',extg:'نسج سخت (کشیدن دندان)'};
const A6C=Object.fromEntries(A6CAT.map(x=>[x.k,x]));
const A6SOLO={imp:1,aox:1,ovd:1,sub:1,reimp:1};
const A6M={cash:'نقد',xfer:'کارت به کارت',pos:'کارتخوان',chq:'چک'};
const A6SUT={no:'بخیه ندارد',abs:'بخیه‌ی جذبی',non:'بخیه‌ی غیرجذبی'};
const A6P=k=>{const P=(SET&&SET.prices)||{};return num((P[k]||{}).price)};
const A6PB=b=>{const P=((SET&&SET.prices)||{}).imp||{},g=b?arcG(b):'ko';return num((P.bp||{})[g]||(P.bp||{}).ko)};
let A6=null,A6D=null,A6PD='',A6PDV='';
const a6Id=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const a6Day=at=>at?tDay(new Date(at)):'';/* arc8: a text date */
const a6Lab=l=>l.k==='pros'||(l.k==='imp'&&+l.ri>0)?a13Lab(l):l.k==='oth'?(l.txt||'سایر'):(A6C[l.k]||{}).t||l.k;
const a6Amt=l=>num(l.n)*num(l.price);
function a6Meta(){if(A6D)return Promise.resolve(A6D);return api('arc6Meta').then(j=>{A6D=(j.docs||[]).filter(Boolean);return A6D}).catch(()=>{A6D=null;return arcDocs()})}
/* a6Docs — pdf/arc10 replaced the first archive/arc6 version: the settings list + the accounting doctors, a name written two ways shown once
   (a10Nm, in pdf/arc10); a6Open empties A6D so the list is fetched again on every open */
function a6Docs(cur) { const L = [], seen = new Set(), add = d => { d = String(d || '').trim(); const k = a10Nm(d); if (!d || seen.has(k)) return; seen.add(k); L.push(d) };
  (A6D || []).forEach(add); arcDocs().forEach(add); add(ARC_DOC); if (cur && !L.includes(cur)) L.push(cur); return L }

/* no «پزشک پرونده»: the file doctor is the doctor of the first treatment */
function takeFileDoctorFromFirstTreatment() { try { if (A6) { const f = A6.lines.slice().sort((a, b) => String(a.day).localeCompare(String(b.day)))[0]; A6.doc = (f && f.doc) || A6.doc || '' } } catch (e) { } }

/* (6) doctor list: the settings list + the accounting doctors, same name written two ways shown once (accounting spelling wins); fetched again on every open */
const a10Nm = s => String(s || '').replace(/[‌\s.]/g, '').replace(/^(دکتر|د)/, '').replace(/ي/g, 'ی').replace(/ك/g, 'ک');
/* (7) settings: tariffs the paper-file form uses that had no box (values kept with the other prices) */
const A10_TP = [['arc_unc', 'آنکاوری · هر واحد', 500000], ['arc_heal', 'بستن هیلینگ · هر واحد', 160000], ['arc_sgd', 'سرجیکال گاید · هر فک', 0], ['hard', 'جراحی نسج سخت · هر واحد', 0]];
