const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const modes=[
 {name:'desktop-dark',theme:'dark',width:1440,height:1000},
 {name:'desktop-light',theme:'light',width:1440,height:1000},
 {name:'mobile-dark',theme:'dark',width:390,height:844},
 {name:'mobile-light',theme:'light',width:390,height:844},
];
const inventoryPath=path.resolve(__dirname,'../../../docs/project/workflow/foundation-visual-inventory.md');
const componentSelector='.theme-doc-markdown :is(.academy-lab,.academy-experiment):not([aria-label="Самопроверка"])';
const selectors={component:componentSelector,mermaid:'.theme-doc-markdown .docusaurus-mermaid-container',inline:'.theme-doc-markdown svg[role="img"]:not(.academy-lab svg):not(.academy-experiment svg):not(.docusaurus-mermaid-container svg)'};
function parseInventory(source){
 const items=source.split(/\r?\n/).flatMap(line=>{
  const match=line.match(/^\| (BEG-V\d{3}) \| ([\w-]+)\/([\w-]+) \| \d+ \| ([^|]+) \|/);
  if(!match){
   assert.ok(!/^\| BEG-V\d+\b/.test(line),'Unrecognized inventory row: '+line);
   return [];
  }
  const [,id,module,suffix,implementation]=match;
  const name=implementation.trim();
  return [{id,route:'learn/beginner/beginner-'+module+'-'+suffix+'/',implementation:name,kind:name==='Mermaid'?'mermaid':name==='Inline SVG'?'inline':'component'}];
 });
 assert.ok(items.length>=74,'Missing inventory placements');
 assert.equal(new Set(items.map(item=>item.id)).size,items.length,'Duplicate placement IDs');
 assert.deepEqual(items.map(item=>item.id),Array.from({length:items.length},(_,i)=>'BEG-V'+String(i+1).padStart(3,'0')),'Missing or reordered placement ID');
 return items;
}
async function captureVariants(lab,item,capture){
 if(item.id==='BEG-V001'){
  const resolution=lab.getByRole('slider',{name:'Разрешение сетки'});
  await resolution.press('Home');await capture('resolution-min');
  await resolution.press('End');await capture('resolution-max');
 }else if(item.id==='BEG-V004'){
  for(let i=1;i<4;i++){
   await lab.getByRole('button',{name:'Следующий этап',exact:true}).click();
   await capture('stage-'+(i+1));
  }
 }else if(item.id==='BEG-V011'){
  const z=lab.getByRole('slider',{name:'Z в LH'});
  await z.press('End');await capture('lh-positive-z');
  await lab.getByRole('button',{name:'Right-handed',exact:true}).click();await capture('rh-positive-lh-z');
  await z.press('Home');await capture('rh-negative-lh-z');
 }else if(item.id==='BEG-V016'){
  const angle=lab.getByRole('slider',{name:'Угол в градусах'});
  await angle.press('Home');await capture('negative-full-turn');
  await angle.press('End');await capture('positive-full-turn');
 }else if(item.id==='BEG-V021'){
  const width=lab.getByRole('slider',{name:'Ширина CSS',exact:true});
  const dpr=lab.getByRole('slider',{name:'DPR',exact:true});
  await width.press('Home');await capture('narrow');
  await width.press('End');await dpr.press('End');await capture('wide-dpr3');
 }else if(item.id==='BEG-V028'){
  await lab.getByRole('button',{name:'Rotate → Scale',exact:true}).click();
  await capture('rotate-scale');
  await lab.getByRole('slider',{name:'Масштаб X',exact:true}).press('Home');await capture('scale-half');
 }else if(item.id==='BEG-V052'){
  const alpha=lab.getByRole('slider',{name:'Alpha blend',exact:true});
  await alpha.press('Home');await capture('alpha-zero');
  await alpha.press('End');await capture('alpha-one');
  for(let i=0;i<10;i++)await alpha.press('ArrowLeft');
  await lab.getByRole('status').filter({hasText:'RGB двух слоёв: 138, 90, 90'}).waitFor();
  await capture('orange-front');
  await lab.getByRole('checkbox',{name:'Синий слой спереди'}).check();
  await lab.getByRole('status').filter({hasText:'RGB двух слоёв: 88, 90, 128'}).waitFor();
  await capture('blue-front');
 }else if(item.id==='BEG-V074'){
  const ratings=lab.getByRole('combobox');
  for(const select of await ratings.all())await select.selectOption('2');
  await lab.getByText(/100\/100. Порог самооценки достигнут/).waitFor();await capture('full-self-rating');
  await ratings.first().selectOption('0');await capture('critical-gap');
 }else if(item.id==='BEG-V026'){
  const checks=lab.getByRole('checkbox');assert.equal(await checks.count(),2);
  await checks.nth(1).check();await capture('reverse-winding');
  await checks.nth(0).uncheck();await capture('single-triangle');
 }
}
async function auditVisuals(browser,address,output){
 const items=parseInventory(await fs.readFile(inventoryPath,'utf8'));
 const selected=process.env.VISUAL_MODE;
 const activeModes=selected?modes.filter(mode=>mode.name===selected):modes;
 assert.ok(activeModes.length,'Unknown VISUAL_MODE');
 await fs.mkdir(output,{recursive:true});
 const identity=await fs.readFile(path.join(process.env.PREVIEW_DIR||path.join(__dirname,'../build'),'release-info.json'),'utf8').then(JSON.parse);
 assert.match(identity.sha,/^[0-9a-f]{40}$/);
 const report=[];
 for(const mode of activeModes){
  const context=await browser.newContext({viewport:{width:mode.width,height:mode.height},colorScheme:mode.theme});
  await context.addInitScript(theme=>localStorage.setItem('theme',theme),mode.theme);
  const page=await context.newPage();let errors=[];
  page.on('pageerror',error=>errors.push(error.stack||error.message));
  try{
   for(const item of items){
    errors=[];
    const row={...item,mode:mode.name,sha:identity.sha,files:[]};
    try{
     const response=await page.goto(address+item.route,{waitUntil:'load',timeout:45000});
     assert.equal(response?.status(),200);
     await page.waitForFunction(theme=>document.documentElement.dataset.theme===theme,mode.theme);
     await page.evaluate(()=>document.fonts.ready);
     const siblings=items.filter(x=>x.route===item.route&&x.kind===item.kind);
     const index=siblings.findIndex(x=>x.id===item.id);
     const candidates=page.locator(selectors[item.kind]);
     const lab=candidates.nth(index);
     await lab.waitFor({state:'visible',timeout:30000});
     assert.equal(await candidates.count(),siblings.length,'Rendered count differs from inventory for '+item.route);
     if(item.kind==='mermaid'){
      const diagram=lab.locator('svg').first();
      await diagram.waitFor({state:'visible'});
      // Record the effective CSS size of visible diagram labels after responsive scaling.
      row.diagramMetrics=await diagram.evaluate(svg=>{
       const bounds=svg.getBoundingClientRect(),matrix=svg.getScreenCTM();
       const scale=matrix?Math.min(Math.hypot(matrix.a,matrix.b),Math.hypot(matrix.c,matrix.d)):null;
       const labels=Array.from(svg.querySelectorAll('foreignObject .nodeLabel, foreignObject .edgeLabel, text')).filter(node=>node.textContent?.trim()&&node.getBoundingClientRect().width>0);
       const sizes=labels.map(node=>Number.parseFloat(getComputedStyle(node).fontSize)).filter(Number.isFinite);
       return {width:bounds.width,height:bounds.height,scale,labelCount:sizes.length,minEffectiveFontPx:scale!==null&&sizes.length?Math.min(...sizes)*scale:null};
      });
      // Evidence is retained for review; a browser metric alone cannot establish readability.
      if(row.diagramMetrics.minEffectiveFontPx!==null&&row.diagramMetrics.minEffectiveFontPx<12)row.diagramReadabilityWarning=true;
     }
     // Static replacements retain real mouse movement, rather than suppressing the former Mermaid error.
     // Exercise remaining Mermaid nodes too: a successful screenshot alone cannot detect mouseout failures.
     const fixedDiagram=['BEG-V005','BEG-V008','BEG-V065'].includes(item.id);
     if(fixedDiagram){
      assert.equal(item.kind,'inline');
      const metrics=await lab.evaluate(svg=>{
       const matrix=svg.getScreenCTM();
       const scale=matrix?Math.min(Math.hypot(matrix.a,matrix.b),Math.hypot(matrix.c,matrix.d)):0;
       const labels=Array.from(svg.querySelectorAll('text')).filter(node=>node.textContent?.trim());
       return {count:labels.length,minEffectiveFontPx:Math.min(...labels.map(node=>Number.parseFloat(getComputedStyle(node).fontSize)))*scale};
      });
      row.diagramMetrics=metrics;
      assert.ok(metrics.count>=5&&metrics.minEffectiveFontPx>=12,'Static diagram labels must remain at least 12 CSS pixels');
     }
     if(mode.name.startsWith('desktop')&&(fixedDiagram||item.kind==='mermaid')){
      const nodes=lab.locator(fixedDiagram?'g[data-diagram-node]':'g.node');
      const count=await nodes.count();
      assert.ok(count>0,'Expected diagram nodes to test pointer events');
      for(const node of await nodes.all()){
       await node.hover({timeout:10000});
       await page.mouse.move(0,0);
       await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
       assert.deepEqual(errors,[],'Diagram pointer interaction caused a pageerror');
      }
      row.pointerNodesChecked=count;
     }
     if(item.id==='BEG-V005'){
      row.webgl2Available=await page.evaluate(()=>{
       const canvas=document.createElement('canvas');
       const webgl2=canvas.getContext('webgl2');
       return webgl2!==null;
      });
      assert.equal(typeof row.webgl2Available,'boolean');
     }
     let liveCanvas;
     const capture=async state=>{
      if(liveCanvas){
       // Controls can scroll a long lab away from its canvas, pausing the GPU.
       // Return it to the viewport before recording each interactive state.
       await liveCanvas.scrollIntoViewIfNeeded();
       await lab.locator('.lab-paused').waitFor({state:'hidden',timeout:30000});
       await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
       assert.equal(await lab.locator('.lab-overlay[role=alert]').count(),0);
       const canvasName=mode.name+'-'+item.id+'-'+state+'-canvas.png';
       await liveCanvas.screenshot({path:path.join(output,canvasName),animations:'disabled',timeout:30000});
       row.files.push(canvasName);
      }
      await lab.scrollIntoViewIfNeeded();
      // Keep original layout, navigation and visual content; do not hide defects.
      const name=mode.name+'-'+item.id+'-'+state+'.png';
      await lab.screenshot({path:path.join(output,name),animations:'disabled',timeout:30000});
      row.files.push(name);
     };
     const manual=lab.getByRole('button',{name:'Создать сцену',exact:true});
     const start=lab.getByRole('button',{name:'Запустить 3D',exact:true});
     if(await start.count()||await manual.count()){
      const isManual=await manual.count()>0;
      await (isManual?manual:start).click();
      const canvas=lab.locator('.lab-canvas');
      await canvas.waitFor({state:'visible'});
      await lab.locator('.lab-overlay[role=status]').waitFor({state:'hidden',timeout:60000});
      assert.equal(await lab.locator('.lab-overlay[role=alert]').count(),0);
      if(isManual)await lab.getByRole('button',{name:'Следующий кадр',exact:true}).click();
      await canvas.scrollIntoViewIfNeeded();
      await lab.locator('.lab-canvas[data-rendered=true]').waitFor({state:'visible',timeout:30000});
      const name=mode.name+'-'+item.id+'-canvas.png';
      await canvas.screenshot({path:path.join(output,name),animations:'disabled'});
      row.files.push(name);
      await capture('active');
      if(!isManual)liveCanvas=canvas;
      const setSlider=async(label,desired)=>{
       const slider=lab.getByRole('slider',{name:label,exact:true});
       const {min,max,step}=await slider.evaluate(node=>({min:Number(node.min),max:Number(node.max),step:Number(node.step)}));
       const steps=Math.round((desired-min)/step);
       assert.ok(desired>=min&&desired<=max&&Math.abs(min+steps*step-desired)<1e-8,'Invalid slider target');
       await slider.press('Home');
       for(let i=0;i<steps;i++)await slider.press('ArrowRight');
       assert.ok(Math.abs(Number(await slider.inputValue())-desired)<1e-8);
      };
      const settle=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
      if(item.id==='BEG-V030'){
       await lab.getByRole('button',{name:'Левый край',exact:true}).click();
       await setSlider('Вращение Y',90);
       await lab.getByTestId('space-center').filter({hasText:'(-1; 0; -1)'}).waitFor();
       await settle();await capture('edge-90');
      }else if(item.id==='BEG-V034'){
       await setSlider('Вращение Y',90);await setSlider('Смещение вдоль X',2);
       await lab.getByTestId('space-center').filter({hasText:'(2; 0; 0)'}).waitFor();
       await settle();await capture('world-90');
       await lab.getByRole('button',{name:'Local',exact:true}).click();
       await lab.getByTestId('space-center').filter({hasText:'(0; 0; -2)'}).waitFor();
       await settle();await capture('local-90');
      }else if(['BEG-V029','BEG-V031','BEG-V032','BEG-V033'].includes(item.id)){
       if(item.id==='BEG-V031'){await setSlider('position X',2);await setSlider('position Y',1);await setSlider('position Z',-1);}
       if(item.id==='BEG-V032'){await setSlider('rotation Y',90);}
       if(item.id==='BEG-V033'){for(const axis of ['X','Y','Z'])await setSlider('scale '+axis,2);}
       if(item.id==='BEG-V029'){
        await setSlider('scale X',2);await setSlider('scale Y',.5);
        await lab.getByRole('button',{name:'Rotation',exact:true}).click();await setSlider('rotation Y',90);
       }
       await lab.getByRole('status').filter({hasText:'Параметры совпали.'}).waitFor();
       await settle();await capture('target');
      }
      if(item.id==='BEG-V027'){
       const wire=lab.getByRole('checkbox',{name:'Wireframe',exact:true});
       await wire.uncheck();await capture('solid-box');
       await wire.check();await capture('wireframe-box');
      }else if(item.id==='BEG-V024'){
       await lab.getByRole('button',{name:'Sphere',exact:true}).click();
       await capture('sphere-normals');
      }
      if(item.id==='BEG-V051'){
       await lab.getByRole('slider',{name:'Полный угол конуса',exact:true}).press('Home');await settle();await capture('cone-20');
       await lab.getByRole('slider',{name:'Полный угол конуса',exact:true}).press('End');await settle();await capture('cone-100');
      }else if(item.id==='BEG-V045'){
       await lab.getByRole('slider',{name:'Азимут направления',exact:true}).press('End');await settle();await capture('azimuth-180');
      }else if(item.id==='BEG-V050'){
       await lab.getByRole('slider',{name:'Положение X',exact:true}).press('Home');await settle();await capture('position-left');
       await lab.getByRole('slider',{name:'Положение X',exact:true}).press('End');await settle();await capture('position-right');
      }
      if(item.id==='BEG-V053'){
       const alpha=lab.getByRole('slider',{name:'Alpha',exact:true});
       await alpha.press('Home');await settle();await capture('alpha-zero');
       await alpha.press('End');await settle();await capture('alpha-one');
      }else if(item.id==='BEG-V058'){
       const power=lab.getByRole('slider',{name:'Specular Power',exact:true});
       await power.press('Home');await settle();await capture('power-4');
       await power.press('End');await settle();await capture('power-128');
      }else if(item.id==='BEG-V056'){
       await lab.getByRole('checkbox',{name:'Общий материал сферы и куба'}).check();
       await settle();await capture('shared-emissive');
      }else if(item.id==='BEG-V060'){
       await lab.getByRole('checkbox',{name:'Общий материал сферы и куба'}).check();
       await settle();await capture('shared-wireframe');
      }
      if(item.id==='BEG-V066'){
       await lab.getByRole('combobox',{name:'Сценарий',exact:true}).selectOption('clipped');
       await lab.getByTestId('depth-state').filter({hasText:'Целиком перед Near'}).waitFor();
       await settle();await capture('near-clipped');
       await lab.getByRole('combobox',{name:'camera.minZ',exact:true}).selectOption('0.1');
       await lab.getByTestId('depth-state').filter({hasText:'Внутри диапазона глубины'}).waitFor();
       await settle();await capture('near-restored');
      }else if(item.id==='BEG-V062'){
       await lab.getByRole('combobox',{name:'Сценарий',exact:true}).selectOption('scale');
       await settle();await capture('scale-zero');
       await lab.getByRole('combobox',{name:'mesh.scaling',exact:true}).selectOption('1');
       await settle();await capture('scale-restored');
      }
      if(item.id==='BEG-V071'){
       await lab.getByRole('button',{name:'Эталон',exact:true}).click();await settle();await capture('reference');
       await lab.getByRole('button',{name:'Моя сцена',exact:true}).click();await settle();await capture('working');
      }else if(item.id==='BEG-V072'||item.id==='BEG-V073'){
       await lab.getByRole('button',{name:'Фасад',exact:true}).click();await settle();await capture('front');
       await lab.getByRole('button',{name:'Сверху',exact:true}).click();await settle();await capture('top');
       await lab.getByRole('button',{name:'Ночь',exact:true}).click();
       await lab.getByRole('checkbox',{name:'Открыть шлюз'}).check();await settle();await capture('night-door');
      }
      await lab.getByRole('button',{name:isManual?'Освободить сцену':'Остановить 3D',exact:true}).click();
      assert.equal(await canvas.count(),0);
     }else{
      await capture('initial');
      await captureVariants(lab,item,capture);
     }
     row.overflow=await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+1);
     assert.equal(row.overflow,false);
     assert.deepEqual(errors,[]);
    }catch(error){row.failed=true;row.error=error.stack||String(error);row.errors=[...errors];try{const name=mode.name+'-'+item.id+'-error.png';await page.screenshot({path:path.join(output,name)});row.files.push(name);}catch{}}
    report.push(row);
    console.log(mode.name+' / '+item.id+': '+(row.failed?'FAIL':'OK'));
   }
  }finally{await context.close();await fs.writeFile(path.join(output,'visuals.json'),JSON.stringify({sha:identity.sha,placements:items.length,report},null,2));}
 }
 assert.equal(report.length,items.length*activeModes.length);
 const failed=report.filter(row=>row.failed);
 assert.equal(failed.length,0,'Visual capture failures: '+failed.map(row=>row.mode+'/'+row.id).join(', '));
 console.log('Visual capture complete: '+report.length+' placements; human scoring is still required.');
}
module.exports={auditVisuals,parseInventory};
