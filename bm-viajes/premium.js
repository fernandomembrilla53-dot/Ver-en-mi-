/* BM Viajes · Simplificación accesible. No hace pedidos a la API ni altera datos de usuarios. */
(()=>{
 "use strict";
 const $=id=>document.getElementById(id);
 const home=$("screen-home"),form=$("request-form"),origin=$("origin"),destination=$("destination");
 if(!home||!form||!origin||!destination)return;
 const path="./";
 // Acceso por rol claramente diferenciado del simulador.
 const heading=home.querySelector(".section-title h1");
 if(heading)heading.textContent="Todo empieza con un destino";
 const primary=home.querySelector(".destination-search");
 if(primary){primary.setAttribute("aria-label","Planificar un viaje de demostración");primary.title="Explorá una simulación sin viajes ni cobros reales";}
 const choices=home.querySelectorAll(".quick-options button");
 for(const [i,label] of ["Probar viaje","Ver el mapa","Probar conductor"].entries()){
   const title=choices[i]?.querySelector("b");if(title)title.textContent=label;
 }
 const gateways=document.createElement("nav");
 gateways.className="bm-entry-links";
 gateways.setAttribute("aria-label","Accesos de BM Viajes");
 for(const item of [
   {href:"./conductores.html",title:"Quiero ser conductor",detail:"Registro y documentos para revisión"},
   {href:"./piloto.html",title:"Acceder al piloto privado",detail:"Conexión al servidor · viajes reales deshabilitados",className:"bm-pilot-access"}
 ]){
   const a=document.createElement("a");a.href=item.href;
   if(item.className)a.className=item.className;
   const t=document.createElement("strong"),d=document.createElement("span");
   t.textContent=item.title;d.textContent=item.detail;a.append(t,d);gateways.append(a);
 }
 const homeNote=home.querySelector(".home-note");
 if(homeNote)home.insertBefore(gateways,homeNote);else home.append(gateways);
 // Mapa: mostrar primero dos acciones esenciales, mantener GPS en una opción desplegable.
 const toolbox=$("map-pick-origin")?.closest(".bm-toolbox");
 if(toolbox){
   const controls=toolbox.querySelector(".bm-controls");
   const start=$("map-pick-origin"),end=$("map-pick-dest"),gps=$("get-gps"),gpsOrigin=$("use-gps-origin");
   if(controls&&start&&end&&gps&&gpsOrigin){
     const h=document.createElement("h2");h.textContent="Elegí los puntos de tu viaje";
     const desc=document.createElement("p");desc.className="bm-instruction";desc.textContent="Marcá la partida y el destino en el mapa. También podés usar tu ubicación si lo autorizás.";
     const main=document.createElement("div");main.className="bm-main-location-actions";
     start.textContent="1. Marcar partida";end.textContent="2. Marcar destino";
     main.append(start,end);
     const extra=document.createElement("details");extra.className="bm-map-more";
     const summary=document.createElement("summary");summary.textContent="Usar mi ubicación (GPS)";
     extra.append(summary,controls);
     const route=$("street-route");route.textContent="3. Calcular ruta por calles";
     toolbox.insertBefore(h,route);toolbox.insertBefore(desc,route);toolbox.insertBefore(main,route);toolbox.insertBefore(extra,route);
   }
 }
 const tabs=$("tab-driver");if(tabs)tabs.textContent="Conductor (demo)";
 const steps=document.createElement("ol");steps.className="bm-journey-steps";
 steps.setAttribute("aria-label","Pasos para preparar una simulación");
 for(const label of ["Origen y destino","Modalidad","Simular viaje"]){const item=document.createElement("li");item.textContent=label;steps.append(item);}
 const hint=document.createElement("p");hint.className="bm-field-hint";hint.setAttribute("role","status");hint.setAttribute("aria-live","polite");
 form.prepend(hint);form.prepend(steps);
 const update=()=>{
   const a=origin.value.trim(),b=destination.value.trim(),complete=!!(a&&b&&a.toLocaleLowerCase("es-AR")!==b.toLocaleLowerCase("es-AR"));
   const current=!a||!b?0:complete?1:0;
   [...steps.children].forEach((li,i)=>{li.dataset.current=String(i===current);li.dataset.complete=String(i<current);});
   hint.textContent=!a&&!b?"Empezá indicando dónde te buscamos y adónde querés ir.":!a?"Completá el punto de partida.":!b?"Ahora elegí tu destino.":!complete?"Elegí dos puntos diferentes.":"Elegí la modalidad, revisá el precio ilustrativo y tocá «Simular pedido de viaje».";
 };
 origin.addEventListener("input",update);
 destination.addEventListener("input",update);
 $("swap")?.addEventListener("click",()=>setTimeout(update,0));
 update();
})();
