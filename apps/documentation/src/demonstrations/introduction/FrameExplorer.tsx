import { useState } from 'react';

const stages=[
  {name:'Сцена',detail:'Приложение хранит форму, камеру, свет и свойства поверхности.',data:'Точки в мире, параметры объектов'},
  {name:'Проекция',detail:'Положение вершин преобразуется относительно камеры; видимая часть попадает в область изображения.',data:'Координаты вершин на экране (схематично)'},
  {name:'Растеризация',detail:'Из треугольников получаются потенциальные фрагменты, связанные с образцами изображения.',data:'Кандидаты на запись цвета и глубины'},
  {name:'Изображение',detail:'После вычисления цвета и проверок видимости результат становится частью буфера кадра.',data:'Цветовые значения для вывода'},
];
export default function FrameExplorer(){
  const [step,setStep]=useState(0);
  const stage=stages[step] ?? {name:'Сцена',detail:'',data:''};
  return <section className="academy-experiment">
    <p className="academy-kicker">EXPLORE / FRAME PIPELINE</p><h2>Проследите путь одного треугольника</h2>
    <div className="lab-tabs" role="group" aria-label="Этап кадра">{stages.map((s,i)=><button key={s.name} aria-pressed={i===step} onClick={()=>setStep(i)}>{i+1}. {s.name}</button>)}</div>
    <svg viewBox="0 0 320 180" role="img" aria-label={stage.name}>
      <rect width="320" height="180" rx="8" fill="#15232e"/>
      {step===0?<g><path d="M25 145L170 75L295 130M170 75V20M170 75L75 30" stroke="#617c90" fill="none"/><polygon points="118,55 215,70 162,133" fill="#63cdb6" stroke="#dcfff6"/><path d="M30 90L118 55M30 90L215 70M30 90L162 133" stroke="#ffc16b" strokeDasharray="4 4"/><text x="12" y="106" fill="#ffc16b" fontSize="12">камера</text></g>:step===1?<g><rect x="95" y="15" width="130" height="145" stroke="#8ba9bc" fill="none"/><polygon points="116,42 207,65 155,141" fill="#63cdb6" stroke="#dcfff6"/>{[[116,42],[207,65],[155,141]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r="4" fill="#ffc16b"/>)}</g>:<g>{Array.from({length:120},(_,i)=>{const x=i%12,y=Math.floor(i/12),on=y>1&&y<9&&x>2+y*.17&&x<10-y*.55;return <rect key={i} x={64+x*16} y={10+y*16} width="16" height="16" fill={on?'#63cdb6':'#15232e'} stroke={step===2?'#405663':'none'}/>;})}</g>}
    </svg>
    <h3>{stage.name}</h3><p>{stage.detail}</p><p><strong>Данные:</strong> {stage.data}</p>
    <div className="lab-actions"><button className="button button--secondary" disabled={step===0} onClick={()=>setStep(s=>s-1)}>Назад</button><button className="button button--primary" disabled={step===3} onClick={()=>setStep(s=>s+1)}>Следующий этап</button></div>
    <p className="academy-note">Схема упрощена: реальные стадии GPU, отсечение, интерполяция и буферы изучаются на Senior.</p>
  </section>;
}
