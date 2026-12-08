import test from 'node:test';
import assert from 'node:assert/strict';
import {NullEngine,Scene,MeshBuilder,VertexBuffer,VertexData,Vector3,Axis,Space,StandardMaterial} from '@babylonjs/core';
function withScene(run){const engine=new NullEngine();const scene=new Scene(engine);try{return run(scene);}finally{try{scene.dispose();}finally{engine.dispose();}}}
const near=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-5,`${actual} != ${expected}`);
const point=(actual,expected)=>actual.asArray().forEach((v,i)=>near(v,expected[i]));
test('Babylon default box contains 24 records, 8 unique positions, 36 indices',()=>withScene(scene=>{
 const mesh=MeshBuilder.CreateBox('box',{size:2},scene);
 const vertices=mesh.getVerticesData(VertexBuffer.PositionKind);
 assert.equal(mesh.getTotalVertices(),24);assert.equal(mesh.getTotalIndices(),36);
 const unique=new Set();for(let i=0;i<vertices.length;i+=3)unique.add(Array.from(vertices.slice(i,i+3)).join(','));
 assert.equal(unique.size,8);
}));
test('Babylon clone shares geometry but independent transform and can separate geometry',()=>withScene(scene=>{
 const mesh=MeshBuilder.CreateBox('box',{},scene);const clone=mesh.clone('copy');
 assert.ok(clone);assert.equal(mesh.geometry,clone.geometry);
 clone.position.x=3;clone.scaling.setAll(2);assert.equal(mesh.position.x,0);assert.equal(mesh.scaling.x,1);
 clone.makeGeometryUnique();assert.notEqual(mesh.geometry,clone.geometry);assert.equal(clone.getTotalVertices(),24);
}));
test('Babylon isolated triangle normals reverse with winding',()=>{
 const positions=[-1,-1,0,1,-1,0,1,1,0],a=[],b=[];
 VertexData.ComputeNormals(positions,[0,1,2],a);VertexData.ComputeNormals(positions,[0,2,1],b);
 assert.equal(a.length,9);assert.equal(b.length,9);
 for(let i=0;i<9;i++)near(a[i],-b[i]);
 near(Math.hypot(...a.slice(0,3)),1);
});
test('Babylon local X at yaw 90 is perpendicular to world X',()=>withScene(scene=>{
 const mesh=MeshBuilder.CreateBox('subject',{},scene);mesh.rotation.y=Math.PI/2;
 mesh.translate(Axis.X,2,Space.WORLD);point(mesh.position,[2,0,0]);
 mesh.position.setAll(0);mesh.computeWorldMatrix(true);
 mesh.translate(Axis.X,2,Space.LOCAL);point(mesh.position,[0,0,-2]);
}));
test('Babylon edge pivot remains fixed while geometric center moves',()=>withScene(scene=>{
 const mesh=MeshBuilder.CreateBox('door',{width:2,height:2,depth:.15},scene);
 mesh.setPivotPoint(new Vector3(-1,0,0),Space.LOCAL);
 for(const angle of [0,Math.PI/4,Math.PI/2]){
  mesh.rotation.y=angle;const world=mesh.computeWorldMatrix(true);
  point(mesh.getAbsolutePivotPoint(),[-1,0,0]);
  point(Vector3.TransformCoordinates(Vector3.Zero(),world),[-1+Math.cos(angle),0,-Math.sin(angle)]);
 }
}));
test('Babylon TRS is independent of property assignment order and preserves vertex count',()=>withScene(scene=>{
 const mesh=MeshBuilder.CreateBox('crate',{width:2,height:1,depth:1},scene);
 mesh.position.set(3,0,2);mesh.rotation.y=Math.PI/2;mesh.scaling.set(2,1,1);
 const first=mesh.computeWorldMatrix(true).clone();
 mesh.position.setAll(0);mesh.rotation.setAll(0);mesh.scaling.setAll(1);
 mesh.scaling.set(2,1,1);mesh.rotation.y=Math.PI/2;mesh.position.set(3,0,2);
 const second=mesh.computeWorldMatrix(true);first.asArray().forEach((v,i)=>near(v,second.asArray()[i]));
 const bounds=mesh.getBoundingInfo().boundingBox;
 point(bounds.maximumWorld.subtract(bounds.minimumWorld),[1,1,4]);assert.equal(mesh.getTotalVertices(),24);
}));

