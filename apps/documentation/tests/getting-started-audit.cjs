// Execute independent solutions in temporary copies of the real first-scene project.
// No source file in examples/ or curriculum/ is modified by this audit.
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const os=require('node:os');
const {execFileSync}=require('node:child_process');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const source=path.resolve(__dirname,'../../../examples/first-scene');
const curriculum=path.resolve(__dirname,'../../../curriculum/beginner/getting-started');
const output=path.resolve(process.env.QA_DIR||'test-results/qa');
const artifact=path.resolve(process.env.STANDALONE_DIR||'.');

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
async function prepare(root,data){
 await fs.writeFile(path.join(root,'package.json'),data.packageJson);
 await fs.symlink(path.join(source,'node_modules'),path.join(root,'node_modules'),'dir');
 for(const c of data.cases){
  const dir=path.join(root,c.id);await fs.mkdir(path.join(dir,'src'),{recursive:true});
  await Promise.all([
   fs.writeFile(path.join(dir,'index.html'),substitute(c.html,'src="/src/main.ts"','src="./src/main.ts"')),
   fs.writeFile(path.join(dir,'src/main.ts'),c.main+'\n'+data.probe+'\n'),
   fs.writeFile(path.join(dir,'src/world.ts'),c.world),
   fs.writeFile(path.join(dir,'src/style.css'),data.css),
   fs.writeFile(path.join(dir,'tsconfig.json'),data.tsconfig)
  ]);
 }
}
const close=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-5,actual+' != '+expected);
const vector=(actual,expected)=>{assert.equal(actual.length,expected.length);actual.forEach((v,i)=>close(v,expected[i]));};
const address=server=>'http://127.0.0.1:'+server.httpServer.address().port+'/';
async function sample(page,canvas,filename,background){
 const png=await canvas.screenshot({path:path.join(output,filename)});
 const stats=await page.evaluate(async({data,background})=>{
  const image=new Image();image.src='data:image/png;base64,'+data;await image.decode();
  const surface=document.createElement('canvas');surface.width=64;surface.height=64;
  const ctx=surface.getContext('2d');ctx.drawImage(image,0,0,64,64);
  const bytes=ctx.getImageData(0,0,64,64).data;let foreground=0;
  const colors=new Set();
  for(let y=2;y<62;y++)for(let x=2;x<62;x++){
   const i=(y*64+x)*4,rgb=[bytes[i],bytes[i+1],bytes[i+2]];
   colors.add(rgb.join(','));
   if(rgb.some((value,j)=>Math.abs(value-background[j])>5))foreground++;
  }
  return {colors:colors.size,foreground,center:Array.from(bytes.slice((32*64+32)*4,(32*64+32)*4+3)),width:image.width,height:image.height};
 },{data:png.toString('base64'),background});
 return {file:filename,...stats};
}
async function drag(page,canvas){
 const box=await canvas.boundingBox();assert.ok(box);
 await page.mouse.move(box.x+box.width*.5,box.y+box.height*.5);await page.mouse.down();
 await page.mouse.move(box.x+box.width*.65,box.y+box.height*.58,{steps:10});await page.mouse.up();
}
async function main(){
 await fs.mkdir(output,{recursive:true});
 const identity=JSON.parse(await fs.readFile(path.join(artifact,'release-info.json'),'utf8'));
 if(process.env.GITHUB_SHA)assert.equal(identity.sha,process.env.GITHUB_SHA);
 const data=await variants(),root=await fs.mkdtemp(path.join(os.tmpdir(),'academy-getting-started-'));
 const report={sha:identity.sha,node:process.version,npm:execFileSync('npm',['--version'],{encoding:'utf8'}).trim(),cases:[]};
 let browser,server,previewServer;
 try{
  await prepare(root,data);
  const {createServer,preview}=await import(pathToFileURL(require.resolve('vite',{paths:[source]})).href);
  server=await createServer({root,configFile:false,cacheDir:path.join(root,'.vite-cache'),server:{host:'127.0.0.1',port:0,strictPort:true,fs:{allow:[root,source]}},optimizeDeps:{entries:['*/index.html']}});
  await server.listen();
  browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  let baseline,baselineImage;
  for(const c of data.cases){
   const page=await browser.newPage({viewport:{width:1000,height:800}});
   const row={id:c.id,errors:[],console:[],files:[]};report.cases.push(row);
   page.on('pageerror',error=>row.errors.push(error.message));
   page.on('console',message=>{if(message.type()==='error')row.errors.push(message.text());else if(message.type()==='log')row.console.push(message.text());});
   await page.route('**/favicon.ico',route=>route.fulfill({status:204,body:''}));
   try{
    row.address=address(server)+c.id+'/index.html';
    assert.equal((await page.goto(row.address,{waitUntil:'load'})).status(),200);
    if(c.id==='missing-canvas'){
     await page.waitForFunction(()=>!document.querySelector('#renderCanvas'));
     for(let i=0;i<100&&!row.errors.length;i++)await page.waitForTimeout(100);
     assert.deepEqual(row.errors,['Canvas not found']);row.expectedFailure=true;continue;
    }
    await page.waitForFunction(()=>typeof window.__qaReadScene==='function',undefined,{timeout:60000});
    const read=()=>page.evaluate(()=>window.__qaReadScene());
    if(c.id!=='no-loop')await page.waitForFunction(()=>window.__qaReadScene().frames>=2,undefined,{timeout:60000});
    const state=await read();row.state=state;row.title=await page.title();row.browser=await page.evaluate(()=>navigator.userAgent);
    assert.equal(state.camera,'camera');assert.ok(state.css.every(v=>v>0)&&state.buffer.every(v=>v>0));
    const canvas=page.locator('#renderCanvas');
    if(c.id==='no-loop'){
     await page.waitForTimeout(500);assert.equal((await read()).frames,0);assert.equal(state.meshes.length,1);
    }else{
     const bg=state.clear.slice(0,3).map(v=>Math.round(v*255));
     const shot=await sample(page,canvas,c.id+'.png',bg);row.files.push(shot);
     if(c.id.startsWith('empty-')||c.id==='disabled-mesh')assert.equal(shot.foreground,0);
     else assert.ok(shot.foreground>50,'Expected rendered geometry');
     if(c.id.startsWith('empty-')){
      assert.equal(state.meshes.length,0);assert.equal(state.lights.length,1);
      const color=c.id==='empty-light'?[.72,.78,.85,1]:[.055,.09,.13,1];vector(state.clear,color);
      assert.ok(shot.center.every((v,i)=>Math.abs(v-bg[i])<=2));
      if(c.id==='empty-light')assert.ok(row.console.some(x=>x==='QA empty 0 camera'));
     }
     if(c.id==='dev-baseline'){
      baseline=state;baselineImage=await fs.readFile(path.join(output,shot.file));
      assert.equal(state.meshes.length,1);assert.equal(row.title,'First Scene — Babylon.js AI');
      await drag(page,canvas);
      await page.waitForFunction(initial=>{const v=window.__qaReadScene().orbit;return Math.abs(v[0]-initial[0])+Math.abs(v[1]-initial[1])>.01;},state.orbit);
      row.orbitAfterDrag=(await read()).orbit;
      row.files.push(await sample(page,canvas,c.id+'-orbit.png',bg));
     }else if(c.id==='dev-title'){
      assert.equal(row.title,'QA — Geometry Lab');assert.deepEqual(state.meshes,baseline.meshes);assert.deepEqual(state.orbit,baseline.orbit);
      assert.deepEqual(await fs.readFile(path.join(output,shot.file)),baselineImage,'Changing only HTML title must not change rendered scene');
     }else if(c.id==='mesh-example'){
      assert.equal(state.meshes.length,2);
      const [a,b]=state.meshes;vector(a.local,[1.5,1.5,1.5]);vector(a.world,[3,3,3]);vector(b.world,[.75,.75,.75]);close(a.min[0]-b.max[0],.125);
     }else if(c.id==='mesh-independent'){
      assert.equal(state.meshes.length,2);
      const [a,b]=state.meshes;vector(a.local,[1,1,1]);vector(b.local,[2,2,2]);vector(a.world,[2,2,2]);vector(b.world,[2,2,2]);
      vector(a.scale,[2,2,2]);vector(b.scale,[1,1,1]);close(b.min[0]-a.max[0],2);assert.notEqual(a.material,b.material);
     }else if(c.id==='disabled-mesh'){
      assert.equal(state.meshes.length,1);assert.equal(state.meshes[0].enabled,false);assert.equal(state.lights[0].enabled,true);
     }else if(c.id==='disabled-light'){
      assert.equal(state.meshes.length,1);assert.equal(state.meshes[0].enabled,true);assert.equal(state.lights[0].enabled,false);
      assert.notDeepEqual(await fs.readFile(path.join(output,shot.file)),baselineImage);
     }else if(c.id==='no-input'){
      await drag(page,canvas);await page.waitForTimeout(500);vector((await read()).orbit,state.orbit);
     }else if(c.id==='second-mesh'){
      assert.equal(state.meshes.length,2);assert.equal(c.main,data.cases[0].main);
     }
    }
    assert.deepEqual(row.errors,[]);
   }catch(error){row.failed=true;row.error=String(error);}
   finally{await page.close();}
  }
  // Serve the exact already built dist using Vite's production preview server.
  previewServer=await preview({root:source,configFile:false,build:{outDir:path.join(artifact,'first-scene')},preview:{host:'127.0.0.1',port:0,strictPort:true}});
  const page=await browser.newPage({viewport:{width:1000,height:800}});
  const row={id:'production-preview',errors:[],files:[]};report.cases.push(row);
  page.on('pageerror',error=>row.errors.push(error.message));
  page.on('console',message=>{if(message.type()==='error')row.errors.push(message.text());});
  await page.route('**/favicon.ico',route=>route.fulfill({status:204,body:''}));
  try{
   row.address=address(previewServer);assert.equal((await page.goto(row.address,{waitUntil:'load'})).status(),200);
   const canvas=page.locator('#renderCanvas');await canvas.waitFor();
   let shot;
   for(let i=0;i<30;i++){
    await page.waitForTimeout(200);shot=await sample(page,canvas,'first-scene-vite-preview.png',[14,23,33]);
    if(shot.foreground>50&&shot.colors>5)break;
   }
   assert.ok(shot.foreground>50&&shot.colors>5);row.files.push(shot);
   assert.equal(await page.title(),'First Scene — Babylon.js AI');assert.deepEqual(row.errors,[]);
   row.buildFiles=(await fs.readdir(path.join(artifact,'first-scene','assets'))).filter(name=>name.endsWith('.js'));
   assert.ok(row.buildFiles.length>0);
  }catch(error){row.failed=true;row.error=String(error);}
  finally{await page.close();}
  assert.deepEqual(report.cases.filter(c=>c.failed).map(c=>({id:c.id,error:c.error})),[]);
 }finally{
  await browser?.close();
  if(previewServer)await new Promise(resolve=>previewServer.httpServer.close(resolve));
  await server?.close();
  await fs.writeFile(path.join(output,'getting-started.json'),JSON.stringify(report,null,2));
  await fs.rm(root,{recursive:true,force:true});
 }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
