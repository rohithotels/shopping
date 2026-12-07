const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const money = n => "₹" + Number(n).toLocaleString("en-IN");
const categoryData = [
 ["Electronics","🎧","#eeeaff"],["Fashion","👜","#fff0e8"],["Grocery","🥑","#eaf7ed"],["Medicines","💊","#e9f4ff"],
 ["Beauty","🧴","#fff0f5"],["Home & Kitchen","☕","#fff5df"],["Books & Stationery","📚","#f0edff"],["Sports","🏃","#e7f7f4"],["Toys & Baby Care","🧸","#fff0e5"]
];
let cart = JSON.parse(localStorage.getItem("qs-cart") || "[]");
let wishlist = JSON.parse(localStorage.getItem("qs-wishlist") || "[]");
let currentFilter = "all", searchTerm = "", visibleCount = 8, language = "en", currentCheckoutPrescription = null;
const save = () => { localStorage.setItem("qs-cart",JSON.stringify(cart)); localStorage.setItem("qs-wishlist",JSON.stringify(wishlist)); updateCounts(); };
const toast = msg => { const t=$("#toast"); t.textContent=msg; t.classList.add("show"); clearTimeout(toast.timer); toast.timer=setTimeout(()=>t.classList.remove("show"),2300); };
function updateCounts(){ $("#cartCount").textContent=cart.reduce((a,x)=>a+x.qty,0); $("#wishCount").textContent=wishlist.length; $("#cartPanelCount").textContent=`(${cart.reduce((a,x)=>a+x.qty,0)})`; }
function renderCategories(){
 $("#categoryGrid").innerHTML=categoryData.map(([name,emoji,bg])=>`<button class="category-card" data-category="${name}"><span class="category-visual" style="background:${bg}">${emoji}</span><b>${name}</b><small>${PRODUCTS.filter(p=>p.category===name).length} products</small></button>`).join("");
 $("#searchCategory").innerHTML='<option value="all">All categories</option>'+categoryData.map(([n])=>`<option>${n}</option>`).join("");
 $$(".category-card").forEach(b=>b.addEventListener("click",()=>setFilter(b.dataset.category)));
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
 $$("#productGrid [data-add]").forEach(b=>b.addEventListener("click",e=>{e.stopPropagation();addToCart(+b.dataset.add)}));
 $$("#productGrid [data-wish]").forEach(b=>b.addEventListener("click",e=>{e.stopPropagation();toggleWish(+b.dataset.wish)}));
 $$("#productGrid [data-view]").forEach(el=>el.addEventListener("click",()=>openQuickView(+el.dataset.view)));
}
function setFilter(f){currentFilter=f;visibleCount=8;$$(".filter-chip").forEach(b=>b.classList.toggle("active",b.dataset.filter===f));renderProducts();$("#products").scrollIntoView({behavior:"smooth"});}
function addToCart(id){const p=PRODUCTS.find(x=>x.id===id);if(!p)return;if(p.prescription){openQuickView(id);toast("A valid prescription is required for this medicine.");return;}const found=cart.find(x=>x.id===id);found?found.qty++:cart.push({id,qty:1});save();renderCart();toast("Added to your cart");}
function toggleWish(id){wishlist=wishlist.includes(id)?wishlist.filter(x=>x!==id):[...wishlist,id];save();renderProducts();renderWishlist();toast(wishlist.includes(id)?"Saved to wishlist":"Removed from wishlist");}
function panel(which){closeOverlays();$("#overlay").classList.add("open");$("#"+which).classList.add("open");}
function closeOverlays(){ $$(".side-panel,.modal").forEach(x=>x.classList.remove("open"));$("#overlay").classList.remove("open");}
function renderCart(){
 const host=$("#cartItems");
 if(!cart.length){host.innerHTML='<div class="empty-cart"><span>🛍️</span><h3>Your cart is waiting</h3><p>Add a few things you love.</p></div>';$("#cartFooter").innerHTML="";return;}
 host.innerHTML=cart.map(item=>{const p=PRODUCTS.find(x=>x.id===item.id);return `<div class="cart-line"><img src="${p.image}" alt=""><div><h4>${p.name}</h4><strong>${money(p.price)}</strong><div class="qty-control"><button data-qty="${p.id}" data-change="-1">−</button><span>${item.qty}</span><button data-qty="${p.id}" data-change="1">+</button></div></div><button class="remove-item" data-remove="${p.id}" aria-label="Remove">×</button></div>`}).join("");
 const subtotal=cart.reduce((s,x)=>s+PRODUCTS.find(p=>p.id===x.id).price*x.qty,0);
 $("#cartFooter").innerHTML=`<div class="subtotal-row"><span>Subtotal</span><b>${money(subtotal)}</b></div><div class="subtotal-row"><span>Delivery</span><b>${subtotal>=499?"FREE":money(49)}</b></div><p>Shipping and taxes are calculated at checkout.</p><button class="btn btn-primary full-width" id="checkoutBtn">Continue to checkout →</button>`;
 $$("[data-qty]").forEach(b=>b.addEventListener("click",()=>changeQty(+b.dataset.qty,+b.dataset.change)));
 $$("[data-remove]").forEach(b=>b.addEventListener("click",()=>{cart=cart.filter(x=>x.id!==+b.dataset.remove);save();renderCart()}));
 $("#checkoutBtn").addEventListener("click",openCheckout);
}
function changeQty(id,delta){const item=cart.find(x=>x.id===id);if(!item)return;item.qty+=delta;if(item.qty<=0)cart=cart.filter(x=>x.id!==id);save();renderCart();}
function renderWishlist(){const host=$("#wishlistItems");host.innerHTML=wishlist.length?wishlist.map(id=>{const p=PRODUCTS.find(x=>x.id===id);return `<div class="cart-line"><img src="${p.image}" alt=""><div><h4>${p.name}</h4><strong>${money(p.price)}</strong><div class="qty-control"><button data-wish-add="${p.id}">Add to cart</button></div></div><button class="remove-item" data-wish-remove="${p.id}">×</button></div>`}).join(""):'<div class="empty-cart"><span>♡</span><h3>No saved products yet</h3><p>Tap the heart on a product to save it here.</p></div>';
 $$("[data-wish-add]").forEach(b=>b.addEventListener("click",()=>addToCart(+b.dataset.wishAdd)));
 $$("[data-wish-remove]").forEach(b=>b.addEventListener("click",()=>toggleWish(+b.dataset.wishRemove)));
}
function openQuickView(id){const p=PRODUCTS.find(x=>x.id===id);$("#quickViewContent").innerHTML=`<div class="quick-view"><img src="${p.image}" alt="${p.name}"><div><span class="product-category">${p.category}</span><h2>${language==="hi"?p.hi:p.name}</h2><div class="rating">★ ${p.rating} <span>(${p.reviews} reviews)</span></div><div class="price">${money(p.price)} <span class="old-price">${money(p.old)}</span></div><p>${p.description}</p>${p.prescription?'<div class="prescription-box"><label><b>Prescription required</b></label><p>Upload a valid prescription at checkout. This demo does not transmit or securely store medical documents.</p></div>':''}<button class="btn btn-primary" id="quickAdd">${p.prescription?"Continue with prescription":"Add to cart"} →</button></div></div>`;
 $("#quickAdd").addEventListener("click",()=>{if(p.prescription){closeOverlays();if(!cart.some(x=>x.id===id))cart.push({id,qty:1});save();renderCart();openCheckout();}else{addToCart(id);closeOverlays();}});openModal("quickViewModal");}
