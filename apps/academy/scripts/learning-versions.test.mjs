import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {checkLearningVersions,learningVersions,validateLearningVersions} from './learning-versions.mjs';
const read=path=>JSON.parse(readFileSync(new URL('../../../'+path,import.meta.url),'utf8'));
test('all learning projects match explicit exact target and locks',()=>{
 assert.equal(checkLearningVersions().babylon,learningVersions.babylon);
});
test('drift in manifests, lock roots, resolved versions and duplicate core copies fails closed',()=>{
 for(const [path,mutate] of [
  ['apps/academy/package.json',x=>x.dependencies['@babylonjs/core']='^'+learningVersions.babylon],
  ['courses/babylon/examples/first-scene/package-lock.json',x=>x.packages[''].dependencies['@babylonjs/core']='9.0.0'],
  ['courses/babylon/examples/lunar-outpost/package-lock.json',x=>x.packages['node_modules/@babylonjs/core'].version='9.0.0'],
  ['apps/academy/package-lock.json',x=>x.packages['node_modules/other/node_modules/@babylonjs/core']={version:'9.0.0'}],
  ['courses/babylon/examples/first-scene/package.json',x=>x.devDependencies.typescript='5.0.0'],
  ['courses/babylon/examples/lunar-outpost/package.json',x=>x.devDependencies.vite='7.0.0'],
 ]){
  assert.throws(()=>validateLearningVersions(learningVersions,file=>{const data=read(file);if(file===path)mutate(data);return data;}),/manifest|lock root|resolved|version/);
 }
});
test('version history cannot silently claim a duplicate release or nonexact target',()=>{
 for(const policy of [
  {...learningVersions,babylon:'^'+learningVersions.babylon},
  {...learningVersions,history:[...learningVersions.history,...learningVersions.history]},
  {...learningVersions,history:[]},
 ])assert.throws(()=>validateLearningVersions(policy,read));
});
