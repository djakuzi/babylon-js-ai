import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readdirSync} from 'node:fs';
import {lessonSource} from '../../../packages/learning-core/core.mjs';
import * as shared from '../../../packages/learning-core/core.mjs';
import * as legacy from '../../../curriculum/core.mjs';
import {loadCurriculum as loadSource} from '../../../packages/learning-core/load.mjs';
import {loadCurriculum as loadLegacy,curriculumRoot} from '../../../curriculum/load.mjs';
import {loadRegisteredCourse} from '../../../courses/load.mjs';

test('legacy exports preserve function identity while shared loader requires an explicit source',()=>{
 for(const key of Object.keys(shared))assert.equal(legacy[key],shared[key],key);
 for(const input of [undefined,null,'curriculum',new URL('https://example.com/'),new URL('levels.json',curriculumRoot)])assert.throws(()=>loadSource(input),/Expected explicit file URL/);
 const source=loadSource(curriculumRoot);
 assert.deepEqual(source,loadLegacy());
 assert.deepEqual(source,loadRegisteredCourse('babylon').curriculum);
 assert.equal(shared.createCatalog(source.manifest,source.registries).readyIds.size,72);
});

test('Babylon learning source lives only in the registered course directory',()=>{
 const course=loadRegisteredCourse('babylon');
 assert.equal(course.descriptor.curriculumRoot,'courses/babylon/curriculum');
 assert.equal(course.curriculumRoot.href,curriculumRoot.href);
 const old=new URL('../../../curriculum/',import.meta.url);
 assert.deepEqual(readdirSync(old).sort(),['core.d.mts','core.mjs','load.mjs']);
 const catalog=shared.createCatalog(course.curriculum.manifest,course.curriculum.registries);
 assert.equal(catalog.readyIds.size,72);
 for(const lesson of catalog.lessons.filter(l=>l.status!=='planned')){
  assert.ok(existsSync(new URL(lessonSource(lesson),course.curriculumRoot)),lesson.id);
  assert.equal(existsSync(new URL(lessonSource(lesson),old)),false,lesson.id);
 }
});
