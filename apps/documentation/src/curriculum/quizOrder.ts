// Deterministic order: server and client render the same choices, without revealing answer indices.
export function optionOrder(prompt:string,count:number,attempt=0):number[]{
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
