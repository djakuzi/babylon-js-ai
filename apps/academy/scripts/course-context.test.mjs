import test from 'node:test';
import assert from 'node:assert/strict';
import {createCourseContext,routeCourseId,normalizeCourseRoute} from '../src/curriculum/courseContextModel.ts';
import {createCourseSnapshot} from '../../../packages/learning-core/snapshot.mjs';
import {loadRegisteredCourse} from '../../../courses/load.mjs';

test('route scope normalizes deployment-prefixed and app-relative router paths',()=>{
 for(const base of ['/fixture/','/3d-academy/','/babylon-js-ai/','/']){
  for(const path of ['/',base,base.slice(0,-1)||'/'])assert.equal(routeCourseId(path,base),null);
  for(const coursePath of ['/courses/babylon/','/courses/babylon/learn/beginner/example/','/courses/babylon/roadmap']){
   const canonical=coursePath.endsWith('/')?coursePath:coursePath+'/';
   for(const path of [coursePath,base+coursePath.slice(1)]){
    assert.equal(routeCourseId(path,base),'babylon',path);
    assert.equal(normalizeCourseRoute(path,base),canonical,path);
   }
  }
  assert.equal(routeCourseId(base+'courses/other/beginner/',base),'other');
  for(const path of [base+'courses/',base+'docs/','/other/courses/babylon/',base+'courses/../',base+'courses/Babylon/',base+'courses/babylon%2Fother/','/beginner/','/roadmap/'])assert.equal(routeCourseId(path,base),null,path);
 }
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
