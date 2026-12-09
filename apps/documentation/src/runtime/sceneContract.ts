import type { Engine, Scene } from '@babylonjs/core';

export interface LabScene<P> {
  scene: Scene;
  update(parameters: P): void;
  resetView(): void;
  /** Optional, read-only snapshot for opt-in browser QA; no live objects. */
  auditSnapshot?(): Record<string, unknown>;
}
export type SceneFactory<P> = (engine: Engine, canvas: HTMLCanvasElement) => LabScene<P>;
export type SceneLoader<P> = () => Promise<SceneFactory<P>>;
