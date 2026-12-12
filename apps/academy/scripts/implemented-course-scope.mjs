// The implemented route/render scope is independent of the registered course directory.
// Do not use this guard to load individual course data.
import {loadCourseDirectory,repositoryRoot} from '../../../courses/load.mjs';

export const implementedCourseIds=Object.freeze(['babylon']);
export function assertImplementedCourseScope(root=repositoryRoot){
 const available=[...loadCourseDirectory(root).values()].filter(course=>course.status==='available').map(course=>course.id);
 if(available.length!==implementedCourseIds.length||available.some(id=>!implementedCourseIds.includes(id)))
  throw Error('Available course set differs from implemented Academy route scope: '+available.join(', '));
 return available;
}
