// Pure multi-course catalog and target routes. No browser, filesystem or renderer imports.
import {createCatalog,lessonSource} from '../packages/learning-core/core.mjs';
import {courseRoute,courseLessonKey,courseLessonRoute} from './course-core.mjs';

export const courseSections=Object.freeze(['learn','roadmap','versions','labs','projects']);
export function courseLevelRoute(courseId,levelId){
 if(typeof levelId!=='string'||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(levelId)||/[\r\n]/.test(levelId)||courseSections.includes(levelId))
  throw Error('Invalid or reserved level ID: '+levelId);
 return courseRoute(courseId)+levelId+'/';
}
export function courseSectionRoute(courseId,section){
 if(!courseSections.includes(section))throw Error('Unknown course section: '+section);
 return courseRoute(courseId)+section+'/';
}
export function courseLabRoute(courseId,labId){
 if(typeof labId!=='string'||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(labId)||/[\r\n]/.test(labId))throw Error('Invalid lab ID: '+labId);
 return courseSectionRoute(courseId,'labs')+labId+'/';
}
// Routes are application-relative, not deployment-relative. A source route is a target contract,
// not proof that a Docusaurus page has already been registered or built.
export function createPlatformCatalog(directory,loadedCourses){
 if(!(directory instanceof Map)||!(loadedCourses instanceof Map))throw Error('Invalid platform catalog inputs');
 const available=[...directory.values()].filter(course=>course.status==='available');
 if(loadedCourses.size!==available.length||available.some(course=>!loadedCourses.has(course.id)))
  throw Error('Loaded course set differs from available directory');
 const summaries=[],routes=[],byLesson=new Map(),routeIds=new Set(),paths=new Set();
 function add(route){
  if(routeIds.has(route.id)||paths.has(route.path))throw Error('Duplicate platform route: '+route.path);
  routeIds.add(route.id);paths.add(route.path);routes.push(route);
 }
 add({id:'platform:home',path:'/',kind:'home'});
 add({id:'platform:courses',path:'/courses/',kind:'directory'});
 for(const [id,descriptor] of directory){
  if(id!==descriptor.id)throw Error('Course directory ID mismatch: '+id);
  if(descriptor.status!=='available')continue; // No published placeholder for an unfinished course.
  const loaded=loadedCourses.get(id);
  if(loaded?.descriptor?.id!==id||typeof loaded.version!=='string'||!loaded.version.trim())
   throw Error('Loaded course identity mismatch: '+id);
  const catalog=createCatalog(loaded.curriculum.manifest,loaded.curriculum.registries);
  const prefix='course:'+id+':';
  add({id:prefix+'overview',path:courseRoute(id),kind:'course',courseId:id});
  for(const section of ['learn','roadmap','versions'])
   add({id:prefix+section,path:courseSectionRoute(id,section),kind:section,courseId:id});
  for(const labId of descriptor.standaloneLabs??[])
   add({id:prefix+'lab:'+labId,path:courseLabRoute(id,labId),kind:'lab',courseId:id,labId});
  const levels=[];
  for(const level of catalog.levels.values()){
   const levelPath=courseLevelRoute(id,level.id);
   levels.push({id:level.id,title:level.title,description:level.description,status:level.status,
    modules:level.modules.length,lessons:level.lessons.length,availableLessons:level.availableLessons.length,readyLessons:level.readyLessons.length});
   if(level.status!=='available')continue;
   add({id:prefix+'level:'+level.id,path:levelPath,kind:'level',courseId:id,levelId:level.id});
   for(const lesson of level.availableLessons){
    const lessonKey=courseLessonKey(id,lesson.id);
    const route={id:prefix+'lesson:'+lesson.id,path:courseLessonRoute(id,lesson),kind:'lesson',
     courseId:id,levelId:level.id,lessonId:lesson.id,lessonKey,source:lessonSource(lesson)};
    if(byLesson.has(lessonKey))throw Error('Duplicate lesson key: '+lessonKey);
    byLesson.set(lessonKey,{lesson,route});
    add(route);
   }
  }
  summaries.push({id,title:descriptor.title,description:descriptor.description,locale:descriptor.locale,
   technology:{name:descriptor.technology.name,language:descriptor.technology.language,version:loaded.version},
   levels,availableLessons:levels.reduce((sum,level)=>sum+level.availableLessons,0),readyLessons:catalog.readyIds.size});
 }
 return {courses:summaries,routes,byLesson};
}

// Compact directory projection shared by the root and generated entry pages.
// No lessons, route inventory or source content in this payload.
export function courseDirectoryCards(platform){
 return platform.courses.map(course=>({id:course.id,title:course.title,description:course.description,href:courseRoute(course.id),
  technology:course.technology,availableLessons:course.availableLessons,readyLessons:course.readyLessons,levelCount:course.levels.length}));
}

// The global navbar needs only available course destinations, never lesson data.
export function courseNavigationEntries(platform){
 const paths=new Set(platform.routes.map(route=>route.path));
 const destination=path=>{if(!paths.has(path))throw Error('Missing course navigation destination: '+path);return path;};
 return platform.courses.map(course=>{
  const first=course.levels.find(level=>level.status==='available');
  return {
   id:course.id,title:course.title,href:destination(courseRoute(course.id)),
   program:first?{label:first.title,to:destination(courseLevelRoute(course.id,first.id))}:null,
   learn:{label:'Уроки',to:destination(courseSectionRoute(course.id,'learn'))},
   roadmap:{label:'Дорожная карта',to:destination(courseSectionRoute(course.id,'roadmap'))},
   version:{label:course.technology.name+' '+course.technology.version,to:destination(courseSectionRoute(course.id,'versions'))},
  };
 });
}

// Preserve legacy route paths within the new deployment base; no external redirects.
export function createLegacyAliases(platform,courseId,legacyRoutes){
 const targets=new Set(platform.routes.map(route=>route.path));
 const aliases=[],seen=new Set();
 for(const old of legacyRoutes){
  if(typeof old.url!=='string'||!(/^(?:[a-z0-9]+(?:-[a-z0-9]+)*\/)*$/).test(old.url)||/[\r\n]/.test(old.url))
   throw Error('Invalid legacy route: '+old.url);
  const from='/'+old.url;
  if(from==='/')continue; // Platform home intentionally replaces the old course home.
  const target=old.source?.endsWith('.mdx')
   ?platform.byLesson.get(courseLessonKey(courseId,old.id))?.route.path
   :old.id==='learning'?courseSectionRoute(courseId,'learn')
   :old.id==='roadmap'||old.id==='versions'?courseSectionRoute(courseId,old.id)
   :old.id.startsWith('catalog-')?courseLevelRoute(courseId,old.id.slice(8))
   :/^labs\/[a-z0-9]+(?:-[a-z0-9]+)*\/$/.test(old.url)?courseLabRoute(courseId,old.url.split('/')[1])
   :null;
  // Unrecognized legacy pages must be resolved before enabling redirects.
  if(!target)continue;
  if(!targets.has(target)||targets.has(from)||seen.has(from)||from===target)
   throw Error('Invalid legacy alias: '+from+' -> '+target);
  seen.add(from);aliases.push({from,to:target});
 }
 return aliases;
}
