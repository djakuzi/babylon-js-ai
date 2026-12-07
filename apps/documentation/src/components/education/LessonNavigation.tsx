import Link from '@docusaurus/Link';
import {availableLessons,lessons,lessonUrl} from '../../curriculum/catalog';
export default function LessonNavigation({id}:{id:string}){
 const index=availableLessons.findIndex(l=>l.id===id);
 if(index<0)return null;
 const previous=availableLessons[index-1],next=availableLessons[index+1];
 return <nav className="academy-lesson-nav" aria-label="Последовательность курса">
  <p className="academy-kicker">BEGINNER / {lessons.findIndex(l=>l.id===id)+1} ИЗ {lessons.length}</p>
  <div className="academy-lesson-nav-grid">
   {previous?<Link to={lessonUrl(previous.id)}><small>← Предыдущий урок</small><strong>{previous.title}</strong></Link>:<Link to="/beginner/"><small>Учебная программа</small><strong>Все модули</strong></Link>}
   {next?<Link to={lessonUrl(next.id)}><small>Следующий урок →</small><strong>{next.title}</strong></Link>:<Link to="/roadmap/"><small>После Beginner →</small><strong>Дорожная карта</strong></Link>}
  </div>
 </nav>;
}
