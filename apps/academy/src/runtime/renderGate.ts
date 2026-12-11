export type Visibility = { active: boolean; intersecting: boolean; documentVisible: boolean };
export function shouldRender({ active, intersecting, documentVisible }: Visibility): boolean {
  return active && intersecting && documentVisible;
}

// IntersectionObserver can deliver several transitions for our one observed
// canvas in the same callback. The final queued entry is the current state.
export function latestIntersection(entries: readonly {isIntersecting:boolean}[], previous:boolean):boolean {
  return entries[entries.length-1]?.isIntersecting ?? previous;
}
