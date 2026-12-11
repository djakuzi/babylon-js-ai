import test from 'node:test';
import assert from 'node:assert/strict';
import {extractLessonText} from './search-index.mjs';
test('retains prose and snippets, excludes imports and URLs',()=>{const result=extractLessonText('---\ntitle: T\n---\nimport Lab from "secret";\n## Нормали\n[ссылка](https://example.com)\n\x60\x60\x60ts\nmesh.position.set(1,2,3)\n\x60\x60\x60');assert.match(result,/Нормали/);assert.match(result,/mesh.position.set/);assert.doesNotMatch(result,/secret|example.com|title:/);});
test('removes embedded knowledge check configuration',()=>assert.equal(extractLessonText('Теория\n<KnowledgeCheck questions={[{prompt:"hidden answer"}]} />\nПрактика'),'Теория Практика'));
