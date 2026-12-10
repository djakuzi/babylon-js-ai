import { useEffect, useState } from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { academy, byId, lessonUrl, matchesLesson } from '../../curriculum/catalog';
import type { LevelCatalog as LevelData } from '../../../../../curriculum/core.mjs';
import { isApplied, labels } from '../../curriculum/progress';
import { useProgress } from '../../curriculum/useProgress';
import LearningVersion from './LearningVersion';

export default function LevelCatalogPage({ levelId }: { levelId: string }) {
  const level = academy.levels.get(levelId);
  if (!level || level.status !== 'available') throw Error('Unavailable level: ' + levelId);
  return <LevelCatalog key={levelId} level={level} />;
}

function LevelCatalog({ level }: { level: LevelData }) {
  const { modules, lessons, availableLessons, readyLessons } = level;
  const order = Array.from(academy.levels.keys()).indexOf(level.id) + 1;
  const [query, setQuery] = useState('');
  const [availableOnly, setAvailableOnly] = useState(false);
  const [fullText,setFullText]=useState(false);
  const [index,setIndex]=useState<Record<string,string>|null>(null);
  const [searchError,setSearchError]=useState(false);
  const indexUrl=useBaseUrl('/search-index.json');
  useEffect(()=>{
    if(!fullText||index)return;
    const controller=new AbortController();
    fetch(indexUrl,{signal:controller.signal}).then(response=>{
      if(!response.ok)throw Error('Search index unavailable');
      return response.json();
    }).then((data:unknown)=>{
      if(!data||typeof data!=='object'||!('version' in data)||data.version!==1||!('lessons' in data)||!data.lessons||typeof data.lessons!=='object'||Array.isArray(data.lessons)||Object.values(data.lessons).some(v=>typeof v!=='string'))throw Error('Invalid search index');
      if(!controller.signal.aborted){setIndex(data.lessons as Record<string,string>);setSearchError(false);}
    }).catch(()=>{if(!controller.signal.aborted)setSearchError(true);});
    return ()=>controller.abort();
  },[fullText,index,indexUrl]);
  const { progress, loaded, storageAvailable } = useProgress();
  const applied = readyLessons.filter((lesson) => isApplied(progress[lesson.id])).length;
  const next = readyLessons.find((lesson) => !isApplied(progress[lesson.id]));
  const filtered = modules.map((module) => ({
    ...module,
    lessons: module.lessons.filter((lesson) =>
      (!availableOnly || lesson.status !== 'planned') && matchesLesson(lesson, query, module.title, fullText ? index?.[lesson.id] : undefined),
    ),
  })).filter((module) => module.lessons.length > 0);
  return (
    <Layout title={level.title + " — учебная программа"} description={level.description + ": программа, поиск, зависимости и прогресс"}>
      <main className="academy-shell academy-catalog">
        <p className="academy-kicker">LEVEL {String(order).padStart(2, "0")} / {level.id === "beginner" ? "FOUNDATION" : level.title.toUpperCase()}</p>
        <h1>{level.title}</h1>
        <LearningVersion levelId={level.id} />
        <p className="academy-intro">{level.id === 'beginner' ? 'Научитесь создавать сцены, понимать пространство и диагностировать ошибки. Не требуется опыт 3D, но требуется знание JavaScript и TypeScript.' : level.description}</p>
        <div className="academy-stat-grid">
          <div><strong>{modules.length}</strong><span>модулей</span></div>
          <div><strong>{availableLessons.length}/{lessons.length}</strong><span>уроков доступны для чтения</span></div>
          <div><strong>{loaded ? applied : '—'}/{lessons.length}</strong><span>применено на практике</span></div>
        </div>
        {readyLessons.length<lessons.length&&<p className="academy-note">Проверено и доступно для учёта прогресса: {readyLessons.length}/{lessons.length}. Остальные материалы открыты для чтения в статусе «На проверке».</p>}
        <progress className="academy-progress" max={Math.max(1, lessons.length)} value={applied} aria-label={"Практический прогресс " + level.title} />
        <p className="academy-note" aria-live="polite">{!loaded ? 'Загрузка прогресса…' : next ? 'Продолжите с первого доступного урока без отметки о практике.' : readyLessons.length === 0 ? 'Материалы со статусом «На проверке» можно открыть; прогресс доступен после завершения проверки.' : readyLessons.length===lessons.length?'Все уроки отмечены как применённые.':'Все проверенные уроки отмечены как применённые; остальные ещё проходят приёмку.'}</p>
        {next && <Link className="button button--primary" to={lessonUrl(next.id)}>Продолжить: {next.title}</Link>}
        {!storageAvailable && <p role="status">Локальное хранилище недоступно.</p>}
        <div className="academy-filter">
          <label htmlFor="lesson-search">Поиск по программе</label>
          <input id="lesson-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Vector3, камеры, освещение…" />
          <label className="academy-check"><input type="checkbox" checked={availableOnly} onChange={(event) => setAvailableOnly(event.target.checked)} /> Только доступные уроки</label>
          <label className="academy-check"><input type="checkbox" checked={fullText} onChange={(event)=>{setSearchError(false);setFullText(event.target.checked);}} /> Искать в содержимом уроков и примерах кода</label>
          {fullText&&!index&&<small role="status">{searchError?'Индекс не загрузился. Поиск по названиям остаётся доступным; выключите и включите расширенный поиск для повтора.':'Загрузка индекса…'}</small>}
          {fullText&&index&&<small>Поиск по тексту активен.</small>}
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
