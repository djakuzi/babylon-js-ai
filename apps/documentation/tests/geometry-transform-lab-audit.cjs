// Actual Babylon geometry, guides and world transform snapshots from the
// existing read-only SceneCanvas opt-in. The expected values are independent.
const assert=require('node:assert/strict');
const path=require('node:path');
const resource=require('./lab-resource-audit.cjs');
const near=(a,b)=>assert.ok(Number.isFinite(a)&&Math.abs(a-b)<1e-5,a+' != '+b);
const vec=(a,b)=>{assert.equal(a.length,b.length);a.forEach((v,i)=>near(v,b[i]));};
const stats=async lab=>(await lab.locator('.academy-stat-grid strong').allTextContents()).map(Number);
const last=async(page,id)=>(await resource.events(page)).filter(e=>e.id===id&&e.phase==='parameters-applied').at(-1)?.snapshot;
async function waitSnapshot(page,id,expected){
 await page.waitForFunction(({id,expected})=>{
  const s=window.__qaLabEvents?.filter(e=>e.id===id&&e.phase==='parameters-applied').at(-1)?.snapshot;
  return !!s&&Object.entries(expected).every(([key,value])=>Array.isArray(value)?Array.isArray(s[key])&&value.length===s[key].length&&value.every((n,i)=>typeof n==='number'?Math.abs(n-s[key][i])<1e-5:n===s[key][i]):s[key]===value);
 },{id,expected},{timeout:30000});
 return last(page,id);
}
async function setSlider(lab,name,target){
 const slider=lab.getByRole('slider',{name,exact:true});
 const range=await slider.evaluate(el=>({min:Number(el.min),max:Number(el.max),step:Number(el.step),value:el.valueAsNumber}));
 assert.ok(target>=range.min&&target<=range.max&&range.step>0);
 if(target===range.min)await slider.press('Home');
 else if(target===range.max)await slider.press('End');
 else{
  // Use the nearest edge only when cheaper than staying at the current value.
  const distances=[Math.abs(range.value-target),target-range.min,range.max-target];
  const nearest=distances.indexOf(Math.min(...distances));
  if(nearest===1)await slider.press('Home');if(nearest===2)await slider.press('End');
  const current=Number(await slider.inputValue());
  for(let i=0;i<Math.round(Math.abs(current-target)/range.step);i++)await slider.press(target>current?'ArrowRight':'ArrowLeft');
 }
 near(Number(await slider.inputValue()),target);
}
async function capture({canvas,output,mode,positionCanvas},label){
 await positionCanvas(canvas);
 await canvas.page().evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
 const file=mode+'-'+label+'.png';await canvas.screenshot({path:path.join(output,file),animations:'disabled'});return file;
}
async function resizeAndRestore(args,id,label){
 const {canvas,positionCanvas}=args,page=canvas.page();
 const before=await canvas.evaluate(el=>({width:el.clientWidth,buffer:[el.width,el.height],style:el.getAttribute('style')}));
 let resized,resizeFile;
 try{
  await canvas.evaluate((el,w)=>el.style.width=Math.floor(w*.75)+'px',before.width);
  await page.waitForFunction(({id,before})=>window.__qaLabEvents?.some(e=>e.id===id&&e.phase==='resized'&&e.before[0]===before[0]&&e.buffer[0]!==before[0]),{id,before:before.buffer},{timeout:30000});
  await positionCanvas(canvas);await canvas.waitFor({state:'visible'});
  await page.waitForFunction(()=>document.querySelector('.lab-canvas[data-rendered=true]'),undefined,{timeout:30000});
  resized=await canvas.evaluate(el=>[el.width,el.height]);assert.notEqual(resized[0],before.buffer[0]);resizeFile=await capture(args,label+'-resized');
 }finally{await canvas.evaluate((el,style)=>{if(style===null)el.removeAttribute('style');else el.setAttribute('style',style);},before.style);}
 await page.waitForFunction(({w,h})=>{const el=document.querySelector('.lab-canvas');return el?.width===w&&el?.height===h;},{w:before.buffer[0],h:before.buffer[1]},{timeout:30000});
 await positionCanvas(canvas);await page.waitForFunction(()=>document.querySelector('.lab-canvas[data-rendered=true]'),undefined,{timeout:30000});
 return {before:before.buffer,resized,resizeFile,restoredFile:await capture(args,label+'-restored')};
}
function validateGeometry(s,shape,size,detail,wireframe,normals){
 const expected=shape==='box'?[24,36]:shape==='plane'?[4,6]:shape==='sphere'?({4:[91,432],8:[231,1200],16:[703,3888],32:[2415,13872]})[detail]:({4:[22,48],8:[38,96],16:[70,192],32:[134,384]})[detail];
 assert.ok(expected);assert.deepEqual([s.vertices,s.indices],expected);
 assert.equal(s.positions,s.vertices*3);assert.equal(s.normals,s.vertices*3);
 assert.ok(s.indexRange[0]>=0&&s.indexRange[1]<s.vertices);assert.equal(s.indices%3,0);
 assert.equal(s.meshCount,2);assert.equal(s.builds-s.meshDisposals,1);assert.equal(s.builds-s.guideDisposals,1);
 assert.equal(s.materialAttached,true);assert.equal(s.wireframe,wireframe);assert.equal(s.disableLighting,wireframe);assert.equal(s.guideEnabled,normals);
 assert.ok(typeof s.geometryId==='string'&&s.geometryId.length>0);
 vec(s.scale,[1,1,1]);
 const half=[size/2,size/2,shape==='plane'?0:size/2];
 vec(s.bounds.min,half.map(v=>-v));vec(s.bounds.max,half);
 assert.ok(s.sampleCount>0&&s.sampleCount<=180);assert.equal(s.guideVertices,s.sampleCount*8);
 for(const sample of s.samples){
  const n=sample.normal,len=Math.hypot(...n);assert.ok(len>0);
  const tip=sample.source.map((v,i)=>v+.24*n[i]/len);
  vec(sample.shaft,[...sample.source,...tip]);vec(sample.heads.slice(3,6),tip);vec(sample.heads.slice(12,15),tip);
 }
}
async function auditGeometryRuntime(args){
 const {lab,canvas,id}=args,page=canvas.page(),states=[];
 const record=async(name,shape,size,detail,wireframe,normals)=>{
  const key=[shape,size,['sphere','cylinder'].includes(shape)?detail:0].join(':');
  const s=await waitSnapshot(page,id,{key,wireframe,guideEnabled:normals});
  validateGeometry(s,shape,size,detail,wireframe,normals);
  await lab.locator('.academy-stat-grid[data-geometry-key="'+key+'"]').waitFor();
  assert.deepEqual(await stats(lab),[s.vertices,s.indices,s.indices/3]);
  states.push({name,snapshot:s,file:await capture(args,'geometry-runtime-'+name)});return s;
 };
 const unchanged=(a,b)=>{for(const key of ['meshId','geometryId','guideId','materialId','builds','meshDisposals','guideDisposals'])assert.equal(b[key],a[key],key);};
 const rebuilt=(a,b)=>{assert.notEqual(b.meshId,a.meshId);assert.notEqual(b.geometryId,a.geometryId);assert.notEqual(b.guideId,a.guideId);assert.equal(b.materialId,a.materialId);assert.ok(b.builds>a.builds);assert.equal(b.meshDisposals-a.meshDisposals,b.builds-a.builds);assert.equal(b.guideDisposals-a.guideDisposals,b.builds-a.builds);};
 const shape=label=>lab.getByRole('button',{name:label,exact:true}).click();
 const wire=lab.getByRole('checkbox',{name:'Wireframe',exact:true}),normals=lab.getByRole('checkbox',{name:'Вершинные нормали',exact:true});
 const initial=await record('initial','sphere',2,8,false,false);
 await wire.check();const w=await record('wire','sphere',2,8,true,false);unchanged(initial,w);
 await normals.check();const n=await record('normals','sphere',2,8,true,true);unchanged(w,n);
 await setSlider(lab,'Детализация',4);const low=await record('sphere4','sphere',2,4,true,true);rebuilt(n,low);
 await setSlider(lab,'Детализация',16);const medium=await record('sphere16','sphere',2,16,true,true);rebuilt(low,medium);
 await setSlider(lab,'Детализация',32);const high=await record('sphere32','sphere',2,32,true,true);rebuilt(medium,high);
 await setSlider(lab,'Размер примитива',1);const small=await record('sphere-small','sphere',1,32,true,true);rebuilt(high,small);assert.equal(small.vertices,high.vertices);assert.equal(small.indices,high.indices);
 await shape('Cylinder');await setSlider(lab,'Детализация',4);const cylinder=await record('cylinder4','cylinder',1,4,true,true);rebuilt(small,cylinder);
 await setSlider(lab,'Детализация',16);const cylinder16=await record('cylinder16','cylinder',1,16,true,true);rebuilt(cylinder,cylinder16);
 await setSlider(lab,'Размер примитива',3);const cylinderLarge=await record('cylinder-large','cylinder',3,16,true,true);rebuilt(cylinder16,cylinderLarge);assert.equal(cylinderLarge.indices,cylinder16.indices);
 await shape('Box');const box=await record('box','box',3,16,true,true);rebuilt(cylinderLarge,box);assert.equal(await lab.getByRole('slider',{name:'Детализация',exact:true}).isDisabled(),true);
 await shape('Plane');const plane=await record('plane','plane',3,16,true,true);rebuilt(box,plane);assert.equal(await lab.getByRole('slider',{name:'Детализация',exact:true}).isDisabled(),true);
 await lab.getByRole('button',{name:'Сброс',exact:true}).click();const reset=await record('reset','sphere',2,8,false,false);rebuilt(plane,reset);
 const resize=await resizeAndRestore(args,id,'geometry-runtime');unchanged(reset,await last(page,id));
 return {states,resize};
}
function validateTransform(s,p,deg,scale,wireframe,axes,initial){
 const rad=deg*Math.PI/180,c=Math.cos(rad),sin=Math.sin(rad);
 vec(s.position,p);vec(s.center,p);vec(s.rotation,[0,rad,0]);vec(s.scale,scale);
 vec(s.localMin,[-.8,-.6,-.45]);vec(s.localMax,[.8,.6,.45]);vec(s.localMarker,[.58,.72,.24]);assert.equal(s.markerParent,true);
 const marker=[.58*scale[0],.72*scale[1],.24*scale[2]];
 vec(s.markerWorld,[p[0]+marker[0]*c+marker[2]*sin,p[1]+marker[1],p[2]-marker[0]*sin+marker[2]*c]);
 const half=[.8*scale[0],.6*scale[1],.45*scale[2]];
 const worldHalf=[Math.abs(c)*half[0]+Math.abs(sin)*half[2],half[1],Math.abs(sin)*half[0]+Math.abs(c)*half[2]];
 vec(s.worldMin,p.map((v,i)=>v-worldHalf[i]));vec(s.worldMax,p.map((v,i)=>v+worldHalf[i]));
 assert.equal(s.vertices,24);assert.equal(s.indices,36);assert.equal(s.identities,true);
 assert.equal(s.meshCount,initial.meshCount);
 for(const key of ['meshId','geometryId','materialId'])assert.equal(s[key],initial[key],key);
 assert.equal(s.wireframe,wireframe);assert.deepEqual(s.axes,[axes,axes,axes]);
}
async function auditTransformRuntime(args){
 const {lab,canvas,id}=args,page=canvas.page(),states=[],zero=[0,0,0],unit=[1,1,1];
 const initial=await waitSnapshot(page,id,{position:zero,rotation:zero,scale:unit,wireframe:false,axes:[true,true,true]});
 const record=async(name,p,deg,scale,wireframe=false,axes=true)=>{
  const s=await waitSnapshot(page,id,{position:p,rotation:[0,deg*Math.PI/180,0],scale,wireframe,axes:[axes,axes,axes]});
  validateTransform(s,p,deg,scale,wireframe,axes,initial);
  vec(await stats(lab),[1.6*scale[0],1.2*scale[1],.9*scale[2]]);
  states.push({name,snapshot:s,file:await capture(args,'transform-runtime-'+name)});
 };
 const set=async(field,values)=>{
  const label={position:'Position',rotation:'Rotation',scale:'Scaling'}[field];
  await lab.getByRole('button',{name:label,exact:true}).click();
  for(const [i,axis] of ['X','Y','Z'].entries())await setSlider(lab,field+' '+axis,values[i]);
 };
 await record('initial',zero,0,unit);
 const p=[2,1,-1];await set('position',p);await record('position',p,0,unit);
 await set('rotation',[0,90,0]);await record('combined',p,90,unit);
 await lab.getByRole('status').filter({hasText:'Параметры совпали.'}).waitFor();
 await lab.getByRole('button',{name:'Сброс',exact:true}).click();
 await set('scale',[2,2,2]);await record('double',zero,0,[2,2,2]);
 await set('scale',[.5,.5,.5]);await record('half',zero,0,[.5,.5,.5]);
 await set('scale',[2,.5,1]);await record('nonuniform',zero,0,[2,.5,1]);
 await set('rotation',[0,90,0]);await record('nonuniform-rotated',zero,90,[2,.5,1]);
 await lab.getByRole('checkbox',{name:'Мировые оси',exact:true}).uncheck();
 await lab.getByRole('checkbox',{name:'Wireframe объекта',exact:true}).check();
 await record('wire-no-axes',zero,90,[2,.5,1],true,false);
 await lab.getByRole('button',{name:'Сброс',exact:true}).click();await record('reset',zero,0,unit);
 const resize=await resizeAndRestore(args,id,'transform-runtime');
 validateTransform(await last(page,id),zero,0,unit,false,true,initial);
 return {states,resize};
}

