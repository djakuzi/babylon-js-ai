import { ArcRotateCamera, Color3, Color4, HemisphericLight, MeshBuilder, Scene, StandardMaterial, Vector3, VertexBuffer, type Mesh, type LinesMesh } from '@babylonjs/core';
import type { SceneFactory } from '../../runtime/sceneContract';
import { geometryKey, type GeometryParameters } from '../../generated/labs/geometry/geometryModel';
import {vectorArrowhead} from '../../generated/labs/mathematics/vectorMath';
export type GeometryStats = {key:string;vertices:number;indices:number};
export type SceneParameters = GeometryParameters & {report:(stats:GeometryStats)=>void};
export const createGeometryScene:SceneFactory<SceneParameters>=(engine,canvas)=>{
  const scene=new Scene(engine);
  try {
    scene.clearColor=new Color4(.055,.09,.13,1);
    const camera=new ArcRotateCamera('orbit',-Math.PI/3,Math.PI/3,6,Vector3.Zero(),scene);
    camera.lowerRadiusLimit=2.5;camera.upperRadiusLimit=14;camera.attachControl(canvas,true);
    const light=new HemisphericLight('sky',new Vector3(.3,1,.2),scene);light.intensity=.9;
    const material=new StandardMaterial('surface',scene);material.diffuseColor=new Color3(.24,.71,.63);material.backFaceCulling=false;
    // Unlit guide palette preserves wireframe readability on the dark viewport.
    // This is a presentation material; topology and geometry remain unchanged.
    const wireColor=new Color3(.36,.86,.73);
    let mesh:Mesh|undefined;
    let normalLines:LinesMesh|undefined;
    let key='';
    const auditing=canvas.ownerDocument.documentElement.dataset.labAudit==='true';
    let builds=0,meshDisposals=0,guideDisposals=0;
    function build(p:GeometryParameters) {
      normalLines?.dispose();normalLines=undefined;mesh?.dispose();mesh=undefined;
      const {shape,size,detail}=p;
      switch(shape){
        case 'box':mesh=MeshBuilder.CreateBox('object',{size},scene);break;
        case 'sphere':mesh=MeshBuilder.CreateSphere('object',{diameter:size,segments:detail},scene);break;
        case 'cylinder':mesh=MeshBuilder.CreateCylinder('object',{height:size,diameter:size,tessellation:detail},scene);break;
        case 'plane':mesh=MeshBuilder.CreatePlane('object',{size},scene);break;
      }
      mesh.material=material;
      if(auditing){builds++;mesh.onDisposeObservable.add(()=>{meshDisposals++;});}
      const positions=mesh.getVerticesData(VertexBuffer.PositionKind);
      const normals=mesh.getVerticesData(VertexBuffer.NormalKind);
      if(positions&&normals){
        const lines:Vector3[][]=[];
        // Cap the display density; the mesh counters still include every vertex.
        const stride=Math.max(1,Math.ceil(mesh.getTotalVertices()/180));
        for(let i=0;i<positions.length;i+=3*stride){
          const p=new Vector3(positions[i],positions[i+1],positions[i+2]);
          const n=new Vector3(normals[i],normals[i+1],normals[i+2]);
          if(n.lengthSquared()>0){
            const tip=p.add(n.normalize().scale(.24));
            lines.push([p,tip]);
            for(const wing of vectorArrowhead([p.x,p.y,p.z],[tip.x,tip.y,tip.z])){
              lines.push(wing.map(v=>new Vector3(...v)));
            }
          }
        }
        if(lines.length){normalLines=MeshBuilder.CreateLineSystem('sampled-vertex-normals',{lines},scene);normalLines.color=new Color3(1,.7,.25);if(auditing)normalLines.onDisposeObservable.add(()=>{guideDisposals++;});}
      }
    }
    function auditSnapshot(){
      if(!mesh||!normalLines)throw Error('Missing primitive or sampled normals');
      const vertices=mesh.getTotalVertices(),indices=Array.from(mesh.getIndices()??[]);
      const positions=Array.from(mesh.getVerticesData(VertexBuffer.PositionKind)??[]);
      const normals=Array.from(mesh.getVerticesData(VertexBuffer.NormalKind)??[]);
      const guide=Array.from(normalLines.getVerticesData(VertexBuffer.PositionKind)??[]);
      const stride=Math.max(1,Math.ceil(vertices/180));
      // Actual buffer values, not the calculated line coordinates passed to MeshBuilder.
      // Each guide consists of 2 shaft vertices + 2 three-vertex arrowhead strokes.
      const sourceOffsets:number[]=[];
      for(let i=0;i<normals.length;i+=3*stride){
        const x=normals[i],y=normals[i+1],z=normals[i+2];
        if(x===undefined||y===undefined||z===undefined)throw Error('Incomplete vertex normal');
        if(Math.hypot(x,y,z)>0)sourceOffsets.push(i);
      }
      const samples=sourceOffsets.flatMap((offset,j)=>{
        if(j>=12&&j!==sourceOffsets.length-1)return [];
        return [{source:positions.slice(offset,offset+3),normal:normals.slice(offset,offset+3),
          shaft:guide.slice(j*24,j*24+6),heads:guide.slice(j*24+6,j*24+24)}];
      });
      const b=mesh.getBoundingInfo().boundingBox;
      return {key,builds,meshDisposals,guideDisposals,meshId:mesh.uniqueId,guideId:normalLines.uniqueId,
        geometryId:mesh.geometry?.id,materialId:material.uniqueId,meshCount:scene.meshes.length,
        materialAttached:mesh.material===material,vertices,indices:indices.length,positions:positions.length,normals:normals.length,
        indexRange:indices.reduce<[number,number]>((range,n)=>[Math.min(range[0],n),Math.max(range[1],n)],[Infinity,-Infinity]),
        bounds:{min:b.minimum.asArray(),max:b.maximum.asArray()},scale:mesh.scaling.asArray(),
        wireframe:material.wireframe,disableLighting:material.disableLighting,guideEnabled:normalLines.isEnabled(),
        guideVertices:normalLines.getTotalVertices(),sampleCount:sourceOffsets.length,samples};
    }
    return {scene,auditSnapshot,update(p){
      const next=geometryKey(p);
      if(next!==key){build(p);key=next;if(mesh)p.report({key:next,vertices:mesh.getTotalVertices(),indices:mesh.getTotalIndices()});}
      material.wireframe=p.wireframe;
      material.disableLighting=p.wireframe;
      material.emissiveColor=p.wireframe?wireColor:Color3.Black();
      normalLines?.setEnabled(p.normals);
    },resetView(){camera.setTarget(Vector3.Zero());camera.alpha=-Math.PI/3;camera.beta=Math.PI/3;camera.radius=6;camera.inertialAlphaOffset=0;camera.inertialBetaOffset=0;camera.inertialRadiusOffset=0;}};
  }catch(error){scene.dispose();throw error;}
};
