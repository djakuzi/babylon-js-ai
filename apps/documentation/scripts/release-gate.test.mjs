import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {releaseErrors} from './release-gate.mjs';
const registry=JSON.parse(readFileSync(new URL('../../../docs/project/curriculum/beginner.json',import.meta.url),'utf8'));
function ready(){const r=structuredClone(registry);for(const l of r.modules.flatMap(m=>m.lessons))l.status='ready';return r;}
test('complete ready registry passes',()=>assert.deepEqual(releaseErrors(ready()),[]));
test('review material blocks deployment',()=>{const r=ready();r.modules.at(-1).lessons.at(-1).status='review';assert.match(releaseErrors(r).join('\n'),/Not ready:/);});
test('incomplete registry blocks deployment',()=>{const r=ready();r.modules.at(-1).lessons.pop();assert.ok(releaseErrors(r).length>0);});
