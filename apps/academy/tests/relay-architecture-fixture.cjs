// Independent architecture exercise; no import from educational laboratories.
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const {substitute}=require('./getting-started-fixtures.cjs');

async function relayArchitectureVariant(data){
 const base=data.cases.find(c=>c.id==='dev-baseline');assert.ok(base);
 const lesson=await fs.readFile(path.resolve(__dirname,'../../../courses/babylon/curriculum/beginner/practice/beginner-practice-architecture-scene.mdx'),'utf8');
 const example=lesson.match(/\x60\x60\x60ts\n([\s\S]*?)\n\x60\x60\x60/);assert.ok(example);
 const relay=[
  "import { MeshBuilder, type Scene } from '@babylonjs/core';",
  'const d={deck:{width:6,height:.4,depth:4},body:{width:2.4,height:2,depth:2.4},roof:{width:2.8,height:.3,depth:2.8},mast:{height:2.5,diameter:.6,x:-2.25},beacon:{diameter:.4},door:{width:.7,height:1.35,depth:.12},panel:{width:.42,height:.42,depth:.08,x:.8,offsetY:1.35},facadeOffset:.03};',
  'export function createRelayGeometry(scene:Scene){',
  ' const deck=MeshBuilder.CreateBox("deck",d.deck,scene);deck.position.y=d.deck.height/2;',
  ' const body=MeshBuilder.CreateBox("body",d.body,scene);',
  ' const roof=MeshBuilder.CreateBox("roof",d.roof,scene);',
  ' const mast=MeshBuilder.CreateCylinder("mast",{height:d.mast.height,diameter:d.mast.diameter,tessellation:16},scene);mast.position.set(d.mast.x,d.deck.height+d.mast.height/2,0);',
  ' const beacon=MeshBuilder.CreateSphere("beacon",{diameter:d.beacon.diameter,segments:16},scene);beacon.position.set(d.mast.x,d.deck.height+d.mast.height+d.beacon.diameter/2,0);',
  ' const door=MeshBuilder.CreateBox("door",d.door,scene);door.position.set(0,d.deck.height+d.door.height/2,-d.body.depth/2-d.facadeOffset);',
  ' const panelLeft=MeshBuilder.CreateBox("panel-left",d.panel,scene),panelRight=MeshBuilder.CreateBox("panel-right",d.panel,scene);',
  ' panelLeft.position.set(-d.panel.x,d.deck.height+d.panel.offsetY,door.position.z);panelRight.position.set(d.panel.x,panelLeft.position.y,door.position.z);',
  ' const setBodyHeight=(height:number)=>{body.scaling.y=height/d.body.height;body.position.y=d.deck.height+height/2;roof.position.y=d.deck.height+height+d.roof.height/2;};',
  ' setBodyHeight(d.body.height);return {deck,body,roof,mast,beacon,door,panelLeft,panelRight,setBodyHeight};',
  '}'
 ].join('\n');
 const materials=[
  "import { Color3, StandardMaterial, type Scene } from '@babylonjs/core';",
  'export function createRelayMaterials(scene:Scene){',
  ' const make=(name:string,hex:string)=>{const m=new StandardMaterial(name,scene);m.diffuseColor=Color3.FromHexString(hex);m.specularColor=Color3.Black();return m;};',
  ' const deck=make("deck-surface","#526476"),body=make("body-surface","#527f96"),roof=make("roof-surface","#c6cdd3"),door=make("door-surface","#293b50"),accent=make("accent-surface","#e0b85a"),beacon=make("beacon-surface","#e46042"),panel=make("panel-surface","#68b9bc");',
  ' return {deck,body,roof,door,accent,beacon,panel};',
  '}'
 ].join('\n');
 const view=[
  "import { ArcRotateCamera, DirectionalLight, HemisphericLight, Vector3, Color3, type Scene } from '@babylonjs/core';",
  'export function createRelayView(scene:Scene,canvas:HTMLCanvasElement){',
  ' const camera=new ArcRotateCamera("camera",-Math.PI*.37,Math.PI*.32,12,new Vector3(0,1.5,0),scene);',
  ' camera.lowerRadiusLimit=7;camera.upperRadiusLimit=22;camera.lowerBetaLimit=.1;camera.upperBetaLimit=Math.PI/2;camera.minZ=.1;camera.maxZ=60;camera.fov=.8;camera.attachControl(canvas,true);',
  ' const key=new DirectionalLight("key",new Vector3(.4,-1,.6).normalize(),scene);key.intensity=.85;',
  ' const fill=new HemisphericLight("fill",Vector3.Up(),scene);fill.intensity=.5;fill.diffuse=new Color3(.85,.92,1);',
  ' return {camera,key,fill};',
  '}'
 ].join('\n');
 const world=[
  "import { Scene, Color4, type Engine } from '@babylonjs/core';",
  "import { createRelayGeometry } from './relay';",
  "import { createRelayMaterials } from './materials';",
  "import { createRelayView } from './view';",
  "import { createRelay as lessonContract } from './lesson-example';",
  'export function createWorld(engine:Engine,canvas:HTMLCanvasElement){',
  ' const scene=new Scene(engine);',
  ' try{scene.clearColor=new Color4(.055,.09,.13,1);',
  ' const example=[2,2.5].map(bodyHeight=>{const result=lessonContract(scene,{deckHeight:.4,bodyHeight,roofHeight:.3});return {bodyHeight,roofY:result.roofY,sameScene:result.scene===scene};});',
  ' const objects=createRelayGeometry(scene),materials=createRelayMaterials(scene),view=createRelayView(scene,canvas);',
  ' objects.deck.material=materials.deck;objects.body.material=materials.body;objects.roof.material=materials.roof;objects.mast.material=materials.accent;objects.beacon.material=materials.beacon;objects.door.material=materials.door;objects.panelLeft.material=materials.panel;objects.panelRight.material=materials.panel;',
  ' return {scene,objects,materials,example,...view};',
  ' }catch(error){scene.dispose();throw error;}',
  '}'
 ].join('\n');
 let main=substitute(base.main,'let disposed = false;',[
  'let disposed = false;',
  'const controls=new AbortController();let completed=0,ownEvents=0,resizeCalls=0,sceneDisposals=0,engineDisposals=0;',
  'scene.onDisposeObservable.add(()=>{sceneDisposals++;});engine.onDisposeObservable.add(()=>{engineDisposals++;});',
  'const {objects,materials,camera}=world;',
  'const meshes=[objects.deck,objects.body,objects.roof,objects.mast,objects.beacon,objects.door,objects.panelLeft,objects.panelRight];',
  'const geometries=meshes.map(m=>m.geometry),originalMaterials=meshes.map(m=>m.material);',
  'const lifecycle=()=>({completed,ownEvents,resizeCalls,sceneDisposals,engineDisposals,disposed,loops:engine.activeRenderLoops.length});',
  'const bounds=(m:typeof objects.deck)=>{m.computeWorldMatrix(true);const b=m.getBoundingInfo().boundingBox;return {name:m.name,min:b.minimumWorld.asArray(),max:b.maximumWorld.asArray(),position:m.getAbsolutePosition().asArray(),vertices:m.getTotalVertices(),indices:m.getTotalIndices(),material:m.material?.name};};',
  'const describe=()=>({example:world.example,meshes:meshes.map(bounds),identities:meshes.every((m,i)=>scene.meshes.includes(m)&&m.geometry===geometries[i]&&m.material===originalMaterials[i]),panelShared:objects.panelLeft.material===objects.panelRight.material,distinctSurfaces:new Set(Object.values(materials)).size,sceneCount:engine.scenes.length,meshCount:scene.meshes.length,materialCount:scene.materials.length,lightCount:scene.lights.length,orbit:[camera.alpha,camera.beta,camera.radius],css:[canvas.clientWidth,canvas.clientHeight],buffer:[engine.getRenderWidth(),engine.getRenderHeight()],...lifecycle()});',
  'const actions:Record<string,()=>void>={tall:()=>objects.setBodyHeight(2.5),reset:()=>objects.setBodyHeight(2),facade:()=>{camera.alpha=-Math.PI/2;camera.beta=Math.PI/2;},overview:()=>{camera.alpha=-Math.PI*.37;camera.beta=Math.PI*.32;},close:()=>dispose()};',
  'Object.assign(window,{__qaArchitecture:describe,__qaArchitectureLifecycle:lifecycle});'
 ].join('\n'));
 main=substitute(main,'const render = () => { if (!disposed) scene.render(); };','const render = () => { if (!disposed) {scene.render();completed++;} };');
 main=substitute(main,'const resize = () => { if (!disposed) engine.resize(); };','const resize = () => { if (!disposed) {engine.resize();resizeCalls++;} };');
 main=substitute(main,"  window.removeEventListener('resize', resize);","  controls.abort();\n  window.removeEventListener('resize', resize);");
 // Store evidence only after the real canonical pagehide handler releases resources.
 main=substitute(main,'  if (!event.persisted) dispose();','  if (!event.persisted) { dispose();sessionStorage.setItem("qa-architecture-pagehide",JSON.stringify(lifecycle()));const token=new URLSearchParams(location.search).get("qaCloseToken");if(token){const evidence=JSON.stringify(lifecycle());try{localStorage.setItem("qa-architecture-close:"+token,evidence);}catch{/* Beacon remains independent of storage availability. */}navigator.sendBeacon("/__qa-close?token="+encodeURIComponent(token),evidence);} }');
 main=substitute(main,"  window.addEventListener('resize', resize);","  for(const [id,action] of Object.entries(actions)){const button=document.getElementById('qa-'+id);if(!button)throw new Error('Missing architecture control '+id);button.addEventListener('click',()=>{ownEvents++;action();},{signal:controls.signal});}\n  window.addEventListener('resize', resize);");
 const html=substitute(base.html,'<canvas id="renderCanvas"','<div aria-label="Independent architecture controls"><button id="qa-tall">Body 2.5</button><button id="qa-reset">Body 2</button><button id="qa-facade">Facade</button><button id="qa-overview">Overview</button><button id="qa-close">Dispose</button></div>\n<canvas style="height:calc(100vh - 32px)" id="renderCanvas"');
 return {...base,id:'practice-relay-architecture',main,world,html,production:true,extraSources:{'relay.ts':relay,'materials.ts':materials,'view.ts':view,'lesson-example.ts':example[1]}};
}
module.exports={relayArchitectureVariant};
