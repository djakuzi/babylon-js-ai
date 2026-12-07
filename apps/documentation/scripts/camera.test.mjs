import test from 'node:test';
import assert from 'node:assert/strict';
import {defaults,orthoBounds,perspectiveHeight,projectionCode} from '../src/demonstrations/cameras/cameraMath.ts';
test('perspective section doubles with depth',()=>assert.equal(perspectiveHeight(10,60),2*perspectiveHeight(5,60)));
test('90 degree section width equals twice depth',()=>assert.ok(Math.abs(perspectiveHeight(5,90)-10)<1e-9));
test('orthographic bounds preserve aspect',()=>assert.deepEqual(orthoBounds(6,2),{left:-6,right:6,bottom:-3,top:3}));
test('perspective code sets vertical field of view',()=>assert.match(projectionCode(defaults()),/FOVMODE_VERTICAL_FIXED/));
test('orthographic code uses bounds and not FOV',()=>{const c=projectionCode({...defaults(),projection:'orthographic'});assert.match(c,/orthoTop/);assert.doesNotMatch(c,/camera.fov/);});
test('clipping defaults form a positive valid interval',()=>{const p=defaults();assert.ok(p.near>0&&p.far>p.near);});
