import test from 'node:test';
import assert from 'node:assert/strict';
import {extractLessonText,normalizeSearch,matchesLesson,readSearchIndex} from '../../../packages/learning-core/search.mjs';
import {buildSearchIndex} from './search-index.mjs';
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
 const course={curriculumRoot,curriculum:{registries:[{modules:[{lessons:[ready,review,planned]}]}]}};
 const output=pathToFileURL(join(root,'out')+sep);
 const result=await buildSearchIndex({course,output});
 assert.deepEqual(result,{version:1,lessons:{[ready.id]:'Shared geometry',[review.id]:'Review text'}});
 assert.deepEqual(readSearchIndex(JSON.parse(readFileSync(new URL('search-index.json',output),'utf8'))),result.lessons);
});
