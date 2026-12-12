import type { Lesson } from './core.mjs';
export function normalizeSearch(value: string): string;
export function matchesLesson(lesson: Pick<Lesson, 'id' | 'title' | 'outcomes'>, query: string, moduleTitle: string, content?: string): boolean;
export function extractLessonText(source: string): string;
export function readSearchIndex(data: unknown): Record<string, string>;
export function courseSearchPath(courseId: string): string;
export function readCourseSearchIndex(data: unknown, courseId: string): Record<string, string>;
