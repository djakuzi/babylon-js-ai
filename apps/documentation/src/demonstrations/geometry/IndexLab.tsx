import { useState } from 'react';
import { positions,quadIndices,triangleCount } from '../../generated/labs/geometry/geometryModel';
const pts=[[45,145],[235,145],[235,25],[45,25]] as const;
export default function IndexLab(){
  const [second,setSecond]=useState(true);const [reverse,setReverse]=useState(false);
  const indices=quadIndices(second,reverse);
  const triangles=Array.from({length:triangleCount(indices)},(_,i)=>indices.slice(i*3,i*3+3));
  return <section className="academy-experiment" aria-label="Index Lab"><p className="academy-kicker">LAB / INDEX BUFFER</p><h2>Соберите поверхность из индексов</h2>
  <svg viewBox="0 0 280 175" role="img" aria-label={'Четыре вершины, '+triangles.length+' треугольника'}>
    <rect width="280" height="175" rx="8" fill="#15232e"/>
    {triangles.map((t,i)=><polygon key={i} points={t.map(v=>pts[v]?.join(',')).join(' ')} fill={i?'#377f94':'#419d86'} stroke="#d8f6ef" strokeWidth="1.5"/>)}
    {pts.map(([x,y],i)=><g key={i}><circle cx={x} cy={y} r="5" fill="#ffc16b"/><text x={x+(i===0||i===3?-17:9)} y={y+4} fontSize="13" fill="#fff">{i}</text></g>)}
    {triangles[0]?.map((v,i)=>{const a=pts[v],b=pts[triangles[0]?.[(i+1)%3]??0];if(!a||!b)return null;return <text key={i} x={(a[0]+b[0])/2+7} y={(a[1]+b[1])/2-5} fontSize="12" fill="#fff">{i+1}→</text>;})}
  </svg>
  <label className="academy-option"><input type="checkbox" checked={second} onChange={e=>setSecond(e.target.checked)}/> Добавить второй треугольник</label>
  <label className="academy-option"><input type="checkbox" checked={reverse} onChange={e=>setReverse(e.target.checked)}/> Обратить порядок индексов</label>
  <p role="status">4 позиции · {indices.length} индексов · {triangles.length} треугольника. Порядок обхода: {reverse?'обратный':'исходный'}.</p>
  <pre><code>{'const positions = ['+positions.join(', ')+'];\nconst indices = ['+indices.join(', ')+'];'}</code></pre>
  <p>Это схема в плоскости XY, не WebGL-рендер. Обратный обход сохраняет форму треугольника, но меняет ориентацию грани. Видимость зависит также от handedness и настроек материала.</p></section>;
}
