import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {lessonSource,createCatalog} from '../../../packages/learning-core/core.mjs';
import {loadCurriculum} from '../../../packages/learning-core/load.mjs';
import {loadRegisteredCourse} from '../../../courses/load.mjs';

test('shared loader requires an explicit source and agrees with registered course',()=>{
 const course=loadRegisteredCourse('babylon'),{curriculumRoot}=course;
 for(const input of [undefined,null,'curriculum',new URL('https://example.com/'),new URL('levels.json',curriculumRoot)])assert.throws(()=>loadCurriculum(input),/Expected explicit file URL/);
 const source=loadCurriculum(curriculumRoot);
 assert.deepEqual(source,course.curriculum);
 assert.equal(createCatalog(source.manifest,source.registries).readyIds.size,72);
});
test('Babylon learning source lives only in the registered course directory',()=>{
 const course=loadRegisteredCourse('babylon');
 assert.equal(course.descriptor.curriculumRoot,'courses/babylon/curriculum');
 assert.equal(existsSync(new URL('../../../curriculum/',import.meta.url)),false);
 const catalog=createCatalog(course.curriculum.manifest,course.curriculum.registries);
 assert.equal(catalog.readyIds.size,72);
 for(const lesson of catalog.lessons.filter(l=>l.status!=='planned'))assert.ok(existsSync(new URL(lessonSource(lesson),course.curriculumRoot)),lesson.id);
});
