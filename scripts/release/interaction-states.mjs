// Real, existing controls only: computed focus contracts in four reading modes.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {measureCenteredControl} from './control-alignment.mjs';
const modes=[['desktop-light',1440,1000,'light'],['desktop-dark',1440,1000,'dark'],['mobile-light',390,844,'light'],['mobile-dark',390,844,'dark']];
async function style(locator){
 return locator.evaluate(async el=>{
  // Wait for finite CSS transitions rather than measuring an intermediate color.
  await Promise.all(el.getAnimations().filter(a=>Number.isFinite(a.effect?.getComputedTiming().endTime)).map(a=>a.finished.catch(()=>{})));
  const s=getComputedStyle(el),r=el.getBoundingClientRect();
  return {size:[r.width,r.height],border:[s.borderTopWidth,s.borderRightWidth,s.borderBottomWidth,s.borderLeftWidth],color:s.borderTopColor,background:s.backgroundColor,outline:s.outlineStyle,outlineWidth:s.outlineWidth,offset:s.outlineOffset,shadow:s.boxShadow,focused:el.matches(':focus-visible'),cursor:s.cursor};
 });
}
// The keyboard modality can be established while Tab scrolls to a different
// control. Focus with preventScroll alone then leaves the target off screen.
// Center the actual focused control before capturing computed styles or frames.
async function visibleFocus(locator,id){
 const view=await locator.evaluate(el=>{
  el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
  const rect=el.getBoundingClientRect();
  const left=Math.max(0,rect.left),top=Math.max(0,rect.top);
  const right=Math.min(innerWidth,rect.right),bottom=Math.min(innerHeight,rect.bottom);
  const intersection=right>left&&bottom>top;
  const hit=intersection?document.elementFromPoint((left+right)/2,(top+bottom)/2):null;
  return {active:document.activeElement===el,intersection,unobscured:hit!==null&&(hit===el||el.contains(hit)),rect:[rect.x,rect.y,rect.width,rect.height],viewport:[innerWidth,innerHeight]};
 });
 assert.equal(view.active,true,id+' actual activeElement');
 assert.equal(view.intersection,true,id+' focused control outside viewport');
 assert.equal(view.unobscured,true,id+' focused control obscured at visible center');
 return view;
}
async function focus(page,locator,id,bordered,rows){
 await locator.waitFor({state:'visible'});
 await locator.scrollIntoViewIfNeeded();
 await page.keyboard.press('Tab');
 await locator.evaluate(el=>el.blur());
 const before=await style(locator);
 await locator.evaluate(el=>el.focus({preventScroll:true}));
 const view=await visibleFocus(locator,id);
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
 rows.push({id,before,after,view});
}
async function focusSystem(page,locator,id,rows){
 await locator.waitFor({state:'visible'});
 await page.keyboard.press('Tab');
 await locator.evaluate(el=>{el.blur();el.focus({preventScroll:true});});
 const view=await visibleFocus(locator,id);
 const after=await style(locator);
 assert.equal(after.focused,true,id);
 assert.notEqual(after.outline,'none',id+' missing forced-colors outline');
 assert.ok(parseFloat(after.outlineWidth)>=2&&parseFloat(after.offset)<=0,id+' outline geometry');
 rows.push({id,after,view});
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
   assert.ok(await page.evaluate(async()=>{const faces=await document.fonts.load('600 16px Manrope','Модуль Engine');return faces.length>0&&faces.every(face=>face.status==='loaded')&&getComputedStyle(document.body).fontFamily.includes('Manrope');}),'Local Manrope font missing');
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),mode+' '+route+' overflow');
  };
  try{
   await open('courses/babylon/');
   await focus(page,page.getByRole('link',{name:'Программа Beginner',exact:true}),'primary-link',true,rows);
   await focus(page,page.locator('.academy-version-link').first(),'version-link',true,rows);
   await open('courses/babylon/beginner/');
   const search=page.getByRole('searchbox',{name:'Поиск по программе'});
   await focus(page,search,'learner-search',true,rows);
   const checkbox=page.getByRole('checkbox',{name:'Только доступные уроки'});
   await focus(page,checkbox,'checkbox',false,rows);
   await page.keyboard.press('Space');assert.equal(await checkbox.isChecked(),true);
   await page.keyboard.press('Space');assert.equal(await checkbox.isChecked(),false);
   if(width>=500){
    const card=page.locator('.academy-module').filter({has:page.locator('.academy-module-toggle[aria-expanded=false]')}).first();
    const toggle=card.locator('.academy-module-toggle'), bar=card.locator('progress');
    const cardId=await card.getAttribute('data-module-id');
    await card.scrollIntoViewIfNeeded();
    await page.mouse.move(0,0);
    const before=await style(card), trackBefore=await bar.evaluate(el=>getComputedStyle(el).backgroundColor);
    await toggle.hover();
    const hovered=await style(card), trackHovered=await bar.evaluate(el=>getComputedStyle(el).backgroundColor);
    assert.notEqual(hovered.background,before.background,'Whole module hover background');
    assert.notEqual(trackHovered,trackBefore,'Progress track hover contrast');
    assert.equal((await style(toggle)).background,'rgba(0, 0, 0, 0)','Module header must share card fill');
    assert.deepEqual(hovered.size,before.size);
    await card.screenshot({path:join(output,'module-hover-'+mode+'.png')});
    // A screenshot may scroll the target. Re-establish the pointer position
    // and prove the native button actually receives the press.
    await toggle.hover();
    await page.mouse.down();
    let active;
    try{
     assert.equal(await toggle.evaluate(el=>el.matches(':active')),true,'Module native button receives press');
     active=await style(card);
     assert.notEqual(active.background,hovered.background,'Module pressed feedback');
     assert.deepEqual(active.size,before.size);
    }finally{await page.mouse.up();}
    const opened=page.locator('.academy-module[data-module-id="'+cardId+'"] .academy-module-toggle');
    assert.equal(await opened.getAttribute('aria-expanded'),'true');
    // The thin progress strip must activate the native disclosure, too.
    await opened.locator('progress').scrollIntoViewIfNeeded();
    const progressBox=await opened.locator('progress').boundingBox();
    assert.ok(progressBox&&progressBox.width>0&&progressBox.height>0);
    await page.mouse.click(progressBox.x+progressBox.width/2,progressBox.y+progressBox.height/2);
    assert.equal(await opened.getAttribute('aria-expanded'),'false');
    rows.push({id:'module-whole-card-hover-active',before,hovered,active,trackBefore,trackHovered});
   }
   const module=page.locator('.academy-module-toggle').first();
   await focus(page,module,'module-toggle',false,rows);
   const expanded=await module.getAttribute('aria-expanded');
   await page.keyboard.press('Enter');await page.waitForFunction(({expanded})=>document.querySelector('.academy-module-toggle').getAttribute('aria-expanded')!==expanded,{expanded});
   await search.fill('xyzzy-unfindable-789');
   const disabled=page.getByRole('button',{name:'Раскрыть все модули'});
   assert.equal(await disabled.isDisabled(),true);
   assert.equal((await style(disabled)).cursor,'not-allowed');
   await search.fill('');
   await open('courses/babylon/learn/beginner/beginner-introduction-graphics/');
   const progress=page.locator('.academy-progress-control select');
   await progress.waitFor();await page.waitForFunction(()=>!document.querySelector('.academy-progress-control select').disabled);
   await focus(page,progress,'progress-select',true,rows);
   await focus(page,page.locator('.academy-lesson-nav-grid a').first(),'lesson-navigation',true,rows);
   const quiz=page.getByRole('region',{name:'Самопроверка'});
   const radio=quiz.getByRole('radio',{name:'Количество образцов изображения',exact:true});
   // Playwright evaluates the inner "has" locator relative to each label.
   // The radio locator is scoped to the quiz region, which cannot be found
   // inside its own descendant label. Use the actual wrapping option instead.
   const radioCard=radio.locator('..');
   assert.equal(await radioCard.evaluate(el=>el.matches('label.academy-option')&&el.querySelectorAll('input[type=radio]').length===1),true,'Expected the radio to be wrapped by its own option label');
   await focus(page,radio,'quiz-radio',false,rows);
   const focusedCard=await style(radioCard);
   assert.ok(focusedCard.shadow.includes('inset'),'Quiz focus card indicator missing');
   await page.keyboard.press('Space');
   assert.equal(await radio.isChecked(),true);
   assert.ok((await style(radioCard)).shadow.includes('inset'),'Selected quiz focus missing');
   const second=quiz.getByRole('radio',{name:'Описания трёх точек',exact:true});
   await focus(page,second,'quiz-second-radio',false,rows);
   await page.keyboard.press('Space');
   const submit=quiz.getByRole('button',{name:'Проверить ответы',exact:true});
   rows.push(await measureCenteredControl(submit,'quiz-submit-alignment',{min:width<500?44:0}));
   await focus(page,submit,'quiz-submit',true,rows);
   await page.keyboard.press('Enter');
   const result=quiz.locator('.academy-quiz-result');
   await result.waitFor();
   await page.waitForFunction(()=>document.activeElement?.classList.contains('academy-quiz-result'));
   assert.equal(await submit.isDisabled(),true);
   assert.equal(await radio.isDisabled(),true);
   await quiz.getByRole('button',{name:'Заново',exact:true}).press('Enter');
   await page.waitForFunction(()=>document.activeElement?.matches('.academy-knowledge-check input[type=radio]')&&!document.activeElement.disabled);
   assert.equal(await result.count(),0);
   rows.push({id:'quiz-disabled-and-focus-restoration',success:true});
   await open('courses/babylon/labs/transform/');
   const selected=page.locator('.lab-tabs button[aria-pressed=true]');
   rows.push(await measureCenteredControl(selected,'lab-tab-alignment',{min:width<500?44:0}));
   await focus(page,selected,'selected-lab-tab',true,rows);
   await page.screenshot({path:join(output,'focus-'+mode+'-lab.png')});
   // Resolve the tab once by its label. A selector containing aria-pressed=false
   // changes its target after activation and cannot prove the same tab was selected.
   const tabName=await page.locator('.lab-tabs button[aria-pressed=false]').first().innerText();
   const tab=page.locator('.lab-tabs').getByRole('button',{name:tabName,exact:true});
   if(width>=500){
    await page.mouse.move(0,0);
    const before=await style(tab);
    await tab.hover();
    const hovered=await style(tab);
    assert.notEqual(hovered.color,before.color,'Lab tab hover border');
    assert.deepEqual(hovered.size,before.size);
    await page.mouse.down();
    let active;
    try{
     active=await style(tab);
     assert.notEqual(active.background,hovered.background,'Lab tab active background');
     assert.deepEqual(active.size,before.size);
    }finally{await page.mouse.up();}
    assert.equal(await tab.getAttribute('aria-pressed'),'true');
    rows.push({id:'lab-tab-hover-active',before,hovered,active});
   }else{
    await focus(page,tab,'lab-tab',true,rows);
    await page.keyboard.press('Space');
    assert.equal(await tab.getAttribute('aria-pressed'),'true');
   }
   await focus(page,tab,'lab-tab-selected-after-action',true,rows);
   await focus(page,page.locator('.lab-slider input[type=range]').first(),'range',false,rows);
   const start=page.getByRole('button',{name:'Запустить 3D',exact:true});
   await start.click();
   const canvas=page.locator('.lab-viewport[data-viewport-state=ready] canvas');
   await canvas.waitFor({timeout:60000});
   await focus(page,canvas,'webgl-canvas',false,rows);
   await page.screenshot({path:join(output,'focus-'+mode+'-canvas.png')});
   await page.getByRole('button',{name:'Остановить 3D',exact:true}).click();
   await page.locator('.lab-canvas').waitFor({state:'detached'});
   // Simulate only an unavailable index, not artificial UI controls.
   const indexUrl=new URL('docs/project-search.json',base).href;
   await page.route(indexUrl,route=>route.fulfill({status:503,body:'Unavailable'}));
   await open('docs/search/');
   await page.getByRole('alert').filter({hasText:'Не удалось загрузить индекс.'}).waitFor();
   const input=page.getByRole('searchbox');
   assert.equal(await input.isDisabled(),true);
   const retry=page.getByRole('button',{name:'Повторить',exact:true});
   rows.push(await measureCenteredControl(retry,'technical-retry-alignment'));
   await focus(page,retry,'technical-retry',true,rows);
   await page.unroute(indexUrl);
   await page.keyboard.press('Enter');
   await page.getByText('Введите запрос.',{exact:true}).waitFor();
   await page.waitForFunction(()=>document.activeElement?.id==='project-query');
   assert.equal(await input.isDisabled(),false);
   rows.push({id:'technical-index-failure-and-recovery',success:true});
   await focus(page,input,'technical-search',true,rows);
   await page.screenshot({path:join(output,'focus-'+mode+'-docs.png')});
   assert.deepEqual(errors,[]);
   // System high contrast suppresses author box shadows: a real outline must survive.
   await page.emulateMedia({forcedColors:'active'});
   await focusSystem(page,input,'technical-search-forced-colors',rows);
   await open('courses/babylon/beginner/');
   await focusSystem(page,page.getByRole('searchbox',{name:'Поиск по программе'}),'learner-search-forced-colors',rows);
   record.success=true;
  }catch(error){
   record.error=String(error.stack||error);
   try{await page.screenshot({path:join(output,'focus-'+mode+'-failure.png')});}catch{}
   error.interactionReport=report;throw error;
  }finally{await context.close();}
 }
 return report;
}
