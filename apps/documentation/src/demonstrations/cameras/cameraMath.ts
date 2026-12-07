export type Projection = 'perspective' | 'orthographic';
export type ProjectionParameters = {projection:Projection;distance:number;targetX:number;fov:number;span:number;near:number;far:number};
export const defaults = ():ProjectionParameters=>({projection:'perspective',distance:7,targetX:0,fov:55,span:6,near:.1,far:30});
export const radians=(degrees:number)=>degrees*Math.PI/180;
export function orthoBounds(span:number,aspect:number){
  return {left:-span*aspect/2,right:span*aspect/2,bottom:-span/2,top:span/2};
}
export function perspectiveHeight(distance:number,fov:number){return 2*distance*Math.tan(radians(fov)/2);}
export function projectionCode(p:ProjectionParameters){
  return [
    'camera.position.set(0, 1, -'+p.distance+');',
    'camera.setTarget(new Vector3('+p.targetX+', 1, 0));',
    'camera.minZ = '+p.near+';',
    'camera.maxZ = '+p.far+';',
    'camera.mode = Camera.'+(p.projection==='perspective'?'PERSPECTIVE_CAMERA':'ORTHOGRAPHIC_CAMERA')+';',
    ...(p.projection==='perspective'?['camera.fovMode = Camera.FOVMODE_VERTICAL_FIXED;','camera.fov = '+p.fov+' * Math.PI / 180;']:['const aspect = engine.getRenderWidth() / engine.getRenderHeight();','camera.orthoTop = '+p.span+' / 2;','camera.orthoBottom = -camera.orthoTop;','camera.orthoRight = camera.orthoTop * aspect;','camera.orthoLeft = -camera.orthoRight;']),
  ].join('\n');
}
