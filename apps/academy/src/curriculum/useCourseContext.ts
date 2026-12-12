import { useLocation } from '@docusaurus/router';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import { babylonCourse } from './babylonCourse';
import { routeCourseId, type CourseContext } from './courseContextModel';

// Composition is route-scoped and not installed in the global PWA Root.
// Platform root and directory have no implicit selected course.
const contexts=new Map<string,CourseContext>([[babylonCourse.id,babylonCourse]]);
function useRouteCourseResolution(){
  const {pathname}=useLocation();
  const {siteConfig:{baseUrl}}=useDocusaurusContext();
  const id=routeCourseId(pathname,baseUrl);
  return {pathname,baseUrl,id,context:id?contexts.get(id)??null:null};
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