async function auditSpacePivotResize(args){
 const {lab,canvas,id,kind}=args;
 assert.ok(kind==='space'||kind==='pivot');
 const center=lab.getByTestId('space-center'),pivot=lab.getByTestId('space-pivot');
 const read=async()=>({center:await center.innerText(),pivot:kind==='pivot'?await pivot.innerText():null});
 const expected=kind==='space'?{center:'(0; 0; -2)',pivot:null}:{center:'(-1; 0; -1)',pivot:'(-1; 0; 0)'};
 const resetExpected={center:'(0; 0; 0)',pivot:kind==='pivot'?'(0; 0; 0)':null};
 const expectState=async state=>{
  await center.filter({hasText:state.center}).waitFor();
  if(state.pivot!==null)await pivot.filter({hasText:state.pivot}).waitFor();
  assert.deepEqual(await read(),state);
 };
 await expectState(resetExpected);
 if(kind==='space'){
  await setSlider(lab,'Смещение вдоль X',2);
  await lab.getByRole('button',{name:'Local',exact:true}).click();
 }else await lab.getByRole('button',{name:'Левый край',exact:true}).click();
 await setSlider(lab,'Вращение Y',90);
 await expectState(expected);
 const before=await read(),file=await capture(args,kind+'-runtime-before');
 // The generic smoke retains the exact Canvas node; verify non-default
 // parameters survive real CSS/buffer resize and reset remains independent.
 const resize=await resizeAndRestore(args,id,kind+'-runtime');
 await expectState(expected);
 const after=await read();
 const angle=Number(await lab.getByRole('slider',{name:'Вращение Y',exact:true}).inputValue());
 assert.equal(angle,90);
 assert.equal(await lab.getByRole('button',{name:kind==='space'?'Local':'Левый край',exact:true}).getAttribute('aria-pressed'),'true');
 if(kind==='space')assert.equal(Number(await lab.getByRole('slider',{name:'Смещение вдоль X',exact:true}).inputValue()),2);
 await lab.getByRole('button',{name:'Сброс',exact:true}).click();
 await expectState(resetExpected);
 assert.equal(Number(await lab.getByRole('slider',{name:'Вращение Y',exact:true}).inputValue()),0);
 assert.equal(await lab.getByRole('button',{name:kind==='space'?'World':'Центр',exact:true}).getAttribute('aria-pressed'),'true');
 if(kind==='space')assert.equal(Number(await lab.getByRole('slider',{name:'Смещение вдоль X',exact:true}).inputValue()),0);
 return {kind,before,after,reset:await read(),file,resize,resetFile:await capture(args,kind+'-runtime-reset')};
}
module.exports={auditGeometryRuntime,auditTransformRuntime,auditSpacePivotResize,validateGeometry,validateTransform,setSlider,capture,resizeAndRestore};
