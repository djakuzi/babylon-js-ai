import test from 'node:test';
import assert from 'node:assert/strict';
import { add,subtract,length,distance,radians,degrees,geometry,defaults,vectorCode } from '../../../courses/babylon/laboratories/mathematics/vectorMath.ts';
test('addition and subtraction preserve operands',()=>{const a=[1,2,-1],b=[2,0,1];assert.deepEqual(add(a,b),[3,2,0]);assert.deepEqual(subtract(b,a),[1,-2,2]);assert.deepEqual(a,[1,2,-1]);});
test('distance is symmetric, nonnegative and translation invariant',()=>{const a=[1,2,-1],b=[2,0,1],t=[-4,2,1];assert.equal(distance(a,b),3);assert.equal(distance(b,a),3);assert.equal(distance(add(a,t),add(b,t)),3);assert.equal(distance(a,a),0);});
test('3D length includes every component',()=>{assert.equal(length([2,3,6]),7);assert.equal(length([0,0,0]),0);});
test('sum and displacement geometry follow the selected semantic',()=>{assert.deepEqual(geometry(defaults('sum')).end,[3,2,0]);assert.deepEqual(geometry(defaults('difference')).delta,[1,-2,2]);});
test('code uses B minus A for displacement',()=>assert.match(vectorCode(defaults('difference')), /b.subtract\(a\)/));
test('angle conversions cover negative and full turns',()=>{assert.equal(radians(180),Math.PI);assert.equal(radians(-90),-Math.PI/2);assert.equal(degrees(2*Math.PI),360);});

test('coincident endpoints are recognized in difference and distance modes',()=>{for(const mode of ['difference','distance']){const g=geometry({mode,a:[1,2,-1],b:[1,2,-1]});assert.equal(g.coincident,true);assert.equal(g.distance,0);assert.deepEqual(g.delta,[0,0,0]);}});
test('zero displacement is coincident in sum mode even away from origin',()=>{const g=geometry({mode:'sum',a:[-2,3,1],b:[0,0,0]});assert.equal(g.coincident,true);assert.deepEqual(g.end,[-2,3,1]);assert.equal(geometry({mode:'sum',a:[-2,3,1],b:[0,1,0]}).coincident,false);});


// Verify the lesson's actual Babylon.js API semantics alongside the pure model.
import { Vector3 } from '@babylonjs/core';
test('Vector3 lesson: clone and copyFrom preserve independent values and destination identity',()=>{
 const spawn=new Vector3(1,0,2);
 const copy=spawn.clone();
 copy.z=-3;
 const position=Vector3.Zero(),reference=position;
 position.copyFrom(copy);
 copy.z=0;
 assert.equal(position,reference);
 assert.notEqual(copy,spawn);
 assert.deepEqual(spawn.asArray(),[1,0,2]);
 assert.deepEqual(position.asArray(),[1,0,-3]);
});
test('displacement lesson: shared translation and reversed endpoints',()=>{
 const a=[-2,1,3],b=[1,1,-1],t=[2,0,0];
 assert.deepEqual(subtract(b,a),[3,0,-4]);
 assert.deepEqual(subtract(add(b,t),add(a,t)),[3,0,-4]);
 assert.deepEqual(subtract(a,b),[-3,0,4]);
});
test('addition lesson: successive moves retain original copy',()=>{
 const position=Vector3.Zero(),original=position.clone();
 const moves=[[2,0,0],[0,1,-1],[-2,0,3]];
 const expected=[[2,0,0],[2,1,-1],[0,1,2]];
 moves.forEach((v,i)=>{
  position.addInPlace(new Vector3(...v));
  assert.deepEqual(position.asArray(),expected[i]);
 });
 assert.deepEqual(original.asArray(),[0,0,0]);
});
test('distance lesson: interaction boundary is inclusive',()=>{
 const origin=Vector3.Zero();
 for(const [p,expected] of [[[3,0,4],5],[[0,6,0],6],[[-3,0,-4],5],[[0,0,0],0]]){
  const actual=Vector3.Distance(new Vector3(...p),origin);
  assert.equal(actual,expected);
  assert.equal(distance(p,[0,0,0]),expected);
  assert.equal(actual<=5,expected!==6);
 }
});


test('Mathematics examples: reference assignment, arithmetic and distance through real Vector3',()=>{
 const a=new Vector3(1,2,3),alias=a;alias.x=9;assert.equal(a.x,9);
 const copy=a.clone();copy.y=0;assert.equal(a.y,2);
 const p=new Vector3(1,2,-1),q=new Vector3(2,0,1);
 const sum=p.add(q),delta=q.subtract(p);
 assert.deepEqual(sum.asArray(),[3,2,0]);assert.deepEqual(delta.asArray(),[1,-2,2]);
 assert.deepEqual(p.asArray(),[1,2,-1]);assert.deepEqual(q.asArray(),[2,0,1]);
 assert.deepEqual(sum.subtract(p).asArray(),[2,0,1]);
 assert.equal(delta.length(),3);assert.equal(Vector3.Distance(p,q),3);assert.equal(Vector3.Distance(q,p),3);assert.equal(Vector3.Distance(p,p),0);
 for(const [position,expected] of [[[2,0,0],true],[[2.01,0,0],false],[[0,0,0],true]])assert.equal(Vector3.Distance(new Vector3(...position),Vector3.Zero())<=2,expected);
 p.addInPlace(q);assert.deepEqual(p.asArray(),[3,2,0]);
});
