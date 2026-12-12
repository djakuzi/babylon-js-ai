import test from 'node:test';
import assert from 'node:assert/strict';
import {inspectLinks} from './lesson-links.mjs';
const registries=[{modules:[{lessons:[{id:'a',level:'beginner',status:'ready'},{id:'b',level:'beginner',status:'review'},{id:'future',level:'beginner',status:'planned'}]}]},{modules:[{lessons:[{id:'c',level:'junior',status:'ready'}]}]}];
test('internal lesson links resolve only to available topics',()=>{const result=inspectLinks(registries,{a:'[B](/learn/beginner/b/#section) [X](/learn/beginner/future/) [Y](/learn/beginner/missing/)'});assert.deepEqual(result.errors,['a -> /learn/beginner/future/','a -> /learn/beginner/missing/']);});
test('external URLs are deduplicated and retain referencing lessons',()=>{const result=inspectLinks(registries,{a:'[X](https://example.com/a) [Y](https://example.com/a)',b:'[Z](https://example.com/a)'});assert.deepEqual(result.external,[{url:'https://example.com/a',lessons:['a','b']}]);});

test('cross-level links resolve by both level and ID',()=>{const result=inspectLinks(registries,{a:'[C](/learn/junior/c) [Wrong](/learn/beginner/c/)'});assert.deepEqual(result.errors,['a -> /learn/beginner/c/']);});

test('canonical course lesson links resolve only to available topics',()=>{const result=inspectLinks(registries,{a:'[B](/courses/babylon/learn/beginner/b/#section) [X](/courses/babylon/learn/beginner/future/) [Y](/courses/babylon/learn/junior/b/)'});assert.deepEqual(result.errors,['a -> /courses/babylon/learn/beginner/future/','a -> /courses/babylon/learn/junior/b/']);});
