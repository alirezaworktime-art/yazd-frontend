/* ---------- Firestore backend (fast path). Apps Script is kept only for the PDF copy in Drive and manual e-mail ---------- */
const FIRESTORE_ENABLED=false;
const FIREBASE_VERSION='10.12.2',FIREBASE_PROJECT_ID='implant-plan-yazd';
let firebaseClient=null,firebaseLoading=null;
function loadFirebase(){if(firebaseClient)return Promise.resolve(firebaseClient);if(firebaseLoading)return firebaseLoading;
  firebaseLoading=(async()=>{const A=await import(`https://www.gstatic.com/firebasejs/${FIREBASE_VERSION}/firebase-app.js`);const F=await import(`https://www.gstatic.com/firebasejs/${FIREBASE_VERSION}/firebase-firestore.js`);
    const app=A.initializeApp({projectId:FIREBASE_PROJECT_ID});let db;
    try{db=F.initializeFirestore(app,{localCache:F.persistentLocalCache({tabManager:F.persistentMultipleTabManager()})})}catch(e){db=F.getFirestore(app)}
    firebaseClient={F,db};return firebaseClient})().catch(e=>{firebaseLoading=null;throw e});
  return firebaseLoading}
if(typeof FIRESTORE_ENABLED!=='undefined'&&FIRESTORE_ENABLED)loadFirebase().catch(()=>{}); // start loading the SDK at page load
const FIRESTORE_ROLE_QUEUES={doctor:['waiting','reviewing'],consultant:['consult','consulting'],staff:['waiting','reviewing','consult','consulting']};
const isoNow=()=>new Date().toISOString();
const tehranDay=d=>{try{return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tehran',year:'numeric',month:'2-digit',day:'2-digit'}).format(d?new Date(d):new Date())}catch(e){return ''}};
async function hashFirestoreKey(pw){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('fsk|'+pw));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
const requireClinicToken=()=>{if(!apiConnection.t)throw new Error('auth');return apiConnection.t};
const getPlanDocRef=id=>{const {F,db}=firebaseClient;return F.doc(db,'c',requireClinicToken(),'plans',id)};
const getPlanDataDocRef=id=>{const {F,db}=firebaseClient;return F.doc(db,'c',requireClinicToken(),'pdata',id)};
const getPlansCollectionRef=()=>{const {F,db}=firebaseClient;return F.collection(db,'c',requireClinicToken(),'plans')};
const getSettingsDocRef=()=>{const {F,db}=firebaseClient;return F.doc(db,'c',requireClinicToken(),'meta','settings')};
const parseJsonData=s=>{try{return typeof s==='string'?JSON.parse(s||'{}'):(s||{})}catch(e){return {}}};
const trimToLength=(v,n)=>String(v==null?'':v).trim().slice(0,n);
function cleanMedicalHistory(m){m=m||{};const y={},tx={};Object.keys(m.y||{}).slice(0,40).forEach(k=>{if(m.y[k])y[String(k).slice(0,20)]=1});
  Object.keys(m.t||{}).slice(0,10).forEach(k=>{if(y[k])tx[String(k).slice(0,20)]=String(m.t[k]||'').slice(0,300)});return {y,t:tx,other:String(m.other||'').slice(0,1000)}}
function cleanPatientFields(p){p=p||{};return {name:trimToLength(p.name,200),nid:trimToLength(p.nid,30),date:trimToLength(p.date,30),phone:trimToLength(p.phone,30),age:trimToLength(p.age,10),asst:trimToLength(p.asst,100),note:trimToLength(p.note,2000),med:cleanMedicalHistory(p.med)}}
function pickPatientHeadFields(d){const h=d.h||{};return {phone:h.phone||'',age:h.age||'',date:h.date||'',asst:h.asst||'',note:d.note||'',med:d.med||null}}
function cleanTariffPrices(p){const out={},n=v=>String(v==null?'':v).replace(/[^\d]/g,'').slice(0,15);
  Object.keys(p||{}).forEach(k=>{if(!/^[a-z_]{2,10}$/.test(k))return;const v=p[k]||{},bp=v.bp||{};out[k]={price:n(v.price),bp:{ir:n(bp.ir),ko:n(bp.ko),it:n(bp.it),sw:n(bp.sw),rt:n(bp.rt)}}});return out}
function buildFirestoreQueueItem(m,role,data){const it={id:m.id,name:m.name||'',nid:m.nid||'',phone:m.phone||'',age:m.age||'',date:m.date||'',asst:m.asst||'',note:m.note||'',med:m.med||null,
    status:m.status,queue:m.queue,queuedAt:String(m.queuedAt||''),doneAt:String(m.doneAt||''),consultAt:String(m.consultAt||''),jalali:m.jalali||'',emailStatus:m.emailStatus||'',pdfName:m.fileName||'',edits:Number(m.edits)||0};
  if(role!=='staff'&&m.queue!=='done'&&data)it.data=data;return it}
function sortFirestoreQueueItems(items,role){const key=role==='consultant'?(x=>x.consultAt||x.queuedAt):(x=>x.queuedAt);return items.sort((a,b)=>key(a)<key(b)?-1:1)}
/* data documents of the inbox, cached per version so a change costs one read */
const firestorePlanDataCache=new Map();
async function loadFirestorePlanData(id,ver){const c=firestorePlanDataCache.get(id);if(c&&c.ver===ver)return c.d;const {F}=firebaseClient;const s=await F.getDoc(getPlanDataDocRef(id));const d=s.exists()?parseJsonData(s.data().data):{};firestorePlanDataCache.set(id,{ver,d});return d}

async function callFirestoreApi(action,p={}){await loadFirebase();const {F,db}=firebaseClient;
  switch(action){
  case 'ping':{const k=await F.getDoc(F.doc(db,'keys',await hashFirestoreKey(apiConnection.pw)));if(!k.exists())return buildAuthErrorReply();
    const kd=k.data();apiConnection.t=kd.t;saveApi();const s=await F.getDoc(getSettingsDocRef());const set=s.exists()?parseJsonData(s.data().json):{};
    return {ok:true,role:kd.role,settings:Object.keys(set).length?set:null,sender:settings.sender||''}}
  case 'queue':{const role=currentRole||loginRole;const want=FIRESTORE_ROLE_QUEUES[role]||[];const qs=[F.getDocs(F.query(getPlansCollectionRef(),F.where('queue','in',want)))];
    if(role==='staff')qs.push(F.getDocs(F.query(getPlansCollectionRef(),F.where('doneDay','==',tehranDay()))));
    const snaps=await Promise.all(qs);const metas=[];snaps.forEach(s=>s.forEach(d=>metas.push(d.data())));
    return {ok:true,ver:String(Date.now()),items:await buildFirestoreQueue(metas,role)}}
  case 'list':{const s=await F.getDocs(F.query(getPlansCollectionRef(),F.orderBy('updatedAt','desc')));const items=[];s.forEach(d=>{const m=d.data();items.push({id:m.id,name:m.name||'',nid:m.nid||'',status:m.status||'',jalali:m.jalali||'',total:m.total||0,emailStatus:m.emailStatus||'',emailError:m.emailError||'',fileName:m.fileName||'',edits:m.edits||0,createdAt:m.createdAt||'',updatedAt:m.updatedAt||'',queue:m.queue||'',queuedAt:m.queuedAt||'',doneAt:m.doneAt||'',consultAt:m.consultAt||''})});return {ok:true,items}}
  case 'get':{const [ms,ds]=await Promise.all([F.getDoc(getPlanDocRef(p.id)),F.getDoc(getPlanDataDocRef(p.id))]);if(!ms.exists())return buildErrorReply('این فرم پیدا نشد.');const m=ms.data();
    return {ok:true,id:m.id,data:ds.exists()?parseJsonData(ds.data().data):{},status:m.status,jalali:m.jalali||'',emailStatus:m.emailStatus||'',emailError:m.emailError||'',pdfName:m.fileName||'',edits:Number(m.edits)||0}}
  case 'queueAdd':{const pt=cleanPatientFields(p.patient);const id=String(p.id||uuid()).slice(0,60),now=isoNow();
    const d={h:{name:pt.name,nid:pt.nid,date:pt.date,phone:pt.phone,age:pt.age,asst:pt.asst},med:pt.med,note:pt.note,status:'queued',updatedAt:now};
    await F.runTransaction(db,async tx=>{const ex=await tx.get(getPlanDocRef(id));if(ex.exists())return;
      tx.set(getPlanDocRef(id),Object.assign({id,name:pt.name,nid:pt.nid,status:'queued',total:0,edits:0,createdAt:now,updatedAt:now,queue:'waiting',queuedAt:now,dUpd:now},pickPatientHeadFields(d)));
      tx.set(getPlanDataDocRef(id),{data:JSON.stringify(d)})});return {ok:true,id}}
  case 'queueUpdate':{const pt=cleanPatientFields(p.patient);
    return F.runTransaction(db,async tx=>{const ms=await tx.get(getPlanDocRef(p.id)),ds=await tx.get(getPlanDataDocRef(p.id));if(!ms.exists())return buildErrorReply('این بیمار پیدا نشد.');
      if(ms.data().queue!=='waiting')return buildErrorReply('پزشک پرونده را باز کرده؛ دیگر قابل ویرایش نیست.');const d=ds.exists()?parseJsonData(ds.data().data):{},now=isoNow();
      d.h=Object.assign(d.h||{},{name:pt.name,nid:pt.nid,date:pt.date,phone:pt.phone,age:pt.age,asst:pt.asst});d.note=pt.note;d.med=pt.med;d.updatedAt=now;
      tx.update(getPlanDocRef(p.id),Object.assign({name:pt.name,nid:pt.nid,updatedAt:now,dUpd:now},pickPatientHeadFields(d)));tx.set(getPlanDataDocRef(p.id),{data:JSON.stringify(d)});return {ok:true}})}
  case 'queueDelete':return F.runTransaction(db,async tx=>{const ms=await tx.get(getPlanDocRef(p.id));if(!ms.exists())return {ok:true};if(ms.data().queue!=='waiting')return buildErrorReply('پزشک پرونده را باز کرده؛ دیگر قابل حذف نیست.');if((ms.data().status||'')!=='queued')return buildErrorReply('پرونده طرح درمان دارد؛ «بیمار رفت» را بزنید');
      tx.delete(getPlanDocRef(p.id));tx.delete(getPlanDataDocRef(p.id));return {ok:true}});
  case 'queueOpen':{const role=currentRole;const from=role==='consultant'?'consult':'waiting',to=role==='consultant'?'consulting':'reviewing';
    return F.runTransaction(db,async tx=>{const ms=await tx.get(getPlanDocRef(p.id)),ds=await tx.get(getPlanDataDocRef(p.id));if(!ms.exists())return buildErrorReply('این بیمار پیدا نشد.');const m=ms.data();
      if(m.queue===from)tx.update(getPlanDocRef(p.id),{queue:to});return {ok:true,id:m.id,data:ds.exists()?parseJsonData(ds.data().data):{},status:m.status,jalali:m.jalali||'',emailStatus:m.emailStatus||'',pdfName:m.fileName||'',edits:Number(m.edits)||0}})}
  case 'save':return saveFirestorePlan(p.record,null,p.sendId);
  case 'toConsult':return saveFirestorePlan(p.record,'consult',p.sendId);
  case 'confirm':return confirmFirestorePlan(p);
  case 'settings':{const s=p.settings||{};if(s.recipient&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.recipient))return buildErrorReply('ایمیل گیرنده درست نیست.');
    const clean={recipient:String(s.recipient||'').trim(),clinic:String(s.clinic||'').slice(0,200),doctor:String(s.doctor||'').slice(0,200),phone:String(s.phone||'').slice(0,100),prices:s.prices?cleanTariffPrices(s.prices):(settings.prices||{})};
    await F.setDoc(getSettingsDocRef(),{json:JSON.stringify(clean),updatedAt:isoNow()});return {ok:true,settings:clean}}
  default:return buildErrorReply('عملیات ناشناخته')}}
function buildErrorReply(e){return {ok:false,error:e}}
function buildAuthErrorReply(){return {ok:false,error:'auth'}}
async function buildFirestoreQueue(metas,role){const seen=new Set(),uniq=metas.filter(m=>m&&m.id&&!seen.has(m.id)&&seen.add(m.id));
  const items=await Promise.all(uniq.map(async m=>buildFirestoreQueueItem(m,role,(role!=='staff'&&m.queue!=='done')?await loadFirestorePlanData(m.id,m.dUpd||m.updatedAt):null)));return sortFirestoreQueueItems(items,role)}
async function saveFirestorePlan(rec,toQueue,sendId){if(!rec||!rec.data)return buildErrorReply('اطلاعات فرم نرسید.');const {F,db}=firebaseClient;const id=rec.id||uuid();
  return F.runTransaction(db,async tx=>{const ms=await tx.get(getPlanDocRef(id)),ds=await tx.get(getPlanDataDocRef(id)),now=isoNow();let m;
    if(ms.exists()){m=ms.data();if(sendId&&m.lastSend===sendId)return {ok:true,id,status:m.status};m.status=(m.status==='confirmed'||m.status==='modified')?'modified':'draft'}
    else m={id,createdAt:now,status:'draft',edits:0};
    m.name=String(rec.name||'').slice(0,200);m.nid=String(rec.nid||'').slice(0,30);m.updatedAt=now;if(m.queue==='waiting')m.queue='reviewing';
    rec.data.status=m.status;const old=ds.exists()?parseJsonData(ds.data().data):{};
    const fresh=!(old.updatedAt&&rec.data.updatedAt&&String(old.updatedAt)>String(rec.data.updatedAt));
    if(fresh){m.total=Number(rec.total)||0;m.dUpd=rec.data.updatedAt||now;Object.assign(m,pickPatientHeadFields(rec.data))}
    if(toQueue==='consult'){m.queue='consult';m.consultAt=now;if(!m.queuedAt)m.queuedAt=now}
    if(sendId)m.lastSend=sendId;tx.set(getPlanDocRef(id),m);if(fresh)tx.set(getPlanDataDocRef(id),{data:JSON.stringify(rec.data)});return {ok:true,id,status:m.status}})}
async function confirmFirestorePlan(req){const rec=req.record;if(!rec||!rec.data)return buildErrorReply('اطلاعات فرم نرسید.');const {F,db}=firebaseClient;const id=rec.id||uuid();
  return F.runTransaction(db,async tx=>{const ms=await tx.get(getPlanDocRef(id)),now=isoNow();let m=ms.exists()?ms.data():{id,createdAt:now,edits:0};
    if(req.sendId&&m.lastSend===req.sendId)return {ok:true,id,emailStatus:m.emailStatus||''};
    const was=m.status==='confirmed'||m.status==='modified';
    Object.assign(m,{name:String(rec.name||'').slice(0,200),nid:String(rec.nid||'').slice(0,30),total:Number(rec.total)||0,status:'confirmed',jalali:String(rec.jalali||''),
      fileName:String(req.fileName||'').replace(/[\/\\:*?"<>|]+/g,' ').slice(0,180),edits:was?(Number(m.edits)||0)+1:(Number(m.edits)||0),updatedAt:now,dUpd:rec.data.updatedAt||now,emailStatus:'',emailError:''},pickPatientHeadFields(rec.data));
    if(['waiting','reviewing','consult','consulting'].includes(m.queue)){m.queue='done';m.doneAt=now;m.doneDay=tehranDay()}
    if(req.sendId)m.lastSend=req.sendId;rec.data.status='confirmed';rec.data.edits=m.edits;
    tx.set(getPlanDocRef(id),m);tx.set(getPlanDataDocRef(id),{data:JSON.stringify(rec.data)});return {ok:true,id,emailStatus:''}})}

/* realtime inbox: Firestore pushes every change; no polling */
let firestoreUnsubscribers=[],firestoreSnapshots={};
function startFirestoreListeners(){stopFirestoreListeners();if(!currentRole||!apiConnection.t)return;loadFirebase().then(({F})=>{const role=currentRole,want=FIRESTORE_ROLE_QUEUES[role]||[];firestoreSnapshots={};
  const on=(key,q)=>firestoreUnsubscribers.push(F.onSnapshot(q,{includeMetadataChanges:true},s=>{const arr=[];s.forEach(d=>arr.push(d.data()));firestoreSnapshots[key]=arr;setLive(!s.metadata.fromCache);rebuildFirestoreQueue(role)},()=>setLive(false)));
  on('q',F.query(getPlansCollectionRef(),F.where('queue','in',want)));
  if(role==='staff')on('d',F.query(getPlansCollectionRef(),F.where('doneDay','==',tehranDay())))}).catch(()=>setLive(false))}
function stopFirestoreListeners(){firestoreUnsubscribers.forEach(u=>{try{u()}catch(e){}});firestoreUnsubscribers=[]}
let firestoreRebuildSeq=0;
async function rebuildFirestoreQueue(role){const my=++firestoreRebuildSeq;const metas=[].concat(...Object.values(firestoreSnapshots));
  try{const items=await buildFirestoreQueue(metas,role);if(my!==firestoreRebuildSeq||role!==currentRole)return;applyQueue({ok:true,ver:String(Date.now()),items})}catch(e){}}
