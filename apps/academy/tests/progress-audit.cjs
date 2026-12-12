const assert=require('node:assert/strict');
const registry=require('../../../courses/babylon/curriculum/beginner/registry.json');
const ready=registry.modules.flatMap(m=>m.lessons).filter(l=>l.status==='ready');
async function auditProgress(browser,address){
 if(!ready.length){console.log('Progress UI: skipped (no ready lessons; release gate requires all ready).');return;}
 const id=ready[0].id, route=address+'courses/babylon/learn/beginner/'+id+'/';
 const context=await browser.newContext();
 try{
  const a=await context.newPage(),b=await context.newPage();
  await b.bringToFront();
  await Promise.all([a.goto(route),b.goto(route)]);
  const select=p=>p.getByLabel('Ваш результат',{exact:true});
  await select(a).selectOption('applied');
  await b.waitForFunction(()=>document.querySelector('[id^="progress-beginner-"]')?.value==='applied');
  await a.reload();
  await a.waitForFunction(()=>document.querySelector('[id^="progress-beginner-"]')?.value==='applied');
  await b.goto(address+'courses/babylon/beginner/');
  await b.locator('progress[aria-label="Практический прогресс Beginner"]').waitFor();
  await b.waitForFunction(()=>document.querySelector('progress[aria-label="Практический прогресс Beginner"]')?.value===1);
  await select(a).selectOption('');
  await b.waitForFunction(()=>document.querySelector('progress[aria-label="Практический прогресс Beginner"]')?.value===0);
 }finally{await context.close();}
 const blocked=await browser.newContext();
 try{
  await blocked.addInitScript(()=>{const original=Storage.prototype.setItem;Object.defineProperty(Storage.prototype,'setItem',{configurable:true,value(key,value){if(key==='babylon-academy:progress:v1')throw new Error('test quota');return original.call(this,key,value);}});});
  const p=await blocked.newPage();
  await p.goto(route);
  await p.getByLabel('Ваш результат',{exact:true}).selectOption('applied');
  await p.getByText(/Хранилище недоступно; изменения остаются в памяти/).waitFor();
  assert.equal(await p.getByLabel('Ваш результат',{exact:true}).inputValue(),'applied');
 }finally{await blocked.close();}
 console.log('Progress UI: persistence, cross-tab updates, deletion and fallback passed.');
}
module.exports={auditProgress};
