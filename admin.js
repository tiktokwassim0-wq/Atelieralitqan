// لوحة التحكم — 3 ضربات على سمية المتجر
const PASS="5566";
const BASE={products:JSON.parse(JSON.stringify(PRODUCTS)),config:{...CONFIG}};
function applyData(d){if(!d||!Array.isArray(d.products))return;PRODUCTS.splice(0,PRODUCTS.length,...d.products);Object.assign(CONFIG,d.config||{});brandUI();render()}
function brandUI(){const l=$("#logo");if(CONFIG.logo)l.src=CONFIG.logo;l.hidden=!CONFIG.logo;$("#logoText").hidden=!!CONFIG.logo}
const snapshot=()=>({products:PRODUCTS,config:CONFIG});
function persist(){let local=true;try{localStorage.setItem("draft",JSON.stringify(snapshot()))}catch{local=false}
 if(sbOn()){publish();return true}
 if(!local)toast("الذاكرة عامرة: صغر الصور");return local}
let pass="",queue=Promise.resolve();
const why=r=>r==="locked"?"محاولات بزاف، تسنى 15 دقيقة":r==="bad"?"كلمة السر غالطة":`ما قدرناش نتاصلو بـ Supabase (${typeof r==="number"?r:"الأنترنيت"})`;
// كل تعديل كيتصيفط بالترتيب
function publish(){queue=queue.then(async()=>{try{const r=await rpc("publish_store",{p:pass,d:snapshot()});if(r!=="ok")throw r;try{localStorage.removeItem("draft")}catch{}toast("تحفظ، وبان للزبناء")}catch(e){toast("ما تنشرش: "+why(e))}})}
(async()=>{let live;if(sbOn())try{live=await sbLoad()}catch(e){console.warn("supabase",e)}
 if(live){applyData(live);Object.assign(BASE,JSON.parse(JSON.stringify(live)))}
 const d=store.get("draft",null);if(d)applyData(d)})();

