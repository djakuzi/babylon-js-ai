// Real browser checkpoints for the independent standalone applications.
const assert=require('node:assert/strict');
const path=require('node:path');
const {randomUUID}=require('node:crypto');
const {pathToFileURL}=require('node:url');
const {execFileSync}=require('node:child_process');
const lifeOK=s=>s.disposed===true&&s.sceneDisposals===1&&s.engineDisposals===1&&s.loops===0;
const address=server=>'http://127.0.0.1:'+server.httpServer.address().port+'/';
function observe(page){
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
 return errors;
}
async function cleanPage(context,viewport){
 const page=await context.newPage();await page.setViewportSize(viewport);
 await page.route('**/favicon.ico',route=>route.fulfill({status:204,body:''}));
 return page;
}
// Vite's actual dev server, resolved from the freshly installed project's lock.
// package.json script is asserted to be exactly "vite", so this is the same
// development server implementation without a shell child process.
async function auditDevCheckpoints({dir,browser,row,c,output,sample}){
 const fs=require('node:fs/promises');
 const manifest=JSON.parse(await fs.readFile(path.join(dir,'package.json'),'utf8'));assert.equal(manifest.scripts.dev,'vite');
 const {createServer}=await import(pathToFileURL(require.resolve('vite',{paths:[dir]})).href);
 const tsc=require.resolve('typescript/bin/tsc',{paths:[dir]});
 execFileSync(process.execPath,[tsc,'--noEmit','-p',path.join(dir,'tsconfig.json')],{cwd:dir,stdio:'pipe'});
 const server=await createServer({root:dir,configFile:false,// Vite 7 treats port 0 as its default 5173, already used by the shared dev server.
  server:{host:'127.0.0.1',port:5174,strictPort:false},optimizeDeps:{entries:['index.html','bootstrap.html']}});
 let context,page;
 try{
  await server.listen();context=await browser.newContext({viewport:{width:1000,height:800}});
  const bg=[14,23,33];
  page=await cleanPage(context,{width:1000,height:800});
  const errors=observe(page);
  row.bootstrapEvidence={success:false,errors,entry:'bootstrap.html',server:'Vite dev API'};
  assert.equal((await page.goto(address(server)+'bootstrap.html',{waitUntil:'load'})).status(),200);
  const read=()=>page.evaluate(()=>window.__qaBootstrap());
  await page.waitForFunction(()=>window.__qaBootstrap?.().completed>=5,undefined,{timeout:60000});
  const initial=await read();
  assert.equal(initial.meshCount,0);assert.equal(initial.sceneCount,1);assert.equal(initial.cameraCount,1);assert.equal(initial.activeCamera,'camera');assert.equal(initial.loops,1);
  assert.ok(initial.css.every(n=>n>0)&&initial.buffer.every(n=>n>0));
  const shot=await sample(page,page.locator('#renderCanvas'),c.id+'-empty-bootstrap.png',bg);
  assert.equal(shot.foreground,0);assert.ok(shot.center.every((v,i)=>Math.abs(v-bg[i])<=2));row.files.push(shot);
  Object.assign(row.bootstrapEvidence,{initial,meshCount:initial.meshCount,file:shot.file});
  await page.setViewportSize({width:820,height:650});
  await page.waitForFunction(old=>{const s=window.__qaBootstrap();return s.buffer[0]!==old.buffer[0]&&s.resizeCalls>old.resizeCalls;},{buffer:initial.buffer,resizeCalls:initial.resizeCalls});
  const resized=await read();assert.equal(resized.meshCount,0);assert.equal(resized.loops,1);
  const resizeShot=await sample(page,page.locator('#renderCanvas'),c.id+'-empty-bootstrap-resized.png',bg);assert.equal(resizeShot.foreground,0);row.files.push(resizeShot);
  await page.locator('#qa-bootstrap-dispose').click();const closed=await read();assert.ok(lifeOK(closed));
  await page.locator('#qa-bootstrap-dispose').click();await page.evaluate(()=>window.dispatchEvent(new Event('resize')));await page.waitForTimeout(300);assert.deepEqual(await read(),closed);assert.deepEqual(errors,[]);
  Object.assign(row.bootstrapEvidence,{resized,resizeFile:resizeShot.file,cleanup:closed,after:await read(),success:true});
  await page.close();page=await cleanPage(context,{width:1000,height:800});
  const devErrors=observe(page);row.devEvidence={success:false,errors:devErrors,server:'Vite dev API',script:manifest.scripts.dev,entry:'index.html'};
  assert.equal((await page.goto(address(server),{waitUntil:'load'})).status(),200);
  await page.waitForFunction(()=>window.__qaOutpostLife?.().completed>=5,undefined,{timeout:60000});
  const full=()=>page.evaluate(()=>window.__qaOutpost());
  const state=await full();assert.equal(state.meshCount,23);assert.equal(state.sceneCount,1);assert.equal(state.lightCount,3);assert.equal(state.loops,1);assert.equal(state.identities,true);assert.equal(state.pivot.apertureHit,'door');
  const image=await sample(page,page.locator('#renderCanvas'),c.id+'-dev.png',bg);assert.ok(image.foreground>50&&image.colors>5);row.files.push(image);
  await page.locator('#qa-night').click();await page.waitForFunction(()=>window.__qaOutpost().ui.night&&window.__qaOutpost().lights.spot>0);
  const night=await full();assert.equal(night.identities,true);assert.deepEqual(night.parts,state.parts);
  await page.locator('#qa-night').click();await page.waitForFunction(()=>!window.__qaOutpost().ui.night);
  await page.locator('#qa-close').click();const cleanup=await page.evaluate(()=>window.__qaOutpostLife());assert.ok(lifeOK(cleanup));assert.deepEqual(devErrors,[]);
  Object.assign(row.devEvidence,{state,night,file:image.file,cleanup,success:true});
 }finally{await context?.close();await server.close();}
}
// Same-origin loopback receiver. Only an app's actual pagehide callback can
// submit its post-disposal counters; no browser test invokes dispose for it.
function closeEvidenceCollector(){
 const received=new Map(),tokens=new Set();
 const plugin={name:'qa-pagehide-evidence',configurePreviewServer(server){
  server.middlewares.use('/__qa-close',(req,res)=>{
   const token=new URL(req.url,'http://127.0.0.1').searchParams.get('token');
   if(req.method!=='POST'||!tokens.has(token)){res.statusCode=404;res.end();return;}
   let body='';req.setEncoding('utf8');req.on('data',chunk=>{body+=chunk;if(body.length>4096)req.destroy();});
   req.on('end',()=>{try{const value=JSON.parse(body);if(received.has(token))throw Error('Duplicate pagehide evidence');received.set(token,value);res.statusCode=204;}catch{res.statusCode=400;}res.end();});
  });
 }};
 return {plugin,issue(){const token=randomUUID();tokens.add(token);return token;},read(token){return received.get(token);},async wait(token){
  for(let i=0;i<100;i++){if(received.has(token))return received.get(token);await new Promise(resolve=>setTimeout(resolve,100));}
  throw Error('No real tab-close pagehide evidence received');
 }};
}
async function auditArchitectureTabClose({browser,row,c,bg,output,sample,collector}){
 const token=collector.issue(),viewport={width:820,height:650};
 // browser.newPage() owns an implicit single-page context. Use an explicit
 // context for the independent real tab-close/reopen experiment.
 const context=await browser.newContext({viewport});
 let tab,reopened;
 row.architecture.tabClose={success:false};
 try{
  tab=await cleanPage(context,viewport);
  const errors=observe(tab),initial=()=>tab.evaluate(()=>window.__qaArchitecture());
  row.architecture.tabClose.errors=errors;
  const url=new URL(row.address);url.searchParams.set('qaCloseToken',token);
  assert.equal((await tab.goto(url.href,{waitUntil:'load'})).status(),200);
  await tab.waitForFunction(()=>window.__qaArchitectureLifecycle?.().completed>=5,undefined,{timeout:60000});
  const before=await initial();assert.equal(before.disposed,false);assert.equal(before.sceneDisposals,0);assert.equal(before.engineDisposals,0);assert.equal(before.loops,1);
  await tab.locator('#qa-tall').click();await tab.waitForFunction(()=>Math.abs(window.__qaArchitecture().meshes.find(m=>m.name==='roof').position[1]-3.05)<1e-5);
  const tall=await initial();assert.equal(tall.disposed,false);assert.equal(tall.loops,1);
  const storageKey='qa-architecture-close:'+token;
  assert.equal(await tab.evaluate(key=>localStorage.getItem(key),storageKey),null,'No evidence may exist before actual close');
  assert.equal(collector.read(token),undefined);
  Object.assign(row.architecture.tabClose,{before,tall});
  // Close the live tab, without clicking the fixture's Dispose button.
  const closed=tab.waitForEvent('close',{timeout:15000});
  await tab.close({runBeforeUnload:true});await closed;
  assert.equal(tab.isClosed(),true);row.architecture.tabClose.closed=true;
  // A beacon is best-effort at tab destruction. Recover the same token-scoped
  // post-disposal snapshot from same-origin storage, using the reopened tab.
  // Neither path is written by the test or a synthetic pagehide dispatch.
  reopened=await cleanPage(context,viewport);const reopenErrors=observe(reopened);
  assert.equal((await reopened.goto(row.address,{waitUntil:'load'})).status(),200);
  const storedRaw=await reopened.evaluate(key=>localStorage.getItem(key),storageKey);
  const stored=storedRaw===null?null:JSON.parse(storedRaw);
  const beacon=collector.read(token)??(stored===null?await collector.wait(token):null);
  if(stored!==null&&beacon!==null)assert.deepEqual(stored,beacon,'Independent pagehide evidence transports disagree');
  const evidence=stored??beacon;
  assert.ok(lifeOK(evidence));assert.equal(evidence.ownEvents,tall.ownEvents);assert.ok(evidence.completed>=tall.completed);
  assert.deepEqual(errors,[]);
  Object.assign(row.architecture.tabClose,{pagehide:evidence,transport:{storage:stored!==null,beacon:beacon!==null}});
  await reopened.evaluate(key=>localStorage.removeItem(key),storageKey);
  await reopened.waitForFunction(()=>window.__qaArchitectureLifecycle?.().completed>=5,undefined,{timeout:60000});
  const state=await reopened.evaluate(()=>window.__qaArchitecture());assert.equal(state.disposed,false);assert.equal(state.sceneDisposals,0);assert.equal(state.engineDisposals,0);assert.equal(state.loops,1);assert.deepEqual(state.meshes,before.meshes);
  const shot=await sample(reopened,reopened.locator('#renderCanvas'),c.id+'-actual-tab-reopened.png',bg);assert.ok(shot.foreground>50);row.files.push(shot);
  await reopened.locator('#qa-close').click();const cleanup=await reopened.evaluate(()=>window.__qaArchitectureLifecycle());assert.ok(lifeOK(cleanup));assert.deepEqual(reopenErrors,[]);
  Object.assign(row.architecture.tabClose,{reopened:state,cleanup,file:shot.file,reopenErrors,success:true});
 }finally{await context.close();}
}
module.exports={auditDevCheckpoints,closeEvidenceCollector,auditArchitectureTabClose};
