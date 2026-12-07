import {useEffect,useMemo,useState} from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import {highlightParts,parseProjectIndex,queryTerms,searchProject,type ProjectSearchIndex} from '../../components/documentation/projectSearch';
import styles from './search.module.css';

function Highlight({value,terms}:{value:string;terms:string[]}){
 return <>{highlightParts(value,terms).map((part,i)=>part.match?<mark key={i}>{part.text}</mark>:<span key={i}>{part.text}</span>)}</>;
}
export default function ProjectSearchPage(){
 const indexUrl=useBaseUrl('/project-search.json');
 const [index,setIndex]=useState<ProjectSearchIndex|null>(null);
 const [query,setQuery]=useState('');
 const [error,setError]=useState(false);
 const [attempt,setAttempt]=useState(0);
 useEffect(()=>{
  const controller=new AbortController();
  fetch(indexUrl,{signal:controller.signal}).then(response=>{
   if(!response.ok)throw Error('Search index unavailable');return response.json();
  }).then(value=>{if(!controller.signal.aborted)setIndex(parseProjectIndex(value));})
    .catch(()=>{if(!controller.signal.aborted)setError(true);});
  return ()=>controller.abort();
 },[indexUrl,attempt]);
 const terms=useMemo(()=>queryTerms(query),[query]);
 const hits=useMemo(()=>index?searchProject(index.entries,query):[],[index,query]);
 return <Layout title="Поиск по проектной документации">
  <main className={styles.main}>
   <p><Link to="/docs/">← Документация проекта</Link> · <Link to="/beginner/">Поиск по урокам</Link></p>
   <h1>Поиск по проектной документации</h1>
   <p>Архитектура, правила, процессы, технические описания и история. Учебные уроки не входят в этот индекс.</p>
   <label htmlFor="project-query">Поиск по проектной документации</label>
   <input id="project-query" type="search" disabled={!index} value={query} maxLength={160} onChange={event=>setQuery(event.target.value)} placeholder="Например: LocalStorage, правила кода" className={styles.input}/>
   {index?.mode==='dev'&&<p className={styles.note}>Режим разработки: переходы к документам. Ссылки на разделы формируются при production build.</p>}
   {!index&&!error&&<p role="status">Загрузка индекса…</p>}
   {error&&<div role="alert">Не удалось загрузить индекс. <button className="button button--secondary button--sm" type="button" onClick={()=>{setError(false);setAttempt(n=>n+1);}}>Повторить</button></div>}
   {index&&<section aria-label="Результаты поиска">
    <p role="status">{!terms.length?'Введите запрос.':!hits.length?'Ничего не найдено.':hits.length===50?'Показаны первые 50 совпадений.':'Найдено: '+hits.length}</p>
    <ul className={styles.results}>
     {hits.map(hit=><li key={hit.url+'#'+hit.anchor}>
      <Link to={'/'+hit.url+(hit.anchor?'#'+encodeURIComponent(hit.anchor):'')}><strong><Highlight value={hit.title} terms={terms}/></strong>{hit.heading&&<span className={styles.heading}> — <Highlight value={hit.heading} terms={terms}/></span>}</Link>
      <p className={styles.path}>{hit.url}</p>
      <p><Highlight value={hit.excerpt} terms={terms}/></p>
     </li>)}
    </ul>
   </section>}
  </main>
 </Layout>;
}
