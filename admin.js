// لوحة التحكم — 3 ضربات على سمية المتجر
const PASS="5566";
const BASE={products:JSON.parse(JSON.stringify(PRODUCTS)),config:{...CONFIG}};
function applyData(d){if(!d||!Array.isArray(d.products))return;PRODUCTS.splice(0,PRODUCTS.length,...d.products);Object.assign(CONFIG,d.config||{});brandUI();render()}
function brandUI(){const l=$("#logo");if(CONFIG.logo)l.src=CONFIG.logo;l.hidden=!CONFIG.logo;$("#logoText").hidden=!!CONFIG.logo}
const snapshot=()=>({products:PRODUCTS,config:CONFIG});
function persist(){try{localStorage.setItem("draft",JSON.stringify(snapshot()));return true}catch{toast("الذاكرة عامرة: نشر التغييرات أو صغر الصور");return false}}
(async()=>{let live;try{const r=await fetch("data.json",{cache:"no-store"});if(r.ok)live=await r.json()}catch{}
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
settings(){return `<form data-f="settings"><section><h3>الواتساب</h3>${field("الرقم بالصيغة الدولية","whatsapp",CONFIG.whatsapp,"tel")}</section><section><h3>اللوغو</h3>${pic("صورة اللوغو","logo",CONFIG.logo)}${CONFIG.logo?`<button type="button" data-a="nologo">حيد اللوغو</button>`:""}</section><button class="a-main">حفظ</button></form>`},
publish(){const g=store.get("gh",{});return `<form data-f="publish"><section><h3>نشر التغييرات للزبناء</h3><p>التغييرات دابا محفوظة غير فهاد الجهاز. النشر كيكتب ملف data.json فـ GitHub.</p>${field("Repository (username/repo)","repo",g.repo,"text",'dir="ltr" required')}${field("Branch","branch",g.branch||"main","text",'dir="ltr" required')}${field("GitHub token","token",g.token,"password",'dir="ltr" required autocomplete="off"')}</section><button class="a-main">نشر دابا</button></form><button class="a-ghost" data-a="download">تحميل data.json</button><button class="a-ghost red" data-a="reset">${armed==="reset"?"ورك مرة أخرى للتأكيد":"إلغاء التغييرات اللي ما تنشراتش"}</button>`}
};
function form(){const p=edit;return `<form data-f="product"><section><h3>${byId(p.id)?"تعديل المنتوج":"منتوج جديد"}</h3>${field("السمية بالعربية","ar",p.ar,"text","required")}${field("السمية بالفرنسية","fr",p.fr,"text",'dir="ltr" required')}<label>القسم<select name="cat">${Object.entries(CATS).map(([k,v])=>`<option value="${k}" ${p.cat===k?"selected":""}>${v}</option>`).join("")}</select></label>${field("الثمن (درهم)","price",p.price,"number",'min="1" required')}${field("الثمن القديم (اختياري، كيبان مشطب)","old",p.old,"number",'min="1"')}${pic("الصورة","img",p.img?src(p):"")}</section><button class="a-main">حفظ</button><button type="button" class="a-ghost" data-a="cancel">رجوع</button></form>`}
function draw(){box.innerHTML=!auth?`<form class="login" data-f="login"><h2>لوحة التحكم</h2><input name="pass" type="password" inputmode="numeric" placeholder="كلمة السر" required autocomplete="off"><button class="a-main">دخول</button><button type="button" class="a-ghost" data-a="close">إلغاء</button></form>`:
`<div class="a-top"><h2>لوحة التحكم</h2><button data-a="close">خروج ✕</button></div><div class="a-tabs">${[["products","المنتجات"],["banners","البانرات"],["settings","الإعدادات"],["publish","النشر"]].map(([k,v])=>`<button class="${tab===k?"on":""}" data-a="tab" data-id="${k}">${v}</button>`).join("")}</div><div class="a-body">${TABS[tab]()}</div>`}
const shrink=(file,max,png)=>new Promise((ok,no)=>{const i=new Image(),u=URL.createObjectURL(file);i.onload=()=>{const k=Math.min(1,max/Math.max(i.width,i.height)),c=document.createElement("canvas");c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);const x=c.getContext("2d");if(!png){x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height)}x.drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c.toDataURL(png?"image/png":"image/jpeg",.82))};i.onerror=no;i.src=u});
async function publish(g){const url=`https://api.github.com/repos/${g.repo}/contents/data.json`,h={Authorization:`Bearer ${g.token}`,Accept:"application/vnd.github+json"};
 const r=await fetch(`${url}?ref=${encodeURIComponent(g.branch)}`,{headers:h,cache:"no-store"});if(!r.ok&&r.status!==404)throw r.status;
 const sha=r.ok?(await r.json()).sha:undefined;const bytes=new TextEncoder().encode(JSON.stringify(snapshot()));let bin="";bytes.forEach(b=>bin+=String.fromCharCode(b));
 const w=await fetch(url,{method:"PUT",headers:h,body:JSON.stringify({message:"Update store data",branch:g.branch,content:btoa(bin),sha})});if(!w.ok)throw w.status}
