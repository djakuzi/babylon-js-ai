import { courseRoute } from '../../../../courses/course-core.mjs';
import { readCourseSnapshot } from '../../../../packages/learning-core/snapshot.mjs';
import { courseSearchPath } from '../../../../packages/learning-core/search.mjs';
import { createCourseRoutes } from './courseRoutes.ts';
import { catalogPresentation, type CourseCopy } from './catalogPresentation.ts';
import type { AcademyCatalog, LevelDescriptor } from '../../../../packages/learning-core/core.mjs';
import type { LessonRoutes } from '../../../../packages/learning-core/navigation.mjs';

export type LearningVersionData = {
  technology: string; version: string; language: string; languageVersion: string;
  href: string; verified: boolean; legacyAttributes?: Record<`data-${string}`, string>;
};

type CourseMetadata = {id: string; title: string; technology: {name: string; language: string}};
type VersionPolicy = {version: string; languageVersion: string; verifiedLevels: readonly string[]; hasEvidence: boolean; legacyAttributes?: Record<`data-${string}`, string>};
export type CourseContext = {
  id: string; title: string; catalog: AcademyCatalog; routes: LessonRoutes; searchPath: string;
  lessonPaths: ReadonlySet<string>;
  presentation: (level: LevelDescriptor) => ReturnType<typeof catalogPresentation>;
  version: (levelId?: string) => LearningVersionData;
};

export function createCourseContext(course: CourseMetadata, snapshot: unknown, copy: CourseCopy, policy: VersionPolicy): CourseContext {
  const root=courseRoute(course.id);
  const catalog=readCourseSnapshot(snapshot,course.id);
  const verifiedLevels=new Set(policy.verifiedLevels);
  const routes=createCourseRoutes(course.id);
  const lessonPaths=new Set([...catalog.levels.values()].filter(level=>level.status==='available').flatMap(level=>level.availableLessons.map(routes.lesson)));
  return {
    id:course.id,title:course.title,catalog,routes,lessonPaths,searchPath:courseSearchPath(course.id),
    presentation:level=>catalogPresentation(course.title,level,copy),
    version:levelId=>({
      technology:course.technology.name,version:policy.version,language:course.technology.language,
      languageVersion:policy.languageVersion,href:root+'versions/',
      verified:levelId===undefined?policy.hasEvidence:verifiedLevels.has(levelId),
      legacyAttributes:policy.legacyAttributes,
    }),
  };
}

// A platform page must explicitly opt in to a course. Unknown routes never
// fall back to another course's curriculum.
export function routeCourseId(pathname: string, baseUrl: string, homeCourseId?: string): string | null {
  const base=baseUrl.endsWith('/')?baseUrl:baseUrl+'/';
  if(pathname===base||pathname===base.slice(0,-1))return homeCourseId??null;
  if(!pathname.startsWith(base))return null;
  const match=/^courses\/([a-z0-9]+(?:-[a-z0-9]+)*)(?:\/|$)/.exec(pathname.slice(base.length));
  return match?.[1]??null;
}
