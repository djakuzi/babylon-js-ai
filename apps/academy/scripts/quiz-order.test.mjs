import test from 'node:test';
import assert from 'node:assert/strict';
import {optionOrder,isCorrectAnswer,scoreAnswers,isAssessmentComplete} from '../../../packages/learning-core/assessment.mjs';
test('SSR-safe deterministic order',()=>assert.deepEqual(optionOrder('Вопрос',4,0),optionOrder('Вопрос',4,0)));
test('option identity is preserved for every attempt',()=>{for(let n=0;n<20;n++)for(const count of [2,3,4,5])assert.deepEqual(optionOrder('Вопрос',count,n).sort((a,b)=>a-b),Array.from({length:count},(_,i)=>i));});
test('correct source index appears in multiple positions',()=>{const positions=new Set(Array.from({length:20},(_,i)=>optionOrder('Вопрос '+i,3).indexOf(0)));assert.ok(positions.size>1);});

const questions=Object.freeze([
 Object.freeze({prompt:'A',options:Object.freeze(['a','b','c']),answer:1,explanation:'A'}),
 Object.freeze({prompt:'B',options:Object.freeze(['x','y']),answer:0,explanation:'B'}),
]);
test('self-check counts source option IDs regardless of display order',()=>{
 for(let attempt=0;attempt<20;attempt++){
  const answers=Object.freeze(Object.fromEntries(questions.map((q,i)=>[i,optionOrder(q.prompt,q.options.length,attempt).find(id=>id===q.answer)])));
  assert.equal(isAssessmentComplete(questions,answers),true);
  assert.equal(scoreAnswers(questions,answers),2);
 }
 assert.equal(scoreAnswers(questions,{0:0,1:0}),1);
 assert.equal(scoreAnswers(questions,{}),0);
});
test('incomplete and invalid answers cannot complete the self-check',()=>{
 for(const answers of [{},{0:1},{0:1,2:0},{0:1,1:2},{0:1,1:-1},{0:1,1:0.5},{0:'1',1:0}]){
  assert.equal(isAssessmentComplete(questions,answers),false);
 }
 assert.equal(isAssessmentComplete(questions,{0:1,1:1}),true,'wrong answers still count as submitted');
 assert.equal(isCorrectAnswer(questions[0],undefined),false);
 assert.equal(isCorrectAnswer(questions[0],1),true);
});
