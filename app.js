const DB="repair-ai-local",STORE="jobs";let database,filter="all",photos=[],videos=[],audios=[],parts=[];
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const today=()=>{let d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`};
const date=s=>s?new Date(s+"T12:00:00").toLocaleDateString("vi-VN"):"Chưa đặt";
const cash=n=>new Intl.NumberFormat("vi-VN",{style:"currency",currency:"VND",maximumFractionDigits:0}).format(Number(n||0));
const code=()=>"RP"+Date.now().toString(36).toUpperCase()+Math.random().toString(36).slice(2,5).toUpperCase();
const validCoords=(lat,lng)=>Number.isFinite(Number(lat))&&Number.isFinite(Number(lng))&&Math.abs(Number(lat))<=90&&Math.abs(Number(lng))<=180;
function setLocation(lat,lng,source="map"){if(!validCoords(lat,lng)){say("Tọa độ không hợp lệ");return}$("#locationLat").value=Number(lat).toFixed(6);$("#locationLng").value=Number(lng).toFixed(6);$("#locationHelp").textContent=`Đã chọn vị trí (${Number(lat).toFixed(6)}, ${Number(lng).toFixed(6)}) · ${source==="gps"?"GPS":"Bản đồ / nhập tay"}.`;if(window.fixTrackMap?.marker){window.fixTrackMap.marker.setLatLng([Number(lat),Number(lng)]);window.fixTrackMap.map.setView([Number(lat),Number(lng)],16)}}
function readLocation(){const lat=$("#locationLat").value.trim(),lng=$("#locationLng").value.trim();return lat!==""&&lng!==""&&validCoords(lat,lng)?{lat:Number(lat),lng:Number(lng),updatedAt:Date.now()}:null}
function updateLocationHelp(){const x=readLocation();$("#locationHelp").textContent=x?`Đã có tọa độ: ${x.lat.toFixed(6)}, ${x.lng.toFixed(6)}.`:"Chưa lưu vị trí. Bạn có thể lấy GPS hoặc chọn một điểm trên bản đồ."}
const labels={new:"Mới tiếp nhận",working:"Đang sửa",waiting:"Chờ linh kiện",done:"Đã sửa xong",returned:"Đã trả khách"};
function openDB(){return new Promise((ok,no)=>{let r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore(STORE,{keyPath:"id"});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
function store(mode="readonly"){return database.transaction(STORE,mode).objectStore(STORE)}
function all(){return new Promise((ok,no)=>{let r=store().getAll();r.onsuccess=()=>ok(r.result||[]);r.onerror=()=>no(r.error)})}
function get(id){return new Promise((ok,no)=>{let r=store().get(id);r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
function put(x){return new Promise((ok,no)=>{let r=store("readwrite").put(x);r.onsuccess=ok;r.onerror=()=>no(r.error)})}
function del(id){return new Promise((ok,no)=>{let r=store("readwrite").delete(id);r.onsuccess=ok;r.onerror=()=>no(r.error)})}
function say(s){let t=$("#toast");t.textContent=s;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2200)}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function late(j){return j.deadline&&j.deadline<today()&&!["done","returned"].includes(j.status)}

function shareText(j){const rows=[`PHIẾU SỬA CHỮA - FIXTRACK`,`Mã phiếu: ${j.id}`,`Khách hàng: ${j.customer||"—"}`,`Số điện thoại: ${j.phone||"—"}`,`Địa chỉ: ${j.serviceAddress||j.customerAddress||"—"}`,`Thiết bị: ${[j.device,j.manufacturer,j.model].filter(Boolean).join(" - ")||"—"}`,`Tình trạng: ${j.fault||"—"}`,`Ngày nhận: ${date(j.received)}`,`Hẹn trả: ${date(j.deadline)}`,`Trạng thái: ${labels[j.status]||j.status||"—"}`,`Chi tiết sửa chữa: ${j.repairDetails||j.notes||"—"}`,`Tổng chi phí: ${cash(j.price)}`,`Đã thu: ${cash(j.paid)}`,`Còn lại: ${cash(Math.max(0,Number(j.price||0)-Number(j.paid||0)))}`,`Bảo hành: ${Number(j.warrantyMonths||0)} tháng`];if(j.location&&validCoords(j.location.lat,j.location.lng))rows.push(`Vị trí Google Maps: https://www.google.com/maps?q=${Number(j.location.lat)},${Number(j.location.lng)}`);rows.push("— Gửi từ FixTrack");return rows.join("\n")}
function pdfHtml(j){const rows=[["Mã phiếu",j.id],["Khách hàng",j.customer],["Số điện thoại",j.phone||"—"],["Địa chỉ khách hàng",j.customerAddress||"—"],["Địa chỉ sửa chữa",j.serviceAddress||"—"],["Thiết bị",j.device||"—"],["Hãng sản xuất",j.manufacturer||"—"],["Model",j.model||"—"],["Tình trạng ban đầu",j.fault||"—"],["Ngày tiếp nhận",date(j.received)],["Ngày hẹn trả",date(j.deadline)],["Mức ưu tiên",j.priority==="urgent"?"Gấp":j.priority==="high"?"Cao":"Bình thường"],["Trạng thái",labels[j.status]||j.status||"—"],["Thời gian sửa",(j.duration||0)+" giờ"],["Chi tiết sửa chữa",j.repairDetails||j.notes||"—"],["Tổng chi phí",cash(j.price)],["Đã thanh toán",cash(j.paid)],["Còn phải thu",cash(Math.max(0,Number(j.price||0)-Number(j.paid||0)))],["Bảo hành",Number(j.warrantyMonths||0)+" tháng"]];const parts=(j.parts||[]).map((x,i)=>`<tr><td>${i+1}</td><td>${esc(x.name||"Linh kiện")}</td><td>${esc(x.code||"—")}</td><td>${Number(x.qty)||0}</td><td>${cash(x.unitPrice)}</td><td>${cash((Number(x.qty)||0)*(Number(x.unitPrice)||0))}</td></tr>`).join("");const map=j.location&&validCoords(j.location.lat,j.location.lng)?`<p><b>Vị trí khách hàng:</b> <a href="https://www.google.com/maps?q=${Number(j.location.lat)},${Number(j.location.lng)}">Mở Google Maps</a></p>`:"";return `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Phieu_${esc(j.id)}</title><style>@page{size:A4;margin:16mm}*{box-sizing:border-box}body{font:13px Arial,sans-serif;color:#172033;line-height:1.45}h1{font-size:22px;text-align:center;margin:0 0 4px}h2{font-size:15px;margin:20px 0 8px;border-bottom:1px solid #bbb;padding-bottom:5px}.sub{text-align:center;color:#555;margin-bottom:20px}.info{width:100%;border-collapse:collapse}.info td{padding:7px 8px;border:1px solid #ddd;vertical-align:top}.info td:first-child{width:32%;font-weight:bold;background:#f5f6f8}.parts{width:100%;border-collapse:collapse;font-size:11px}.parts th,.parts td{border:1px solid #ccc;padding:6px;text-align:left}.parts th{background:#f1f3f5}.sign{display:flex;justify-content:space-between;margin-top:42px;text-align:center}.sign div{width:42%}.muted{color:#666;font-size:11px;margin-top:25px}@media print{button{display:none}}</style></head><body><h1>PHIẾU SỬA CHỮA</h1><div class="sub">FIXTRACK · Mã phiếu: ${esc(j.id)}</div><table class="info">${rows.map(([k,v])=>`<tr><td>${esc(k)}</td><td>${esc(v??"—")}</td></tr>`).join("")}</table>${parts?`<h2>LINH KIỆN SỬ DỤNG</h2><table class="parts"><thead><tr><th>STT</th><th>Tên linh kiện</th><th>Mã</th><th>SL</th><th>Đơn giá</th><th>Thành tiền</th></tr></thead><tbody>${parts}</tbody></table>`:""}${map}<div class="sign"><div><b>Khách hàng</b><br><br><br>(Ký và ghi rõ họ tên)</div><div><b>Kỹ thuật viên</b><br><br><br>(Ký và ghi rõ họ tên)</div></div><p class="muted">Phiếu được xuất từ FixTrack. Ngày xuất: ${new Date().toLocaleString("vi-VN")}</p><script>window.onload=()=>setTimeout(()=>window.print(),350)<\/script></body></html>`}
function exportTicketPDF(j){
  if(!j){say("Không tìm thấy phiếu");return}
  if(typeof window.print!=="function"){
    say("Trình duyệt này không hỗ trợ in. Hãy mở FixTrack bằng Chrome.");
    return;
  }
  let root,style;
  try{
    // In ngay trên trang hiện tại; không dùng popup, about:blank hay iframe srcdoc.
    const parsed=new DOMParser().parseFromString(pdfHtml(j),"text/html");
    parsed.querySelectorAll("script").forEach(x=>x.remove());
    root=document.createElement("section");
    root.id="fx-print-root";
    root.innerHTML=parsed.body.innerHTML;
    style=document.createElement("style");
    style.id="fx-print-style";
    style.textContent=`
      #fx-print-root{display:none}
      @page{size:A4;margin:14mm}
      @media print{
        html,body{background:#fff!important;margin:0!important;padding:0!important}
        body.fx-printing>*:not(#fx-print-root){display:none!important}
        body.fx-printing>#fx-print-root{display:block!important;position:static!important;width:100%!important;margin:0!important;padding:0!important;background:#fff!important;color:#172033!important;font:13px Arial,sans-serif!important;line-height:1.45!important}
        #fx-print-root h1{font-size:22px;text-align:center;margin:0 0 4px}
        #fx-print-root h2{font-size:15px;margin:20px 0 8px;border-bottom:1px solid #bbb;padding-bottom:5px}
        #fx-print-root .sub{text-align:center;color:#555;margin-bottom:20px}
        #fx-print-root .info,#fx-print-root .parts{width:100%;border-collapse:collapse}
        #fx-print-root .info td{padding:7px 8px;border:1px solid #ddd;vertical-align:top}
        #fx-print-root .info td:first-child{width:32%;font-weight:bold;background:#f5f6f8}
        #fx-print-root .parts{font-size:11px}
        #fx-print-root .parts th,#fx-print-root .parts td{border:1px solid #ccc;padding:6px;text-align:left}
        #fx-print-root .parts th{background:#f1f3f5}
        #fx-print-root .sign{display:flex;justify-content:space-between;margin-top:42px;text-align:center;break-inside:avoid}
        #fx-print-root .sign div{width:42%}
        #fx-print-root .muted{color:#666;font-size:11px;margin-top:25px}
        #fx-print-root a{color:#172033;text-decoration:none}
      }
    `;
    document.head.appendChild(style);
    document.body.appendChild(root);
    document.body.classList.add("fx-printing");
    const cleanup=()=>{
      document.body.classList.remove("fx-printing");
      root?.remove();style?.remove();
      window.removeEventListener("afterprint",cleanup);
    };
    window.addEventListener("afterprint",cleanup,{once:true});
    // Gọi print đồng bộ từ thao tác chạm của người dùng để Android không chặn.
    window.print();
    say("Đã mở chức năng in. Chọn Lưu dưới dạng PDF để lưu phiếu.");
  }catch(err){
    document.body.classList.remove("fx-printing");
    root?.remove();style?.remove();
    say("Không mở được chức năng in. Hãy thử mở bằng Chrome.");
  }
}
async function shareTicket(id){const j=await get(id);if(!j)return say("Không tìm thấy phiếu");const text=shareText(j);try{if(navigator.share){await navigator.share({title:`Phiếu sửa chữa ${j.id}`,text});say("Đã mở bảng chia sẻ. Hãy chọn Zalo để gửi.");return}if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(text);say("Đã sao chép nội dung phiếu. Mở Zalo để dán gửi.");return}throw new Error("share-unavailable")}catch(err){if(err?.name==="AbortError")return;try{const area=document.createElement("textarea");area.value=text;area.style.position="fixed";area.style.opacity="0";document.body.appendChild(area);area.select();const ok=document.execCommand("copy");area.remove();if(ok){say("Đã sao chép nội dung phiếu. Mở Zalo để dán gửi.");return}}catch(e){}say("Không thể mở chia sẻ hoặc sao chép trên thiết bị này.")}}
function sorted(a){return [...a].sort((x,y)=>(late(x)?0:1)-(late(y)?0:1)||({working:0,new:1,waiting:2,done:3,returned:4}[x.status]-{working:0,new:1,waiting:2,done:3,returned:4}[y.status])||({urgent:0,high:1,normal:2}[x.priority]-{urgent:0,high:1,normal:2}[y.priority])||(x.deadline||"9999").localeCompare(y.deadline||"9999"))}
function card(j){return `<article class="job" data-open="${j.id}"><div class="thumb">${j.photos?.[0]?`<img src="${j.photos[0]}">`:"▧"}</div><div class="info"><div class="topline"><b>${esc([j.device,j.manufacturer,j.model].filter(Boolean).join(" · "))}</b><span class="status ${late(j)?"late":j.status}">${late(j)?"Quá hạn":labels[j.status]}</span></div><div class="meta">${esc(j.customer)} · ${esc(j.phone||"Chưa có SĐT")}<br>Hẹn trả: ${date(j.deadline)} · ${j.id}</div><div class="foot"><span>${cash(j.price)} · Thu ${cash(j.paid)}</span><span>${j.priority==="urgent"?"GẤP":j.priority==="high"?"ƯU TIÊN":""}</span></div></div></article>`}
async function render(){let a=await all(),active=a.filter(j=>j.status!=="returned"),price=a.reduce((s,j)=>s+ +j.price,0),paid=a.reduce((s,j)=>s+ +j.paid,0);
$("#total").textContent=a.length;$("#working").textContent=a.filter(j=>j.status==="working").length;$("#waiting").textContent=a.filter(j=>j.status==="waiting").length;$("#late").textContent=a.filter(late).length;
$("#sumPrice").textContent=cash(price);$("#sumPaid").textContent=cash(paid);$("#sumDue").textContent=cash(Math.max(0,price-paid));
$("#priorityList").innerHTML=active.length?sorted(active).slice(0,5).map(card).join(""):'<div class="empty"><b>Chưa có phiếu sửa chữa</b>Tạo phiếu đầu tiên để bắt đầu.</div>';
let q=($("#search")?.value||"").toLowerCase().trim(),arr=sorted(a).filter(j=>(filter==="all"||j.status===filter)&&(!q||[j.id,j.customer,j.phone,j.customerAddress,j.serviceAddress,j.device,j.manufacturer,j.model,j.fault,j.repairDetails,j.notes].join(" ").toLowerCase().includes(q)));
$("#jobsList").innerHTML=arr.length?arr.map(card).join(""):'<div class="empty">Không tìm thấy phiếu.</div>';
$("#rPrice").textContent=cash(price);$("#rPaid").textContent=cash(paid);$("#rDue").textContent=cash(Math.max(0,price-paid));$("#rReturned").textContent=a.filter(j=>j.status==="returned").length;
let debts=sorted(a.filter(j=>+j.price>+j.paid));$("#debts").innerHTML=debts.length?debts.map(card).join(""):'<div class="empty">Không có công nợ.</div>';$("#count").textContent=`${a.length} phiếu đang lưu trên điện thoại.`;$$("[data-open]").forEach(e=>e.onclick=()=>detail(e.dataset.open))}
function page(name){$$(".view").forEach(x=>x.classList.toggle("active",x.id===name));$$(".nav").forEach(x=>x.classList.toggle("active",x.dataset.page===name));window.scrollTo(0,0);render()}
$$("[data-page]").forEach(b=>b.onclick=()=>{if(b.dataset.page==="form")reset();page(b.dataset.page)});
function reset(){photos=[];videos=[];audios=[];parts=[];$("#jobForm").reset();$("#locationLat").value="";$("#locationLng").value="";$("#locationHelp").textContent="Chưa lưu vị trí. Bạn có thể lấy GPS hoặc chọn một điểm trên bản đồ.";$("#mapPicker").hidden=true;if(window.fixTrackMap){window.fixTrackMap.map.remove();window.fixTrackMap=null;}$("#id").value="";$("#received").value=today();$("#preview").innerHTML="";renderMediaPreviews();renderParts();if($("#photoHelp"))$("#photoHelp").textContent="Ảnh sẽ hiện ở đây trước khi lưu phiếu." ;$("#formHeading").textContent="Tạo phiếu sửa chữa";$("#save").textContent="Lưu phiếu"}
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
function renderParts(){
  const list=$("#partsList"); if(!list)return;
  list.innerHTML=parts.map((p,i)=>`<div class="part-row" data-part-row="${i}"><div class="part-grid"><div class="part-wide"><label>Tên linh kiện</label><input data-part="name" data-i="${i}" value="${esc(p.name||"")}" placeholder="Ví dụ: IC nguồn, bơm xả..."></div><div><label>Mã linh kiện</label><input data-part="code" data-i="${i}" value="${esc(p.code||"")}" placeholder="Mã / OEM"></div><div><label>Số lượng</label><input data-part="qty" data-i="${i}" type="number" min="0" step="1" value="${Number(p.qty??1)}"></div><div><label>Đơn giá (VNĐ)</label><input data-part="unitPrice" data-i="${i}" type="number" min="0" step="1000" value="${Number(p.unitPrice||0)}"></div><div><label>Thành tiền</label><output>${cash((Number(p.qty)||0)*(Number(p.unitPrice)||0))}</output></div><div><label>Tình trạng linh kiện</label><select data-part="condition" data-i="${i}"><option value="new" ${p.condition!=="used"?"selected":""}>Mới</option><option value="used" ${p.condition==="used"?"selected":""}>Đã qua sử dụng</option></select></div><div class="part-wide"><label>Địa chỉ mua linh kiện</label><input data-part="purchaseAddress" data-i="${i}" value="${esc(p.purchaseAddress||"")}" placeholder="Tên cửa hàng, địa chỉ, khu vực hoặc đường dẫn nơi mua..."></div><div class="part-wide"><label>Ghi chú</label><input data-part="note" data-i="${i}" value="${esc(p.note||"")}" placeholder="Hãng, thông số, nhà cung cấp..."></div></div><button type="button" class="danger part-remove" data-remove-part="${i}">Xóa linh kiện</button></div>`).join("");
  $("#partsTotal").textContent=cash(parts.reduce((sum,p)=>sum+(Number(p.qty)||0)*(Number(p.unitPrice)||0),0));
}
$("#addPart").onclick=()=>{parts.push({name:"",code:"",qty:1,unitPrice:0,condition:"new",purchaseAddress:"",note:""});renderParts()};
$("#partsList").oninput=e=>{const el=e.target.closest("[data-part]");if(!el)return;const i=Number(el.dataset.i),key=el.dataset.part;parts[i][key]=key==="qty"||key==="unitPrice"?Number(el.value)||0:el.value;const row=el.closest(".part-row");const output=row.querySelector("output");output.textContent=cash((Number(parts[i].qty)||0)*(Number(parts[i].unitPrice)||0));$("#partsTotal").textContent=cash(parts.reduce((sum,p)=>sum+(Number(p.qty)||0)*(Number(p.unitPrice)||0),0));};
$("#partsList").onclick=e=>{const b=e.target.closest("[data-remove-part]");if(!b)return;parts.splice(Number(b.dataset.removePart),1);renderParts()};
// Định vị khách hàng: GPS và chọn điểm trực tiếp trên bản đồ OpenStreetMap.
$("#getLocation").onclick=()=>{if(!navigator.geolocation)return say("Trình duyệt không hỗ trợ GPS");say("Đang xác định vị trí...");navigator.geolocation.getCurrentPosition(pos=>{setLocation(pos.coords.latitude,pos.coords.longitude,"gps");say("Đã lấy vị trí GPS")},err=>{const msg=err.code===1?"Bạn chưa cấp quyền vị trí cho trình duyệt":err.code===2?"Không xác định được vị trí. Hãy bật GPS": "Lấy vị trí quá lâu. Hãy thử lại";say(msg)},{enableHighAccuracy:true,timeout:20000,maximumAge:0})};
$("#locationLat").onchange=updateLocationHelp;$("#locationLng").onchange=updateLocationHelp;
$("#clearLocation").onclick=()=>{$("#locationLat").value="";$("#locationLng").value="";updateLocationHelp();if(window.fixTrackMap?.marker){window.fixTrackMap.map.removeLayer(window.fixTrackMap.marker);window.fixTrackMap.marker=null}};
$("#closeMap").onclick=()=>{$("#mapPicker").hidden=true};
function loadLeaflet(){return new Promise((resolve,reject)=>{if(window.L)return resolve();if(window._fixTrackLeafletLoading){window._fixTrackLeafletLoading.then(resolve,reject);return}window._fixTrackLeafletLoading=new Promise((ok,no)=>{if(!document.querySelector('link[data-leaflet]')){const css=document.createElement("link");css.rel="stylesheet";css.href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";css.dataset.leaflet="1";document.head.appendChild(css)}const script=document.createElement("script");script.src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";script.onload=()=>ok();script.onerror=()=>no(new Error("Không tải được thư viện bản đồ"));document.head.appendChild(script)});window._fixTrackLeafletLoading.then(resolve,reject)})}
$("#chooseLocation").onclick=async()=>{const panel=$("#mapPicker");panel.hidden=false;try{await loadLeaflet();let saved=readLocation(),center=saved?[saved.lat,saved.lng]:[17.47,106.60];if(!window.fixTrackMap){const map=L.map("customerMap").setView(center,saved?16:12);L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(map);let marker=saved?L.marker(center).addTo(map):null;window.fixTrackMap={map,marker};map.on("click",e=>{const {lat,lng}=e.latlng;setLocation(lat,lng,"map");if(window.fixTrackMap.marker)window.fixTrackMap.marker.setLatLng(e.latlng);else window.fixTrackMap.marker=L.marker(e.latlng).addTo(map);say("Đã chọn vị trí trên bản đồ")})}else{const m=window.fixTrackMap.map;if(saved){m.setView([saved.lat,saved.lng],16);if(window.fixTrackMap.marker)window.fixTrackMap.marker.setLatLng([saved.lat,saved.lng]);else window.fixTrackMap.marker=L.marker([saved.lat,saved.lng]).addTo(m)}}setTimeout(()=>window.fixTrackMap?.map.invalidateSize(),150)}catch(err){console.error(err);say("Không tải được bản đồ. Hãy kiểm tra Internet hoặc nhập tọa độ thủ công.")}};
$("#jobForm").onsubmit=async e=>{e.preventDefault();let id=$("#id").value||code(),old=$("#id").value?await get(id):null,price=+$("#price").value||0,paid=+$("#paid").value||0;if(paid>price&&price&&!confirm("Đã thu cao hơn giá sửa. Vẫn lưu?"))return;let j={id,customer:$("#customer").value.trim(),phone:$("#phone").value.trim(),customerAddress:$("#customerAddress").value.trim(),serviceAddress:$("#serviceAddress").value.trim(),location:readLocation(),device:$("#device").value.trim(),manufacturer:$("#manufacturer").value.trim(),model:$("#model").value.trim(),fault:$("#fault").value.trim(),received:$("#received").value,deadline:$("#deadline").value,duration:+$("#duration").value||0,priority:$("#priority").value,status:$("#status").value,price,paid,warrantyMonths:+$("#warrantyMonths").value||0,repairDetails:$("#repairDetails").value.trim(),notes:$("#repairDetails").value.trim(),parts:parts.map(p=>({...p,qty:Number(p.qty)||0,unitPrice:Number(p.unitPrice)||0})),partsTotal:parts.reduce((sum,p)=>sum+(Number(p.qty)||0)*(Number(p.unitPrice)||0),0),photos,videos,audios,createdAt:old?.createdAt||Date.now(),updatedAt:Date.now()};try{await put(j);reset();say("Đã lưu phiếu "+id);page("jobs")}catch(err){console.error(err);say("Không lưu được. Có thể bộ nhớ đã đầy.")}};
async function detail(id){let j=await get(id);if(!j)return;$("#detailBody").innerHTML=`${j.location&&validCoords(j.location.lat,j.location.lng)?`<section class="detail-location"><h4>Vị trí khách hàng</h4><p class="muted">${Number(j.location.lat).toFixed(6)}, ${Number(j.location.lng).toFixed(6)}</p><div class="dactions"><a class="secondary map-link" href="https://www.google.com/maps?q=${Number(j.location.lat)},${Number(j.location.lng)}" target="_blank" rel="noopener">Mở Google Maps</a><a class="primary map-link" href="https://www.google.com/maps/dir/?api=1&destination=${Number(j.location.lat)},${Number(j.location.lng)}" target="_blank" rel="noopener">Chỉ đường</a></div></section>`:`<p class="muted">Phiếu này chưa lưu tọa độ khách hàng.</p>`}<div class="dphotos">${(j.photos||[]).map((x,i)=>`<a href="${x}" download="REPAIR_${j.id}_anh_${i+1}.jpg"><img src="${x}" alt="Ảnh ${i+1}"></a>`).join("")}</div><h4>Video</h4><div class="dmedia">${mediaMarkup(j.videos||[],"video")||"Chưa có video."}</div><h4>Âm thanh</h4><div class="dmedia">${mediaMarkup(j.audios||[],"audio")||"Chưa có âm thanh."}</div>${(j.parts||[]).length?`<h4>Chi tiết linh kiện (theo dõi riêng)</h4>${(j.parts||[]).map((p,i)=>`<div class="dline"><span>${i+1}. ${esc(p.name||"Linh kiện")}</span>${esc(p.code||"—")} · SL ${Number(p.qty)||0} · ${cash((Number(p.qty)||0)*(Number(p.unitPrice)||0))}<br>Tình trạng: ${p.condition==="used"?"Đã qua sử dụng":"Mới"}${p.purchaseAddress?`<br>Địa chỉ mua: ${esc(p.purchaseAddress)}`:""}${p.note?`<br>Ghi chú: ${esc(p.note)}`:""}</div>`).join("")}<div class="parts-total"><span>Tổng tiền linh kiện riêng</span><strong>${cash((j.parts||[]).reduce((sum,p)=>sum+(Number(p.qty)||0)*(Number(p.unitPrice)||0),0))}</strong></div>`:"<h4>Chi tiết linh kiện</h4><p class=\"muted\">Chưa ghi nhận linh kiện.</p>"}${[["Mã phiếu",j.id],["Khách hàng",j.customer],["Điện thoại",j.phone||"—"],["Địa chỉ nhà khách hàng",j.customerAddress||"—"],["Địa chỉ nơi sửa chữa",j.serviceAddress||"Trùng địa chỉ nhà khách hàng / chưa cung cấp"],["Thiết bị",j.device||"—"],["Hãng sản xuất",j.manufacturer||"—"],["Model",j.model||"—"],["Tình trạng ban đầu",j.fault||"—"],["Ngày nhận / ngày trả",date(j.received)+" / "+date(j.deadline)],["Mức ưu tiên",j.priority==="urgent"?"Gấp":j.priority==="high"?"Cao":"Bình thường"],["Thời gian sửa",(j.duration||0)+" giờ"],["Trạng thái",labels[j.status]],["Chi tiết sửa chữa",j.repairDetails||j.notes||"—"],["Tổng chi phí / đã thu",cash(j.price)+" / "+cash(j.paid)],["Thời hạn bảo hành",(j.warrantyMonths||0)+" tháng"]].map(([k,v])=>`<div class="dline"><span>${k}</span>${esc(v)}</div>`).join("")}<div class="dactions"><button class="primary" id="shareZalo">Chia sẻ Zalo</button><button class="secondary" id="exportPDF">Xuất PDF</button><button class="secondary" id="edit">Sửa phiếu</button><button class="danger" id="remove">Xóa phiếu</button></div>`;$("#detail").showModal();$("#close").onclick=()=>$("#detail").close();$("#shareZalo").onclick=()=>shareTicket(id);$("#exportPDF").onclick=()=>exportTicketPDF(j);$("#edit").onclick=()=>edit(id);$("#remove").onclick=async()=>{if(confirm("Xóa phiếu khỏi điện thoại?")){await del(id);$("#detail").close();say("Đã xóa phiếu");render()}}}
async function edit(id){let j=await get(id);$("#detail").close();photos=[...(j.photos||[])];videos=[...(j.videos||[])];audios=[...(j.audios||[])];parts=(j.parts||[]).map(p=>({...p}));for(let k of ["customer","phone","customerAddress","serviceAddress","device","manufacturer","model","fault","received","deadline","duration","priority","status","price","paid","warrantyMonths","repairDetails"]){const el=$("#"+k),v=j[k]??"";if(el.tagName==="SELECT"&&v&&! [...el.options].some(o=>o.value===v)){const opt=document.createElement("option");opt.value=v;opt.textContent=v+" (đã lưu)";el.add(opt)}el.value=v;}$("#id").value=id;$("#locationLat").value=j.location&&validCoords(j.location.lat,j.location.lng)?j.location.lat:"";$("#locationLng").value=j.location&&validCoords(j.location.lat,j.location.lng)?j.location.lng:"";updateLocationHelp();$("#mapPicker").hidden=true;if(window.fixTrackMap){window.fixTrackMap.map.remove();window.fixTrackMap=null;}showPhotos();renderMediaPreviews();renderParts();$("#formHeading").textContent="Chỉnh sửa phiếu";$("#save").textContent="Cập nhật phiếu";page("form")}
$(".filters").onclick=e=>{let b=e.target.closest("[data-filter]");if(!b)return;filter=b.dataset.filter;$$("[data-filter]").forEach(x=>x.classList.toggle("selected",x===b));render()};$("#search").oninput=render;
$("#export").onclick=async()=>{let blob=new Blob([JSON.stringify({app:"REPAIR_AI_OFFLINE",version:1,exportedAt:new Date().toISOString(),jobs:await all()},null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=`REPAIR_AI_Backup_${today()}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1200);say("Đã tạo file sao lưu")};
$("#import").onclick=async()=>{let f=$("#importFile").files[0];if(!f)return say("Hãy chọn file sao lưu");if(!confirm("Khôi phục sẽ thay thế toàn bộ dữ liệu hiện tại. Tiếp tục?"))return;try{let x=JSON.parse(await f.text());if(x.app!=="REPAIR_AI_OFFLINE"||!Array.isArray(x.jobs))throw 0;for(let j of await all())await del(j.id);for(let j of x.jobs)await put(j);$("#importFile").value="";render();say("Đã khôi phục "+x.jobs.length+" phiếu")}catch{say("File sao lưu không hợp lệ")}};
$("#clear").onclick=async()=>{if(!confirm("Xóa tất cả phiếu và ảnh trên điện thoại?"))return;for(let j of await all())await del(j.id);render();say("Đã xóa dữ liệu")};
async function init(){try{database=await openDB();$("#received").value=today();$("#today");if(navigator.storage?.persist)navigator.storage.persist().catch(()=>{});if("serviceWorker"in navigator&&location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").catch(()=>{});render()}catch(e){console.error(e);alert("Trình duyệt không hỗ trợ IndexedDB. Hãy dùng Chrome hoặc Safari bản mới.")}}init();