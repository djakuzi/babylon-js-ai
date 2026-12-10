// Production UI interactions, separate from route reachability and WebGL.
// Use the actual served build, keyboard activation, and intercepted index
// failures. Never change app CSS or substitute simulated search results.
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const modes=[
 {name:'desktop-dark',theme:'dark',width:1440,height:1000},
 {name:'desktop-light',theme:'light',width:1440,height:1000},
 {name:'mobile-dark',theme:'dark',width:390,height:844},
 {name:'mobile-light',theme:'light',width:390,height:844}
];
async function auditUiNavigation(browser,address,output){
 const identityContext=await browser.newContext();
 let identity;
 try{const response=await identityContext.request.get(address+'release-info.json');assert.equal(response.status(),200);identity=await response.json();}
 finally{await identityContext.close();}
 if(process.env.GITHUB_SHA)assert.equal(identity.sha,process.env.GITHUB_SHA);
 const report={sha:identity.sha,browser:browser.version(),rows:[]};
 await fs.mkdir(output,{recursive:true});
 for(const mode of modes){
  const context=await browser.newContext({viewport:{width:mode.width,height:mode.height},colorScheme:mode.theme});
  await context.addInitScript(theme=>localStorage.setItem('theme',theme),mode.theme);
  const page=await context.newPage(),errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  const row={mode:mode.name,states:[],errors};report.rows.push(row);
  const go=async route=>{
   assert.equal((await page.goto(address+route,{waitUntil:'load',timeout:45000})).status(),200);
   await page.waitForFunction(theme=>document.documentElement.dataset.theme===theme,mode.theme);
   await page.evaluate(()=>document.fonts.ready);
   await page.getByRole('heading',{level:1}).first().waitFor();
  };
  const capture=async(name,region)=>{
   if(region)await region.scrollIntoViewIfNeeded();
   await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,name+' page overflow');
   assert.equal(await page.locator('.lab-canvas').count(),0);
   const file=mode.name+'-ui-'+name+'.png';
   await page.screenshot({path:path.join(output,file),animations:'disabled'});
   row.states.push({name,file,viewport:page.viewportSize(),url:page.url()});
  };
  const keyLink=async locator=>{
   await locator.focus();assert.equal(await locator.evaluate(el=>el===document.activeElement),true);
   await locator.press('Enter');
  };
  const failIndex=route=>route.fulfill({status:503,contentType:'text/plain',body:'QA simulated unavailable index'});
  try{
   await go('');
   const primary=page.getByRole('link',{name:'Программа Beginner',exact:true});
   const all=page.getByRole('link',{name:'Все уровни',exact:true});
   assert.ok((await primary.getAttribute('href')).endsWith('/beginner/'));
   assert.ok((await page.getByRole('link',{name:'Посмотреть итоговый проект',exact:true}).getAttribute('href')).endsWith('/beginner-final-project-brief/'));
   await page.getByRole('img',{name:'Изометрическая схема объекта, координатных осей и геометрической сетки'}).waitFor();
   await page.getByRole('img',{name:'Схема лунной станции: жилой модуль, лаборатория, солнечная панель и антенна'}).waitFor();
   const resume=page.locator('.academy-home-resume');
   await resume.locator('a').filter({hasText:'Начать обучение'}).waitFor();
   const ready=require('../../../curriculum/beginner/registry.json').modules.flatMap(m=>m.lessons).filter(l=>l.status==='ready');
   assert.ok((await resume.locator('a').getAttribute('href')).endsWith('/'+ready[0].id+'/'));
   assert.equal(await page.locator('.academy-home-lab-grid article').count(),3);
   await capture('home');
   await page.evaluate(id=>localStorage.setItem('babylon-academy:progress:v1',JSON.stringify({[id]:'applied'})),ready[0].id);
   await go('');
   await resume.locator('a').filter({hasText:'Продолжить обучение'}).waitFor();
   assert.ok((await resume.locator('a').getAttribute('href')).endsWith('/'+ready[1].id+'/'));
   assert.equal(await resume.locator('progress').getAttribute('value'),'1');
   await keyLink(resume.locator('a'));await page.waitForURL('**/'+ready[1].id+'/');
   await page.evaluate(()=>localStorage.removeItem('babylon-academy:progress:v1'));
   await go('');
   await resume.locator('a').filter({hasText:'Начать обучение'}).waitFor();
   assert.equal(await page.locator('.lab-canvas').count(),0);
   row.homeResume={fresh:true,resume:true,reset:true};
   await keyLink(all);await page.waitForURL('**/roadmap/');
   await page.getByRole('heading',{name:'Дорожная карта',exact:true}).waitFor();
   const levels=page.locator('.academy-levels li');
   assert.deepEqual(await levels.locator('h2').allTextContents(),['Beginner','Junior','Middle','Senior','Expert','Boss']);
   assert.equal(await levels.locator('a').count(),1);
   assert.deepEqual(await levels.locator('.academy-roadmap-status').allTextContents(),['Доступен',...Array(5).fill('Запланирован')]);
   assert.deepEqual(await levels.locator('.academy-roadmap-project strong').allTextContents(),['Lunar Outpost','Vehicle Configurator','Industrial Simulation','Rendering Showcase','Massive World','Mini Graphics Engine']);
   assert.equal(await page.locator('[data-level-status=planned] progress,[data-level-status=planned] a').count(),0);
   const beginner=page.locator('[data-level-id=beginner]');
   await beginner.locator('[data-loaded=true]').waitFor();
   assert.equal(await beginner.locator('progress').getAttribute('value'),'0');
   await page.evaluate(id=>localStorage.setItem('babylon-academy:progress:v1',JSON.stringify({[id]:'applied'})),ready[0].id);
   await go('roadmap/');await beginner.locator('[data-loaded=true]').waitFor();
   assert.equal(await beginner.locator('progress').getAttribute('value'),'1');
   await page.evaluate(()=>localStorage.removeItem('babylon-academy:progress:v1'));
   await go('roadmap/');await beginner.locator('[data-loaded=true]').waitFor();
   assert.equal(await beginner.locator('progress').getAttribute('value'),'0');
   row.roadmap={canonicalOrder:true,plannedNotLinked:true,progress:true};
   await capture('roadmap');await keyLink(levels.locator('a'));await page.waitForURL('**/beginner/');
   await page.getByRole('heading',{name:'Beginner',exact:true}).waitFor();
   const lessons=page.locator('.academy-module>ol>li'),filter=page.locator('.academy-filter');
   const count=async n=>page.waitForFunction(n=>document.querySelectorAll('.academy-module>ol>li').length===n,n);
   await count(72);assert.equal(await page.locator('.academy-module').count(),12);
   await page.waitForFunction(()=>document.querySelectorAll('.academy-module-toggle[aria-expanded="true"]').length===1);
   const toggles=page.locator('.academy-module-toggle');
   const expand=page.getByRole('button',{name:'Раскрыть все модули',exact:true});
   const collapse=page.getByRole('button',{name:'Свернуть все модули',exact:true});
   await capture('catalog');
   await expand.focus();await expand.press('Enter');
   assert.equal(await page.locator('.academy-module-toggle[aria-expanded="true"]').count(),12);
   assert.equal(await lessons.filter({visible:true}).count(),72);
   await collapse.focus();await collapse.press('Enter');
   assert.equal(await page.locator('.academy-module-toggle[aria-expanded="true"]').count(),0);
   assert.equal(await lessons.filter({visible:true}).count(),0);
   await toggles.first().focus();await toggles.first().press('Enter');
   assert.equal(await toggles.first().getAttribute('aria-expanded'),'true');
   const controlled=await toggles.first().getAttribute('aria-controls');
   assert.equal(await page.locator('#'+controlled).isVisible(),true);
   row.catalogDisclosure={allExpanded:true,allCollapsed:true,keyboard:true};
   const query=page.getByRole('searchbox',{name:'Поиск по программе'});
   const available=page.getByRole('checkbox',{name:'Только доступные уроки'});
   const full=page.getByRole('checkbox',{name:'Искать в содержимом уроков и примерах кода'});
   await query.focus();await page.keyboard.press('Tab');
   assert.equal(await available.evaluate(el=>el===document.activeElement),true,'Catalog search keyboard order');
   row.keyboardFocus=await available.evaluate(el=>{const c=getComputedStyle(el);return {visible:el.matches(':focus-visible'),outline:c.outlineStyle,width:c.outlineWidth};});
   assert.equal(row.keyboardFocus.visible,true);assert.notEqual(row.keyboardFocus.outline,'none');assert.ok(parseFloat(row.keyboardFocus.width)>0);
   await query.fill('Vector3');
   await page.getByRole('heading',{name:/Математика 3D/}).waitFor();
   assert.equal(await page.locator('.academy-module-toggle[aria-expanded="false"]').count(),0);await page.getByRole('heading',{name:/Освещение/}).waitFor({state:'detached'});
   await capture('catalog-vector',filter);
   await query.fill('xyzzy-unfindable-789');await page.getByText('Нет подходящих уроков. Измените запрос или фильтр.').waitFor();
   await count(0);await capture('catalog-empty',filter);
   await query.fill('');await available.check();await count(72);
   await page.route('**/search-index.json',failIndex);
   await full.check();await page.getByText('Индекс не загрузился.',{exact:false}).waitFor();
   await capture('catalog-index-failed',filter);
   await query.fill('Vector3');await page.getByRole('heading',{name:/Математика 3D/}).waitFor();assert.ok(await lessons.count()>0);
   await full.uncheck();await page.unroute('**/search-index.json',failIndex);
   await full.check();await page.getByText('Поиск по тексту активен.',{exact:true}).waitFor();
   await query.fill('getAbsolutePivotPoint');
   await page.locator('a[href$="/beginner-transformations-pivot/"]').first().waitFor();
   await capture('catalog-index-recovered',filter);
   await full.uncheck();await query.fill('');await count(72);
   await available.uncheck();
   assert.equal(await page.locator('.academy-module-toggle[aria-expanded="true"]').count(),1,'Clearing filters restores ordinary expansion');
   const firstId=require('../../../curriculum/beginner/registry.json').modules[0].lessons[0].id;
   await page.evaluate(id=>localStorage.setItem('babylon-academy:progress:v1',JSON.stringify({[id]:'applied'})),firstId);
   await go('beginner/');
   await page.waitForFunction(()=>document.querySelector('.academy-module')?.dataset.applied==='1');
   const unfinished=page.getByRole('checkbox',{name:'Только незавершённые самостоятельные задачи'});
   await unfinished.check();await count(71);
   assert.equal(await page.locator('.academy-module .academy-lesson-heading a[href$="/'+firstId+'/"]').count(),0);
   assert.equal(await page.locator('.academy-module').first().getAttribute('data-applied'),'1','Filtered counts use full module');
   await page.getByRole('button',{name:'Сбросить фильтры',exact:true}).click();await count(72);
   assert.equal(await unfinished.isChecked(),false);row.catalogDisclosure.unfinishedFilter=true;
   await page.setViewportSize({width:320,height:844});await capture('catalog-320',filter);
   await page.setViewportSize({width:mode.width,height:mode.height});
   await page.route('**/project-search.json',failIndex);
   await go('docs/search/');
   const search=page.getByRole('searchbox',{name:'Поиск по проектной документации'});
   await page.getByRole('alert').filter({hasText:'Не удалось загрузить индекс.'}).waitFor();
   assert.equal(await search.isDisabled(),true);await capture('search-failed');
   await page.unroute('**/project-search.json',failIndex);
   const retry=page.getByRole('button',{name:'Повторить',exact:true});
   // Hold a second failing response so loading and focus can be observed
   // independently of network timing. The retry button must stay mounted.
   let releaseRetry;
   const pendingRetry=new Promise(resolve=>{releaseRetry=resolve;});
   let retryRequests=0;
   const failRetry=async route=>{retryRequests++;await pendingRetry;await failIndex(route);};
   await page.route('**/project-search.json',failRetry);
   try{
    await retry.focus();await retry.press('Enter');
    await page.waitForFunction(()=>document.activeElement?.getAttribute('aria-disabled')==='true'&&document.activeElement?.textContent==='Повторить');
    await page.getByRole('status').filter({hasText:'Загрузка индекса…'}).waitFor();
    assert.equal(await search.isDisabled(),true);
    await retry.press('Enter');
    assert.equal(await retry.evaluate(el=>el===document.activeElement),true);
   }finally{releaseRetry();}
   await page.getByRole('alert').filter({hasText:'Не удалось загрузить индекс.'}).waitFor();
   assert.equal(await retry.getAttribute('aria-disabled'),'false');
   assert.equal(await retry.evaluate(el=>el===document.activeElement),true);
   assert.equal(retryRequests,1,'Retry while loading must not start another request');
   await page.unroute('**/project-search.json',failRetry);
   await retry.press('Enter');
   const results=page.getByRole('region',{name:'Результаты поиска'});
   await results.waitFor();assert.equal(await search.isEnabled(),true);
   await page.waitForFunction(()=>document.activeElement?.id==='project-query');
   assert.equal(await retry.count(),0);
   row.searchRetryFocus={loading:true,repeatedFailure:true,recovery:true,requests:retryRequests};
   await capture('search-recovered');
   await search.fill('LocalStorage');await results.locator('a[href*="/docs/"]').first().waitFor();
   assert.equal(await results.locator('a[href*="/learn/"]').count(),0);assert.ok(await results.locator('mark').count()>0);
   await capture('search-english');
   await search.fill('генерируемых исходников');
   await results.locator('a[href*="/docs/apps/documentation/rules/generated-sources/"]').first().waitFor();
   await capture('search-russian');
   await search.fill('xyzzy-unfindable-789');await page.getByText('Ничего не найдено.',{exact:true}).waitFor();
   assert.equal(await results.locator('li').count(),0);await capture('search-empty');
   await search.fill('Черновик итоговой рубрики');
   const section=results.locator('a[href*="/docs/apps/documentation/progress/#"]').first();
   await section.waitFor();row.sectionLink=await section.getAttribute('href');
   await keyLink(section);await page.waitForURL('**/docs/apps/documentation/progress/#*');
   await page.waitForFunction(()=>Boolean(document.getElementById(decodeURIComponent(location.hash.slice(1)))));
   await capture('search-section');
   assert.deepEqual(errors,[]);row.success=true;
  }catch(error){
   row.failed=true;row.error=error.stack||String(error);console.error(mode.name+' navigation audit:',row.error);
   try{await page.screenshot({path:path.join(output,mode.name+'-ui-error.png')});}catch{}
  }finally{
   await context.close();
   await fs.writeFile(path.join(output,'ui-navigation.json'),JSON.stringify(report,null,2));
  }
 }
 assert.equal(report.rows.filter(r=>r.success&&r.states.length===14).length,4,'Four UI navigation scenarios with all 14 states required');
}
module.exports={auditUiNavigation};
