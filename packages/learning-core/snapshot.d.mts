import type { AcademyCatalog, Manifest, Registry } from './core.mjs';
export type CourseSnapshot = {schemaVersion: 1; courseId: string; manifest: Manifest; registries: Registry[]};
export function courseSnapshotFile(courseId: string): string;
export function readCourseSnapshot(data: unknown, courseId: string): AcademyCatalog;
export function createCourseSnapshot(courseId: string, curriculum: {manifest: Manifest; registries: Registry[]}): CourseSnapshot;
