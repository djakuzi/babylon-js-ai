export type Shape = 'box' | 'sphere' | 'cylinder' | 'plane';
export type GeometryParameters = { shape: Shape; size: number; detail: number; wireframe: boolean; normals: boolean };
export type GeometryFocus = 'mesh' | 'vertices' | 'normals' | 'primitives' | 'parameters';
export function defaults(focus:GeometryFocus='parameters'):GeometryParameters {
  return {shape:focus==='vertices'||focus==='normals'||focus==='mesh'?'box':'sphere',size:2,detail:8,wireframe:focus==='vertices',normals:focus==='normals'};
}
// Only properties that actually rebuild the primitive belong to its identity.
export function geometryKey(p: GeometryParameters): string {
  return [p.shape,p.size,p.shape==='sphere'||p.shape==='cylinder'?p.detail:0].join(':');
}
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
export const quadDiagram:DiagramPoint[]=Array.from({length:positions.length/3},(_,i)=>{
 const x=positions[3*i],y=positions[3*i+1];
 if(x===undefined||y===undefined)throw Error('Missing vertex coordinate');
 return [140+60*x,85-60*y];
});
export function windingArrows(indices:number[]){
 const result:{triangle:number;edge:number;start:DiagramPoint;tip:DiagramPoint;left:DiagramPoint;right:DiagramPoint}[]=[];
 for(let i=0;i<indices.length;i+=3){
  const [p0,p1,p2]=indices.slice(i,i+3).map(v=>quadDiagram[v]);
  if(!p0||!p1||!p2)throw Error('Invalid triangle indices');
  const center:DiagramPoint=[(p0[0]+p1[0]+p2[0])/3,(p0[1]+p1[1]+p2[1])/3];
  for(const [edge,a,b] of [[0,p0,p1],[1,p1,p2],[2,p2,p0]] as const){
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
