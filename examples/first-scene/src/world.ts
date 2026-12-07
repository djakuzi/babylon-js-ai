import { ArcRotateCamera, Color3, Color4, HemisphericLight, MeshBuilder, Scene, StandardMaterial, Vector3 } from '@babylonjs/core';
import type { Engine } from '@babylonjs/core';

export function createWorld(engine: Engine, canvas: HTMLCanvasElement) {
  const scene = new Scene(engine);
  try {
    scene.clearColor = new Color4(0.055, 0.09, 0.13, 1);
    const camera = new ArcRotateCamera('camera', -Math.PI / 3, Math.PI / 3, 5, Vector3.Zero(), scene);
    camera.lowerRadiusLimit = 2;
    camera.upperRadiusLimit = 12;
    camera.attachControl(canvas, true);
    const light = new HemisphericLight('light', new Vector3(0, 1, 0), scene);
    light.intensity = 0.9;
    const mesh = MeshBuilder.CreateBox('box', { size: 1.5 }, scene);
    const material = new StandardMaterial('surface', scene);
    material.diffuseColor = new Color3(0.22, 0.72, 0.63);
    mesh.material = material;
    return { scene, camera, light, mesh, material };
  } catch (error) {
    scene.dispose();
    throw error;
  }
}
