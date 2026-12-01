/* BM Viajes NEO 2.1 — recorrido guiado y mapa opcional.
   Solo presenta la demo local; no envía solicitudes ni habilita pagos. */
(()=>{
 "use strict";
 const $=id=>document.getElementById(id);
 const home=$("screen-home"),trip=$("screen-trip"),form=$("request-form");
 const origin=$("origin"),destination=$("destination"),order=$("order");
 if(!home||!trip||!form||!origin||!destination||!order)return;

 const title=$("form-title");
 if(title)title.textContent="Tu próximo recorrido";
 const intro=$("intro-text");
 if(intro)intro.textContent="Elegí dónde te buscamos, el destino y la modalidad. Todo es una simulación.";
 const driverTab=$("tab-driver");
 if(driverTab)driverTab.textContent="Conductor · demo";

 // Datos de ejemplo existentes en la demo: no buscar direcciones ni solicitar GPS en segundo plano.
 const suggestions=["Hospital Municipal","Terminal de Ómnibus","Parque Municipal","Estación de Tren"];
 const destinationField=destination.closest(".field");
 if(destinationField){
  const places=document.createElement("div");places.className="neo-places";
  places.setAttribute("aria-label","Destinos sugeridos");places.id="neo-places";
  const caption=document.createElement("span");caption.className="neo-places-label";
  caption.textContent="DESTINOS PARA PROBAR";places.append(caption);
  const chips=document.createElement("div");chips.className="neo-places-grid";places.append(chips);
  for(const place of suggestions){
   const button=document.createElement("button");button.type="button";
   button.className="neo-place-chip";button.textContent=place;
   button.setAttribute("aria-label","Elegir "+place+" como destino");
   button.addEventListener("click",()=>{
    destination.value=place;
    destination.dispatchEvent(new Event("input",{bubbles:true}));
    destinationField.scrollIntoView({block:"nearest",behavior:"auto"});
   });
   chips.append(button);
  }
  destinationField.after(places);
 }

 // Errores junto a los campos, en vez de depender de un toast transitorio.
 const formError=document.createElement("p");formError.className="neo-form-error";
 formError.id="neo-form-error";formError.setAttribute("role","alert");formError.hidden=true;
 order.before(formError);
 function clearError(){
  formError.hidden=true;formError.textContent="";
  origin.removeAttribute("aria-invalid");destination.removeAttribute("aria-invalid");
 }
 function fail(message,field,event){
  event.preventDefault();event.stopImmediatePropagation();
  formError.hidden=false;formError.textContent=message;
  field.setAttribute("aria-invalid","true");
  field.focus();
 }
 order.addEventListener("click",event=>{
  const a=origin.value.trim(),b=destination.value.trim();
  if(!a){fail("Indicá de dónde salís para continuar.",origin,event);return;}
  if(!b){fail("Elegí un destino para continuar.",destination,event);return;}
  if(a.toLocaleLowerCase("es-AR")===b.toLocaleLowerCase("es-AR")){
   fail("El origen y el destino no pueden ser el mismo lugar.",destination,event);return;
  }
  clearError();
 },{capture:true});

 // Primer objetivo: completar el formulario. El mapa y el GPS son opcionales.
 const toolbox=$("map-pick-origin")?.closest(".bm-toolbox");
 const map=trip.querySelector(".map-panel"),route=$("street-route");
 const mapToggle=document.createElement("button");mapToggle.type="button";
 mapToggle.className="neo-map-toggle";mapToggle.id="neo-map-toggle";
 mapToggle.setAttribute("aria-expanded","false");
 const mapSymbol=document.createElement("span");mapSymbol.className="neo-map-toggle-symbol";mapSymbol.textContent="⌖";mapSymbol.setAttribute("aria-hidden","true");
 const mapLabel=document.createElement("span");mapLabel.className="neo-map-toggle-label";mapLabel.textContent="Elegir puntos en el mapa";
 const mapArrow=document.createElement("span");mapArrow.className="neo-map-toggle-arrow";mapArrow.textContent="↗";mapArrow.setAttribute("aria-hidden","true");
 mapToggle.append(mapSymbol,mapLabel,mapArrow);
 const mapHint=document.createElement("p");mapHint.className="neo-map-hint";
 mapHint.textContent="Opcional: el mapa permite marcar lugares precisos; sin eso, la distancia y el tiempo son ilustrativos.";
 if(destinationField){const endOfPlaceList=$("neo-places")||destinationField;endOfPlaceList.after(mapToggle,mapHint);}
 else form.prepend(mapToggle,mapHint);

 const prefersReducedMotion=()=>window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches===true;
 const moveTo=(node)=>node?.scrollIntoView({behavior:prefersReducedMotion()?"auto":"smooth",block:"start"});
 function setMapOpen(open,scroll=true){
  trip.classList.toggle("neo-map-expanded",open);
  mapToggle.setAttribute("aria-expanded",String(open));
  mapLabel.textContent=open?"Ocultar mapa y ubicación":"Elegir puntos en el mapa";
  if(open){
   requestAnimationFrame(()=>window.dispatchEvent(new Event("resize")));
   setTimeout(()=>window.dispatchEvent(new Event("resize")),180);
   if(scroll)requestAnimationFrame(()=>moveTo(toolbox||map));
  }else if(scroll)requestAnimationFrame(()=>moveTo(mapToggle));
 }
 mapToggle.addEventListener("click",()=>setMapOpen(!trip.classList.contains("neo-map-expanded")));
 if(toolbox&&route){
  const controls=toolbox.querySelector(".bm-controls"),start=$("map-pick-origin"),end=$("map-pick-dest");
  if(controls&&start&&end){
   const head=document.createElement("div");head.className="neo-map-tools-header";
   const h=document.createElement("h2");h.textContent="Marcá tu recorrido";
   const close=document.createElement("button");close.className="neo-map-close";
   close.type="button";close.textContent="Volver a los datos";
   close.addEventListener("click",()=>setMapOpen(false));
   head.append(h,close);
   const desc=document.createElement("p");desc.className="bm-instruction";
   desc.textContent="Elegí partida o destino y después tocá el punto correspondiente en el mapa.";
   const actions=document.createElement("div");actions.className="bm-main-location-actions";
   start.textContent="1. Marcar partida";end.textContent="2. Marcar destino";
   actions.append(start,end);
   const jump=()=>moveTo(map);
   start.addEventListener("click",jump);
   end.addEventListener("click",jump);
   const extra=document.createElement("details");extra.className="bm-map-more";
   const summary=document.createElement("summary");summary.textContent="Usar mi ubicación (requiere permiso)";
   extra.append(summary,controls);
   route.textContent="Calcular ruta por calles";
   toolbox.insertBefore(head,route);
   toolbox.insertBefore(desc,route);
   toolbox.insertBefore(actions,route);
   toolbox.insertBefore(extra,route);
  }
 }

 // Pasos reales: preparar lugares, revisar servicio, seguir la solicitud simulada.
 const steps=document.createElement("ol");steps.className="bm-journey-steps";
 steps.setAttribute("aria-label","Preparación del viaje de prueba");
 for(const label of ["Ubicaciones","Modalidad","Simular"]){
  const li=document.createElement("li");li.textContent=label;steps.append(li);
 }
 const hint=document.createElement("p");hint.className="bm-field-hint";
 hint.setAttribute("role","status");hint.setAttribute("aria-live","polite");
 form.prepend(hint);form.prepend(steps);
 function update(){
  const a=origin.value.trim(),b=destination.value.trim();
  const valid=!!(a&&b&&a.toLocaleLowerCase("es-AR")!==b.toLocaleLowerCase("es-AR"));
  const current=valid?1:0;
  [...steps.children].forEach((item,i)=>{
   item.dataset.current=String(i===current);
   item.dataset.complete=String(i<current);
  });
  hint.textContent=!a&&!b?"Primero completá el origen y el destino.":!a?"Indicá de dónde salís.":!b?"Elegí a dónde querés ir.":!valid?"Elegí dos lugares diferentes.":"Elegí el tipo de viaje, comprobá los datos y simulá el pedido.";
 }
 origin.addEventListener("input",()=>{clearError();update();});
 destination.addEventListener("input",()=>{clearError();update();});
 $("swap")?.addEventListener("click",()=>queueMicrotask(()=>{clearError();update();}));
 update();

 // Después de simular, guiar a la pestaña conductor. No se crean pedidos nuevos.
 const detail=$("trip-detail");
 if(detail&&driverTab){
  const progress=document.createElement("ol");progress.className="neo-trip-progress";
  progress.id="neo-trip-progress";progress.setAttribute("aria-label","Progreso del viaje de prueba");
  for(const label of ["Pedido","Aceptación","Finalización"]){
   const li=document.createElement("li");li.textContent=label;progress.append(li);
  }
  detail.prepend(progress);
  const shortcut=document.createElement("button");shortcut.id="neo-try-driver";
  shortcut.type="button";shortcut.className="neo-try-driver";
  shortcut.textContent="Continuar como conductor de prueba";
  shortcut.hidden=true;shortcut.addEventListener("click",()=>{
   driverTab.click();window.scrollTo({top:0,behavior:"auto"});
  });
  progress.after(shortcut);
  function syncDemo(){
   const status=$("trip-status")?.textContent?.trim()||"";
   const active=!detail.classList.contains("hidden");
   const pending=status==="Esperando conductor";
   const accepted=status==="Conductor asignado";
   const completed=status==="Viaje finalizado";
   const cancelled=status==="Viaje cancelado";
   const reached=completed?3:accepted?2:(pending||cancelled)?1:0;
   [...progress.children].forEach((el,i)=>{
    el.dataset.complete=String(i<reached);
    el.dataset.current=String(i===reached&&!cancelled&&!completed);
   });
   progress.hidden=!active||cancelled;
   shortcut.hidden=!active||!(pending||accepted);
   shortcut.textContent=pending?"Probar la aceptación como conductor":"Continuar y finalizar como conductor";
  }
  document.addEventListener("uver-trip-changed",()=>queueMicrotask(syncDemo));
  $("tab-passenger")?.addEventListener("click",()=>queueMicrotask(syncDemo));
  syncDemo();
 }

 // Destino o modalidad seleccionada en portada: mantiene controles originales de demo.
 for(const choice of home.querySelectorAll("[data-neo-kind]")){
  choice.addEventListener("click",()=>{
   const button=document.querySelector('.svc[data-type="'+choice.dataset.neoKind+'"]');
   button?.click();
  });
 }

 // Mapa meramente público en portada: no pide GPS ni envía ubicación.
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
