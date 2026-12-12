import type { AcademyCatalog, Lesson, LevelCatalog, Module } from './core.mjs';
export type LessonContext = { lesson: Lesson; level: LevelCatalog; module: Module; moduleIndex: number; index: number; withinModule: number; prerequisites: {id: string; lesson: Lesson | undefined}[] };
export type LessonRoutes = {lesson: (lesson: Lesson) => string; level: (id: string) => string; roadmap: string};
export type NavigationTarget = {lesson: Lesson | null; href: string};
export function lessonContext(catalog: AcademyCatalog,id: string): LessonContext | null;
export function lessonNavigation(catalog: AcademyCatalog,id: string,routes: LessonRoutes): {level: LevelCatalog; index: number; previous: NavigationTarget; next: NavigationTarget} | null;