const box=document.createElement("div");box.id="admin";box.hidden=true;box.dir="rtl";document.body.append(box);
let taps=0,timer,auth=false,tab="products",edit=null,armed="";
document.addEventListener("click",e=>{if(!e.target.closest(".brand"))return;taps++;clearTimeout(timer);timer=setTimeout(()=>taps=0,900);if(taps===3){taps=0;box.hidden=false;document.body.style.overflow="hidden";draw()}});
const CATS={heat:"🔥 التدفئة",flowers:"🌹 الورود",moto:"🏍️ الموطور"};
const field=(label,name,val,type="text",extra="")=>`<label>${label}<input name="${name}" type="${type}" value="${esc(val)}" ${extra}></label>`;
const pic=(label,name,val)=>`<label class="pick">${label}${val?`<img src="${val}" alt="">`:""}<input name="${name}" type="file" accept="image/*"></label>`;
const TABS={
products(){if(edit)return form();return `<button class="a-main" data-a="new">+ زيد منتوج</button>`+Object.entries(CATS).map(([c,label])=>{const l=PRODUCTS.filter(p=>p.cat===c);return `<section><h3>${label}<small>${l.length}</small></h3>${l.map(p=>`<div class="a-row"><img src="${src(p)}" alt=""><div><b>${esc(p.ar)}</b><span>${p.price} MAD${p.old?` <s>${p.old}</s>`:""}</span></div><button data-a="edit" data-id="${p.id}">تعديل</button><button class="red" data-a="del" data-id="${p.id}">${armed===p.id?"متأكد؟":"حذف"}</button></div>`).join("")||"<p>حتى منتوج</p>"}</section>`}).join("")},
banners(){return `<form data-f="banners"><section><h3>البانر الفوقاني</h3>${pic("بدل الصورة","hero",CONFIG.hero||"images/hero.jpg")}</section><section><h3>بانر العروض</h3><label class="check"><input type="checkbox" name="showOffer" ${CONFIG.showOffer!==false?"checked":""}> بين بانر العروض</label>${field("نسبة التخفيض %","percent",CONFIG.percent??30,"number",'min="0" max="90"')}${pic("صورة الخلفية (بلا كتابة)","offer",CONFIG.offer)}</section><button class="a-main">حفظ</button></form>`},
settings(){return `<form data-f="settings"><section><h3>الواتساب</h3>${field("الرقم بالصيغة الدولية","whatsapp",CONFIG.whatsapp,"tel")}</section><section><h3>اللوغو</h3>${pic("صورة اللوغو","logo",CONFIG.logo)}${CONFIG.logo?`<button type="button" data-a="nologo">حيد اللوغو</button>`:""}</section><button class="a-main">حفظ</button></form>${sbOn()?`<form data-f="password"><section><h3>تغيير كلمة السر</h3>${field("كلمة السر القديمة","old","","password",'required autocomplete="current-password"')}${field("كلمة السر الجديدة","np","","password",'required minlength="4" autocomplete="new-password"')}${field("أكد كلمة السر الجديدة","np2","","password",'required autocomplete="new-password"')}</section><button class="a-main">غير كلمة السر</button></form>`:""}`},
orders(){if(!sbOn())return `<section><p>Supabase مازال ما مربوطش.</p></section>`;return `<button class="a-ghost" data-a="refresh">تحديث</button>`+(orders.map(o=>`<section><h3>${esc(o.name)}<small dir="ltr">${esc(o.total)} MAD</small></h3><p>${esc(new Date(o.created_at).toLocaleString("fr-MA"))}</p><p dir="ltr">${esc(o.phone)}</p><p>${esc(o.city)} — ${esc(o.addr)}</p><ul>${(Array.isArray(o.items)?o.items:[]).map(i=>`<li>${esc(i.q)} × ${esc(i.name)}</li>`).join("")}</ul><button class="a-ghost red" data-a="delorder" data-id="${+o.id}">${armed==="o"+o.id?"متأكد؟":"حذف الطلب"}</button></section>`).join("")||"<section><p>ما كاين حتى طلب</p></section>")}
};
let orders=[];
async function loadOrders(){try{const r=await rpc("admin_orders",{p:pass});if(r.status!=="ok")throw r.status;orders=r.orders}catch(e){toast(why(e))}draw()}
function form(){const p=edit;return `<form data-f="product"><section><h3>${byId(p.id)?"تعديل المنتوج":"منتوج جديد"}</h3>${field("السمية بالعربية","ar",p.ar,"text","required")}${field("السمية بالفرنسية","fr",p.fr,"text",'dir="ltr" required')}<label>القسم<select name="cat">${Object.entries(CATS).map(([k,v])=>`<option value="${k}" ${p.cat===k?"selected":""}>${v}</option>`).join("")}</select></label>${field("الثمن (درهم)","price",p.price,"number",'min="1" required')}${field("الثمن القديم (اختياري، كيبان مشطب)","old",p.old,"number",'min="1"')}${pic("الصورة","img",p.img?src(p):"")}</section><button class="a-main">حفظ</button><button type="button" class="a-ghost" data-a="cancel">رجوع</button></form>`}
function draw(){box.innerHTML=!auth?`<form class="login" data-f="login"><h2>لوحة التحكم</h2><input name="pass" type="password" inputmode="numeric" placeholder="كلمة السر" required autocomplete="off"><button class="a-main">دخول</button><button type="button" class="a-ghost" data-a="close">إلغاء</button></form>`:
`<div class="a-top"><h2>لوحة التحكم</h2><button data-a="close">خروج ✕</button></div><div class="a-tabs">${[["products","المنتجات"],["orders","الطلبات"],["banners","البانرات"],["settings","الإعدادات"]].map(([k,v])=>`<button class="${tab===k?"on":""}" data-a="tab" data-id="${k}">${v}</button>`).join("")}</div><div class="a-body">${TABS[tab]()}</div>`}
const shrink=(file,max,png)=>new Promise((ok,no)=>{const i=new Image(),u=URL.createObjectURL(file);i.onload=()=>{const k=Math.min(1,max/Math.max(i.width,i.height)),c=document.createElement("canvas");c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);const x=c.getContext("2d");if(!png){x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height)}x.drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c.toDataURL(png?"image/png":"image/jpeg",.82))};i.onerror=no;i.src=u});
box.addEventListener("click",async e=>{const b=e.target.closest("[data-a]");if(!b)return;const{a,id}=b.dataset;
 if(a==="close"){pass="";orders=[];box.hidden=true;auth=false;edit=null;document.body.style.overflow="";return}
 if(a==="tab"){tab=id;edit=null;if(id==="orders"&&sbOn()){armed="";draw();return loadOrders()}}
 if(a==="new")edit={id:"p"+Date.now(),cat:"heat",price:"",fr:"",ar:"",img:""};
 if(a==="edit")edit={...byId(id)};
 if(a==="cancel")edit=null;
 if(a==="del"){if(armed!==id){armed=id;return draw()}PRODUCTS.splice(PRODUCTS.findIndex(p=>p.id===id),1);persist();render()}
 if(a==="nologo"){CONFIG.logo="";persist();brandUI()}
 if(a==="refresh")return loadOrders();
 if(a==="delorder"){if(armed!=="o"+id){armed="o"+id;return draw()}try{const r=await rpc("delete_order",{p:pass,order_id:+id});if(r!=="ok")throw r}catch(err){toast(why(err))}armed="";return loadOrders()}
 armed="";draw()});
