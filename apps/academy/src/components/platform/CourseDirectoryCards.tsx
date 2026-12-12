import Link from '@docusaurus/Link';

export type CourseCard = {
 id:string; title:string; description:string; href:string;
 technology:{name:string;language:string;version:string};
 availableLessons:number; readyLessons:number; levelCount:number;
};

export default function CourseDirectoryCards({courses}:{courses:readonly CourseCard[]}){
 return <div className="academy-home-lab-grid academy-course-directory">
  {courses.map(course=><article key={course.id} data-course-id={course.id}>
   <p className="academy-kicker">{course.technology.name} {course.technology.version} / {course.technology.language}</p>
   <h3>{course.title}</h3>
   <p>{course.description}</p>
   <p className="academy-note">{course.levelCount} уровней · {course.availableLessons} доступных уроков</p>
   <Link className="button button--primary" to={course.href}>Открыть курс {course.title} →</Link>
  </article>)}
 </div>;
}
