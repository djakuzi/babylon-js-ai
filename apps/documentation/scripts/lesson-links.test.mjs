import test from 'node:test';
import assert from 'node:assert/strict';
import {inspectLinks} from './lesson-links.mjs';
const registry={modules:[{lessons:[{id:'a',status:'ready'},{id:'b',status:'review'},{id:'future',status:'planned'}]}]};
test('internal lesson links resolve only to available topics',()=>{const result=inspectLinks(registry,{a:'[B](/learn/beginner/b/#section) [X](/learn/beginner/future/) [Y](/learn/beginner/missing/)'});assert.deepEqual(result.errors,['a -> /learn/beginner/future/','a -> /learn/beginner/missing/']);});
test('external URLs are deduplicated and retain referencing lessons',()=>{const result=inspectLinks(registry,{a:'[X](https://example.com/a) [Y](https://example.com/a)',b:'[Z](https://example.com/a)'});assert.deepEqual(result.external,[{url:'https://example.com/a',lessons:['a','b']}]);});
