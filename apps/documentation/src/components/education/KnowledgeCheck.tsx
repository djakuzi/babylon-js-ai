import { useId, useState } from 'react';

type Question = { prompt: string; options: string[]; answer: number; explanation: string };
export default function KnowledgeCheck({ questions }: { questions: Question[] }) {
  const id = useId();
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [checked, setChecked] = useState(false);
  const score = questions.filter((q, i) => answers[i] === q.answer).length;
  return <section className="academy-experiment" aria-label="Самопроверка">
    <p className="academy-kicker">CHECK / UNDERSTAND</p>
    <h2>Проверка понимания</h2>
    {questions.map((q,i) => <fieldset key={q.prompt}>
      <legend>{i+1}. {q.prompt}</legend>
      {q.options.map((option,j) => <label className="academy-option" key={option}>
        <input type="radio" name={id+'-'+i} checked={answers[i]===j} disabled={checked} onChange={()=>setAnswers(previous=>({...previous,[i]:j}))} /> {option}
      </label>)}
      {checked && <p role="status"><strong>{answers[i]===q.answer?'Верно. ':'Неверно. '}</strong>{q.explanation}</p>}
    </fieldset>)}
    <button className="button button--primary" disabled={Object.keys(answers).length!==questions.length || checked} onClick={()=>setChecked(true)}>Проверить ответы</button>{' '}
    <button className="button button--secondary" onClick={()=>{setAnswers({});setChecked(false);}}>Заново</button>
    {checked && <p role="status">Результат: {score} из {questions.length}. Объясните каждый ответ своими словами.</p>}
  </section>;
}
