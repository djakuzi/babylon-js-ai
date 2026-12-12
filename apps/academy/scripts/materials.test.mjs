import test from 'node:test';
import assert from 'node:assert/strict';
import {defaults,channels,blend,code} from '../../../courses/babylon/laboratories/materials/materialModel.ts';
test('hex channels normalized',()=>assert.deepEqual(channels('#ff8000'),[1,128/255,0]));
test('opaque and transparent limits',()=>{assert.equal(blend(240,40,1),240);assert.equal(blend(240,40,0),40);});
test('half blend interpolates channels',()=>assert.equal(blend(240,40,.5),140));
test('alpha mode and wireframe presets',()=>{assert.equal(defaults('alpha').alpha,.5);assert.equal(defaults('wireframe').wireframe,true);});
test('shared assignment is represented in code',()=>assert.match(code({...defaults(),shared:true}),/box.material = material;/));
test('emissive preset disables light and keeps emission',()=>{const p=defaults('emissive');assert.equal(p.light,false);assert.notEqual(p.emissive,'#000000');assert.match(code(p),/light.setEnabled\(false\)/);});

import {alphaSamples,layerRegions,diffuseChannels,specularProfile,specularPlotPoint,twoLayers} from '../../../courses/babylon/laboratories/materials/materialModel.ts';
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-10,a+' != '+b);
test('overlap illustration uses the same composition as numeric output',()=>{
 const {orange,blue,background}=alphaSamples;
 for(const reverse of [false,true]){
  assert.deepEqual(layerRegions(0,reverse),{orangeOnly:background,blueOnly:background,overlap:background,background});
  assert.deepEqual(layerRegions(1,reverse).overlap,reverse?blue:orange);
  for(const a of [.05,.25,.5,.75,.95]){
   const regions=layerRegions(a,reverse);
   assert.deepEqual(regions.overlap,twoLayers(orange,blue,background,a,reverse));
   regions.overlap.forEach((v,i)=>close(v,((reverse?blue:orange)[i])*a+((reverse?orange:blue)[i])*a*(1-a)+background[i]*(1-a)**2));
  }
 }
 assert.deepEqual(layerRegions(.5,false).overlap,[137.5,90,90]);
 assert.deepEqual(layerRegions(.5,true).overlap,[87.5,90,127.5]);
});
test('diffuse teaching product isolates independent channels',()=>{
 assert.deepEqual(diffuseChannels('#ff0000','#0000ff'),[0,0,0]);
 assert.deepEqual(diffuseChannels('#4080ff','#ffffff'),channels('#4080ff'));
 assert.deepEqual(diffuseChannels('#ffffff','#000000'),[0,0,0]);
});
test('cosine power concentrates the illustrative specular profile',()=>{
 for(const power of [4,32,64,128]){
  close(specularProfile(0,power),1);close(specularProfile(90,power),0);
 }
 for(const angle of [5,15,30,60])assert.ok(specularProfile(angle,128)<specularProfile(angle,4));
 close(Math.pow(.9,4),.6561);
 close(Math.pow(.9,64),.001179018457773858);
});

test('wireframe preset adds an explicit constant emissive contribution for line contrast',()=>{const p=defaults('wireframe');assert.equal(p.emissive,'#608090');assert.equal(defaults('material').emissive,'#000000');assert.ok(code(p).includes('material.emissiveColor = Color3.FromHexString("#608090");'));assert.ok(code({...p,wireframe:false}).includes('material.emissiveColor = Color3.FromHexString("#608090");'));});

test('specular chart shares axes and reference curve across all slider states',()=>{
 for(let power=4;power<=128;power+=4){
  assert.deepEqual(specularPlotPoint(0,power),[34,18]);
  let previous=18;
  for(let angle=0;angle<=90;angle++){
   const [x,y]=specularPlotPoint(angle,power);
   assert.ok(x>=34&&x<=282&&y>=18&&y<=118);
   assert.ok(y>=previous-1e-10);previous=y;
   assert.ok(y>=specularPlotPoint(angle,4)[1]-1e-10);
  }
  close(specularPlotPoint(90,power)[1],118);
 }
});
