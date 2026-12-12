// Real browser touch input via CDP, not synthetic DOM event dispatch.
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const resource=require('./lab-resource-audit.cjs');
const registry=require('../../../courses/babylon/curriculum/beginner/registry.json');
const first=registry.modules[0].lessons[0],second=registry.modules[1].lessons[0];
const route=id=>'courses/babylon/learn/beginner/'+id+'/';

async function auditUiMobile(browser,address,output){
 const report={rows:[]};
 await fs.mkdir(output,{recursive:true});
 for(const mode of [{name:'mobile-320-light',width:320,height:720,theme:'light'},{name:'mobile-390-dark',width:390,height:844,theme:'dark'}]){
  const context=await browser.newContext({viewport:{width:mode.width,height:mode.height},deviceScaleFactor:1,isMobile:true,hasTouch:true,colorScheme:mode.theme,reducedMotion:'reduce'});
  await context.addInitScript(theme=>localStorage.setItem('theme',theme),mode.theme);
  const page=await context.newPage(),errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  const row={...mode,errors};report.rows.push(row);
  const go=async url=>{
   assert.equal((await page.goto(address+url,{waitUntil:'load',timeout:45000})).status(),200);
   await page.waitForFunction(theme=>document.documentElement.dataset.theme===theme,mode.theme);
   await page.locator('h1').first().waitFor({state:'visible'});
   await page.evaluate(()=>document.fonts.ready);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
  };
  const capture=async name=>{const file=mode.name+'-'+name+'.png';await page.screenshot({path:path.join(output,file),animations:'disabled'});return file;};
  const target=async(locator,name)=>{
   await locator.waitFor({state:'visible'});
   const b=await locator.boundingBox();assert.ok(b&&b.height>=43.5&&b.width>=43.5,name+' touch target');
   return {width:b.width,height:b.height};
  };
  let cdp;
  const swipe=async(x,y,dx,dy)=>{
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});
   try{
    for(let i=1;i<=8;i++){
     await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx*i/8,y:y+dy*i/8,id:1}]});
     await page.waitForTimeout(24);
    }
   }finally{await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
  };
  try{
   await go('');
   const personal=page.locator('.academy-course-directory article[data-course-id="babylon"] .academy-course-progress[data-loaded=true]');
   const startCourse=personal.getByRole('link',{name:'Начать обучение',exact:true});
   const overview=page.locator('.academy-course-directory').getByRole('link',{name:'Открыть курс Babylon.js →',exact:true});
   row.platformTargets={start:await target(startCourse,'start course'),overview:await target(overview,'course overview')};
   await overview.scrollIntoViewIfNeeded();
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
   row.platform=await capture('platform-directory');
   await overview.tap();await page.waitForURL(address+'courses/babylon/');
   await page.locator('.academy-home-resume[data-loaded=true]').waitFor();
   await go('courses/babylon/beginner/');
   assert.equal(await page.evaluate(()=>navigator.maxTouchPoints>0),true);
   const disclosure=page.locator('.academy-module-toggle').nth(1);
   row.moduleTarget=await target(disclosure,'module');
   const expanded=await disclosure.getAttribute('aria-expanded');
   await disclosure.tap();assert.equal(await disclosure.getAttribute('aria-expanded'),expanded==='true'?'false':'true');
   await disclosure.tap();assert.equal(await disclosure.getAttribute('aria-expanded'),expanded);
   await go(route(first.id));
   const toggle=page.locator('.navbar__toggle');
   row.menuTarget=await target(toggle,'menu');
   await toggle.tap();
   const drawer=page.locator('.navbar-sidebar--show .navbar-sidebar');
   await drawer.waitFor({state:'visible'});
   const current=drawer.locator('.academy-sidebar-lesson > a[aria-current="page"]');
   await current.waitFor({state:'visible'});
   await current.scrollIntoViewIfNeeded();
   row.lessonTarget=await target(current,'lesson');
   const bounds=await drawer.boundingBox();assert.ok(bounds&&bounds.x>=-1&&bounds.x+bounds.width<=mode.width+1,'Drawer exceeds viewport');
   row.drawer=await capture('drawer');
   const close=drawer.locator('.navbar-sidebar__close');
   row.closeTarget=await target(close,'close');
   await close.tap();await drawer.waitFor({state:'hidden'});
   await toggle.tap();await drawer.waitFor({state:'visible'});
   const category=drawer.locator('.academy-sidebar-module').nth(1);
   const categoryToggle=category.locator(':scope > .menu__list-item-collapsible > a');
   row.categoryTarget=await target(categoryToggle,'category');
   if(await categoryToggle.getAttribute('aria-expanded')!=='true')await categoryToggle.tap();
   const lesson=category.locator(':scope > ul > li > a').first();
   await target(lesson,'second lesson');await lesson.tap();
   await page.waitForURL(address+route(second.id));await drawer.waitFor({state:'hidden'});
   row.navigation=true;
   // Actual page gesture outside the 3D canvas must still scroll.
   cdp=await context.newCDPSession(page);
   await page.evaluate(()=>window.scrollTo(0,0));
   await page.waitForFunction(()=>window.scrollY===0);
   // Font and content changes move controls. Find a visible, non-interactive
   // reading surface using hit testing, without changing styles or scroll behavior.
   const point=await page.evaluate(()=>{
    const reading=document.querySelector('.theme-doc-markdown');
    if(!reading)return null;
    const rect=reading.getBoundingClientRect();
    for(let y=innerHeight-100;y>=250;y-=12){
     for(const fraction of [.5,.25,.75,.1,.9]){
      const x=Math.round(rect.left+rect.width*fraction),hit=document.elementFromPoint(x,y);
      if(!hit||!reading.contains(hit)||hit.closest('canvas,input,button,select,textarea,a,label,summary,[role=button],[role=link],pre,[contenteditable=true]'))continue;
      let blocked=false;
      for(let node=hit;node;node=node.parentElement){
       const style=getComputedStyle(node);
       if(style.touchAction==='none'||style.touchAction==='pan-x'||/^(auto|scroll)$/.test(style.overflowY)&&node.scrollHeight>node.clientHeight+1&&node!==document.documentElement&&node!==document.body){blocked=true;break;}
      }
      if(!blocked)return {x,y,tag:hit.tagName};
     }
    }
    return null;
   });
   assert.ok(point,'No ordinary reading surface available for page swipe');
   row.pageSwipeStart=point;
   await swipe(point.x,point.y,0,-200);
   await page.waitForFunction(()=>window.scrollY>50);
   row.pageScroll=await page.evaluate(()=>window.scrollY);
   await go(route('beginner-cameras-camera-controls'));
   const lab=page.getByRole('region',{name:'Camera Navigation Lab',exact:true});
   const start=lab.getByRole('button',{name:'Запустить 3D',exact:true});
   await target(start,'start');
   await resource.installLabObserver(page);
   await start.tap();
   const canvas=lab.locator('.lab-canvas');
   await canvas.waitFor({state:'visible'});
   await canvas.evaluate(el=>el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'}));
   await lab.locator('.lab-canvas[data-rendered=true]').waitFor({state:'visible',timeout:60000});
   const runtime=await resource.ready(page);
   await page.waitForFunction(id=>window.__qaLabEvents?.some(e=>e.id===id&&e.phase==='frame-sampled'),runtime.id);
   const frames=async()=> (await resource.events(page)).filter(e=>e.id===runtime.id&&e.phase==='frame-sampled');
   const before=(await frames()).at(-1).snapshot;
   assert.equal(before.active,'orbit');assert.deepEqual(before.attached,[true,false]);
   assert.equal(await canvas.evaluate(el=>getComputedStyle(el).touchAction),'none');
   const box=await canvas.boundingBox();assert.ok(box&&box.width>100&&box.height>100&&box.y>=0&&box.y+box.height<=mode.height+1);
   const scroll=await page.evaluate(()=>window.scrollY);
   await swipe(Math.round(box.x+box.width*.3),Math.round(box.y+box.height*.45),Math.round(box.width*.35),Math.round(box.height*.1));
   await page.waitForFunction(({id,angles})=>window.__qaLabEvents?.some(e=>e.id===id&&e.phase==='frame-sampled'&&Math.abs(e.snapshot.orbit.angles[0]-angles[0])+Math.abs(e.snapshot.orbit.angles[1]-angles[1])>.02),{id:runtime.id,angles:before.orbit.angles},{timeout:30000});
   const moved=(await frames()).find(e=>Math.abs(e.snapshot.orbit.angles[0]-before.orbit.angles[0])+Math.abs(e.snapshot.orbit.angles[1]-before.orbit.angles[1])>.02).snapshot;
   assert.deepEqual(moved.world,before.world);assert.equal(moved.identities,true);
   assert.ok(Math.abs((await page.evaluate(()=>window.scrollY))-scroll)<=3,'Orbit gesture must not scroll the page');
   row.touchOrbit={before:before.orbit.angles,after:moved.orbit.angles,worldPreserved:true};
   row.orbit=await capture('orbit');
   const stop=lab.getByRole('button',{name:'Остановить 3D',exact:true});
   await target(stop,'stop');await stop.tap();assert.equal(await canvas.count(),0);
   row.release=await resource.released(page,runtime.id);
   await page.setViewportSize({width:844,height:390});
   await go('courses/babylon/beginner/');row.landscape=await capture('landscape');
   assert.deepEqual(errors,[]);row.success=true;
  }catch(error){row.error=String(error.stack||error);console.error(mode.name+' mobile audit: '+row.error);try{await capture('error');}catch{}}
  finally{await cdp?.detach().catch(()=>{});await context.close();await fs.writeFile(path.join(output,'ui-mobile.json'),JSON.stringify(report,null,2));}
 }
 assert.equal(report.rows.filter(r=>r.success).length,2,'Mobile touch, drawer and landscape checks must pass in both modes');
}
module.exports={auditUiMobile};
