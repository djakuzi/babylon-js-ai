// Orthographic isometric projection from (+X,+Y,-Z) in Babylon's default
// left-handed space. All diagram vertices and grid lines use this same basis.
export type Point3 = readonly [number,number,number];
export type Point2 = readonly [number,number];
export type Projection = (point:Point3)=>Point2;
export type Bounds = {min:Point3;max:Point3};
export const project=(origin:Point2,scale:number):Projection=>([x,y,z])=>[
  origin[0]+scale*Math.sqrt(3)/2*(x+z),
  origin[1]+scale*((x-z)/2-y),
];
export const polygon=(p:Projection,points:readonly Point3[])=>points.map(point=>p(point).map(n=>n.toFixed(3)).join(',')).join(' ');
export function boxFaces({min:[x,y,z],max:[X,Y,Z]}:Bounds):{top:Point3[];front:Point3[];right:Point3[]}{
  return {top:[[x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z]],front:[[x,y,z],[X,y,z],[X,Y,z],[x,Y,z]],right:[[X,y,z],[X,y,Z],[X,Y,Z],[X,Y,z]]};
}
export function floorGrid(x0:number,x1:number,z0:number,z1:number,y:number,step=1):[Point3,Point3][]{
  const lines:[Point3,Point3][]=[];
  for(let x=x0;x<=x1;x+=step)lines.push([[x,y,z0],[x,y,z1]]);
  for(let z=z0;z<=z1;z+=step)lines.push([[x0,y,z],[x1,y,z]]);
  return lines;
}
export function at(cx:number,y:number,cz:number,width:number,height:number,depth:number):Bounds{
  return {min:[cx-width/2,y,cz-depth/2],max:[cx+width/2,y+height,cz+depth/2]};
}
export const heroCube=at(0,0,0,2,2,2);
// Dimensions and locations follow the Beginner assignment; small props are
// schematic choices, not an implementation of the reference scene.
export const station={
  platform:at(0,0,0,18,.4,12),
  habitat:at(-3,.4,0,4,2.6,3),
  lab:at(2,.4,0,4,2.6,3),
  connector:at(-.5,.4,0,1,1.8,1.6),
  solarPanel:at(-5,1.2,-3.7,4,.1,2),
  antenna:at(6,.4,3,.6,4,.6),
};
