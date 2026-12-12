// Pure course directory: no filesystem, UI or renderer dependencies.
const key=value=>typeof value==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)&&!/[\r\n]/.test(value);
const text=value=>typeof value==='string'&&value.trim().length>0;
const path=value=>typeof value==='string'&&value.split('/').every(part=>/^[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(part)&&!/[\r\n]/.test(part)&&part!=='.'&&part!=='..');
const requireThat=(condition,message)=>{if(!condition)throw Error(message);};
export function createCourseDirectory(registry,descriptors){
 requireThat(registry?.schemaVersion===1&&Array.isArray(registry.courses)&&registry.courses.length>0,'Invalid course registry');
 requireThat(Array.isArray(descriptors),'Invalid course descriptors');
 const ids=new Set();
 for(const id of registry.courses){
  requireThat(key(id)&&!ids.has(id),'Invalid or duplicate course ID: '+id);
  ids.add(id);
 }
 const byId=new Map(),roots=new Set();
 for(const item of descriptors){
  requireThat(item?.schemaVersion===1&&ids.has(item.id)&&!byId.has(item.id),'Unknown or duplicate course descriptor: '+item?.id);
  requireThat(text(item.title)&&text(item.description)&&item.locale==='ru','Invalid course metadata: '+item.id);
  requireThat(['available','planned'].includes(item.status),'Invalid course status: '+item.id);
  requireThat(path(item.curriculumRoot)&&!roots.has(item.curriculumRoot),'Invalid or duplicate curriculum root: '+item.id);
  const tech=item.technology;
  requireThat(text(tech?.name)&&text(tech?.language)&&path(tech?.versionPolicy?.path)&&tech.versionPolicy.path.endsWith('.json')&&key(tech.versionPolicy.key),'Invalid technology version source: '+item.id);
  if(item.standaloneLabs!==undefined){
   requireThat(Array.isArray(item.standaloneLabs)&&item.standaloneLabs.every(key)&&new Set(item.standaloneLabs).size===item.standaloneLabs.length,'Invalid standalone labs: '+item.id);
  }
  roots.add(item.curriculumRoot);
  byId.set(item.id,item);
 }
 requireThat(byId.size===ids.size,'Missing course descriptor');
 return new Map(registry.courses.map(id=>[id,byId.get(id)]));
}
export function courseRoute(courseId){
 requireThat(key(courseId),'Invalid course ID');
 return '/courses/'+courseId+'/';
}
export function courseLessonKey(courseId,lessonId){
 requireThat(key(courseId)&&key(lessonId),'Invalid course or lesson ID');
 return courseId+':'+lessonId;
}
export function courseLessonRoute(courseId,lesson){
 requireThat(key(lesson?.level)&&key(lesson?.id),'Invalid lesson reference');
 return courseRoute(courseId)+'learn/'+lesson.level+'/'+lesson.id+'/';
}
