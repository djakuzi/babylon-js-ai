import {useMemo,useState} from 'react';
import SceneCanvas from '../../components/laboratory/SceneCanvas';
import {baseline,frameMs,validFps} from '../../generated/labs/debugging/debugModel';
import type {Snapshot,Stats} from './debugScene';
const loadScene=()=>import('./debugScene').then(m=>m.createDebugScene);
const ignoreSnapshot=(_s:Snapshot)=>{void _s;};
export default function MetricsLab(){
 const [active,setActive]=useState(false);const [count,setCount]=useState(0);const [stats,setStats]=useState<Stats|null>(null);
 const params=useMemo(()=>({values:baseline,count,report:ignoreSnapshot,metrics:setStats}),[count]);
 const fps=stats?validFps(stats.fps):null;
 const ms=fps===null?null:frameMs(fps);
 return <section className="academy-lab" aria-label="Metrics Lab"><p className="academy-kicker">LAB / BASELINE METRICS</p><h2>Измерьте сцену</h2><p>Добавляйте кубы и наблюдайте фактические показатели движка. Сравнивайте после стабилизации, при одинаковом размере окна. Рендеринг приостанавливается вне видимой области; тогда показатели не обновляются.</p>
 <div className="lab-layout">{active?<SceneCanvas parameters={params} loadScene={loadScene} resetVersion={0} label="Сцена с регулируемым числом кубов"/>:<div className="lab-viewport lab-preview"><div>WebGL не запущен.</div></div>}
 <div className="lab-controls"><button className="button button--primary" onClick={()=>{setStats(null);setActive(v=>!v);}}>{active?'Остановить 3D':'Запустить 3D'}</button><label className="lab-slider"><span>Дополнительные кубы <output>{count}</output></span><input aria-label="Дополнительные кубы" type="range" min="0" max="200" step="20" value={count} onChange={e=>{setStats(null);setCount(e.target.valueAsNumber);}}/></label><button className="button button--secondary" onClick={()=>{setCount(0);setStats(null);}}>Сброс</button></div></div>
 <div className="academy-stat-grid">{[{name:'FPS (оценка Engine)',value:fps?.toFixed(1)},{name:'1000 / FPS, мс',value:ms?.toFixed(2)},{name:'Mesh в сцене',value:stats?.meshes},{name:'Активные Mesh',value:stats?.active},{name:'Вершинные записи (сумма Mesh)',value:stats?.vertices},{name:'Индексы (сумма Mesh)',value:stats?.indices}].map(s=><div key={s.name}><strong>{s.value??'—'}</strong><span>{s.name}</span></div>)}</div>
 {active&&fps===null&&<p role="status">Ожидаем корректную оценку FPS после нескольких кадров.</p>}
 <p>1000/FPS — оценка среднего интервала кадра, не время GPU. Активные Mesh не равны draw calls, а суммарные вершины и индексы по всем зарегистрированным Mesh не равны объёму уникальной геометрии, GPU-памяти или работе за кадр. Изменение числа кубов здесь пересоздаёт только дополнительные Mesh; измеряйте установившийся режим.</p></section>;
}
