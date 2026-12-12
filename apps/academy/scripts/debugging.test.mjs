import test from 'node:test';
import assert from 'node:assert/strict';
import {baseline,broken,cases,matches,frameMs,validFps,verticesForBoxes} from '../../../courses/babylon/laboratories/debugging/debugModel.ts';
test('each fault differs in exactly one property',()=>{for(const c of cases)assert.equal(Object.keys(baseline).filter(k=>baseline[k]!==broken(c.id)[k]).length,1);});
test('all broken scenarios fail the contract',()=>{for(const c of cases)assert.equal(matches(broken(c.id)),false);});
test('restoring baseline passes',()=>assert.equal(matches({...baseline}),true));
test('rounding tolerance accepts small angle error',()=>assert.equal(matches({...baseline,angle:Math.PI/2+1e-8}),true));
test('frame interval is inverse FPS, invalid values absent',()=>{assert.equal(frameMs(50),20);assert.equal(frameMs(0),null);assert.equal(frameMs(Infinity),null);});
test('standard box count model',()=>assert.equal(verticesForBoxes(20),480));

test('FPS and frame time reject invalid startup values together',()=>{for(const fps of [0,-1,Infinity,-Infinity,NaN,Number.MIN_VALUE]){assert.equal(validFps(fps),null);assert.equal(frameMs(fps),null);}assert.equal(validFps(60),60);assert.ok(Math.abs(frameMs(60)-16.666666666666668)<1e-10);});

import {depthRange,geometryDelta} from '../../../courses/babylon/laboratories/debugging/debugModel.ts';
test('depth interval distinguishes complete clipping and partial intersections',()=>{
 assert.deepEqual(depthRange([6.5,9.5],10,40),{min:6.5,max:9.5,state:'outside-near'});
 assert.equal(depthRange([13,15],.1,10).state,'outside-far');
 assert.equal(depthRange([7,9],8,40).state,'intersects');
 assert.equal(depthRange([7,9],.1,8).state,'intersects');
 assert.equal(depthRange([7,9],.1,40).state,'inside-depth');
 assert.equal(depthRange([.1,40],.1,40).state,'inside-depth');
 assert.throws(()=>depthRange([NaN],.1,40));assert.throws(()=>depthRange([],1,2));
});
test('additional cube geometry is counted independently from baseline',()=>{
 assert.deepEqual(geometryDelta(0),{meshes:0,vertices:0,indices:0});
 assert.deepEqual(geometryDelta(100),{meshes:100,vertices:2400,indices:3600});
 assert.deepEqual(geometryDelta(200),{meshes:200,vertices:4800,indices:7200});
});


test('debugging: restoring an unrelated property cannot repair any of the six isolated faults',()=>{
 for(const c of cases){
  const faulty=broken(c.id),key=Object.keys(c.patch)[0];
  assert.equal(matches({...faulty,[key]:baseline[key]}),true);
  for(const other of Object.keys(baseline).filter(k=>k!==key))assert.equal(matches({...faulty,[other]:baseline[other]}),false);
 }
});
test('debugging: depth intervals include exact boundaries and reject malformed inputs',()=>{
 for(const near of [.1,5,10])for(const far of [20,40])for(const min of [-2,.1,5,10,20,40,41])for(const max of [min,min+1,min+30]){
  const expected=max<near?'outside-near':min>far?'outside-far':min>=near&&max<=far?'inside-depth':'intersects';
  assert.deepEqual(depthRange([max,min,(max+min)/2],near,far),{min,max,state:expected});
 }
 for(const args of [[[1],2,2],[[1],3,2],[[Infinity],.1,40],[[1],NaN,40],[[1],.1,Infinity]])assert.throws(()=>depthRange(...args));
});
