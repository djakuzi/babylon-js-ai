import { Camera, Color3, Color4, HemisphericLight, Mesh, MeshBuilder, Scene, StandardMaterial, UniversalCamera, Vector3 } from '@babylonjs/core';
import type { SceneFactory } from '../../runtime/sceneContract';
import { defaults,orthoBounds,radians,type ProjectionParameters } from '../../generated/labs/cameras/cameraMath';

export const createCameraScene:SceneFactory<ProjectionParameters>=(engine)=>{
  const scene=new Scene(engine);
  try{
    scene.clearColor=new Color4(.055,.09,.13,1);
    const camera=new UniversalCamera('observer',new Vector3(0,1,-7),scene);
    camera.fovMode=Camera.FOVMODE_VERTICAL_FIXED;
    scene.activeCamera=camera;
    new HemisphericLight('sky',new Vector3(.3,1,-.4),scene).intensity=.9;
    for(const [name,x,z,color] of [['near',-1.6,0,new Color3(.23,.72,.63)],['far',1.6,4,new Color3(1,.58,.24)]] as const){
      const mesh=MeshBuilder.CreateBox(name,{size:1.5},scene);mesh.position.set(x,1,z);
      const mat=new StandardMaterial(name+'-material',scene);mat.diffuseColor=color;mesh.material=mat;
    }
    const grid:Vector3[][]=[];
    for(let i=-6;i<=10;i++)grid.push([new Vector3(-6,0,i),new Vector3(6,0,i)]);
    for(let i=-6;i<=6;i++)grid.push([new Vector3(i,0,-6),new Vector3(i,0,10)]);
    MeshBuilder.CreateLineSystem('grid',{lines:grid},scene).color=new Color3(.25,.34,.43);
    let params=defaults();
    let lastBounds='';
    function bounds(){
      if(params.projection!=='orthographic'){lastBounds='';return;}
      const aspect=engine.getRenderWidth()/Math.max(1,engine.getRenderHeight());
      const key=params.span+':'+aspect;
      if(key===lastBounds)return;
      lastBounds=key;
      const b=orthoBounds(params.span,Math.max(.01,aspect));
      camera.orthoLeft=b.left;camera.orthoRight=b.right;camera.orthoBottom=b.bottom;camera.orthoTop=b.top;
    }
    scene.onBeforeRenderObservable.add(bounds);
    const meshes=scene.meshes.filter((mesh):mesh is Mesh=>mesh instanceof Mesh);
    const geometry=meshes.map(mesh=>mesh.geometry);
    const materials=meshes.map(mesh=>mesh.material);
    function auditSnapshot(){
      const view=camera.getViewMatrix(true);
      const objects=meshes.filter(mesh=>mesh.name==='near'||mesh.name==='far').map(mesh=>{
        mesh.computeWorldMatrix(true);
        const box=mesh.getBoundingInfo().boundingBox;
        const depths=box.vectorsWorld.map(point=>Vector3.TransformCoordinates(point,view).z);
        return {name:mesh.name,id:mesh.uniqueId,position:mesh.position.asArray(),
          min:box.minimumWorld.asArray(),max:box.maximumWorld.asArray(),
          vertices:mesh.getTotalVertices(),indices:mesh.getTotalIndices(),
          depth:[Math.min(...depths),Math.max(...depths)]};
      });
      return {position:camera.position.asArray(),forward:camera.getForwardRay().direction.asArray(),
        projection:camera.mode===Camera.ORTHOGRAPHIC_CAMERA?'orthographic':'perspective',
        fov:camera.fov,verticalFov:camera.fovMode===Camera.FOVMODE_VERTICAL_FIXED,
        near:camera.minZ,far:camera.maxZ,ortho:[camera.orthoLeft,camera.orthoRight,camera.orthoBottom,camera.orthoTop],
        matrix:Array.from(camera.getProjectionMatrix(true).asArray()),input:camera.inputs.attachedToElement,
        identities:scene.meshes.length===meshes.length&&meshes.every((mesh,i)=>scene.meshes.includes(mesh)&&mesh.geometry===geometry[i]&&mesh.material===materials[i]),
        cameraCount:scene.cameras.length,meshCount:scene.meshes.length,active:scene.activeCamera?.name,objects};
    }
    return {scene,auditLive:true,auditSnapshot,update(p){
      params=p;camera.position.set(0,1,-p.distance);camera.setTarget(new Vector3(p.targetX,1,0));
      camera.minZ=p.near;camera.maxZ=p.far;
      camera.mode=p.projection==='perspective'?Camera.PERSPECTIVE_CAMERA:Camera.ORTHOGRAPHIC_CAMERA;
      camera.fov=radians(p.fov);bounds();
    },resetView(){}};
  }catch(error){scene.dispose();throw error;}
};
