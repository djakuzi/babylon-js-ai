import { ArcRotateCamera, Axis, Color3, Color4, HemisphericLight, MeshBuilder, Scene, Space, StandardMaterial, Vector3 } from '@babylonjs/core';
import type { SceneFactory } from '../../runtime/sceneContract';
import type { SceneParameters } from '../../generated/labs/transform/spaceMath';
export const createSpaceScene: SceneFactory<SceneParameters> = (engine,canvas) => {
  const scene=new Scene(engine);
  try {
    scene.clearColor=new Color4(.055,.09,.13,1);
    const camera=new ArcRotateCamera('orbit',-Math.PI/2,Math.PI/3,8,Vector3.Zero(),scene);
    camera.lowerRadiusLimit=4;camera.upperRadiusLimit=16;camera.attachControl(canvas,true);
    new HemisphericLight('sky',new Vector3(.4,1,.3),scene).intensity=.9;
    const mesh=MeshBuilder.CreateBox('door',{width:2,height:1.2,depth:.35},scene);
    const material=new StandardMaterial('door-material',scene);material.diffuseColor=new Color3(.23,.72,.63);mesh.material=material;
    const marker=MeshBuilder.CreateSphere('positive-x-end',{diameter:.2},scene);
    marker.parent=mesh;marker.position.set(.9,.2,0);
    const markerMat=new StandardMaterial('orange',scene);markerMat.emissiveColor=new Color3(1,.5,.13);marker.material=markerMat;
    const pivot=MeshBuilder.CreateSphere('pivot',{diameter:.16},scene);
    const pivotMat=new StandardMaterial('pivot-material',scene);pivotMat.disableLighting=true;pivotMat.emissiveColor=new Color3(1,.82,.22);pivot.material=pivotMat;
    // Diagnostic overlay: the actual pivot can lie inside the opaque door.
    // Render its marker after scene geometry with a fresh depth buffer, at the same world point.
    pivot.renderingGroupId=1;
    scene.setRenderingAutoClearDepthStencil(1,true,true,false);
    const grid:Vector3[][]=[];
    for(let i=-4;i<=4;i++)if(i!==0)grid.push([new Vector3(i,0,-4),new Vector3(i,0,4)],[new Vector3(-4,0,i),new Vector3(4,0,i)]);
    MeshBuilder.CreateLineSystem('grid',{lines:grid},scene).color=new Color3(.25,.34,.43);
    for(const [name,axis,color] of [['X',Axis.X,new Color3(1,.4,.35)],['Y',Axis.Y,new Color3(.4,.9,.5)],['Z',Axis.Z,new Color3(.35,.65,1)]] as const){
      const world=MeshBuilder.CreateLines('world-'+name,{points:[axis.scale(-4),axis.scale(4)]},scene);world.color=color;
      const local=MeshBuilder.CreateLines('local-'+name,{points:[Vector3.Zero(),axis.scale(1.7)]},scene);local.color=color;local.parent=mesh;
      const tip=MeshBuilder.CreateSphere('local-tip-'+name,{diameter:.10,segments:6},scene);tip.parent=mesh;tip.position.copyFrom(axis.scale(1.7));
      const mat=new StandardMaterial('tip-'+name,scene);mat.disableLighting=true;mat.emissiveColor=color;tip.material=mat;
    }
    return {scene,update(p){
      mesh.position.set(0,0,0);mesh.rotation.set(0,0,0);
      mesh.setPivotPoint(new Vector3(p.mode==='pivot'&&p.edge?-1:0,0,0),Space.LOCAL);
      mesh.rotation.y=p.angle*Math.PI/180;
      if(p.mode==='space'){
        // Several slider changes can happen before the next scene.render().
        // translate uses the current world/local transform, so flush the reset first.
        mesh.computeWorldMatrix(true);
        mesh.translate(Axis.X,p.distance,p.local?Space.LOCAL:Space.WORLD);
      }
      const world=mesh.computeWorldMatrix(true);
      const center=Vector3.TransformCoordinates(Vector3.Zero(),world);
      const absolutePivot=mesh.getAbsolutePivotPoint();
      pivot.position.copyFrom(absolutePivot);pivot.setEnabled(p.mode==='pivot');
      p.report({center:[center.x,center.y,center.z],pivot:[absolutePivot.x,absolutePivot.y,absolutePivot.z]});
    },resetView(){camera.setTarget(Vector3.Zero());camera.alpha=-Math.PI/2;camera.beta=Math.PI/3;camera.radius=8;camera.inertialAlphaOffset=0;camera.inertialBetaOffset=0;camera.inertialRadiusOffset=0;}};
  }catch(error){scene.dispose();throw error;}
};
