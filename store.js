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
let chosen = null;
function openOrder(product) {
 chosen = product;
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
search.addEventListener('input',render);filters.append(search,categories);preview.insertBefore(filters,grid);render();
window.vemOpenProduct=code=>{const p=catalog.find(x=>x.code===code);if(p)openOrder(p)};
form.addEventListener("submit",e => {
 e.preventDefault();
 if(!chosen || !form.reportValidity()) return;
 const fd = new FormData(form);
 const name = String(fd.get("nombre")||"").trim();
 const phone = String(fd.get("telefono")||"").trim();
 const digits = phone.replace(/\D/g,"");
 const qty = Number(fd.get("cantidad"));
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
 const lines = [
  "Hola, quiero hacer un pedido de Ver en Mi.",
  "",
  "Producto: "+chosen.name+(chosen.unit?" ("+chosen.unit+")":""),
  "Cantidad: "+qty
 ];
 if(chosen.price)lines.push("Precio por unidad: "+money(chosen.price));
 // Las fotos del catálogo inicial no tienen nombres propios todavía.
 // Conservamos su enlace solo en ese caso para que puedan identificarlas.
 if(!chosen.price && chosen.code.startsWith("FOTO-"))lines.push("Foto elegida: "+chosen.photo);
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
  render();
 }catch(_){ /* La galería con fotografías sigue funcionando sin conexión al catálogo. */ }
}
loadPublished();
window.addEventListener("online",loadPublished);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)loadPublished();});
})();
