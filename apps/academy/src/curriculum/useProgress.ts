import { useEffect, useState } from 'react';
import { readyIds, currentCourseId } from './catalog';
import { STORAGE_KEY, type Milestone } from './progress';
import { createProgressStore,type ProgressSnapshot } from './progressStore';

const store=createProgressStore(readyIds,()=>window.localStorage);
const CHANGE='academy-progress-change';
export function useProgress(courseId=currentCourseId){
  // PF07 will replace this compatibility store with course-scoped persistence.
  if(courseId!==currentCourseId)throw Error('Progress store is not implemented for course: '+courseId);
  const [snapshot,setSnapshot]=useState<ProgressSnapshot>({progress:{},storageAvailable:true});
  const [loaded,setLoaded]=useState(false);
  useEffect(()=>{
    const sync=()=>setSnapshot(store.read());
    sync();setLoaded(true);
    const onStorage=(event:StorageEvent)=>{if(event.key===STORAGE_KEY||event.key===null)sync();};
    const onChange=(event:Event)=>setSnapshot((event as CustomEvent<ProgressSnapshot>).detail);
    window.addEventListener('storage',onStorage);
    window.addEventListener(CHANGE,onChange);
    return ()=>{window.removeEventListener('storage',onStorage);window.removeEventListener(CHANGE,onChange);};
  },[]);
  function update(id:string,milestone:Milestone|null){
    if(!loaded||!readyIds.has(id))return;
    const next=store.update(id,milestone);
    setSnapshot(next);
    window.dispatchEvent(new CustomEvent<ProgressSnapshot>(CHANGE,{detail:next}));
  }
  return {...snapshot,loaded,update};
}
