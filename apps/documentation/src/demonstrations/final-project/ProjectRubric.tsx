import {useState} from 'react';
import {evaluate,rubric,type Rating,type Ratings} from './outpostModel';
export default function ProjectRubric(){
 const [ratings,setRatings]=useState<Ratings>({});const [evidence,setEvidence]=useState('');
 const result=evaluate(ratings);
 return <section className="academy-experiment" aria-label="Рубрика Lunar Outpost"><p className="academy-kicker">ASSESS / CAPSTONE</p><h2>Самостоятельная приёмка</h2><p>Оценка 0 — нет результата; 1 — частично; 2 — полностью с доказательствами. Критические критерии должны быть выполнены полностью. Это самооценка, не автоматическая проверка вашего проекта.</p>
 {rubric.map(c=><div key={c.id} className="lab-challenge"><label>{c.label} — {c.points} баллов {c.critical?'(критический)':''}<select aria-label={c.label} value={ratings[c.id]??0} onChange={e=>{const value=Number(e.target.value) as Rating;setRatings(r=>({...r,[c.id]:value}));}}><option value="0">0 — не выполнено</option><option value="1">1 — частично</option><option value="2">2 — полностью</option></select></label><p>{c.evidence}</p></div>)}
 <p role="status">{result.score}/100. {result.pass?'Порог самооценки достигнут.':'Требуется доработка.'} Критических критериев осталось: {result.missing.length}.</p>
 <label>Ссылки на код, скриншоты, журнал проверки<textarea rows={4} value={evidence} onChange={e=>setEvidence(e.target.value)}/></label>
 <details><summary>Отчёт для сохранения</summary><pre><code>{['Lunar Outpost — самооценка',...rubric.map(c=>c.label+': '+(ratings[c.id]??0)+'/2'), 'Баллы: '+result.score+'/100','Критические пробелы: '+(result.missing.join(', ')||'нет'),'Доказательства: '+evidence].join('\n')}</code></pre></details>
 <p>Скопируйте отчёт в README своего проекта: данные этой формы не сохраняются при перезагрузке.</p></section>;
}
