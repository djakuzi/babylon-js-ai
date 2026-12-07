import test from 'node:test';
import assert from 'node:assert/strict';
import {NullEngine,Scene,ArcRotateCamera,UniversalCamera,Camera,Vector3,DirectionalLight,HemisphericLight,PointLight,SpotLight,StandardMaterial} from '@babylonjs/core';
import {defaults,depthInterval,orthoBounds} from '../src/demonstrations/cameras/cameraMath.ts';
function withScene(run){const engine=new NullEngine({renderWidth:800,renderHeight:400,textureSize:512,deterministicLockstep:false,lockstepMaxSteps:4});const scene=new Scene(engine);try{return run(scene);}finally{try{scene.dispose();}finally{engine.dispose();}}}
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-5,`${a} != ${b}`);
test('camera-space depth interval matches actual Babylon view matrix for all eight corners',()=>withScene(scene=>{
 const p={...defaults(),targetX:2};const camera=new UniversalCamera('observer',new Vector3(0,1,-p.distance),scene);camera.setTarget(new Vector3(p.targetX,1,0));
 const view=camera.getViewMatrix(true);
 for(const [x,z] of [[-1.6,0],[1.6,4]]){
  const depths=[];for(const dx of [-.75,.75])for(const dy of [-.75,.75])for(const dz of [-.75,.75])depths.push(Vector3.TransformCoordinates(new Vector3(x+dx,1+dy,z+dz),view).z);
  const range=depthInterval(p,x,z);near(range.min,Math.min(...depths));near(range.max,Math.max(...depths));
 }
}));
test('depth interval distinguishes fully clipped and crossing objects',()=>{
 const p=defaults();assert.equal(depthInterval({...p,far:10},1.6,4).state,'after-far');
 assert.equal(depthInterval({...p,near:8.1},-1.6,0).state,'before-near');
 assert.equal(depthInterval({...p,far:11},1.6,4).state,'intersects');assert.equal(depthInterval(p,1.6,4).state,'inside');
});
test('Babylon perspective projects farther points smaller; orthographic does not',()=>withScene(scene=>{
 const c=new UniversalCamera('observer',Vector3.Zero(),scene);c.setTarget(new Vector3(0,0,1));c.minZ=.1;c.maxZ=30;c.fov=Math.PI/3;c.fovMode=Camera.FOVMODE_VERTICAL_FIXED;
 const projectHeight=z=>{const matrix=c.getProjectionMatrix(true);return Math.abs(Vector3.TransformCoordinates(new Vector3(0,.5,z),matrix).y-Vector3.TransformCoordinates(new Vector3(0,-.5,z),matrix).y);};
 near(projectHeight(5)/projectHeight(10),2);
 c.mode=Camera.ORTHOGRAPHIC_CAMERA;const b=orthoBounds(6,2);c.orthoLeft=b.left;c.orthoRight=b.right;c.orthoTop=b.top;c.orthoBottom=b.bottom;
 near(projectHeight(5),projectHeight(10));near(projectHeight(5),1/3);
}));
test('Babylon orbital camera alpha and beta produce expected LH position',()=>withScene(scene=>{
 const c=new ArcRotateCamera('orbit',-Math.PI/2,Math.PI/2,8,Vector3.Zero(),scene);c.getViewMatrix(true);
 near(c.position.x,0);near(c.position.y,0);near(c.position.z,-8);
}));
test('Babylon spot angle, direction and range are independent properties',()=>withScene(scene=>{
 const position=new Vector3(0,4,-2),target=new Vector3(0,0,2);
 const spot=new SpotLight('spot',position,target.subtract(position).normalize(),55*Math.PI/180,2,scene);spot.range=10;
 near(spot.angle,55*Math.PI/180);near(spot.direction.length(),1);near(spot.range,10);
 spot.angle=Math.PI/3;assert.deepEqual(spot.position.asArray(),[0,4,-2]);near(spot.range,10);
}));
test('Babylon lights are independently enabled and material limit is four by default',()=>withScene(scene=>{
 const key=new DirectionalLight('key',new Vector3(0,-1,1),scene),fill=new HemisphericLight('fill',Vector3.Up(),scene),point=new PointLight('point',new Vector3(0,3,-2),scene);
 const material=new StandardMaterial('mat',scene);assert.equal(material.maxSimultaneousLights,4);
 key.setEnabled(false);assert.equal(key.isEnabled(),false);assert.equal(fill.isEnabled(),true);assert.equal(point.isEnabled(),true);
 assert.equal(scene.lights.length,3);key.setEnabled(true);assert.equal(key.isEnabled(),true);
}));
