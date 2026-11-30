const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const daily=read('daily.js'),store=read('store.js'),worker=read('notificaciones/worker.js'),index=read('index.html');
const meals=JSON.parse(daily.match(/const productMeals=(\[[^\n]+\]);/)[1]);
const catalog=JSON.parse(store.match(/const baseCatalog=(\[[^\n]+\])\.map/)[1]);
const economic=JSON.parse(daily.match(/const economicProducts=(\[[^\n]+\]);/)[1]);
test('Catálogo: códigos únicos, fotos reales y recetas vinculadas',()=>{assert.equal(new Set(catalog.map(c=>c[0])).size,catalog.length);for(const c of catalog){assert.ok(fs.statSync(path.join(root,'assets',c[6])).size>1000);assert.ok(c[5]===null||c[5]>0)}for(const m of meals)assert.ok(catalog.some(c=>c[0]===m[0]));assert.deepEqual(JSON.parse(read('notificaciones/meals.json')),meals)});
test('Menús diarios: rotación, sin plato repetido y preferencias coherentes con notificaciones',()=>{
 const source=daily.slice(daily.indexOf('const productMeals='),daily.indexOf('const menuOf='));
 const client=vm.runInNewContext('const mod=(n,m)=>((n%m)+m)%m;const dayNumber=d=>Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000);'+source+';productPair');
 const m=worker.slice(worker.indexOf('export function messageAt'),worker.indexOf('export default')).replace('export function','function');
 const server=vm.runInNewContext(m+';messageAt',{meals,economicProducts:economic});
 for(const mode of ['variado','vegetariano','economico','vegetariano-economico']){let previous='';
 for(let i=0;i<60;i++){const date=new Date(2026,10,30+i,13);const p=client(date,{veg:mode.startsWith('vegetariano'),budget:mode.includes('economico')});assert.notEqual(p.lunch.code,p.dinner.code);assert.notEqual(p.lunch.code,previous);previous=p.lunch.code;const time=Date.UTC(date.getFullYear(),date.getMonth(),date.getDate(),13);const n=server(time,mode);assert.ok(n.body.includes(p.lunch.dish));assert.ok(n.body.includes(p.dinner.dish));if(mode.startsWith('vegetariano'))assert.ok(meals.find(r=>r[0]===p.lunch.code)[3]);}
 }});
test('Scripts, interfaz y permisos',()=>{for(const p of ['daily.js','store.js','avisos.js','sw.js'])new vm.Script(read(p));assert.match(index,/card.id='vemShopHome'/);assert.match(index,/Desarrollada por <strong>BM-Apps/);assert.doesNotMatch(read('avisos.js'),/vemAvisosToggle/);assert.match(read('sw.js'),/showNotification/);assert.match(read('notificaciones/wrangler.toml'),/13 \* \* \*/)});
