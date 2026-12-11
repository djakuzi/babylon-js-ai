import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import { modules, availableLessons, readyLessons, lessonUrl } from '../curriculum/catalog';
import { useProgress } from '../curriculum/useProgress';
import { learningResume } from '../curriculum/learningResume';
import OutpostPreview from '../components/education/OutpostPreview';
import LearningVersion from '../components/education/LearningVersion';
import InstallApplication from '../components/education/InstallApplication';

export default function Home() {
  const {progress,loaded,storageAvailable}=useProgress();
  const resume=learningResume(readyLessons,progress);
  return (
    <Layout title="Интерактивный курс Babylon.js" description="Изучайте Babylon.js на TypeScript: 3D-сцены, геометрия, камеры, освещение, материалы, интерактивные лаборатории и самостоятельный проект Beginner.">
      <main className="academy-shell academy-home">
        <section className="academy-hero">
          <div>
            <p className="academy-kicker">BABYLON.JS / BEGINNER</p>
            <h1>Изучайте Babylon.js.<br />Понимайте, как работает 3D.</h1>
            <p className="academy-intro">Практический курс для веб-разработчиков: создавайте 3D-сцены на TypeScript, исследуйте принципы графики и разработайте собственное приложение Babylon.js.</p>
            <LearningVersion levelId="beginner" />
            <div className="academy-actions">
              <Link className="button button--primary button--lg" to="/beginner/">Программа Beginner</Link>
              <Link className="button button--outline button--secondary button--lg" to="/roadmap/">Все уровни</Link>
            </div>
            <p className="academy-note">Перед началом: знание JavaScript и TypeScript. Опыт работы с 3D и Babylon.js не требуется.</p>
          </div>
          <figure className="academy-hero-art">
            <svg viewBox="0 0 400 320" role="img" aria-labelledby="hero-title">
              <title id="hero-title">Изометрическая схема объекта, координатных осей и геометрической сетки</title>
              <defs><pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#718aa0" strokeOpacity=".16" /></pattern></defs>
              <rect width="400" height="320" rx="16" fill="#111e2a" /><rect width="400" height="320" rx="16" fill="url(#grid)" />
              <g fill="none" stroke="#526d80" strokeWidth="1.2"><path d="M36 232L206 147L364 226L194 311Z" /><path d="M70 215L228 294M104 198L262 277M138 181L296 260M172 164L330 243M68 248L238 163M99 264L269 179M131 280L301 195M162 295L332 211" /></g>
              <g fill="none" strokeWidth="2"><path d="M194 230V42" stroke="#6cd9b4" /><path d="M194 230L355 281" stroke="#f59b83" /><path d="M194 230L42 280" stroke="#8bbaf5" /></g>
              <g fontSize="12" fontFamily="monospace" fontWeight="bold"><text x="202" y="46" fill="#6cd9b4">Y</text><text x="357" y="287" fill="#f59b83">X</text><text x="29" y="291" fill="#8bbaf5">Z</text></g>
              <g stroke="#a9e5d6" strokeWidth="1.4" strokeLinejoin="round"><path d="M112 103L205 57L288 100L195 148Z" fill="#a9e5d6" /><path d="M112 103L195 148V245L112 199Z" fill="#327c78" /><path d="M195 148L288 100V196L195 245Z" fill="#255358" /><path d="M112 103L288 196M195 148L205 57M112 199L195 148" fill="none" stroke="#e0f6f1" strokeOpacity=".6" strokeDasharray="4 4" /></g>
              <g fill="#e0f6f1">{[[112,103],[205,57],[288,100],[195,148],[112,199],[195,245],[288,196]].map(([x,y],i) => <circle key={i} cx={x} cy={y} r="3" />)}</g>
              <text x="18" y="26" fill="#b9c9d6" fontSize="10" fontFamily="monospace">OBJECT / WORLD SPACE</text>
            </svg>
            <figcaption>Схема, не рендер Babylon.js. В интерактивных лабораториях вы управляете настоящими сценами Babylon.js.</figcaption>
          </figure>
        </section>
        <section className="academy-home-overview" aria-label="Учебная программа">
          <div className="academy-home-facts">
            <div><strong>{modules.length}</strong><span>модулей Beginner</span></div>
            <div><strong>{availableLessons.length}</strong><span>доступных уроков</span></div>
            <div><strong>{readyLessons.length}</strong><span>уроков с учётом прогресса</span></div>
          </div>
          <div className="academy-home-resume" data-loaded={loaded}>
            <p className="academy-kicker">ВАШЕ ОБУЧЕНИЕ</p>
            <h2>{!loaded?'Начните с основ':resume.next?resume.started?'Продолжите обучение':'Начните с первого урока':resume.total?'Самостоятельные задачи отмечены':'Материалы на проверке'}</h2>
            <p>{!loaded?'Локальный прогресс загружается в браузере.':resume.next?resume.next.title:resume.total?'Повторите темы или проверьте итоговый проект по рубрике.':'Проверенные задания появятся после приёмки.'}</p>
            <p className="academy-note" aria-live="polite">{loaded?resume.applied:'—'}/{resume.total} самостоятельных задач отмечено</p>
            <progress className="academy-progress" max={Math.max(1,resume.total)} value={resume.applied} aria-label="Практический прогресс Beginner"/>
            <Link className="button button--primary" to={loaded&&resume.next?lessonUrl(resume.next.id):'/beginner/'}>{loaded&&resume.next?(resume.started?'Продолжить обучение':'Начать обучение'):'Открыть программу'}</Link>
            {!storageAvailable&&<p role="status">Локальное хранилище недоступно; прогресс может не сохраниться после перезагрузки.</p>}
          </div>
        </section>
        <InstallApplication />
        <section className="academy-home-labs" aria-labelledby="home-labs">
          <p className="academy-kicker">LEARN BY EXPERIMENT</p>
          <h2 id="home-labs">Исследуйте принципы Babylon.js на практике</h2>
          <div className="academy-home-lab-grid">
            {[
              ['01','Учебная 2D-модель','Растеризация','Сравните непрерывную форму с дискретной сеткой пикселей.','beginner-introduction-graphics'],
              ['02','3D / WebGL','Scene Builder','Добавляйте Mesh и Light, исследуйте первую сцену Babylon.js.','beginner-getting-started-first-scene'],
              ['03','3D / WebGL','Transform Studio','Изменяйте позицию, поворот и масштаб объекта.',''],
            ].map(([n,kind,title,description,id])=><article key={n}><p className="academy-kicker">{n} / {kind}</p><h3>{title}</h3><p>{description}</p><Link to={id?lessonUrl(id):'/labs/transform/'}>{title==='Transform Studio'?'Попробовать Transform Studio →':'Открыть эксперимент →'}</Link></article>)}
          </div>
          <p className="academy-note">Главная страница не запускает WebGL. 3D-сцены включаются по вашему запросу в соответствующей лаборатории.</p>
        </section>
        <section className="academy-home-method">
          <p className="academy-kicker">LEARNING METHOD</p>
          <h2>От понимания к самостоятельной реализации</h2>
          <div className="academy-method-grid">
            {[
              ['01', 'Понять', 'Разобрать принцип работы и увидеть его на схеме.'],
              ['02', 'Исследовать', 'Изменить параметры и предсказать результат.'],
              ['03', 'Реализовать', 'Написать собственный TypeScript-код.'],
              ['04', 'Диагностировать', 'Найти причину ошибки и объяснить решение.'],
            ].map(([number,title,description]) => <article key={number}><span className="academy-kicker">{number}</span><h3>{title}</h3><p>{description}</p></article>)}
          </div>
          <section className="academy-capstone academy-home-capstone"><div><p className="academy-kicker">CAPSTONE / LUNAR OUTPOST</p><h2>Постройте собственную лунную станцию</h2><p>Итог Beginner — самостоятельное приложение Babylon.js на TypeScript: геометрия, камера, освещение, материалы и жизненный цикл сцены.</p><ul><li>Интерактивный просмотр, день и ночь, шлюз и wireframe.</li><li>Исходный код, production-сборка и доказательства результата.</li><li>Самооценка по критериям проекта, не автоматический сертификат.</li></ul><div className="academy-actions"><Link className="button button--primary" to={lessonUrl('beginner-final-project-brief')}>Посмотреть итоговый проект</Link><Link className="button button--secondary button--outline" to={lessonUrl('beginner-final-project-review')}>Критерии приёмки</Link></div></div><OutpostPreview/></section>
        </section>
      </main>
    </Layout>
  );
}
