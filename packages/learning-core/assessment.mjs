// Pure formative self-check; no storage or progress side effects.
// Deterministic order: server and client render the same choices, without revealing answer indices.
export function optionOrder(prompt,count,attempt=0){
 let seed=2166136261;
 for(const char of prompt)seed=Math.imul(seed^char.charCodeAt(0),16777619)>>>0;
 seed=(seed^Math.imul(attempt+1,2654435761))>>>0;
 const order=Array.from({length:count},(_,i)=>i);
 for(let i=count-1;i>0;i--){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const j=seed%(i+1);
  const a=order[i],b=order[j];
  if(a!==undefined&&b!==undefined){order[i]=b;order[j]=a;}
 }
 return order;
}

export function isCorrectAnswer(question,answer){
 return Number.isInteger(answer)&&answer>=0&&answer<question.options.length&&answer===question.answer;
}
export function scoreAnswers(questions,answers){
 return questions.filter((question,index)=>isCorrectAnswer(question,answers[index])).length;
}
export function isAssessmentComplete(questions,answers){
 return questions.every((question,index)=>Number.isInteger(answers[index])&&answers[index]>=0&&answers[index]<question.options.length);
}
