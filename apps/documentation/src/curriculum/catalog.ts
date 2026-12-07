import manifest from '../../../../curriculum/levels.json';
import beginner from '../../../../curriculum/beginner/registry.json';
import { createCatalog, lessonRoute, type Lesson } from '../../../../curriculum/core.mjs';

export type { Lesson } from '../../../../curriculum/core.mjs';

// Static browser registry adapter. Node tools discover registries from the level manifest.
export const academy = createCatalog(manifest, [beginner]);
const beginnerCatalog = academy.levels.get('beginner');
if (!beginnerCatalog) throw Error('Missing Beginner catalog');
export const { modules, lessons, availableLessons, readyLessons } = beginnerCatalog;
export const { byId, readyIds } = academy;

export function lessonUrl(id: string) {
  const lesson = byId.get(id);
  if (!lesson) throw Error('Unknown lesson ID: ' + id);
  return lessonRoute(lesson);
}
export function normalizeSearch(value: string) {
  return value.toLocaleLowerCase('ru').replace(/ё/g, 'е').trim();
}
export function matchesLesson(lesson: Lesson, query: string, moduleTitle: string, content = '') {
  const haystack = normalizeSearch([lesson.id, lesson.title, moduleTitle, ...lesson.outcomes, content].join(' '));
  return normalizeSearch(query).split(/\s+/).every((word) => haystack.includes(word));
}
