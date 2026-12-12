import snapshot from './generated/courses/babylon.json';
import course from '../../../../courses/babylon/course.json';
import { createCourseRoutes } from './courseRoutes';
import { readCourseSnapshot } from '../../../../packages/learning-core/snapshot.mjs';

export type { Lesson } from '../../../../packages/learning-core/core.mjs';

// Generated snapshot is rebuilt from the canonical manifest and registries.
export const academy = readCourseSnapshot(snapshot, course.id);
const beginnerCatalog = academy.levels.get('beginner');
if (!beginnerCatalog) throw Error('Missing Beginner catalog');
export const { modules, lessons, availableLessons, readyLessons } = beginnerCatalog;
export const { byId, readyIds } = academy;

// Current single-course composition root; callers can supply another course explicitly.
export const currentCourseId = course.id;
export const learningRoutes = createCourseRoutes(currentCourseId);

export function lessonUrl(id: string) {
  const lesson = byId.get(id);
  if (!lesson) throw Error('Unknown lesson ID: ' + id);
  return learningRoutes.lesson(lesson);
}
export { normalizeSearch, matchesLesson } from '../../../../packages/learning-core/search.mjs';
