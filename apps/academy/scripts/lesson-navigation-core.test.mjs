import test from 'node:test';
import assert from 'node:assert/strict';
import { createCatalog } from '../../../packages/learning-core/core.mjs';
import { lessonContext,lessonNavigation } from '../../../packages/learning-core/navigation.mjs';
import { courseLessonRoute,courseRoute } from '../../../courses/course-core.mjs';
import { loadRegisteredCourse } from '../../../courses/load.mjs';

const routesFor=id=>({lesson:lesson=>courseLessonRoute(id,lesson),level:level=>courseRoute(id)+level+'/',roadmap:courseRoute(id)+'roadmap/'});
test('all available lessons preserve context and canonical previous/next routes',()=>{
 const {manifest,registries}=loadRegisteredCourse('babylon').curriculum;
 const catalog=createCatalog(manifest,registries);
 const routes=routesFor('babylon');
 for(const level of catalog.levels.values())for(const [i,lesson] of level.availableLessons.entries()){
  const context=lessonContext(catalog,lesson.id),nav=lessonNavigation(catalog,lesson.id,routes);
  assert.equal(context.lesson,lesson);
  assert.equal(context.moduleIndex,level.modules.findIndex(m=>m.id===lesson.module)+1);
  assert.equal(context.index,level.lessons.indexOf(lesson)+1);
  assert.equal(context.withinModule,context.module.lessons.indexOf(lesson)+1);
  assert.deepEqual(context.prerequisites.map(p=>p.id),lesson.prerequisites);
  assert.equal(nav.previous.href,i?routes.lesson(level.availableLessons[i-1]):routes.level(level.id));
  assert.equal(nav.next.href,i+1<level.availableLessons.length?routes.lesson(level.availableLessons[i+1]):routes.roadmap);
 }
});
test('explicit catalog and route scope isolate two synthetic courses with overlapping local IDs',()=>{
 const {manifest,registries}=loadRegisteredCourse('babylon').curriculum;
 const second=structuredClone(registries);
 const firstLesson=second[0].modules[0].lessons[0];
 firstLesson.title='Independent course lesson';
 const a=createCatalog(manifest,registries),b=createCatalog(manifest,second);
 const id=firstLesson.id;
 assert.notEqual(lessonContext(a,id).lesson.title,lessonContext(b,id).lesson.title);
 assert.equal(lessonContext(b,id).lesson.title,firstLesson.title);
 for(const [catalog,course] of [[a,'synthetic-a'],[b,'synthetic-b']]){
  const nav=lessonNavigation(catalog,id,routesFor(course));
  assert.equal(nav.previous.href,'/courses/'+course+'/beginner/');
  assert.ok(nav.next.href.startsWith('/courses/'+course+'/learn/'));
  assert.equal(lessonNavigation(catalog,'missing',routesFor(course)),null);
  assert.equal(lessonContext(catalog,'missing'),null);
 }
});
