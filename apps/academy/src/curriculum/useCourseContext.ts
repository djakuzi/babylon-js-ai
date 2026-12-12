import { useLocation } from '@docusaurus/router';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import { babylonCourse } from './babylonCourse';
import { routeCourseId, type CourseContext } from './courseContextModel';

// Composition is route-scoped and not installed in the global PWA Root.
// Babylon owns the existing landing until the platform home migration.
const contexts=new Map<string,CourseContext>([[babylonCourse.id,babylonCourse]]);
export function useOptionalCourseContext(): CourseContext | null {
  const {pathname}=useLocation();
  const {siteConfig:{baseUrl}}=useDocusaurusContext();
  const id=routeCourseId(pathname,baseUrl,babylonCourse.id);
  return id?contexts.get(id)??null:null;
}

export function useCourseContext(expectedCourseId?: string): CourseContext {
  const context=useOptionalCourseContext();
  if(!context||(expectedCourseId!==undefined&&context.id!==expectedCourseId))throw Error('Missing or mismatched course context: '+(expectedCourseId??'route'));
  return context;
}
