/* Avisos diarios opcionales. No se envían datos de bienestar. */
(()=>{
'use strict';
const API='https://ver-en-mi-avisos.fernandomembrilla53.workers.dev';
const pref='vem_avisos_desactivados';
const getOff=()=>{try{return localStorage.getItem(pref)==='1'}catch{return false}};
const setOff=v=>{try{localStorage.setItem(pref,v?'1':'0')}catch{}};
const request=async(path,sub)=>{const r=await fetch(API+path,sub?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(sub.toJSON()),cache:'no-store'}:{cache:'no-store'});if(!r.ok)throw Error('Servicio no disponible');return r.json()};
const decode=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/').padEnd(Math.ceil(s.length/4)*4,'=')),c=>c.charCodeAt(0));
async function init(){
 const home=document.getElementById('inicio');if(!home||document.getElementById('vemAvisos'))return;
 const card=document.createElement('article');card.id='vemAvisos';card.className='card';
 card.innerHTML='<h2>Tu menú a las 10</h2><p class="muted">Recibí una sugerencia diaria de almuerzo y cena con nuestros productos. Podés desactivar los avisos cuando quieras.</p><button type="button" class="primary" id="vemAvisosToggle">Permitir notificaciones</button><p id="vemAvisosStatus" class="muted" role="status" aria-live="polite"></p>';
 home.append(card);
 const btn=card.querySelector('button'),status=card.querySelector('#vemAvisosStatus');
 const supported='serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
 if(!supported){btn.hidden=true;status.textContent='Tu navegador no permite avisos con la app cerrada.';return}
 let active=false,busy=false;
 const refresh=()=>{btn.disabled=busy;btn.textContent=active?'Desactivar avisos':getOff()?'Activar avisos':'Permitir notificaciones';btn.setAttribute('aria-pressed',String(active))};
 const registration=()=>Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(()=>reject(Error('Servicio no disponible')),12000))]);
 async function enable(ask){
  if(busy)return;busy=true;refresh();
  try{
   const permission=ask&&Notification.permission==='default'?await Notification.requestPermission():Notification.permission;
   if(permission!=='granted'){status.textContent='Para recibir avisos, permití las notificaciones en los ajustes del dispositivo.';return}
   const reg=await registration();
   let sub=await reg.pushManager.getSubscription();
   if(!sub){const k=await request('/key');sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:decode(k.publicKey)})}
   const result=await request('/subscribe',sub);if(!result.ok)throw Error('No se pudo registrar');
   setOff(false);active=true;status.textContent='Avisos activos · todos los días alrededor de las 10:00 (Argentina).';
  }catch{status.textContent='No se pudo activar el servicio. Volvé a intentar más tarde.'}
  finally{busy=false;refresh()}
 }
 btn.onclick=async()=>{
  if(busy)return;
  if(!active){await enable(true);return}
  busy=true;refresh();setOff(true);
  try{const reg=await registration(),sub=await reg.pushManager.getSubscription();if(sub){try{await request('/unsubscribe',sub)}catch{}if(!await sub.unsubscribe()&&await reg.pushManager.getSubscription())throw Error('No se pudo cancelar')}}
  catch{status.textContent='No se pudo confirmar la baja. Revisá los permisos de notificación.';setOff(false);busy=false;refresh();return}
  active=false;busy=false;status.textContent='Avisos desactivados.';refresh();
 };
 refresh();
 if(Notification.permission==='granted'&&!getOff())await enable(false);
 else if(getOff())status.textContent='Avisos desactivados.';
 else if(Notification.permission==='denied')status.textContent='Podés habilitar los avisos desde los permisos del dispositivo.';
}
function openMenu(){if(new URL(location.href).searchParams.get('seccion')==='comidas')document.querySelector('nav button[data-tab="comidas"]')?.click()}
function start(){openMenu();init()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();