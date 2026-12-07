import { useState } from 'react';
import SceneCanvas from '../../components/laboratory/SceneCanvas';
import {defaults,perspectiveHeight,projectionCode,depthInterval,type ProjectionParameters} from '../../generated/labs/cameras/cameraMath';
const loadScene=()=>import('./cameraScene').then(m=>m.createCameraScene);
const sliders=[
  {id:'distance',label:'Расстояние камеры',min:4,max:12,step:1},
  {id:'targetX',label:'Target X',min:-2,max:2,step:.5},
  {id:'fov',label:'FOV (°)',min:30,max:90,step:5},
  {id:'span',label:'Высота ортографической области',min:3,max:12,step:1},
  {id:'near',label:'Near',min:.1,max:8.1,step:1},
  {id:'far',label:'Far',min:10,max:30,step:1},
] as const;
const states={ 'before-near':'Перед Near','after-far':'За Far','intersects':'Пересекает границу','inside':'В диапазоне глубин' };
export default function CameraSimulator(){
  const [p,setP]=useState(defaults);const [active,setActive]=useState(false);
  return <section className="academy-lab" aria-label="Camera Simulator">
    <div className="lab-heading"><div><p className="academy-kicker">LAB / CAMERA SIMULATOR</p><h2>Одна сцена — разные проекции</h2></div><div className="lab-actions"><button className="button button--primary" onClick={()=>setActive(a=>!a)}>{active?'Остановить 3D':'Запустить 3D'}</button><button className="button button--secondary" onClick={()=>setP(defaults())}>Сброс</button></div></div>
    <p>Два куба имеют одинаковую сторону 1,5, но находятся на разной глубине: Z = 0 и Z = 4. Камера смотрит вдоль +Z при Target X = 0. Сравните их размер в двух режимах. Управление указателем отключено, чтобы параметры оставались точными.</p>
    <div className="lab-layout">{active?<SceneCanvas parameters={p} loadScene={loadScene} resetVersion={0} label="Два куба в перспективной или ортографической проекции"/>:<div className="lab-viewport lab-preview"><div>WebGL не запущен.<p>Запустите сцену для сравнения проекций.</p></div></div>}
    <div className="lab-controls"><div className="lab-tabs" role="group" aria-label="Проекция"><button aria-pressed={p.projection==='perspective'} onClick={()=>setP(v=>({...v,projection:'perspective'}))}>Perspective</button><button aria-pressed={p.projection==='orthographic'} onClick={()=>setP(v=>({...v,projection:'orthographic'}))}>Orthographic</button></div>
    {sliders.map(({id,label,min,max,step})=><label key={id} className="lab-slider"><span>{label}<output>{p[id]}</output></span><input aria-label={label} type="range" min={min} max={max} step={step} disabled={id==='fov'&&p.projection==='orthographic'||id==='span'&&p.projection==='perspective'} value={p[id]} onChange={e=>{const value=e.target.valueAsNumber;setP(v=>({...v,[id]:value} as ProjectionParameters));}}/></label>)}</div></div>
    <p role="status">{p.projection==='perspective'?'Высота сечения на глубине '+p.distance+': '+perspectiveHeight(p.distance,p.fov).toFixed(2):'Постоянная высота области: '+p.span.toFixed(2)} ед. Near = {p.near}, Far = {p.far}.</p>
    <div className="academy-stat-grid">{([{name:'Мятный куб',x:-1.6,z:0},{name:'Оранжевый куб',x:1.6,z:4}]).map(c=>{const d=depthInterval(p,c.x,c.z);return <div key={c.name}><strong>{d.min.toFixed(2)}…{d.max.toFixed(2)}</strong><span>{c.name}: {states[d.state]}</span></div>;})}</div>
    <p className="academy-note">Расчёт диапазона глубины по восьми углам куба (проекция на направление взгляда). Не проверяет боковые границы кадра, перекрытие объектами или другие причины невидимости.</p>
    <div className="lab-code"><strong>TypeScript · параметры камеры</strong><pre><code>{projectionCode(p)}</code></pre><p>Фрагмент предполагает существующие camera и engine; ортографические границы нужно обновлять при resize. Сечение рассчитывается перпендикулярно направлению взгляда.</p></div>
    <div className="lab-challenge"><h3>Диагностика видимости</h3><p>Сбросьте параметры, затем выставьте Far = 10. При исходных параметрах дальний куб полностью за Far. Сравните с расчётным диапазоном глубин. Затем измените Target X: глубина меняется вместе с направлением взгляда. Верните Far = 30. Переключите Orthographic и сравните размеры кубов.</p></div>
  </section>;
}
