import type { SceneFactory } from '../../runtime/sceneContract';
import { createWorld } from '../../../examples/first-scene/src/world';

export type FrameParameters = { degreesPerFrame: number };

export const createFrameScene: SceneFactory<FrameParameters> = (engine, canvas) => {
  const { scene, camera, mesh } = createWorld(engine, canvas);
  camera.detachControl();
  let degrees = 10;
  scene.onBeforeRenderObservable.add(() => {
    mesh.rotation.y += degrees * Math.PI / 180;
  });
  return {
    scene,
    update(p) { degrees = p.degreesPerFrame; },
    resetView() { mesh.rotation.y = 0; },
  };
};
