/* ---------- arc6: paper (archive) file editor — every treatment with its own sessions (date, doctor, teeth / count, tariff, suture),
   levels ۱/۲/۳, uncovering on the right list and «بستن هیلینگ» on the left, panels stay open, discount (clinic + doctor share),
   earlier payments with method (cash / card-to-card / POS / cheque), «حساب تسویه است» / «مانده‌ی بدهی طبق پرونده», paper file number,
   duplicate warnings, no silent change of the total; PDF of a paper file; dated payments in «مالی بیماران» ---------- */
/* the paper-file treatments: k key, t name, s side of the list (R surgery, L prosthesis, X not listed), g group with one button, m what is counted (t teeth, n number),
   u unit when it is not a tooth, p default price of one unit, hid old treatment kept only for old files. Order = order on the page.
   Levels ۲ and ۳ use their own tariff (lv_…b / lv_…c); empty = the tariff of the treatment. Closing a healing is free for the patient. */
const PAPER_TREATMENTS=[
 {k:'ext',t:'کشیدن دندان ۱',s:'R',g:'extg',m:'t',p:()=>getTariffPrice('ext')},{k:'ext2',t:'کشیدن دندان ۲',s:'R',g:'extg',m:'t',p:()=>getTariffPrice('lv_extb')||getTariffPrice('ext')},{k:'ext3',t:'کشیدن دندان ۳',s:'R',g:'extg',m:'t',p:()=>getTariffPrice('lv_extc')||getTariffPrice('ext')},
 {k:'imp',t:'پایه ایمپلنت',s:'R',m:'t',p:l=>getImplantTariffByBrand(l&&l.b)},
 {k:'ifail',t:'فیلد شدن ایمپلنت',s:'R',m:'t',p:()=>0},
 {k:'gbr1',t:'جراحی GBR ۱',s:'R',g:'gbr',m:'n',p:()=>getTariffPrice('gbr')},{k:'gbr2',t:'جراحی GBR ۲',s:'R',g:'gbr',m:'n',p:()=>getTariffPrice('lv_gbrb')||getTariffPrice('gbr')},{k:'gbr3',t:'جراحی GBR ۳',s:'R',g:'gbr',m:'n',p:()=>getTariffPrice('lv_gbrc')||getTariffPrice('gbr')},{k:'gbr4',t:'جراحی GBR*',s:'R',g:'gbr',m:'n',p:()=>getTariffPrice('gbr')},
 {k:'sino1',t:'سینوس لیفت باز ۱',s:'R',g:'sin',m:'n',p:()=>getTariffPrice('sin_o')},{k:'sino2',t:'سینوس لیفت باز ۲',s:'R',g:'sin',m:'n',p:()=>getTariffPrice('lv_sinob')||getTariffPrice('sin_o')},
 {k:'sinc1',t:'سینوس لیفت بسته ۱',s:'R',g:'sin',m:'n',p:()=>getTariffPrice('sin_c')},{k:'sinc2',t:'سینوس لیفت بسته ۲',s:'R',g:'sin',m:'n',p:()=>getTariffPrice('lv_sincb')||getTariffPrice('sin_c')},
 {k:'alv1',t:'آلوئولوپلاستی ۱',s:'R',g:'alv',m:'n',p:()=>getTariffPrice('alv')},{k:'alv2',t:'آلوئولوپلاستی ۲',s:'R',g:'alv',m:'n',p:()=>getTariffPrice('lv_alvb')||getTariffPrice('alv')},{k:'alv3',t:'آلوئولوپلاستی ۳',s:'R',g:'alv',m:'n',p:()=>getTariffPrice('lv_alvc')||getTariffPrice('alv')},
 {k:'hard1',t:'جراحی نسج سخت ۱',s:'R',g:'hard',m:'n',p:()=>getTariffPrice('hard'),hid:1},{k:'hard2',t:'جراحی نسج سخت ۲',s:'R',g:'hard',m:'n',p:()=>getTariffPrice('lv_hardb')||getTariffPrice('hard'),hid:1},{k:'hard3',t:'جراحی نسج سخت ۳',s:'R',g:'hard',m:'n',p:()=>getTariffPrice('lv_hardc')||getTariffPrice('hard'),hid:1},
 {k:'tn1',t:'جراحی دندان نهفته ۱',s:'R',g:'tn',m:'n',p:()=>getTariffPrice('surg_w')||getTariffPrice('surg_c')},{k:'tn2',t:'جراحی دندان نهفته ۲',s:'R',g:'tn',m:'n',p:()=>getTariffPrice('lv_tnb')||getTariffPrice('surg_w')||getTariffPrice('surg_c')},{k:'tn3',t:'جراحی دندان نهفته ۳',s:'R',g:'tn',m:'n',p:()=>getTariffPrice('lv_tnc')||getTariffPrice('surg_w')||getTariffPrice('surg_c')},
 {k:'pon',t:'پایه پونتیک',s:'R',m:'t',p:()=>getTariffPrice('pon')},
 {k:'sgd',t:'سرجیکال گاید',s:'R',m:'t',p:()=>getTariffPrice('arc_sgd')},
 {k:'sub',t:'ایمپلنت ساب‌پریوستئال',s:'R',m:'t',p:()=>getTariffPrice('sub')},
 {k:'aox',t:'All on X',s:'R',m:'t',u:'پایه',p:()=>getAllOnXProsthesisTariff((settings&&settings.prices)||{})},
 {k:'vip',t:'جراحی VIP / GBR',s:'R',m:'n',p:()=>getTariffPrice('vip_cgf')},
 {k:'ram',t:'پیوند استخوان بلاک راموس',s:'R',m:'t',p:()=>getTariffPrice('ram')},
 {k:'ovd',t:'اوردنچر',s:'R',m:'t',u:'فک',p:()=>getTariffPrice('ovd')||DEFAULT_OVERDENTURE_TARIFF},
 {k:'unc',t:'آنکاوری',s:'R',m:'n',p:()=>getTariffPrice('arc_unc')||500000},
 {k:'heal',t:'بستن هیلینگ',s:'R',m:'n',p:()=>0},{k:'heal2',t:'بستن هیلینگ مجدد',s:'R',m:'n',p:()=>0},
 {k:'pros',t:'مراحل پروتز',s:'L',m:'n',p:l=>prosthesisStepDefaultPrice(l)},
 {k:'crw',t:'فقط روکش',s:'L',m:'t',p:()=>getTariffPrice('crw')},
 {k:'fgg',t:'FGG و وستیبولوپلاستی',s:'L',m:'n',p:()=>getTariffPrice('fgg')},
 {k:'tmp',t:'روکش موقت PMMA',s:'L',m:'t',p:()=>getTariffPrice('tmp')},
 {k:'esx',t:'روکش موقت Essix',s:'L',m:'n',u:'فک',p:()=>getTariffPrice('tmp_es')},{k:'dnt',t:'روکش موقت دنچر',s:'L',m:'n',u:'فک',p:()=>getTariffPrice('tmp_dn')},
 {k:'cbct',t:'CT scan',s:'L',m:'n',p:()=>getTariffPrice('cbct')},
 {k:'anes',t:'زمان بیهوشی',s:'L',m:'n',p:()=>getTariffPrice('anes')},
 {k:'oth',t:'سایر درمان‌ها',s:'L',m:'n',p:()=>0},
 {k:'reimp',t:'ایمپلنت مجدد',s:'X',m:'t',p:()=>0}];
