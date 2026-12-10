import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import { academy } from '../curriculum/catalog';
import { useProgress } from '../curriculum/useProgress';
import { learningResume } from '../curriculum/learningResume';
import profile from '../curriculum/roadmap-profile.json';

const levels = Array.from(academy.levels.values());

export default function Roadmap() {
 const { progress, loaded, storageAvailable } = useProgress();
 const available = levels.filter(level=>level.status==='available').length;
 return (
  <Layout title="Дорожная карта" description="Последовательность компетенций от Beginner до Boss">
   <main className="academy-shell academy-roadmap">
    <p className="academy-kicker">CURRICULUM / {String(levels.length).padStart(2,'0')} LEVELS</p>
    <h1>Дорожная карта</h1>
    <p className="academy-intro">От первой сцены до устройства графического движка. Уровни обозначают владение 3D-графикой, а не должностной грейд.</p>
    <p className="academy-note">Доступно уровней: {available}/{levels.length}. Будущие компетенции и проекты — план, а не готовые уроки.</p>
    <ol className="academy-levels academy-roadmap-track">
     {levels.map((level,index)=>{
      const detail=profile[level.id as keyof typeof profile];
      if(!detail)throw Error('Missing roadmap profile: '+level.id);
      const resume=learningResume(level.readyLessons,progress);
      const open=level.status==='available';
      const previous=levels[index-1];
      return <li key={level.id} data-level-id={level.id} data-level-status={level.status}>
       <div className="academy-roadmap-node" aria-hidden="true">{String(index+1).padStart(2,'0')}</div>
       <div className="academy-roadmap-card">
        <div className="academy-roadmap-heading"><div><p className="academy-kicker">LEVEL {String(index+1).padStart(2,'0')}</p><h2>{level.title}</h2></div><span className="academy-roadmap-status">{open?'Доступен':'Запланирован'}</span></div>
        <p>{level.description}</p>
        <div className="academy-roadmap-details">
         <section><h3>Перед началом</h3><p>{detail.entry}</p><p className="academy-note">{previous?'Рекомендуемый предыдущий уровень: '+previous.title:'Первый уровень'}</p></section>
         <section><h3>Ключевые навыки</h3><div className="academy-roadmap-skills">{detail.skills.map(skill=><span key={skill}>{skill}</span>)}</div></section>
         <section className="academy-roadmap-project"><h3>{open?'Итоговый проект':'Планируемый проект'}</h3><strong>{detail.project}</strong><p>{detail.result}</p></section>
        </div>
        {open ? <div className="academy-roadmap-progress"><p className="academy-note">{level.modules.length} модулей · {level.availableLessons.length} доступных уроков</p><p data-loaded={loaded}>{loaded?resume.applied:'—'}/{resume.total} самостоятельных задач отмечено</p><progress className="academy-progress" max={Math.max(1,resume.total)} value={resume.applied} aria-label={'Практический прогресс '+level.title}/><Link className="button button--primary" to={'/'+level.id+'/'}>Открыть программу</Link></div> : <p className="academy-roadmap-planned">Программа ещё не опубликована. Состав и границы тем будут уточнены перед реализацией.</p>}
       </div>
      </li>;
     })}
    </ol>
    {!storageAvailable&&<p role="status">Локальное хранилище недоступно; прогресс может не сохраниться после перезагрузки.</p>}
    <p className="academy-note">Отметки прогресса — самооценка самостоятельной практики, не сертификация компетенций и не блокировка перехода.</p>
   </main>
  </Layout>
 );
}
