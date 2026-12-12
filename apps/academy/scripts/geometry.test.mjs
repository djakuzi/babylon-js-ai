import test from 'node:test';
import assert from 'node:assert/strict';
import { defaults,creationCode,geometryKey,positions,quadIndices,triangleCount } from '../../../courses/babylon/laboratories/geometry/geometryModel.ts';
test('quad has four position records',()=>assert.equal(positions.length/3,4));
test('quad indices reuse vertices',()=>assert.deepEqual(quadIndices(true,false),[0,1,2,0,2,3]));
test('reverse winding swaps two indices per face',()=>assert.deepEqual(quadIndices(true,true),[0,2,1,0,3,2]));
test('triangle count reflects index triples',()=>{assert.equal(triangleCount(quadIndices(false,false)),1);assert.equal(triangleCount(quadIndices(true,false)),2);});
test('sphere and cylinder use distinct detail options',()=>{assert.match(creationCode(defaults()),/segments: 8/);assert.match(creationCode({...defaults(),shape:'cylinder'}),/tessellation: 8/);});
test('box does not include unrelated detail option',()=>assert.doesNotMatch(creationCode({...defaults(),shape:'box'}),/segments|tessellation/));

import {windingArrows} from '../../../courses/babylon/laboratories/geometry/geometryModel.ts';
test('winding rejects out of range and incomplete triangle indices',()=>{assert.throws(()=>windingArrows([0,1,99]),/Invalid triangle indices/);assert.throws(()=>windingArrows([0,1]),/Invalid triangle indices/);});

import {quadDiagram} from '../../../courses/babylon/laboratories/geometry/geometryModel.ts';
import {resolutionDiagram} from '../../../courses/babylon/laboratories/engine-scene/resizeMath.ts';
test('XY square is drawn without anisotropic scaling',()=>{
 const [a,b,c,d]=quadDiagram;
 const length=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
 assert.equal(length(a,b),length(b,c));
 assert.equal(length(c,d),length(d,a));
 assert.equal(length(a,c),length(b,d));
});
test('resolution diagram preserves aspect and square grid spacing',()=>{
 for(const width of [320,640,1280])for(const dpr of [1,2,3])for(const scale of [.25,1]){
  const p=resolutionDiagram(width,360,dpr,scale);
  assert.ok(Math.abs(p.width/p.height-width/360)<1e-10);
  assert.ok(p.width<=280+1e-8&&p.height<=160+1e-8);
  for(const [lines,bound] of [[p.vertical,p.width],[p.horizontal,p.height]]){
   assert.ok(lines.every((v,i)=>v>0&&v<bound&&Math.abs(v-(i+1)*p.step)<1e-8));
  }
 }
});
test('lesson focus chooses useful initial geometry without changing controls',()=>{
 assert.equal(defaults('vertices').shape,'box');
 assert.equal(defaults('vertices').wireframe,true);
 assert.equal(defaults('normals').normals,true);
 assert.equal(defaults('parameters').shape,'sphere');
});


test('geometry identity tracks construction parameters, not display toggles',()=>{
 for(const shape of ['box','sphere','cylinder','plane']){
  const p={...defaults(),shape};const key=geometryKey(p);
  assert.equal(geometryKey({...p,wireframe:!p.wireframe,normals:!p.normals}),key);
  assert.notEqual(geometryKey({...p,size:3}),key);
  if(shape==='box'||shape==='plane')assert.equal(geometryKey({...p,detail:32}),key);
  else assert.notEqual(geometryKey({...p,detail:32}),key);
 }
 assert.equal(new Set(['box','sphere','cylinder','plane'].map(shape=>geometryKey({...defaults(),shape}))).size,4);
});