box.addEventListener("click",e=>{const b=e.target.closest("[data-a]");if(!b)return;const{a,id}=b.dataset;
 if(a==="close"){box.hidden=true;auth=false;edit=null;document.body.style.overflow="";return}
 if(a==="tab"){tab=id;edit=null}
 if(a==="new")edit={id:"p"+Date.now(),cat:"heat",price:"",fr:"",ar:"",img:""};
 if(a==="edit")edit={...byId(id)};
 if(a==="cancel")edit=null;
 if(a==="del"){if(armed!==id){armed=id;return draw()}PRODUCTS.splice(PRODUCTS.findIndex(p=>p.id===id),1);persist();render()}
 if(a==="nologo"){CONFIG.logo="";persist();brandUI()}
 if(a==="download"){const l=document.createElement("a");l.href=URL.createObjectURL(new Blob([JSON.stringify(snapshot())],{type:"application/json"}));l.download="data.json";l.click()}
 if(a==="reset"){if(armed!=="reset"){armed="reset";return draw()}try{localStorage.removeItem("draft")}catch{}applyData(JSON.parse(JSON.stringify(BASE)));toast("تلغاو التغييرات")}
 armed="";draw()});
box.addEventListener("submit",async e=>{e.preventDefault();e.stopPropagation();const f=e.target,d=new FormData(f),kind=f.dataset.f;
 const file=async(n,max,png)=>{const v=d.get(n);return v&&v.size?shrink(v,max,png):null};
 try{
 if(kind==="login"){if(d.get("pass")!==PASS)return toast("كلمة السر غالطة");auth=true}
 if(kind==="product"){const img=await file("img",700);if(!img&&!edit.img)return toast("زيد صورة المنتوج");
  const p={...edit,ar:d.get("ar").trim(),fr:d.get("fr").trim(),cat:d.get("cat"),price:+d.get("price"),old:+d.get("old")||0};if(img)p.img=img;
  const i=PRODUCTS.findIndex(x=>x.id===p.id);i<0?PRODUCTS.push(p):PRODUCTS[i]=p;edit=null;if(persist())toast("تحفظ");render()}
 if(kind==="banners"){const h=await file("hero",1400),o=await file("offer",1200);if(h)CONFIG.hero=h;if(o)CONFIG.offer=o;CONFIG.showOffer=d.has("showOffer");CONFIG.percent=+d.get("percent");if(persist())toast("تحفظ");render()}
 if(kind==="settings"){const l=await file("logo",400,true);if(l)CONFIG.logo=l;CONFIG.whatsapp=d.get("whatsapp").replace(/\D/g,"").replace(/^0/,"212");if(persist())toast("تحفظ");brandUI();render()}
 if(kind==="publish"){const g={repo:d.get("repo").trim(),branch:d.get("branch").trim(),token:d.get("token").trim()};store.set("gh",g);toast("كيتنشر...");await publish(g);try{localStorage.removeItem("draft")}catch{}Object.assign(BASE,JSON.parse(JSON.stringify(snapshot())));toast("تنشر. غيبان للزبناء من بعد شوية")}
 }catch(err){toast(kind==="publish"?`فشل النشر (${typeof err==="number"?err:"ما كاينش اتصال"})`:"ما قدرناش نقراو الصورة")}
 draw()});
