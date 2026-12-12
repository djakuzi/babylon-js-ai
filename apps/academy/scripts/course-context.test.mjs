import test from 'node:test';
import assert from 'node:assert/strict';
import {createCourseContext,routeCourseId} from '../src/curriculum/courseContextModel.ts';
import {createCourseSnapshot} from '../../../packages/learning-core/snapshot.mjs';
import {loadRegisteredCourse} from '../../../courses/load.mjs';

test('route scope recognizes only the exact base and course segment',()=>{
 const base='/fixture/';
 for(const path of ['/fixture/','/fixture'])assert.equal(routeCourseId(path,base,'babylon'),'babylon');
 for(const path of ['/fixture/courses/babylon/','/fixture/courses/babylon/learn/beginner/example/'])assert.equal(routeCourseId(path,base,'babylon'),'babylon');
 assert.equal(routeCourseId('/fixture/courses/other/beginner/',base,'babylon'),'other');
 assert.equal(routeCourseId('/courses/other/','/'),'other');
 for(const path of ['/fixture/courses/','/fixture/docs/','/other/courses/babylon/','/fixture/courses/../','/fixture/courses/Babylon/','/fixture/courses/babylon%2Fother/'])assert.equal(routeCourseId(path,base,'babylon'),null,path);
 assert.equal(routeCourseId('/fixture/',base),null);
});
test('course context isolates catalog, routes, presentation and evidence for identical lesson IDs',()=>{
 const original=loadRegisteredCourse('babylon');
 const second={...original.descriptor,id:'other',title:'Other renderer'};
 const curriculum=structuredClone(original.curriculum);
 const local=curriculum.registries[0].modules[0].lessons[0];
 local.title='Other lesson';
 const copy={searchPlaceholder:'Buffers…',levels:{}};
 const policy={version:'1.0.0',languageVersion:'5.0.0',verifiedLevels:['beginner'],hasEvidence:true};
 const a=createCourseContext(original.descriptor,createCourseSnapshot('babylon',original.curriculum),copy,policy);
 const b=createCourseContext(second,createCourseSnapshot('other',curriculum),copy,{...policy,verifiedLevels:[],hasEvidence:false});
 assert.notEqual(a.catalog.byId.get(local.id).title,b.catalog.byId.get(local.id).title);
 assert.notEqual(a.routes.lesson(local),b.routes.lesson(local));
 assert.ok(a.lessonPaths.has(a.routes.lesson(local)));
 assert.ok(!a.lessonPaths.has(b.routes.lesson(local)));
 assert.ok(b.lessonPaths.has(b.routes.lesson(local)));
 assert.equal(b.lessonPaths.size,72);
 assert.equal(b.searchPath,'/search/courses/other/search-index.json');
 assert.equal(b.presentation(b.catalog.levels.get('beginner')).title,'Other renderer — Beginner');
 assert.equal(a.version('beginner').verified,true);
 assert.equal(a.version('junior').verified,false);
 assert.equal(b.version().verified,false);
 assert.equal(b.version('beginner').href,'/courses/other/versions/');
 assert.throws(()=>createCourseContext(second,createCourseSnapshot('babylon',original.curriculum),copy,policy),/snapshot identity/);
});
