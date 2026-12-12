const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const {gzipSync} = require('node:zlib');
const {performance} = require('node:perf_hooks');
const {chromium} = require('playwright');

const root = path.resolve(process.env.F10_BUILD_DIR);
const output = process.env.F10_BROWSER_REPORT;
const {deployment}=require('../../../scripts/platform/deployment.cjs');
const base = deployment.previewBasePath;
const legacyKey = 'babylon-academy:progress:v1';
const key = '3d-academy:progress:v2:babylon';
const mime = {'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2'};
const server = http.createServer(async (req,res)=>{
  try {
    const url = new URL(req.url,'http://localhost');
    if (!url.pathname.startsWith(base)) return res.writeHead(404).end();
    let file = path.resolve(root,decodeURIComponent(url.pathname.slice(base.length)));
    if (file !== root && !file.startsWith(root+path.sep)) return res.writeHead(403).end();
    if ((await fs.stat(file)).isDirectory()) file=path.join(file,'index.html');
    const data=await fs.readFile(file);
    res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'}).end(data);
  } catch {res.writeHead(404).end();}
});

async function ready(page,url,heading) {
  const response=await page.goto(url,{waitUntil:'load',timeout:60000});
  assert.equal(response?.status(),200);
  await page.getByRole('heading',{name:heading,level:1,exact:true}).waitFor();
}
async function scriptSizes(page,origin) {
  // A bounded network-idle sample includes any scripts prefetched during the initial page load.
  // Local server is uncompressed; gzip bytes are calculated from the exact requested files.
  await page.waitForLoadState('networkidle',{timeout:30000});
  const urls=await page.evaluate(()=>performance.getEntriesByType('resource').map(e=>e.name));
  const names=[...new Set(urls.map(s=>new URL(s)).filter(u=>u.origin===origin&&u.pathname.startsWith(base)&&u.pathname.endsWith('.js')).map(u=>decodeURIComponent(u.pathname.slice(base.length))))].sort();
  assert.ok(names.length>0,'Missing initial script resource evidence');
  let bytes=0,gzipBytes=0;
  for(const name of names){
    const file=path.resolve(root,name);
    assert.ok(file.startsWith(root+path.sep));
    const data=await fs.readFile(file);bytes+=data.length;gzipBytes+=gzipSync(data).length;
  }
  return {files:names,bytes,gzipBytes};
}
async function main(){
  const {loadRegisteredCourse}=await import('../../../courses/load.mjs');
  const {createCatalog}=await import('../../../packages/learning-core/core.mjs');
  const {courseLessonRoute}=await import('../../../courses/course-core.mjs');
  const lessonRoute=lesson=>courseLessonRoute('babylon',lesson);
  const {manifest,registries}=loadRegisteredCourse('babylon').curriculum;
  const catalog=createCatalog(manifest,registries);
  const levels=[...catalog.levels.values()].filter(l=>l.status==='available');
  assert.equal(catalog.readyIds.size,Number(process.env.F10_EXPECTED_LESSONS));
  const report={schemaVersion:1,sha:process.env.GITHUB_SHA,lessons:catalog.readyIds.size,levels:levels.length,
    initial:[],search:[],progress:null,errors:[],success:false};
  let browser;
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const origin='http://127.0.0.1:'+server.address().port;
  const address=origin+base;
  const first=catalog.levels.get('beginner').readyLessons[0];
  const lastBeginner=catalog.levels.get('beginner').readyLessons.at(-1);
  const lessonUrl=l=>address+lessonRoute(l).slice(1);
  const watch=page=>{
    page.on('pageerror',e=>{report.errors.push(e.message);console.error('F10 browser error at '+page.url()+': '+e.message);});
    page.on('console',message=>{if(message.type()==='error')console.error('F10 browser console at '+page.url()+': '+message.text().slice(0,2000));});
  };
  try{
    browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
    report.chromium=browser.version();
    for(const mode of [{name:'desktop',width:1440,height:1000},{name:'mobile',width:390,height:844}]){
      for(const entry of [{id:'home',url:address,heading:null},{id:'beginner',url:address+'courses/babylon/beginner/',heading:'Beginner'},{id:'lesson',url:lessonUrl(first),heading:null}]){
        const context=await browser.newContext({viewport:{width:mode.width,height:mode.height}});
        try {
          const page=await context.newPage();watch(page);
          const start=performance.now();
          if(entry.heading)await ready(page,entry.url,entry.heading);
          else{
            assert.equal((await page.goto(entry.url,{waitUntil:'load',timeout:60000}))?.status(),200);
            await page.locator('h1').first().waitFor({state:'visible'});
          }
          if(entry.id==='home')await page.locator('.academy-course-directory article[data-course-id="babylon"] .academy-course-progress[data-loaded=true]').waitFor();
          if(entry.id==='beginner')await page.getByText('Загрузка прогресса…',{exact:true}).waitFor({state:'hidden'});
          if(entry.id==='lesson')await page.waitForFunction(id=>{const el=document.getElementById('progress-'+id);return el&&!el.disabled;},first.id);
          const readyMs=Math.round(performance.now()-start);
          const js=await scriptSizes(page,origin);
          report.initial.push({mode:mode.name,page:entry.id,readyMs,javascript:js});
        } finally {await context.close();}
      }
    }
    const context=await browser.newContext({viewport:{width:1440,height:1000}});
    try{
      const page=await context.newPage();watch(page);
      const roadmap=address+'courses/babylon/roadmap/';
      // Preserve the full contract, not just route reachability: every available
      // level must have a canonical roadmap link in SSR and after hydration.
      const response=await page.goto(roadmap,{waitUntil:'load',timeout:60000});
      assert.equal(response?.status(),200);
      const html=await response.text();
      const expectedLinks=levels.map(level=>base+'courses/babylon/'+level.id+'/');
      report.roadmap={expectedLinks,missingInHtml:expectedLinks.filter(href=>!html.includes('href="'+href+'"'))};
      assert.deepEqual(report.roadmap.missingInHtml,[],'Missing canonical roadmap links in server-rendered HTML');
      try{
        await page.getByRole('heading',{name:'Дорожная карта Babylon.js',level:1,exact:true}).waitFor();
        await page.waitForFunction(ids=>ids.every(id=>document.querySelector('[data-level-id="'+id+'"][data-level-status="available"] [data-loaded="true"]')),levels.map(l=>l.id),{timeout:15000});
        for(const [i,level] of levels.entries()){
          const link=page.locator('[data-level-id="'+level.id+'"]').locator('a[href="'+expectedLinks[i]+'"]');
          await link.waitFor({state:'visible',timeout:10000});
          assert.equal(await link.count(),1,'Expected one canonical link for '+level.id);
        }
      }finally{
        report.roadmap.rendered=await page.locator('.academy-roadmap-track > li').evaluateAll(nodes=>nodes.map(el=>({id:el.dataset.levelId,status:el.dataset.levelStatus,links:[...el.querySelectorAll('a')].map(a=>a.getAttribute('href'))})));
        report.roadmap.actual=await page.evaluate(()=>({pathname:location.pathname,heading:document.querySelector('h1')?.textContent??null,main:document.querySelector('main')?.innerText.slice(0,600)??null,errorBoundary:document.querySelector('h1')?.textContent==='This page crashed'?document.body.innerText.slice(0,2000):null}));
        console.log('F10 roadmap '+JSON.stringify(report.roadmap));
      }
      // Start with a legacy-format saved Beginner milestone, then use actual UI controls.
      await page.evaluate(({key,id})=>localStorage.setItem(key,JSON.stringify({[id]:'applied'})),{key:legacyKey,id:first.id});
      await page.goto(lessonUrl(first));
      const legacy=page.locator('#progress-'+first.id);
      await legacy.waitFor();
      await page.waitForFunction(id=>{const el=document.getElementById('progress-'+id);return el&&!el.disabled&&el.value==='applied';},first.id);
      const expected={[first.id]:'applied'};
      for(const level of levels){
        const target=level.id==='beginner'?catalog.byId.get('beginner-transformations-pivot'):level.readyLessons[0];
        const query=level.id==='beginner'?'getAbsolutePivotPoint':'f10marker'+target.id.replaceAll('-','');
        await ready(page,address+'courses/babylon/'+level.id+'/',level.title);
        await page.getByText('Загрузка прогресса…',{exact:true}).waitFor({state:'hidden'});
        const input=page.getByRole('searchbox',{name:'Поиск по программе'});
        const full=page.getByRole('checkbox',{name:'Искать в содержимом уроков и примерах кода'});
        await input.fill(query);
        if(level.id!=='beginner')await page.getByText('Нет подходящих уроков. Измените запрос или фильтр.').waitFor();
        const t=performance.now();
        await full.check();
        await page.getByText('Поиск по тексту активен.',{exact:true}).waitFor({timeout:30000});
        const indexReadyMs=Math.round(performance.now()-t);
        const link=page.locator('.academy-lesson-heading a[href="'+base+lessonRoute(target).slice(1)+'"]');
        await link.waitFor();
        const resultCount=await page.locator('.academy-lesson-heading').count();
        if(level.id!=='beginner')assert.equal(resultCount,1);
        await input.fill('xyzzy-unfindable-f10');
        await page.getByText('Нет подходящих уроков. Измените запрос или фильтр.').waitFor();
        const s=performance.now();
        await input.fill(query);
        await link.waitFor();
        const queryMs=Math.round(performance.now()-s);
        report.search.push({level:level.id,query,indexReadyMs,queryMs,resultCount});
        await link.click();
        await page.waitForURL(lessonUrl(target));
        const select=page.locator('#progress-'+target.id);
        await page.waitForFunction(id=>{const el=document.getElementById('progress-'+id);return el&&!el.disabled;},target.id);
        await select.selectOption('mastered');
        await page.waitForFunction(({key,id})=>JSON.parse(localStorage.getItem(key)||'{}').lessons?.[id]==='mastered',{key,id:target.id});
        expected[target.id]='mastered';
        if(level.id!=='beginner'){
          const prereq=page.getByRole('region',{name:'Результаты и зависимости'});
          assert.ok(await prereq.locator('a[href="'+base+lessonRoute(lastBeginner).slice(1)+'"]').count()>0);
        }
      }
      const persisted=async()=>{const value=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)||'{}'),key);assert.equal(value.schemaVersion,2);assert.equal(value.courseId,'babylon');return value.lessons;};
      assert.deepEqual(await persisted(),expected);
      await page.reload();
      assert.deepEqual(await persisted(),expected);
      await page.goto(lessonUrl(first));
      await page.waitForFunction(id=>{const el=document.getElementById('progress-'+id);return el&&!el.disabled&&el.value==='applied';},first.id);
      await page.locator('#progress-'+first.id).selectOption('');
      delete expected[first.id];
      await page.waitForFunction(({key,id})=>!(id in (JSON.parse(localStorage.getItem(key)||'{}').lessons??{})),{key,id:first.id});
      assert.deepEqual(await persisted(),expected);
      assert.deepEqual(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),legacyKey),{[first.id]:'applied'});
      report.progress={legacyPreserved:true,allLevelsUpdated:true,reloadPreserved:true,resetPreservedOtherLevels:true,remainingEntries:Object.keys(expected).length};
    }finally{await context.close();}
    assert.deepEqual(report.errors,[]);
    report.success=true;
  }catch(error){report.error=String(error.stack||error);throw error;}
  finally{
    if(browser)await browser.close();
    await new Promise(resolve=>server.close(resolve));
    await fs.writeFile(output,JSON.stringify(report,null,2)+'\n');
  }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
