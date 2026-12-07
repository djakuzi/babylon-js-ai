import { useState } from 'react';
import SceneCanvas from '../../components/laboratory/SceneCanvas';
import type { NavigationParameters } from './navigationScene';
const loadScene=()=>import('./navigationScene').then(m=>m.createNavigationScene);
export default function NavigationLab(){
  const [p,setP]=useState<NavigationParameters>({kind:'orbit',controls:true});const [active,setActive]=useState(false);const [reset,setReset]=useState(0);
  return <section className="academy-lab" aria-label="Camera Navigation Lab"><p className="academy-kicker">LAB / CAMERA NAVIGATION</p><h2>Орбита или свободное перемещение?</h2>
    <p>ArcRotate: перетаскивание и колесо. Universal: сфокусируйте canvas, используйте стрелки и перетаскивание для обзора. Это учебная сцена без столкновений. При смене типа камеры прежние подписки отключаются.</p>
    <div className="lab-layout">{active?<SceneCanvas parameters={p} loadScene={loadScene} resetVersion={reset} label="Навигация среди ориентиров"/>:<div className="lab-viewport lab-preview"><div>WebGL не запущен.</div></div>}
    <div className="lab-controls"><button className="button button--primary" onClick={()=>setActive(v=>!v)}>{active?'Остановить 3D':'Запустить 3D'}</button><div className="lab-tabs" role="group" aria-label="Тип камеры"><button aria-pressed={p.kind==='orbit'} onClick={()=>setP(v=>({...v,kind:'orbit'}))}>ArcRotate</button><button aria-pressed={p.kind==='free'} onClick={()=>setP(v=>({...v,kind:'free'}))}>Universal</button></div>
    <label><input type="checkbox" checked={p.controls} onChange={e=>setP(v=>({...v,controls:e.target.checked}))}/> Встроенное управление</label><button className="button button--secondary" onClick={()=>setReset(n=>n+1)}>Вернуть ракурс</button></div></div>
    <div className="lab-code"><pre><code>{'orbit.detachControl();\nfree.detachControl();\nscene.activeCamera = '+(p.kind==='orbit'?'orbit':'free')+';\n'+(p.controls?'scene.activeCamera.attachControl(canvas, true);':'// Управление отключено.')}</code></pre></div>
    <p>Отключение ввода не останавливает рендеринг. Наблюдайте отдельно смену камеры и подключение её управления.</p>
  </section>;
}
