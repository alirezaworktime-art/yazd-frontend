/* ---------- lab8: lab cartable — centers + doctors, boxes, «نظارت», upload, mandatory implant fields, workbench by order, 70×40 label, searchable pickers, process delete, department change ---------- */
var L8={evF:{from:'',to:'',user:'',act:'',q:''},boxF:'all',boxQ:'',showHid:0,ss:null,up:[],upT:0};
const l8N=s=>toEn(String(s??'')).replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[‌‏]/g,' ').toLowerCase().trim();
const l8Rec=()=>{const me=L2.me||{};return l5Sup()||!!me.recep};
