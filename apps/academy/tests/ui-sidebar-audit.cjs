// Browser checks of real sidebar progress, not an imitation of the store.
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const registry=require('../../../courses/babylon/curriculum/beginner/registry.json');
const {measure}=require('./ui-lab-audit.cjs');
const first=registry.modules[0].lessons[0],second=registry.modules[1].lessons[0];
const route=id=>'courses/babylon/learn/beginner/'+id+'/';

async function auditUiSidebar(browser,address,output){
 const report={rows:[]};
 await fs.mkdir(output,{recursive:true});
 for(const theme of ['dark','light']){
  const context=await browser.newContext({viewport:{width:1440,height:1000},colorScheme:theme});
  await context.addInitScript(theme=>localStorage.setItem('theme',theme),theme);
  const page=await context.newPage(),errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  const row={theme,errors};report.rows.push(row);
  const go=async(p,id)=>{
   assert.equal((await p.goto(address+route(id),{waitUntil:'load',timeout:45000})).status(),200);
   await p.waitForFunction(t=>document.documentElement.dataset.theme===t,theme);
   await p.locator('.academy-sidebar-lesson > .menu__link[aria-current="page"]').waitFor({state:'visible'});
  };
  const counts=async(p,applied)=>{
   const module=p.locator('.academy-sidebar-module').first().locator(':scope > .menu__list-item-collapsible > a');
   const level=p.locator('.academy-sidebar-level').first().locator(':scope > .menu__list-item-collapsible > a');
   await p.waitForFunction(({applied,total,moduleTotal})=>{
    const level=document.querySelector('.academy-sidebar-level > .menu__list-item-collapsible > a');
    const module=document.querySelector('.academy-sidebar-module > .menu__list-item-collapsible > a');
    return level?.textContent.endsWith(' · '+applied+'/'+total+' задач')&&module?.textContent.endsWith(' · '+applied+'/'+moduleTotal+' задач');
   },{applied,total:registry.modules.flatMap(m=>m.lessons).filter(l=>l.status==='ready').length,moduleTotal:registry.modules[0].lessons.filter(l=>l.status==='ready').length});
   return {level:await level.innerText(),module:await module.innerText()};
  };
  const status=async(p,state,label)=>{
   const current=p.locator('.academy-sidebar-lesson--'+state+' > .menu__link[aria-current="page"]');
   await current.waitFor({state:'visible'});
   assert.equal(await current.innerText(),first.title+(label?' · '+label:''));
   assert.ok((await current.getAttribute('href')).endsWith('/'+first.id+'/'));
   return current;
  };
  try{
   await go(page,first.id);
   row.initial=await counts(page,0);
   await status(page,'unstarted','');
   const select=page.getByLabel('Ваш результат',{exact:true});
   await select.selectOption('studied');await status(page,'studied','Теория');await counts(page,0);
   await select.selectOption('practiced');await status(page,'practiced','Эксперименты');await counts(page,0);
   await select.selectOption('applied');
   const active=await status(page,'applied','Задача решена');row.applied=await counts(page,1);
   row.contrast=await measure(active,'active lesson sidebar');
   await page.screenshot({path:path.join(output,theme+'-sidebar-progress.png')});
   await page.reload();await status(page,'applied','Задача решена');await counts(page,1);
   const other=await context.newPage();other.on('pageerror',error=>errors.push(error.message));
   await go(other,first.id);await counts(other,1);
   await other.getByLabel('Ваш результат',{exact:true}).selectOption('mastered');
   await status(page,'mastered','По рубрике');await counts(page,1);
   await other.getByLabel('Ваш результат',{exact:true}).selectOption('');
   await status(page,'unstarted','');row.reset=await counts(page,0);
   await other.close();await page.bringToFront();
   const category=page.locator('.academy-sidebar-module').nth(1);
   const toggle=category.locator(':scope > .menu__list-item-collapsible > a');
   if(await toggle.getAttribute('aria-expanded')!=='true'){
    await toggle.focus();await toggle.press('Enter');
   }
   const link=category.locator(':scope > ul > li > a').first();
   await link.waitFor({state:'visible'});
   await link.focus();await link.press('Enter');await page.waitForURL(address+route(second.id));
   await page.locator('.academy-sidebar-lesson > .menu__link[aria-current="page"][href$="/'+second.id+'/"]').waitFor({state:'visible'});
   row.navigation=true;
   assert.equal((await page.request.get(address+'docs/project/architecture/')).status(),404,'Retired project route must not be served');
   assert.equal((await page.goto(address+'courses/babylon/beginner/',{waitUntil:'load',timeout:45000})).status(),200);
   await page.getByRole('heading',{name:'Beginner',exact:true}).waitFor();
   assert.equal(await page.locator('.academy-sidebar-level,.academy-sidebar-module,.academy-sidebar-lesson').count(),0);
   assert.deepEqual(errors,[]);row.success=true;
  }catch(error){row.error=String(error.stack||error);try{await page.screenshot({path:path.join(output,theme+'-sidebar-error.png')});}catch{}}
  finally{await context.close();await fs.writeFile(path.join(output,'ui-sidebar.json'),JSON.stringify(report,null,2));}
 }
 assert.equal(report.rows.filter(row=>row.success).length,2,'Sidebar progress and navigation must pass in both themes');
}
module.exports={auditUiSidebar};
