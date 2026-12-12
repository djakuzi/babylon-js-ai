// Real browser font audit. No request interception: it would disable HTTP cache.
import assert from 'node:assert/strict';

export async function createFontAudit(page,base){
 const app=new URL(base);
 const cdp=await page.context().newCDPSession(page);
 await cdp.send('DOM.enable');
 await cdp.send('CSS.enable');
 let requests=[],failures=[];
 page.on('request',request=>{if(request.resourceType()==='font')requests.push(request.url());});
 page.on('requestfailed',request=>{if(request.resourceType()==='font')failures.push({url:request.url(),error:request.failure()?.errorText});});
 const start=()=>{requests=[];failures=[];};
 async function check({cold=false,noRequests=false}={}){
  await page.evaluate(()=>document.fonts.ready);
  // Wait for font-induced layout before asking Chromium which font rendered glyphs.
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  const row=await page.evaluate(()=>{
   const first=family=>family.split(',')[0].trim().replace(/^['"]|['"]$/g,'').toLowerCase();
   const root=getComputedStyle(document.documentElement);
   const faces=[],unreadable=[];
   function visit(sheet,parents=[]){
    if(!sheet||parents.includes(sheet))return;
    let rules;
    try{rules=sheet.cssRules;}catch{unreadable.push(sheet.href);return;}
    function walk(items){
     for(const rule of items){
      if(rule.type===CSSRule.FONT_FACE_RULE){
       const style=rule.style;
       const src=style.getPropertyValue('src');
       const urls=[...src.matchAll(/url\(\s*(?:"([^"]+)"|'([^']+)'|([^)]*))\s*\)/g)].map(m=>new URL((m[1]??m[2]??m[3]).trim(),sheet.href||document.baseURI).href);
       faces.push({family:first(style.getPropertyValue('font-family')),weight:style.getPropertyValue('font-weight'),style:style.getPropertyValue('font-style'),display:style.getPropertyValue('font-display'),urls,sheet:sheet.href});
      }else if(rule.type===CSSRule.IMPORT_RULE)visit(rule.styleSheet,[...parents,sheet]);
      else if(rule.cssRules)walk(rule.cssRules);
     }
    }
    walk(rules);
   }
   for(const sheet of document.styleSheets)visit(sheet);
   const visible=el=>el.getClientRects().length>0&&getComputedStyle(el).visibility!=='hidden';
   const mono=first(root.getPropertyValue('--ifm-font-family-monospace'));
   const controls=[...document.querySelectorAll('button,input,select,textarea')].filter(el=>visible(el)&&!el.matches('input[type=hidden],input[type=radio],input[type=checkbox],input[type=range],input[type=color]')).map(el=>({tag:el.tagName,id:el.id,first:first(getComputedStyle(el).fontFamily)}));
   const families={},unexpected=[];
   for(const el of document.querySelectorAll('body *')){
    if(![...el.childNodes].some(n=>n.nodeType===Node.TEXT_NODE&&n.textContent.trim())||!visible(el)||el.matches('script,style,title,desc'))continue;
    const family=getComputedStyle(el).fontFamily;
    families[family]=(families[family]||0)+1;
    if(first(family)!=='manrope'&&first(family)!==mono&&!/(^|,)\s*monospace\s*$/i.test(family)&&unexpected.length<25)unexpected.push({tag:el.tagName,text:el.textContent.trim().slice(0,100),family});
   }
   return {route:location.pathname,theme:document.documentElement.dataset.theme,body:getComputedStyle(document.body).fontFamily,heading:getComputedStyle(document.querySelector('h1')).fontFamily,baseFamily:root.getPropertyValue('--ifm-font-family-base').trim(),faces,unreadable,loaded:[...document.fonts].map(f=>({family:first(f.family),weight:f.weight,style:f.style,status:f.status})),preloads:[...document.querySelectorAll('link[rel=preload][as=font]')].map(el=>({url:el.href,crossorigin:el.getAttribute('crossorigin')})),resources:performance.getEntriesByType('resource').filter(r=>/\.(?:ttf|woff2?|otf)(?:[?#]|$)/i.test(r.name)).map(r=>({url:r.name,transferSize:r.transferSize,encodedBodySize:r.encodedBodySize,initiator:r.initiatorType})),controls:controls.length,wrongControls:controls.filter(c=>c.first!=='manrope'),families,unexpected};
  });
  row.requests=[...requests];row.failures=[...failures];
  try{
   const {root}=await cdp.send('DOM.getDocument',{depth:0});
   row.platformFonts={};
   for(const selector of ['.navbar__title','h1']){
    const {nodeId}=await cdp.send('DOM.querySelector',{nodeId:root.nodeId,selector});
    if(nodeId)row.platformFonts[selector]=(await cdp.send('CSS.getPlatformFontsForNode',{nodeId})).fonts;
   }
   const first=family=>family.split(',')[0].trim().replace(/^['"]|['"]$/g,'').toLowerCase();
   assert.equal(first(row.body),'manrope','Body font');
   assert.equal(first(row.heading),'manrope','Heading font');
   const normalizeStack=value=>value.split(',').map(f=>f.trim().replace(/^['"]|['"]$/g,'').toLowerCase());
   const stack=normalizeStack(row.baseFamily);
   // Production PostCSS expands system-ui to a platform fallback list.
   // Accept that deterministic expansion, not arbitrary font substitutions.
   assert.ok(
    JSON.stringify(stack)===JSON.stringify(['manrope','system-ui','sans-serif'])||
    JSON.stringify(stack)===JSON.stringify(['manrope','system-ui','-apple-system','segoe ui','roboto','ubuntu','cantarell','noto sans','sans-serif']),
    'Unexpected fallback chain: '+stack.join(', ')
   );
   assert.equal(new Set(stack).size,stack.length,'Duplicate fallback families');
   assert.deepEqual(normalizeStack(row.body),stack,'Body must use the canonical stack');
   assert.deepEqual(normalizeStack(row.heading),stack,'Heading must use the canonical stack');
   assert.deepEqual(row.unreadable,[],'All font-bearing stylesheets must be inspectable');
   assert.deepEqual(row.wrongControls,[],'Native text controls must inherit Manrope');
   const declarations=row.faces.filter(f=>f.family==='manrope');
   assert.equal(declarations.length,1,'Duplicate or missing Manrope CSS declarations');
   const [face]=declarations;
   assert.equal(face.weight,'200 800');
   assert.equal(face.style,'normal');
   assert.equal(face.display,'swap');
   assert.equal(face.urls.length,1,'One source for all Manrope weights');
   const [url]=face.urls;
   row.fontUrl=url;
   const source=new URL(url);
   assert.equal(source.origin,app.origin,'Remote font origin');
   assert.ok(source.pathname.startsWith(app.pathname),'Font belongs to the current app');
   if(!app.pathname.endsWith('/docs/'))assert.ok(!source.pathname.startsWith(app.pathname+'docs/'),'Academy must not depend on Documentation font');
   const loaded=row.loaded.filter(f=>f.family==='manrope');
   assert.equal(loaded.length,1,'Duplicate or missing live FontFace');
   assert.equal(loaded[0].status,'loaded','Manrope must actually load');
   assert.deepEqual(row.failures,[],'Font request failed');
   assert.ok(row.requests.every(request=>request===url),'Unexpected font URL');
   assert.ok(row.requests.length<=1,'Repeated font requests within one navigation');
   if(cold)assert.equal(row.requests.length,1,'Cold load must request exactly one font');
   if(noRequests)assert.equal(row.requests.length,0,'SPA navigation or theme change re-requested font');
   assert.ok(row.preloads.length<=1,'Duplicate font preloads');
   for(const preload of row.preloads){
    assert.equal(preload.url,url,'Font preload must match CSS URL');
    assert.ok(preload.crossorigin===''||preload.crossorigin==='anonymous','Font preload needs matching anonymous CORS mode');
   }
   const used=row.platformFonts['.navbar__title']||[];
   const heading=row.platformFonts.h1||[];
   assert.ok([...used,...heading].some(f=>f.isCustomFont&&/manrope/i.test(f.familyName+' '+f.postScriptName)&&f.glyphCount>0),'Computed family is not enough: Chromium must render Manrope glyphs');
   row.success=true;return row;
  }catch(error){row.success=false;row.error=String(error);error.typography=row;throw error;}
 }
 return {start,check};
}

export async function auditComposedTypography(browser,base,technicalRoutes){
 const report={rows:[],fontUrls:{},success:false};
 const academy=['','courses/','courses/babylon/','courses/babylon/beginner/','courses/babylon/learn/beginner/beginner-introduction-graphics/','courses/babylon/labs/transform/'];
 const documentation=[...new Set(['docs/','docs/search/',...technicalRoutes.map(r=>r.url)])];
 const modes=[['desktop-dark',1440,1000,'dark'],['desktop-light',1440,1000,'light'],['mobile-dark',390,844,'dark'],['mobile-light',390,844,'light']];
 try{
  for(const [mode,width,height,theme] of modes){
   for(const [kind,routes] of [['academy',academy],['documentation',mode==='desktop-dark'?documentation:['docs/','docs/search/']]]){
    const context=await browser.newContext({viewport:{width,height},colorScheme:theme,serviceWorkers:'block'});
    try{
     await context.addInitScript(theme=>localStorage.setItem('theme',theme),theme);
     const page=await context.newPage();
     const fonts=await createFontAudit(page,new URL(kind==='academy'?'':'docs/',base));
     const record=async(route,options)=>{
      try{
       const row=await fonts.check(options);
       report.rows.push({mode,kind,route,...row});
       if(report.fontUrls[kind])assert.equal(row.fontUrl,report.fontUrls[kind],'Font URL changed across routes or themes');
       else report.fontUrls[kind]=row.fontUrl;
      }catch(error){if(error.typography)report.rows.push({mode,kind,route,...error.typography});throw error;}
     };
     for(const [i,route] of routes.entries()){
      fonts.start();
      assert.equal((await page.goto(new URL(route,base).href,{waitUntil:'load',timeout:45000})).status(),200);
      await page.locator('h1').first().waitFor({state:'visible'});
      await page.waitForFunction(theme=>document.documentElement.dataset.theme===theme,theme);
      await record(route,{cold:i===0});
      if(i===0&&mode==='desktop-dark'){
       // Real client navigation: do not confuse a hard reload with a duplicate request.
       const target=kind==='academy'?'courses/babylon/beginner/':'docs/search/';
       if(kind==='academy'){
        const card=page.locator('.academy-course-directory article[data-course-id="babylon"]');
        // Wait for personal-progress hydration before measuring navigation.
        await card.locator('.academy-course-progress[data-loaded=true]').waitFor();
        fonts.start();
        await card.locator('.academy-course-overview-link').click();
        await page.waitForURL(new URL('courses/babylon/',base).href);
        await page.locator('.academy-home-resume[data-loaded=true]').waitFor();
        await record('courses/babylon/ (SPA)',{noRequests:true});
       }
       fonts.start();
       await page.locator('.navbar').getByRole('link',{name:kind==='academy'?'Beginner':'Поиск',exact:true}).click();
       await page.waitForURL(new URL(target,base).href);
       await page.locator(kind==='academy'?'#lesson-search':'#project-query').waitFor({state:'visible'});
       await record(target+' (SPA)',{noRequests:true});
       fonts.start();
       await page.evaluate(()=>{document.documentElement.dataset.theme='light';});
       await record(target+' (theme)',{noRequests:true});
      }
     }
    }finally{await context.close();}
   }
  }
  report.success=true;
  console.log('Typography: '+report.rows.length+' browser checks; font URLs '+JSON.stringify(report.fontUrls));
  return report;
 }catch(error){report.error=String(error);error.fontReport=report;throw error;}
}
