export type Point = readonly [number, number];
export type Triangle = readonly [Point, Point, Point];
export function triangleAt(offset: number): Triangle {
  return [[.18+offset,.18],[.78+offset,.30],[.38+offset,.83]];
}
function edge(a: Point,b: Point,p: Point) {
  return (b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);
}
export function inside(triangle: Triangle, p: Point): boolean {
  const [a,b,c]=triangle;
  const values=[edge(a,b,p),edge(b,c,p),edge(c,a,p)];
  return values.every(v=>v>=0) || values.every(v=>v<=0);
}
export function coverage(triangle: Triangle, resolution: number): boolean[] {
  return Array.from({length:resolution*resolution},(_,i)=>inside(triangle,[(i%resolution+.5)/resolution,(Math.floor(i/resolution)+.5)/resolution]));
}
