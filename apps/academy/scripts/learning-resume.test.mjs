import test from 'node:test';
import assert from 'node:assert/strict';
import { learningResume } from '../src/curriculum/learningResume.ts';
const ready=[{id:'a'},{id:'b'},{id:'c'}];
test('home and catalogue use the first ready task without an applied milestone',()=>{
 assert.deepEqual(learningResume(ready,{}),{applied:0,total:3,next:ready[0],started:false});
 assert.deepEqual(learningResume(ready,{a:'studied',c:'mastered'}),{applied:1,total:3,next:ready[0],started:true});
 assert.deepEqual(learningResume(ready,{a:'applied',b:'practiced'}),{applied:1,total:3,next:ready[1],started:true});
 assert.deepEqual(learningResume(ready,{a:'mastered',b:'applied',c:'mastered'}),{applied:3,total:3,next:undefined,started:true});
 assert.deepEqual(learningResume([],{a:'mastered'}),{applied:0,total:0,next:undefined,started:false});
});
