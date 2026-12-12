import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,readFileSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,dirname,sep} from 'node:path';
import {pathToFileURL} from 'node:url';
import {loadCompatibilityCourse,compatibilityCourseId} from './babylon-compatibility.mjs';
import {loadRegisteredCourse} from '../../../courses/load.mjs';
import {loadRouteManifest,availableSearchIds} from './route-manifest.mjs';
import {buildSearchIndex} from './search-index.mjs';
import {generateCurriculum} from './generate-curriculum.mjs';

test('production compatibility consumers agree on the registered Babylon lesson set',async t=>{
 const dir=mkdtempSync(join(tmpdir(),'course-consumers-'));
 t.after(()=>rmSync(dir,{recursive:true,force:true}));
 const output=pathToFileURL(dir+sep);
 const course=loadCompatibilityCourse();
 assert.equal(course.descriptor.id,compatibilityCourseId);
 const snapshot=generateCurriculum({output});
 assert.deepEqual(snapshot,course.curriculum);
 assert.deepEqual(JSON.parse(readFileSync(new URL('academy.json',output),'utf8')),course.curriculum);
 const routes=loadRouteManifest();
 const index=await buildSearchIndex({output});
 assert.equal(routes.length,157);
 assert.equal(availableSearchIds(routes).length,72);
 assert.deepEqual(Object.keys(index.lessons).sort(),availableSearchIds(routes));
 assert.ok(Object.values(index.lessons).every(text=>typeof text==='string'&&text.trim()));
 assert.deepEqual(JSON.parse(readFileSync(new URL('search-index.json',output),'utf8')),index);
});
test('single-course build rejects a second available course, but permits planned metadata',t=>{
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
 assert.equal(loadCompatibilityCourse(root).descriptor.id,'babylon');
 write('courses/engine/course.json',{...engine,status:'available'});
 assert.throws(()=>loadCompatibilityCourse(root),/only available course/);
});
