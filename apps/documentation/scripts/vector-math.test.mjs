import test from 'node:test';
import assert from 'node:assert/strict';
import { add,subtract,length,distance,radians,degrees,geometry,defaults,vectorCode } from '../src/demonstrations/mathematics/vectorMath.ts';
test('addition and subtraction preserve operands',()=>{const a=[1,2,-1],b=[2,0,1];assert.deepEqual(add(a,b),[3,2,0]);assert.deepEqual(subtract(b,a),[1,-2,2]);assert.deepEqual(a,[1,2,-1]);});
test('distance is symmetric, nonnegative and translation invariant',()=>{const a=[1,2,-1],b=[2,0,1],t=[-4,2,1];assert.equal(distance(a,b),3);assert.equal(distance(b,a),3);assert.equal(distance(add(a,t),add(b,t)),3);assert.equal(distance(a,a),0);});
test('3D length includes every component',()=>{assert.equal(length([2,3,6]),7);assert.equal(length([0,0,0]),0);});
test('sum and displacement geometry follow the selected semantic',()=>{assert.deepEqual(geometry(defaults('sum')).end,[3,2,0]);assert.deepEqual(geometry(defaults('difference')).delta,[1,-2,2]);});
test('code uses B minus A for displacement',()=>assert.match(vectorCode(defaults('difference')), /b.subtract\(a\)/));
test('angle conversions cover negative and full turns',()=>{assert.equal(radians(180),Math.PI);assert.equal(radians(-90),-Math.PI/2);assert.equal(degrees(2*Math.PI),360);});

test('coincident endpoints are recognized in difference and distance modes',()=>{for(const mode of ['difference','distance']){const g=geometry({mode,a:[1,2,-1],b:[1,2,-1]});assert.equal(g.coincident,true);assert.equal(g.distance,0);assert.deepEqual(g.delta,[0,0,0]);}});
test('zero displacement is coincident in sum mode even away from origin',()=>{const g=geometry({mode:'sum',a:[-2,3,1],b:[0,0,0]});assert.equal(g.coincident,true);assert.deepEqual(g.end,[-2,3,1]);assert.equal(geometry({mode:'sum',a:[-2,3,1],b:[0,1,0]}).coincident,false);});
