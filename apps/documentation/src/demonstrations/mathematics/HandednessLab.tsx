import { useState } from 'react';
export default function HandednessLab(){
  const [right,setRight]=useState(false);
  const [z,setZ]=useState(2);
  return <section className="academy-experiment" aria-label="Handedness Explorer">
    <p className="academy-kicker">EXPLORE / COORDINATE CONVENTIONS</p><h2>Одна точка, две системы</h2>
    <div className="lab-tabs" role="group" aria-label="Система координат">
      <button aria-pressed={!right} onClick={()=>setRight(false)}>Left-handed</button>
      <button aria-pressed={right} onClick={()=>setRight(true)}>Right-handed</button>
    </div>
    <svg viewBox="0 0 300 170" role="img" aria-label={right?'Положительная Z направлена к наблюдателю':'Положительная Z направлена от наблюдателя'}>
      <rect width="300" height="170" rx="8" fill="#15232e"/>
      <path d="M75 85H244M75 85V16" stroke="#90b3c5" strokeWidth="2"/>
      <path d="M237 80L244 85L237 90" fill="none" stroke="#ff8d80" strokeWidth="2"/>
      <path d="M70 23L75 16L80 23" fill="none" stroke="#6cd9b4" strokeWidth="2"/>
      <text x="249" y="89" fontSize="12" fill="#ff8d80">+X</text><text x="82" y="20" fontSize="12" fill="#6cd9b4">+Y</text>
      <circle cx="75" cy="85" r="13" fill="#15232e" stroke="#83b5ff" strokeWidth="2"/>
      {right?<circle cx="75" cy="85" r="4" fill="#83b5ff"/>:<path d="M69 79L81 91M81 79L69 91" stroke="#83b5ff" strokeWidth="2"/>}
      <text x="96" y="108" fill="#83b5ff" fontSize="12">+Z {right?'к вам':'от вас'}</text>
      <text x="16" y="151" fill="#d3e2ec" fontSize="11">Точка P: (1, 1, {right?-z:z})</text>
    </svg>
    <div className="intro-controls"><label>Координата Z в LH: {z}<input aria-label="Z в LH" type="range" min="-3" max="3" step="1" value={z} onChange={e=>setZ(e.target.valueAsNumber)}/></label></div>
    <p role="status">При неизменных X и Y: P = (1, 1, {right?-z:z}). Точка в пространстве та же; меняется её описание.</p>
    <p>Точка в окружности обозначает направление из плоскости экрана к зрителю; крест — от зрителя. Схема сравнивает согласованные системы, а не изменяет настройки живой сцены.</p>
  </section>;
}
