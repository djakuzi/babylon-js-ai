export type Triple = [number, number, number];
export type TransformParameters = {
  position: Triple;
  rotation: Triple;
  scale: Triple;
  wireframe: boolean;
  axes: boolean;
};
export type VectorField = 'position' | 'rotation' | 'scale';
export const bounds = {
  position: { min: -2, max: 2, step: 0.1 },
  rotation: { min: -180, max: 180, step: 5 },
  scale: { min: 0.25, max: 2, step: 0.25 },
} as const;

export function defaults(): TransformParameters {
  return { position: [0, 0, 0], rotation: [0, 0, 0], scale: [1, 1, 1], wireframe: false, axes: true };
}
export function radians(degrees: number): number {
  return degrees * Math.PI / 180;
}
export function changeAxis(state: TransformParameters, field: VectorField, axis: 0 | 1 | 2, value: number): TransformParameters {
  if (!Number.isFinite(value)) return state;
  const { min, max } = bounds[field];
  const triple: Triple = [...state[field]];
  triple[axis] = Math.min(max, Math.max(min, value));
  return { ...state, [field]: triple };
}
export function transformValues(parameters: TransformParameters) {
  return { position: parameters.position, rotation: parameters.rotation.map(radians) as Triple, scale: parameters.scale };
}
export function codeFor(parameters: TransformParameters): string {
  const { position, rotation, scale } = transformValues(parameters);
  return [
    'mesh.position.set(' + position.join(', ') + ');',
    '// Euler angles in radians (UI: degrees)',
    'mesh.rotation.set(' + rotation.join(', ') + ');',
    'mesh.scaling.set(' + scale.join(', ') + ');',
    'material.wireframe = ' + parameters.wireframe + ';',
    'axes.forEach(axis => axis.setEnabled(' + parameters.axes + '));',
  ].join('\n');
}

export type TransformFocus = 'combined' | 'position' | 'rotation' | 'scaling' | 'nonuniform';
export const subjectDimensions: Triple = [1.6,1.2,.9];
export function scaledDimensions(scale:Triple):Triple {
  return [subjectDimensions[0]*scale[0],subjectDimensions[1]*scale[1],subjectDimensions[2]*scale[2]];
}
export function initialField(focus:TransformFocus):VectorField {
  return focus==='rotation'?'rotation':focus==='scaling'||focus==='nonuniform'?'scale':'position';
}
export function targetFor(focus:TransformFocus):TransformParameters {
  const p=defaults();
  switch(focus){
    case 'combined':p.position=[2,1,-1];p.rotation=[0,90,0];break;
    case 'position':p.position=[2,1,-1];break;
    case 'rotation':p.rotation=[0,90,0];break;
    case 'scaling':p.scale=[2,2,2];break;
    case 'nonuniform':p.scale=[2,.5,1];p.rotation=[0,90,0];break;
  }
  return p;
}
export function matchesTarget(p:TransformParameters,focus:TransformFocus):boolean {
  const target=targetFor(focus);
  return (['position','rotation','scale'] as const).every(field=>p[field].every((v,i)=>Math.abs(v-(target[field][i]??NaN))<1e-8));
}
