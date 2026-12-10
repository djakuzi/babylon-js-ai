import LabIdentity from '../../components/laboratory/LabIdentity';
import { useState } from 'react';
import { idealBuffer, resolutionDiagram } from '../../generated/labs/engine-scene/resizeMath';

export default function ResizeLab() {
  const [width,setWidth]=useState(640);
  const [dpr,setDpr]=useState(1);
  const [scale,setScale]=useState(1);
  const h=360;
  const buffer=idealBuffer(width,h,dpr,scale);
  const {width:drawWidth,height:drawHeight,vertical,horizontal}=resolutionDiagram(width,h,dpr,scale);
  return <section className="academy-experiment" aria-label="Canvas Resolution Lab" data-lab-kind="model"><LabIdentity kind="model" />
    <p className="academy-kicker">LAB / CANVAS RESOLUTION</p><h2>CSS-пиксели и буфер</h2>
    <p>Предскажите результат удвоения DPR без изменения CSS-размеров. Затем уменьшите масштаб разрешения.</p>
    <svg viewBox="0 0 320 210" role="img" aria-label="Схема размера canvas и внутренней сетки">
      <rect x="20" y="12" width={drawWidth} height={drawHeight} fill="#15232e" stroke="#90b3c5" />
      {vertical.map((x,i)=><path key={'x'+i} d={'M'+(20+x)+' 12v'+drawHeight} stroke="#526d80" strokeWidth=".6"/>)}
      {horizontal.map((y,i)=><path key={'y'+i} d={'M20 '+(12+y)+'h'+drawWidth} stroke="#526d80" strokeWidth=".6"/>)}
      <circle cx={20+drawWidth/2} cy={12+drawHeight/2} r={Math.min(drawWidth,drawHeight)*.28} fill="none" stroke="#6cd9b4" strokeWidth="2"/>
      <text x="20" y="193" fontSize="11" fill="currentColor">{width} × {h} CSS px → {buffer.width} × {buffer.height} buffer px</text>
    </svg>
    <div className="intro-controls">
      <label>Ширина CSS: {width} px<input aria-label="Ширина CSS" type="range" min="320" max="1280" step="80" value={width} onChange={e=>setWidth(e.target.valueAsNumber)}/></label>
      <label>DPR: {dpr}<input aria-label="DPR" type="range" min="1" max="3" step=".5" value={dpr} onChange={e=>setDpr(e.target.valueAsNumber)}/></label>
      <label>Масштаб разрешения: {scale}<input aria-label="Масштаб разрешения" type="range" min=".25" max="1" step=".25" value={scale} onChange={e=>setScale(e.target.valueAsNumber)}/></label>
      <button className="button button--secondary" onClick={()=>{setWidth(640);setDpr(1);setScale(1);}}>Сброс</button>
    </div>
    <p role="status"><strong>{buffer.width} × {buffer.height}</strong> · {buffer.pixels.toLocaleString('ru-RU')} пикселей · {(buffer.rgbaBytes/1048576).toFixed(2)} MiB (один RGBA8 буфер)</p>
    <p>Модель CSS × DPR × масштаб. Сетка условная: одна ячейка изображает группу пикселей. Шаг сетки одинаков по обеим осям; крайняя ячейка может быть неполной. Не учитываются пределы GPU, округление движка, дополнительные буферы и MSAA. Фактическое разрешение проверяют через engine.getRenderWidth() и getRenderHeight().</p>
  </section>;
}
