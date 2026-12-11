import LabIdentity from '../../components/laboratory/LabIdentity';
import { useState } from 'react';
import {handednessPoint,handednessDiagram,handednessAxes,handednessMarkerLabel,type Triple} from '../../generated/labs/mathematics/vectorMath';

export default function HandednessLab(){
 const [right,setRight]=useState(false);
 const [z,setZ]=useState(2);
 const p=handednessPoint(z,right);
 const point=handednessDiagram(p,right);
 const project=(v:Triple)=>handednessDiagram(v,right);
 const origin=project([0,0,0]),plane=project([1,1,0]);
 const markerLabel=handednessMarkerLabel(p,right);
 return <section className="academy-experiment" aria-label="Handedness Explorer" data-lab-kind="model"><LabIdentity kind="model" />
  <p className="academy-kicker">EXPLORE / COORDINATE CONVENTIONS</p><h2>Одна точка, две системы</h2>
  <div className="lab-tabs" role="group" aria-label="Система координат">
   <button aria-pressed={!right} onClick={()=>setRight(false)}>Left-handed</button>
   <button aria-pressed={right} onClick={()=>setRight(true)}>Right-handed</button>
  </div>
  <svg viewBox="0 0 300 210" role="img" aria-label={right?'Right-handed: положительная Z к наблюдателю':'Left-handed: положительная Z от наблюдателя'}>
   <rect width="300" height="210" rx="8" fill="#15232e"/>
   {handednessAxes.map(([name,v,color])=>{
    const a=project(v),b=project(v.map(x=>-x) as Triple);
    const dx=a[0]-origin[0],dy=a[1]-origin[1],length=Math.hypot(dx,dy),ux=dx/length,uy=dy/length;
    const arrow=[a,[a[0]-9*ux+4*uy,a[1]-9*uy-4*ux],[a[0]-9*ux-4*uy,a[1]-9*uy+4*ux]].map(x=>x.join(',')).join(' ');
    return <g key={name}><line x1={b[0]} y1={b[1]} x2={origin[0]} y2={origin[1]} stroke={color} opacity=".35"/><line x1={origin[0]} y1={origin[1]} x2={a[0]} y2={a[1]} stroke={color} strokeWidth="1.8"/><polygon points={arrow} fill={color}/><text x={a[0]+(name==='Z'&&right?-20:5)} y={a[1]+(name==='Z'&&right?13:-5)} fontSize="13" fill={color} stroke="#15232e" strokeWidth="3" paintOrder="stroke">+{name}</text></g>;
   })}
   <circle cx={origin[0]} cy={origin[1]} r="3" fill="#d3e2ec"/><text x={origin[0]-12} y={origin[1]+15} fill="#d3e2ec" fontSize="11">O</text>
   <path d={'M'+origin.join(' ')+'L'+project([1,0,0]).join(' ')+'L'+plane.join(' ')+'L'+point.join(' ')} stroke="#d3e2ec" strokeDasharray="4 4" fill="none"/>
   <circle cx={plane[0]} cy={plane[1]} r="3" fill="#d3e2ec"/>
   <circle cx={point[0]} cy={point[1]} r="6" fill="#ffc16b" stroke="#15232e" strokeWidth="2"/>
   <text x={markerLabel.x} y={markerLabel.y} textAnchor={markerLabel.anchor} fill="#ffc16b" fontSize="13" stroke="#15232e" strokeWidth="3" paintOrder="stroke">P</text>
  </svg>
  <div className="academy-model-readout"><span>+Z {right?'к наблюдателю':'от наблюдателя'}</span><strong>P = ({p.join(', ')})</strong></div>
  <div className="intro-controls"><label>Координата Z в LH: {z}<input aria-label="Z в LH" type="range" min="-3" max="3" step="1" value={z} onChange={e=>setZ(e.target.valueAsNumber)}/></label></div>
  <div className="lab-actions"><button type="button" className="button button--secondary" onClick={()=>{setRight(false);setZ(2);}}>Сброс</button></div>
  <p role="status">При неизменных X и Y: P = ({p.join(', ')}). Точка в пространстве та же; меняется её описание.</p>
  <p>Пунктир показывает компоненты от O до P. Переключите систему: стрелка Z меняет направление, число меняет знак, а P остаётся на месте. Слайдер меняет физическое положение P. Это условная проекция, а не изменение настройки живой сцены.</p>
 </section>;
}
