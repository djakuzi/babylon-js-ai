import test from 'node:test';
import assert from 'node:assert/strict';
import {defaults,ray,rgb,coneRadius,lightCode} from '../src/demonstrations/lighting/lightModel.ts';
test('ray always points downward',()=>{for(const a of [-180,-90,0,90,180])assert.equal(ray(a)[1],-1);});
test('opposite azimuth reverses horizontal component',()=>assert.ok(Math.abs(ray(0)[2]+ray(180)[2])<1e-9));
test('90 degree full cone has radius equal to axial distance',()=>assert.ok(Math.abs(coneRadius(3,90)-3)<1e-9));
test('RGB components are normalized',()=>assert.deepEqual(rgb('#ff0080'),[1,0,128/255]));
test('local lights expose range and spot angle',()=>{assert.match(lightCode(defaults('point')), /key.range = 10/);assert.match(lightCode(defaults('spot')), /55 \* Math.PI \/ 180/);assert.doesNotMatch(lightCode(defaults('directional')), /key.range/);});
test('hemisphere code includes ground and fill state',()=>{const c=lightCode(defaults('hemispheric',true));assert.match(c,/key.groundColor/);assert.match(c,/fill.setEnabled\(true\)/);});
