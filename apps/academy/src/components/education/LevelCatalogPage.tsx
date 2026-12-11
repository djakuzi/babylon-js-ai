import { useEffect, useState } from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { academy, byId, lessonUrl, matchesLesson } from '../../curriculum/catalog';
import type { LevelCatalog as LevelData } from '../../../../../curriculum/core.mjs';
import { labels } from '../../curriculum/progress';
import { learningResume } from '../../curriculum/learningResume';
import { useProgress } from '../../curriculum/useProgress';
import LearningVersion from './LearningVersion';
import { summarizeProgress } from '../../curriculum/sidebarProgress';
import { matchesProgressFilter, moduleIsOpen } from '../../curriculum/catalogDisplay';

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
  const [unfinishedOnly, setUnfinishedOnly] = useState(false);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [filteredExpanded, setFilteredExpanded] = useState<Record<string, boolean>>({});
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
  const { applied, next } = learningResume(readyLessons, progress);
  const filtering = Boolean(query.trim()) || availableOnly || unfinishedOnly;
  const defaultModule = next?.module ?? modules[0]?.id;
  const overrides = filtering ? filteredExpanded : expanded;
  const setOverrides = filtering ? setFilteredExpanded : setExpanded;
  const filtered = modules.map((module) => ({
    ...module,
    lessons: module.lessons.filter((lesson) =>
      (!availableOnly || lesson.status !== 'planned') && matchesProgressFilter(lesson, progress, unfinishedOnly) && matchesLesson(lesson, query, module.title, fullText ? index?.[lesson.id] : undefined),
    ),
  })).filter((module) => module.lessons.length > 0);
  const setAll = (open: boolean) => setOverrides(previous => ({...previous, ...Object.fromEntries(filtered.map(module => [module.id,open]))}));
  return (
    <Layout title={"Babylon.js — " + level.title} description={level.description + ": учебная программа Babylon.js, поиск, предварительные знания и прогресс"}>
      <main className="academy-shell academy-catalog">
        <p className="academy-kicker">LEVEL {String(order).padStart(2, "0")} / {level.id === "beginner" ? "FOUNDATION" : level.title.toUpperCase()}</p>
        <h1>{level.title}</h1>
        <LearningVersion levelId={level.id} />
        <p className="academy-intro">{level.id === 'beginner' ? 'Базовый курс Babylon.js: создавайте сцены на TypeScript, изучайте пространство, геометрию, камеры, освещение и материалы. Итог — собственное 3D-приложение Lunar Outpost.' : level.description}</p>
        {level.id === 'beginner' && <p className="academy-note">Перед началом: знание JavaScript и TypeScript. Опыт 3D и Babylon.js не требуется.</p>}
        <div className="academy-stat-grid academy-catalog-stats">
          <div><strong>{modules.length}</strong><span>модулей</span></div>
          <div><strong>{availableLessons.length}</strong><span>доступных уроков</span></div>
          <div><strong>{loaded ? applied : '—'}/{readyLessons.length}</strong><span>самостоятельных задач отмечено</span></div>
        </div>
        {readyLessons.length<lessons.length&&<p className="academy-note">Проверено и доступно для учёта прогресса: {readyLessons.length}/{lessons.length}. Остальные материалы открыты для чтения в статусе «На проверке».</p>}
        <progress className="academy-progress" max={Math.max(1, readyLessons.length)} value={applied} aria-label={"Практический прогресс " + level.title} />
        <p className="academy-note" aria-live="polite">{!loaded ? 'Загрузка прогресса…' : next ? 'Продолжите с первого доступного урока без отметки о практике.' : readyLessons.length === 0 ? 'Материалы со статусом «На проверке» можно открыть; прогресс доступен после завершения проверки.' : readyLessons.length===lessons.length?'Все уроки отмечены как применённые.':'Все проверенные уроки отмечены как применённые; остальные ещё проходят приёмку.'}</p>
        {next && <div className="academy-catalog-resume"><div><p className="academy-kicker">СЛЕДУЮЩИЙ ШАГ</p><h2>{next.title}</h2><p>{next.outcomes.join('; ')}</p></div><Link className="button button--primary" to={lessonUrl(next.id)}>Продолжить обучение</Link></div>}
        {!storageAvailable && <p role="status">Локальное хранилище недоступно.</p>}
        <div className="academy-filter">
          <label htmlFor="lesson-search">Поиск по программе</label>
          <input id="lesson-search" type="search" value={query} onChange={(event) => {setQuery(event.target.value);setFilteredExpanded({});}} placeholder="Vector3, камеры, освещение…" />
          <label className="academy-check"><input type="checkbox" checked={availableOnly} onChange={(event) => {setAvailableOnly(event.target.checked);setFilteredExpanded({});}} /> Только доступные уроки</label>
          <label className="academy-check"><input type="checkbox" checked={fullText} onChange={(event)=>{setSearchError(false);setFullText(event.target.checked);}} /> Искать в содержимом уроков и примерах кода</label>
          <label className="academy-check"><input type="checkbox" checked={unfinishedOnly} disabled={!loaded} onChange={(event)=>{setUnfinishedOnly(event.target.checked);setFilteredExpanded({});}} /> Только незавершённые самостоятельные задачи</label>
          {fullText&&!index&&<small role="status">{searchError?'Индекс не загрузился. Поиск по названиям остаётся доступным; выключите и включите расширенный поиск для повтора.':'Загрузка индекса…'}</small>}
          {fullText&&index&&<small>Поиск по тексту активен.</small>}
          <small role="status">Найдено тем: {filtered.reduce((sum, module) => sum + module.lessons.length, 0)}</small>
          <div className="academy-catalog-actions"><button type="button" className="button button--secondary button--outline button--sm" disabled={!filtered.length} onClick={()=>setAll(true)}>Раскрыть все модули</button><button type="button" className="button button--secondary button--outline button--sm" disabled={!filtered.length} onClick={()=>setAll(false)}>Свернуть все модули</button>{filtering && <button type="button" className="button button--secondary button--outline button--sm" onClick={()=>{setQuery('');setAvailableOnly(false);setUnfinishedOnly(false);setFilteredExpanded({});}}>Сбросить фильтры</button>}</div>
        </div>
        {filtered.length === 0 && <p>Нет подходящих уроков. Измените запрос или фильтр.</p>}
        <div className="academy-module-list">
          {filtered.map((module) => {
            const original = modules.find(item => item.id === module.id)!;
            const counts = summarizeProgress(original.lessons, progress);
            const open = moduleIsOpen(module.id, defaultModule, filtering, overrides);
            const panelId = 'module-lessons-' + module.id;
            return (
            <section key={module.id} className="academy-module" data-module-id={module.id} data-applied={loaded ? counts.applied : undefined} aria-labelledby={'module-' + module.id}>
              <h2 id={'module-' + module.id}>
                <button type="button" className="academy-module-toggle" aria-expanded={open} aria-controls={panelId} onClick={()=>setOverrides(previous=>({...previous,[module.id]:!open}))}>
                  <span className="academy-module-number">{String(modules.findIndex(item => item.id === module.id) + 1).padStart(2, '0')}</span>
                  <span className="academy-module-title">{module.title}<small>{original.lessons.length} уроков{filtering ? ' · найдено '+module.lessons.length : ''}</small></span>
                  <span className="academy-module-count">{loaded ? counts.applied : '—'}/{counts.ready}<small>задач</small></span>
                  <span className="academy-module-chevron" aria-hidden="true"/>
                </button>
              </h2>
              {counts.ready > 0 && <progress className="academy-module-progress" max={counts.ready} value={counts.applied} aria-label={'Практический прогресс: '+module.title}/>}
              <ol id={panelId} hidden={!open}>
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
            );
          })}
        </div>
      </main>
    </Layout>
  );
}
