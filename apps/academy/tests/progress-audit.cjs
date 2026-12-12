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
  await a.goto(route);
  const unrelated={'babylon-academy:capstone:v1':'{"ratings":{"geometry":2},"evidence":"saved"}','3d-academy:progress:v2:other':JSON.stringify({schemaVersion:2,courseId:'other',lessons:{[id]:'mastered'}}),'academy:pwa:offer-dismissed':String(Date.now()),theme:'dark'};
  await a.evaluate(({id,unrelated})=>{localStorage.setItem('babylon-academy:progress:v1',JSON.stringify({[id]:'studied'}));for(const [k,v] of Object.entries(unrelated))localStorage.setItem(k,v);},{id,unrelated});
  await a.reload();await b.goto(route);
  await a.waitForFunction(()=>document.querySelector('[id^="progress-beginner-"]')?.value==='studied');
  await b.waitForFunction(()=>document.querySelector('[id^="progress-beginner-"]')?.value==='studied');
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
  await a.reload();await a.waitForFunction(()=>{const el=document.querySelector('[id^="progress-beginner-"]');return el&&!el.disabled&&el.value==='';});
  const saved=await a.evaluate(()=>({v1:JSON.parse(localStorage.getItem('babylon-academy:progress:v1')),v2:JSON.parse(localStorage.getItem('3d-academy:progress:v2:babylon'))}));
  assert.deepEqual(saved,{v1:{[id]:'studied'},v2:{schemaVersion:2,courseId:'babylon',lessons:{}}});
  assert.deepEqual(await a.evaluate(keys=>Object.fromEntries(keys.map(k=>[k,localStorage.getItem(k)])),Object.keys(unrelated)),unrelated);
 }finally{await context.close();}
 const blocked=await browser.newContext();
 try{
  await blocked.addInitScript(()=>{const original=Storage.prototype.setItem;Object.defineProperty(Storage.prototype,'setItem',{configurable:true,value(key,value){if(key==='3d-academy:progress:v2:babylon')throw new Error('test quota');return original.call(this,key,value);}});});
  const p=await blocked.newPage();
  await p.goto(route);
  await p.getByLabel('Ваш результат',{exact:true}).selectOption('applied');
  await p.getByText(/Хранилище недоступно; изменения остаются в памяти/).waitFor();
  assert.equal(await p.getByLabel('Ваш результат',{exact:true}).inputValue(),'applied');
 }finally{await blocked.close();}
 console.log('Progress UI: persistence, cross-tab updates, deletion and fallback passed.');
}
module.exports={auditProgress};
