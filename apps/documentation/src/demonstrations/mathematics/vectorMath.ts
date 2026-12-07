export type Triple = [number, number, number];
export type VectorMode = 'point' | 'difference' | 'sum' | 'distance';
export type VectorParameters = { a: Triple; b: Triple; mode: VectorMode };
export const zero = (): Triple => [0, 0, 0];
export const add = (a: Triple, b: Triple): Triple => [a[0]+b[0],a[1]+b[1],a[2]+b[2]];
export const subtract = (a: Triple, b: Triple): Triple => [a[0]-b[0],a[1]-b[1],a[2]-b[2]];
export const length = (a: Triple): number => Math.hypot(...a);
export const distance = (a: Triple,b: Triple): number => length(subtract(b,a));
export const radians = (degrees:number):number => degrees*Math.PI/180;
export const degrees = (angle:number):number => angle*180/Math.PI;
export function defaults(mode: VectorMode): VectorParameters {
  return {a:[1,2,-1],b:[2,0,1],mode};
}
export function geometry(p: VectorParameters) {
  const end = p.mode === 'sum' ? add(p.a,p.b) : p.b;
  const delta=subtract(end,p.a);
  return {a:p.a,end,delta,length:length(p.a),distance:length(delta),coincident:delta.every(value=>value===0)};
}
export function vectorCode(p:VectorParameters):string {
  const a='const a = new Vector3('+p.a.join(', ')+');';
  const b='const b = new Vector3('+p.b.join(', ')+');';
  if(p.mode==='point') return a+'\nmesh.position.copyFrom(a);';
  if(p.mode==='sum') return a+'\n'+b+'\nconst end = a.add(b);';
  if(p.mode==='distance') return a+'\n'+b+'\nconst d = Vector3.Distance(a, b);';
  return a+'\n'+b+'\nconst displacement = b.subtract(a);';
}
