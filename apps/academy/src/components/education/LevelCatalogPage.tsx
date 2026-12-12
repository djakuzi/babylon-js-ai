import { academy, learningRoutes } from '../../curriculum/catalog';
import { useProgress } from '../../curriculum/useProgress';
import { catalogPresentation } from '../../curriculum/catalogPresentation';
import course from '../../../../../courses/babylon/course.json';
import presentation from '../../../../../courses/babylon/presentation.json';
import LearningVersion from './LearningVersion';
import { LevelCatalogView } from './LevelCatalogView';
import { courseSearchPath } from '../../../../../packages/learning-core/search.mjs';

export default function LevelCatalogPage({ levelId }: { levelId: string }) {
  const level = academy.levels.get(levelId);
  const { progress, loaded, storageAvailable } = useProgress();
  if (!level || level.status !== 'available') throw Error('Unavailable level: ' + levelId);
  return <LevelCatalogView courseId={course.id} catalog={academy} level={level} routes={learningRoutes}
    presentation={catalogPresentation(course.title,level,presentation)} version={<LearningVersion levelId={level.id} />}
    searchPath={courseSearchPath(course.id)} progress={progress} loaded={loaded} storageAvailable={storageAvailable} />;
}
