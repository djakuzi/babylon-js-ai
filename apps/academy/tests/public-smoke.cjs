const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const {chromium} = require('playwright');
const {deployment}=require('../../../scripts/platform/deployment.cjs');

async function auditPublicSmoke(browser,address,output,expectedSha,{combined=false}={}) {
  const base=new URL(address);
  assert.ok(base.pathname.endsWith('/'),'Expected trailing slash in site base');
  const report={schemaVersion:1,base:base.href,expectedSha:expectedSha||null,actualSha:null,checks:[],errors:[],success:false,combined};
  await fs.mkdir(output,{recursive:true});
  const context=await browser.newContext({viewport:{width:1440,height:1000}});
  const page=await context.newPage();
  const localUrl=url=>url.origin===base.origin&&url.pathname.startsWith(base.pathname);
  page.on('pageerror',error=>report.errors.push(error.message));
  page.on('response',response=>{
    if(localUrl(new URL(response.url()))&&response.status()>=400)report.errors.push('HTTP '+response.status()+' '+response.url());
  });
  const check=async(id,fn)=>{
    const row={id,success:false};report.checks.push(row);
    try{await fn();row.success=true;}catch(error){row.error=String(error);throw error;}
  };
  const goto=async route=>{
    const url=new URL(route,base);
    const response=await page.goto(url.href,{waitUntil:'load',timeout:60000});
    assert.equal(response?.status(),200);
    assert.ok(localUrl(new URL(page.url())));
    await page.locator('h1').first().waitFor({state:'visible'});
  };
  const marker=async()=>{
    if(!expectedSha)return;
    const url=new URL('release-info.json',base);url.searchParams.set('sha',expectedSha);
    const response=await context.request.get(url.href,{headers:{'Cache-Control':'no-cache'},timeout:20000});
    assert.equal(response.status(),200);
    report.actualSha=(await response.json()).sha;
    assert.equal(report.actualSha,expectedSha,'Published SHA changed or differs');
    if(combined){
      const docsUrl=new URL('docs/release-info.json',base);docsUrl.searchParams.set('sha',expectedSha);
      const docs=await context.request.get(docsUrl.href,{headers:{'Cache-Control':'no-cache'},timeout:20000});
      assert.equal(docs.status(),200);
      assert.equal((await docs.json()).sha,expectedSha,'Technical Documentation SHA changed or differs');
    }
  };
  try{
    await check('identity-before',marker);
    await check('home-to-catalog',async()=>{
      await goto('');
      await page.locator('.academy-course-directory').getByRole('link',{name:'Открыть курс Babylon.js →',exact:true}).click();
      await page.waitForURL(new URL('courses/babylon/',base).href);
      await page.getByRole('link',{name:'Программа Beginner',exact:true}).click();
      await page.waitForURL(new URL('courses/babylon/beginner/',base).href);
      await page.getByRole('heading',{name:'Beginner',exact:true}).waitFor();
    });
    await check('learning-version',async()=>{
      const versions=require('../../../courses/babylon/learning-versions.json');
      const marker=page.locator('.academy-learning-version');
      assert.equal(await marker.getAttribute('data-babylon-version'),versions.babylon);
      await marker.getByRole('link',{name:'Babylon.js '+versions.babylon,exact:true}).click();
      await page.waitForURL(new URL('courses/babylon/versions/',base).href);
      await page.getByRole('heading',{name:'Версии обучения',exact:true}).waitFor();
      await page.getByRole('heading',{name:'История проверенных версий',exact:true}).waitFor();
      assert.equal(await page.locator('.academy-learning-version').getAttribute('data-babylon-version'),versions.babylon);
      await goto('courses/babylon/learn/beginner/beginner-introduction-graphics/');
      assert.equal(await page.locator('.academy-learning-version').getAttribute('data-babylon-version'),versions.babylon);
      await goto('courses/babylon/beginner/');
    });
    await check('learner-full-text-search',async()=>{
      await page.getByRole('checkbox',{name:'Искать в содержимом уроков и примерах кода'}).check();
      await page.getByText('Поиск по тексту активен.',{exact:true}).waitFor();
      await page.getByRole('searchbox').fill('getAbsolutePivotPoint');
      const link=page.locator('.academy-lesson-heading a[href$="/beginner-transformations-pivot/"]').first();
      await link.waitFor({state:'visible'});
      await link.click();
      await page.waitForURL(new URL('courses/babylon/learn/beginner/beginner-transformations-pivot/',base).href);
      await page.locator('h1').first().waitFor();
    });
    await check('lesson-progress-reload-reset',async()=>{
      const select=page.getByLabel('Ваш результат',{exact:true});
      await select.selectOption('applied');
      assert.equal(await select.inputValue(),'applied');
      await page.reload({waitUntil:'load'});
      await page.waitForFunction(()=>document.querySelector('#progress-beginner-transformations-pivot')?.value==='applied');
      await select.selectOption('');
      await page.reload({waitUntil:'load'});
      await page.waitForFunction(()=>{const el=document.querySelector('#progress-beginner-transformations-pivot');return el&&!el.disabled&&el.value==='';});
    });
    await check('learning-sidebar-order',async()=>{
      const registry=require('../../../courses/babylon/curriculum/beginner/registry.json');
      const modules=registry.modules.filter(module=>module.lessons.some(lesson=>lesson.status!=='planned'));
      const route=lesson=>new URL('courses/babylon/learn/beginner/'+lesson.id+'/',base).href;
      const labels=registry.modules.map((module,i)=>String(i+1).padStart(2,'0')+' / '+module.title+' · 0/'+module.lessons.filter(lesson=>lesson.status==='ready').length+' задач');
      const verify=async(index)=>{
        const lessons=modules[index].lessons.filter(lesson=>lesson.status!=='planned');
        const items=page.locator('.theme-doc-sidebar-menu').first().locator('.theme-doc-sidebar-item-category-level-2');
        await items.first().waitFor({state:'visible'});
        await page.waitForFunction(expected=>JSON.stringify(Array.from(document.querySelectorAll('.theme-doc-sidebar-menu .theme-doc-sidebar-item-category-level-2 > .menu__list-item-collapsible > a'),a=>a.textContent))===JSON.stringify(expected),labels);
        assert.deepEqual(await items.locator(':scope > .menu__list-item-collapsible > a').allTextContents(),labels);
        const links=items.nth(index).locator(':scope > ul > li > a');
        assert.deepEqual(await links.evaluateAll(nodes=>nodes.map(a=>a.href)),lessons.map(route));
        return items;
      };
      await goto('courses/babylon/learn/beginner/'+modules[0].lessons[0].id+'/');
      const items=await verify(0);
      await page.screenshot({path:path.join(output,'learning-sidebar.png')});
      const second=items.nth(1);
      const toggle=second.locator(':scope > .menu__list-item-collapsible > a');
      if(await toggle.getAttribute('aria-expanded')!=='true')await toggle.click();
      const link=second.locator(':scope > ul > li > a').first();
      await link.waitFor({state:'visible'});
      await link.click();
      await page.waitForURL(route(modules[1].lessons[0]));
      await page.locator('.academy-lesson-nav').getByText(modules[1].lessons[1].title,{exact:true}).waitFor();
      await verify(1);
      const last=modules.at(-1).lessons.at(-1);
      await goto('courses/babylon/learn/beginner/'+last.id+'/');
      await verify(modules.length-1);
    });
    await check('project-docs-excluded',async()=>{
      await goto('');
      assert.equal(await page.locator('.navbar').getByText('Документация проекта',{exact:true}).count(),0);
      assert.equal(await page.locator('.navbar a[href*="/docs/"]').count(),0);
      await page.setViewportSize({width:390,height:844});
      await page.locator('.navbar__toggle').click();
      const drawer=page.locator('.navbar-sidebar--show .navbar-sidebar');
      await drawer.waitFor({state:'visible'});
      assert.equal(await drawer.getByText('Документация проекта',{exact:true}).count(),0);
      assert.equal(await drawer.locator('a[href*="/docs/"]').count(),0);
      await page.locator('.navbar-sidebar__close').click();
      await page.setViewportSize({width:1440,height:1000});
      if(combined)for(const route of ['docs/','docs/search/','docs/project-search.json']){
        const response=await context.request.get(new URL(route,base).href);
        assert.equal(response.status(),200,'Independent Documentation route missing: '+route);
      }
      for(const route of [...(combined?['docs/search-index.json']:['docs/','docs/search/']),'project-search.json','project-sources/index.md']){
        const response=await context.request.get(new URL(route,base).href);
        assert.equal(response.status(),404,'Project resource still public: '+route);
      }
    });
    await check('first-scene-webgl',async()=>{
      await goto('courses/babylon/learn/beginner/beginner-getting-started-first-scene/');
      await page.getByRole('heading',{name:'Разберите сцену на компоненты'}).waitFor();
      assert.equal(await page.locator('.lab-canvas').count(),0);
      await page.getByRole('button',{name:'Запустить 3D'}).click();
      await page.locator('.lab-canvas').waitFor({state:'visible'});
      await page.getByText('Инициализация WebGL…').waitFor({state:'hidden',timeout:60000});
      assert.equal(await page.locator('.lab-overlay[role=alert]').count(),0);
      await page.getByRole('checkbox',{name:'Mesh включён'}).uncheck();
      await page.getByText('mesh.setEnabled(false);',{exact:false}).waitFor();
      await page.screenshot({path:path.join(output,'first-scene.png')});
      await page.getByRole('button',{name:'Остановить 3D'}).click();
      await page.locator('.lab-canvas').waitFor({state:'detached'});
    });
    await check('mobile-catalog-and-transform-route',async()=>{
      await page.setViewportSize({width:390,height:844});
      await goto('courses/babylon/beginner/');
      await page.evaluate(()=>document.fonts.ready);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+1),false);
      await page.screenshot({path:path.join(output,'mobile-catalog.png')});
      await goto('courses/babylon/labs/transform/');
      await page.getByRole('button',{name:'Запустить 3D'}).waitFor();
      assert.equal(await page.locator('.lab-canvas').count(),0);
    });
    await check('identity-after',marker);
    await check('runtime-and-http-errors',async()=>assert.deepEqual(report.errors,[]));
    report.success=true;
    console.log('Release browser smoke: '+report.checks.length+' checks passed; SHA '+(report.actualSha||'local unmarked preview'));
  }catch(error){
    report.error=String(error.stack||error);
    try{await page.screenshot({path:path.join(output,'failure.png')});}catch{}
    throw error;
  }finally{
    await context.close();
    await fs.writeFile(path.join(output,'public-smoke.json'),JSON.stringify(report,null,2)+'\n');
  }
}
module.exports={auditPublicSmoke};

if(require.main===module){
  (async()=>{
    const sha=process.env.EXPECTED_SHA;
    assert.match(sha||'',/^[a-f0-9]{40}$/);
    const url=process.env.PUBLIC_URL||deployment.publicUrl;
    assert.equal(new URL(url).href,deployment.publicUrl,'Public smoke must target the canonical Pages site');
    assert.ok(process.env.QA_DIR,'QA_DIR required');
    const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
    try{await auditPublicSmoke(browser,url,process.env.QA_DIR,sha,{combined:true});}
    finally{await browser.close();}
  })().catch(error=>{console.error(error);process.exitCode=1;});
}
