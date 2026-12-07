import { ArcRotateCamera, Color3, Color4, MeshBuilder, Scene, StandardMaterial, Vector3 } from '@babylonjs/core';
import type { SceneFactory } from '../../runtime/sceneContract';
import { geometry, type VectorParameters } from '../../generated/labs/mathematics/vectorMath';

export const createVectorScene: SceneFactory<VectorParameters> = (engine,canvas) => {
  const scene=new Scene(engine);
  try {
    scene.clearColor=new Color4(.055,.09,.13,1);
    const camera=new ArcRotateCamera('orbit',-Math.PI/3,Math.PI/3,13,Vector3.Zero(),scene);
    camera.lowerRadiusLimit=5; camera.upperRadiusLimit=24; camera.panningSensibility=0;
    camera.attachControl(canvas,true);
    const grid:Vector3[][]=[];
    for(let i=-6;i<=6;i++){
      if(i===0)continue;
      grid.push([new Vector3(i,0,-6),new Vector3(i,0,6)],[new Vector3(-6,0,i),new Vector3(6,0,i)]);
    }
    MeshBuilder.CreateLineSystem('ground-grid',{lines:grid},scene).color=new Color3(.23,.32,.4);
    for(const [name,v,color] of [
      ['X',new Vector3(6,0,0),new Color3(1,.4,.35)],
      ['Y',new Vector3(0,6,0),new Color3(.4,.9,.5)],
      ['Z',new Vector3(0,0,6),new Color3(.35,.65,1)],
    ] as const){
      const axis=MeshBuilder.CreateLines(name,{points:[v.negate(),v]},scene);axis.color=color;
      const tip=MeshBuilder.CreateSphere(name+'+', {diameter:.14,segments:8},scene);
      tip.position.copyFrom(v);
      const mat=new StandardMaterial(name+'-tip',scene);mat.disableLighting=true;mat.emissiveColor=color;tip.material=mat;
    }
    function marker(name:string,color:Color3,diameter:number){
      const mesh=MeshBuilder.CreateSphere(name,{diameter,segments:12},scene);
      const mat=new StandardMaterial(name+'-material',scene);
      mat.disableLighting=true;mat.emissiveColor=color;mesh.material=mat;
      return mesh;
    }
    const a=marker('A',new Color3(.38,.86,.72),.25);
    const end=marker('end',new Color3(1,.67,.29),.25);
    const origin=marker('O',new Color3(.85,.89,.95),.12);
    origin.position.set(0,0,0);
    const base=MeshBuilder.CreateLines('O-A',{points:[Vector3.Zero(),new Vector3(1,2,-1)],updatable:true},scene);
    base.color=new Color3(.38,.86,.72);
    const delta=MeshBuilder.CreateLines('A-end',{points:[new Vector3(1,2,-1),new Vector3(2,0,1)],updatable:true},scene);
    delta.color=new Color3(1,.67,.29);
    const projection=MeshBuilder.CreateLines('components',{points:[Vector3.Zero(),new Vector3(1,0,0),new Vector3(1,0,-1),new Vector3(1,2,-1)],updatable:true},scene);
    projection.color=new Color3(.7,.75,.8);
    return {
      scene,
      update(p) {
        const g=geometry(p);
        a.position.set(...g.a);end.position.set(...g.end);
        MeshBuilder.CreateLines('O-A',{points:[Vector3.Zero(),a.position],instance:base},scene);
        MeshBuilder.CreateLines('A-end',{points:[a.position,end.position],instance:delta},scene);
        MeshBuilder.CreateLines('components',{points:[Vector3.Zero(),new Vector3(g.a[0],0,0),new Vector3(g.a[0],0,g.a[2]),a.position],instance:projection},scene);
        // Coincident endpoints share a single marker; do not draw a degenerate segment.
        end.setEnabled(p.mode!=='point'&&!g.coincident);delta.setEnabled(p.mode!=='point'&&!g.coincident);projection.setEnabled(p.mode==='point');
      },
      resetView(){camera.setTarget(Vector3.Zero());camera.alpha=-Math.PI/3;camera.beta=Math.PI/3;camera.radius=13;camera.inertialAlphaOffset=0;camera.inertialBetaOffset=0;camera.inertialRadiusOffset=0;},
    };
  } catch(error){scene.dispose();throw error;}
};
