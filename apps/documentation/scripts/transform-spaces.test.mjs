import test from 'node:test';
import assert from 'node:assert/strict';
import {defaultsFor,spaceCode,transformPoint} from '../src/demonstrations/transform/spaceMath.ts';
test('world and local modes produce distinct calls',()=>{assert.match(spaceCode(defaultsFor('space')), /Space.WORLD/);assert.match(spaceCode({...defaultsFor('space'),local:true}), /Space.LOCAL/);});
test('edge pivot uses local x = -1',()=>assert.match(spaceCode({...defaultsFor('pivot'),edge:true}), /new Vector3\(-1, 0, 0\)/));
test('pivot is set before rotation',()=>{const c=spaceCode({...defaultsFor('pivot'),angle:90});assert.ok(c.indexOf('setPivotPoint')<c.lastIndexOf('rotation.y'));});
test('nonuniform scaling and rotation do not commute',()=>{const a=transformPoint([1,0],2,90,'scale-rotate'),b=transformPoint([1,0],2,90,'rotate-scale');assert.ok(Math.abs(a[1]-2)<1e-9);assert.ok(Math.abs(b[1]-1)<1e-9);});
test('identity preserves points',()=>assert.deepEqual(transformPoint([1,2],1,0,'scale-rotate'),[1,2]));
