import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,readFileSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,dirname,sep} from 'node:path';
import {pathToFileURL} from 'node:url';
import {assertImplementedCourseScope} from './implemented-course-scope.mjs';
import {loadRegisteredCourse} from '../../../courses/load.mjs';
import {loadRouteManifest,availableSearchIds} from './route-manifest.mjs';
import {buildSearchIndexes} from './search-index.mjs';
import {generateCurriculum} from './generate-curriculum.mjs';

test('production course consumers agree on the registered Babylon lesson set',async t=>{
 const dir=mkdtempSync(join(tmpdir(),'course-consumers-'));
 t.after(()=>rmSync(dir,{recursive:true,force:true}));
 const output=pathToFileURL(dir+sep);
 const course=loadRegisteredCourse('babylon');
 assert.deepEqual(assertImplementedCourseScope(),['babylon']);
 const snapshot=generateCurriculum({output}).get('babylon');
 assert.deepEqual(snapshot,{schemaVersion:1,courseId:'babylon',...course.curriculum});
 assert.deepEqual(JSON.parse(readFileSync(new URL('courses/babylon.json',output),'utf8')),snapshot);
 const routes=loadRouteManifest();
 const index=(await buildSearchIndexes({output})).get('babylon');
 assert.equal(routes.length,157);
 assert.equal(availableSearchIds(routes).length,72);
 assert.deepEqual(Object.keys(index.lessons).sort(),availableSearchIds(routes));
 assert.ok(Object.values(index.lessons).every(text=>typeof text==='string'&&text.trim()));
 assert.deepEqual(JSON.parse(readFileSync(new URL('search-index.json',output),'utf8')),{version:1,lessons:index.lessons});
 assert.deepEqual(JSON.parse(readFileSync(new URL('search/courses/babylon/search-index.json',output),'utf8')),index);
});
test('route scope rejects unimplemented available courses without restricting individual course loading',t=>{
 const dir=mkdtempSync(join(tmpdir(),'course-compat-'));
 t.after(()=>rmSync(dir,{recursive:true,force:true}));
 const root=pathToFileURL(dir+sep);
 const write=(path,data)=>{const file=join(dir,path);mkdirSync(dirname(file),{recursive:true});writeFileSync(file,JSON.stringify(data));};
 const course=loadRegisteredCourse('babylon');
 write('courses/registry.json',{schemaVersion:1,courses:['babylon','engine']});
 write('courses/babylon/course.json',course.descriptor);
 write(course.descriptor.technology.versionPolicy.path,{[course.descriptor.technology.versionPolicy.key]:course.version});
 write(course.descriptor.curriculumRoot+'/levels.json',course.curriculum.manifest);
 for(const registry of course.curriculum.registries)
  write(course.descriptor.curriculumRoot+'/'+registry.level+'/registry.json',registry);
 const engine={...course.descriptor,id:'engine',title:'Fixture',curriculumRoot:'courses/engine/curriculum',status:'planned'};
 write('courses/engine/course.json',engine);
 assert.deepEqual(assertImplementedCourseScope(root),['babylon']);
 write('courses/engine/course.json',{...engine,status:'available'});
 assert.throws(()=>assertImplementedCourseScope(root),/implemented Academy route scope/);
 assert.equal(loadRegisteredCourse('babylon',root).descriptor.id,'babylon');
});
