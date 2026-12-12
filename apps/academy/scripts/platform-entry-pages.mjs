// Transitional entry pages: only routes backed by real Docusaurus components.
import {loadPlatformCatalog} from '../../../courses/load.mjs';
import {courseRoute} from '../../../courses/course-core.mjs';
import {courseLevelRoute,courseSectionRoute,createLegacyAliases} from '../../../courses/platform-catalog.mjs';
import {compatibilityCourseId} from './babylon-compatibility.mjs';

// The caller provides the current learning routes, not future course routes.
export function buildPlatformEntryPages(legacyRoutes,platform=loadPlatformCatalog()){
 const targets=new Set(platform.routes.map(route=>route.path));
 const aliases=createLegacyAliases(platform,compatibilityCourseId,legacyRoutes);
 const legacyByTarget=new Map(aliases.map(alias=>[alias.to,alias.from]));
 const existing=new Set(legacyRoutes.map(route=>'/'+route.url));
 function existingLink(target){
  const href=legacyByTarget.get(target);
  if(!href||!existing.has(href))throw Error('Missing implemented route: '+target);
  // These two sections have already moved to their course-scoped canonical URLs.
  return [courseSectionRoute(compatibilityCourseId,'roadmap'),courseSectionRoute(compatibilityCourseId,'versions')].includes(target)?target:href;
 }
 const cards=platform.courses.map(course=>{
  // A second available course is intentionally blocked until its lesson routes exist.
  if(course.id!==compatibilityCourseId)throw Error('Course entry requires implemented learning routes: '+course.id);
  const href=courseRoute(course.id);
  if(!targets.has(href))throw Error('Missing course overview: '+course.id);
  return {id:course.id,title:course.title,description:course.description,href,technology:course.technology,
   availableLessons:course.availableLessons,readyLessons:course.readyLessons,levelCount:course.levels.length};
 });
 const pages=[{id:'platform:courses',path:'/courses/',page:{kind:'directory',courses:cards}}];
 for(const course of platform.courses){
  const card=cards.find(item=>item.id===course.id);
  const levels=course.levels.map(level=>({...level,href:level.status==='available'?existingLink(courseLevelRoute(course.id,level.id)):null}));
  pages.push({id:'course:'+course.id+':overview',path:card.href,page:{kind:'course',course:card,levels,
   learningHref:existingLink(courseSectionRoute(course.id,'learn')),
   roadmapHref:existingLink(courseSectionRoute(course.id,'roadmap')),
   versionsHref:existingLink(courseSectionRoute(course.id,'versions'))}});
 }
 if(new Set(pages.map(p=>p.path)).size!==pages.length||pages.some(p=>existing.has(p.path)||!targets.has(p.path)))throw Error('Platform entry route collision');
 return pages;
}