const PAPER_TREATMENT_GROUPS={gbr:'جراحی GBR',sin:'سینوس لیفت',alv:'آلوئولوپلاستی',hard:'جراحی نسج سخت',tn:'جراحی دندان نهفته',extg:'نسج سخت (کشیدن دندان)'};
const PAPER_TREATMENT_BY_KEY=Object.fromEntries(PAPER_TREATMENTS.map(x=>[x.k,x]));
const SURGEON_ONLY_TREATMENTS={imp:1,aox:1,ovd:1,sub:1,reimp:1};
const PAPER_PAYMENT_METHODS={cash:'نقد',xfer:'کارت به کارت',pos:'کارتخوان',chq:'چک'};
const SUTURE_LABELS={no:'بخیه ندارد',abs:'بخیه‌ی جذبی',non:'بخیه‌ی غیرجذبی'};
const getTariffPrice=k=>{const P=(settings&&settings.prices)||{};return parseNumber((P[k]||{}).price)};
const getImplantTariffByBrand=b=>{const P=((settings&&settings.prices)||{}).imp||{},g=b?guessBrandGroupFromName(b):'ko';return parseNumber((P.bp||{})[g]||(P.bp||{}).ko)};
let paperFile=null,paperFileDoctorsCache=null,pendingPaymentDay='',paymentDayText='';
const createLocalId=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const getDayOfTimestamp=at=>at?getTehranDayIso(new Date(at)):'';/* arc8: a text date */
const getPaperLineLabel=l=>l.k==='pros'||(l.k==='imp'&&+l.ri>0)?buildPaperStepLineLabel(l):l.k==='oth'?(l.txt||'سایر'):(PAPER_TREATMENT_BY_KEY[l.k]||{}).t||l.k;
const calcPaperLineAmount=l=>parseNumber(l.n)*parseNumber(l.price);
function loadPaperFileDoctors(){if(paperFileDoctorsCache)return Promise.resolve(paperFileDoctorsCache);return api('arc6Meta').then(j=>{paperFileDoctorsCache=(j.docs||[]).filter(Boolean);return paperFileDoctorsCache}).catch(()=>{paperFileDoctorsCache=null;return listPaperFileDoctors()})}
/* listPaperLineDoctorChoices — pdf/arc10 replaced the first archive/arc6 version: the settings list + the accounting doctors, a name written two ways shown once
   (getDoctorNameKey, in pdf/arc10); openPaperFileEditor empties A6D so the list is fetched again on every open */
function listPaperLineDoctorChoices(cur) { const L = [], seen = new Set(), add = d => { d = String(d || '').trim(); const k = getDoctorNameKey(d); if (!d || seen.has(k)) return; seen.add(k); L.push(d) };
  (paperFileDoctorsCache || []).forEach(add); listPaperFileDoctors().forEach(add); add(ARC_DOC); if (cur && !L.includes(cur)) L.push(cur); return L }

/* no «پزشک پرونده»: the file doctor is the doctor of the first treatment */
function takeFileDoctorFromFirstTreatment() { try { if (paperFile) { const f = paperFile.lines.slice().sort((a, b) => String(a.day).localeCompare(String(b.day)))[0]; paperFile.doc = (f && f.doc) || paperFile.doc || '' } } catch (e) { } }

/* (6) doctor list: the settings list + the accounting doctors, same name written two ways shown once (accounting spelling wins); fetched again on every open */
const getDoctorNameKey = s => String(s || '').replace(/[‌\s.]/g, '').replace(/^(دکتر|د)/, '').replace(/ي/g, 'ی').replace(/ك/g, 'ک');
/* (7) settings: tariffs the paper-file form uses that had no box (values kept with the other prices) */
const PAPER_FILE_TARIFFS = [['arc_unc', 'آنکاوری · هر واحد', 500000], ['arc_heal', 'بستن هیلینگ · هر واحد', 160000], ['arc_sgd', 'سرجیکال گاید · هر فک', 0], ['hard', 'جراحی نسج سخت · هر واحد', 0]];
