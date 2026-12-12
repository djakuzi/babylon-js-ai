export type Lesson = {
  id: string;
  level: string;
  module: string;
  title: string;
  prerequisites: string[];
  outcomes: string[];
  status: string;
};
export type Module = { id: string; title: string; lessons: Lesson[] };
export type Registry = { schemaVersion: number; level: string; modules: Module[] };
export type LevelDescriptor = { id: string; title: string; description: string; status: string };
export type Manifest = { schemaVersion: number; levels: LevelDescriptor[] };
export type LevelCatalog = LevelDescriptor & {
  modules: Module[];
  lessons: Lesson[];
  availableLessons: Lesson[];
  readyLessons: Lesson[];
};
export type AcademyCatalog = {
  levels: Map<string, LevelCatalog>;
  lessons: Lesson[];
  byId: Map<string, Lesson>;
  readyIds: Set<string>;
};
export function lessonSlug(lesson: Lesson): string;
export function lessonRoute(lesson: Lesson): string;
export function lessonSource(lesson: Lesson): string;
export function validateAcademy(manifest: unknown, registries: unknown): string[];
export function createCatalog(manifest: Manifest, registries: Registry[]): AcademyCatalog;
