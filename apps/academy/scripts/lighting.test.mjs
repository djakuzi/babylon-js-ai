import test from 'node:test';
import assert from 'node:assert/strict';
import {defaults,ray,rgb,coneRadius,lightCode} from '../../../courses/babylon/laboratories/lighting/lightModel.ts';
test('ray always points downward',()=>{for(const a of [-180,-90,0,90,180])assert.equal(ray(a)[1],-1);});
test('opposite azimuth reverses horizontal component',()=>assert.ok(Math.abs(ray(0)[2]+ray(180)[2])<1e-9));
test('90 degree full cone has radius equal to axial distance',()=>assert.ok(Math.abs(coneRadius(3,90)-3)<1e-9));
test('RGB components are normalized',()=>assert.deepEqual(rgb('#ff0080'),[1,0,128/255]));
test('local lights expose range and spot angle',()=>{assert.match(lightCode(defaults('point')), /key.range = 10/);assert.match(lightCode(defaults('spot')), /55 \* Math.PI \/ 180/);assert.doesNotMatch(lightCode(defaults('directional')), /key.range/);});
test('hemisphere code includes ground and fill state',()=>{const c=lightCode(defaults('hemispheric',true));assert.match(c,/key.groundColor/);assert.match(c,/fill.setEnabled\(true\)/);});

import {unitRay,spotGuide,directionGuide,diffuseFactor,spotTeachingView} from '../../../courses/babylon/laboratories/lighting/lightModel.ts';
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,a+' != '+b);
const sub=(a,b)=>a.map((x,i)=>x-b[i]);
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
test('spot cross section is perpendicular to the actual light direction',()=>{
 for(const azimuth of [-180,-90,0,45,90,180])for(const angle of [20,55,100]){
  const p={...defaults('spot'),x:2,height:5,azimuth,angle};
  const d=unitRay(azimuth),g=spotGuide(p);
  close(Math.hypot(...d),1);close(dot(sub(g.center,g.origin),d),3);
  assert.equal(g.lines[0].length,33);assert.equal(g.lines.length,5);
  for(const point of g.lines[0]){
   close(dot(sub(point,g.origin),d),3);
   close(Math.hypot(...sub(point,g.center)),coneRadius(3,angle));
  }
  assert.ok(Math.hypot(...sub(g.lines[0][0],g.lines[0][32]))<1e-9);
  for(const [origin,end] of g.lines.slice(1)){assert.deepEqual(origin,g.origin);close(Math.hypot(...sub(end,g.center)),g.radius);}
 }
});
test('direction guide distinguishes emitted rays and hemisphere sky',()=>{
 for(const azimuth of [-90,0,90]){
  const d=unitRay(azimuth);
  for(const kind of ['directional','spot','hemispheric']){
   const p={...defaults(kind),azimuth};const [a,b]=directionGuide(p);
   close(dot(sub(b,a),d),kind==='hemispheric'?-2:3);
   if(kind==='spot')assert.deepEqual(a,[0,4,-2]);
  }
 }
});
test('diffuse teaching factor uses direction toward light',()=>{
 close(diffuseFactor(0),1);close(diffuseFactor(60),.5);close(diffuseFactor(90),0);assert.equal(diffuseFactor(120),0);
});

test('spot teaching view frames the complete ideal section at the default source position',()=>{
 const view=spotTeachingView;
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const unit=v=>v.map(x=>x/Math.hypot(...v));
 const offset=[Math.cos(view.alpha)*Math.sin(view.beta),Math.cos(view.beta),Math.sin(view.alpha)*Math.sin(view.beta)].map(x=>x*view.radius);
 const position=view.target.map((x,i)=>x+offset[i]),forward=unit(sub(view.target,position));
 const right=unit(cross([0,1,0],forward)),up=cross(forward,right),halfHeight=Math.tan(view.fov/2);
 let points=0;
 for(let azimuth=-180;azimuth<=180;azimuth+=15)for(let angle=20;angle<=100;angle+=5){
  const g=spotGuide({...defaults('spot'),azimuth,angle});
  for(const p of [g.origin,...g.lines[0]]){
   const relative=sub(p,position),depth=dot(relative,forward);
   assert.ok(depth>0);
   // Minimum teaching canvas aspect 4:3. Both axes retain a margin.
   assert.ok(Math.abs(dot(relative,right)/(depth*halfHeight*(4/3)))<.9,'horizontal: '+azimuth+'/'+angle);
   assert.ok(Math.abs(dot(relative,up)/(depth*halfHeight))<.9,'vertical: '+azimuth+'/'+angle);
   points++;
  }
 }
 assert.equal(points,14450);
});
