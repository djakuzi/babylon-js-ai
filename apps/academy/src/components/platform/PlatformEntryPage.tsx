import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';

import CourseDirectoryCards, { type CourseCard } from './CourseDirectoryCards';

type LevelCard = {
  id: string;
  title: string;
  description: string;
  status: 'available' | 'planned';
  modules: number;
  availableLessons: number;
  readyLessons: number;
  href: string | null;
};

type EntryPage =
  | { kind: 'directory'; courses: CourseCard[] }
  | { kind: 'course'; course: CourseCard; levels: LevelCard[]; learningHref: string; roadmapHref: string; versionsHref: string };

export default function PlatformEntryPage({ page }: { page: EntryPage }) {
  if (page.kind === 'directory') {
    return (
      <Layout title="Курсы 3D Academy" description="Каталог практических курсов по 3D-графике и разработке приложений">
        <main className="academy-shell academy-platform-directory">
          <p className="academy-kicker">3D ACADEMY / COURSES</p>
          <h1>Курсы</h1>
          <p className="academy-intro">Выберите направление обучения. У каждого курса собственная программа, уровни и практические задания.</p>
          <section className="academy-platform-section" aria-labelledby="directory-heading">
            <h2 id="directory-heading">Доступные направления</h2>
            <CourseDirectoryCards courses={page.courses}/>
          </section>
          <Link to="/">На главную</Link>
        </main>
      </Layout>
    );
  }
  const { course, levels } = page;
  const first = levels.find(level => level.href);
  return (
    <Layout title={'Курс ' + course.title} description={course.description}>
      <main className="academy-shell" data-course-id={course.id}>
        <Link to="/courses/">← Все курсы</Link>
        <p className="academy-kicker">3D ACADEMY / {course.title}</p>
        <h1>{course.title}</h1>
        <p className="academy-intro">{course.description}</p>
        <p>{course.technology.name} {course.technology.version} · {course.technology.language}</p>
        <div className="academy-home-facts">
          <div><strong>{course.levelCount}</strong><span>уровней программы</span></div>
          <div><strong>{course.availableLessons}</strong><span>доступных уроков</span></div>
          <div><strong>{course.readyLessons}</strong><span>проверенных уроков</span></div>
        </div>
        <div className="academy-actions">
          {first?.href && <Link className="button button--primary" to={first.href}>Программа {first.title}</Link>}
          <Link className="button button--outline button--secondary" to={page.learningHref}>Уроки</Link>
          <Link className="button button--outline button--secondary" to={page.versionsHref}>Версии</Link>
        </div>
        <h2>Уровни обучения</h2>
        <div className="academy-home-lab-grid">
          {levels.map(level => (
            <article key={level.id} data-level-id={level.id}>
              <h3>{level.title}</h3>
              <p>{level.description}</p>
              {level.href ? <>
                <p className="academy-note">{level.modules} модулей · {level.availableLessons} доступных уроков</p>
                <Link to={level.href}>Открыть уровень {level.title} →</Link>
              </> : <p className="academy-note">Запланирован</p>}
            </article>
          ))}
        </div>
        <Link to={page.roadmapHref}>Подробная дорожная карта курса →</Link>
      </main>
    </Layout>
  );
}
