const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const money = n => "₹" + Number(n).toLocaleString("en-IN");
const categoryData = [
 ["Men's Wear","👔","#eaf0ff"],["Women's Wear","👗","#fff0f5"],["Footwear","👟","#fff1e7"],["Bags","👜","#f3edff"],["Watches","⌚","#eaf7f0"],["Accessories","🕶️","#fff5df"]
];
let cart = JSON.parse(localStorage.getItem("qs-fashion-cart") || "[]");
let wishlist = JSON.parse(localStorage.getItem("qs-fashion-wishlist") || "[]");
let currentFilter = "all", searchTerm = "", visibleCount = 8, language = "en", currentCheckoutPrescription = null;
const save = () => { localStorage.setItem("qs-fashion-cart",JSON.stringify(cart)); localStorage.setItem("qs-fashion-wishlist",JSON.stringify(wishlist)); updateCounts(); };
const toast = msg => { const t=$("#toast"); t.textContent=msg; t.classList.add("show"); clearTimeout(toast.timer); toast.timer=setTimeout(()=>t.classList.remove("show"),2300); };
function updateCounts(){ $("#cartCount").textContent=cart.reduce((a,x)=>a+x.qty,0); $("#wishCount").textContent=wishlist.length; $("#cartPanelCount").textContent=`(${cart.reduce((a,x)=>a+x.qty,0)})`; }
function renderCategories(){
 $("#categoryGrid").innerHTML=categoryData.map(([name,emoji,bg])=>`<button class="category-card" data-category="${name}"><span class="category-visual" style="background:${bg}">${emoji}</span><b>${name}</b><small>${PRODUCTS.filter(p=>p.category===name).length} products</small></button>`).join("");
 $("#searchCategory").innerHTML='<option value="all">All categories</option>'+categoryData.map(([n])=>`<option>${n}</option>`).join("");
 $$$(".category-card").forEach(b=>b.addEventListener("click",()=>setFilter(b.dataset.category)));
}
function filteredProducts(){
 let list=PRODUCTS.filter(p=>{
  const matchCat=currentFilter==="all"||p.category===currentFilter;
  const q=searchTerm.toLocaleLowerCase();
  const matchText=!q||[p.name,p.hi,p.category,p.description].join(" ").toLocaleLowerCase().includes(q);
  const select=$("#searchCategory").value;
  return matchCat&&matchText&&(select==="all"||p.category===select);
 });
 const sort=$("#sortSelect").value;
 if(sort==="price-low")list.sort((a,b)=>a.price-b.price);
 if(sort==="price-high")list.sort((a,b)=>b.price-a.price);
 if(sort==="rating")list.sort((a,b)=>b.rating-a.rating);
 return list;
}
function renderProducts(){
 const list=filteredProducts(), shown=list.slice(0,visibleCount);
 $("#productGrid").innerHTML=shown.map(p=>`<article class="product-card">
 <div class="product-image-wrap" data-view="${p.id}"><img src="${p.image}" alt="${p.name}" loading="lazy" onerror="this.src='https://placehold.co/600x500/f2f3f7/7a8190?text=Quick+Shopping'"><span class="product-tag">${p.tag}</span><button class="wish-heart ${wishlist.includes(p.id)?"active":""}" data-wish="${p.id}" aria-label="Add to wishlist">${wishlist.includes(p.id)?"♥":"♡"}</button></div>
 <div class="product-info"><span class="product-category">${p.category}</span><h3>${language==="hi"?p.hi:p.name}</h3><div class="rating">★ ${p.rating} <span>(${p.reviews} reviews)</span></div><div class="product-bottom"><div><span class="price">${money(p.price)}</span><span class="old-price">${money(p.old)}</span></div><button class="add-btn" data-add="${p.id}" aria-label="Add ${p.name} to cart"><span class="add-icon">+</span><span class="add-label">Add to Cart</span></button></div></div></article>`).join("");
 $("#emptyState").hidden=shown.length>0;
 $("#loadMore").style.display=list.length>visibleCount?"inline-flex":"none";
 $$$("#productGrid [data-add]").forEach(b=>b.addEventListener("click",e=>{e.stopPropagation();openQuickView(+b.dataset.add)}));
 $$$("#productGrid [data-wish]").forEach(b=>b.addEventListener("click",e=>{e.stopPropagation();toggleWish(+b.dataset.wish)}));
 $$$("#productGrid [data-view]").forEach(el=>el.addEventListener("click",()=>openQuickView(+el.dataset.view)));
}
function setFilter(f){currentFilter=f;visibleCount=8;$$$(".filter-chip").forEach(b=>b.classList.toggle("active",b.dataset.filter===f));renderProducts();$("#products").scrollIntoView({behavior:"smooth"});}
function addToCart(id,size=""){const p=PRODUCTS.find(x=>x.id===id);if(!p)return;const found=cart.find(x=>x.id===id&&(x.size||"")===size);found?found.qty++:cart.push({id,qty:1,size});save();renderCart();toast("Added to your cart");}
function toggleWish(id){wishlist=wishlist.includes(id)?wishlist.filter(x=>x!==id):[...wishlist,id];save();renderProducts();renderWishlist();toast(wishlist.includes(id)?"Saved to wishlist":"Removed from wishlist");}
function panel(which){closeOverlays();$("#overlay").classList.add("open");$("#"+which).classList.add("open");}
function closeOverlays(){ $$$(".side-panel,.modal").forEach(x=>x.classList.remove("open"));$("#overlay").classList.remove("open");}
function renderCart(){
 const host=$("#cartItems");
 if(!cart.length){host.innerHTML='<div class="empty-cart"><span>🛍️</span><h3>Your cart is waiting</h3><p>Add a few things you love.</p></div>';$("#cartFooter").innerHTML="";return;}
 host.innerHTML=cart.map(item=>{const p=PRODUCTS.find(x=>x.id===item.id);return `<div class="cart-line"><img src="${p.image}" alt=""><div><h4>${p.name}</h4><strong>${money(p.price)}</strong>${item.size?`<small>Size: ${item.size}</small>`:""}<div class="qty-control"><button data-qty="${p.id}" data-change="-1">−</button><span>${item.qty}</span><button data-qty="${p.id}" data-change="1">+</button></div></div><button class="remove-item" data-remove="${p.id}" aria-label="Remove">×</button></div>`}).join("");
 const subtotal=cart.reduce((s,x)=>s+PRODUCTS.find(p=>p.id===x.id).price*x.qty,0);
 $("#cartFooter").innerHTML=`<div class="subtotal-row"><span>Subtotal</span><b>${money(subtotal)}</b></div><div class="subtotal-row"><span>Delivery</span><b>${subtotal>=499?"FREE":money(49)}</b></div><p>Shipping and taxes are calculated at checkout.</p><button class="btn btn-primary full-width" id="checkoutBtn">Continue to checkout →</button>`;
 $$$("[data-qty]").forEach(b=>b.addEventListener("click",()=>changeQty(+b.dataset.qty,+b.dataset.change)));
 $$$("[data-remove]").forEach(b=>b.addEventListener("click",()=>{cart=cart.filter(x=>x.id!==+b.dataset.remove);save();renderCart()}));
 $("#checkoutBtn").addEventListener("click",openCheckout);
}
function changeQty(id,delta){const item=cart.find(x=>x.id===id);if(!item)return;item.qty+=delta;if(item.qty<=0)cart=cart.filter(x=>x.id!==id);save();renderCart();}
function renderWishlist(){const host=$("#wishlistItems");host.innerHTML=wishlist.length?wishlist.map(id=>{const p=PRODUCTS.find(x=>x.id===id);return `<div class="cart-line"><img src="${p.image}" alt=""><div><h4>${p.name}</h4><strong>${money(p.price)}</strong><div class="qty-control"><button data-wish-add="${p.id}">Add to cart</button></div></div><button class="remove-item" data-wish-remove="${p.id}">×</button></div>`}).join(""):'<div class="empty-cart"><span>♡</span><h3>No saved products yet</h3><p>Tap the heart on a product to save it here.</p></div>';
 $$$("[data-wish-add]").forEach(b=>b.addEventListener("click",()=>openQuickView(+b.dataset.wishAdd)));
 $$$("[data-wish-remove]").forEach(b=>b.addEventListener("click",()=>toggleWish(+b.dataset.wishRemove)));
}
function openQuickView(id){
 const p=PRODUCTS.find(x=>x.id===id);
 const sizeHtml=p.sizes?'<label for="productSize"><b>Select size</b></label><select id="productSize" required><option value="">Choose a size</option>'+p.sizes.map(s=>'<option value="'+s+'">'+s+'</option>').join("")+'</select>':"";
 $("#quickViewContent").innerHTML='<div class="quick-view"><img src="'+p.image+'" alt="'+p.name+'"><div><span class="product-category">'+p.category+'</span><h2>'+(language==="hi"?p.hi:p.name)+'</h2><div class="rating">★ '+p.rating+' <span>('+p.reviews+' reviews)</span></div><div class="price">'+money(p.price)+' <span class="old-price">'+money(p.old)+'</span></div><p>'+p.description+'</p>'+sizeHtml+'<button class="btn btn-primary" id="quickAdd">Add to cart →</button></div></div>';
 $("#quickAdd").addEventListener("click",()=>{const size=p.sizes?$("#productSize").value:"";if(p.sizes&&!size){toast("Please select a size");return;}addToCart(id,size);closeOverlays();});
 openModal("quickViewModal");
}
function openModal(id){closeOverlays();$("#overlay").classList.add("open");$("#"+id).classList.add("open");}
function openCheckout(){
 if(!cart.length){toast("Your cart is empty");return;}
 const subtotal=cart.reduce((s,x)=>s+PRODUCTS.find(p=>p.id===x.id).price*x.qty,0);
 $("#checkoutSummary").innerHTML=`<div class="subtotal-row"><span>${cart.reduce((a,x)=>a+x.qty,0)} items</span><b>${money(subtotal+(subtotal>=499?0:49))}</b></div>`;
 $("#prescriptionArea").innerHTML="";
 openModal("checkoutModal");
}
$("#checkoutForm").addEventListener("submit",e=>{e.preventDefault();const orderNo="QS"+Date.now().toString().slice(-7);closeOverlays();cart=[];save();renderCart();e.target.reset();toast(`Demo order ${orderNo} placed successfully!`);});
$("#accountForm").addEventListener("submit",e=>{e.preventDefault();closeOverlays();toast("Demo sign-in form submitted. Connect authentication for real accounts.");e.target.reset();});
$$("#searchForm").addEventListener("submit",e=>{e.preventDefault();searchTerm=$("#searchInput").value.trim();$("#searchSuggestions").hidden=true;currentFilter="all";visibleCount=PRODUCTS.length;$(".filter-chip").forEach(b=>b.classList.toggle("active",b.dataset.filter==="all"));renderProducts();$("#products").scrollIntoView({behavior:"smooth"});});
function renderSearchSuggestions(){
 const host=$("#searchSuggestions"), q=$("#searchInput").value.trim().toLocaleLowerCase();
 if(!q){host.hidden=true;host.innerHTML="";return;}
 const matches=PRODUCTS.filter(p=>[p.name,p.hi,p.category].join(" ").toLocaleLowerCase().includes(q)).slice(0,5);
 host.innerHTML=matches.length?matches.map(p=>`<button type="button" role="option" data-suggest="${p.id}"><img src="${p.image}" alt=""><span><b>${language==="hi"?p.hi:p.name}</b><small>${p.category} · ${money(p.price)}</small></span><span>↗</span></button>`).join(""):'<p class="suggest-empty">No matching styles found</p>';
 host.hidden=false;
 host.querySelectorAll("[data-suggest]").forEach(b=>b.addEventListener("click",()=>{const p=PRODUCTS.find(x=>x.id===+b.dataset.suggest);$("#searchInput").value=language==="hi"?p.hi:p.name;searchTerm=$("#searchInput").value;host.hidden=true;currentFilter="all";visibleCount=PRODUCTS.length;renderProducts();$("#products").scrollIntoView({behavior:"smooth"});}));
}
$("#searchInput").addEventListener("input",()=>{searchTerm=$("#searchInput").value.trim();visibleCount=PRODUCTS.length;renderProducts();renderSearchSuggestions();});
$("#searchCategory").addEventListener("change",renderProducts);
$("#sortSelect").addEventListener("change",renderProducts);
$("#filterRow").addEventListener("click",e=>{const b=e.target.closest("[data-filter]");if(b)setFilter(b.dataset.filter);});
$("#loadMore").addEventListener("click",()=>{visibleCount+=8;renderProducts();});
$("#clearSearch").addEventListener("click",()=>{$("#searchInput").value="";$("#searchCategory").value="all";searchTerm="";setFilter("all");});
$("#cartBtn").addEventListener("click",()=>{renderCart();panel("cartPanel")});
$("#wishlistBtn").addEventListener("click",()=>{renderWishlist();panel("wishlistPanel")});
$("#accountBtn").addEventListener("click",()=>openModal("accountModal"));
$("#overlay").addEventListener("click",closeOverlays);
$$$("[data-close]").forEach(b=>b.addEventListener("click",closeOverlays));
$("#mobileMenu").addEventListener("click",()=>$("#categoryNav").classList.toggle("mobile-open"));
$ $$("[data-category-link]").forEach(a=>a.addEventListener("click",()=>setFilter(a.dataset.categoryLink)));
$("#mobileCartBtn").addEventListener("click",()=>{renderCart();panel("cartPanel")});
$("#mobileWishlistBtn").addEventListener("click",()=>{renderWishlist();panel("wishlistPanel")});
$("#mobileSearchBtn").addEventListener("click",()=>{$("#searchInput").focus();window.scrollTo({top:0,behavior:"smooth"})});
document.addEventListener("click",e=>{if(!e.target.closest("#searchForm"))$("#searchSuggestions").hidden=true;});
$("#newsletterForm").addEventListener("submit",e=>{e.preventDefault();$("#newsletterMessage").textContent="Thanks for subscribing! (Demo only)";e.target.reset();});
$$("#languageToggle").addEventListener("click",()=>{language=language==="en"?"hi":"en";$("#languageToggle").textContent=language==="en"?"हिंदी":"English";$$("[data-en]").forEach(el=>el.textContent=el.dataset[language]);$("#searchInput").placeholder=language==="en"?"Search for products, brands and more...":"उत्पाद, ब्रांड और बहुत कुछ खोजें...";renderProducts();});

