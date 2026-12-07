import { useState } from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import { lessons, modules, availableLessons, readyLessons, byId, lessonUrl, matchesLesson } from '../curriculum/catalog';
import { isApplied, labels } from '../curriculum/progress';
import { useProgress } from '../curriculum/useProgress';

export default function Beginner() {
  const [query, setQuery] = useState('');
  const [availableOnly, setAvailableOnly] = useState(false);
  const { progress, loaded, storageAvailable } = useProgress();
  const applied = readyLessons.filter((lesson) => isApplied(progress[lesson.id])).length;
  const next = readyLessons.find((lesson) => !isApplied(progress[lesson.id]));
  const filtered = modules.map((module) => ({
    ...module,
    lessons: module.lessons.filter((lesson) =>
      (!availableOnly || lesson.status !== 'planned') && matchesLesson(lesson, query, module.title),
    ),
  })).filter((module) => module.lessons.length > 0);
  return (
    <Layout title="Beginner — учебная программа" description="Основы компьютерной 3D-графики: программа, поиск, зависимости и прогресс">
      <main className="academy-shell academy-catalog">
        <p className="academy-kicker">LEVEL 01 / FOUNDATION</p>
        <h1>Beginner</h1>
        <p className="academy-intro">Научитесь создавать сцены, понимать пространство и диагностировать ошибки. Не требуется опыт 3D, но требуется знание JavaScript и TypeScript.</p>
        <div className="academy-stat-grid">
          <div><strong>{modules.length}</strong><span>модулей</span></div>
          <div><strong>{availableLessons.length}/{lessons.length}</strong><span>уроков доступны, включая проверку</span></div>
          <div><strong>{loaded ? applied : '—'}/{lessons.length}</strong><span>применено на практике</span></div>
        </div>
        <progress className="academy-progress" max={lessons.length} value={applied} aria-label="Практический прогресс Beginner" />
        <p className="academy-note" aria-live="polite">{!loaded ? 'Загрузка прогресса…' : next ? 'Продолжите с первого доступного урока без отметки о практике.' : readyLessons.length === 0 ? 'Материалы со статусом «На проверке» можно открыть; прогресс доступен после завершения проверки.' : 'Все доступные уроки отмечены как применённые.'}</p>
        {next && <Link className="button button--primary" to={lessonUrl(next.id)}>Продолжить: {next.title}</Link>}
        {!storageAvailable && <p role="status">Локальное хранилище недоступно.</p>}
        <div className="academy-filter">
          <label htmlFor="lesson-search">Поиск по программе</label>
          <input id="lesson-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Vector3, камеры, освещение…" />
          <label className="academy-check"><input type="checkbox" checked={availableOnly} onChange={(event) => setAvailableOnly(event.target.checked)} /> Только доступные уроки</label>
          <small role="status">Найдено тем: {filtered.reduce((sum, module) => sum + module.lessons.length, 0)}</small>
        </div>
        {filtered.length === 0 && <p>Нет подходящих уроков. Измените запрос или фильтр.</p>}
        <div className="academy-module-list">
          {filtered.map((module) => (
            <section key={module.id} className="academy-module" aria-labelledby={'module-' + module.id}>
              <h2 id={'module-' + module.id}><span className="academy-kicker">{String(modules.findIndex((item) => item.id === module.id) + 1).padStart(2, '0')} / </span>{module.title}</h2>
              <ol>
                {module.lessons.map((lesson) => (
                  <li key={lesson.id}>
                    <div className="academy-lesson-heading">
                      {lesson.status !== 'planned' ? <Link to={lessonUrl(lesson.id)}>{lesson.title}</Link> : <strong>{lesson.title}</strong>}
                      <small className="academy-status">{lesson.status === 'review' ? 'На проверке' : lesson.status !== 'ready' ? 'План' : progress[lesson.id] ? labels[progress[lesson.id] ?? 'studied'] : 'Доступен'}</small>
                    </div>
                    <p>{lesson.outcomes.join('; ')}</p>
                    {lesson.prerequisites.length > 0 && <details><summary>Предварительные знания ({lesson.prerequisites.length})</summary><ul>
                      {lesson.prerequisites.map((id) => {
                        const dependency = byId.get(id);
                        return <li key={id}>{dependency && dependency.status !== 'planned' ? <Link to={lessonUrl(id)}>{dependency.title}</Link> : dependency?.title ?? id}</li>;
                      })}
                    </ul></details>}
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>
      </main>
    </Layout>
  );
}
