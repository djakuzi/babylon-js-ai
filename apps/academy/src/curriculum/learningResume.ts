import { isApplied, type Progress } from './progress.ts';

type ReadyLesson = { id: string };
export function learningResume<T extends ReadyLesson>(ready: readonly T[], progress: Progress) {
  const applied = ready.filter(lesson=>isApplied(progress[lesson.id])).length;
  return { applied, total:ready.length, next:ready.find(lesson=>!isApplied(progress[lesson.id])), started:ready.some(lesson=>Boolean(progress[lesson.id])) };
}
