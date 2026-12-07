import { Camera, Color3, Color4, HemisphericLight, MeshBuilder, Scene, StandardMaterial, UniversalCamera, Vector3 } from '@babylonjs/core';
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
    return {scene,update(p){
      params=p;camera.position.set(0,1,-p.distance);camera.setTarget(new Vector3(p.targetX,1,0));
      camera.minZ=p.near;camera.maxZ=p.far;
      camera.mode=p.projection==='perspective'?Camera.PERSPECTIVE_CAMERA:Camera.ORTHOGRAPHIC_CAMERA;
      camera.fov=radians(p.fov);bounds();
    },resetView(){}};
  }catch(error){scene.dispose();throw error;}
};
