import LabIdentity from '../../components/laboratory/LabIdentity';
import {useMemo,useState} from 'react';
import SceneCanvas from '../../components/laboratory/SceneCanvas';
import {baseline,frameMs,validFps,geometryDelta} from '../../generated/labs/debugging/debugModel';
import type {Snapshot,Stats} from './debugScene';
const loadScene=()=>import('./debugScene').then(m=>m.createDebugScene);
const ignoreSnapshot=(_s:Snapshot)=>{void _s;};
export default function MetricsLab(){
 const [active,setActive]=useState(false);const [count,setCount]=useState(0);const [stats,setStats]=useState<Stats|null>(null);
 const params=useMemo(()=>({values:baseline,count,report:ignoreSnapshot,metrics:setStats}),[count]);
 const [samples,setSamples]=useState<Stats[]>([]);
 const current=stats?.count===count?stats:null;
 const fps=current?validFps(current.fps):null;
 const expected=geometryDelta(count);
 const ms=fps===null?null:frameMs(fps);
 return <section className="academy-lab" aria-label="Metrics Lab" data-lab-kind="webgl"><LabIdentity kind="webgl" /><p className="academy-kicker">LAB / BASELINE METRICS</p><h2>Измерьте сцену</h2><p>Добавляйте кубы и наблюдайте фактические показатели движка. Сравнивайте после стабилизации, при одинаковом размере окна. Рендеринг приостанавливается вне видимой области; тогда показатели не обновляются.</p>
 <div className="lab-layout">{active?<SceneCanvas parameters={params} loadScene={loadScene} resetVersion={0} label="Сцена с регулируемым числом кубов"/>:<div className="lab-viewport lab-preview" data-viewport-state="stopped"><div>WebGL не запущен.</div></div>}
 <div className="lab-controls" role="group" aria-label="Параметры эксперимента"><button className="button button--primary" onClick={()=>{setStats(null);setActive(v=>!v);}}>{active?'Остановить 3D':'Запустить 3D'}</button><label className="lab-slider"><span>Дополнительные кубы <output>{count}</output></span><input aria-label="Дополнительные кубы" type="range" min="0" max="200" step="20" value={count} onChange={e=>{setStats(null);setCount(e.target.valueAsNumber);}}/></label><button className="button button--secondary" onClick={()=>{setCount(0);setStats(null);}}>Сброс</button></div></div>
 <div className="academy-stat-grid">{[{name:'FPS (оценка Engine)',value:fps?.toFixed(1)},{name:'1000 / FPS, мс',value:ms?.toFixed(2)},{name:'Mesh в сцене',value:current?.meshes},{name:'Активные Mesh',value:current?.active},{name:'Вершинные записи (сумма Mesh)',value:current?.vertices},{name:'Индексы (сумма Mesh)',value:current?.indices}].map(s=><div key={s.name}><strong>{s.value??'—'}</strong><span>{s.name}</span></div>)}</div>
 {active&&fps===null&&<p role="status">Ожидаем корректную оценку FPS после нескольких кадров.</p>}
 <p>Ожидаемая прибавка к базовым объектам: {expected.meshes} Mesh, {expected.vertices} вершинных записей, {expected.indices} индексов. Сравните с фактическими суммами.</p>
 <div className="lab-challenge"><h3>Журнал замеров</h3>
 <p>После стабилизации видимой сцены зафиксируйте замер. Повторный замер для того же количества кубов заменяет прежний; это локальное сравнение, не benchmark.</p>
 <div className="lab-actions"><button type="button" className="button button--primary" disabled={!active||!current||fps===null} onClick={()=>{if(current&&fps!==null)setSamples(previous=>[...previous.filter(s=>s.count!==current.count),current].sort((a,b)=>a.count-b.count));}}>Зафиксировать замер</button><button type="button" className="button button--secondary" disabled={!samples.length} onClick={()=>setSamples([])}>Очистить замеры</button></div>
 {samples.length>0&&<><p id="metrics-scroll-help" className="academy-note">На узком экране прокрутите таблицу горизонтально, чтобы увидеть все показатели.</p><div className="metrics-samples-scroll" role="region" aria-label="Журнал замеров" aria-describedby="metrics-scroll-help" tabIndex={0}><table aria-label="Сравнение замеров"><thead><tr>{['Кубы','Mesh','Активные','Вершины','Индексы','FPS','мс'].map(h=><th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{samples.map(s=><tr key={s.count}>{[s.count,s.meshes,s.active,s.vertices,s.indices,s.fps.toFixed(1),frameMs(s.fps)?.toFixed(2)??'—'].map((value,i)=><td key={i}>{value}</td>)}</tr>)}</tbody></table></div></>}
 </div>
 <p>1000/FPS — оценка среднего интервала кадра, не время GPU. Активные Mesh не равны draw calls, а суммарные вершины и индексы по всем зарегистрированным Mesh не равны объёму уникальной геометрии, GPU-памяти или работе за кадр. Изменение числа кубов здесь пересоздаёт только дополнительные Mesh; измеряйте установившийся режим.</p></section>;
}
