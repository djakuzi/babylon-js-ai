import test from 'node:test';
import assert from 'node:assert/strict';
import {project,boxFaces,floorGrid,heroCube,station} from '../../../courses/babylon/assets/illustrations/isometricModel.ts';
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,a+' != '+b);
const delta=(a,b)=>b.map((n,i)=>n-a[i]);
test('orthographic isometric axes have equal scale and translated edges stay parallel',()=>{
 const p=project([240,220],34),o=p([0,0,0]);
 for(const axis of [[1,0,0],[0,1,0],[0,0,1]])close(Math.hypot(...delta(o,p(axis))),34);
 const f=boxFaces(heroCube);
 for(const face of Object.values(f)){
  const [a,b,c,d]=face.map(p);
  delta(a,b).forEach((n,i)=>close(n,delta(d,c)[i]));
  delta(b,c).forEach((n,i)=>close(n,delta(a,d)[i]));
 }
 const lines=floorGrid(-3,3,-3,3,0);
 assert.equal(lines.length,14);
 for(const [a,b] of lines){assert.equal(a[1],0);assert.equal(b[1],0);assert.ok(a[0]===b[0]||a[2]===b[2]);}
});
test('station uses specification dimensions and grounded modules',()=>{
 const dims=b=>delta(b.min,b.max);
 for(const [key,expected] of Object.entries({platform:[18,.4,12],habitat:[4,2.6,3],lab:[4,2.6,3],antenna:[.6,4,.6]}))dims(station[key]).forEach((v,i)=>close(v,expected[i]));
 close(station.lab.min[0]-station.habitat.max[0],1);
 close(station.connector.min[0],station.habitat.max[0]);
 close(station.connector.max[0],station.lab.min[0]);
 for(const key of ['habitat','lab','connector','antenna'])close(station[key].min[1],station.platform.max[1]);
 close(station.solarPanel.max[0]-station.solarPanel.min[0],4);
 close(station.solarPanel.max[2]-station.solarPanel.min[2],2);
});
test('visible face vertices remain inside each drawing with margins',()=>{
 for(const [p,boxes,height] of [[project([240,220],34),[heroCube],360],[project([240,179],14),Object.values(station),330]]){
  for(const bounds of boxes)for(const face of Object.values(boxFaces(bounds)))for(const point of face){
   const [x,y]=p(point);assert.ok(x>=20&&x<=460&&y>=35&&y<=height-30);
  }
 }
});
