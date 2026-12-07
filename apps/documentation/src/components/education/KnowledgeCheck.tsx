import { useId, useState } from 'react';
import { optionOrder } from '../../curriculum/quizOrder';

type Question = { prompt: string; options: string[]; answer: number; explanation: string };
export default function KnowledgeCheck({ questions }: { questions: Question[] }) {
  const id = useId();
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [checked, setChecked] = useState(false);
  const [attempt,setAttempt]=useState(0);
  const score = questions.filter((q, i) => answers[i] === q.answer).length;
  return <section className="academy-experiment" aria-label="Самопроверка">
    <p className="academy-kicker">CHECK / UNDERSTAND</p>
    <h2>Проверка понимания</h2>
    {questions.map((q,i) => <fieldset key={q.prompt}>
      <legend>{i+1}. {q.prompt}</legend>
      {optionOrder(q.prompt,q.options.length,attempt).map(j => <label className="academy-option" key={j}>
        <input type="radio" name={id+'-'+i} checked={answers[i]===j} disabled={checked} onChange={()=>setAnswers(previous=>({...previous,[i]:j}))} /> {q.options[j]}
      </label>)}
      {checked && <p role="status"><strong>{answers[i]===q.answer?'Верно. ':'Неверно. '}</strong>{q.explanation}</p>}
    </fieldset>)}
    <button className="button button--primary" disabled={Object.keys(answers).length!==questions.length || checked} onClick={()=>setChecked(true)}>Проверить ответы</button>{' '}
    <button className="button button--secondary" onClick={()=>{setAnswers({});setChecked(false);setAttempt(n=>n+1);}}>Заново</button>
    {checked && <p role="status">Результат: {score} из {questions.length}. Объясните каждый ответ своими словами.</p>}
  </section>;
}
