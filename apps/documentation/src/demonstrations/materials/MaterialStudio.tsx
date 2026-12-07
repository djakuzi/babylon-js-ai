import { useState } from 'react';
import SceneCanvas from '../../components/laboratory/SceneCanvas';
import { defaults,code,channels,type Mode } from './materialModel';
const loadScene=()=>import('./materialScene').then(m=>m.createMaterialScene);
const colors=[{id:'diffuse',label:'Diffuse Color'},{id:'specular',label:'Specular Color'},{id:'emissive',label:'Emissive Color'},{id:'lightColor',label:'Цвет источника'},{id:'background',label:'Цвет фона'}] as const;
export default function MaterialStudio({mode='material'}:{mode?:Mode}){
  const [p,setP]=useState(()=>defaults(mode));const [active,setActive]=useState(false);const [reset,setReset]=useState(0);
  return <section className="academy-lab" aria-label="Material Studio">
    <div className="lab-heading"><div><p className="academy-kicker">LAB / MATERIAL STUDIO</p><h2>Исследуйте свойства поверхности</h2></div><div className="lab-actions"><button className="button button--primary" onClick={()=>setActive(a=>!a)}>{active?'Остановить 3D':'Запустить 3D'}</button><button className="button button--secondary" onClick={()=>{setP(defaults(mode));setReset(n=>n+1);}}>Сброс</button></div></div>
    <p>Сфера использует редактируемый StandardMaterial. Куб — независимый серый материал, пока не включено совместное использование. Полосы за сферой помогают исследовать прозрачность. Они не зависят от основного света.</p>
    <div className="lab-layout">{active?<SceneCanvas parameters={p} loadScene={loadScene} resetVersion={reset} label="Сфера, контрольный куб и фон для прозрачности"/>:<div className="lab-viewport lab-preview"><div>WebGL не запущен.<p>Параметры и код доступны без GPU.</p></div></div>}
    <div className="lab-controls">
    {colors.map(({id,label})=><label key={id}>{label} <input aria-label={label} type="color" value={p[id]} onChange={e=>{const value=e.target.value;setP(v=>({...v,[id]:value}));}}/> <output>{p[id]}</output></label>)}
    <label className="lab-slider"><span>Specular Power <output>{p.power}</output></span><input aria-label="Specular Power" type="range" min="4" max="128" step="4" value={p.power} onChange={e=>{const value=e.target.valueAsNumber;setP(v=>({...v,power:value}));}}/></label>
    <label className="lab-slider"><span>Alpha <output>{p.alpha.toFixed(2)}</output></span><input aria-label="Alpha" type="range" min="0" max="1" step=".05" value={p.alpha} onChange={e=>{const value=e.target.valueAsNumber;setP(v=>({...v,alpha:value}));}}/></label>
    <label className="lab-slider"><span>Азимут света <output>{p.azimuth}°</output></span><input aria-label="Азимут света" type="range" min="-180" max="180" step="15" value={p.azimuth} onChange={e=>{const value=e.target.valueAsNumber;setP(v=>({...v,azimuth:value}));}}/></label>
    <label><input type="checkbox" checked={p.light} onChange={e=>setP(v=>({...v,light:!v.light}))}/> Основной свет</label>
    <label><input type="checkbox" checked={p.shared} onChange={()=>setP(v=>({...v,shared:!v.shared}))}/> Общий материал сферы и куба</label>
    <label><input type="checkbox" checked={p.wireframe} onChange={()=>setP(v=>({...v,wireframe:!v.wireframe}))}/> Wireframe</label></div></div>
    <div className="academy-stat-grid"><div><strong>{channels(p.diffuse).map(n=>n.toFixed(2)).join(' / ')}</strong><span>Diffuse RGB</span></div><div><strong>{p.alpha.toFixed(2)}</strong><span>Alpha материала</span></div><div><strong>{p.shared?'1':'2'}</strong><span>Материалов у пары объектов</span></div></div>
    <div className="lab-code"><strong>TypeScript · настройки материала</strong><pre><code>{code(p)}</code></pre><p>Фрагмент предполагает импорты и созданные scene, sphere, box, light и referenceMaterial. Азимут источника в этом фрагменте не показан; он задаётся отдельно. В лаборатории материал не пересоздаётся при изменении свойств.</p></div>
    <p className="academy-note">Emissive не освещает соседний объект и не создаёт ореол автоматически. Alpha — не симуляция стекла. Порядок прозрачных поверхностей может влиять на результат.</p>
  </section>;
}
