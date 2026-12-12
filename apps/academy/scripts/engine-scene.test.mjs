import test from 'node:test';
import assert from 'node:assert/strict';
import { idealBuffer } from '../../../courses/babylon/laboratories/engine-scene/resizeMath.ts';
import { initial, transition, resources } from '../../../courses/babylon/laboratories/engine-scene/lifecycleModel.ts';
test('doubling DPR quadruples pixel count',()=>{assert.equal(idealBuffer(640,360,2,1).pixels,4*idealBuffer(640,360,1,1).pixels);});
test('resolution scale compensates DPR',()=>assert.deepEqual(idealBuffer(640,360,2,.5),idealBuffer(640,360,1,1)));
test('RGBA8 estimate uses four bytes per pixel',()=>assert.equal(idealBuffer(320,180,1,1).rgbaBytes,320*180*4));
test('lifecycle rejects start without scene',()=>assert.equal(transition(initial(),'start').phase,'empty'));
test('dispose while rendering rejected in ownership model',()=>{const s=['engine','scene','start'].reduce(transition,initial());assert.equal(transition(s,'dispose-scene').phase,'running');});
test('complete cycle releases all owned resources',()=>{const s=['engine','scene','start','stop','dispose-scene','dispose-engine'].reduce(transition,initial());assert.equal(s.completed,true);assert.deepEqual(resources(s.phase),{engine:0,scene:0,loop:0,listener:0});});


test('lifecycle lesson: two cycles without reset leave no owned model resources',()=>{
 const actions=['engine','scene','start','stop','dispose-scene','dispose-engine'];
 const expected=[[1,0,0,0],[1,1,0,1],[1,1,1,1],[1,1,0,1],[1,0,0,0],[0,0,0,0]];
 let state=initial();
 for(let cycle=0;cycle<2;cycle++){
  for(const [i,action] of actions.entries()){
   state=transition(state,action);
   assert.deepEqual(Object.values(resources(state.phase)),expected[i]);
   if(action==='start'){
    const rejected=transition(state,'dispose-scene');
    assert.equal(rejected.phase,'running');
    assert.deepEqual(Object.values(resources(rejected.phase)),[1,1,1,1]);
   }
  }
  assert.equal(state.completed,true);
 }
});
test('resize lesson: exact RGBA8 byte estimates at DPR 1 and 2',()=>{
 assert.deepEqual(idealBuffer(640,360,1,1),{width:640,height:360,pixels:230400,rgbaBytes:921600});
 assert.deepEqual(idealBuffer(640,360,2,1),{width:1280,height:720,pixels:921600,rgbaBytes:3686400});
});
