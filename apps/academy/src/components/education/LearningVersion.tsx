import versions from '../../../../../courses/babylon/learning-versions.json';
import course from '../../../../../courses/babylon/course.json';
import { courseRoute } from '../../../../../courses/course-core.mjs';
import { LearningVersionView } from './LearningVersionView';

export default function LearningVersion({ levelId }: { levelId?: string }) {
  const evidence = versions.history.find(entry => entry.babylon === versions.babylon && (!levelId || entry.levels.includes(levelId)));
  return <LearningVersionView technology={course.technology.name} version={versions.babylon}
    language={course.technology.language} languageVersion={versions.typescript}
    href={courseRoute(course.id)+'versions/'} verified={Boolean(evidence)}
    legacyAttributes={{'data-babylon-version':versions.babylon}} />;
}
