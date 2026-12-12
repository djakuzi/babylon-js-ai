function isKey(value){return typeof value==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);}

function isText(value){return typeof value==='string'&&value.trim().length>0;}

export function lessonSlug(lesson){return '/'+lesson.level+'/'+lesson.id;}

export function lessonRoute(lesson){return '/learn'+lessonSlug(lesson)+'/';}

export function lessonSource(lesson){return lesson.level+'/'+lesson.module+'/'+lesson.id+'.mdx';}

export function validateAcademy(manifest,registries){
 const errors=[];
 if(manifest?.schemaVersion!==1||!Array.isArray(manifest.levels)||!Array.isArray(registries))return ['Invalid academy envelope'];
 const levelIds=new Set(), registryMap=new Map(), seen=new Map();
 for(const level of manifest.levels){
  if(!isKey(level?.id)||levelIds.has(level.id)||!isText(level.title)||!isText(level.description)||!['available','planned'].includes(level.status)){errors.push('Invalid or duplicate level: '+level?.id);continue;}
  levelIds.add(level.id);
 }
 for(const registry of registries){
  if(registry?.schemaVersion!==1||!levelIds.has(registry.level)||registryMap.has(registry.level)||!Array.isArray(registry.modules)){errors.push('Invalid or duplicate registry envelope: '+registry?.level);continue;}
  registryMap.set(registry.level,registry);
 }
 for(const level of manifest.levels){
  if(!level||!levelIds.has(level.id))continue;
  const registry=registryMap.get(level.id);
  if(!registry){if(level.status==='available')errors.push('Missing registry: '+level.id);continue;}
  const modules=new Set();
  for(const module of registry.modules){
   if(!isKey(module?.id)||modules.has(module.id)||!isText(module.title)||!Array.isArray(module.lessons)){errors.push('Invalid or duplicate module: '+module?.id);continue;}
   modules.add(module.id);
   for(const lesson of module.lessons){
    if(!lesson||!isKey(lesson.id)||!lesson.id.startsWith(level.id+'-'+module.id+'-')||seen.has(lesson.id)){errors.push('Invalid or duplicate ID: '+lesson?.id);continue;}
    if(lesson.module!==module.id||lesson.level!==level.id||!isText(lesson.title))errors.push('Invalid metadata: '+lesson.id);
    if(!['planned','review','ready'].includes(lesson.status)||(level.status==='planned'&&lesson.status!=='planned'))errors.push('Invalid status: '+lesson.id);
    if(!Array.isArray(lesson.outcomes)||!lesson.outcomes.length||lesson.outcomes.some(x=>!isText(x)))errors.push('Missing outcomes: '+lesson.id);
    if(!Array.isArray(lesson.prerequisites))errors.push('Invalid prerequisites: '+lesson.id);
    else {
     const dependencies=new Set();
     for(const id of lesson.prerequisites){
      const previous=seen.get(id);
      if(!previous||dependencies.has(id))errors.push('Missing, forward, cyclic or duplicate prerequisite: '+lesson.id+' -> '+id);
      if((lesson.status==='ready'&&previous?.status!=='ready')||(lesson.status==='review'&&!['ready','review'].includes(previous?.status)))errors.push('Unavailable prerequisite: '+lesson.id+' -> '+id);
      dependencies.add(id);
     }
    }
    seen.set(lesson.id,lesson);
   }
  }
 }
 return errors;
}

export function createCatalog(manifest,registries){
 const errors=validateAcademy(manifest,registries);
 if(errors.length)throw Error(errors.join('\n'));
 const levels=new Map(manifest.levels.map(level=>{
  const modules=registries.find(registry=>registry.level===level.id)?.modules??[];
  const lessons=modules.flatMap(module=>module.lessons);
  return [level.id,{...level,modules,lessons,availableLessons:lessons.filter(lesson=>lesson.status!=='planned'),readyLessons:lessons.filter(lesson=>lesson.status==='ready')}];
 }));
 const lessons=Array.from(levels.values()).flatMap(level=>level.lessons);
 return {levels,lessons,byId:new Map(lessons.map(lesson=>[lesson.id,lesson])),readyIds:new Set(lessons.filter(lesson=>lesson.status==='ready').map(lesson=>lesson.id))};
}
