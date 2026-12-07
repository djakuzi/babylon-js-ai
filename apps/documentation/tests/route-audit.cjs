const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const registry=require('../../../docs/project/curriculum/beginner.json');
const lessons=registry.modules.flatMap(m=>m.lessons).filter(l=>l.status!=='planned');
async function auditRoutes(browser,address,output){
 const report=[];
 const screenshots=new Set([
  'beginner-introduction-graphics','beginner-getting-started-first-scene',
  'beginner-engine-scene-render-loop','beginner-mathematics-vector-add',
  'beginner-geometry-meshbuilder','beginner-transformations-pivot',
  'beginner-cameras-perspective','beginner-lighting-light-combination',
  'beginner-materials-alpha','beginner-debugging-invisible-scene',
  'beginner-practice-reproduce','beginner-final-project-brief'
 ]);
 await fs.mkdir(output,{recursive:true});
 for(const mode of [{name:'desktop-dark',theme:'dark',width:1440,height:1000},{name:'mobile-light',theme:'light',width:390,height:844}]){
  const context=await browser.newContext({viewport:{width:mode.width,height:mode.height},colorScheme:mode.theme});
  await context.addInitScript(theme=>localStorage.setItem('theme',theme),mode.theme);
  const page=await context.newPage();
  let errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  try{
   const routes=[{id:'home',url:''},{id:'catalog',url:'beginner/'},{id:'roadmap',url:'roadmap/'},{id:'transform-lab',url:'labs/transform/'},{id:'learning',url:'learn/',source:'index.md'},...lessons.map(l=>({id:l.id,url:'learn/beginner/'+l.id+'/',source:'beginner/'+l.module+'/'+l.id+'.mdx'}))];
   for(const route of routes){
    errors=[];
    const row={mode:mode.name,id:route.id};
    try{
     const response=await page.goto(address+route.url,{waitUntil:'load',timeout:45000});
     row.http=response?.status();
     await page.locator('h1').first().waitFor({state:'visible',timeout:15000});
     await page.evaluate(()=>document.fonts.ready);
     await page.waitForFunction(theme=>document.documentElement.dataset.theme===theme,mode.theme);
     row.theme=await page.locator('html').getAttribute('data-theme');
     row.overflow=await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+1);
     if(row.overflow)row.overflowElements=await page.evaluate(()=>Array.from(document.querySelectorAll('main *')).filter(el=>{const r=el.getBoundingClientRect();return r.width>0&&r.right>window.innerWidth+1;}).slice(0,12).map(el=>({tag:el.tagName,className:typeof el.className==='string'?el.className:'',right:Math.round(el.getBoundingClientRect().right)})));
     row.canvasCount=await page.locator('.lab-canvas').count();
     if(route.source){
      const edit=page.locator('a.theme-edit-this-page');
      row.editHref=await edit.getAttribute('href',{timeout:10000});
      row.editValid=row.editHref==='https://github.com/djakuzi/babylon-js-ai/edit/main/docs/learning/'+route.source;
     }
     row.errors=[...errors];
     if(screenshots.has(route.id)||row.overflow||row.errors.length||row.http!==200){
      if(screenshots.has(route.id)){const experiment=page.locator('.academy-lab,.academy-experiment').first();if(await experiment.count())await experiment.scrollIntoViewIfNeeded();}
      await page.screenshot({path:path.join(output,mode.name+'-'+route.id+'.png'),animations:'disabled'});
     }
     if(row.http!==200||row.overflow||row.canvasCount!==0||row.errors.length||row.editValid===false)row.failed=true;
    }catch(error){row.failed=true;row.error=String(error);try{await page.screenshot({path:path.join(output,mode.name+'-'+route.id+'-error.png')});}catch{}}
    report.push(row);
   }
  }finally{await context.close();await fs.writeFile(path.join(output,'routes.json'),JSON.stringify(report,null,2));}
 }
 const failed=report.filter(r=>r.failed);
 console.log('Route audit: '+report.length+' checks, '+failed.length+' failures');
 assert.deepEqual(failed,[],'Route, theme, lazy WebGL or layout checks failed');
}
module.exports={auditRoutes};