test('absolute translation remains idempotent across successive updates without a render',()=>withScene(scene=>{
 const mesh=MeshBuilder.CreateBox('subject',{},scene);
 for(const [angle,distance,local,expected] of [
  [90,-2,false,[-2,0,0]],[90,2,false,[2,0,0]],[90,2,false,[2,0,0]],
  [90,2,true,[0,0,-2]],[90,-2,true,[0,0,2]],[0,2,true,[2,0,0]],
  [90,0,false,[0,0,0]],
 ]){
  mesh.position.set(0,0,0);mesh.rotation.set(0,0,0);
  mesh.setPivotPoint(Vector3.Zero(),Space.LOCAL);
  mesh.rotation.y=angle*Math.PI/180;
  mesh.computeWorldMatrix(true);
  mesh.translate(Axis.X,distance,local?Space.LOCAL:Space.WORLD);
  point(Vector3.TransformCoordinates(Vector3.Zero(),mesh.computeWorldMatrix(true)),expected);
 }
}));


test('first mesh lesson: source dimensions, world dimensions and separation',()=>withScene(scene=>{
 const large=MeshBuilder.CreateBox('box',{size:1.5},scene);
 const small=MeshBuilder.CreateBox('small',{size:.75},scene);
 const dimensions=mesh=>{
  mesh.computeWorldMatrix(true);
  const bounds=mesh.getBoundingInfo().boundingBox;
  return {local:bounds.maximum.subtract(bounds.minimum),world:bounds.maximumWorld.subtract(bounds.minimumWorld),min:bounds.minimumWorld.x,max:bounds.maximumWorld.x};
 };
 large.scaling.setAll(2);small.position.x=-2;
 const a=dimensions(large),b=dimensions(small);
 point(a.local,[1.5,1.5,1.5]);point(a.world,[3,3,3]);point(b.world,[.75,.75,.75]);
 near(a.min-b.max,.125);
 assert.equal(large.getTotalVertices(),24);
 const one=MeshBuilder.CreateBox('practice-small',{size:1},scene),two=MeshBuilder.CreateBox('practice-large',{size:2},scene);
 one.position.x=-2;two.position.x=2;one.scaling.setAll(2);
 const left=dimensions(one),right=dimensions(two);
 point(left.local,[1,1,1]);point(left.world,[2,2,2]);point(right.world,[2,2,2]);
 near(right.min-left.max,2);
}));


test('geometry lesson: separate geometry retains shared material and original local positions',()=>withScene(scene=>{
 const original=MeshBuilder.CreateBox('panel',{size:2},scene);
 original.material=new StandardMaterial('paint',scene);
 const before=Array.from(original.getVerticesData(VertexBuffer.PositionKind));
 const clone=original.clone('panel-2');assert.ok(clone);
 assert.equal(clone.geometry,original.geometry);
 clone.position.x=3;clone.scaling.setAll(2);clone.computeWorldMatrix(true);
 assert.equal(original.getTotalVertices(),24);assert.equal(clone.getTotalVertices(),24);
 assert.deepEqual(Array.from(clone.getVerticesData(VertexBuffer.PositionKind)),before);
 assert.deepEqual(Array.from(original.getVerticesData(VertexBuffer.PositionKind)),before);
 clone.makeGeometryUnique();
 assert.notEqual(clone.geometry,original.geometry);
 assert.equal(clone.material,original.material);
 assert.deepEqual(Array.from(clone.getVerticesData(VertexBuffer.PositionKind)),before);
}));
test('normals lesson: four top face records have upward normals, not all top corners',()=>withScene(scene=>{
 const box=MeshBuilder.CreateBox('box',{size:2},scene);
 const positions=box.getVerticesData(VertexBuffer.PositionKind),normals=box.getVerticesData(VertexBuffer.NormalKind);
 let top=0,up=0;
 for(let i=0;i<positions.length;i+=3){
  if(Math.abs(positions[i+1]-1)<1e-5){
   top++;
   if(Math.abs(normals[i])<1e-5&&Math.abs(normals[i+1]-1)<1e-5&&Math.abs(normals[i+2])<1e-5)up++;
  }
 }
 assert.equal(top,12);assert.equal(up,4);
}));
test('primitives lesson: vertical bounds meet at the two intended contacts',()=>withScene(scene=>{
 const base=MeshBuilder.CreateBox('base',{width:4,height:.4,depth:4},scene);base.position.y=.2;
 const mast=MeshBuilder.CreateCylinder('mast',{height:2,diameter:.4},scene);mast.position.y=1.4;
 const beacon=MeshBuilder.CreateSphere('beacon',{diameter:.6},scene);beacon.position.y=2.7;
 function range(mesh){mesh.computeWorldMatrix(true);const box=mesh.getBoundingInfo().boundingBox;return [box.minimumWorld.y,box.maximumWorld.y];}
 const [lo,hi]=range(base),[mastLo,mastHi]=range(mast),[beaconLo,beaconHi]=range(beacon);
 near(lo,0);near(hi,.4);near(mastLo,hi);near(mastHi,2.4);near(beaconLo,mastHi);near(beaconHi,3);
}));
test('MeshBuilder lesson: detail changes record counts while size alone does not',()=>withScene(scene=>{
 for(const build of [
  (size,detail)=>MeshBuilder.CreateSphere('sphere',{diameter:size,segments:detail},scene),
  (size,detail)=>MeshBuilder.CreateCylinder('cylinder',{height:size,diameter:size,tessellation:detail},scene),
 ]){
  function measure(size,detail){const mesh=build(size,detail);const result=[mesh.getTotalVertices(),mesh.getTotalIndices()];mesh.dispose();return result;}
  const rows=[4,16,32].map(detail=>measure(2,detail));
  for(let i=1;i<rows.length;i++){assert.ok(rows[i][0]>rows[i-1][0]);assert.ok(rows[i][1]>rows[i-1][1]);}
  assert.deepEqual(measure(1,16),measure(3,16));
  for(const [,indices] of rows)assert.equal(indices%3,0);
 }
}));


