import test from 'node:test';
import assert from 'node:assert/strict';
import {frameVertices,frameProjection,frameResolution,projectPoint,worldDiagram} from '../../../labs/introduction/frameModel.ts';
import {coverage} from '../../../labs/introduction/rasterMath.ts';
import {handednessPoint,handednessDiagram,anglePoint,angleArrow} from '../../../labs/mathematics/vectorMath.ts';
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-10,a+' != '+b);
test('projection uses the same three vertices and preserves ray direction',()=>{
 const projected=frameProjection();
 for(let i=0;i<3;i++){
  const [x,y,z]=frameVertices[i];const [u,v]=projected[i];
  close((u-.5)*z,x);close((.5-v)*z,y);
  assert.deepEqual(projectPoint([x*2,y*2,z*2]),projected[i]);
  assert.ok(worldDiagram(frameVertices[i]).every(Number.isFinite));
 }
 assert.throws(()=>projectPoint([1,1,0]));
 const raster=coverage(projected,frameResolution);
 assert.equal(raster.length,144);
 assert.ok(raster.some(Boolean)&&raster.some(x=>!x));
});
test('handedness reverses Z coordinates and axis, not physical P',()=>{
 for(let z=-3;z<=3;z++){
  const lh=handednessPoint(z,false),rh=handednessPoint(z,true);
  assert.equal(lh[2]+rh[2],0);
  assert.deepEqual(handednessDiagram(lh,false),handednessDiagram(rh,true));
 }
 const o=handednessDiagram([0,0,0],false),a=handednessDiagram([0,0,1],false),b=handednessDiagram([0,0,1],true);
 assert.deepEqual([a[0]+b[0],a[1]+b[1]],[2*o[0],2*o[1]]);
});
test('full turns share endpoint but arrow directions are opposite',()=>{
 const a=anglePoint(360),b=anglePoint(-360);close(a[0],b[0]);close(a[1],b[1]);
 const positive=angleArrow(360),negative=angleArrow(-360);
 assert.ok(positive[1][1]>positive[0][1]);
 assert.ok(negative[1][1]<negative[0][1]);
 assert.deepEqual(angleArrow(0),[]);
 for(const angle of [-360,-180,-90,90,180,360]){
  const p=anglePoint(angle);close(Math.hypot(p[0]-120,p[1]-100),76);
 }
});

import {quadDiagram,quadIndices,windingArrows} from '../../../labs/geometry/geometryModel.ts';
import {vectorArrowhead} from '../../../labs/mathematics/vectorMath.ts';

test('arrows follow every directed edge in both triangle windings',()=>{
 for(const second of [false,true])for(const reverse of [false,true]){
  const indices=quadIndices(second,reverse),arrows=windingArrows(indices);
  assert.equal(arrows.length,indices.length);
  for(const arrow of arrows){
   const i=arrow.triangle*3,a=quadDiagram[indices[i+arrow.edge]],b=quadDiagram[indices[i+(arrow.edge+1)%3]];
   const dx=b[0]-a[0],dy=b[1]-a[1];
   assert.ok((arrow.tip[0]-arrow.start[0])*dx+(arrow.tip[1]-arrow.start[1])*dy>0);
   close((arrow.tip[0]-arrow.start[0])*dy-(arrow.tip[1]-arrow.start[1])*dx,0);
   assert.ok((arrow.tip[0]-arrow.left[0])*dx+(arrow.tip[1]-arrow.left[1])*dy>0);
  }
 }
});
test('3D arrowhead wings stay behind their endpoint including vertical and zero vectors',()=>{
 for(const end of [[0,0,0],[0,2,0],[1,0,0],[-1,2,3],[.001,0,0]]){
  const start=[0,0,0],heads=vectorArrowhead(start,end);
  for(const [a,tip,b] of heads){
   assert.deepEqual(tip,end);assert.ok([...a,...b].every(Number.isFinite));
   for(const wing of [a,b]){
    const dot=wing.reduce((sum,v,i)=>sum+(end[i]-v)*end[i],0);
    if(end.some(Boolean))assert.ok(dot>0);else assert.equal(dot,0);
   }
  }
 }
});
