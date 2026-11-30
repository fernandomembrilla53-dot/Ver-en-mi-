/* BM Viajes NEO — interfaz, mapa público y flujo guiado de demostración.
   No usa rutas de API, ni datos personales, ni modifica la lógica de viajes. */
(()=>{
 "use strict";
 const $=id=>document.getElementById(id);
 const home=$("screen-home"),form=$("request-form"),origin=$("origin"),destination=$("destination");
 if(!home||!form||!origin||!destination)return;
 const title=$("form-title");
 if(title)title.textContent="Confirmá los detalles";
 const intro=$("intro-text");
 if(intro)intro.textContent="Probá cómo se vería un pedido. No se asigna ningún conductor real.";
 const selectPassenger=$("tab-passenger"),selectDriver=$("tab-driver");
 if(selectPassenger)selectPassenger.textContent="Pasajero";
 if(selectDriver)selectDriver.textContent="Conductor · demo";
 const route=$("street-route");
 // Convertir controles del mapa en dos acciones claras + opciones de ubicación.
 const toolbox=$("map-pick-origin")?.closest(".bm-toolbox");
 if(toolbox&&route){
  const controls=toolbox.querySelector(".bm-controls"),start=$("map-pick-origin"),end=$("map-pick-dest");
  if(controls&&start&&end){
   const heading=document.createElement("h2");heading.textContent="Marcá tu recorrido";
   const desc=document.createElement("p");desc.className="bm-instruction";
   desc.textContent="Primero marcá la partida y después el destino en el mapa.";
   const main=document.createElement("div");main.className="bm-main-location-actions";
   start.textContent="1. Marcar partida";end.textContent="2. Marcar destino";main.append(start,end);
   const scrollToMap=()=>{
    const map=document.querySelector("#screen-trip .map-panel");
    if(map)map.scrollIntoView({behavior:window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches?"auto":"smooth",block:"center"});
   };
   start.addEventListener("click",scrollToMap);
   end.addEventListener("click",scrollToMap);
   const extra=document.createElement("details");extra.className="bm-map-more";
   const summary=document.createElement("summary");summary.textContent="Usar mi ubicación (GPS)";
   extra.append(summary,controls);
   route.textContent="3. Calcular ruta por calles";
   toolbox.insertBefore(heading,route);
   toolbox.insertBefore(desc,route);
   toolbox.insertBefore(main,route);
   toolbox.insertBefore(extra,route);
  }
 }
 // Tres pasos con progreso real del formulario, sin bloquear botones existentes.
 const steps=document.createElement("ol");steps.className="bm-journey-steps";
 steps.setAttribute("aria-label","Pasos de un viaje de demostración");
 for(const label of ["Origen y destino","Tipo de viaje","Simulación"]){
  const item=document.createElement("li");item.textContent=label;steps.append(item);
 }
 const hint=document.createElement("p");hint.className="bm-field-hint";
 hint.setAttribute("role","status");hint.setAttribute("aria-live","polite");
 form.prepend(hint);form.prepend(steps);
 function update(){
  const a=origin.value.trim(),b=destination.value.trim();
  const complete=!!(a&&b&&a.toLocaleLowerCase("es-AR")!==b.toLocaleLowerCase("es-AR"));
  const current=complete?1:0;
  for(const [i,item] of [...steps.children].entries()){
   item.dataset.current=String(i===current);item.dataset.complete=String(i<current);
  }
  hint.textContent=!a&&!b?"Elegí dónde te buscamos y adónde querés ir.":!a?"Primero elegí tu punto de partida.":!b?"Ahora indicá el destino.":!complete?"La partida y el destino deben ser diferentes.":"Elegí la modalidad, revisá el precio ilustrativo y simulá el pedido.";
 }
 origin.addEventListener("input",update);destination.addEventListener("input",update);
 $("swap")?.addEventListener("click",()=>queueMicrotask(update));update();
 for(const choice of home.querySelectorAll("[data-neo-kind]")){
  choice.addEventListener("click",()=>{
   const kind=choice.dataset.neoKind;
   const button=document.querySelector('.svc[data-type="'+kind+'"]');
   if(button)button.click();
  });
 }
 // El mapa de inicio solo muestra el centro público de Ayacucho. No solicita GPS.
 const homeMap=$("home-map");
 if(homeMap&&window.L){
  try{
   const m=L.map(homeMap,{
    zoomControl:false,attributionControl:true,
    dragging:false,touchZoom:false,doubleClickZoom:false,
    scrollWheelZoom:false,boxZoom:false,keyboard:false,zoomSnap:1
   }).setView([-37.1515,-58.4859],14);
   L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{
    minZoom:11,maxZoom:18,
    attribution:'&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>'
   }).addTo(m);
   homeMap.classList.add("neo-map-ready");
   window.addEventListener("resize",()=>m.invalidateSize(),{passive:true});
   window.addEventListener("pageshow",()=>m.invalidateSize(),{passive:true});
   setTimeout(()=>m.invalidateSize(),150);
  }catch(e){homeMap.dataset.fallback="true";}
 }else if(homeMap){homeMap.dataset.fallback="true";}
})();
