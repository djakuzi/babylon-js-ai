// Semantic UI, actual reported Babylon values and resource ownership.
const assert=require('node:assert/strict');
const path=require('node:path');
const resource=require('./lab-resource-audit.cjs');
const {capture,setSlider,resizeAndRestore}=require('./geometry-transform-lab-audit.cjs');
const near=(a,b)=>assert.ok(Number.isFinite(a)&&Math.abs(a-b)<1e-5,a+' != '+b);
const vec=(a,b)=>{assert.equal(a.length,b.length);a.forEach((v,i)=>near(v,b[i]));};
const baseline={enabled:true,alpha:1,near:.1,y:1,scale:1,angle:Math.PI/2};
async function auditBrokenScene(args){
 const {lab,canvas}=args,page=canvas.page(),states=[];
 const fault=lab.getByRole('combobox',{name:'Сценарий',exact:true});
 const check=lab.getByRole('button',{name:'Проверить исправление',exact:true});
 const reset=lab.getByRole('button',{name:'Сброс сценария',exact:true});
 const code=lab.locator('.lab-code pre code');
 const read=async()=>JSON.parse(await code.innerText());
 async function waitValues(expected){
  await page.waitForFunction(expected=>{
   try{
    const s=JSON.parse(document.querySelector('[aria-label="Broken Scene"] .lab-code pre code')?.textContent||'');
    return Object.entries(expected).every(([k,v])=>typeof v==='number'?Math.abs(s[k]-v)<1e-5:s[k]===v);
   }catch{return false;}
  },expected,{timeout:30000});
  const s=await read();
  assert.equal(s.meshes,3);assert.equal(s.vertices,24);assert.equal(s.indices,36);assert.equal(s.camera,'observer');assert.equal(s.material,'container-material');assert.equal(s.visible,true);near(s.visibility,1);near(s.far,40);
  vec(s.worldPosition,[0,expected.y,0]);vec(s.worldPivot,[0,expected.y,0]);
  // Camera points from (0,2,-8) to (0,1,0). Its view-space Z
  // is the dot product against normalized forward (0,-1,8).
  const a=expected.angle,halfX=1.5*expected.scale,halfY=expected.scale,halfZ=.4*expected.scale;
  const depthCenter=(2-expected.y+64)/Math.sqrt(65);
  const extent=(halfY+8*(Math.abs(Math.sin(a))*halfX+Math.abs(Math.cos(a))*halfZ))/Math.sqrt(65);
  near(s.depthMin,depthCenter-extent);near(s.depthMax,depthCenter+extent);
  assert.equal(s.depthState,s.depthMax<expected.near?'outside-near':s.depthMin>40?'outside-far':s.depthMin<expected.near||s.depthMax>40?'intersects':'inside-depth');
  return s;
 }
 const cases=[
  ['disabled','enabled',false,'mesh.isEnabled()'],
  ['transparent','alpha',0,'material.alpha'],
  ['clipped','near',10,'camera.minZ'],
  ['position','y',12,'mesh.position.y'],
  ['scale','scale',0,'mesh.scaling'],
  ['radians','angle',90,'mesh.rotation.y (рад)']
 ];
 let resize;
 for(const [id,key,bad,label] of cases){
  await fault.selectOption(id);await reset.click();
  const broken={...baseline,[key]:bad},before=await waitValues(broken);
  await check.click();await lab.getByRole('status').filter({hasText:'Проверка не пройдена'}).waitFor();
  const brokenFile=await capture(args,'broken-runtime-'+id+'-broken');
  if(id==='clipped'){
   resize=await resizeAndRestore(args,args.id,'broken-runtime-clipped');
   assert.deepEqual(await waitValues(broken),before);
  }
  if(key==='enabled')await lab.getByRole('checkbox',{name:label,exact:true}).check();
  else await lab.getByRole('combobox',{name:label,exact:true}).selectOption(String(baseline[key]));
  const repaired=await waitValues(baseline);
  await check.click();await lab.getByRole('status').filter({hasText:'Исправление принято'}).waitFor();
  const repairedFile=await capture(args,'broken-runtime-'+id+'-repaired');
  states.push({id,before,repaired,brokenFile,repairedFile});
  await reset.click();assert.deepEqual(await waitValues(broken),before);
 }
 await fault.selectOption('disabled');await reset.click();await waitValues({...baseline,enabled:false});
 return {states,resize};
}
async function auditMetrics(args){
 const {lab,canvas,id,output,mode,positionCanvas}=args,page=canvas.page(),states=[];
 const table=lab.getByRole('table',{name:'Сравнение замеров'});
 const recordButton=lab.getByRole('button',{name:'Зафиксировать замер',exact:true});
 const stats=lab.locator('.academy-stat-grid strong');
 const readSnapshot=async()=>(await resource.events(page)).filter(e=>e.id===id&&e.phase==='parameters-applied').at(-1)?.snapshot;
 let base;
 async function waitCount(count){
  await positionCanvas(canvas);
  await page.waitForFunction(({id,count})=>{
   const s=window.__qaLabEvents?.filter(e=>e.id===id&&e.phase==='parameters-applied').at(-1)?.snapshot;
   const values=[...document.querySelectorAll('[aria-label="Metrics Lab"] .academy-stat-grid strong')].map(e=>Number(e.textContent));
   return s?.count===count&&values.length===6&&values.every(Number.isFinite)&&values[0]>0&&values[1]>0&&values[2]===count+3&&values[4]===s.vertices&&values[5]===s.indices;
  },{id,count},{timeout:30000});
  const snapshot=await readSnapshot(),values=(await stats.allTextContents()).map(Number);
  assert.equal(snapshot.baseIdentities,true);assert.equal(snapshot.extrasValid,true);
  assert.equal(snapshot.meshes,count+3);assert.equal(snapshot.extraIds.length,count);assert.equal(new Set(snapshot.extraIds).size,count);
  assert.equal(snapshot.extraBuilds-snapshot.extraDisposals,count);
  assert.ok(snapshot.base.every(m=>!snapshot.extraIds.includes(m.id)));
  base??=snapshot.base;
  assert.deepEqual(snapshot.base,base);
  assert.equal(snapshot.vertices,base.reduce((n,m)=>n+m.vertices,0)+24*count);
  assert.equal(snapshot.indices,base.reduce((n,m)=>n+m.indices,0)+36*count);
  assert.ok(values[3]>=0&&values[3]<=snapshot.meshes);
  return {snapshot,values};
 }
 async function record(count,name){
  await setSlider(lab,'Дополнительные кубы',count);
  const measured=await waitCount(count);
  const file=await capture(args,'metrics-runtime-'+name);
  await recordButton.click();
  const rows=await table.locator('tbody tr').evaluateAll(rows=>rows.map(r=>Array.from(r.cells,c=>Number(c.textContent))));
  const entry=rows.find(r=>r[0]===count);
  assert.ok(entry);assert.equal(entry[1],measured.snapshot.meshes);assert.equal(entry[3],measured.snapshot.vertices);assert.equal(entry[4],measured.snapshot.indices);
  assert.ok(entry[2]>=0&&entry[2]<=entry[1]);assert.ok(entry[5]>0&&entry[6]>0);
  // FPS is rounded to .1 and interval to .01 independently.
  const min=1000/(entry[5]+.05)-.005,max=1000/Math.max(.0001,entry[5]-.05)+.005;
  assert.ok(entry[6]>=min-1e-6&&entry[6]<=max+1e-6);
  assert.equal(new Set(rows.map(r=>r[0])).size,rows.length);
  states.push({name,count,...measured,entry,file});
  return measured.snapshot;
 }
 await record(0,'baseline');
 const first=await record(100,'100');
 const high=await record(200,'200');
 assert.ok(first.extraIds.every(i=>!high.extraIds.includes(i)));
 assert.ok(high.extraDisposals>=first.extraBuilds);
 const resize=await resizeAndRestore(args,id,'metrics-runtime-200');
 const resized=await waitCount(200);assert.deepEqual(resized.snapshot,high);
 const again=await record(200,'200-repeated');assert.deepEqual(again,high);
 assert.equal(await table.locator('tbody tr').count(),3);
 await lab.getByRole('button',{name:'Сброс',exact:true}).click();
 const restored=await waitCount(0);assert.equal(restored.snapshot.extraBuilds,restored.snapshot.extraDisposals);
 assert.ok(restored.snapshot.extraDisposals>=high.extraBuilds);
 assert.equal(await table.locator('tbody tr').count(),3,'Reset scene must preserve journal');
 await record(0,'reset');assert.equal(await table.locator('tbody tr').count(),3);
 const journal=mode+'-metrics-runtime-journal.png';await lab.screenshot({path:path.join(output,journal),animations:'disabled'});
 await lab.getByRole('button',{name:'Очистить замеры',exact:true}).click();assert.equal(await table.count(),0);
 return {states,resize,journal,reset:restored.snapshot};
}
module.exports={auditBrokenScene,auditMetrics};
