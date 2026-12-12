import { useCourseContext } from '../../curriculum/useCourseContext';
import { LearningVersionView } from './LearningVersionView';

export default function LearningVersion({ levelId }: { levelId?: string }) {
  const course=useCourseContext();
  return <LearningVersionView {...course.version(levelId)} />;
}
