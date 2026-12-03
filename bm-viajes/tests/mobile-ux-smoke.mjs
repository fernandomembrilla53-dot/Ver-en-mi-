// Prueba E2E de BM Viajes NEO: ningún viaje, autenticación ni pago real.
import assert from "node:assert/strict";
import {chromium} from "playwright";
const browser=await chromium.launch({headless:true,args:["--no-sandbox"]});
const errors=[];
try{
 for(const width of [360,390,768]){
  const ctx=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});
  const page=await ctx.newPage();
  page.on("pageerror",error=>errors.push(width+": "+error.message));
  await page.route("**/*",route=>new URL(route.request().url()).hostname!=="127.0.0.1"?route.abort():route.continue());
  const res=await page.goto("http://127.0.0.1:8765/bm-viajes/",{waitUntil:"domcontentloaded"});
  assert.equal(res.status(),200);
  await page.locator("#connected-entry").waitFor();
  assert.equal(await page.locator("#connected-entry").getAttribute("href"),"./piloto.html?role=passenger");
  assert.ok(await page.locator('a[href="./conductores.html"]').first().isVisible());
  await page.locator(".simple-start").click();
  assert.ok(await page.locator("#screen-trip").isVisible());

  // El pasajero ve primero los campos, no el mapa ni el panel de herramientas.
  assert.ok(await page.locator("#origin").isVisible());
  assert.ok(await page.locator("#destination").isVisible());
  assert.equal(await page.locator("#neo-places .neo-place-chip").count(),4);
  assert.equal(await page.locator(".bm-journey-steps li").count(),3);
  assert.equal(await page.locator("#neo-map-toggle").getAttribute("aria-expanded"),"false");
  assert.equal(await page.locator(".bm-toolbox").isVisible(),false);
  assert.equal(await page.locator("#screen-trip .map-panel").isVisible(),false);

  // Validación visible en pantalla: no se crea una demo incompleta.
  await page.locator("#simple-next").click();
  assert.match(await page.locator("#simple-location-error").innerText(),/lugar de partida/);
  assert.equal(await page.locator("#trip-detail").isVisible(),false);

  // Mapa opcional, no GPS automático.
  await page.locator("#neo-map-toggle").click();
  assert.equal(await page.locator("#neo-map-toggle").getAttribute("aria-expanded"),"true");
  assert.ok(await page.getByRole("button",{name:"1. Marcar partida"}).isVisible());
  assert.ok(await page.locator("#screen-trip .map-panel").isVisible());
  await page.locator(".neo-map-close").click();
  assert.equal(await page.locator("#neo-map-toggle").getAttribute("aria-expanded"),"false");

  // Destinos rápidos, modalidad, confirmación y simulación del conductor.
  await page.locator("#origin").fill("Terminal de Ómnibus");
  await page.locator("#destination").fill("Hospital Municipal");
  assert.equal(await page.locator("#destination").inputValue(),"Hospital Municipal");
  assert.equal(await page.locator("#simple-location-error").isVisible(),false);
  await page.locator("#simple-next").click();
  assert.ok(await page.locator("#simple-review").isVisible());
  assert.equal(await page.locator("#origin").isVisible(),false);
  await page.locator("#simple-edit").click();
  assert.ok(await page.locator("#origin").isVisible());
  await page.locator("#simple-next").click();
  await page.locator("#order").click();
  assert.ok(await page.locator("#trip-detail").isVisible());
  await page.locator("#neo-try-driver").waitFor({state:"visible",timeout:3000});
  assert.equal(await page.locator(".neo-trip-progress li").count(),3);
  await page.locator("#neo-try-driver").click();
  assert.ok(await page.locator("#driver-panel").isVisible());
  await page.locator("#driver-accept").click();
  await page.locator("#driver-finish").click();
  await page.locator("#tab-passenger").click();
  assert.match(await page.locator("#trip-status").innerText(),/finalizado/i);
  await page.locator("#reset").click();
  assert.ok(await page.locator("#request-form").isVisible());
  await page.locator('button[data-open="home"]').last().click();
  assert.ok(await page.locator("#screen-home").isVisible());
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth);
  assert.ok(overflow<=1,"desborde horizontal en "+width+"px: "+overflow);
  await ctx.close();
 }
 assert.deepEqual(errors,[],"Sin errores JavaScript en tamaños móviles");
 console.log("BM Viajes · NEO UX completa OK: 360, 390 y 768 px");
}finally{await browser.close();}
