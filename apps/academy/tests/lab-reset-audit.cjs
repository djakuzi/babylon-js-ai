const assert=require('node:assert/strict');

// Snapshot semantic controls, not timestamps, FPS or transient WebGL status.
// Includes disabled state because tabs can enable a different parameter set.
async function controls(lab){
 return lab.evaluate(root=>Array.from(root.querySelectorAll('input,select,button[aria-pressed]')).map(node=>{
  if(node instanceof HTMLInputElement)return {kind:node.type,label:node.getAttribute('aria-label')||node.closest('label')?.textContent?.trim()||'',value:node.type==='checkbox'||node.type==='radio'?node.checked:node.value,disabled:node.disabled};
  if(node instanceof HTMLSelectElement)return {kind:'select',label:node.getAttribute('aria-label')||'',value:node.value,disabled:node.disabled};
  return {kind:'toggle',label:node.textContent?.trim()||'',value:node.getAttribute('aria-pressed'),disabled:node.disabled};
 }));
}

async function auditReset(lab,id){
 // Manual frame count resets on disposal/restart. Rubric is a persistent
 // learner draft: it must not be erased by a generic reset test.
 if(id==='frame-controller'||id==='rubric')return false;
 const reset=lab.getByRole('button',{name:id==='broken-scene'?'Сброс сценария':'Сброс',exact:true});
 await reset.waitFor({state:'visible'});
 assert.equal(await reset.count(),1,'Reset must be unambiguous: '+id);
 if(id==='lifecycle'){
  const status=lab.getByRole('status').first();
  const before=await status.innerText();
  await lab.getByRole('button',{name:'Создать Engine',exact:true}).click();
  assert.notEqual(await status.innerText(),before);
  await reset.click();
  assert.equal(await status.innerText(),before);
  return true;
 }
 if(id==='frame-explorer'){
  const next=lab.getByRole('button',{name:'Следующий этап',exact:true});
  const previous=lab.getByRole('button',{name:'Назад',exact:true});
  assert.equal(await previous.isDisabled(),true);
  assert.equal(await next.isEnabled(),true);
  for(let i=0;i<3;i++)await next.click();
  assert.equal(await next.isDisabled(),true);
  assert.equal(await previous.isEnabled(),true);
  await reset.click();
  assert.equal(await previous.isDisabled(),true);
  assert.equal(await next.isEnabled(),true);
  return true;
 }
 const before=await controls(lab);
 assert.ok(before.length>0,'Missing controls: '+id);
 // Exercise a slider and, where available, a toggle or alternate tab.
 const slider=lab.locator('input[type=range]:enabled').first();
 if(await slider.count()){
  const {value,min,max}=await slider.evaluate(node=>({value:node.value,min:node.min,max:node.max}));
  assert.notEqual(min,max,'Range must allow a change');
  await slider.press(Number(value)===Number(max)?'Home':'End');
 }
 const checkbox=lab.locator('input[type=checkbox]:enabled').first();
 if(await checkbox.count())await checkbox.setChecked(!(await checkbox.isChecked()));
 // Fullscreen is a viewport preference, not a transformation parameter.
 const toggleScope=id==='transform'?lab.getByRole('group',{name:'Тип трансформации',exact:true}):lab;
 const alternate=toggleScope.locator('button[aria-pressed=false]:enabled').first();
 if(await alternate.count())await alternate.click();
 const changed=await controls(lab);
 assert.notDeepEqual(changed,before,'Experiment did not change: '+id);
 await reset.click();
 // Wait for React to commit the control state, without a fixed delay.
 let restored=false;
 for(let i=0;i<20;i++){
  const after=await controls(lab);
  try{assert.deepEqual(after,before);restored=true;break;}catch{
   await lab.evaluate(()=>new Promise(resolve=>requestAnimationFrame(resolve)));
  }
 }
 assert.deepEqual(await controls(lab),before,'Reset did not restore original control state: '+id);
 assert.ok(restored,'Reset did not stabilize within the frame budget: '+id);
 return true;
}
module.exports={auditReset};
