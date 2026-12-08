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
  ' engine: {webGL: engine.webGLVersion, renderWidth: engine.getRenderWidth(), renderHeight: engine.getRenderHeight(), antialias: (canvas.getContext(engine.webGLVersion===2?"webgl2":"webgl") as WebGLRenderingContext | WebGL2RenderingContext | null)?.getContextAttributes()?.antialias ?? null, scenes: engine.scenes.length},',
  ' clear: scene.clearColor.asArray(), lights: scene.lights.map(l=>({name:l.name,enabled:l.isEnabled()})),',
  ' css: [canvas.clientWidth,canvas.clientHeight], buffer: [canvas.width,canvas.height],',
  ' meshes: scene.meshes.map(m=>{m.computeWorldMatrix(true);const b=m.getBoundingInfo().boundingBox;',
  ' return {name:m.name,enabled:m.isEnabled(),material:m.material?.name,scale:m.scaling.asArray(),local:b.maximum.subtract(b.minimum).asArray(),world:b.maximumWorld.subtract(b.minimumWorld).asArray(),min:b.minimumWorld.asArray(),max:b.maximumWorld.asArray()};}) };',
  '} });'
 ].join('\n');
 return {cases,css,packageJson,tsconfig,probe};
}

// Separate independent solutions for Engine & Scene. Reuse the same disposable
// projects and browser infrastructure, not the educational lab runtime.
function engineSceneVariants(data){
 const base=data.cases.find(c=>c.id==='dev-baseline');assert.ok(base);
 const aa={...base,id:'engine-aa-off',main:substitute(base.main,'new Engine(canvas, true)','new Engine(canvas, false)')};
 let main=base.main;
 const controls=String.raw`
let qaRunning = true;
let qaCompleted = 0, qaCleanup = 0, qaEvents = 0, qaResizeEvents = 0, qaSceneDisposed = 0, qaEngineDisposed = 0;
const qaAbort = new AbortController();
let qaObserver: ResizeObserver | undefined;
const small = scene.getMeshByName('small');
if (!small) throw new Error('Second mesh not registered');
scene.onDisposeObservable.add(() => { qaSceneDisposed++; });
engine.onDisposeObservable.add(() => { qaEngineDisposed++; });
canvas.style.width = '70%';
canvas.style.height = '620px';
const qaActions: Record<string, () => void> = {
  'qa-toggle': () => small.setEnabled(!small.isEnabled()),
  'qa-pause': () => { if (!qaRunning) return; engine.stopRenderLoop(render); qaRunning = false; world.mesh.position.y = .5; },
  'qa-resume': () => { if (qaRunning) return; engine.runRenderLoop(render); qaRunning = true; },
  'qa-width': () => { canvas.style.width = canvas.style.width === '70%' ? '100%' : '70%'; },
  'qa-scale': () => { engine.setHardwareScalingLevel(engine.getHardwareScalingLevel() === 1 ? 2 : 1); resize(); },
  'qa-close': () => { dispose(); dispose(); }
};
Object.assign(window, { __qaExercise: () => ({
  completed: qaCompleted, cleanup: qaCleanup, events: qaEvents, resizeEvents: qaResizeEvents,
  sceneDisposed: qaSceneDisposed, engineDisposed: qaEngineDisposed, running: qaRunning,
  loops: engine.activeRenderLoops.length, y: world.mesh.position.y
}) });
`;
 main=substitute(main,'let disposed = false;','let disposed = false;\n'+controls);
 main=substitute(main,'const render = () => { if (!disposed) scene.render(); };','const render = () => { if (!disposed) { scene.render(); qaCompleted++; } };');
 main=substitute(main,'const resize = () => { if (!disposed) engine.resize(); };','const resize = () => { if (!disposed && canvas.clientWidth > 0 && canvas.clientHeight > 0) { engine.resize(); qaResizeEvents++; } };');
 main=substitute(main,"  window.removeEventListener('resize', resize);","  qaCleanup++; qaRunning = false;\n  qaAbort.abort(); qaObserver?.disconnect();");
 main=substitute(main,"  window.addEventListener('resize', resize);",String.raw`  qaObserver = new ResizeObserver(resize);
  qaObserver.observe(canvas);
  for (const [id, action] of Object.entries(qaActions)) {
    const button = document.getElementById(id);
    if (!button) throw new Error('Missing exercise control ' + id);
    button.addEventListener('click', () => { qaEvents++; action(); }, { signal: qaAbort.signal });
  }
  engine.setHardwareScalingLevel(1);
  resize();`);
 const world=substitute(base.world,'    return { scene, camera, light, mesh, material };',String.raw`    const small = MeshBuilder.CreateBox('small', { size: 1 }, scene);
    small.position.x = 2;
    const accent = new StandardMaterial('accent', scene);
    accent.diffuseColor = new Color3(1,.35,.08);
    small.material = accent;
    camera.alpha = -Math.PI / 2;
    camera.radius = 9;
    return { scene, camera, light, mesh, material };`);
 const html=substitute(base.html,'<canvas id="renderCanvas"',String.raw`<div aria-label="Engine and Scene exercise controls">
 <button id="qa-toggle">Toggle small</button>
 <button id="qa-pause">Pause</button>
 <button id="qa-resume">Resume</button>
 <button id="qa-width">Width</button>
 <button id="qa-scale">Scaling</button>
 <button id="qa-close">Close scene</button>
</div>
<canvas id="renderCanvas"`);
 return [aa,{id:'engine-scene-exercise',main,world,html}];
}

module.exports={variants,substitute,engineSceneVariants};
