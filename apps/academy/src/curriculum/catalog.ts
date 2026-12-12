import snapshot from './generated/academy.json';
import { courseLessonRoute } from '../../../../courses/course-core.mjs';
import { createCatalog, type Lesson } from '../../../../packages/learning-core/core.mjs';

export type { Lesson } from '../../../../packages/learning-core/core.mjs';

// Generated snapshot is rebuilt from the canonical manifest and registries.
export const academy = createCatalog(snapshot.manifest, snapshot.registries);
const beginnerCatalog = academy.levels.get('beginner');
if (!beginnerCatalog) throw Error('Missing Beginner catalog');
export const { modules, lessons, availableLessons, readyLessons } = beginnerCatalog;
export const { byId, readyIds } = academy;

export function lessonUrl(id: string) {
  const lesson = byId.get(id);
  if (!lesson) throw Error('Unknown lesson ID: ' + id);
  return courseLessonRoute('babylon',lesson);
}
export function normalizeSearch(value: string) {
  return value.toLocaleLowerCase('ru').replace(/ё/g, 'е').trim();
}
export function matchesLesson(lesson: Lesson, query: string, moduleTitle: string, content = '') {
  const haystack = normalizeSearch([lesson.id, lesson.title, moduleTitle, ...lesson.outcomes, content].join(' '));
  return normalizeSearch(query).split(/\s+/).every((word) => haystack.includes(word));
}
