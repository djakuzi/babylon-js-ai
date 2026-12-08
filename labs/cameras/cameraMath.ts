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

export type DepthState='before-near'|'after-far'|'intersects'|'inside';
export function depthInterval(p:ProjectionParameters,x:number,z:number,size=1.5){
  const length=Math.hypot(p.targetX,p.distance);
  const fx=p.targetX/length,fz=p.distance/length;
  const center=x*fx+(z+p.distance)*fz;
  // Axis-aligned cube projected onto the camera's forward direction (Y component zero).
  const extent=size/2*(Math.abs(fx)+Math.abs(fz));
  const min=center-extent,max=center+extent;
  const state:DepthState=max<p.near?'before-near':min>p.far?'after-far':min<p.near||max>p.far?'intersects':'inside';
  return {min,max,center,state};
}

export type CameraFocus='camera'|'target'|'perspective'|'orthographic'|'fov'|'clipping';
export function cameraDefaults(focus:CameraFocus='perspective'):ProjectionParameters{
 return {...defaults(),projection:focus==='orthographic'?'orthographic':'perspective'};
}
// The slider is the camera's negative Z coordinate magnitude, not distance to a shifted target.
export function targetDistance(p:ProjectionParameters){return Math.hypot(p.distance,p.targetX);}
export function horizontalFov(vertical:number,aspect:number){
 return 2*Math.atan(Math.tan(radians(vertical)/2)*aspect)*180/Math.PI;
}
// Same-depth planar segment perpendicular to the view, not a projected cube silhouette.
export function planarHeightFraction(p:ProjectionParameters,depth:number,height=1.5){
 if(depth<=0)return null;
 return height/(p.projection==='perspective'?perspectiveHeight(depth,p.fov):p.span);
}
