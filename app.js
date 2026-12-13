const DB="repair-ai-local",STORE="jobs",CATALOG="partsCatalog";let database,filter="all",photos=[],videos=[],audios=[],parts=[],catalogImageData="";
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const today=()=>{let d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`};
const date=s=>s?new Date(s+"T12:00:00").toLocaleDateString("vi-VN"):"Chưa đặt";
const cash=n=>new Intl.NumberFormat("vi-VN",{style:"currency",currency:"VND",maximumFractionDigits:0}).format(Number(n||0));
const code=()=>"RP"+Date.now().toString(36).toUpperCase()+Math.random().toString(36).slice(2,5).toUpperCase();
const labels={new:"Mới tiếp nhận",working:"Đang sửa",waiting:"Chờ linh kiện",done:"Đã sửa xong",returned:"Đã trả khách"};
const TECHNICIANS_KEY="fixtrack-technicians-v1";
function getTechnicians(){try{return JSON.parse(localStorage.getItem(TECHNICIANS_KEY)||"[]").filter(x=>typeof x==="string"&&x.trim())}catch{return []}}
function renderTechnicians(selected=""){const el=$("#technician");if(!el)return;const names=getTechnicians();el.innerHTML=`<option value="">-- Chọn thợ sửa chữa --</option>${names.map(n=>`<option value="${esc(n)}">${esc(n)}</option>`).join("")}<option value="__add_new__">＋ Thêm tên thợ mới...</option>`;el.value=names.includes(selected)?selected:"";if(selected&&!names.includes(selected)){const opt=document.createElement("option");opt.value=selected;opt.textContent=selected+" (đã lưu trong phiếu)";el.insertBefore(opt,el.lastElementChild);el.value=selected}}
$("#technician").addEventListener("change",()=>{const el=$("#technician");if(el.value!=="__add_new__")return;const name=prompt("Nhập tên thợ sửa chữa mới:");if(name&&name.trim()){const clean=name.trim(),names=getTechnicians();if(!names.some(n=>n.toLowerCase()===clean.toLowerCase())){names.push(clean);localStorage.setItem(TECHNICIANS_KEY,JSON.stringify(names))}renderTechnicians(clean);say("Đã thêm tên thợ: "+clean)}else renderTechnicians()});
function openDB(){return new Promise((ok,no)=>{let r=indexedDB.open(DB,2);r.onupgradeneeded=()=>{let db=r.result;if(!db.objectStoreNames.contains(STORE))db.createObjectStore(STORE,{keyPath:"id"});if(!db.objectStoreNames.contains(CATALOG))db.createObjectStore(CATALOG,{keyPath:"id"})};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
function store(mode="readonly"){return database.transaction(STORE,mode).objectStore(STORE)}
function catalogStore(mode="readonly"){return database.transaction(CATALOG,mode).objectStore(CATALOG)}
function allCatalog(){return new Promise((ok,no)=>{let r=catalogStore().getAll();r.onsuccess=()=>ok(r.result||[]);r.onerror=()=>no(r.error)})}
function putCatalog(x){return new Promise((ok,no)=>{let r=catalogStore("readwrite").put(x);r.onsuccess=ok;r.onerror=()=>no(r.error)})}
function delCatalog(id){return new Promise((ok,no)=>{let r=catalogStore("readwrite").delete(id);r.onsuccess=ok;r.onerror=()=>no(r.error)})}
function all(){return new Promise((ok,no)=>{let r=store().getAll();r.onsuccess=()=>ok(r.result||[]);r.onerror=()=>no(r.error)})}
function get(id){return new Promise((ok,no)=>{let r=store().get(id);r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
function put(x){return new Promise((ok,no)=>{let r=store("readwrite").put(x);r.onsuccess=ok;r.onerror=()=>no(r.error)})}
function del(id){return new Promise((ok,no)=>{let r=store("readwrite").delete(id);r.onsuccess=ok;r.onerror=()=>no(r.error)})}
function say(s){let t=$("#toast");t.textContent=s;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2200)}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function late(j){return j.deadline&&j.deadline<today()&&!["done","returned"].includes(j.status)}
function sorted(a){return [...a].sort((x,y)=>(late(x)?0:1)-(late(y)?0:1)||({working:0,new:1,waiting:2,done:3,returned:4}[x.status]-{working:0,new:1,waiting:2,done:3,returned:4}[y.status])||({urgent:0,high:1,normal:2}[x.priority]-{urgent:0,high:1,normal:2}[y.priority])||(x.deadline||"9999").localeCompare(y.deadline||"9999"))}
function card(j){return `<article class="job" data-open="${j.id}"><div class="thumb">${j.photos?.[0]?`<img src="${j.photos[0]}">`:"▧"}</div><div class="info"><div class="topline"><b>${esc([j.device,j.manufacturer,j.model].filter(Boolean).join(" · "))}</b><span class="status ${late(j)?"late":j.status}">${late(j)?"Quá hạn":labels[j.status]}</span></div><div class="meta">${esc(j.customer)} · ${esc(j.phone||"Chưa có SĐT")}<br>Hẹn trả: ${date(j.deadline)} · ${j.id}</div><div class="foot"><span>${cash(j.price)} · Thu ${cash(j.paid)}</span><span>${j.priority==="urgent"?"GẤP":j.priority==="high"?"ƯU TIÊN":""}</span></div></div></article>`}
async function render(){let a=await all(),active=a.filter(j=>j.status!=="returned"),price=a.reduce((s,j)=>s+ +j.price,0),paid=a.reduce((s,j)=>s+ +j.paid,0);
$("#total").textContent=a.length;$("#working").textContent=a.filter(j=>j.status==="working").length;$("#waiting").textContent=a.filter(j=>j.status==="waiting").length;$("#late").textContent=a.filter(late).length;
$("#sumPrice").textContent=cash(price);$("#sumPaid").textContent=cash(paid);$("#sumDue").textContent=cash(Math.max(0,price-paid));
$("#priorityList").innerHTML=active.length?sorted(active).slice(0,5).map(card).join(""):'<div class="empty"><b>Chưa có phiếu sửa chữa</b>Tạo phiếu đầu tiên để bắt đầu.</div>';
let q=($("#search")?.value||"").toLowerCase().trim(),arr=sorted(a).filter(j=>(filter==="all"||j.status===filter)&&(!q||[j.id,j.customer,j.phone,j.customerAddress,j.serviceAddress,j.device,j.manufacturer,j.model,j.fault,j.repairDetails,j.notes,j.technician,j.customerOpinion].join(" ").toLowerCase().includes(q)));
$("#jobsList").innerHTML=arr.length?arr.map(card).join(""):'<div class="empty">Không tìm thấy phiếu.</div>';
$("#rPrice").textContent=cash(price);$("#rPaid").textContent=cash(paid);$("#rDue").textContent=cash(Math.max(0,price-paid));$("#rReturned").textContent=a.filter(j=>j.status==="returned").length;
let debts=sorted(a.filter(j=>+j.price>+j.paid));$("#debts").innerHTML=debts.length?debts.map(card).join(""):'<div class="empty">Không có công nợ.</div>';$("#count").textContent=`${a.length} phiếu và ${(await allCatalog()).length} linh kiện đang lưu trên điện thoại.`;$$("[data-open]").forEach(e=>e.onclick=()=>detail(e.dataset.open))}
function page(name){$$(".view").forEach(x=>x.classList.toggle("active",x.id===name));$$(".nav").forEach(x=>x.classList.toggle("active",x.dataset.page===name));window.scrollTo(0,0);render();if(name==="inventory")renderCatalog()}
$$("[data-page]").forEach(b=>b.onclick=()=>{if(b.dataset.page==="form")reset();page(b.dataset.page)});
function reset(){photos=[];videos=[];audios=[];parts=[];$("#jobForm").reset();renderTechnicians();$("#id").value="";$("#received").value=today();$("#preview").innerHTML="";renderMediaPreviews();renderParts();if($("#photoHelp"))$("#photoHelp").textContent="Ảnh sẽ hiện ở đây trước khi lưu phiếu." ;$("#formHeading").textContent="Tạo phiếu sửa chữa";$("#save").textContent="Lưu phiếu"}
$("#cancel").onclick=()=>{reset();page("jobs")};
async function compress(f){
  // Read through createImageBitmap where supported; fall back to Image/FileReader for older Android browsers.
  let bitmap=null;
  try { if("createImageBitmap" in window) bitmap=await createImageBitmap(f); } catch(err) {}
  let w,h,draw;
  if(bitmap){w=bitmap.width;h=bitmap.height;draw=ctx=>ctx.drawImage(bitmap,0,0,w,h);}
  else {
    let data=await new Promise((ok,no)=>{let r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>no(r.error||new Error("Không đọc được tệp"));r.readAsDataURL(f)});
    let im=await new Promise((ok,no)=>{let x=new Image();x.onload=()=>ok(x);x.onerror=()=>no(new Error("Định dạng ảnh không được hỗ trợ"));x.src=data});
    w=im.naturalWidth||im.width;h=im.naturalHeight||im.height;draw=ctx=>ctx.drawImage(im,0,0,w,h);
  }
  if(!w||!h) throw new Error("Ảnh không hợp lệ");
  const scale=Math.min(1,1400/Math.max(w,h)),canvas=document.createElement("canvas");
  canvas.width=Math.max(1,Math.round(w*scale));canvas.height=Math.max(1,Math.round(h*scale));
  const ctx=canvas.getContext("2d");if(!ctx)throw new Error("Không xử lý được ảnh");
  // draw with scaled destination dimensions
  if(bitmap)ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
  else {
    let data=await new Promise((ok,no)=>{let r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(f)});
    let im=await new Promise((ok,no)=>{let x=new Image();x.onload=()=>ok(x);x.onerror=no;x.src=data});
    ctx.drawImage(im,0,0,canvas.width,canvas.height);
  }
  if(bitmap)bitmap.close();
  return canvas.toDataURL("image/jpeg",.78);
}
function showPhotos(){
  $("#preview").innerHTML=photos.map((x,i)=>`<div class="preview-item"><img src="${x}" alt="Ảnh ${i+1}"><button type="button" class="remove-photo" data-photo="${i}" aria-label="Xóa ảnh">×</button></div>`).join("");
  $("#photoHelp").textContent=photos.length?`Đã chọn ${photos.length} ảnh. Ảnh sẽ được lưu cùng phiếu.`:"Ảnh sẽ hiện ở đây trước khi lưu phiếu.";
}
$("#preview").onclick=e=>{let b=e.target.closest("[data-photo]");if(!b)return;photos.splice(Number(b.dataset.photo),1);showPhotos()};
$("#photos").addEventListener("change",async e=>{
  const files=[...(e.target.files||[])];let added=0,failed=0;
  if(!files.length)return;
  say("Đang xử lý ảnh...");
  for(const f of files){
    if(!f.type.startsWith("image/")){failed++;continue}
    try{photos.push(await compress(f));added++}catch(err){console.error("Photo import error:",err);failed++}
  }
  showPhotos();
  e.target.value="";
  if(added&&failed)say(`Đã thêm ${added} ảnh; ${failed} ảnh không đọc được.`);
  else if(added)say(`Đã thêm ${added} ảnh.`);
  else say("Không đọc được ảnh. Hãy thử ảnh JPG hoặc PNG.");
});
function readDataURL(file){return new Promise((ok,no)=>{let r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>no(r.error||new Error("Không đọc được tệp"));r.readAsDataURL(file)})}
function safeName(name){return String(name||"tep-tin").replace(/[\\/:*?"<>|]/g,"_")}
function mediaMarkup(items,type,preview=false){return items.map((m,i)=>{let src=m.data||m;let name=m.name||`${type}-${i+1}`;let mime=m.type||"";let player=type==="video"?`<video controls playsinline preload="metadata" src="${src}"></video>`:`<audio controls preload="metadata" src="${src}"></audio>`;return `<div class="media-item">${player}<div class="media-name">${esc(name)}</div><div class="media-actions"><a href="${src}" download="${esc(safeName(name))}">Tải xuống</a>${preview?`<button type="button" data-remove-media="${type}:${i}">Xóa</button>`:""}</div></div>`}).join("")}
function renderMediaPreviews(){if($("#videoPreview"))$("#videoPreview").innerHTML=mediaMarkup(videos,"video",true);if($("#audioPreview"))$("#audioPreview").innerHTML=mediaMarkup(audios,"audio",true);if($("#videoHelp"))$("#videoHelp").textContent=videos.length?`Đã thêm ${videos.length} video.`:"Chưa có video.";if($("#audioHelp"))$("#audioHelp").textContent=audios.length?`Đã thêm ${audios.length} tệp âm thanh.`:"Chưa có âm thanh."}
async function importMedia(inputId,kind){const input=$(inputId),files=[...(input.files||[])];if(!files.length)return;let target=kind==="video"?videos:audios,added=0,failed=0;for(const f of files){if(!(kind==="video"?f.type.startsWith("video/"):f.type.startsWith("audio/"))||f.size>25*1024*1024){failed++;continue}try{target.push({name:f.name,type:f.type,size:f.size,data:await readDataURL(f)});added++}catch(err){console.error(err);failed++}}input.value="";renderMediaPreviews();say(added?`Đã thêm ${added} ${kind==="video"?"video":"tệp âm thanh"}${failed?`; ${failed} tệp bị bỏ qua`:""}.`:"Không thêm được tệp. Kiểm tra định dạng và dung lượng dưới 25 MB.")}
$("#videos").addEventListener("change",()=>importMedia("#videos","video"));$("#audios").addEventListener("change",()=>importMedia("#audios","audio"));
$("#videoPreview").onclick=e=>{let b=e.target.closest("[data-remove-media]");if(!b)return;let [kind,index]=b.dataset.removeMedia.split(":");(kind==="video"?videos:audios).splice(Number(index),1);renderMediaPreviews()};
$("#audioPreview").onclick=e=>{let b=e.target.closest("[data-remove-media]");if(!b)return;let [kind,index]=b.dataset.removeMedia.split(":");(kind==="video"?videos:audios).splice(Number(index),1);renderMediaPreviews()};
function resetCatalogForm(){["catalogId","catalogName","catalogCode","catalogBrand","catalogAddress","catalogNote"].forEach(id=>$("#"+id).value="");$("#catalogCategory").value="";$("#catalogCondition").value="new";$("#catalogQty").value="0";$("#catalogPrice").value="0";catalogImageData="";$("#catalogImage").value="";$("#catalogImagePreview").innerHTML="";$("#partFormHeading").textContent="Thêm linh kiện vào danh mục";$("#catalogSave").textContent="Lưu linh kiện"}
function renderCatalog(){allCatalog().then(items=>{let q=( $("#catalogSearch").value||"").toLowerCase().trim();let rows=items.filter(x=>!q||[x.name,x.code,x.category,x.brand,x.address,x.note].join(" ").toLowerCase().includes(q)).sort((a,b)=>(a.name||"").localeCompare(b.name||"","vi"));$("#catalogCount").textContent=items.length+" linh kiện";$("#catalogList").innerHTML=rows.length?rows.map(x=>`<article class="catalog-card"><div class="catalog-thumb">${x.imageData?`<img src="${x.imageData}" alt="${esc(x.name)}">`:`<span>▧</span>`}</div><div class="catalog-info"><b>${esc(x.name)}</b><small>${esc(x.code||"Chưa có mã")} · ${esc(x.category||"Chưa phân nhóm")}</small><small>${esc(x.brand||"Chưa rõ hãng")} · ${x.condition==="used"?"Đã qua sử dụng":"Mới"}</small><small>Tồn: ${Number(x.qty)||0} · ${cash(x.price||0)}</small>${x.address?`<small>Địa chỉ: ${esc(x.address)}</small>`:""}<div class="catalog-actions"><button class="secondary" data-catalog-edit="${x.id}">Sửa</button><button class="danger" data-catalog-delete="${x.id}">Xóa</button></div></div></article>`).join(""):'<div class="empty">Chưa có linh kiện trong danh mục. Hãy thêm linh kiện đầu tiên.</div>'})}
$("#catalogImage").addEventListener("change",async e=>{let f=e.target.files?.[0];if(!f)return;if(!f.type.startsWith("image/")){say("Hãy chọn tệp hình ảnh.");return}try{if(f.size>15*1024*1024)throw new Error("Ảnh quá lớn (tối đa 15 MB)");catalogImageData=await compress(f);$("#catalogImagePreview").innerHTML=`<div class="preview-item"><img src="${catalogImageData}" alt="Ảnh linh kiện"></div>`}catch(err){say(err.message||"Không đọc được ảnh")}});
$("#catalogSave").onclick=async()=>{let name=$("#catalogName").value.trim();if(!name){say("Hãy nhập tên linh kiện.");$("#catalogName").focus();return}let id=$("#catalogId").value||code(),old=(await allCatalog()).find(x=>x.id===id);let x={id,name,category:$("#catalogCategory").value,code:$("#catalogCode").value.trim(),brand:$("#catalogBrand").value.trim(),condition:$("#catalogCondition").value,qty:Number($("#catalogQty").value)||0,price:Number($("#catalogPrice").value)||0,address:$("#catalogAddress").value.trim(),note:$("#catalogNote").value.trim(),imageData:catalogImageData||old?.imageData||"",createdAt:old?.createdAt||Date.now(),updatedAt:Date.now()};try{await putCatalog(x);resetCatalogForm();renderCatalog();say("Đã lưu linh kiện vào danh mục") }catch(e){console.error(e);say("Không lưu được linh kiện. Bộ nhớ có thể đã đầy.")}};
$("#catalogCancel").onclick=resetCatalogForm;$("#catalogSearch").oninput=renderCatalog;
$("#catalogList").onclick=async e=>{let edit=e.target.closest("[data-catalog-edit]"),remove=e.target.closest("[data-catalog-delete]");if(edit){let x=(await allCatalog()).find(a=>a.id===edit.dataset.catalogEdit);if(!x)return;$("#catalogId").value=x.id;$("#catalogName").value=x.name||"";$("#catalogCategory").value=x.category||"";$("#catalogCode").value=x.code||"";$("#catalogBrand").value=x.brand||"";$("#catalogCondition").value=x.condition||"new";$("#catalogQty").value=x.qty||0;$("#catalogPrice").value=x.price||0;$("#catalogAddress").value=x.address||"";$("#catalogNote").value=x.note||"";catalogImageData=x.imageData||"";$("#catalogImagePreview").innerHTML=catalogImageData?`<div class="preview-item"><img src="${catalogImageData}" alt="Ảnh linh kiện"></div>`:"";$("#partFormHeading").textContent="Chỉnh sửa linh kiện";$("#catalogSave").textContent="Cập nhật linh kiện";window.scrollTo(0,0)}if(remove&&confirm("Xóa linh kiện này khỏi danh mục?")){await delCatalog(remove.dataset.catalogDelete);renderCatalog();say("Đã xóa linh kiện")}};
function renderParts(){
  const list=$("#partsList"); if(!list)return;
  list.innerHTML=parts.map((p,i)=>`<div class="part-row" data-part-row="${i}"><div class="part-card-head"><div class="part-media-wrap"><div class="part-image-wrap">${p.imageData?`<img class="part-image-thumb" src="${p.imageData}" alt="Ảnh linh kiện ${i+1}">`:`<div class="part-image-empty">▧</div>`}<label class="part-image-button">${p.imageData?"Đổi ảnh":"＋ Ảnh"}<input type="file" accept="image/*" data-part-image="${i}" aria-label="Chọn ảnh linh kiện"></label>${p.imageData?`<button type="button" class="part-image-delete" data-remove-part-image="${i}" aria-label="Xóa ảnh linh kiện">×</button>`:""}</div><label class="part-video-button">${p.videoData?"▶ Đổi video":"＋ Video"}<input type="file" accept="video/*" data-part-video="${i}" aria-label="Chọn video linh kiện"></label>${p.videoData?`<button type="button" class="part-video-remove" data-remove-part-video="${i}">Xóa video</button>`:""}</div><div class="part-card-title">Linh kiện ${i+1}<small>Ảnh và video riêng</small></div></div>${p.videoData?`<video class="part-video-preview" src="${p.videoData}" controls playsinline preload="metadata"></video>`:""}<div class="part-grid"><div class="part-wide"><label>Tên linh kiện</label><input data-part="name" data-i="${i}" value="${esc(p.name||"")}" placeholder="Ví dụ: IC nguồn, bơm xả..."></div><div><label>Mã linh kiện</label><input data-part="code" data-i="${i}" value="${esc(p.code||"")}" placeholder="Mã / OEM"></div><div><label>Số lượng</label><input data-part="qty" data-i="${i}" type="number" min="0" step="1" value="${Number(p.qty??1)}"></div><div><label>Đơn giá (VNĐ)</label><input data-part="unitPrice" data-i="${i}" type="number" min="0" step="1000" value="${Number(p.unitPrice||0)}"></div><div><label>Thành tiền</label><output>${cash((Number(p.qty)||0)*(Number(p.unitPrice)||0))}</output></div><div><label>Tình trạng linh kiện</label><select data-part="condition" data-i="${i}"><option value="new" ${p.condition!=="used"?"selected":""}>Mới</option><option value="used" ${p.condition==="used"?"selected":""}>Đã qua sử dụng</option></select></div><div class="part-wide"><label>Địa chỉ mua linh kiện</label><input data-part="purchaseAddress" data-i="${i}" value="${esc(p.purchaseAddress||"")}" placeholder="Tên cửa hàng, địa chỉ, khu vực hoặc đường dẫn nơi mua..."></div><div class="part-wide"><label>Ghi chú</label><input data-part="note" data-i="${i}" value="${esc(p.note||"")}" placeholder="Hãng, thông số, nhà cung cấp..."></div></div><button type="button" class="danger part-remove" data-remove-part="${i}">Xóa linh kiện</button></div>`).join("");
  $("#partsTotal").textContent=cash(parts.reduce((sum,p)=>sum+(Number(p.qty)||0)*(Number(p.unitPrice)||0),0));
}
$("#addPart").onclick=()=>{parts.push({name:"",code:"",qty:1,unitPrice:0,condition:"new",purchaseAddress:"",note:"",imageData:"",videoData:"",videoName:""});renderParts()};
$("#partsList").addEventListener("change",async e=>{const imageInput=e.target.closest("[data-part-image]"),videoInput=e.target.closest("[data-part-video]");if(imageInput){const i=Number(imageInput.dataset.partImage),file=imageInput.files?.[0];if(!file)return;if(!file.type.startsWith("image/")){say("Hãy chọn tệp hình ảnh.");imageInput.value="";return}try{if(file.size>15*1024*1024)throw new Error("Ảnh quá lớn (tối đa 15 MB)");parts[i].imageData=await compress(file);renderParts();say("Đã thêm ảnh linh kiện.")}catch(err){console.error(err);say(err.message||"Không đọc được ảnh linh kiện.")}return}if(videoInput){const i=Number(videoInput.dataset.partVideo),file=videoInput.files?.[0];if(!file)return;if(!file.type.startsWith("video/")){say("Hãy chọn tệp video.");videoInput.value="";return}try{if(file.size>25*1024*1024)throw new Error("Video tối đa 25 MB mỗi tệp");parts[i].videoData=await readDataURL(file);parts[i].videoName=file.name;renderParts();say("Đã thêm video linh kiện.")}catch(err){console.error(err);say(err.message||"Không đọc được video.")}}});
$("#partsList").oninput=e=>{const el=e.target.closest("[data-part]");if(!el)return;const i=Number(el.dataset.i),key=el.dataset.part;parts[i][key]=key==="qty"||key==="unitPrice"?Number(el.value)||0:el.value;const row=el.closest(".part-row");const output=row.querySelector("output");output.textContent=cash((Number(parts[i].qty)||0)*(Number(parts[i].unitPrice)||0));$("#partsTotal").textContent=cash(parts.reduce((sum,p)=>sum+(Number(p.qty)||0)*(Number(p.unitPrice)||0),0));};
$("#partsList").onclick=e=>{const imageRemove=e.target.closest("[data-remove-part-image]"),videoRemove=e.target.closest("[data-remove-part-video]");if(imageRemove){parts[Number(imageRemove.dataset.removePartImage)].imageData="";renderParts();return}if(videoRemove){parts[Number(videoRemove.dataset.removePartVideo)].videoData="";parts[Number(videoRemove.dataset.removePartVideo)].videoName="";renderParts();return}const b=e.target.closest("[data-remove-part]");if(!b)return;parts.splice(Number(b.dataset.removePart),1);renderParts()};
$("#jobForm").onsubmit=async e=>{e.preventDefault();let id=$("#id").value||code(),old=$("#id").value?await get(id):null,price=+$("#price").value||0,paid=+$("#paid").value||0;if(paid>price&&price&&!confirm("Đã thu cao hơn giá sửa. Vẫn lưu?"))return;let j={id,customer:$("#customer").value.trim(),phone:$("#phone").value.trim(),customerAddress:$("#customerAddress").value.trim(),serviceAddress:$("#serviceAddress").value.trim(),device:$("#device").value.trim(),manufacturer:$("#manufacturer").value.trim(),model:$("#model").value.trim(),fault:$("#fault").value.trim(),received:$("#received").value,deadline:$("#deadline").value,duration:+$("#duration").value||0,priority:$("#priority").value,status:$("#status").value,price,paid,warrantyMonths:+$("#warrantyMonths").value||0,repairDetails:$("#repairDetails").value.trim(),notes:$("#repairDetails").value.trim(),technician:$("#technician").value==="__add_new__"?"":$("#technician").value,customerOpinion:$("#customerOpinion").value.trim(),parts:parts.map(p=>({...p,qty:Number(p.qty)||0,unitPrice:Number(p.unitPrice)||0})),partsTotal:parts.reduce((sum,p)=>sum+(Number(p.qty)||0)*(Number(p.unitPrice)||0),0),photos,videos,audios,createdAt:old?.createdAt||Date.now(),updatedAt:Date.now()};try{await put(j);reset();say("Đã lưu phiếu "+id);page("jobs")}catch(err){console.error(err);say("Không lưu được. Có thể bộ nhớ đã đầy.")}};
async function detail(id){let j=await get(id);if(!j)return;$("#detailBody").innerHTML=`<div class="dphotos">${(j.photos||[]).map((x,i)=>`<a href="${x}" download="REPAIR_${j.id}_anh_${i+1}.jpg"><img src="${x}" alt="Ảnh ${i+1}"></a>`).join("")}</div><h4>Video</h4><div class="dmedia">${mediaMarkup(j.videos||[],"video")||"Chưa có video."}</div><h4>Âm thanh</h4><div class="dmedia">${mediaMarkup(j.audios||[],"audio")||"Chưa có âm thanh."}</div>${(j.parts||[]).length?`<h4>Chi tiết linh kiện (theo dõi riêng)</h4>${(j.parts||[]).map((p,i)=>`<div class="dline part-detail-line">${p.imageData?`<a href="${p.imageData}" download="FixTrack_${j.id}_linhkien_${i+1}.jpg"><img class="part-detail-image" src="${p.imageData}" alt="Ảnh linh kiện ${i+1}"></a>`:""}${p.videoData?`<video class="part-detail-video" src="${p.videoData}" controls playsinline></video><a class="part-video-download" href="${p.videoData}" download="FixTrack_${j.id}_linhkien_${i+1}.mp4">Tải video</a>`:""}<div><b>${i+1}. ${esc(p.name||"Linh kiện")}</b><br>${esc(p.code||"—")} · SL ${Number(p.qty)||0} · ${cash((Number(p.qty)||0)*(Number(p.unitPrice)||0))}<br>Tình trạng: ${p.condition==="used"?"Đã qua sử dụng":"Mới"}${p.purchaseAddress?`<br>Địa chỉ mua: ${esc(p.purchaseAddress)}`:""}${p.note?`<br>Ghi chú: ${esc(p.note)}`:""}</div></div>`).join("")}<div class="parts-total"><span>Tổng tiền linh kiện riêng</span><strong>${cash((j.parts||[]).reduce((sum,p)=>sum+(Number(p.qty)||0)*(Number(p.unitPrice)||0),0))}</strong></div>`:"<h4>Chi tiết linh kiện</h4><p class=\"muted\">Chưa ghi nhận linh kiện.</p>"}${[["Mã phiếu",j.id],["Khách hàng",j.customer],["Điện thoại",j.phone||"—"],["Địa chỉ nhà khách hàng",j.customerAddress||"—"],["Địa chỉ nơi sửa chữa",j.serviceAddress||"Trùng địa chỉ nhà khách hàng / chưa cung cấp"],["Thiết bị",j.device||"—"],["Hãng sản xuất",j.manufacturer||"—"],["Model",j.model||"—"],["Tình trạng ban đầu",j.fault||"—"],["Ngày nhận / ngày trả",date(j.received)+" / "+date(j.deadline)],["Mức ưu tiên",j.priority==="urgent"?"Gấp":j.priority==="high"?"Cao":"Bình thường"],["Thời gian sửa",(j.duration||0)+" giờ"],["Trạng thái",labels[j.status]],["Chi tiết sửa chữa",j.repairDetails||j.notes||"—"],["Thợ sửa chữa",j.technician||"—"],["Ý kiến khách hàng",j.customerOpinion||"—"],["Tổng chi phí / đã thu",cash(j.price)+" / "+cash(j.paid)],["Thời hạn bảo hành",(j.warrantyMonths||0)+" tháng"]].map(([k,v])=>`<div class="dline"><span>${k}</span>${esc(v)}</div>`).join("")}<div class="dactions"><button class="secondary" id="edit">Sửa phiếu</button><button class="danger" id="remove">Xóa phiếu</button></div>`;$("#detail").showModal();$("#close").onclick=()=>$("#detail").close();$("#edit").onclick=()=>edit(id);$("#remove").onclick=async()=>{if(confirm("Xóa phiếu khỏi điện thoại?")){await del(id);$("#detail").close();say("Đã xóa phiếu");render()}}}
async function edit(id){let j=await get(id);$("#detail").close();photos=[...(j.photos||[])];videos=[...(j.videos||[])];audios=[...(j.audios||[])];parts=(j.parts||[]).map(p=>({...p}));for(let k of ["customer","phone","customerAddress","serviceAddress","device","manufacturer","model","fault","received","deadline","duration","priority","status","price","paid","warrantyMonths","repairDetails","customerOpinion"]){const el=$("#"+k),v=j[k]??"";if(el.tagName==="SELECT"&&v&&! [...el.options].some(o=>o.value===v)){const opt=document.createElement("option");opt.value=v;opt.textContent=v+" (đã lưu)";el.add(opt)}el.value=v;}renderTechnicians(j.technician||"");$("#id").value=id;showPhotos();renderMediaPreviews();renderParts();$("#formHeading").textContent="Chỉnh sửa phiếu";$("#save").textContent="Cập nhật phiếu";page("form")}
$(".filters").onclick=e=>{let b=e.target.closest("[data-filter]");if(!b)return;filter=b.dataset.filter;$$("[data-filter]").forEach(x=>x.classList.toggle("selected",x===b));render()};$("#search").oninput=render;
async function exportBackup(){
  try{
    const jobs=await all(),catalog=await allCatalog(),technicians=getTechnicians();
    const payload={app:"REPAIR_AI_OFFLINE",version:4,exportedAt:new Date().toISOString(),technicians,jobs,catalog,
      integrity:{jobCount:jobs.length,catalogCount:catalog.length,technicianCount:technicians.length}};
    const json=JSON.stringify(payload,null,2);
    const blob=new Blob([json],{type:"application/json;charset=utf-8"});
    const url=URL.createObjectURL(blob),a=document.createElement("a");
    a.href=url;a.download=`FixTrack_Backup_${today()}.json`;
    a.style.display="none";document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),5000);
    say(`Đã tạo bản sao lưu: ${jobs.length} phiếu, ${catalog.length} linh kiện`);
  }catch(err){console.error("Backup export failed:",err);say("Sao lưu thất bại. Hãy thử lại và kiểm tra dung lượng thiết bị.");}
}
function validateBackup(x){
  if(!x||x.app!=="REPAIR_AI_OFFLINE"||!Array.isArray(x.jobs))throw new Error("Sai định dạng hoặc thiếu danh sách phiếu");
  if(x.jobs.some(j=>!j||typeof j!=="object"||typeof j.id!=="string"||!j.id.trim()))throw new Error("Phiếu thiếu mã định danh");
  const ids=x.jobs.map(j=>j.id);if(new Set(ids).size!==ids.length)throw new Error("Mã phiếu bị trùng");
  const hasCatalog=Array.isArray(x.catalog),catalog=hasCatalog?x.catalog:[];
  if(catalog.some(c=>!c||typeof c!=="object"||typeof c.id!=="string"||!c.id.trim()))throw new Error("Linh kiện thiếu mã định danh");
  const cids=catalog.map(c=>c.id);if(new Set(cids).size!==cids.length)throw new Error("Mã linh kiện bị trùng");
  const hasTechnicians=Array.isArray(x.technicians),technicians=hasTechnicians?x.technicians.filter(n=>typeof n==="string"&&n.trim()):[];
  return {jobs:x.jobs,catalog,technicians,hasCatalog,hasTechnicians};
}
async function replaceAllData(payload){
  return new Promise((resolve,reject)=>{
    let tx;
    const stores=payload.hasCatalog?[STORE,CATALOG]:[STORE];
    try{tx=database.transaction(stores,"readwrite");}
    catch(err){reject(err);return;}
    const jobStore=tx.objectStore(STORE);
    jobStore.clear();
    for(const job of payload.jobs)jobStore.put(job);
    if(payload.hasCatalog){
      const partStore=tx.objectStore(CATALOG);
      partStore.clear();
      for(const part of payload.catalog)partStore.put(part);
    }
    tx.oncomplete=()=>resolve();
    tx.onerror=()=>reject(tx.error||new Error("Giao dịch IndexedDB thất bại"));
    tx.onabort=()=>reject(tx.error||new Error("Khôi phục đã bị hủy"));
  });
}
$("#export").onclick=exportBackup;
$("#import").onclick=async()=>{
  const f=$("#importFile").files[0];if(!f)return say("Hãy chọn file sao lưu trước");
  try{
    const raw=await f.text(),parsed=JSON.parse(raw),payload=validateBackup(parsed);
    const summary=`File: ${f.name}\nNgày sao lưu: ${parsed.exportedAt||"Không có thông tin"}\nPhiếu sửa chữa: ${payload.jobs.length}\nLinh kiện: ${payload.hasCatalog?payload.catalog.length:"Không có trong file (giữ nguyên)"}\n\nKhôi phục sẽ thay thế dữ liệu hiện tại. Bạn có muốn tiếp tục?`;
    if(!confirm(summary))return;
    await replaceAllData(payload);
    let technicianWarning="";
    if(payload.hasTechnicians){
      try{localStorage.setItem(TECHNICIANS_KEY,JSON.stringify(payload.technicians));}
      catch(err){console.warn("Technician list could not be saved:",err);technicianWarning=" (Lưu ý: danh sách kỹ thuật viên chưa cập nhật được)";}
    }
    const restoredJobs=await all(),restoredCatalog=await allCatalog();
    if(restoredJobs.length!==payload.jobs.length||(payload.hasCatalog&&restoredCatalog.length!==payload.catalog.length))throw new Error("Số lượng dữ liệu sau khôi phục không khớp");
    $("#importFile").value="";renderTechnicians();render();renderCatalog();
    say(`Khôi phục thành công: ${restoredJobs.length} phiếu, ${payload.hasCatalog?restoredCatalog.length+" linh kiện":"đã giữ nguyên danh mục linh kiện"}${technicianWarning}`);
  }catch(err){
    console.error("Backup restore failed:",err);
    say("Khôi phục thất bại: "+(err?.message||"Không đọc được file"));
  }
};
$("#clear").onclick=async()=>{if(!confirm("Xóa tất cả phiếu và ảnh trên điện thoại?"))return;for(let j of await all())await del(j.id);for(let c of await allCatalog())await delCatalog(c.id);render();renderCatalog();say("Đã xóa dữ liệu")};
async function init(){try{database=await openDB();renderTechnicians();resetCatalogForm();$("#received").value=today();$("#today");if(navigator.storage?.persist)navigator.storage.persist().catch(()=>{});if("serviceWorker"in navigator&&location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").catch(()=>{});render()}catch(e){console.error(e);alert("Trình duyệt không hỗ trợ IndexedDB. Hãy dùng Chrome hoặc Safari bản mới.")}}init();