test('position lesson: three containers sit on floor with 0.4 world gap',()=>withScene(scene=>{
 const boxes=[-2,0,2].map(x=>{
  const box=MeshBuilder.CreateBox('container',{width:1.6,height:1.2,depth:.9},scene);
  box.position.set(x,.6,0);box.computeWorldMatrix(true);return box.getBoundingInfo().boundingBox;
 });
 for(const box of boxes){near(box.minimumWorld.y,0);near(box.maximumWorld.y,1.2);}
 near(boxes[1].minimumWorld.x-boxes[0].maximumWorld.x,.4);
 near(boxes[2].minimumWorld.x-boxes[1].maximumWorld.x,.4);
}));
test('rotation lesson: attached marker follows positive local X in LH scene',()=>withScene(scene=>{
 const box=MeshBuilder.CreateBox('container',{width:2,height:1,depth:.5},scene);
 box.position.set(2,.5,0);
 const marker=MeshBuilder.CreateSphere('marker',{diameter:.1},scene);
 marker.parent=box;marker.position.set(1,0,0);
 for(const [angle,expected] of [[0,[1,0,0]],[Math.PI/2,[0,0,-1]]]){
  box.rotation.y=angle;box.computeWorldMatrix(true);marker.computeWorldMatrix(true);
  point(box.getAbsolutePosition(),[2,.5,0]);
  point(marker.getAbsolutePosition().subtract(box.getAbsolutePosition()),expected);
 }
}));
test('scaling lesson: geometry stays shared with itself and base remains at floor',()=>withScene(scene=>{
 const mesh=MeshBuilder.CreateBox('crate',{size:1.5},scene),geometry=mesh.geometry;
 for(const scale of [1,2,1]){
  mesh.scaling.setAll(scale);mesh.position.y=.75*scale;mesh.computeWorldMatrix(true);
  const bounds=mesh.getBoundingInfo().boundingBox;
  near(bounds.minimumWorld.y,0);near(bounds.maximumWorld.y,1.5*scale);
  assert.equal(mesh.geometry,geometry);assert.equal(mesh.getTotalVertices(),24);
 }
}));
test('nonuniform lesson: quarter-turn swaps platform world width and depth',()=>withScene(scene=>{
 const mesh=MeshBuilder.CreateBox('platform',{size:1},scene);
 mesh.scaling.set(4,.25,2.5);mesh.position.y=.125;
 for(const [angle,expected] of [[0,[4,.25,2.5]],[Math.PI/2,[2.5,.25,4]]]){
  mesh.rotation.y=angle;mesh.computeWorldMatrix(true);
  const bounds=mesh.getBoundingInfo().boundingBox;
  point(bounds.maximumWorld.subtract(bounds.minimumWorld),expected);near(bounds.minimumWorld.y,0);
 }
}));
