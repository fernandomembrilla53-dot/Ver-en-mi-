import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8");

test("BM Viajes: interfaz premium conectada sin reemplazar lógica de demo",()=>{
 const html=read("index.html"),style=read("premium.css"),script=read("premium.js");
 assert.match(html,/premium\.css\?v=bm-20261130-1/);
 assert.match(html,/premium\.js\?v=bm-20261130-1/);
 for(const key of ['id="origin"','id="destination"','id="map-pick-origin"','id="map-pick-dest"','id="get-gps"','id="use-gps-origin"','id="street-route"','id="order"','id="tab-driver"'])assert.ok(html.includes(key),key);
 assert.match(script,/bm-journey-steps/);
 assert.match(script,/bm-entry-links/);
 assert.match(script,/conductores\.html/);
 assert.match(script,/piloto\.html/);
 assert.doesNotMatch(script,/fetch\(/);
 assert.doesNotMatch(script,/localStorage\./);
 assert.doesNotMatch(script,/sessionStorage\./);
 assert.doesNotMatch(script,/\.innerHTML\s*=/);
 assert.match(style,/prefers-reduced-motion/);
 new Function(script);
});

test("Todos los paneles muestran texto legible y conservan controles sensibles",()=>{
 const style=read("premium-panels.css");
 for(const page of ["conductores.html","finanzas.html","piloto.html","operaciones.html"])
  assert.match(read(page),/premium-panels\.css\?v=bm-20261130-1/);
 assert.match(style,/min-height:48px/);
 assert.match(read("conductores.html"),/id="accept-privacy"/);
 assert.match(read("finanzas.html"),/id="auth-panel"/);
});

test("La PWA actualiza recursos premium sin cachear datos ni viajes",()=>{
 const sw=read("sw.js");
 for(const name of ["premium.css","premium.js","premium-panels.css"])assert.ok(sw.includes(name),name);
 assert.match(sw,/url\.origin!==self\.location\.origin/);
 assert.doesNotMatch(sw,/tile\.openstreetmap\.org/);
 assert.match(read("backend/wrangler.json"),/"ENABLE_LIVE_RIDES": "false"/);
 assert.match(read("backend/wrangler.json"),/"MP_SANDBOX_ENABLED": "false"/);
});
