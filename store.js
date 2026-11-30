/* Pedidos por WhatsApp: la persona revisa y envía el mensaje desde WhatsApp. */
(() => {
"use strict";
const mount = document.getElementById("vemProductosMount");
if (!mount) return;
const destination = String(window.VEM_ORDER_WHATSAPP || "").replace(/\D/g,"");
const apiBase = String(window.VEM_STORE_API || "").replace(/\/$/,"");
const money = n => new Intl.NumberFormat("es-AR",{style:"currency",currency:"ARS",maximumFractionDigits:0}).format(n);
const preview = document.createElement("div");
preview.className = "shop-photo-preview";
const heading = document.createElement("div");
heading.className = "shop-photo-preview-head";
const headingTitle = document.createElement("h3");
headingTitle.textContent = "Elegí algo rico para hoy";
const headingNote = document.createElement("p");
headingNote.textContent = "Precios publicados el 29 de noviembre de 2026, sujetos a confirmación. Consultá disponibilidad por WhatsApp."
heading.append(headingTitle,headingNote);
const grid = document.createElement("div");
grid.className = "shop-preview-grid";
preview.append(heading,grid);
mount.append(preview);
const live = document.createElement("div");
live.className = "shop-live-products";
mount.append(live);
const dialog = document.createElement("dialog");
dialog.className = "shop-order-dialog";
dialog.setAttribute("aria-labelledby","vem-order-title");
dialog.innerHTML = '<div class="shop-order-top"><h2 id="vem-order-title">Tu pedido</h2><button type="button" class="shop-order-close" aria-label="Cerrar">×</button></div><p class="shop-order-welcome">Gracias por elegirnos 😊❤️, dejame tu número de teléfono así te contesto.</p>'+
'<div class="shop-order-choice"><img id="vem-order-preview" alt="Foto del producto elegido"><div><strong id="vem-order-selected"></strong><p id="vem-order-price">Consultá precio y disponibilidad</p></div></div>'+
'<form id="vem-order-form">'+
'<label for="vem-order-name">Tu nombre (opcional)</label><input id="vem-order-name" name="nombre" type="text" autocomplete="name" maxlength="80" placeholder="¿Cómo te llamás?">'+
'<label for="vem-order-phone">Tu número de WhatsApp</label><input id="vem-order-phone" name="telefono" type="tel" inputmode="tel" autocomplete="tel" maxlength="24" required placeholder="Ej.: 2494 123456">'+
'<p class="shop-order-help">Incluí el código de área para que podamos responderte.</p>'+
'<label for="vem-order-qty">Cantidad</label><input id="vem-order-qty" name="cantidad" type="number" min="1" max="20" value="1" required>'+
'<label for="vem-order-delivery">¿Cómo lo querés recibir?</label><select id="vem-order-delivery" name="entrega"><option value="A coordinar">A coordinar</option><option value="Retiro">Retiro</option><option value="Envío">Envío</option></select>'+
'<label for="vem-order-notes">Aclaración (opcional)</label><textarea id="vem-order-notes" name="aclaracion" rows="2" maxlength="240" placeholder="Por ejemplo, para qué día lo necesitás"></textarea>'+
'<p class="shop-order-notice">Al tocar Enviar por WhatsApp se abrirá el chat del comercio con el pedido preparado. Tocá Enviar dentro de WhatsApp para que se entregue.</p>'+
'<p id="vem-order-error" role="alert" class="shop-order-error" hidden></p>'+
'<button type="submit" class="shop-order-submit">Enviar por WhatsApp</button></form>';
document.body.append(dialog);
const form = dialog.querySelector("#vem-order-form");
const errorBox = dialog.querySelector("#vem-order-error");
const qtyInput=dialog.querySelector('#vem-order-qty');
const qtyLabel=dialog.querySelector('label[for="vem-order-qty"]');
let cartMode=false;
const cartKey='vem_carrito_v1';
const loadCart=()=>{try{const data=JSON.parse(localStorage.getItem(cartKey)||'[]');return Array.isArray(data)?data.filter(x=>x&&typeof x.code==='string'&&x.code.length<=80&&Number.isInteger(x.qty)&&x.qty>=1&&x.qty<=20).slice(0,30):[]}catch{return []}};
let cart=loadCart();
const saveCart=()=>{try{localStorage.setItem(cartKey,JSON.stringify(cart))}catch{}refreshCart()};
const cartButton=document.createElement('button');cartButton.type='button';cartButton.className='primary';cartButton.id='vemCartButton';cartButton.style.margin='10px 0';
const cartStatus=document.createElement('p');cartStatus.className='muted';cartStatus.setAttribute('role','status');cartStatus.style.margin='4px 0 10px';
const cartList=document.createElement('div');cartList.id='vemCartList';cartList.hidden=true;dialog.querySelector('.shop-order-choice').after(cartList);
const addButton=document.createElement('button');addButton.type='button';addButton.className='secondary';addButton.textContent='Agregar al carrito';qtyInput.after(addButton);
function refreshCart(){const n=cart.reduce((a,x)=>a+x.qty,0);cartButton.textContent='Mi carrito ('+n+')';cartButton.disabled=!n;cartStatus.textContent=n?'Podés reunir varios productos y enviarlos juntos por WhatsApp.':'';}
function updateTotal(){const total=cart.reduce((n,x)=>{const p=catalog.find(y=>y.code===x.code);return n+(p?.price||0)*x.qty},0);return {total,unknown:cart.some(x=>!catalog.find(y=>y.code===x.code)?.price)}}
function renderCart(){cartList.replaceChildren();for(const item of cart){const p=catalog.find(x=>x.code===item.code);const row=document.createElement('div');row.className='vem-cart-row';const label=document.createElement('div');const name=document.createElement('strong');name.textContent=p?.name||'Producto no disponible en el catálogo actual';const cost=document.createElement('small');cost.textContent=p?.price?money(p.price*item.qty)+' · precio orientativo':'Consultar precio';label.append(name,cost);const controls=document.createElement('div');controls.className='vem-cart-controls';const minus=document.createElement('button');minus.type='button';minus.textContent='−';minus.setAttribute('aria-label','Quitar una unidad de '+name.textContent);minus.onclick=()=>{item.qty--;cart=cart.filter(x=>x.qty>0);saveCart();renderCart()};const count=document.createElement('span');count.textContent=String(item.qty);const plus=document.createElement('button');plus.type='button';plus.textContent='+';plus.disabled=item.qty>=20;plus.setAttribute('aria-label','Agregar una unidad de '+name.textContent);plus.onclick=()=>{item.qty++;saveCart();renderCart()};controls.append(minus,count,plus);row.append(label,controls);cartList.append(row)}const summary=document.createElement('p');summary.className='muted';const t=updateTotal();summary.textContent=cart.length?'Subtotal orientativo: '+money(t.total)+(t.unknown?' + productos a consultar':''):'Tu carrito está vacío.';cartList.append(summary);if(cart.length){const clear=document.createElement('button');clear.type='button';clear.className='secondary';clear.textContent='Vaciar carrito';clear.onclick=()=>{if(confirm('¿Querés vaciar el carrito?')){cart=[];saveCart();renderCart()}};cartList.append(clear)}form.querySelector('[type=submit]').disabled=!cart.length||cart.some(x=>!catalog.some(p=>p.code===x.code));}
function openCart(){cartMode=true;chosen=null;form.reset();errorBox.hidden=true;dialog.querySelector('#vem-order-title').textContent='Mi carrito';dialog.querySelector('.shop-order-choice').hidden=true;cartList.hidden=false;qtyInput.hidden=true;qtyInput.required=false;qtyInput.disabled=true;qtyLabel.hidden=true;addButton.hidden=true;renderCart();if(!dialog.open)dialog.showModal()}
cartButton.onclick=openCart;
addButton.onclick=()=>{if(!chosen)return;const qty=Number(qtyInput.value);if(!Number.isInteger(qty)||qty<1||qty>20){errorBox.textContent='Elegí entre 1 y 20 unidades.';errorBox.hidden=false;return}const existing=cart.find(x=>x.code===chosen.code);if(existing&&existing.qty+qty>20){errorBox.textContent='El máximo es 20 unidades por producto.';errorBox.hidden=false;return}if(!existing&&cart.length>=30){errorBox.textContent='El carrito admite hasta 30 productos distintos.';errorBox.hidden=false;return}if(existing)existing.qty+=qty;else cart.push({code:chosen.code,qty});saveCart();dialog.close();cartStatus.textContent='Agregaste '+chosen.name+' al carrito.'};
let chosen = null;
function openOrder(product) {
 chosen = product;
 cartMode=false;cartList.hidden=true;dialog.querySelector('.shop-order-choice').hidden=false;qtyInput.hidden=false;qtyInput.required=true;qtyInput.disabled=false;qtyLabel.hidden=false;addButton.hidden=false;form.querySelector('[type=submit]').disabled=false;dialog.querySelector('#vem-order-title').textContent='Tu pedido';
 form.reset();
 errorBox.hidden = true;
 errorBox.textContent = "";
 dialog.querySelector("#vem-order-selected").textContent = product.name;
 const orderImg=dialog.querySelector("#vem-order-preview");orderImg.hidden=false;orderImg.onerror=()=>{orderImg.hidden=true};orderImg.src=product.photo;
 dialog.querySelector("#vem-order-price").textContent = product.price ? (product.live?"Precio actualizado: ":"Precio de referencia: ")+money(product.price) : "Consultá precio y disponibilidad";
 if (typeof dialog.showModal === "function") dialog.showModal();
 else dialog.setAttribute("open","");
}
dialog.querySelector(".shop-order-close").addEventListener("click",() => dialog.close());
dialog.addEventListener("click",e => {if(e.target===dialog)dialog.close();});
function addTile(container,product) {
 const button = document.createElement("button");
 button.type = "button";
 button.className = "shop-preview-tile";
 button.setAttribute("aria-label","Consultar "+product.name+" por WhatsApp");
 const photo = document.createElement("img");
 photo.className = "shop-preview-image";
 photo.onerror=()=>{if(product.live){const fallback=baseCatalog.find(p=>p.code===product.code)?.photo;if(fallback&&photo.src!==fallback){photo.src=fallback;return}}photo.onerror=null;photo.removeAttribute("src");photo.alt="Foto pendiente";photo.classList.add("shop-photo-missing")};
 photo.src = product.photo;
 photo.alt = "Fotografía de "+product.name;
 photo.loading = product.index && product.index<=4 ? "eager" : "lazy";
 photo.decoding = "async";
 const caption = document.createElement("span");
 caption.className = "shop-preview-caption";
 caption.textContent = product.name;
 const hint = document.createElement("span");
 hint.className = "shop-preview-action";
 hint.textContent = "Consultar por WhatsApp";
 const detail=document.createElement("span");detail.className="shop-product-detail";detail.textContent=[product.unit,product.description].filter(Boolean).join(" · ");
 const price=document.createElement("strong");price.className="shop-card-price";price.textContent=product.price?money(product.price):"Consultar precio";
 button.append(photo,caption,detail,price,hint);
 button.addEventListener("click",() => openOrder(product));
 container.append(button);
}
// Catálogo basado en publicaciones del comercio; precios sujetos a confirmación.
const baseCatalog=[["ensalada-mixta","Ensalada mixta simple","Ensaladas y frutas","Unidad","Solo verduras crudas",5000,"producto-01.jpg"],["frutas","Ensalada de frutas","Ensaladas y frutas","Vaso","Frutas variadas",4000,"producto-03.jpg"],["arrollado-acelga","Arrollado de acelga","Arrollados","Unidad","Relleno de paleta y queso. No contiene harina, según la publicación.",7000,"producto-05.jpg"],["morron","Mix de morrones picados","Verduras cortadas","400 g","Morrón rojo y verde picado",4500,"producto-07.jpg"],["ensalada-completa","Ensalada completa","Ensaladas y frutas","Unidad","Variedades; consultá ingredientes y precio",null,"producto-02.jpg"],["espinaca","Espinaca lavada y cortada","Verduras cortadas","Atado","Lavada y cortada",2000,"historia-1985.jpg"],["horno","Verduras para horno","Mix de verduras","1,2 kg","Papa, batata, zapallitos, berenjena, zapallo, morrones, cebolla y zanahoria",6000,"historia-1984.jpg"],["arrollado-zanahoria","Arrollado de zanahoria","Arrollados","Unidad","Relleno de tomate, queso, huevo y choclo. No contiene harina, según la publicación.",7000,"historia-1983.jpg"],["arrollado-zapallitos","Arrollado de zapallitos","Arrollados","Unidad","Relleno de paleta y queso. No contiene harina, según la publicación.",7000,"historia-1980.jpg"],["arrollado-papa","Arrollado de papa","Arrollados","Unidad","Relleno de paleta y queso. No contiene harina, según la publicación.",7000,"historia-1979.jpg"],["tuco","Verduras para tuco","Mix de verduras","Bandeja","Cebolla, morrones, zanahoria y verdeo",4500,"historia-1978.jpg"],["cebolla","Cebolla picada","Verduras cortadas","400 g","Cebolla picada",2700,"historia-1977.jpg"],["batata","Batata en cubos","Verduras cortadas","1 kg","Batata cortada en cubos",5000,"producto-13.jpg"],["zapallo","Zapallo en cubos","Verduras cortadas","1 kg","Zapallo cortado en cubos",5000,"producto-13.jpg"],["mila-zapallo","Milanesas de zapallo","Milanesas vegetales","10 unidades","Bandeja de 10 milanesas",5500,"historia-1974.jpg"],["mila-berenjena","Milanesas de berenjena","Milanesas vegetales","10 unidades","Bandeja de 10 milanesas",4500,"producto-14.jpg"],["mix-zucchini","Mix de zucchini y berenjena","Mix de verduras","1 kg","Zucchini, berenjena, zapallitos, morrón rojo y cebolla morada",4500,"historia-1972.jpg"],["mix-zanahoria","Mix de zapallitos y zanahoria","Mix de verduras","1 kg","Cebolla, morrones, zanahoria y zapallitos",4300,"historia-1971.jpg"],["mix-brocoli","Mix de zapallo y brócoli","Mix de verduras","1 kg","Zapallo, brócoli, zanahoria y cebolla morada",5500,"historia-1970.jpg"],["mix-cebollas","Mix de cebollas","Mix de verduras","1 kg","Cebolla blanca, cebolla morada y verdeo",5000,"producto-16.jpg"],["mix-zapallitos","Mix de zapallitos","Mix de verduras","1 kg","Zapallitos, morrón rojo y cebolla morada",4300,"producto-15.jpg"],["torre","Torre de fiambre","Especialidades","Unidad","Torre de fiambre",14000,"historia-1968.jpg"]].map(([code,name,category,unit,description,price,photo],i)=>({code,name,category,unit,description,price,photo:new URL('./assets/'+photo,document.baseURI).href,index:i+1}));
let catalog=baseCatalog.slice();
const filters=document.createElement('div');filters.className='shop-filters';
const search=document.createElement('input');search.type='search';search.placeholder='Buscar productos…';search.setAttribute('aria-label','Buscar productos');
const categories=document.createElement('div');categories.className='shop-categories';
let category='Todos';
const normalize=v=>String(v||'').trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function render(){grid.replaceChildren();const query=normalize(search.value.trim());const visible=catalog.filter(p=>(category==='Todos'||p.category===category)&&normalize(p.name+' '+p.description).includes(query));visible.forEach(p=>addTile(grid,p));if(!visible.length){const p=document.createElement('p');p.textContent='No encontramos productos con esa búsqueda.';grid.append(p)}}
['Todos',...new Set(catalog.map(p=>p.category))].forEach(c=>{const b=document.createElement('button');b.type='button';b.textContent=c;b.setAttribute('aria-pressed',String(c===category));b.onclick=()=>{category=c;categories.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));render()};categories.append(b)});
search.addEventListener('input',render);filters.append(search,categories);preview.insertBefore(filters,grid);preview.insertBefore(cartButton,grid);preview.insertBefore(cartStatus,grid);refreshCart();render();
window.vemOpenProduct=code=>{const p=catalog.find(x=>x.code===code);if(p)openOrder(p)};
form.addEventListener("submit",e => {
 e.preventDefault();
 if((!cartMode&&!chosen)||!form.reportValidity()) return;
 const fd = new FormData(form);
 const name = String(fd.get("nombre")||"").trim();
 const phone = String(fd.get("telefono")||"").trim();
 const digits = phone.replace(/\D/g,"");
 const qty = cartMode?1:Number(fd.get("cantidad"));
 if(digits.length<8 || digits.length>15) {
  errorBox.textContent="Escribí un número de WhatsApp válido, con código de área.";
  errorBox.hidden=false;
  return;
 }
 if(!Number.isInteger(qty) || qty<1 || qty>20 || destination.length<10 || destination.length>15) {
  errorBox.textContent="No se pudo preparar el pedido. Revisá la cantidad o contactá con el comercio.";
  errorBox.hidden=false;
  return;
 }
 const delivery = String(fd.get("entrega")||"A coordinar");
 const notes = String(fd.get("aclaracion")||"").trim();
 const entries=cartMode?cart.map(x=>({product:catalog.find(p=>p.code===x.code),qty:x.qty})):[{product:catalog.find(p=>p.code===chosen.code),qty}];
 if(!entries.length||entries.some(x=>!x.product)){errorBox.textContent='Revisá los productos del carrito antes de enviar.';errorBox.hidden=false;return}
 const lines=["Hola, quiero hacer un pedido de Ver en Mi.",""];
 let total=0,unknown=false;
 for(const {product,qty} of entries){lines.push(qty+" × "+product.name+(product.unit?" ("+product.unit+")":""));if(product.price){total+=product.price*qty;lines.push("  "+money(product.price*qty)+" (referencia)")}else{unknown=true;lines.push("  Consultar precio")}}
 lines.push("Subtotal orientativo: "+money(total)+(unknown?" + productos a consultar":""));
 if(name)lines.push("Nombre: "+name);
 lines.push("Mi WhatsApp: "+phone,"Entrega: "+delivery);
 if(notes)lines.push("Aclaración: "+notes);
 lines.push("","¿Me confirmás disponibilidad y precio final? ¡Gracias!");
 dialog.close();
 window.location.assign("https://wa.me/"+destination+"?text="+encodeURIComponent(lines.join("\n")));
});
async function loadPublished() {
 if(!apiBase) return;
 try{
  const response=await fetch(apiBase+"/api/menu",{cache:"no-store"});
  if(!response.ok) return;
  const data=await response.json();
  const products=Array.isArray(data.products) ? data.products.filter(p=>p&&typeof p.name==="string"&&p.name.trim()&&typeof p.photo_url==="string"&&/^https:\/\//.test(p.photo_url)&&Number.isSafeInteger(p.price_ars)&&p.price_ars>0) : [];
  const updates=new Map();
  for(const p of products){const key=normalize(p.name);if(!updates.has(key))updates.set(key,p)}
  catalog=baseCatalog.map(p=>{const current=updates.get(normalize(p.name));if(!current)return p;
   updates.delete(normalize(p.name));return {...p,price:current.price_ars,photo:current.photo_url,live:true};
  });
  for(const p of updates.values()){
   catalog.push({name:p.name.trim(),code:"CAT-"+String(p.id||"").slice(0,36),category:"Otros productos",description:typeof p.description==='string'?p.description:'',photo:p.photo_url,price:p.price_ars,live:true});
  }
  live.replaceChildren();
  headingNote.textContent=catalog.some(p=>p.live)?"Precios del comercio cuando están publicados; los demás son de referencia del 29/11/2026. Confirmá disponibilidad por WhatsApp.":"Precios de referencia del 29/11/2026, sujetos a confirmación. Consultá disponibilidad por WhatsApp.";
  if(catalog.some(p=>p.category==="Otros productos")&&!Array.from(categories.children).some(b=>b.textContent==="Otros productos")){
   const b=document.createElement("button");b.type="button";b.textContent="Otros productos";b.setAttribute("aria-pressed","false");b.onclick=()=>{category=b.textContent;categories.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));render()};categories.append(b)
  }
  if(category==="Otros productos"&&!catalog.some(p=>p.category===category)){category="Todos";categories.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",String(x.textContent===category)))}
  render();refreshCart();if(cartMode&&dialog.open)renderCart();
 }catch(_){ /* La galería con fotografías sigue funcionando sin conexión al catálogo. */ }
}
loadPublished();
window.addEventListener("online",loadPublished);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)loadPublished();});
})();
