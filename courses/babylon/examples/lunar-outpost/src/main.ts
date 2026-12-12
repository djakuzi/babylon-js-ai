import {Engine} from '@babylonjs/core';
import {createOutpost} from './outpostWorld';
import {defaults,type View} from './outpostModel';
import './style.css';

const canvas=document.querySelector<HTMLCanvasElement>('#renderCanvas');
const status=document.querySelector<HTMLElement>('#status');
if(!canvas||!status)throw new Error('Required HTML elements missing');
function start(canvas:HTMLCanvasElement,status:HTMLElement){
 if(!Engine.isSupported()){status.textContent='WebGL недоступен.';return;}
 const engine=new Engine(canvas,true);
 let world:ReturnType<typeof createOutpost>;
 try{world=createOutpost(engine,canvas);}catch(error){engine.dispose();throw error;}
 let settings=defaults(),disposed=false;
 const abort=new AbortController();
 const signal=abort.signal;
 const resize=()=>{if(!disposed)engine.resize();};
 const render=()=>{if(!disposed)world.scene.render();};
 let observer:ResizeObserver|undefined;
 const sync=()=>{engine.stopRenderLoop(render);if(!disposed&&document.visibilityState==='visible')engine.runRenderLoop(render);};
 function apply(){world.update(settings);}
 function dispose(){
  if(disposed)return;
  disposed=true;
  try{abort.abort();}finally{
   try{observer?.disconnect();}finally{
    try{engine.stopRenderLoop(render);}finally{
     try{world.scene.dispose();}finally{engine.dispose();}
    }
   }
  }
 }
 try{
  observer=new ResizeObserver(resize);observer.observe(canvas);
 for(const button of document.querySelectorAll<HTMLButtonElement>('[data-view]'))button.addEventListener('click',()=>{settings={...settings,view:button.dataset.view as View};apply();world.resetView();},{signal});
 document.querySelector('#reset')?.addEventListener('click',()=>world.resetView(),{signal});
 for(const id of ['night','door','beacon','wire'] as const){
  const input=document.querySelector<HTMLInputElement>('#'+id);
  input?.addEventListener('change',()=>{const v=input.checked;switch(id){case 'night':settings={...settings,lighting:v?'night':'day'};break;case 'door':settings={...settings,doorOpen:v};break;case 'beacon':settings={...settings,beacon:v};break;case 'wire':settings={...settings,wireframe:v};break;}apply();},{signal});
 }
 window.addEventListener('pagehide',e=>{if(!e.persisted)dispose();},{signal});
 document.addEventListener('visibilitychange',sync,{signal});
 if(import.meta.hot)import.meta.hot.dispose(dispose);
 apply();resize();sync();status.textContent='Сцена запущена. Перетаскивайте мышью для обзора.';
 }catch(error){
  try{dispose();}catch(cleanupError){throw new AggregateError([error,cleanupError],'Startup and cleanup failed');}
  throw error;
 }
}
try{start(canvas,status);}catch(error){status.textContent='Ошибка запуска: '+(error instanceof Error?error.message:String(error));}
