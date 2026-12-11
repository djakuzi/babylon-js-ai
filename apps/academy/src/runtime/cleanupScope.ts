// One ownership scope per mounted runtime. Each release is attempted exactly once,
// including when an earlier disposer fails. No GPU or browser dependencies.
export function createCleanupScope(){
 let closed=false;
 return {
  close(actions:readonly (()=>void)[]):unknown[]{
   if(closed)return [];
   closed=true;
   const errors:unknown[]=[];
   for(const action of actions){try{action();}catch(error){errors.push(error);}}
   return errors;
  },
 };
}
