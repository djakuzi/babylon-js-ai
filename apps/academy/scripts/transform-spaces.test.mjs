import test from 'node:test';
import assert from 'node:assert/strict';
import {defaultsFor,spaceCode,transformPoint} from '../../../courses/babylon/laboratories/transform/spaceMath.ts';
test('world and local modes produce distinct calls',()=>{assert.match(spaceCode(defaultsFor('space')), /Space.WORLD/);assert.match(spaceCode({...defaultsFor('space'),local:true}), /Space.LOCAL/);});
test('edge pivot uses local x = -1',()=>assert.match(spaceCode({...defaultsFor('pivot'),edge:true}), /new Vector3\(-1, 0, 0\)/));
test('pivot is set before rotation',()=>{const c=spaceCode({...defaultsFor('pivot'),angle:90});assert.ok(c.indexOf('setPivotPoint')<c.lastIndexOf('rotation.y'));});
test('nonuniform scaling and rotation do not commute',()=>{const a=transformPoint([1,0],2,90,'scale-rotate'),b=transformPoint([1,0],2,90,'rotate-scale');assert.ok(Math.abs(a[1]-2)<1e-9);assert.ok(Math.abs(b[1]-1)<1e-9);});
test('identity preserves points',()=>assert.deepEqual(transformPoint([1,2],1,0,'scale-rotate'),[1,2]));

import {defaults,initialField,matchesTarget,scaledDimensions,subjectDimensions,targetFor} from '../../../courses/babylon/laboratories/transform/parameters.ts';
test('each lesson uses an independent transformation target',()=>{
 for(const focus of ['combined','position','rotation','scaling','nonuniform']){
  assert.equal(matchesTarget(defaults(),focus),false);
  const p=targetFor(focus);
  assert.equal(matchesTarget(p,focus),true);
  assert.equal(matchesTarget({...p,position:[p.position[0]+.1,p.position[1],p.position[2]]},focus),false);
 }
 assert.equal(initialField('rotation'),'rotation');
 assert.equal(initialField('nonuniform'),'scale');
 assert.equal(initialField('position'),'position');
});
test('local dimensions share canonical geometry and scale',()=>{
 assert.deepEqual(scaledDimensions([1,1,1]),subjectDimensions);
 assert.deepEqual(scaledDimensions([2,.5,1]),[3.2,.6,.9]);
 assert.deepEqual(scaledDimensions([.5,.5,.5]),[.8,.6,.45]);
});

test('all composition slider states preserve finite vertices inside the drawing',()=>{
 const vertices=[[-1,-.5],[1,-.5],[1,.5],[-1,.5]];
 for(const scale of [.5,1,1.5,2])for(let angle=0;angle<=180;angle+=15)for(const order of ['scale-rotate','rotate-scale']){
  const points=vertices.map(v=>transformPoint(v,scale,angle,order));
  for(const [x,y] of points){assert.ok(Number.isFinite(x)&&Number.isFinite(y));assert.ok(140+37*x>=10&&140+37*x<=270&&105-37*y>=10&&105-37*y<=200);}
  const area=Math.abs(points.reduce((sum,p,i)=>{const q=points[(i+1)%points.length];return sum+p[0]*q[1]-p[1]*q[0];},0))/2;
  assert.ok(Math.abs(area-2*scale)<1e-9,'Both orders have the same area, though orientation and shape may differ');
 }
});
