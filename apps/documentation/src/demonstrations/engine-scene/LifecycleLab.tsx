import LabIdentity from '../../components/laboratory/LabIdentity';
import { useState } from 'react';
import { initial, transition, resources, type Action } from '../../generated/labs/engine-scene/lifecycleModel';
const actions: {id:Action; label:string}[]=[
  {id:'engine',label:'Создать Engine'},{id:'scene',label:'Создать Scene и подписку'},
  {id:'start',label:'Запустить цикл'},{id:'stop',label:'Остановить цикл'},
  {id:'dispose-scene',label:'Удалить подписку и Scene'},{id:'dispose-engine',label:'Освободить Engine'},
];
export default function LifecycleLab(){
  const [state,setState]=useState(initial);
  const r=resources(state.phase);
  return <section className="academy-experiment" aria-label="Lifecycle Simulator" data-lab-kind="model"><LabIdentity kind="model" />
    <p className="academy-kicker">LAB / RESOURCE OWNERSHIP</p><h2>Соберите безопасный жизненный цикл</h2>
    <p>Создайте сцену, запустите цикл, остановите его и освободите ресурсы в правильной последовательности. Ошибочные действия блокируются моделью.</p>
    <div className="academy-stat-grid">{Object.entries(r).map(([name,value])=><div key={name}><strong>{value}</strong><span>{name}</span></div>)}</div>
    <div className="lab-actions">{actions.map(a=><button key={a.id} className="button button--secondary" onClick={()=>setState(s=>transition(s,a.id))}>{a.label}</button>)}<button className="button button--secondary" onClick={()=>setState(initial())}>Сброс</button></div>
    <p role="status">{state.message}</p>
    {state.completed&&<p role="status">Полный цикл завершён: все четыре условных ресурса освобождены.</p>}
    <p>Это строгая учебная модель одного владельца, а не эмуляция Babylon.js. Реальный Engine.dispose() может сам освобождать принадлежащие ему сцены; внешние DOM-подписки остаются обязанностью приложения.</p>
  </section>;
}
