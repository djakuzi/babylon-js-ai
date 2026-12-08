import {useEffect,useState} from 'react';
import {decodeRubricDraft,evaluate,reportFor,rubric,rubricStorageKey,type Rating,type RubricDraft} from '../../generated/reference/lunar-outpost/outpostModel';
export default function ProjectRubric(){
 const [draft,setDraft]=useState<RubricDraft>({ratings:{},evidence:''});
 const [loaded,setLoaded]=useState(false),[storageAvailable,setStorageAvailable]=useState(true),[copyStatus,setCopyStatus]=useState('');
 const {ratings,evidence}=draft,result=evaluate(ratings),report=reportFor(draft);
 const criticalWeight=rubric.filter(c=>c.critical).reduce((sum,c)=>sum+c.points,0);
 useEffect(()=>{try{setDraft(decodeRubricDraft(localStorage.getItem(rubricStorageKey)));}catch{setStorageAvailable(false);}setLoaded(true);},[]);
 useEffect(()=>{if(!loaded||!storageAvailable)return;try{localStorage.setItem(rubricStorageKey,JSON.stringify(draft));}catch{setStorageAvailable(false);}},[draft,loaded,storageAvailable]);
 async function copy(){try{await navigator.clipboard.writeText(report);setCopyStatus('Отчёт скопирован.');}catch{setCopyStatus('Копирование недоступно. Выделите текст отчёта вручную.');}}
 return <section className="academy-experiment" aria-label="Рубрика Lunar Outpost"><p className="academy-kicker">ASSESS / CAPSTONE</p><h2>Самостоятельная приёмка</h2><p>Оценка 0 — нет результата; 1 — частично; 2 — полностью с доказательствами. Критические критерии должны быть выполнены полностью. Их общий вес — {criticalWeight} баллов. Это самооценка, не автоматическая проверка вашего проекта.</p>
 {rubric.map(c=><div key={c.id} className="lab-challenge"><label>{c.label} — {c.points} баллов {c.critical?'(критический)':''}<select aria-label={c.label} disabled={!loaded} value={ratings[c.id]??0} onChange={e=>{const value=Number(e.target.value) as Rating;setDraft(d=>({...d,ratings:{...d.ratings,[c.id]:value}}));}}><option value="0">0 — не выполнено</option><option value="1">1 — частично</option><option value="2">2 — полностью</option></select></label><p>{c.evidence}</p></div>)}
 <p role="status">{result.score}/100. {result.pass?'Порог самооценки достигнут.':'Требуется доработка.'} Критических критериев осталось: {result.missing.length}.</p>
 <label>Ссылки на код, скриншоты, журнал проверки<textarea rows={4} disabled={!loaded} value={evidence} onChange={e=>{const value=e.target.value;setDraft(d=>({...d,evidence:value}));}}/></label>
 {!evidence.trim()&&<p className="academy-note">Доказательства пока не записаны. Числовой результат отражает только выбранные оценки и не подтверждает завершение проекта.</p>}
 <details><summary>Отчёт для сохранения</summary><pre><code>{report}</code></pre></details>
 <div className="lab-actions"><button className="button button--primary" disabled={!loaded} onClick={()=>void copy()}>Копировать отчёт</button></div>
 {copyStatus&&<p role="status">{copyStatus}</p>}
 <p>{storageAvailable?'Черновик сохраняется локально в этом браузере.':'Локальное хранилище недоступно: скопируйте отчёт до перезагрузки.'} Сохраните отчёт в README своего проекта. Форма не присваивает уровень освоения автоматически.</p></section>;
}
