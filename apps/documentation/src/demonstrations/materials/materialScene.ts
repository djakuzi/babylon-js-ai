import { ArcRotateCamera, Color3, Color4, MeshBuilder, PointLight, Scene, StandardMaterial, Vector3 } from '@babylonjs/core';
import type { SceneFactory } from '../../runtime/sceneContract';
import { channels,type Parameters } from '../../generated/labs/materials/materialModel';

export const createMaterialScene:SceneFactory<Parameters>=(engine,canvas)=>{
  const scene=new Scene(engine);
  try{
    const camera=new ArcRotateCamera('orbit',-Math.PI/2,Math.PI/3,8,new Vector3(0,1,0),scene);
    camera.lowerRadiusLimit=4;camera.upperRadiusLimit=16;camera.attachControl(canvas,true);
    const light=new PointLight('key',new Vector3(-3,4,-3),scene);light.intensity=.9;
    const material=new StandardMaterial('surface',scene);material.useSpecularOverAlpha=false;
    const reference=new StandardMaterial('reference',scene);reference.diffuseColor=new Color3(.7,.7,.7);reference.specularColor=Color3.Black();
    const sphere=MeshBuilder.CreateSphere('sphere',{diameter:2,segments:24},scene);sphere.position.set(-1.4,1,0);sphere.material=material;
    const box=MeshBuilder.CreateBox('box',{size:1.6},scene);box.position.set(1.4,.8,0);box.material=reference;
    // Unlit striped backdrop makes alpha visible independently of key light.
    for(let i=0;i<8;i++){
      const stripe=MeshBuilder.CreateBox('stripe-'+i,{width:.42,height:2.5,depth:.12},scene);
      stripe.position.set(-2.87+i*.42,1.25,1.8);
      const m=new StandardMaterial('stripe-material-'+i,scene);m.disableLighting=true;m.emissiveColor=i%2===0?new Color3(.45,.55,.65):new Color3(.13,.21,.3);stripe.material=m;
    }
    const grid:Vector3[][]=[];
    for(let i=-5;i<=5;i++)grid.push([new Vector3(i,0,-5),new Vector3(i,0,5)],[new Vector3(-5,0,i),new Vector3(5,0,i)]);
    MeshBuilder.CreateLineSystem('grid',{lines:grid},scene).color=new Color3(.25,.34,.43);
    return {scene,update(p){
      material.diffuseColor=Color3.FromHexString(p.diffuse);material.specularColor=Color3.FromHexString(p.specular);
      material.emissiveColor=Color3.FromHexString(p.emissive);material.specularPower=p.power;
      material.alpha=p.alpha;material.wireframe=p.wireframe;
      box.material=p.shared?material:reference;
      light.diffuse=Color3.FromHexString(p.lightColor);light.setEnabled(p.light);
      const a=p.azimuth*Math.PI/180;light.position.set(4*Math.sin(a),4,-4*Math.cos(a));
      scene.clearColor=new Color4(...channels(p.background),1);
    },resetView(){camera.setTarget(new Vector3(0,1,0));camera.alpha=-Math.PI/2;camera.beta=Math.PI/3;camera.radius=8;camera.inertialAlphaOffset=0;camera.inertialBetaOffset=0;camera.inertialRadiusOffset=0;camera.inertialPanningX=0;camera.inertialPanningY=0;}};
  }catch(error){scene.dispose();throw error;}
};
