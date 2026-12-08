import test from 'node:test';
import assert from 'node:assert/strict';
import {NullEngine,Scene,MeshBuilder,StandardMaterial,Color3,Vector3,UniversalCamera,PointLight} from '@babylonjs/core';
import {twoLayers} from '../../../labs/materials/materialModel.ts';
function withScene(run){const engine=new NullEngine();const scene=new Scene(engine);try{return run(scene);}finally{try{scene.dispose();}finally{engine.dispose();}}}
test('source-over with two layers is order-dependent without intermediate rounding',()=>{
 const red=[240,110,60],blue=[40,110,210],back=[30,30,30];
 assert.deepEqual(twoLayers(red,blue,back,.5,false),[137.5,90,90]);
 assert.deepEqual(twoLayers(red,blue,back,.5,true),[87.5,90,127.5]);
 assert.deepEqual(twoLayers(red,blue,back,0,false),back);
});
test('shared material and cloned material have independent color state',()=>withScene(scene=>{
 const a=MeshBuilder.CreateBox('a',{},scene),b=MeshBuilder.CreateBox('b',{},scene);
 const mat=new StandardMaterial('paint',scene);a.material=mat;b.material=mat;
 mat.diffuseColor=Color3.Red();assert.equal(a.material,b.material);
 const clone=mat.clone('copy');assert.ok(clone);b.material=clone;clone.diffuseColor=Color3.Blue();
 assert.deepEqual(a.material.diffuseColor.asArray(),[1,0,0]);assert.deepEqual(b.material.diffuseColor.asArray(),[0,0,1]);
}));
test('Color3.FromHexString preserves normalized channel values',()=>{const c=Color3.FromHexString('#4080ff');assert.deepEqual(c.asArray(),[64/255,128/255,1]);});
test('alpha and wireframe do not change enabled state or geometry',()=>withScene(scene=>{
 const box=MeshBuilder.CreateBox('box',{},scene),mat=new StandardMaterial('mat',scene);box.material=mat;
 const geometry=box.geometry;mat.alpha=0;mat.wireframe=true;
 assert.equal(box.isEnabled(),true);assert.equal(box.geometry,geometry);assert.equal(box.getTotalVertices(),24);assert.equal(box.getTotalIndices(),36);
}));
test('emissive material does not register a light source',()=>withScene(scene=>{
 const mat=new StandardMaterial('signal',scene);mat.emissiveColor=Color3.Red();assert.equal(scene.lights.length,0);
 const point=new PointLight('lamp',Vector3.Up(),scene);point.setEnabled(false);assert.equal(scene.lights.length,1);assert.equal(point.isEnabled(),false);
}));
test('disabled mesh is registered until disposed; shared material survives default mesh disposal',()=>withScene(scene=>{
 const a=MeshBuilder.CreateBox('a',{},scene),b=MeshBuilder.CreateBox('b',{},scene),mat=new StandardMaterial('shared',scene);a.material=mat;b.material=mat;
 a.setEnabled(false);assert.equal(scene.meshes.length,2);assert.equal(scene.getMeshByName('a'),a);
 a.dispose();assert.equal(scene.meshes.length,1);assert.equal(scene.getMeshByName('a'),null);assert.equal(b.material,mat);assert.ok(scene.materials.includes(mat));
}));
test('registered vertex and index totals count disabled objects too',()=>withScene(scene=>{
 const c=new UniversalCamera('observer',new Vector3(0,0,-8),scene);c.setTarget(Vector3.Zero());scene.activeCamera=c;
 const a=MeshBuilder.CreateBox('a',{},scene);MeshBuilder.CreateBox('b',{},scene);a.setEnabled(false);
 assert.equal(scene.meshes.reduce((n,m)=>n+m.getTotalVertices(),0),48);
 assert.equal(scene.meshes.reduce((n,m)=>n+m.getTotalIndices(),0),72);
}));

import {depthRange} from '../../../labs/debugging/debugModel.ts';
test('debug container is clipped by Near while control beacon remains inside depth range',()=>withScene(scene=>{
 const camera=new UniversalCamera('observer',new Vector3(0,2,-8),scene);
 camera.setTarget(new Vector3(0,1,0));camera.maxZ=40;scene.activeCamera=camera;
 const box=MeshBuilder.CreateBox('container',{width:3,height:2,depth:.8},scene);box.position.y=1;box.rotation.y=Math.PI/2;
 const beacon=MeshBuilder.CreateSphere('reference-beacon',{diameter:.6},scene);beacon.position.set(1.7,1,5);
 const measure=mesh=>{
  mesh.computeWorldMatrix(true);
  return depthRange(mesh.getBoundingInfo().boundingBox.vectorsWorld.map(v=>Vector3.TransformCoordinates(v,camera.getViewMatrix(true)).z),camera.minZ,camera.maxZ);
 };
 camera.minZ=.1;assert.equal(measure(box).state,'inside-depth');
 camera.minZ=10;assert.equal(measure(box).state,'outside-near');assert.equal(measure(beacon).state,'inside-depth');
}));
