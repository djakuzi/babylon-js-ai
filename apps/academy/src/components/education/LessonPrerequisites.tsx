import Link from '@docusaurus/Link';
import { academy, byId, lessonUrl } from '../../curriculum/catalog';
import LearningVersion from './LearningVersion';

export default function LessonPrerequisites({ id }: { id: string }) {
  const lesson = byId.get(id);
  const level = lesson && academy.levels.get(lesson.level);
  const moduleIndex = level?.modules.findIndex(module => module.id === lesson?.module) ?? -1;
  const module = level?.modules[moduleIndex];
  if (!lesson || !level || !module) return null;
  const index = level.lessons.findIndex(item => item.id === id) + 1;
  const withinModule = module.lessons.findIndex(item => item.id === id) + 1;
  return (
    <section className="academy-prerequisites" aria-label="Результаты и зависимости">
      <div className="academy-lesson-context" data-lesson-id={id} data-module-index={moduleIndex + 1} data-lesson-index={index} data-lesson-total={level.lessons.length}>
        <p className="academy-kicker">{level.title.toUpperCase()} / {String(moduleIndex+1).padStart(2,'0')} · {module.title}</p>
        <p className="academy-lesson-position">Урок {index} из {level.lessons.length} <span>· Тема {withinModule} из {module.lessons.length} в модуле</span></p>
      </div>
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
