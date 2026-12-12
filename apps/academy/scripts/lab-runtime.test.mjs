import test from 'node:test';
import assert from 'node:assert/strict';
import { latestIntersection, shouldRender } from '../../../packages/laboratory-core/renderGate.ts';
import { defaults, changeAxis, radians, transformValues, codeFor } from '../../../courses/babylon/laboratories/transform/parameters.ts';

test('render gate requires active visible scene and page', () => {
  for (const active of [false,true]) for (const intersecting of [false,true]) for (const documentVisible of [false,true]) {
    assert.equal(shouldRender({active,intersecting,documentVisible}), active && intersecting && documentVisible);
  }
});
test('default parameters are independent', () => {
  const a = defaults(), b = defaults(); a.position[0] = 2;
  assert.equal(b.position[0],0);
});
test('axis changes immutable, clamped and finite', () => {
  const original = defaults();
  const next = changeAxis(original,'position',0,8);
  assert.deepEqual(next.position,[2,0,0]); assert.deepEqual(original.position,[0,0,0]);
  assert.equal(changeAxis(next,'scale',1,NaN),next);
  assert.equal(changeAxis(next,'scale',1,0).scale[1],0.25);
});
test('rotation is converted exactly for renderer and code', () => {
  const state = changeAxis(defaults(),'rotation',1,90);
  assert.equal(radians(180), Math.PI);
  assert.equal(transformValues(state).rotation[1], Math.PI / 2);
  assert.ok(codeFor(state).includes('mesh.rotation.set(0, ' + Math.PI / 2 + ', 0);'));
});
test('code represents position and scale and toggles', () => {
  const state = {...changeAxis(defaults(),'position',2,-1),wireframe:true,axes:false};
  assert.ok(codeFor(state).includes('mesh.position.set(0, 0, -1);'));
  assert.ok(codeFor(state).includes('mesh.scaling.set(1, 1, 1);'));
  assert.ok(codeFor(state).includes('material.wireframe = true;'));
  assert.ok(codeFor(state).includes('axis.setEnabled(false)'));
});

import {createCleanupScope} from '../../../packages/laboratory-core/cleanupScope.ts';
test('cleanup attempts every owned resource once despite a failing disposer',()=>{
 const scope=createCleanupScope(),order=[],failure=new Error('scene dispose');
 const errors=scope.close([()=>order.push('stop'),()=>order.push('observer'),()=>{order.push('scene');throw failure;},()=>order.push('engine')]);
 assert.deepEqual(order,['stop','observer','scene','engine']);
 assert.deepEqual(errors,[failure]);
 assert.deepEqual(scope.close([()=>order.push('duplicate')]),[]);
 assert.equal(order.length,4);
});
test('cleanup scope is independent for a restarted scene',()=>{
 const a=createCleanupScope(),b=createCleanupScope();let disposed=0;
 a.close([()=>disposed++]);a.close([()=>disposed++]);b.close([()=>disposed++]);
 assert.equal(disposed,2);
});


test('visibility uses the latest queued transition of the same canvas',()=>{
 for(const previous of [false,true]){
  assert.equal(latestIntersection([],previous),previous);
  for(const states of [[true],[false],[false,true],[true,false],[true,false,true],[false,true,false]]){
   const intersecting=latestIntersection(states.map(isIntersecting=>({isIntersecting})),previous);
   assert.equal(intersecting,states[states.length-1]);
   assert.equal(shouldRender({active:true,intersecting,documentVisible:true}),states[states.length-1]);
   assert.equal(shouldRender({active:true,intersecting,documentVisible:false}),false);
  }
 }
});
