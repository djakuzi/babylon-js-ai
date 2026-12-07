import test from 'node:test';
import assert from 'node:assert/strict';
import {createProgressStore} from '../src/curriculum/progressStore.ts';
const ids=new Set(['a','b']);
function storage(initial=null){let raw=initial;return {getItem:()=>raw,setItem:(_,v)=>{raw=v;}};}
test('merge latest persisted progress before writing',()=>{const s=storage('{"a":"studied"}');const p=createProgressStore(ids,()=>s);p.read();s.setItem('', '{"a":"applied"}');assert.deepEqual(p.update('b','practiced').progress,{a:'applied',b:'practiced'});});
test('failed write retains new state across read and later edits',()=>{const s=storage('{"a":"studied"}');s.setItem=()=>{throw Error('quota');};const p=createProgressStore(ids,()=>s);assert.equal(p.update('a','applied').storageAvailable,false);assert.deepEqual(p.read().progress,{a:'applied'});assert.deepEqual(p.update('b','practiced').progress,{a:'applied',b:'practiced'});});
test('blocked storage retains in-memory deletions',()=>{const p=createProgressStore(ids,()=>{throw Error('blocked');});p.update('a','studied');p.update('a',null);assert.deepEqual(p.read(),{progress:{},storageAvailable:false});});
test('unknown lesson cannot be written',()=>{const p=createProgressStore(ids,()=>storage());assert.deepEqual(p.update('x','mastered').progress,{});});