function openModal(id){closeOverlays();$("#overlay").classList.add("open");$("#"+id).classList.add("open");}
function openCheckout(){
 if(!cart.length){toast("Your cart is empty");return;}
 const subtotal=cart.reduce((s,x)=>s+PRODUCTS.find(p=>p.id===x.id).price*x.qty,0);
 $("#checkoutSummary").innerHTML=`<div class="subtotal-row"><span>${cart.reduce((a,x)=>a+x.qty,0)} items</span><b>${money(subtotal+(subtotal>=499?0:49))}</b></div>`;
 const prescriptionItems=cart.filter(x=>PRODUCTS.find(p=>p.id===x.id).prescription);
 $("#prescriptionArea").innerHTML=prescriptionItems.length?`<div class="prescription-box"><label for="prescriptionFile"><b>Prescription upload required</b></label><p>Please upload a valid prescription for: ${prescriptionItems.map(x=>PRODUCTS.find(p=>p.id===x.id).name).join(", ")}.</p><input id="prescriptionFile" type="file" accept=".jpg,.jpeg,.png,.pdf" required></div>`:"";
 openModal("checkoutModal");
}
$("#checkoutForm").addEventListener("submit",e=>{e.preventDefault();const prescriptionItems=cart.filter(x=>PRODUCTS.find(p=>p.id===x.id).prescription);const file=$("#prescriptionFile");if(prescriptionItems.length&&(!file||!file.files.length)){toast("Please upload the required prescription");return;}const orderNo="QS"+Date.now().toString().slice(-7);closeOverlays();cart=[];save();renderCart();e.target.reset();toast(`Demo order ${orderNo} placed successfully!`);});
$("#accountForm").addEventListener("submit",e=>{e.preventDefault();closeOverlays();toast("Demo sign-in form submitted. Connect authentication for real accounts.");e.target.reset();});
$("#searchForm").addEventListener("submit",e=>{e.preventDefault();searchTerm=$("#searchInput").value.trim();currentFilter="all";visibleCount=PRODUCTS.length;$$(".filter-chip").forEach(b=>b.classList.toggle("active",b.dataset.filter==="all"));renderProducts();$("#products").scrollIntoView({behavior:"smooth"});});
$("#searchInput").addEventListener("input",()=>{searchTerm=$("#searchInput").value.trim();visibleCount=PRODUCTS.length;renderProducts();});
$("#searchCategory").addEventListener("change",renderProducts);
$("#sortSelect").addEventListener("change",renderProducts);
$("#filterRow").addEventListener("click",e=>{const b=e.target.closest("[data-filter]");if(b)setFilter(b.dataset.filter);});
$("#loadMore").addEventListener("click",()=>{visibleCount+=8;renderProducts();});
$("#clearSearch").addEventListener("click",()=>{$("#searchInput").value="";$("#searchCategory").value="all";searchTerm="";setFilter("all");});
$("#cartBtn").addEventListener("click",()=>{renderCart();panel("cartPanel")});
$("#wishlistBtn").addEventListener("click",()=>{renderWishlist();panel("wishlistPanel")});
$("#accountBtn").addEventListener("click",()=>openModal("accountModal"));
$("#overlay").addEventListener("click",closeOverlays);
$$("[data-close]").forEach(b=>b.addEventListener("click",closeOverlays));
$("#mobileMenu").addEventListener("click",()=>$("#categoryNav").classList.toggle("mobile-open"));
$("#newsletterForm").addEventListener("submit",e=>{e.preventDefault();$("#newsletterMessage").textContent="Thanks for subscribing! (Demo only)";e.target.reset();});
$("#languageToggle").addEventListener("click",()=>{language=language==="en"?"hi":"en";$("#languageToggle").textContent=language==="en"?"हिंदी":"English";$$("[data-en]").forEach(el=>el.textContent=el.dataset[language]);$("#searchInput").placeholder=language==="en"?"Search for products, brands and more...":"उत्पाद, ब्रांड और बहुत कुछ खोजें...";renderProducts();});
$("#year").textContent=new Date().getFullYear();
renderCategories();renderProducts();renderCart();renderWishlist();updateCounts();