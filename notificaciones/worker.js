import webpush from 'web-push';
import meals from './meals.json';
const ORIGIN='https://fernandomembrilla53-dot.github.io';
const APP=ORIGIN+'/Ver-en-mi-/';
const hosts=new Set(['fcm.googleapis.com','updates.push.services.mozilla.com','web.push.apple.com','wns2-by3p.notify.windows.com']);
const b64=(s,n)=>typeof s==='string'&&new RegExp('^[A-Za-z0-9_-]{'+n+'}$').test(s);
const valid=s=>{try{const u=new URL(s.endpoint);return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&hosts.has(u.hostname)&&s.endpoint.length<=2048&&b64(s.keys?.p256dh,87)&&b64(s.keys?.auth,22)}catch{return false}};
const reply=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store','Access-Control-Allow-Origin':ORIGIN,'Access-Control-Allow-Methods':'GET,POST,OPTIONS','Access-Control-Allow-Headers':'Content-Type','Vary':'Origin'}});
async function schema(db){await db.batch([db.prepare("CREATE TABLE IF NOT EXISTS vem_push_keys (id INTEGER PRIMARY KEY CHECK(id=1), public_key TEXT NOT NULL, private_key TEXT NOT NULL)"),db.prepare("CREATE TABLE IF NOT EXISTS vem_push_subs (endpoint TEXT PRIMARY KEY, p256dh TEXT NOT NULL, auth TEXT NOT NULL, last_day TEXT NOT NULL DEFAULT '', created INTEGER NOT NULL)"),db.prepare("CREATE INDEX IF NOT EXISTS vem_push_day ON vem_push_subs(last_day)")]);}
async function keys(db){let k=await db.prepare("SELECT public_key, private_key FROM vem_push_keys WHERE id=1").first();if(!k){const pair=webpush.generateVAPIDKeys();await db.prepare("INSERT OR IGNORE INTO vem_push_keys VALUES(1,?,?)").bind(pair.publicKey,pair.privateKey).run();k=await db.prepare("SELECT public_key, private_key FROM vem_push_keys WHERE id=1").first()}return k}
export function messageAt(time){const day=Math.floor(time/86400000),i=((day%meals.length)+meals.length)%meals.length,j=(i+Math.floor(meals.length/2))%meals.length;return {title:'Ver en Mi · ¿Qué cocinamos hoy?',body:'Almuerzo: '+meals[i][2]+'. Cena: '+meals[j][2]+'. Descubrí nuestros productos.',date:new Date(time).toISOString().slice(0,10)}}
export default {
 async fetch(req,env){
  if(req.headers.get('Origin')!==ORIGIN)return new Response('Origen no autorizado',{status:403});
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers:{'Access-Control-Allow-Origin':ORIGIN,'Access-Control-Allow-Methods':'GET,POST,OPTIONS','Access-Control-Allow-Headers':'Content-Type','Vary':'Origin'}});
  try{
   const path=new URL(req.url).pathname;
   if(path==='/key'&&req.method==='GET'){await schema(env.DB);const k=await keys(env.DB);return reply({publicKey:k.public_key})}
   if(!['/subscribe','/unsubscribe','/status'].includes(path)||req.method!=='POST')return reply({error:'Ruta no encontrada'},404);
   const raw=await req.text();if(raw.length>4096)return reply({error:'Solicitud extensa'},413);
   const s=JSON.parse(raw);if(!valid(s))return reply({error:'Suscripción inválida o navegador no compatible'},400);
   await schema(env.DB);
   if(path==='/unsubscribe'){await env.DB.prepare('DELETE FROM vem_push_subs WHERE endpoint=? AND auth=?').bind(s.endpoint,s.keys.auth).run();return reply({ok:true})}
   if(path==='/status'){const row=await env.DB.prepare('SELECT 1 AS active FROM vem_push_subs WHERE endpoint=? AND auth=?').bind(s.endpoint,s.keys.auth).first();return reply({active:!!row})}
   await env.DB.prepare('INSERT INTO vem_push_subs(endpoint,p256dh,auth,created) VALUES(?,?,?,?) ON CONFLICT(endpoint) DO UPDATE SET p256dh=excluded.p256dh,auth=excluded.auth WHERE vem_push_subs.auth=excluded.auth').bind(s.endpoint,s.keys.p256dh,s.keys.auth,Date.now()).run();
   const row=await env.DB.prepare('SELECT 1 AS active FROM vem_push_subs WHERE endpoint=? AND auth=?').bind(s.endpoint,s.keys.auth).first();return reply({ok:!!row},row?200:409)
  }catch{return reply({error:'Servicio temporalmente no disponible'},503)}
 },
 async scheduled(event,env){
  const now=event.scheduledTime, payload=messageAt(now);
  await schema(env.DB);const k=await keys(env.DB);
  const rows=(await env.DB.prepare('SELECT endpoint,p256dh,auth FROM vem_push_subs WHERE last_day < ? ORDER BY last_day,created LIMIT 20').bind(payload.date).all()).results||[];
  await Promise.all(rows.map(async row=>{
   const claim=await env.DB.prepare('UPDATE vem_push_subs SET last_day=? WHERE endpoint=? AND last_day < ?').bind(payload.date,row.endpoint,payload.date).run();if(!claim.meta?.changes)return;
   const subscription={endpoint:row.endpoint,keys:{p256dh:row.p256dh,auth:row.auth}};
   if(!valid(subscription))return;
   try{const details=webpush.generateRequestDetails(subscription,JSON.stringify(payload),{TTL:1800,urgency:'normal',topic:'vem-comidas',vapidDetails:{subject:APP,publicKey:k.public_key,privateKey:k.private_key}});
    const result=await fetch(details.endpoint,{method:'POST',headers:details.headers,body:details.body,redirect:'error'});
    if(result.status===404||result.status===410)await env.DB.prepare('DELETE FROM vem_push_subs WHERE endpoint=?').bind(row.endpoint).run();
    else if(!result.ok)console.warn('Entrega push no aceptada',result.status);
   }catch{console.warn('Error de entrega push')}
  }));
 }
};
