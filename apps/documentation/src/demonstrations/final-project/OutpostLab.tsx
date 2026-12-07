import {useState} from 'react';
import SceneCanvas from '../../components/laboratory/SceneCanvas';
import {code,defaults,type View} from '../../generated/reference/lunar-outpost/outpostModel';
const loadScene=()=>import('../../generated/reference/lunar-outpost/outpostWorld').then(m=>m.createOutpost);
const viewOptions:{id:View;label:string}[]=[{id:'overview',label:'Обзор'},{id:'front',label:'Фасад'},{id:'top',label:'Сверху'}];
export default function OutpostLab(){
 const [p,setP]=useState(defaults);const [active,setActive]=useState(false);const [reset,setReset]=useState(0);
 return <section className="academy-lab" aria-label="Lunar Outpost Reference">
 <div className="lab-heading"><div><p className="academy-kicker">CAPSTONE / LUNAR OUTPOST</p><h2>Эталонная лунная станция</h2></div><div className="lab-actions"><button className="button button--primary" onClick={()=>setActive(a=>!a)}>{active?'Остановить 3D':'Запустить 3D'}</button><button className="button button--secondary" onClick={()=>{setP(defaults());setReset(n=>n+1);}}>Сброс</button></div></div>
 <p>Осмотрите жилой модуль, лабораторию, солнечную панель, антенну и транспорт. Это одна из возможных реализаций. Сцена построена из примитивов, без внешних моделей и текстур. Тени и физика не входят в Beginner.</p>
 <div className="lab-layout">{active?<SceneCanvas parameters={p} loadScene={loadScene} resetVersion={reset} label="Интерактивная лунная станция"/>:<div className="lab-viewport lab-preview"><div>WebGL не запущен.<p>Запустите эталон для осмотра станции.</p></div></div>}
 <div className="lab-controls"><div className="lab-tabs" role="group" aria-label="Ракурс">{viewOptions.map(v=><button key={v.id} aria-pressed={p.view===v.id} onClick={()=>{setP(s=>({...s,view:v.id}));setReset(n=>n+1);}}>{v.label}</button>)}</div>
 <div className="lab-tabs" role="group" aria-label="Освещение"><button aria-pressed={p.lighting==='day'} onClick={()=>setP(s=>({...s,lighting:'day'}))}>День</button><button aria-pressed={p.lighting==='night'} onClick={()=>setP(s=>({...s,lighting:'night'}))}>Ночь</button></div>
 <label><input type="checkbox" checked={p.doorOpen} onChange={()=>setP(s=>({...s,doorOpen:!s.doorOpen}))}/> Открыть шлюз</label>
 <label><input type="checkbox" checked={p.beacon} onChange={()=>setP(s=>({...s,beacon:!s.beacon}))}/> Маяк</label>
 <label><input type="checkbox" checked={p.wireframe} onChange={()=>setP(s=>({...s,wireframe:!s.wireframe}))}/> Wireframe</label>
 <button className="button button--secondary" onClick={()=>setReset(n=>n+1)}>Вернуть ракурс</button></div></div>
 <div className="lab-code"><strong>TypeScript · переключение состояния</strong><pre><code>{code(p)}</code></pre><p>Код показывает применение выбранного пресета, а не текущую позу после ручного движения камеры. Полный исходный код эталона находится в outpostWorld.ts.</p></div>
 </section>;
}
