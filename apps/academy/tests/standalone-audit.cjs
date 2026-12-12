const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const http=require('node:http');
const path=require('node:path');
const {chromium}=require('playwright');
const {loadProjects}=require('../../../scripts/platform/npm-projects.cjs');

const root=path.resolve(process.env.STANDALONE_DIR||'.');
const output=path.resolve(process.env.QA_DIR||'test-results/qa');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css'};
async function serve(directory){
 const server=http.createServer(async(req,res)=>{
  try{
   const url=new URL(req.url,'http://localhost');
   // Neither standalone declares a favicon; avoid an unrelated browser 404.
   if(url.pathname==='/favicon.ico'){res.writeHead(204).end();return;}
   const file=path.resolve(directory,'.'+decodeURIComponent(url.pathname==="/" ? "/index.html":url.pathname));
   assert.ok(file.startsWith(directory+path.sep));
   const data=await fs.readFile(file);
   res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'}).end(data);
  }catch{if(!res.headersSent)res.writeHead(404);res.end();}
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 return {server,address:'http://127.0.0.1:'+server.address().port+'/'};
}
// Decode a real canvas screenshot in a separate 2D canvas. WebGL readPixels
// outside the frame would not be reliable without preserveDrawingBuffer.
async function imageStats(page,buffer){
 return page.evaluate(async data=>{
  const image=new Image();image.src='data:image/png;base64,'+data;await image.decode();
  const surface=document.createElement('canvas');surface.width=64;surface.height=64;
  const ctx=surface.getContext('2d');ctx.drawImage(image,0,0,64,64);
  const bytes=ctx.getImageData(0,0,64,64).data;
  const colors=new Set();for(let i=0;i<bytes.length;i+=4)colors.add([bytes[i],bytes[i+1],bytes[i+2]].join(','));
  return {colors:colors.size,width:image.width,height:image.height};
 },buffer.toString('base64'));
}
async function main(){
 await fs.mkdir(output,{recursive:true});
 const identity=JSON.parse(await fs.readFile(path.join(root,'release-info.json'),'utf8'));
 assert.match(identity.sha,/^[0-9a-f]{40}$/);if(process.env.GITHUB_SHA)assert.equal(identity.sha,process.env.GITHUB_SHA);
 const projects=loadProjects().filter(project=>project.kind==='standalone').map(({scope,courseId})=>({scope,courseId}));
 assert.deepEqual(identity.projects,projects,'Standalone artifact project identity mismatch');
 // The browser scenarios below are course-specific. Fail closed if a new
 // example has been registered without implementing its own acceptance.
 assert.deepEqual(projects.map(p=>p.scope).sort(),['first-scene','lunar-outpost'],'Missing standalone browser adapter');
 const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const report=[];
 try{
  for(const {scope:id} of projects){
   const {server,address}=await serve(path.join(root,id));
   const page=await browser.newPage({viewport:{width:1000,height:800}});
   const errors=[],row={id,sha:identity.sha,address,files:[]};report.push(row);
   page.on('pageerror',error=>errors.push(String(error)));
   page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
   try{
    assert.equal((await page.goto(address,{waitUntil:'load'})).status(),200);
    const canvas=page.locator('#renderCanvas');await canvas.waitFor();
    if(id==='lunar-outpost')await page.getByRole('status').filter({hasText:'Сцена запущена.'}).waitFor();
    const capture=async name=>{
     const file=id+'-'+name+'.png';
     // Allow compilation of the first frame and camera transitions without a fixed FPS assertion.
     let buffer,stats;
     for(let i=0;i<20;i++){
      await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
      buffer=await canvas.screenshot();stats=await imageStats(page,buffer);
      if(stats.colors>12)break;
     }
     assert.ok(stats.colors>12,'Expected visible rendered geometry');
     await fs.writeFile(path.join(output,file),buffer);row.files.push({file,...stats});return buffer;
    };
    const dimensions=()=>canvas.evaluate(c=>({css:[c.clientWidth,c.clientHeight],buffer:[c.width,c.height]}));
    row.title=await page.title();row.browser=await page.evaluate(()=>navigator.userAgent);
    const initial=await capture('initial');row.initial=await dimensions();
    if(id==='first-scene'){
     const box=await canvas.boundingBox();
     await page.mouse.move(box.x+box.width*.5,box.y+box.height*.5);await page.mouse.down();
     await page.mouse.move(box.x+box.width*.65,box.y+box.height*.58,{steps:10});await page.mouse.up();
     const moved=await capture('orbit');assert.notDeepEqual(moved,initial,'Camera drag should change rendered image');
    }else{
     await page.getByRole('button',{name:'Фасад',exact:true}).click();
     const closed=await capture('front-closed');
     await page.locator('#door').check();const open=await capture('front-open');assert.notDeepEqual(open,closed);
     await page.locator('#door').uncheck();
     await page.locator('#night').check();await capture('night');
     await page.locator('#beacon').uncheck();await capture('beacon-off');
     await page.locator('#wire').check();await capture('wireframe');
     await page.locator('#night').uncheck();await page.locator('#beacon').check();await page.locator('#wire').uncheck();
     await page.getByRole('button',{name:'Сверху',exact:true}).click();await capture('top');
     await page.getByRole('button',{name:'Обзор',exact:true}).click();
     await page.getByRole('button',{name:'Вернуть ракурс',exact:true}).click();
    }
    await page.setViewportSize({width:720,height:620});
    await page.waitForFunction(old=>{const c=document.querySelector('#renderCanvas');return c.width!==old[0]&&c.height>0;},row.initial.buffer);
    row.resized=await dimensions();assert.notDeepEqual(row.resized.buffer,row.initial.buffer);
    await capture('resized');
    await page.goto('about:blank');await page.goto(address,{waitUntil:'load'});
    if(id==='lunar-outpost')await page.getByRole('status').filter({hasText:'Сцена запущена.'}).waitFor();
    await capture('reopened');
    assert.deepEqual(errors,[]);
   }catch(error){row.failed=true;row.error=String(error);throw error;}
   finally{row.errors=errors;await page.close();await new Promise(resolve=>server.close(resolve));}
  }
 }finally{await browser.close();await fs.writeFile(path.join(output,'standalone.json'),JSON.stringify({sha:identity.sha,report},null,2));}
}
main().catch(error=>{console.error(error);process.exitCode=1;});
