import test from 'node:test';
import assert from 'node:assert/strict';
import { defaults, sizeScale, firstSceneCode } from '../src/demonstrations/first-scene/parameters.ts';
test('initial geometry retains unit scale',()=>assert.equal(sizeScale(defaults().size),1));
test('size conversion matches base geometry',()=>assert.equal(sizeScale(3),2));
test('code represents mesh and light toggles and background',()=>{
  const text=firstSceneCode({...defaults(),mesh:false,light:false,size:3,background:'day'});
  for(const fragment of ['mesh.setEnabled(false)','light.setEnabled(false)','mesh.scaling.setAll(2)','new Color4(0.72, 0.78, 0.85, 1)']) assert.ok(text.includes(fragment));
});
