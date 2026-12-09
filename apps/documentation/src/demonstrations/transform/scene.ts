import { ArcRotateCamera, Color3, Color4, HemisphericLight, MeshBuilder, Scene, StandardMaterial, Vector3 } from '@babylonjs/core';
import type { SceneFactory } from '../../runtime/sceneContract';
import { transformValues, subjectDimensions, type TransformParameters } from '../../generated/labs/transform/parameters';

export const createTransformScene: SceneFactory<TransformParameters> = (engine, canvas) => {
  const scene = new Scene(engine);
  try {
    scene.clearColor = new Color4(0.055, 0.09, 0.13, 1);
    const initialAlpha = -Math.PI / 3;
    const initialBeta = Math.PI / 3;
    const initialRadius = 9;
    const camera = new ArcRotateCamera('orbit', initialAlpha, initialBeta, initialRadius, Vector3.Zero(), scene);
    camera.lowerRadiusLimit = 3.5;
    camera.upperRadiusLimit = 18;
    camera.panningSensibility = 0;
    camera.wheelPrecision = 45;
    camera.attachControl(canvas, true);

    const light = new HemisphericLight('sky', new Vector3(0.4, 1, 0.3), scene);
    light.intensity = 0.9;
    light.groundColor = new Color3(0.18, 0.23, 0.32);

    // An asymmetric marker makes orientation visible even at 90° rotations.
    const mesh = MeshBuilder.CreateBox('subject', { width: subjectDimensions[0], height: subjectDimensions[1], depth: subjectDimensions[2] }, scene);
    const material = new StandardMaterial('subject-material', scene);
    material.diffuseColor = new Color3(0.22, 0.72, 0.63);
    material.specularColor = new Color3(0.2, 0.3, 0.3);
    mesh.material = material;
    const marker = MeshBuilder.CreateBox('direction-marker', { width: 0.23, height: 0.24, depth: 0.23 }, scene);
    marker.parent = mesh;
    marker.position.set(0.58, 0.72, 0.24);
    const markerMaterial = new StandardMaterial('marker-material', scene);
    markerMaterial.diffuseColor = new Color3(1, 0.64, 0.26);
    marker.material = markerMaterial;

    const gridLines: Vector3[][] = [];
    for (let i = -4; i <= 4; i++) {
      if (i === 0) continue;
      gridLines.push([new Vector3(i, 0, -4), new Vector3(i, 0, 4)]);
      gridLines.push([new Vector3(-4, 0, i), new Vector3(4, 0, i)]);
    }
    const grid = MeshBuilder.CreateLineSystem('grid-xz', { lines: gridLines }, scene);
    grid.color = new Color3(0.24, 0.34, 0.42);
    grid.isPickable = false;
    const axes = [
      { name: 'X', vector: new Vector3(4, 0, 0), color: new Color3(1, 0.42, 0.38) },
      { name: 'Y', vector: new Vector3(0, 4, 0), color: new Color3(0.38, 0.92, 0.57) },
      { name: 'Z', vector: new Vector3(0, 0, 4), color: new Color3(0.36, 0.64, 1) },
    ].map(({ name, vector, color }) => {
      const line = MeshBuilder.CreateLines('axis-' + name, { points: [vector.negate(), vector] }, scene);
      line.color = color;
      line.isPickable = false;
      return line;
    });
    const origin = MeshBuilder.CreateSphere('origin', { diameter: 0.10, segments: 8 }, scene);
    const originMaterial = new StandardMaterial('origin-material', scene);
    originMaterial.emissiveColor = new Color3(1, 0.85, 0.5);
    origin.material = originMaterial;
    origin.isPickable = false;

    const ownedMeshes=[mesh,marker,grid,...axes,origin];
    const ownedGeometry=ownedMeshes.map(m=>m.geometry);
    const ownedMaterials=ownedMeshes.map(m=>m.material);
    return {
      scene,
      auditSnapshot(){
        mesh.computeWorldMatrix(true);marker.computeWorldMatrix(true);
        const box=mesh.getBoundingInfo().boundingBox;
        return {position:mesh.position.asArray(),rotation:mesh.rotation.asArray(),scale:mesh.scaling.asArray(),
          center:mesh.getAbsolutePosition().asArray(),markerWorld:marker.getAbsolutePosition().asArray(),
          markerParent:marker.parent===mesh,localMarker:marker.position.asArray(),
          worldMin:box.minimumWorld.asArray(),worldMax:box.maximumWorld.asArray(),
          localMin:box.minimum.asArray(),localMax:box.maximum.asArray(),
          vertices:mesh.getTotalVertices(),indices:mesh.getTotalIndices(),
          meshCount:scene.meshes.length,meshId:mesh.uniqueId,geometryId:mesh.geometry?.id,materialId:material.uniqueId,
          wireframe:material.wireframe,axes:axes.map(axis=>axis.isEnabled()),
          identities:scene.meshes.length===ownedMeshes.length&&ownedMeshes.every((m,i)=>scene.meshes.includes(m)&&m.geometry===ownedGeometry[i]&&m.material===ownedMaterials[i])};
      },
      update(parameters) {
        const { position, rotation, scale } = transformValues(parameters);
        mesh.position.set(...position);
        mesh.rotation.set(...rotation);
        mesh.scaling.set(...scale);
        material.wireframe = parameters.wireframe;
        axes.forEach(axis => axis.setEnabled(parameters.axes));
      },
      resetView() {
        camera.setTarget(Vector3.Zero());
        camera.alpha = initialAlpha;
        camera.beta = initialBeta;
        camera.radius = initialRadius;
        camera.inertialAlphaOffset = 0;
        camera.inertialBetaOffset = 0;
        camera.inertialRadiusOffset = 0;
      },
    };
  } catch (error) {
    scene.dispose();
    throw error;
  }
};
