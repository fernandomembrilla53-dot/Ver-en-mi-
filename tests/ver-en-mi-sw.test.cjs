const {test} = require("node:test");
const assert = require("node:assert/strict");
const {readFileSync} = require("node:fs");
const {join} = require("node:path");
const vm = require("node:vm");
const script = process.env.VEM_SW_SOURCE || readFileSync(join(__dirname, "../sw.js"), "utf8");
const scope = "https://example.invalid/Ver-en-mi-/";
function makeHarness({ optionalFail, coreFail, online=false, quota=false, keys=[] }={}) {
  const handlers = new Map(), entries = new Map(), deleted=[], requests=[], all=[], added=[];
  let claimed=false, skipped=false;
  const resolve = (p) => new URL(typeof p === "string" ? p : p.url, scope).href;
  const cache={
   async addAll(reqs){ for(const req of reqs){ if(coreFail&&req.url.endsWith(coreFail))throw new Error("core"); }
    for(const req of reqs){all.push(req.url);entries.set(req.url,new Response(req.url));}},
   async add(p){added.push(resolve(p));if(optionalFail&&resolve(p).endsWith(optionalFail))throw new Error("optional");entries.set(resolve(p),new Response(resolve(p)));},
   async put(p,r){if(quota)throw new Error("quota");entries.set(resolve(p),r);},
   async match(p){return entries.get(resolve(p))?.clone();}
  };
  const self={registration:{scope},location:new URL(scope),clients:{claim(){claimed=true;}},skipWaiting(){skipped=true;},addEventListener:(n,h)=>handlers.set(n,h)};
  const caches={open:async()=>cache,keys:async()=>keys,delete:async(k)=>{deleted.push(k);return true;}};
  vm.runInNewContext(script,{URL,Request,Response,caches,self,fetch:async(req)=>{requests.push(req.url);if(!online)throw new Error("offline");return new Response("network");}});
  function event(name){let p;handlers.get(name)({waitUntil(v){p=v;}});return p;}
  function load(relative,mode="cors",method="GET"){let p;handlers.get("fetch")({request:{url:resolve(relative),mode,method},respondWith(v){p=v;}});return p;}
  return {event, load, all, added, deleted, requests, get claimed(){return claimed;}, get skipped(){return skipped;}};
}
test("required offline core includes app and store; an optional image may fail",async()=>{
 const h=makeHarness({optionalFail:"producto-01.jpg"});await h.event("install");
 for(const resource of ["index.html","daily.js","premium.css","manifest.json","store.css","store-config.js","store.js"]) assert.ok(h.all.includes(scope+resource),resource);
 assert.ok(h.skipped);
});
test("fail to install rather than activate when store code is unavailable",async()=>{
 const h=makeHarness({coreFail:"store.js"});await assert.rejects(h.event("install"),/core/);assert.equal(h.skipped,false);
});
test("Ver en Mi navigation and versioned resources load offline",async()=>{
 const h=makeHarness();await h.event("install");
 for(const route of ["./","./?seccion=comidas","./index.html?utm_test=1"])assert.equal(await (await h.load(route,"navigate")).text(),scope+"index.html");
 for(const path of ["store.js","daily.js","premium.css"])assert.equal(await (await h.load(path+"?v=35")).text(),scope+path);
 assert.equal(await (await h.load("privacidad.html","navigate")).text(),scope+"privacidad.html");
});
test("no interception of BM Viajes, siblings, API writes or third-party origins",()=>{
 const h=makeHarness();
 for(const path of ["bm-viajes/","bm-viajes/piloto.html","api/unknown","../otra-app/index.html","https://example.net/a"])assert.equal(h.load(path,"navigate"),undefined,path);
 assert.equal(h.load("index.html","cors","POST"),undefined);
});
test("cache quota failure does not hide an online response",async()=>{
 const h=makeHarness({online:true,quota:true});assert.equal(await (await h.load("store.js")).text(),"network");
});
test("updating Ver en Mi does not delete caches of other apps",async()=>{
 const current=script.match(/^const CACHE="([^"]+)"/m)[1];
 const h=makeHarness({keys:["ver-en-mi-v34",current,"bm-viajes-v1","otro"]});await h.event("activate");
 assert.deepEqual(h.deleted,["ver-en-mi-v34"]);assert.ok(h.claimed);
});
