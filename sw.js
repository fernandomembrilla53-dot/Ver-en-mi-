/* Ver en Mi: offline con actualización resiliente y caché acotada. */
const CACHE="ver-en-mi-v35-cache2";
const FILES=["./index.html","./daily.js","./premium.css","./manifest.json","./icon.svg","./icon-192.png","./icon-512.png","./privacidad.html","./store.css","./store-config.js","./store.js","./assets/producto-01.jpg","./assets/producto-02.jpg","./assets/producto-03.jpg","./assets/producto-04.jpg","./assets/producto-05.jpg","./assets/producto-06.jpg","./assets/producto-07.jpg","./assets/producto-08.jpg","./assets/producto-09.jpg","./assets/producto-10.jpg","./assets/producto-11.jpg","./assets/producto-12.jpg","./assets/producto-13.jpg","./assets/producto-14.jpg","./assets/producto-15.jpg","./assets/producto-16.jpg"];
FILES.push("./avisos.js","./assets/historia-1968.jpg","./assets/historia-1970.jpg","./assets/historia-1971.jpg","./assets/historia-1972.jpg","./assets/historia-1974.jpg","./assets/historia-1977.jpg","./assets/historia-1978.jpg","./assets/historia-1979.jpg","./assets/historia-1980.jpg","./assets/historia-1983.jpg","./assets/historia-1984.jpg","./assets/historia-1985.jpg");
const SCOPE=new URL(self.registration.scope);
const APP_SHELL=new URL("./index.html",SCOPE).href;
const STATIC_FILES=new Set(FILES.map(path=>new URL(path,SCOPE).href));
// La instalación PWA no debe fallar si una imagen opcional falta o se agota
// la cuota mientras se guardan fotografías. El núcleo offline es prioritario.
const CORE_FILES=["./index.html","./daily.js","./premium.css","./manifest.json","./icon.svg","./store.css","./store-config.js","./store.js"];
const OPTIONAL_FILES=FILES.filter(path=>!CORE_FILES.includes(path));
self.addEventListener("install",event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  // Si el núcleo no puede almacenarse, no activar una versión offline incompleta.
  await cache.addAll(CORE_FILES.map(path=>new Request(new URL(path,self.registration.scope),{cache:"reload"})));
  // Recursos secundarios: los errores individuales no invalidan la instalación.
  await Promise.all(OPTIONAL_FILES.map(path=>cache.add(path).catch(()=>{})));
  await self.skipWaiting();
 })());
});
self.addEventListener("activate",event=>{
 event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith("ver-en-mi-")&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener("fetch",event=>{
 const req=event.request;
 if(req.method!=="GET")return;
 const url=new URL(req.url);
 if(url.origin!==SCOPE.origin)return;
 const isAppPage=req.mode==="navigate"&&(url.pathname===SCOPE.pathname||url.pathname===new URL(APP_SHELL).pathname);
 const key=isAppPage?APP_SHELL:new URL(url.pathname,SCOPE.origin).href;
 // Solo interceptar los recursos propios; BM Viajes y otros subdirectorios
 // del mismo dominio conservan su navegación y su propio caché.
 if(!isAppPage&&!STATIC_FILES.has(key))return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  try{
   const response=await fetch(req,{cache:"no-cache"});
   if(response.ok)await cache.put(key,response.clone()).catch(()=>{});
   return response;
  }catch(_){
   // Una navegación a privacidad no debe mostrar por error la pantalla inicial.
   return (await cache.match(key))||Response.error();
  }
 })());
});

self.addEventListener('push',event=>{
 event.waitUntil((async()=>{
  let data={};try{data=event.data?.json()||{}}catch{}
  const title=typeof data.title==='string'?data.title.slice(0,90):'Ver en Mi';
  const body=typeof data.body==='string'?data.body.slice(0,420):'Descubrí las ideas de comidas de hoy.';
  await self.registration.showNotification(title,{body,icon:new URL('./icon-192.png',self.registration.scope).href,tag:'vem-comidas-'+(typeof data.date==='string'?data.date.slice(0,10):'hoy'),renotify:false,data:{section:'comidas'}});
 })());
});
self.addEventListener('notificationclick',event=>{
 event.notification.close();
 const url=new URL('./?seccion=comidas',self.registration.scope).href;
 event.waitUntil(self.clients.openWindow(url));
});
