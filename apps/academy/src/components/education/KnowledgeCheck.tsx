import { useEffect, useId, useRef, useState } from 'react';
import { optionOrder, scoreAnswers, isAssessmentComplete, isCorrectAnswer, type AssessmentQuestion } from '../../../../../packages/learning-core/assessment.mjs';
export default function KnowledgeCheck({ questions }: { questions: AssessmentQuestion[] }) {
  const id = useId();
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [checked, setChecked] = useState(false);
  const [attempt,setAttempt]=useState(0);
  const score = scoreAnswers(questions,answers);
  const sectionRef=useRef<HTMLElement>(null);
  const resultRef=useRef<HTMLParagraphElement>(null);
  const pendingFocus=useRef<'result'|'first-question'|null>(null);
  // After a user action the submit button becomes disabled or the result
  // disappears. Move focus only after the new controls have committed.
  useEffect(()=>{
    if(pendingFocus.current==='result'&&checked){
      resultRef.current?.focus();
      pendingFocus.current=null;
    }else if(pendingFocus.current==='first-question'&&!checked){
      sectionRef.current?.querySelector<HTMLInputElement>('input[type="radio"]')?.focus();
      pendingFocus.current=null;
    }
  },[checked,attempt]);
  return <section ref={sectionRef} className="academy-experiment academy-knowledge-check" aria-label="Самопроверка">
    <p className="academy-kicker">CHECK / UNDERSTAND</p>
    <h2>Проверка понимания</h2>
    <p>Ответы относятся только к текущей попытке и не сохраняют учебный прогресс. Результат самостоятельной работы отметьте отдельно в конце урока.</p>
    {questions.map((q,i) => <fieldset key={q.prompt}>
      <legend>{i+1}. {q.prompt}</legend>
      {optionOrder(q.prompt,q.options.length,attempt).map(j => <label className="academy-option" key={j}>
        <input type="radio" name={id+'-'+i} checked={answers[i]===j} disabled={checked} onChange={()=>setAnswers(previous=>({...previous,[i]:j}))} /> {q.options[j]}
      </label>)}
      {checked && <p className="academy-quiz-feedback" data-correct={isCorrectAnswer(q,answers[i])} role="status"><strong>{isCorrectAnswer(q,answers[i])?'Верно. ':'Неверно. '}</strong>{q.explanation}</p>}
    </fieldset>)}
    <button className="button button--primary" disabled={!isAssessmentComplete(questions,answers) || checked} onClick={()=>{pendingFocus.current='result';setChecked(true);}}>Проверить ответы</button>{' '}
    <button className="button button--secondary" onClick={()=>{pendingFocus.current='first-question';setAnswers({});setChecked(false);setAttempt(n=>n+1);}}>Заново</button>
    {checked && <p className="academy-quiz-result" ref={resultRef} tabIndex={-1} role="status">Результат: {score} из {questions.length}. Объясните каждый ответ своими словами.</p>}
  </section>;
}