/* Virtual mannequin studio — visual outfit preview */
(()=>{
 const topItems=PRODUCTS.filter(p=>p.category==="Men's Wear"||p.category==="Women's Wear").filter(p=>/shirt|t-shirt|top|dress|jacket|sweater|polo/i.test(p.name));
 const bottomItems=PRODUCTS.filter(p=>/jeans|trouser/i.test(p.name));
 const shoeItems=PRODUCTS.filter(p=>p.category==="Footwear");
 const fillSelect=(id,items,placeholder)=>{const el=$("#"+id);el.innerHTML='<option value="">'+placeholder+'</option>'+items.map(p=>'<option value="'+p.id+'">'+p.name+' · '+money(p.price)+'</option>').join("");};
 fillSelect("tryonTop",topItems,"Choose a top or dress");
 fillSelect("tryonBottom",bottomItems,"Choose bottoms");
 fillSelect("tryonShoes",shoeItems,"Choose footwear");
 const selected={top:null,bottom:null,shoes:null};
 const colorFor=p=>{const colors=["#287bff","#e66b86","#d6a34d","#526b57","#7656c8","#263b59","#b56e48"];return colors[(p.id*3)%colors.length];};
 const updateOutfit=()=>{
  selected.top=topItems.find(p=>p.id===+$("#tryonTop").value)||null;
  selected.bottom=bottomItems.find(p=>p.id===+$("#tryonBottom").value)||null;
  selected.shoes=shoeItems.find(p=>p.id===+$("#tryonShoes").value)||null;
  $("#mannequinTop").style.fill=selected.top?colorFor(selected.top):"#287bff";
  $("#mannequinBottom").style.fill=selected.bottom?colorFor(selected.bottom):"#263b59";
  $("#mannequinShoes").style.fill=selected.shoes?colorFor(selected.shoes):"#14213d";
  const labels=[selected.top,selected.bottom,selected.shoes].filter(Boolean).map(p=>p.name);
  $("#tryonSelected").textContent=labels.length?labels.join(" · "):"Select items to create your look.";
  $("#tryonCaption").textContent=labels.length?labels.join("  •  "):"Your outfit will appear here";
 };
 ["tryonTop","tryonBottom","tryonShoes"].forEach(id=>$("#"+id).addEventListener("change",updateOutfit));
 $$("[data-mannequin]").forEach(b=>b.addEventListener("click",()=>{
  $$("[data-mannequin]").forEach(x=>x.classList.toggle("active",x===b));
  $("#mannequinScene").dataset.mannequin=b.dataset.mannequin;
 }));
 $$("[data-angle]").forEach(b=>b.addEventListener("click",()=>{
  $$("[data-angle]").forEach(x=>x.classList.toggle("active",x===b));
  const angle=b.dataset.angle,scene=$("#mannequinScene");
  scene.dataset.angle=angle;
  $("#tryonAngleLabel").textContent=angle.toUpperCase()+" VIEW";
 }));
 $("#walkToggle").addEventListener("click",()=>{
  const scene=$("#mannequinScene"),active=scene.classList.toggle("walking");
  $("#walkToggle").textContent=active?"Ⅱ Pause walk":"▶ Walk preview";
 });
 $("#tryonAdd").addEventListener("click",()=>{
  const items=Object.values(selected).filter(Boolean);
  if(!items.length){toast("Choose at least one clothing item first");return;}
  items.forEach(p=>addToCart(p.id,p.sizes?p.sizes[0]:""));
  toast(items.length+" outfit item(s) added to cart");
 });
 updateOutfit();
})();

$("#year").textContent=new Date().getFullYear();
renderCategories();renderProducts();renderCart();renderWishlist();updateCounts();