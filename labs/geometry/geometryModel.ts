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
