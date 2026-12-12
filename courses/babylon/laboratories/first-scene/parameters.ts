export type FirstSceneParameters = { mesh: boolean; light: boolean; size: number; background: 'night' | 'day' };
// Fixed camera for comparing the entire size range in Scene Builder.
export const firstSceneTeachingView={alpha:-Math.PI/3,beta:Math.PI/3,radius:7.5,fov:.8};
export function defaults(): FirstSceneParameters {
  return { mesh: true, light: true, size: 1.5, background: 'night' };
}
export function sizeScale(size: number) { return size / 1.5; }
export function firstSceneCode(p: FirstSceneParameters) {
  const color = p.background === 'night' ? '0.055, 0.09, 0.13, 1' : '0.72, 0.78, 0.85, 1';
  return [
    'mesh.setEnabled(' + p.mesh + ');',
    'light.setEnabled(' + p.light + ');',
    'mesh.scaling.setAll(' + sizeScale(p.size) + ');',
    'scene.clearColor = new Color4(' + color + ');',
  ].join('\n');
}
