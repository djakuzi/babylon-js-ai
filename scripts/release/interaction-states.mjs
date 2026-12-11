// Real, existing controls only: computed focus contracts in four reading modes.
import assert from 'node:assert/strict';
import {join} from 'node:path';
const modes=[['desktop-light',1440,1000,'light'],['desktop-dark',1440,1000,'dark'],['mobile-light',390,844,'light'],['mobile-dark',390,844,'dark']];
async function style(locator){
 return locator.evaluate(el=>{
  const s=getComputedStyle(el),r=el.getBoundingClientRect();
  return {size:[r.width,r.height],border:[s.borderTopWidth,s.borderRightWidth,s.borderBottomWidth,s.borderLeftWidth],color:s.borderTopColor,outline:s.outlineStyle,outlineWidth:s.outlineWidth,offset:s.outlineOffset,shadow:s.boxShadow,focused:el.matches(':focus-visible'),cursor:s.cursor};
 });
}
async function focus(page,locator,id,bordered,rows){
 await locator.waitFor({state:'visible'});
 await locator.scrollIntoViewIfNeeded();
 await page.keyboard.press('Tab');
 await locator.evaluate(el=>el.blur());
 const before=await style(locator);
 await locator.evaluate(el=>el.focus({preventScroll:true}));
 const after=await style(locator);
 assert.equal(after.focused,true,id+' keyboard focus-visible');
 assert.deepEqual(after.size,before.size,id+' focus changes dimensions');
 assert.deepEqual(after.border,before.border,id+' focus changes border width');
 if(bordered){
  assert.ok(parseFloat(after.border[0])>0,id+' missing existing border');
  assert.equal(after.outline,'none',id+' external outline');
  assert.ok(after.shadow.includes('inset'),id+' missing inset indicator');
  assert.ok(after.color!==before.color||after.shadow!==before.shadow,id+' no distinguishable focus state');
 }else{
  assert.notEqual(after.outline,'none',id+' missing focus');
  assert.ok(parseFloat(after.outlineWidth)>=2&&parseFloat(after.offset)<=0,id+' outline geometry');
 }
 rows.push({id,before,after});
}
export async function auditInteractionStates(browser,base,output){
 const report=[];
 for(const [mode,width,height,theme] of modes){
  const context=await browser.newContext({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',isMobile:width<500,hasTouch:width<500});
  await context.addInitScript(theme=>localStorage.setItem('theme',theme),theme);
  const page=await context.newPage();page.setDefaultTimeout(20000);
  const rows=[],errors=[];const record={mode,rows,errors};report.push(record);
  page.on('pageerror',e=>errors.push(e.message));
  const open=async route=>{
   assert.equal((await page.goto(new URL(route,base).href,{waitUntil:'load'})).status(),200);
   await page.waitForFunction(theme=>document.documentElement.dataset.theme===theme,theme);
   await page.locator('h1').first().waitFor();
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),mode+' '+route+' overflow');
  };
  try{
   await open('');
   await focus(page,page.getByRole('link',{name:'Программа Beginner',exact:true}),'primary-link',true,rows);
   await focus(page,page.locator('.academy-version-link').first(),'version-link',true,rows);
   await open('beginner/');
   const search=page.getByRole('searchbox',{name:'Поиск по программе'});
   await focus(page,search,'learner-search',true,rows);
   const checkbox=page.getByRole('checkbox',{name:'Только доступные уроки'});
   await focus(page,checkbox,'checkbox',false,rows);
   await page.keyboard.press('Space');assert.equal(await checkbox.isChecked(),true);
   await page.keyboard.press('Space');assert.equal(await checkbox.isChecked(),false);
   const module=page.locator('.academy-module-toggle').first();
   await focus(page,module,'module-toggle',false,rows);
   const expanded=await module.getAttribute('aria-expanded');
   await page.keyboard.press('Enter');await page.waitForFunction(({expanded})=>document.querySelector('.academy-module-toggle').getAttribute('aria-expanded')!==expanded,{expanded});
   await search.fill('xyzzy-unfindable-789');
   const disabled=page.getByRole('button',{name:'Раскрыть все модули'});
   assert.equal(await disabled.isDisabled(),true);
   assert.equal((await style(disabled)).cursor,'not-allowed');
   await search.fill('');
   await open('learn/beginner/beginner-introduction-graphics/');
   const progress=page.locator('.academy-progress-control select');
   await progress.waitFor();await page.waitForFunction(()=>!document.querySelector('.academy-progress-control select').disabled);
   await focus(page,progress,'progress-select',true,rows);
   await focus(page,page.locator('.academy-lesson-nav-grid a').first(),'lesson-navigation',true,rows);
   await open('labs/transform/');
   const selected=page.locator('.lab-tabs button[aria-pressed=true]');
   await focus(page,selected,'selected-lab-tab',true,rows);
   await page.screenshot({path:join(output,'focus-'+mode+'-lab.png')});
   const tab=page.locator('.lab-tabs button[aria-pressed=false]').first();
   await focus(page,tab,'lab-tab',true,rows);
   await page.keyboard.press('Space');assert.equal(await tab.getAttribute('aria-pressed'),'true');
   await focus(page,page.locator('.lab-slider input[type=range]').first(),'range',false,rows);
   await open('docs/search/');
   await page.getByText('Введите запрос.',{exact:true}).waitFor();
   await focus(page,page.getByRole('searchbox'),'technical-search',true,rows);
   await page.screenshot({path:join(output,'focus-'+mode+'-docs.png')});
   assert.deepEqual(errors,[]);
   record.success=true;
  }catch(error){
   record.error=String(error.stack||error);
   try{await page.screenshot({path:join(output,'focus-'+mode+'-failure.png')});}catch{}
   error.interactionReport=report;throw error;
  }finally{await context.close();}
 }
 return report;
}