box.addEventListener("submit",async e=>{e.preventDefault();e.stopPropagation();const f=e.target,d=new FormData(f),kind=f.dataset.f;
 const file=async(n,max,png)=>{const v=d.get(n);return v&&v.size?shrink(v,max,png):null};
 try{
 if(kind==="login"){const v=d.get("pass");
  if(sbOn()){try{const r=await rpc("admin_login",{p:v});if(r!=="ok")throw r;const live=await sbLoad();if(live)applyData(live);const dr=store.get("draft",null);if(dr)applyData(dr)}catch(e){return toast(why(e))}pass=v}
  else if(v!==PASS)return toast("كلمة السر غالطة");auth=true}
 if(kind==="password"){const old=d.get("old"),np=d.get("np");
  if(np!==d.get("np2"))return toast("كلمة السر الجديدة ماشي بحال بحال");if(np.length<4)return toast("على الأقل 4 حروف ولا أرقام");
  try{await queue;const r=await rpc("change_password",{p:old,np});if(r!=="ok")throw r;pass=np;toast("تبدلات كلمة السر")}catch(e){return toast(e==="bad"?"كلمة السر القديمة غالطة":why(e))}}
 if(kind==="product"){const img=await file("img",700);if(!img&&!edit.img)return toast("زيد صورة المنتوج");
  const p={...edit,ar:d.get("ar").trim(),fr:d.get("fr").trim(),cat:d.get("cat"),price:+d.get("price"),old:+d.get("old")||0};if(img)p.img=img;
  const i=PRODUCTS.findIndex(x=>x.id===p.id);i<0?PRODUCTS.push(p):PRODUCTS[i]=p;edit=null;if(persist()&&!sbOn())toast("تحفظ");render()}
 if(kind==="banners"){const h=await file("hero",1400),o=await file("offer",1200);if(h)CONFIG.hero=h;if(o)CONFIG.offer=o;CONFIG.showOffer=d.has("showOffer");CONFIG.percent=+d.get("percent");if(persist()&&!sbOn())toast("تحفظ");render()}
 if(kind==="settings"){const l=await file("logo",400,true);if(l)CONFIG.logo=l;CONFIG.whatsapp=d.get("whatsapp").replace(/\D/g,"").replace(/^0/,"212");if(persist()&&!sbOn())toast("تحفظ");brandUI();render()}
 }catch(err){toast("ما قدرناش نقراو الصورة")}
 draw()});
