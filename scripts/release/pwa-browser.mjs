import assert from 'node:assert/strict';
import {join} from 'node:path';
export async function auditPwa(browser,base,output){
 const context=await browser.newContext({viewport:{width:1440,height:1000},serviceWorkers:'allow'});
 const page=await context.newPage();page.setDefaultTimeout(60000);
 const url=route=>new URL(route,base).href;
 try{
  await page.goto(url(''),{waitUntil:'load'});
  const manifestUrl=await page.locator('link[rel=manifest]').getAttribute('href');
  assert.equal(new URL(manifestUrl,base).href,url('pwa/manifest.webmanifest'));
  const manifest=await(await context.request.get(url('pwa/manifest.webmanifest'))).json();
  assert.equal(manifest.display,'standalone');
  assert.equal(new URL(manifest.scope,url('pwa/manifest.webmanifest')).href,base.href);
  await page.waitForFunction(()=>navigator.serviceWorker.controller?.scriptURL.endsWith('/academy-sw.js'));
  const download=page.getByRole('button',{name:'Скачать курс для офлайн-работы'});
  await download.click();
  await page.getByRole('button',{name:'Удалить офлайн-копию'}).waitFor({timeout:240000});
  await page.screenshot({path:join(output,'academy-pwa-ready.png'),fullPage:true});
  // Scope is a shared origin; the worker must explicitly bypass technical routes.
  const docs=await page.goto(url('docs/'),{waitUntil:'load'});
  assert.equal(docs.status(),200);assert.equal(docs.fromServiceWorker(),false);
  await page.goto(url(''),{waitUntil:'load'});
  await context.setOffline(true);
  const lesson=await page.goto(url('learn/beginner/beginner-introduction-graphics/'),{waitUntil:'load'});
  assert.equal(lesson.status(),200);assert.equal(lesson.fromServiceWorker(),true);
  await page.locator('h1').first().waitFor();
  await page.getByText('Нет соединения.',{exact:false}).first().waitFor();
  await page.goto(url('labs/transform/'),{waitUntil:'load'});
  await page.getByRole('button',{name:'Запустить 3D',exact:true}).click();
  await page.locator('.lab-viewport[data-viewport-state=ready] canvas').waitFor({timeout:60000});
  await page.screenshot({path:join(output,'academy-pwa-offline-lab.png')});
  await page.goto(url(''),{waitUntil:'load'});
  await page.getByRole('button',{name:'Удалить офлайн-копию'}).click();
  await page.getByRole('button',{name:'Скачать курс для офлайн-работы'}).waitFor();
  await context.setOffline(false);
  return {standaloneManifest:true,technicalBypass:true,offlineLesson:true,offlineWebGL:true,removeOffline:true};
 }finally{await context.close();}
}
