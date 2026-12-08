// Build disposable lesson variants from canonical MDX and standalone sources.
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const source=path.resolve(__dirname,'../../../examples/first-scene');
const curriculum=path.resolve(__dirname,'../../../curriculum/beginner/getting-started');
function substitute(text,from,to){
 assert.equal(text.split(from).length,2,'Expected a unique source fragment: '+from);
 return text.replace(from,to);
}
function snippet(text,heading){
 const start=text.indexOf('## '+heading+'\n');assert.ok(start>=0,heading);
 const match=text.slice(start).match(/\x60\x60\x60ts\n([\s\S]*?)\n\x60\x60\x60/);
 assert.ok(match,heading);return match[1];
}
async function variants(){
 const read=name=>fs.readFile(path.join(source,name),'utf8');
 const [main,world,html,css,packageJson,tsconfig,firstScene,firstMesh]=await Promise.all([
  read('src/main.ts'),read('src/world.ts'),read('index.html'),read('src/style.css'),read('package.json'),read('tsconfig.json'),
  fs.readFile(path.join(curriculum,'beginner-getting-started-first-scene.mdx'),'utf8'),
  fs.readFile(path.join(curriculum,'beginner-getting-started-first-mesh.mdx'),'utf8')
 ]);
 const carcass=snippet(firstScene,'Минимальный работающий каркас');
 const loop='engine.runRenderLoop(() => scene.render());';
 const withMeshes=extra=>substitute(carcass,loop,extra+'\n'+loop);
 const exactMesh=withMeshes([
  snippet(firstMesh,'Создание объекта'),snippet(firstMesh,'Размер при создании и после создания'),snippet(firstMesh,'Поверхность')
 ].join('\n'));
 // Independent task solution: choose two different colors and a fixed view that shows both.
 const twoCubes=withMeshes([
  "import { MeshBuilder, Color3, StandardMaterial } from '@babylonjs/core';",
  "const a = MeshBuilder.CreateBox('small', { size: 1 }, scene);",
  "const b = MeshBuilder.CreateBox('large', { size: 2 }, scene);",
  "a.position.x = -2; b.position.x = 2;",
  "const orange = new StandardMaterial('orange', scene); orange.diffuseColor = new Color3(1,.35,.08);",
  "const teal = new StandardMaterial('teal', scene); teal.diffuseColor = new Color3(.1,.7,.7);",
  "a.material = orange; b.material = teal;",
  "a.scaling.setAll(2); camera.alpha = -Math.PI / 2; camera.radius = 10;"
 ].join('\n'));
 const insertBeforeReturn=extra=>substitute(world,'    return { scene, camera, light, mesh, material };',extra+'\n    return { scene, camera, light, mesh, material };');
 const base={main,world,html};
 const cases=[
  {id:'dev-baseline',...base},
  {id:'dev-title',...base,html:substitute(html,'<title>First Scene — Babylon.js AI</title>','<title>QA — Geometry Lab</title>')},
  {id:'empty-dark',...base,main:carcass},
  {id:'empty-light',...base,main:substitute(carcass,'new Color4(0.055, 0.09, 0.13, 1)','new Color4(0.72, 0.78, 0.85, 1)')+'\nconsole.log("QA empty", scene.meshes.length, scene.activeCamera?.name);'},
  {id:'mesh-example',...base,main:exactMesh},
  {id:'mesh-independent',...base,main:twoCubes},
  {id:'missing-canvas',...base,html:substitute(html,'<canvas id="renderCanvas" tabindex="0" aria-label="Первая сцена Babylon.js"></canvas>','')},
  {id:'disabled-mesh',...base,world:insertBeforeReturn('    mesh.setEnabled(false);')},
  {id:'disabled-light',...base,world:insertBeforeReturn('    light.setEnabled(false);')},
  {id:'no-loop',...base,main:substitute(main,'  engine.runRenderLoop(render);','  // Intentional exercise: no render loop.')},
  {id:'no-input',...base,world:substitute(world,'    camera.attachControl(canvas, true);','    // Intentional exercise: camera input disconnected.')},
  {id:'second-mesh',...base,world:insertBeforeReturn("    const second = MeshBuilder.CreateBox('second', { size: .75 }, scene); second.position.x = -2; second.material = material; camera.radius = 7;")}
 ];
 // A read-only probe; it does not change application state or draw additional frames.
 const probe=[
  'let qaFrames = 0;',
  'scene.onAfterRenderObservable.add(() => { qaFrames++; });',
  'Object.assign(window, { __qaReadScene: () => {',
  ' const c = scene.activeCamera as unknown as {name:string;alpha:number;beta:number;radius:number};',
  ' return { frames: qaFrames, camera: c?.name, orbit: [c?.alpha,c?.beta,c?.radius],',
  ' clear: scene.clearColor.asArray(), lights: scene.lights.map(l=>({name:l.name,enabled:l.isEnabled()})),',
  ' css: [canvas.clientWidth,canvas.clientHeight], buffer: [canvas.width,canvas.height],',
  ' meshes: scene.meshes.map(m=>{m.computeWorldMatrix(true);const b=m.getBoundingInfo().boundingBox;',
  ' return {name:m.name,enabled:m.isEnabled(),material:m.material?.name,scale:m.scaling.asArray(),local:b.maximum.subtract(b.minimum).asArray(),world:b.maximumWorld.subtract(b.minimumWorld).asArray(),min:b.minimumWorld.asArray(),max:b.maximumWorld.asArray()};}) };',
  '} });'
 ].join('\n');
 return {cases,css,packageJson,tsconfig,probe};
}

module.exports={variants,substitute};
