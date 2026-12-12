import test from 'node:test';
import assert from 'node:assert/strict';
import { defaults, sizeScale, firstSceneCode, firstSceneTeachingView } from '../../../courses/babylon/laboratories/first-scene/parameters.ts';
test('initial geometry retains unit scale',()=>assert.equal(sizeScale(defaults().size),1));
test('size conversion matches base geometry',()=>assert.equal(sizeScale(3),2));
test('code represents mesh and light toggles and background',()=>{
  const text=firstSceneCode({...defaults(),mesh:false,light:false,size:3,background:'day'});
  for(const fragment of ['mesh.setEnabled(false)','light.setEnabled(false)','mesh.scaling.setAll(2)','new Color4(0.72, 0.78, 0.85, 1)']) assert.ok(text.includes(fragment));
});

test('fixed Scene Builder view fits every corner at maximum size',()=>{
 const {alpha,beta,radius,fov}=firstSceneTeachingView;
 const eye=[Math.cos(alpha)*Math.sin(beta),Math.cos(beta),Math.sin(alpha)*Math.sin(beta)].map(v=>v*radius);
 const forward=eye.map(v=>-v/radius);
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const dot=(a,b)=>a.reduce((sum,v,i)=>sum+v*b[i],0);
 const raw=cross([0,1,0],forward),right=raw.map(v=>v/Math.hypot(...raw)),up=cross(forward,right);
 const halfHeight=Math.tan(fov/2);
 // All canvas modes have aspect >= 4:3 at the intended teaching view.
 for(const x of [-1.5,1.5])for(const y of [-1.5,1.5])for(const z of [-1.5,1.5]){
  const p=[x,y,z].map((v,i)=>v-eye[i]),depth=dot(p,forward);
  assert.ok(depth>0);
  assert.ok(Math.abs(dot(p,right)/(depth*halfHeight*(4/3)))<.9);
  assert.ok(Math.abs(dot(p,up)/(depth*halfHeight))<.9);
 }
});
