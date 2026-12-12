import test from 'node:test';
import assert from 'node:assert/strict';
import {defaults,orthoBounds,perspectiveHeight,projectionCode} from '../../../courses/babylon/laboratories/cameras/cameraMath.ts';
test('perspective section doubles with depth',()=>assert.equal(perspectiveHeight(10,60),2*perspectiveHeight(5,60)));
test('90 degree section width equals twice depth',()=>assert.ok(Math.abs(perspectiveHeight(5,90)-10)<1e-9));
test('orthographic bounds preserve aspect',()=>assert.deepEqual(orthoBounds(6,2),{left:-6,right:6,bottom:-3,top:3}));
test('perspective code sets vertical field of view',()=>assert.match(projectionCode(defaults()),/FOVMODE_VERTICAL_FIXED/));
test('orthographic code uses bounds and not FOV',()=>{const c=projectionCode({...defaults(),projection:'orthographic'});assert.match(c,/orthoTop/);assert.doesNotMatch(c,/camera.fov/);});
test('clipping defaults form a positive valid interval',()=>{const p=defaults();assert.ok(p.near>0&&p.far>p.near);});

import {cameraDefaults,targetDistance,horizontalFov,planarHeightFraction} from '../../../courses/babylon/laboratories/cameras/cameraMath.ts';
test('focus selects the correct initial projection',()=>{
 assert.equal(cameraDefaults('orthographic').projection,'orthographic');
 for(const focus of ['camera','target','perspective','fov','clipping'])assert.equal(cameraDefaults(focus).projection,'perspective');
});
test('target section depth equals Euclidean distance along the view',()=>{
 const p={...defaults(),distance:7,targetX:2};
 assert.ok(Math.abs(targetDistance(p)-Math.sqrt(53))<1e-12);
 assert.ok(perspectiveHeight(targetDistance(p),p.fov)>perspectiveHeight(p.distance,p.fov));
 assert.equal(targetDistance(defaults()),7);
});
test('vertical FOV and aspect produce horizontal FOV',()=>{
 assert.ok(Math.abs(horizontalFov(60,16/9)-91.49284451967722)<1e-8);
 assert.ok(Math.abs(horizontalFov(60,1)-60)<1e-8);
});
test('planar fractions preserve depth and FOV invariants',()=>{
 const p=defaults(),a=planarHeightFraction(p,7),b=planarHeightFraction(p,11);
 assert.ok(Math.abs(a/b-11/7)<1e-10);
 for(const fov of [30,90]){
  const q={...p,fov};
  assert.ok(Math.abs(planarHeightFraction(q,7)/planarHeightFraction(q,11)-a/b)<1e-10);
 }
 const ortho=cameraDefaults('orthographic');
 assert.equal(planarHeightFraction(ortho,7),planarHeightFraction(ortho,11));
 assert.equal(planarHeightFraction(ortho,7),.25);
 assert.equal(planarHeightFraction(p,0),null);
});
