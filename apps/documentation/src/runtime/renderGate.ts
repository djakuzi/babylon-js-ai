export type Visibility = { active: boolean; intersecting: boolean; documentVisible: boolean };
export function shouldRender({ active, intersecting, documentVisible }: Visibility): boolean {
  return active && intersecting && documentVisible;
}
