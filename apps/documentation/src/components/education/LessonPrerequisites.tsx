import Link from '@docusaurus/Link';
import { byId, lessonUrl } from '../../curriculum/catalog';
import LearningVersion from './LearningVersion';

export default function LessonPrerequisites({ id }: { id: string }) {
  const lesson = byId.get(id);
  if (!lesson) return null;
  return (
    <section className="academy-prerequisites" aria-label="Результаты и зависимости">
      <LearningVersion levelId={lesson.level} />
      <h2>Результат обучения</h2>
      <ul>{lesson.outcomes.map((outcome) => <li key={outcome}>{outcome}</li>)}</ul>
      {lesson.prerequisites.length > 0 && <>
        <h3>Перед этим уроком</h3>
        <ul>{lesson.prerequisites.map((dependency) => {
          const previous = byId.get(dependency);
          return <li key={dependency}>{previous && previous.status !== 'planned'
            ? <Link to={lessonUrl(dependency)}>{previous.title}</Link>
            : previous?.title ?? dependency}</li>;
        })}</ul>
      </>}
    </section>
  );
}
