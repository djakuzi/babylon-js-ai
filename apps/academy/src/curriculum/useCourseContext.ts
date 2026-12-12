import { useLocation } from '@docusaurus/router';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import { babylonCourse } from './babylonCourse';
import { routeCourseId } from './courseRouteScope';
import type { CourseContext } from './courseContextModel';

// Composition is route-scoped and not installed in the global PWA Root.
// Platform root and directory have no implicit selected course.
const contexts=new Map<string,CourseContext>([[babylonCourse.id,babylonCourse]]);

// Explicit lookup for platform cards; never falls back to the active route.
export function getCourseContext(courseId:string):CourseContext|null {
  return contexts.get(courseId)??null;
}
function useRouteCourseResolution(){
  const {pathname}=useLocation();
  const {siteConfig:{baseUrl}}=useDocusaurusContext();
  const id=routeCourseId(pathname,baseUrl);
  return {pathname,baseUrl,id,context:id?getCourseContext(id):null};
}

export function useOptionalCourseContext(): CourseContext | null {
  return useRouteCourseResolution().context;
}

export function useCourseContext(expectedCourseId?: string): CourseContext {
  const {context,pathname,baseUrl,id}=useRouteCourseResolution();
  if(!context||(expectedCourseId!==undefined&&context.id!==expectedCourseId))
    throw Error('Missing or mismatched course context: expected='+ (expectedCourseId??'route')+'; resolved='+ (id??'none')+'; pathname='+pathname+'; baseUrl='+baseUrl);
  return context;
}
