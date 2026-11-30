/* Avisos diarios: permiso nativo, sin tarjetas ni doble activación. */
(()=>{
'use strict';
const API='https://ver-en-mi-avisos.fernandomembrilla53.workers.dev';
const pref='vem_avisos_desactivados',asked='vem_avisos_permiso_solicitado_v1';
const get=k=>{try{return localStorage.getItem(k)}catch{return null}};
const set=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
const recipeMode=()=>{try{const p=JSON.parse(localStorage.getItem('vf_plan_personalizado')||'null'),profile=JSON.parse(localStorage.getItem('vf_perfil')||'{}');const veg=p?p.alimentacion==='vegetariana':profile.alimentacion==='Vegetariana';const budget=p?p.presupuesto==='ajustado':profile.alimentacion==='Económica';return veg?(budget?'vegetariano-economico':'vegetariano'):(budget?'economico':'variado')}catch{return 'variado'}};
const request=async(path,sub)=>{const r=await fetch(API+path,sub?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...sub.toJSON(),menuMode:recipeMode()}),cache:'no-store'}:{cache:'no-store'});if(!r.ok)throw Error('Servicio no disponible');return r.json()};
const decode=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/').padEnd(Math.ceil(s.length/4)*4,'=')),c=>c.charCodeAt(0));
const supported='serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
let busy=false,registered=false;
const registration=()=>Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(()=>reject(Error('Servicio no disponible')),12000))]);
async function sync(){
 if(!supported||busy||registered||Notification.permission!=='granted'||get(pref)==='1')return;
 busy=true;
 try{
  const reg=await registration();let sub=await reg.pushManager.getSubscription();
  if(!sub){const k=await request('/key');sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:decode(k.publicKey)})}
  const result=await request('/subscribe',sub);if(!result.ok)throw Error('No se pudo registrar');
  registered=true;
 }catch(e){console.warn('Ver en Mi: no se pudo registrar el aviso diario',e.message)}
 finally{busy=false}
}
function askOnFirstUse(e){
 if(!e.isTrusted||Notification.permission!=='default'||get(pref)==='1'||get(asked)==='1')return;
 document.removeEventListener('click',askOnFirstUse,true);
 document.removeEventListener('keydown',askOnFirstUse,true);
 if(busy)return;
 busy=true;set(asked,'1');
 // La solicitud se invoca directamente en el gesto real del usuario.
 try{Promise.resolve(Notification.requestPermission()).then(permission=>{
   if(permission==='granted'){set(pref,'0');busy=false;return sync()}
   if(permission==='default')set(asked,'0');
 }).catch(e=>{console.warn('Permiso de avisos no disponible',e.message)}).finally(()=>{busy=false})}
 catch{busy=false}
}
function start(){
 if(new URL(location.href).searchParams.get('seccion')==='comidas')document.querySelector('nav button[data-tab="comidas"]')?.click();
 if(!supported)return;
 if(Notification.permission==='granted')sync();
 else if(Notification.permission==='default'&&get(pref)!=='1'&&get(asked)!=='1'){
  document.addEventListener('click',askOnFirstUse,true);
  document.addEventListener('keydown',askOnFirstUse,true);
 }
 window.addEventListener('online',()=>{registered=false;sync()});
 window.addEventListener('vem-preferences-changed',()=>{registered=false;sync()});
 window.addEventListener('focus',()=>{registered=false;sync()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){registered=false;sync()}});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();