import { changeProgress, decodeProgress, STORAGE_KEY, type Milestone, type Progress } from './progress.ts';

type StoragePort = Pick<Storage,'getItem'|'setItem'>;
export type ProgressSnapshot = {progress:Progress;storageAvailable:boolean};
export function createProgressStore(validIds:ReadonlySet<string>, getStorage:()=>StoragePort){
  let snapshot:ProgressSnapshot={progress:{},storageAvailable:true};
  // Once storage fails, keep the current session authoritative rather than losing local edits.
  let fallback=false;
  function read():ProgressSnapshot {
    if(fallback)return snapshot;
    try{snapshot={progress:decodeProgress(getStorage().getItem(STORAGE_KEY),validIds),storageAvailable:true};}
    catch{fallback=true;snapshot={...snapshot,storageAvailable:false};}
    return snapshot;
  }
  function update(id:string,milestone:Milestone|null):ProgressSnapshot{
    if(!validIds.has(id))return snapshot;
    const previous=read();
    const progress=changeProgress(previous.progress,id,milestone,validIds);
    snapshot={progress,storageAvailable:!fallback};
    if(!fallback){
      try{getStorage().setItem(STORAGE_KEY,JSON.stringify(progress));}
      catch{fallback=true;snapshot={progress,storageAvailable:false};}
    }
    return snapshot;
  }
  return {read,update};
}
