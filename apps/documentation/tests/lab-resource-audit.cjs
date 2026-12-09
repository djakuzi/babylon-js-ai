// Events originate from actual Engine/Scene observables and runtime state.
// A detached canvas cannot prove that its rendering resources were freed.
const assert=require('node:assert/strict');
const path=require('node:path');
async function installLabObserver(page){
 await page.evaluate(()=>{
  document.documentElement.dataset.labAudit='true';
  const events=[];
  window.__qaLabEvents=events;
  window.addEventListener('academy:lab-audit',event=>events.push(structuredClone(event.detail)));
 });
}
async function events(page){return page.evaluate(()=>window.__qaLabEvents||[]);}
async function awaitEvent(page,phase,id){
 await page.waitForFunction(({phase,id})=>window.__qaLabEvents?.some(e=>e.phase===phase&&(id===null||e.id===id)),{phase,id},{timeout:30000});
 return (await events(page)).find(e=>e.phase===phase&&(id===null||e.id===id));
}
async function ready(page,previousId=null){
 await page.waitForFunction(id=>window.__qaLabEvents?.some(e=>e.phase==='ready'&&(id===null||e.id!==id)),previousId,{timeout:30000});
 const state=(await events(page)).find(e=>e.phase==='ready'&&(previousId===null||e.id!==previousId));
 assert.equal(state.scenes,1);assert.equal(state.sceneDisposals,0);assert.equal(state.engineDisposals,0);assert.equal(state.frames,0);
 return state;
}
async function released(page,id){
 const state=await awaitEvent(page,'released',id);
 assert.equal(state.sceneDisposals,1);assert.equal(state.engineDisposals,1);
 assert.deepEqual(state.disposalOrder,['scene','engine']);assert.equal(state.loops,0);assert.equal(state.scenes,0);
 assert.deepEqual(state.errors,[]);
 // Dispatch events after disposal and allow time for any queued callbacks.
 await page.evaluate(()=>window.dispatchEvent(new Event('resize')));
 await page.waitForTimeout(150);
 const all=(await events(page)).filter(e=>e.id===id);
 assert.equal(all.filter(e=>e.phase==='released').length,1);
 assert.equal(all.at(-1).phase,'released','Disposed runtime must not publish more events');
 return state;
}
async function verifyContextRestored(page,id){
 const all=(await events(page)).filter(e=>e.id===id);
 const lost=all.find(e=>e.phase==='context-lost'),restored=all.find(e=>e.phase==='context-restored');
 assert.ok(lost&&restored);assert.equal(lost.loops,0);assert.equal(lost.sceneDisposals,0);assert.equal(restored.engineDisposals,0);
 assert.ok(all.findIndex(e=>e.phase==='context-restored')>all.findIndex(e=>e.phase==='context-lost'));
 return {lost,restored};
}
async function auditManualFrames({lab,canvas,id,output,mode,positionCanvas}){
 const page=lab.page(),status=lab.getByRole('status').filter({hasText:'Выполнено вызовов scene.render()'}).locator('strong');
 const step=lab.getByRole('button',{name:'Следующий кадр',exact:true});
 const continuous=lab.getByRole('button',{name:'Непрерывный цикл',exact:true});
 const pause=lab.getByRole('button',{name:'Пауза цикла',exact:true});
 const frameEvents=async()=>(await events(page)).filter(e=>e.id===id&&e.phase==='frame');
 const latestStop=async()=>(await events(page)).filter(e=>e.id===id&&e.phase==='loop-stopped').at(-1);
 const count=async()=>Number(await status.innerText());
 const shots=[];
 const capture=async name=>{const file=mode+'-frame-controller-'+name+'.png';await positionCanvas(canvas);await canvas.screenshot({path:path.join(output,file),animations:'disabled'});shots.push(file);};
 const waitCount=async expected=>page.waitForFunction(n=>Number(document.querySelector('[aria-label="Frame Controller"] .lab-controls p[role="status"] strong')?.textContent)===n,expected,{timeout:30000});
 const stable=async expected=>{await page.waitForTimeout(250);assert.equal(await count(),expected);assert.equal((await latestStop()).frames,expected);assert.equal((await latestStop()).loops,0);};
 // Generic smoke has already executed one real visible frame.
 await waitCount(1);await stable(1);assert.equal((await frameEvents()).at(-1).frames,1);await capture('manual-1');
 for(let i=2;i<=3;i++){await step.click();await positionCanvas(canvas);await waitCount(i);await stable(i);await capture('manual-'+i);}
 assert.deepEqual((await frameEvents()).filter(e=>e.manual).map(e=>e.frames),[1,2,3]);
 await continuous.click();await positionCanvas(canvas);
 await page.waitForFunction(()=>Number(document.querySelector('[aria-label="Frame Controller"] .lab-controls p[role="status"] strong')?.textContent)>3,undefined,{timeout:30000});
 await pause.click();await positionCanvas(canvas);
 // DOM publishes the count from the click handler; effect stops the loop.
 // Wait for the actual stop and compare it to the final published UI count.
 await page.waitForFunction(id=>{const rows=window.__qaLabEvents.filter(e=>e.id===id&&e.phase==='loop-stopped');return rows.at(-1)?.frames>3&&rows.at(-1)?.loops===0;},id);
 const paused=await latestStop();assert.ok(paused.frames>3);await waitCount(paused.frames);await stable(paused.frames);await capture('paused');
 const before=await canvas.evaluate(node=>({buffer:[node.width,node.height],width:node.clientWidth,style:node.getAttribute('style')}));
 try{
  await canvas.evaluate((node,width)=>{node.style.width=Math.floor(width*.75)+'px';},before.width);
  await page.waitForFunction(({id,before})=>window.__qaLabEvents.some(e=>e.id===id&&e.phase==='resized'&&e.before[0]===before[0]&&e.buffer[0]!==before[0]),{id,before:before.buffer},{timeout:30000});
  assert.equal(await canvas.getAttribute('data-rendered'),null);await stable(paused.frames);
  await step.click();await positionCanvas(canvas);await waitCount(paused.frames+1);await stable(paused.frames+1);await capture('resized-step');
 }finally{
  await canvas.evaluate((node,style)=>{if(style===null)node.removeAttribute('style');else node.setAttribute('style',style);},before.style);
 }
 await page.waitForFunction(({w,h})=>{const node=document.querySelector('[aria-label="Frame Controller"] .lab-canvas');return node?.width===w&&node?.height===h;},{w:before.buffer[0],h:before.buffer[1]},{timeout:30000});
 await stable(paused.frames+1);
 await step.click();await positionCanvas(canvas);await waitCount(paused.frames+2);await stable(paused.frames+2);await capture('restored-step');
 return {manualFrames:3,paused,finalCount:await count(),shots,resizes:(await events(page)).filter(e=>e.id===id&&e.phase==='resized')};
}
module.exports={installLabObserver,events,ready,released,verifyContextRestored,auditManualFrames};
