// Fixed pinhole camera at the origin looking along +Z; focal length 1.
// The image plane covers [-0.5, 0.5] on both axes. Coordinates are normalized.
export type WorldPoint = readonly [number, number, number];
export type ImagePoint = readonly [number, number];
export type FrameTriangle = readonly [ImagePoint, ImagePoint, ImagePoint];
export const frameVertices: readonly [WorldPoint, WorldPoint, WorldPoint] = [
  [-1, 1, 4], [1.2, 0.7, 4], [-0.35, -1, 3],
];
export const frameResolution = 12;
export function projectPoint([x,y,z]:WorldPoint):ImagePoint {
  if (!Number.isFinite(z) || z <= 0) throw Error('Point must be in front of camera');
  return [0.5+x/z,0.5-y/z];
}
export function frameProjection():FrameTriangle {
  return [projectPoint(frameVertices[0]),projectPoint(frameVertices[1]),projectPoint(frameVertices[2])];
}
// Diagram coordinates only: an oblique view of the same world data.
export function worldDiagram([x,y,z]:WorldPoint):ImagePoint {
  return [48+24*x+38*z,148-28*y-20*z];
}
