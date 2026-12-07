import { ArcRotateCamera, Color3, Color4, HemisphericLight, MeshBuilder, Scene, StandardMaterial, UniversalCamera, Vector3 } from '@babylonjs/core';
import type { SceneFactory } from '../../runtime/sceneContract';
export type NavigationParameters={kind:'orbit'|'free';controls:boolean};
export const createNavigationScene:SceneFactory<NavigationParameters>=(engine,canvas)=>{
  const scene=new Scene(engine);
  try{
    scene.clearColor=new Color4(.055,.09,.13,1);
    const orbit=new ArcRotateCamera('orbit',-Math.PI/2,Math.PI/3,8,Vector3.Zero(),scene);
    orbit.lowerRadiusLimit=3;orbit.upperRadiusLimit=15;orbit.lowerBetaLimit=.15;orbit.upperBetaLimit=Math.PI/2;
    const free=new UniversalCamera('free',new Vector3(0,2,-8),scene);free.setTarget(Vector3.Zero());free.speed=.3;
    new HemisphericLight('sky',new Vector3(.4,1,-.3),scene).intensity=.9;
    const ground=MeshBuilder.CreateGround('ground',{width:20,height:20},scene);
    const floor=new StandardMaterial('floor',scene);floor.diffuseColor=new Color3(.17,.24,.31);ground.material=floor;
    for(let i=0;i<5;i++){
      const box=MeshBuilder.CreateBox('landmark-'+i,{width:1,height:1+i*.35,depth:1},scene);
      box.position.set(i%2===0?-2:2,(1+i*.35)/2,i*2-3);
      const mat=new StandardMaterial('landmark-material-'+i,scene);mat.diffuseColor=i%2===0?new Color3(.23,.72,.63):new Color3(1,.6,.25);box.material=mat;
    }
    let previous:NavigationParameters|undefined;
    function reset(){orbit.setTarget(Vector3.Zero());orbit.alpha=-Math.PI/2;orbit.beta=Math.PI/3;orbit.radius=8;orbit.inertialAlphaOffset=0;orbit.inertialBetaOffset=0;orbit.inertialRadiusOffset=0;orbit.inertialPanningX=0;orbit.inertialPanningY=0;free.position.set(0,2,-8);free.setTarget(Vector3.Zero());free.cameraDirection.set(0,0,0);free.cameraRotation.set(0,0);}
    return {scene,update(p){
      if(previous?.kind===p.kind&&previous.controls===p.controls)return;
      orbit.detachControl();free.detachControl();
      const camera=p.kind==='orbit'?orbit:free;scene.activeCamera=camera;
      if(p.controls)camera.attachControl(canvas,true);
      previous=p;
    },resetView:reset};
  }catch(error){scene.dispose();throw error;}
};
