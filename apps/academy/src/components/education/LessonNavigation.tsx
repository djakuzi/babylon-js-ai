import Link from '@docusaurus/Link';
import { academy, byId, lessonUrl } from '../../curriculum/catalog';

export default function LessonNavigation({ id }: { id: string }) {
  const lesson = byId.get(id);
  const level = lesson && academy.levels.get(lesson.level);
  if (!level) return null;
  const index = level.availableLessons.findIndex(l => l.id === id);
  if (index < 0) return null;
  const previous = level.availableLessons[index - 1], next = level.availableLessons[index + 1];
  return <nav className="academy-lesson-nav" aria-label="Последовательность курса">
    <p className="academy-kicker">{level.title.toUpperCase()} / {level.lessons.findIndex(l => l.id === id) + 1} ИЗ {level.lessons.length}</p>
    <div className="academy-lesson-nav-grid">
      {previous ? <Link to={lessonUrl(previous.id)}><small>← Предыдущий урок</small><strong>{previous.title}</strong></Link> : <Link to={'/courses/babylon/' + level.id + '/'}><small>Учебная программа</small><strong>Все модули</strong></Link>}
      {next ? <Link to={lessonUrl(next.id)}><small>Следующий урок →</small><strong>{next.title}</strong></Link> : <Link to="/courses/babylon/roadmap/"><small>После {level.title} →</small><strong>Дорожная карта</strong></Link>}
    </div>
  </nav>;
}
