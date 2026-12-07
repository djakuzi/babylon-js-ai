import { useState } from 'react';
import SceneCanvas from '../../components/laboratory/SceneCanvas';
import { defaults,lightCode,coneRadius,type Kind } from '../../generated/labs/lighting/lightModel';
const loadScene=()=>import('./lightScene').then(m=>m.createLightScene);
const kinds:Kind[]=['hemispheric','directional','point','spot'];
const labels:Record<Kind,string>={hemispheric:'Hemispheric',directional:'Directional',point:'Point',spot:'Spot'};
export default function LightStudio({kind='hemispheric',combine=false}:{kind?:Kind;combine?:boolean}){
  const [p,setP]=useState(()=>defaults(kind,combine));const [active,setActive]=useState(false);const [reset,setReset]=useState(0);
  const local=p.kind==='point'||p.kind==='spot';
  const sliders=[{id:'intensity',label:'Интенсивность',min:0,max:2,step:.1,show:true},{id:'azimuth',label:'Азимут направления',min:-180,max:180,step:15,show:p.kind!=='point'},{id:'x',label:'Положение X',min:-4,max:4,step:.5,show:local},{id:'height',label:'Высота источника',min:2,max:6,step:.5,show:local},{id:'range',label:'Дальность range',min:2,max:15,step:1,show:local},{id:'angle',label:'Полный угол конуса',min:20,max:100,step:5,show:p.kind==='spot'}] as const;
  return <section className="academy-lab" aria-label="Light Studio">
    <div className="lab-heading"><div><p className="academy-kicker">LAB / LIGHT STUDIO</p><h2>Одна поверхность — разные источники</h2></div><div className="lab-actions"><button className="button button--primary" onClick={()=>setActive(a=>!a)}>{active?'Остановить 3D':'Запустить 3D'}</button><button className="button button--secondary" onClick={()=>{setP(defaults(kind,combine));setReset(n=>n+1);}}>Сброс</button></div></div>
    <p>Сфера и куб имеют одинаковый нейтральный материал без бликов. Золотая точка отмечает локальный источник, линия — направление (у Hemispheric к условному небу). Тени не включены, поэтому объекты не заслоняют свет. Вращайте камеру, чтобы увидеть обратные стороны.</p>
    <div className="lab-layout">{active?<SceneCanvas parameters={p} loadScene={loadScene} resetVersion={reset} label="Освещение сферы, куба и пола"/>:<div className="lab-viewport lab-preview"><div>WebGL не запущен.<p>Настройки и код доступны без GPU.</p></div></div>}
    <div className="lab-controls"><div className="lab-tabs" role="group" aria-label="Тип света">{kinds.map(k=><button key={k} aria-pressed={p.kind===k} onClick={()=>setP(v=>({...v,kind:k}))}>{labels[k]}</button>)}</div>
    <label><input type="checkbox" checked={p.enabled} onChange={e=>setP(v=>({...v,enabled:e.target.checked}))}/> Основной свет</label>
    <label><input type="checkbox" checked={p.fill} onChange={e=>setP(v=>({...v,fill:e.target.checked}))}/> Холодный заполняющий свет</label>
    {sliders.filter(s=>s.show).map(({id,label,min,max,step})=><label key={id} className="lab-slider"><span>{label}<output>{p[id]}</output></span><input aria-label={label} type="range" min={min} max={max} step={step} value={p[id]} onChange={e=>{const value=e.target.valueAsNumber;setP(v=>({...v,[id]:value}));}}/></label>)}
    <label>Цвет света <input aria-label="Цвет света" type="color" value={p.color} onChange={e=>setP(v=>({...v,color:e.target.value}))}/></label>
    {p.kind==='hemispheric'&&<label>Цвет земли <input aria-label="Цвет земли" type="color" value={p.ground} onChange={e=>setP(v=>({...v,ground:e.target.value}))}/></label>}</div></div>
    <p role="status">Включённых источников: {Number(p.enabled)+Number(p.fill)}.{p.kind==='spot'?' Радиус идеального конуса на расстоянии 3 вдоль оси: '+coneRadius(3,p.angle).toFixed(2)+' ед.':''}</p>
    <div className="lab-code"><strong>TypeScript · создание источника и настройки</strong><pre><code>{lightCode(p)}</code></pre><p>Фрагмент предполагает импорты классов, scene и заранее созданный fill (HemisphericLight с intensity = 0.25). Направление в коде округлено и явно нормализуется, как в сцене. Радиус конуса — геометрическая оценка, не точная граница яркости. Включённый источник с интенсивностью 0 не вносит светового вклада.</p></div>
    <div className="lab-challenge"><h3>Контрольный эксперимент</h3><p>Выберите Directional, отключите fill и сравните азимуты 0° и 180°. Затем включите fill. Объясните, почему положение объектов осталось прежним, а освещение изменилось.</p></div>
  </section>;
}
