import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import { lessons, modules, availableLessons, readyLessons } from '../curriculum/catalog';
import LearningVersion from '../components/education/LearningVersion';

export default function Home() {
  return (
    <Layout title="Академия 3D-графики" description="Изучайте компьютерную графику через Babylon.js">
      <main className="academy-shell">
        <section className="academy-hero">
          <div>
            <p className="academy-kicker">3D ENGINEERING / LEARNING LAB</p>
            <h1>Понимать 3D.<br />Не просто использовать API.</h1>
            <p className="academy-intro">Интерактивная академия для веб-разработчиков: от первой сцены до графического конвейера и устройства GPU.</p>
            <LearningVersion levelId="beginner" />
            <div className="academy-actions">
              <Link className="button button--primary button--lg" to="/beginner/">Программа Beginner</Link>
              <Link className="button button--outline button--secondary button--lg" to="/roadmap/">Все уровни</Link>
            </div>
            <p><Link to="/labs/transform/">Попробовать Transform Studio →</Link></p>
            <p className="academy-note">{availableLessons.length} из {lessons.length} уроков доступны для чтения. {readyLessons.length===lessons.length?'Первый уровень готов.':'Материалы проходят проверку перед релизом.'}</p>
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
            <figcaption>Схема, не рендер Babylon.js. В уроках уже доступны интерактивные эксперименты на Babylon.js.</figcaption>
          </figure>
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
          <section className="academy-capstone"><p className="academy-kicker">CAPSTONE / LUNAR OUTPOST</p><h2>Постройте собственную лунную станцию</h2><p>Beginner: {modules.length} модулей, от первой сцены до самостоятельного TypeScript-приложения. Итоговый проект объединяет геометрию, камеру, свет, материалы и управление ресурсами.</p><Link className="button button--primary" to="/learn/beginner/beginner-final-project-brief/">Посмотреть итоговый проект</Link></section>
        </section>
      </main>
    </Layout>
  );
}
