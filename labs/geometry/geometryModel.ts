export type Shape = 'box' | 'sphere' | 'cylinder' | 'plane';
export type GeometryParameters = { shape: Shape; size: number; detail: number; wireframe: boolean; normals: boolean };
export const defaults = (): GeometryParameters => ({shape:'sphere',size:2,detail:8,wireframe:false,normals:false});
export function creationCode(p: GeometryParameters) {
  const size=p.size, detail=p.detail;
  const calls:Record<Shape,string> = {
    box:'CreateBox("object", { size: '+size+' }, scene)',
    sphere:'CreateSphere("object", { diameter: '+size+', segments: '+detail+' }, scene)',
    cylinder:'CreateCylinder("object", { height: '+size+', diameter: '+size+', tessellation: '+detail+' }, scene)',
    plane:'CreatePlane("object", { size: '+size+' }, scene)',
  };
  return 'const mesh = MeshBuilder.'+calls[p.shape]+';\nmaterial.wireframe = '+p.wireframe+';\nmesh.material = material;';
}
export const positions = [-1,-1,0,1,-1,0,1,1,0,-1,1,0];
export function quadIndices(second:boolean, reverse:boolean) {
  const result=second?[0,1,2,0,2,3]:[0,1,2];
  if(reverse) for(let i=0;i<result.length;i+=3) {
    const b=result[i+1], c=result[i+2];
    if(b!==undefined&&c!==undefined){result[i+1]=c;result[i+2]=b;}
  }
  return result;
}
export function triangleCount(indices: ArrayLike<number>) {return Math.floor(indices.length/3);}

export type DiagramPoint = readonly [number,number];
// Screen positions are an affine projection of the actual vertex data.
export const quadDiagram:DiagramPoint[]=Array.from({length:positions.length/3},(_,i)=>[
  140+95*positions[3*i],85-60*positions[3*i+1],
]);
export function windingArrows(indices:number[]){
 const result:{triangle:number;edge:number;start:DiagramPoint;tip:DiagramPoint;left:DiagramPoint;right:DiagramPoint}[]=[];
 for(let i=0;i<indices.length;i+=3){
  const triangle=indices.slice(i,i+3).map(v=>quadDiagram[v]);
  if(triangle.length!==3||triangle.some(p=>!p))throw Error('Invalid triangle indices');
  const center:DiagramPoint=[triangle.reduce((s,p)=>s+p[0],0)/3,triangle.reduce((s,p)=>s+p[1],0)/3];
  for(let edge=0;edge<3;edge++){
   const a=triangle[edge],b=triangle[(edge+1)%3];
   const offset=(p:DiagramPoint):DiagramPoint=>[.8*p[0]+.2*center[0],.8*p[1]+.2*center[1]];
   const from=offset(a),to=offset(b);
   const start:DiagramPoint=[from[0]+.22*(to[0]-from[0]),from[1]+.22*(to[1]-from[1])];
   const tip:DiagramPoint=[from[0]+.78*(to[0]-from[0]),from[1]+.78*(to[1]-from[1])];
   const length=Math.hypot(tip[0]-start[0],tip[1]-start[1]);
   if(!length)continue;
   const ux=(tip[0]-start[0])/length,uy=(tip[1]-start[1])/length;
   result.push({triangle:i/3,edge,start,tip,left:[tip[0]-8*ux+4*uy,tip[1]-8*uy-4*ux],right:[tip[0]-8*ux-4*uy,tip[1]-8*uy+4*ux]});
  }
 }
 return result;
}
