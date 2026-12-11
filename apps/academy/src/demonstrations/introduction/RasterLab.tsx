import LabIdentity from '../../components/laboratory/LabIdentity';
import { useState } from 'react';
import { coverage, triangleAt } from '../../generated/labs/introduction/rasterMath';

export default function RasterLab() {
  const [resolution,setResolution]=useState(12);
  const [offset,setOffset]=useState(0);
  const [outline,setOutline]=useState(true);
  const triangle=triangleAt(offset);
  const cells=coverage(triangle,resolution);
  const size=240/resolution;
  return <section className="academy-experiment" aria-label="Лаборатория растеризации" data-lab-kind="model"><LabIdentity kind="model" />
    <p className="academy-kicker">LAB / PIXEL COVERAGE</p><h2>Одна форма, разные пиксели</h2>
    <p>Предскажите, изменится ли число закрашенных ячеек после увеличения разрешения. Затем переместите треугольник, не меняя его форму.</p>
    <div className="intro-raster">
      <figure><svg viewBox="0 0 240 240" role="img" aria-label="Непрерывный треугольник"><rect width="240" height="240" fill="#15232e"/><polygon points={triangle.map(p=>p.map(x=>x*240).join(',')).join(' ')} fill="#63cdb6" stroke="#dcfff6" strokeWidth="1.5"/></svg><figcaption>Исходная форма</figcaption></figure>
      <figure><svg viewBox="0 0 240 240" role="img" aria-label="Дискретная сетка пикселей"><rect width="240" height="240" fill="#15232e"/>{cells.map((on,i)=><rect key={i} x={i%resolution*size} y={Math.floor(i/resolution)*size} width={size} height={size} fill={on?'#63cdb6':'#15232e'} stroke="#405663" strokeWidth=".45"/>)}{outline&&<polygon points={triangle.map(p=>p.map(x=>x*240).join(',')).join(' ')} fill="none" stroke="#ffc16b" strokeWidth="1.5"/>}</svg><figcaption>Растровое представление · {resolution} × {resolution}</figcaption></figure>
    </div>
    <div className="intro-controls">
      <label>Разрешение: {resolution} × {resolution}<input aria-label="Разрешение сетки" type="range" min="6" max="36" step="6" value={resolution} onChange={e=>setResolution(e.target.valueAsNumber)}/></label>
      <label>Смещение X: {offset.toFixed(2)}<input aria-label="Смещение треугольника" type="range" min="-.15" max=".2" step=".01" value={offset} onChange={e=>setOffset(e.target.valueAsNumber)}/></label>
      <label><input type="checkbox" checked={outline} onChange={e=>setOutline(e.target.checked)}/> Контур исходной формы</label>
      <button className="button button--secondary" onClick={()=>{setResolution(12);setOffset(0);setOutline(true);}}>Сброс</button>
    </div>
    <p role="status">Закрашено {cells.filter(Boolean).length} из {cells.length} ячеек.</p>
    <p>Это учебная 2D-модель проверки центра пикселя, не реальный GPU-рендеринг. Она не моделирует MSAA, правила общих рёбер, глубину и шейдеры.</p>
  </section>;
}
