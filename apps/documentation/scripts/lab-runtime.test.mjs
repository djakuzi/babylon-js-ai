import test from 'node:test';
import assert from 'node:assert/strict';
import { shouldRender } from '../src/runtime/renderGate.ts';
import { defaults, changeAxis, radians, transformValues, codeFor } from '../src/demonstrations/transform/parameters.ts';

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
