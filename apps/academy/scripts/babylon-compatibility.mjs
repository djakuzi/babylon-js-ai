// Temporary single-course build boundary. Remove when all production consumers are course-aware.
import {loadCourseDirectory,loadRegisteredCourse,repositoryRoot} from '../../../courses/load.mjs';

export const compatibilityCourseId='babylon';
export function loadCompatibilityCourse(root=repositoryRoot){
 const directory=loadCourseDirectory(root);
 const available=[...directory.values()].filter(course=>course.status==='available').map(course=>course.id);
 if(available.length!==1||available[0]!==compatibilityCourseId)
  throw Error('Single-course build requires Babylon as the only available course until course-aware routing is enabled');
 return loadRegisteredCourse(compatibilityCourseId,root);
}
