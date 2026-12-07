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
