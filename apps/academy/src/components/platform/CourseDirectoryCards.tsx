import Link from '@docusaurus/Link';
import CourseProgressSlot from './CourseProgressSlot';

export type CourseCard = {
 id:string; title:string; description:string; href:string;
 technology:{name:string;language:string;version:string};
 availableLessons:number; readyLessons:number; levelCount:number;
};

export default function CourseDirectoryCards({courses}:{courses:readonly CourseCard[]}){
 return <div className="academy-course-directory">
  {courses.map(course=><article key={course.id} data-course-id={course.id} aria-labelledby={'course-card-'+course.id}>
   <div className="academy-course-card-intro">
    <p className="academy-kicker">{course.technology.name} {course.technology.version} / {course.technology.language}</p>
    <h3 id={'course-card-'+course.id}>{course.title}</h3>
    <p>{course.description}</p>
    <p className="academy-note">{course.levelCount} уровней программы · {course.availableLessons} доступных уроков</p>
   </div>
   <CourseProgressSlot courseId={course.id}/>
   <Link className="button button--outline button--secondary academy-course-overview-link" to={course.href}>Открыть курс {course.title} →</Link>
  </article>)}
 </div>;
}
