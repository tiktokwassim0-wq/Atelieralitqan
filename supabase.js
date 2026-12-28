// ====== عمر هاد الجوج من Supabase > Project Settings > API ======
// استعمل المفتاح publishable (أو anon) فقط. عمرك تحط هنا service_role أو secret.
const SUPABASE={url:"https://ggviipecloihbmtaqxyg.supabase.co",key:"sb_publishable_NY0VnRxeIioWXnytGCnH3g_TL12MeQM"};
// =================================================================
const sbOn=()=>!!(SUPABASE.url&&SUPABASE.key);
async function sb(path,opt={}){
 const r=await fetch(SUPABASE.url.replace(/\/+$/,"")+path,{cache:"no-store",...opt,headers:{apikey:SUPABASE.key,"Content-Type":"application/json",...opt.headers}});
 if(!r.ok)throw r.status;
 const t=await r.text();return t?JSON.parse(t):null}
const rpc=(fn,args)=>sb("/rest/v1/rpc/"+fn,{method:"POST",body:JSON.stringify(args)});
const sbLoad=async()=>(await sb("/rest/v1/store?id=eq.1&select=data"))[0]?.data;
// الطلب كيتسجل فالخلفية، وواتساب كيتحل حتى إلا فشل التسجيل
function saveOrder(o){if(!sbOn())return;sb("/rest/v1/orders",{method:"POST",keepalive:true,headers:{Prefer:"return=minimal"},body:JSON.stringify(o)}).catch(e=>console.warn("order not saved",e))}
