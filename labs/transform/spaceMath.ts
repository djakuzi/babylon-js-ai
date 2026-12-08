export type Mode = 'space' | 'pivot';
export type Parameters = { mode: Mode; angle: number; distance: number; local: boolean; edge: boolean };
export type Snapshot = {center:[number,number,number];pivot:[number,number,number]};
export type SceneParameters = Parameters & {report:(snapshot:Snapshot)=>void};
export const defaultsFor = (mode: Mode): Parameters => ({mode,angle:0,distance:0,local:false,edge:false});
export function spaceCode(p: Parameters) {
  const rotation='mesh.rotation.y = '+p.angle+' * Math.PI / 180;';
  if(p.mode==='pivot') return [
    'mesh.rotation.y = 0;',
    'mesh.setPivotPoint(new Vector3('+ (p.edge?-1:0) +', 0, 0), Space.LOCAL);',
    rotation,
  ].join('\n');
  return ['mesh.position.set(0, 0, 0);',rotation,'mesh.computeWorldMatrix(true);',
    'mesh.translate(Axis.X, '+p.distance+', Space.'+(p.local?'LOCAL':'WORLD')+');'].join('\n');
}
export type Point = [number,number];
export type Order = 'scale-rotate'|'rotate-scale';
export function transformPoint(p:Point, sx:number, angle:number, order:Order):Point {
  const r=angle*Math.PI/180;
  const scale=([x,y]:Point):Point=>[x*sx,y];
  const rotate=([x,y]:Point):Point=>[x*Math.cos(r)-y*Math.sin(r),x*Math.sin(r)+y*Math.cos(r)];
  return order==='scale-rotate'?rotate(scale(p)):scale(rotate(p));
}
