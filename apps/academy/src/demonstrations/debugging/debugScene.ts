import {Color3,Color4,HemisphericLight,MeshBuilder,Scene,StandardMaterial,UniversalCamera,Vector3} from '@babylonjs/core';
import type {SceneFactory} from '../../runtime/sceneContract';
import {depthRange,type Values,type DepthState} from '../../generated/labs/debugging/debugModel';
export type Snapshot=Values&{meshes:number;vertices:number;indices:number;visible:boolean;visibility:number;worldPosition:number[];worldPivot:number[];camera:string;material:string;far:number;depthMin:number;depthMax:number;depthState:DepthState};
export type Stats={count:number;fps:number;meshes:number;vertices:number;indices:number;active:number};
export type Parameters={values:Values;count:number;report:(s:Snapshot)=>void;metrics:(s:Stats)=>void};
export const createDebugScene:SceneFactory<Parameters>=(engine,canvas)=>{
 const scene=new Scene(engine);
 try{
  scene.clearColor=new Color4(.055,.09,.13,1);
  const camera=new UniversalCamera('observer',new Vector3(0,2,-8),scene);
  camera.setTarget(new Vector3(0,1,0));camera.maxZ=40;scene.activeCamera=camera;
  new HemisphericLight('sky',Vector3.Up(),scene).intensity=.9;
  const mat=new StandardMaterial('container-material',scene);mat.diffuseColor=new Color3(.23,.72,.63);
  const ref=new StandardMaterial('reference-material',scene);ref.emissiveColor=new Color3(.9,.48,.12);
  const box=MeshBuilder.CreateBox('container',{width:3,height:2,depth:.8},scene);box.material=mat;
  const beacon=MeshBuilder.CreateSphere('reference-beacon',{diameter:.6},scene);beacon.position.set(1.7,1,5);beacon.material=ref;
  const ground=MeshBuilder.CreateGround('floor',{width:18,height:20},scene);
  const floor=new StandardMaterial('floor-material',scene);floor.diffuseColor=new Color3(.19,.27,.34);ground.material=floor;
  const extras:ReturnType<typeof MeshBuilder.CreateBox>[]=[];
  const auditing=canvas.ownerDocument.documentElement.dataset.labAudit==='true';
  let extraBuilds=0,extraDisposals=0;
  const base=[box,beacon,ground],baseGeometry=base.map(m=>m.geometry),baseMaterials=base.map(m=>m.material);
  let lastCount=-1,lastReport=0;
  let callback:Parameters['metrics']|undefined;
  scene.onAfterRenderObservable.add(()=>{
    const now=performance.now();if(now-lastReport<500)return;lastReport=now;
    callback?.({count:lastCount,fps:engine.getFps(),meshes:scene.meshes.length,vertices:scene.meshes.reduce((n,m)=>n+m.getTotalVertices(),0),indices:scene.meshes.reduce((n,m)=>n+m.getTotalIndices(),0),active:scene.getActiveMeshes().length});
  });
  function auditSnapshot(){
    return {count:lastCount,meshes:scene.meshes.length,vertices:scene.meshes.reduce((n,m)=>n+m.getTotalVertices(),0),indices:scene.meshes.reduce((n,m)=>n+m.getTotalIndices(),0),
      base:base.map(m=>({id:m.uniqueId,name:m.name,vertices:m.getTotalVertices(),indices:m.getTotalIndices()})),
      baseIdentities:base.every((m,i)=>scene.meshes.includes(m)&&m.geometry===baseGeometry[i]&&m.material===baseMaterials[i]),
      extraIds:extras.map(m=>m.uniqueId),extraBuilds,extraDisposals,
      extrasValid:extras.every(m=>scene.meshes.includes(m)&&m.material===mat&&m.getTotalVertices()===24&&m.getTotalIndices()===36)};
  }
  return {scene,auditSnapshot,update(p){
    callback=p.metrics;
    const v=p.values;
    box.setEnabled(v.enabled);mat.alpha=v.alpha;camera.minZ=v.near;box.position.set(0,v.y,0);box.scaling.setAll(v.scale);box.rotation.y=v.angle;
    if(lastCount!==p.count){
      for(const m of extras)m.dispose();extras.length=0;
      for(let i=0;i<p.count;i++){
        const m=MeshBuilder.CreateBox('sample-'+i,{size:.25},scene);
        m.position.set((i%20-9.5)*.4,.125,1+Math.floor(i/20)*.4);m.material=mat;extras.push(m);
        if(auditing){extraBuilds++;m.onDisposeObservable.add(()=>{extraDisposals++;});}
      }
      lastCount=p.count;
    }
    box.computeWorldMatrix(true);
    const view=camera.getViewMatrix(true);
    const depth=depthRange(box.getBoundingInfo().boundingBox.vectorsWorld.map(corner=>Vector3.TransformCoordinates(corner,view).z),camera.minZ,camera.maxZ);
    p.report({far:camera.maxZ,depthMin:depth.min,depthMax:depth.max,depthState:depth.state,visible:box.isVisible,visibility:box.visibility,worldPosition:box.getAbsolutePosition().asArray(),worldPivot:box.getAbsolutePivotPoint().asArray(),enabled:box.isEnabled(),alpha:mat.alpha,near:camera.minZ,y:box.position.y,scale:box.scaling.x,angle:box.rotation.y,meshes:scene.meshes.length,vertices:box.getTotalVertices(),indices:box.getTotalIndices(),camera:camera.name,material:mat.name});
  },resetView(){}};
 }catch(error){scene.dispose();throw error;}
};
