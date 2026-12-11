import LabIdentity from '../../components/laboratory/LabIdentity';
import { useState } from 'react';
import { transformPoint,type Order,type Point } from '../../generated/labs/transform/spaceMath';
const vertices:Point[]=[[-1,-.5],[1,-.5],[1,.5],[-1,.5]];
const draw=(p:Point)=>[140+p[0]*37,105-p[1]*37].join(',');
export default function CompositionLab(){
  const [scale,setScale]=useState(2);const [angle,setAngle]=useState(90);const [order,setOrder]=useState<Order>('scale-rotate');
  const result=vertices.map(p=>transformPoint(p,scale,angle,order));
  return <section className="academy-experiment" aria-label="Composition Lab" data-lab-kind="model"><LabIdentity kind="model" /><p className="academy-kicker">LAB / TRANSFORM ORDER</p><h2>Порядок меняет результат</h2>
    <svg viewBox="0 0 280 210" role="img" aria-label="Исходный и преобразованный прямоугольники"><rect width="280" height="210" rx="8" fill="#15232e"/><path d="M10 105H270M140 200V10 M263 101L270 105L263 109 M136 17L140 10L144 17" stroke="#718aa0" strokeWidth="1" fill="none"/><text x="255" y="96" fontSize="11" fill="#d3e2ec">+X</text><text x="149" y="18" fontSize="11" fill="#d3e2ec">+Y</text><polygon points={vertices.map(draw).join(' ')} fill="none" stroke="#c5d5e0" strokeDasharray="4 4"/><polygon points={result.map(draw).join(' ')} fill="#347f76" fillOpacity=".7" stroke="#a9e5d6" strokeWidth="2"/><circle cx="140" cy="105" r="3" fill="#ffc16b"/><text x="128" y="119" fontSize="11" fill="#ffc16b">O</text></svg>
    <div className="lab-tabs" role="group" aria-label="Порядок преобразований"><button aria-pressed={order==='scale-rotate'} onClick={()=>setOrder('scale-rotate')}>Scale → Rotate</button><button aria-pressed={order==='rotate-scale'} onClick={()=>setOrder('rotate-scale')}>Rotate → Scale</button></div>
    <div className="intro-controls"><label>Масштаб X: {scale}<input aria-label="Масштаб X" type="range" min=".5" max="2" step=".5" value={scale} onChange={e=>setScale(e.target.valueAsNumber)}/></label><label>Угол: {angle}°<input aria-label="Угол композиции" type="range" min="0" max="180" step="15" value={angle} onChange={e=>setAngle(e.target.valueAsNumber)}/></label></div>
    <div className="lab-actions"><button type="button" className="button button--secondary" onClick={()=>{setScale(2);setAngle(90);setOrder('scale-rotate');}}>Сброс</button></div>
    <p role="status">Вершина (1, 0,5) → ({result[2]?.map(v=>Math.abs(v)<1e-8?'0':v.toFixed(2)).join('; ')})</p><p>Пунктир — исходная форма. Это математическая 2D-модель с фиксированными осями, не способ переключить порядок свойств одного Mesh. У Babylon.js свой фиксированный порядок композиции TRS; подробности матриц изучаются на Middle.</p>
  </section>;
}
