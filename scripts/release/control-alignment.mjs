// Production-browser measurements of actual control contents, not only hit boxes.
import assert from 'node:assert/strict';
import {join} from 'node:path';

export async function measureCenteredControl(locator,id,{icon=false,min=0}={}){
 await locator.waitFor({state:'visible'});
 const result=await locator.evaluate((el,icon)=>{
  const box=el.getBoundingClientRect();
  const rect=r=>({x:r.x,y:r.y,width:r.width,height:r.height});
  const visibleSvg=Array.from(el.querySelectorAll('svg')).filter(svg=>{
   const r=svg.getBoundingClientRect(),s=getComputedStyle(svg);
   return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none';
  });
  const range=document.createRange();range.selectNodeContents(el);
  const content=icon?visibleSvg[0]?.getBoundingClientRect():range.getBoundingClientRect();
  return {control:rect(box),content:content?rect(content):null,visibleIcons:visibleSvg.length,
   dx:content?content.x+content.width/2-box.x-box.width/2:null,
   dy:content?content.y+content.height/2-box.y-box.height/2:null};
 },icon);
 assert.ok(result.content&&result.content.width>0&&result.content.height>0,id+' missing visible content');
 if(icon)assert.equal(result.visibleIcons,1,id+' expected one visible icon');
 const tolerance=icon?1:2; // font metrics can differ from the CSS line box
 assert.ok(Math.abs(result.dx)<=tolerance&&Math.abs(result.dy)<=tolerance,id+' off-center content: '+JSON.stringify(result));
 assert.ok(result.control.height>=min-.5&&(!icon||result.control.width>=min-.5),id+' insufficient touch target');
 return {id,...result};
}
async function brandGeometry(brand,id){
 const title=brand.locator('.navbar__title');
 await title.waitFor({state:'visible'});
 const box=await brand.boundingBox(),label=await title.boundingBox();
 assert.ok(box&&label&&label.width>0,id+' missing title');
 assert.ok(Math.abs(label.y+label.height/2-box.y-box.height/2)<=1,id+' title axis');
 // The technical title may legitimately be ellipsized on narrow screens.
 return {id,control:box,content:label};
}
async function commonAxis(row,controls,id){
 const box=await row.boundingBox();assert.ok(box,id+' missing row');
 for(const control of controls){
  const c=control.control;
  assert.ok(Math.abs(c.y+c.height/2-box.y-box.height/2)<=1,id+' off-axis '+control.id);
  assert.ok(c.x>=box.x-1&&c.x+c.width<=box.x+box.width+1,id+' horizontal clipping '+control.id);
 }
 for(let i=1;i<controls.length;i++){
  const prev=controls[i-1].control,next=controls[i].control;
  assert.ok(prev.x+prev.width<=next.x+1,id+' overlapping controls');
 }
}
export async function auditControlAlignment(browser,base,output){
 const report=[];
 for(const theme of ['light','dark'])for(const width of [320,390,480,481,768,996,997,1440]){
  const mode=width+'-'+theme,rows=[],errors=[];
  const record={mode,rows,errors};report.push(record);
  const context=await browser.newContext({viewport:{width,height:844},isMobile:width<=480,hasTouch:width<=996,colorScheme:theme,reducedMotion:'reduce'});
  await context.addInitScript(theme=>localStorage.setItem('theme',theme),theme);
  const page=await context.newPage();page.setDefaultTimeout(20000);
  page.on('pageerror',e=>errors.push(e.message));
  const open=async route=>{
   assert.equal((await page.goto(new URL(route,base).href,{waitUntil:'load'})).status(),200);
   await page.waitForFunction(theme=>document.documentElement.dataset.theme===theme,theme);
   await page.evaluate(()=>document.fonts.ready);
   await page.locator('h1').first().waitFor();
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),mode+' '+route+' overflow');
  };
  const nav=async scope=>{
   await page.evaluate(()=>window.scrollTo(0,0));
   const bar=page.locator('.navbar');
   const brand=await brandGeometry(bar.locator('.navbar__inner .navbar__brand'),scope+'-navbar-brand');
   rows.push(brand);
   const toggle=bar.locator('.navbar__toggle');
   if(width>996){
    assert.equal(await toggle.isVisible(),false,scope+' desktop menu toggle');
    await commonAxis(bar,[brand],scope+'-desktop-navbar');
    await bar.screenshot({path:join(output,'alignment-'+mode+'-'+scope+'-navbar.png'),animations:'disabled'});
    return;
   }
   const hamburger=await measureCenteredControl(toggle,scope+'-hamburger',{icon:true,min:44});
   rows.push(hamburger);
   await commonAxis(bar,[hamburger,brand],scope+'-mobile-navbar');
   await bar.screenshot({path:join(output,'alignment-'+mode+'-'+scope+'-navbar.png'),animations:'disabled'});
   await toggle.click();
   const drawer=page.locator('.navbar-sidebar--show .navbar-sidebar');
   await drawer.waitFor({state:'visible'});
   const header=drawer.locator('.navbar-sidebar__brand');
   await header.waitFor({state:'visible'});
   await drawer.evaluate(async el=>{await Promise.all(el.getAnimations({subtree:true}).filter(a=>Number.isFinite(a.effect?.getComputedTiming().endTime)).map(a=>a.finished.catch(()=>{})));});
   const title=await brandGeometry(header.locator('.navbar__brand'),scope+'-drawer-brand');
   const themeToggle=await measureCenteredControl(header.locator(':scope > div > button.clean-btn'),scope+'-drawer-theme',{icon:true,min:44});
   const close=header.locator('.navbar-sidebar__close');
   const closeRow=await measureCenteredControl(close,scope+'-drawer-close',{icon:true,min:44});
   rows.push(title,themeToggle,closeRow);
   await commonAxis(header,[title,themeToggle,closeRow],scope+'-drawer');
   await header.screenshot({path:join(output,'alignment-'+mode+'-'+scope+'-drawer.png'),animations:'disabled'});
   await close.click();await drawer.waitFor({state:'detached'});
   assert.equal(await toggle.getAttribute('aria-expanded'),'false');
  };
  try{
   await open('courses/babylon/');
   const actions=page.locator('.academy-home-capstone .academy-actions');
   const min=width<=480?44:0;
   rows.push(await measureCenteredControl(actions.getByRole('link',{name:'Посмотреть итоговый проект',exact:true}),'capstone-primary',{min}));
   rows.push(await measureCenteredControl(actions.getByRole('link',{name:'Критерии приёмки',exact:true}),'capstone-outline',{min}));
   await actions.screenshot({path:join(output,'alignment-'+mode+'-capstone.png'),animations:'disabled'});
   await nav('academy');
   await open('docs/');
   await nav('documentation');
   assert.deepEqual(errors,[]);record.success=true;
  }catch(error){
   record.error=String(error.stack||error);
   try{await page.screenshot({path:join(output,'alignment-'+mode+'-failure.png')});}catch{}
   error.alignmentReport=report;throw error;
  }finally{await context.close();}
 }
 return report;
}
