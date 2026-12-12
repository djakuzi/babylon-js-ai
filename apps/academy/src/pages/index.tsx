import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import CourseDirectoryCards from '../components/platform/CourseDirectoryCards';
import InstallApplication from '../components/education/InstallApplication';
import directory from '../curriculum/generated/course-directory.json';

export default function Home(){
 return <Layout title="3D Academy" description="Практическое обучение 3D-графике и разработке интерактивных приложений для веб-разработчиков">
  <main className="academy-shell academy-platform-home">
   <section className="academy-platform-intro" aria-labelledby="platform-heading">
    <p className="academy-kicker">3D ACADEMY / LEARN BY EXPERIMENT</p>
    <h1 id="platform-heading">Понимайте, как работает 3D.</h1>
    <p className="academy-intro">Изучайте компьютерную графику через код, интерактивные эксперименты и самостоятельные проекты. Выберите курс и двигайтесь от основ к сложным системам.</p>
    <div className="academy-actions"><Link className="button button--primary button--lg" to="/courses/">Все курсы</Link><a className="button button--outline button--secondary button--lg" href="#available-courses">Выбрать направление</a></div>
    <div className="academy-stat-grid">
     <div><strong>{directory.courses.length}</strong><span>доступных курсов</span></div>
     <div><strong>{directory.courses.reduce((n,course)=>n+course.availableLessons,0)}</strong><span>доступных уроков</span></div>
     <div><strong>{directory.courses.reduce((n,course)=>n+course.readyLessons,0)}</strong><span>проверенных самостоятельных задач</span></div>
    </div>
   </section>
   <section className="academy-platform-section" aria-labelledby="available-courses">
    <p className="academy-kicker">LEARNING PATHS</p>
    <h2 id="available-courses">Доступные курсы</h2>
    <CourseDirectoryCards courses={directory.courses}/>
    <p className="academy-note">Программа, версии технологий и прогресс независимы для каждого курса. В каталоге отображаются только доступные направления.</p>
   </section>
   <InstallApplication/>
   <section className="academy-home-method" aria-labelledby="platform-method">
    <p className="academy-kicker">LEARNING METHOD</p>
    <h2 id="platform-method">От понимания к самостоятельной реализации</h2>
    <div className="academy-method-grid">
     {[
      ['01','Понять','Разобрать принцип работы и увидеть его на схеме.'],
      ['02','Исследовать','Изменять параметры и предсказывать результат.'],
      ['03','Реализовать','Написать собственный код и решить задачу.'],
      ['04','Диагностировать','Объяснить решение и проверить результат.'],
     ].map(([number,title,description])=><article key={number}><span className="academy-kicker">{number}</span><h3>{title}</h3><p>{description}</p></article>)}
    </div>
    <p className="academy-note">Прогресс — локальная самооценка, а не сертификат. Установка приложения и офлайн-загрузка необязательны.</p>
   </section>
  </main>
 </Layout>;
}
