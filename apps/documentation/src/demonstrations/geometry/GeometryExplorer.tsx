import { useState } from 'react';
import SceneCanvas from '../../components/laboratory/SceneCanvas';
import { defaults,creationCode,type Shape } from '../../generated/labs/geometry/geometryModel';
import type { GeometryStats } from './geometryScene';
const loadScene=()=>import('./geometryScene').then(m=>m.createGeometryScene);
const shapes: {id:Shape;label:string}[]=[{id:'box',label:'Box'},{id:'sphere',label:'Sphere'},{id:'cylinder',label:'Cylinder'},{id:'plane',label:'Plane'}];
export default function GeometryExplorer(){
  const [p,setP]=useState(defaults);const [active,setActive]=useState(false);const [reset,setReset]=useState(0);
  const [stats,setStats]=useState<GeometryStats|null>(null);
  return <section className="academy-lab" aria-label="Geometry Explorer">
    <div className="lab-heading"><div><p className="academy-kicker">LAB / GEOMETRY EXPLORER</p><h2>Исследуйте структуру Mesh</h2></div><div className="lab-actions"><button className="button button--primary" onClick={()=>{setStats(null);setActive(v=>!v);}}>{active?'Остановить 3D':'Запустить 3D'}</button><button className="button button--secondary" onClick={()=>{setP(defaults());setReset(n=>n+1);}}>Сброс</button></div></div>
    <p>Выберите примитив, включите wireframe, затем измените детализацию. Предскажите, изменятся ли число треугольников и размер. Оранжевые линии показывают выборку вершинных нормалей, не все нормали.</p>
    <div className="lab-layout">{active?<SceneCanvas parameters={{...p,report:setStats}} loadScene={loadScene} resetVersion={reset} label="Геометрия, рёбра треугольников и нормали"/>:<div className="lab-viewport lab-preview"><div>WebGL не запущен.<p>Параметры и код доступны без GPU.</p></div></div>}
    <div className="lab-controls"><div className="lab-tabs" role="group" aria-label="Примитив">{shapes.map(s=><button key={s.id} aria-pressed={p.shape===s.id} onClick={()=>setP(v=>({...v,shape:s.id}))}>{s.label}</button>)}</div>
    <label className="lab-slider"><span>Размер <output>{p.size}</output></span><input aria-label="Размер примитива" type="range" min="1" max="3" step=".25" value={p.size} onChange={e=>setP(v=>({...v,size:e.target.valueAsNumber}))}/></label>
    <label className="lab-slider"><span>Детализация <output>{p.detail}</output></span><input aria-label="Детализация" type="range" min="4" max="32" step="4" value={p.detail} disabled={p.shape==='box'||p.shape==='plane'} onChange={e=>setP(v=>({...v,detail:e.target.valueAsNumber}))}/></label>
    <label><input type="checkbox" checked={p.wireframe} onChange={e=>setP(v=>({...v,wireframe:e.target.checked}))}/> Wireframe</label>
    <label><input type="checkbox" checked={p.normals} onChange={e=>setP(v=>({...v,normals:e.target.checked}))}/> Вершинные нормали</label></div></div>
    <div className="academy-stat-grid"><div><strong>{active&&stats?stats.vertices:'—'}</strong><span>Вершинных записей</span></div><div><strong>{active&&stats?stats.indices:'—'}</strong><span>Индексов</span></div><div><strong>{active&&stats?stats.indices/3:'—'}</strong><span>Треугольников в индексах</span></div></div>
    <div className="lab-code"><strong>TypeScript · MeshBuilder</strong><pre><code>{creationCode(p)}</code></pre><p>Фрагмент предполагает импорт MeshBuilder и уже созданные scene и material. Счётчики читаются из реального Mesh; вспомогательные линии не включены. Изменение размеров здесь пересоздаёт примитив; обычное масштабирование не требует этого.</p></div>
  </section>;
}
