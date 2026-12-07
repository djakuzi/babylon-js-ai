import { Color4, Vector3 } from '@babylonjs/core';
import type { SceneFactory } from '../../runtime/sceneContract';
import { createWorld } from '../../generated/reference/first-scene/world';
import { sizeScale, type FirstSceneParameters } from '../../generated/labs/first-scene/parameters';

export const createFirstScene: SceneFactory<FirstSceneParameters> = (engine, canvas) => {
  const { scene, camera, light, mesh } = createWorld(engine, canvas);
  return {
    scene,
    update(p) {
      mesh.setEnabled(p.mesh);
      light.setEnabled(p.light);
      mesh.scaling.setAll(sizeScale(p.size));
      scene.clearColor = p.background === 'night'
        ? new Color4(0.055, 0.09, 0.13, 1)
        : new Color4(0.72, 0.78, 0.85, 1);
    },
    resetView() {
      camera.setTarget(Vector3.Zero());
      camera.alpha = -Math.PI / 3;
      camera.beta = Math.PI / 3;
      camera.radius = 5;
      camera.inertialAlphaOffset = 0;
      camera.inertialBetaOffset = 0;
      camera.inertialRadiusOffset = 0;
    },
  };
};
