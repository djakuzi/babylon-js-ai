import test from 'node:test';
import assert from 'node:assert/strict';
import {extractLessonText,normalizeSearch,matchesLesson,readSearchIndex,courseSearchPath,readCourseSearchIndex} from '../../../packages/learning-core/search.mjs';
import {buildSearchIndexes} from './search-index.mjs';
import {mkdtempSync,writeFileSync,mkdirSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,sep} from 'node:path';
import {pathToFileURL} from 'node:url';
import {lessonSource} from '../../../packages/learning-core/core.mjs';
test('retains prose and snippets, excludes imports and URLs',()=>{const result=extractLessonText('---\ntitle: T\n---\nimport Lab from "secret";\n## Нормали\n[ссылка](https://example.com)\n\x60\x60\x60ts\nmesh.position.set(1,2,3)\n\x60\x60\x60');assert.match(result,/Нормали/);assert.match(result,/mesh.position.set/);assert.doesNotMatch(result,/secret|example.com|title:/);});
test('removes embedded knowledge check configuration',()=>assert.equal(extractLessonText('Теория\n<KnowledgeCheck questions={[{prompt:"hidden answer"}]} />\nПрактика'),'Теория Практика'));

test('shared query matcher supports Russian normalization and multiple words across fields',()=>{
 const lesson={id:'fixture-vector',title:'Объём и направление',outcomes:['Матрица']};
 assert.equal(normalizeSearch('  ЁЛКА  '),'елка');
 for(const query of ['объем','vector матрица','fixture геометрия','  ','   объем   matrix  ']){
  assert.equal(matchesLesson(lesson,query,'Геометрия','matrix'),true,query);
 }
 assert.equal(matchesLesson(lesson,'matrix','Геометрия'),false);
 assert.equal(matchesLesson(lesson,'несуществующее слово','Геометрия','matrix'),false);
});
test('index reader preserves v1 and rejects malformed payloads',()=>{
 const lessons={'fixture-vector':'hello'};
 assert.equal(readSearchIndex({version:1,lessons}),lessons);
 for(const data of [null,undefined,[],{}, {version:2,lessons},{version:1,lessons:null},{version:1,lessons:[]},{version:1,lessons:{a:42}}]){
  assert.throws(()=>readSearchIndex(data),/Invalid search index/);
 }
});
test('index writer can use an explicit course source without Babylon metadata',async t=>{
 const root=mkdtempSync(join(tmpdir(),'learning-search-'));
 t.after(()=>rmSync(root,{recursive:true,force:true}));
 const curriculumRoot=pathToFileURL(root+sep);
 const ready={id:'junior-fixture-a',level:'junior',module:'fixture',status:'ready'};
 const review={...ready,id:'junior-fixture-b',status:'review'};
 const planned={...ready,id:'junior-fixture-c',status:'planned'};
 mkdirSync(join(root,'junior','fixture'),{recursive:true});
 writeFileSync(new URL(lessonSource(ready),curriculumRoot),'# Shared geometry');
 writeFileSync(new URL(lessonSource(review),curriculumRoot),'# Review text');
 const course={descriptor:{id:'fixture-a',status:'available'},curriculumRoot,curriculum:{registries:[{modules:[{lessons:[ready,review,planned]}]}]}};
 const output=pathToFileURL(join(root,'out')+sep);
 const otherRoot=new URL('other/',curriculumRoot);
 mkdirSync(new URL('junior/fixture/',otherRoot),{recursive:true});
 writeFileSync(new URL(lessonSource(ready),otherRoot),'# Different course text');
 writeFileSync(new URL(lessonSource(review),otherRoot),'# Independent review');
 const other={...course,descriptor:{id:'fixture-b',status:'available'},curriculumRoot:otherRoot};
 const indexes=await buildSearchIndexes({courses:[course,other],output});
 const result=indexes.get('fixture-a');
 assert.deepEqual(result,{version:2,courseId:'fixture-a',lessons:{[ready.id]:'Shared geometry',[review.id]:'Review text'}});
 const read=id=>JSON.parse(readFileSync(new URL(courseSearchPath(id).slice(1),output),'utf8'));
 assert.deepEqual(readCourseSearchIndex(read('fixture-a'),'fixture-a'),result.lessons);
 assert.equal(readCourseSearchIndex(read('fixture-b'),'fixture-b')[ready.id],'Different course text');
 assert.throws(()=>readCourseSearchIndex(read('fixture-b'),'fixture-a'),/identity/);
 assert.throws(()=>readCourseSearchIndex({version:1,lessons:result.lessons},'fixture-a'),/identity/);
 assert.throws(()=>readCourseSearchIndex({...result,lessons:{bad:42}},'fixture-a'),/Invalid search index/);
 assert.throws(()=>courseSearchPath('../invalid'),/Invalid search course ID/);
 await assert.rejects(buildSearchIndexes({courses:[course,course],output}),/duplicate/);
 await buildSearchIndexes({courses:[{...course,descriptor:{id:'babylon',status:'available'}}],output});
 assert.throws(()=>read('fixture-b'),/ENOENT/);
 assert.deepEqual(readSearchIndex(JSON.parse(readFileSync(new URL('search-index.json',output),'utf8'))),read('babylon').lessons);
 await buildSearchIndexes({courses:[course],output});
 assert.throws(()=>readFileSync(new URL('search-index.json',output)),/ENOENT/);
});
