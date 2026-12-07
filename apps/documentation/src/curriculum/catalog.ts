import registry from '../../../../docs/project/curriculum/beginner.json';

export type Lesson = {
  id: string;
  level: string;
  module: string;
  title: string;
  prerequisites: string[];
  outcomes: string[];
  status: string;
};
export const modules = registry.modules;
export const lessons: Lesson[] = modules.flatMap((module) => module.lessons);
export const availableLessons = lessons.filter((lesson) => lesson.status === 'ready' || lesson.status === 'review');
export const readyLessons = lessons.filter((lesson) => lesson.status === 'ready');
export const readyIds = new Set(readyLessons.map((lesson) => lesson.id));
export const byId = new Map(lessons.map((lesson) => [lesson.id, lesson]));
export function lessonUrl(id: string) {
  return '/learn/beginner/' + id + '/';
}
export function normalizeSearch(value: string) {
  return value.toLocaleLowerCase('ru').replace(/ё/g, 'е').trim();
}
export function matchesLesson(lesson: Lesson, query: string, moduleTitle: string, content = '') {
  const haystack = normalizeSearch([lesson.id, lesson.title, moduleTitle, ...lesson.outcomes, content].join(' '));
  return normalizeSearch(query).split(/\s+/).every((word) => haystack.includes(word));
}
