import {ArcRotateCamera,Camera,Color3,Color4,DirectionalLight,HemisphericLight,Mesh,MeshBuilder,Scene,StandardMaterial,Vector3} from '@babylonjs/core';
import type {SceneFactory} from '../../runtime/sceneContract';
import {geometry,relayDimensions,relayView,type Parameters} from '../../generated/labs/practice/practiceModel';
export const createPracticeScene:SceneFactory<Parameters>=(engine)=>{
 const scene=new Scene(engine);
 try {
  scene.clearColor=new Color4(.055,.09,.13,1);
  const camera=new ArcRotateCamera('overview',-Math.PI/3,Math.PI/3,12,new Vector3(...relayView.target),scene);
  camera.fovMode=Camera.FOVMODE_VERTICAL_FIXED;camera.fov=relayView.fov;
  scene.activeCamera=camera;
  const key=new DirectionalLight('key',new Vector3(-1,-1,1),scene);
  const fill=new HemisphericLight('fill',Vector3.Up(),scene);fill.groundColor=new Color3(.12,.16,.22);fill.diffuse=new Color3(.65,.8,1);
  function material(name:string,hex:string){const m=new StandardMaterial(name,scene);m.diffuseColor=Color3.FromHexString(hex);m.specularColor=new Color3(.15,.15,.15);return m;}
  const d=relayDimensions;
  const base=MeshBuilder.CreateBox('base',d.base,scene);base.position.y=d.base.height/2;base.material=material('platform','#536675');
  const body=MeshBuilder.CreateBox('body',d.body,scene);body.position.y=d.base.height+d.body.height/2;body.position.x=0;const bodyMaterial=material('body-material','#527f96');body.material=bodyMaterial;
  const roof=MeshBuilder.CreateBox('roof',{...d.roof,depth:d.roof.width},scene);roof.material=material('roof-material','#a7b5bf');
  const door=MeshBuilder.CreateBox('door',{width:.7,height:1.35,depth:.12},scene);door.position.set(0,1.075,-1.23);door.material=material('door-material','#233746');
  const panelMaterial=material('panel-material','#e1b46c');
  for(const x of [-.8,.8]){
    const panel=MeshBuilder.CreateBox('panel-'+x,{width:.42,height:.42,depth:.08},scene);panel.position.set(x,1.75,-1.23);panel.material=panelMaterial;
  }
  const tower=MeshBuilder.CreateCylinder('tower',{...d.tower,tessellation:16},scene);tower.material=material('mast-material','#aebbc4');
  const beacon=MeshBuilder.CreateSphere('beacon',{...d.beacon,segments:12},scene);const bm=material('beacon-material','#ffab36');bm.emissiveColor=new Color3(.9,.35,.04);beacon.material=bm;
  const grid:Vector3[][]=[];
  for(let i=-6;i<=6;i++)grid.push([new Vector3(i,0,-6),new Vector3(i,0,6)],[new Vector3(-6,0,i),new Vector3(6,0,i)]);
  MeshBuilder.CreateLineSystem('grid',{lines:grid},scene).color=new Color3(.24,.34,.43);
  const owned=scene.meshes.filter((m):m is Mesh=>m instanceof Mesh);
  const geometries=owned.map(m=>m.geometry),materials=owned.map(m=>m.material);
  function auditSnapshot(){
    return {identities:scene.meshes.length===owned.length&&owned.every((m,i)=>scene.meshes.includes(m)&&m.geometry===geometries[i]&&m.material===materials[i]),
      meshCount:scene.meshes.length,lightCount:scene.lights.length,cameraCount:scene.cameras.length,
      camera:[camera.alpha,camera.beta,camera.radius],target:camera.target.asArray(),fov:camera.fov,input:camera.inputs.attachedToElement,
      light:[key.intensity,fill.intensity],direction:key.direction.asArray(),bodyColor:bodyMaterial.diffuseColor.asArray(),
      parts:owned.filter(m=>m.name!=='grid').map(m=>{m.computeWorldMatrix(true);const b=m.getBoundingInfo().boundingBox;
        return {id:m.uniqueId,name:m.name,min:b.minimumWorld.asArray(),max:b.maximumWorld.asArray(),enabled:m.isEnabled(),vertices:m.getTotalVertices(),indices:m.getTotalIndices()};})};
  }
  return {scene,auditLive:true,auditSnapshot,update(p){
    const g=geometry(p);base.scaling.x=p.baseWidth/d.base.width;body.position.y=g.bodyY;roof.scaling.x=roof.scaling.z=p.roofWidth/d.roof.width;roof.position.y=p.roofY;
    tower.scaling.y=p.towerHeight/d.tower.height;tower.position.set(p.towerX,g.towerY,0);beacon.position.set(p.towerX,g.beaconY,0);beacon.setEnabled(p.beacon);
    bodyMaterial.diffuseColor=Color3.FromHexString(p.bodyColor);
    camera.alpha=p.alpha*Math.PI/180;camera.beta=p.beta*Math.PI/180;camera.radius=p.radius;key.intensity=p.key;fill.intensity=p.fill;
    const azimuth=p.azimuth*Math.PI/180;key.direction.set(Math.sin(azimuth),-1,Math.cos(azimuth)).normalize();
  },resetView(){}};
 }catch(error){scene.dispose();throw error;}
};
