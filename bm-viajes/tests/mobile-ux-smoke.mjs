// Smoke visual y funcional local; no accede a Cloudflare ni crea viajes reales.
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
  const response=await page.goto("http://127.0.0.1:8765/bm-viajes/",{waitUntil:"domcontentloaded"});
  assert.equal(response.status(),200);
  await page.locator(".bm-entry-links a").first().waitFor();
  assert.equal(await page.locator(".bm-entry-links a").count(),2);
  assert.ok(await page.locator('a[href="./conductores.html"]').first().isVisible());
  await page.locator(".destination-search").click();
  assert.ok(await page.locator("#screen-trip").isVisible());
  assert.ok(await page.getByRole("button",{name:"1. Marcar partida"}).isVisible());
  assert.equal(await page.locator(".bm-journey-steps li").count(),3);
  await page.locator("#origin").fill("Terminal de Ómnibus");
  await page.locator("#destination").fill("Hospital Municipal");
  assert.match(await page.locator(".bm-field-hint").innerText(),/Elegí la modalidad/);
  await page.locator("#order").click();
  assert.ok(await page.locator("#trip-detail").isVisible());
  await page.locator("#reset").click();
  await page.locator("#tab-driver").click();
  assert.ok(await page.locator("#driver-panel").isVisible());
  await page.locator('button[data-open="home"]').last().click();
  assert.ok(await page.locator("#screen-home").isVisible());
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth);
  assert.ok(overflow<=1,"desborde horizontal en "+width+"px: "+overflow);
  await ctx.close();
 }
 assert.deepEqual(errors,[],"Sin errores JavaScript en tamaños móviles");
 console.log("BM Viajes · Mobile UX OK: 360, 390 y 768 px");
}finally{await browser.close();}
