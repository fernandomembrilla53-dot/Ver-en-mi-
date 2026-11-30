import webpush from 'web-push';
import meals from './meals.json';
const ORIGIN='https://fernandomembrilla53-dot.github.io';
const APP=ORIGIN+'/Ver-en-mi-/';
const economicProducts=["horno","mila-berenjena","tuco","espinaca","mila-zapallo","ensalada-mixta","mix-zanahoria","zapallo","mix-cebollas","morron","mix-zapallitos","cebolla","mix-zucchini","mix-brocoli","batata","frutas"];
const modes=new Set(['variado','vegetariano','economico','vegetariano-economico']);
const modeOf=s=>modes.has(s)?s:'variado';
const hosts=new Set(['fcm.googleapis.com','updates.push.services.mozilla.com','web.push.apple.com','wns2-by3p.notify.windows.com']);
const b64=(s,n)=>typeof s==='string'&&new RegExp('^[A-Za-z0-9_-]{'+n+'}$').test(s);
const valid=s=>{try{const u=new URL(s.endpoint);return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&hosts.has(u.hostname)&&s.endpoint.length<=2048&&b64(s.keys?.p256dh,87)&&b64(s.keys?.auth,22)}catch{return false}};
const reply=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store','Access-Control-Allow-Origin':ORIGIN,'Access-Control-Allow-Methods':'GET,POST,OPTIONS','Access-Control-Allow-Headers':'Content-Type','Vary':'Origin'}});
async function schema(db){await db.batch([db.prepare("CREATE TABLE IF NOT EXISTS vem_push_keys (id INTEGER PRIMARY KEY CHECK(id=1), public_key TEXT NOT NULL, private_key TEXT NOT NULL)"),db.prepare("CREATE TABLE IF NOT EXISTS vem_push_subs (endpoint TEXT PRIMARY KEY, p256dh TEXT NOT NULL, auth TEXT NOT NULL, last_day TEXT NOT NULL DEFAULT '', created INTEGER NOT NULL)"),db.prepare("CREATE INDEX IF NOT EXISTS vem_push_day ON vem_push_subs(last_day)"),db.prepare("CREATE TABLE IF NOT EXISTS vem_push_preferences (endpoint TEXT PRIMARY KEY, menu_mode TEXT NOT NULL DEFAULT 'variado', attempt_day TEXT NOT NULL DEFAULT '', attempts INTEGER NOT NULL DEFAULT 0, retry_at INTEGER NOT NULL DEFAULT 0)")]);}
async function keys(db){let k=await db.prepare("SELECT public_key, private_key FROM vem_push_keys WHERE id=1").first();if(!k){const pair=webpush.generateVAPIDKeys();await db.prepare("INSERT OR IGNORE INTO vem_push_keys VALUES(1,?,?)").bind(pair.publicKey,pair.privateKey).run();k=await db.prepare("SELECT public_key, private_key FROM vem_push_keys WHERE id=1").first()}return k}
export function messageAt(time,mode='variado'){
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Argentina/Buenos_Aires',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(time));
 const pick=t=>parts.find(x=>x.type===t).value;
 const date=pick('year')+'-'+pick('month')+'-'+pick('day');
 const day=Math.floor(Date.parse(date+'T00:00:00Z')/86400000);
 const veg=mode.startsWith('vegetariano'),budget=mode.includes('economico');
 const pool=meals.filter(row=>(!veg||row[3])&&(!budget||economicProducts.includes(row[0])));
 const i=((day%pool.length)+pool.length)%pool.length,j=(i+Math.floor(pool.length/2))%pool.length;
 const dish=row=>row[veg||budget?3:2]||row[2];
 return {title:'Ver en Mi · ¿Qué cocinamos hoy?',body:'Almuerzo: '+dish(pool[i])+'. Cena: '+dish(pool[j])+'. Descubrí nuestros productos.',date};
}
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
   if(path==='/unsubscribe'){await env.DB.prepare('DELETE FROM vem_push_preferences WHERE endpoint IN (SELECT endpoint FROM vem_push_subs WHERE endpoint=? AND auth=?)').bind(s.endpoint,s.keys.auth).run();await env.DB.prepare('DELETE FROM vem_push_subs WHERE endpoint=? AND auth=?').bind(s.endpoint,s.keys.auth).run();return reply({ok:true})}
   if(path==='/status'){const row=await env.DB.prepare('SELECT 1 AS active FROM vem_push_subs WHERE endpoint=? AND auth=?').bind(s.endpoint,s.keys.auth).first();return reply({active:!!row})}
   await env.DB.prepare('INSERT INTO vem_push_subs(endpoint,p256dh,auth,created) VALUES(?,?,?,?) ON CONFLICT(endpoint) DO UPDATE SET p256dh=excluded.p256dh,auth=excluded.auth WHERE vem_push_subs.auth=excluded.auth').bind(s.endpoint,s.keys.p256dh,s.keys.auth,Date.now()).run();
   const row=await env.DB.prepare('SELECT 1 AS active FROM vem_push_subs WHERE endpoint=? AND auth=?').bind(s.endpoint,s.keys.auth).first();if(row)await env.DB.prepare('INSERT INTO vem_push_preferences(endpoint,menu_mode) VALUES(?,?) ON CONFLICT(endpoint) DO UPDATE SET menu_mode=excluded.menu_mode').bind(s.endpoint,modeOf(s.menuMode)).run();
   return reply({ok:!!row},row?200:409)
  }catch{return reply({error:'Servicio temporalmente no disponible'},503)}
 },
 async scheduled(event,env){
  const now=event.scheduledTime, day=messageAt(now).date;
  await schema(env.DB);const k=await keys(env.DB);
  const rows=(await env.DB.prepare("SELECT s.endpoint,s.p256dh,s.auth,COALESCE(p.menu_mode,'variado') AS menu_mode FROM vem_push_subs s LEFT JOIN vem_push_preferences p ON s.endpoint=p.endpoint WHERE s.last_day < ? AND (p.attempt_day IS NULL OR p.attempt_day <> ? OR (p.attempts < 3 AND p.retry_at <= ?)) ORDER BY COALESCE(p.attempts,0),s.created LIMIT 8").bind(day,day,now).all()).results||[];
  let accepted=0,failed=0;
  for(const row of rows){
   const claim=await env.DB.prepare('UPDATE vem_push_subs SET last_day=? WHERE endpoint=? AND last_day < ?').bind(day,row.endpoint,day).run();if(!claim.meta?.changes)continue;
   await env.DB.prepare("INSERT INTO vem_push_preferences(endpoint,menu_mode,attempt_day,attempts,retry_at) VALUES(?,?,?,1,?) ON CONFLICT(endpoint) DO UPDATE SET attempts=CASE WHEN attempt_day=excluded.attempt_day THEN attempts+1 ELSE 1 END,attempt_day=excluded.attempt_day,retry_at=excluded.retry_at").bind(row.endpoint,modeOf(row.menu_mode),day,now+120000).run();
   const subscription={endpoint:row.endpoint,keys:{p256dh:row.p256dh,auth:row.auth}};
   let retry=false,remove=false;
   if(!valid(subscription)){remove=true}else{
    try{
     const details=webpush.generateRequestDetails(subscription,JSON.stringify(messageAt(now,modeOf(row.menu_mode))),{TTL:1800,urgency:'normal',topic:'vem-comidas',vapidDetails:{subject:'mailto:fernandomembrilla53@gmail.com',publicKey:k.public_key,privateKey:k.private_key}});
     const result=await fetch(details.endpoint,{method:'POST',headers:details.headers,body:details.body,redirect:'error'});
     if(result.ok)accepted++;
     else {failed++;remove=result.status===404||result.status===410;retry=result.status===429||result.status>=500;console.warn('Entrega push no aceptada',result.status)}
    }catch{failed++;retry=true;console.warn('Error de entrega push')}
   }
   if(remove){await env.DB.prepare('DELETE FROM vem_push_subs WHERE endpoint=?').bind(row.endpoint).run();await env.DB.prepare('DELETE FROM vem_push_preferences WHERE endpoint=?').bind(row.endpoint).run()}
   else if(retry){await env.DB.prepare("UPDATE vem_push_subs SET last_day='' WHERE endpoint=? AND last_day=?").bind(row.endpoint,day).run()}
  }
  console.log('Avisos procesados:',rows.length,'aceptados:',accepted,'fallidos:',failed);
 }
};
