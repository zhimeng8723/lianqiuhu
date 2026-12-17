import * as T from '../monster-rise/assets/three.module.js';

// Both district scenes own the depth material and track the shared geometries.
// A cropped district keeps offsets into the original instance buffer.
export function createPlantDepth(scene, plants, depthMaterial, depthGeometry) {
  const transform = new T.Object3D(), batches = [];
  for (const { near, mid, far, cells, levelAt } of plants?.groups ?? []) {
    const levels = {
      near: depthGeometry(near),
      mid: mid?.length ? depthGeometry(mid) : null,
      far: far?.length ? depthGeometry(far) : null,
    };
    for (const { first, count, min, max } of cells) {
      const mesh = new T.InstancedMesh(levels.near, depthMaterial, count);
      mesh.frustumCulled = false;
      mesh.matrixAutoUpdate = false;
      mesh.renderOrder = -1;
      for (let i = 0; i < count; i++) {
        const offset = (first + i) * 8;
        transform.position.fromArray(plants.data, offset);
        transform.rotation.y = -plants.data[offset + 3];
        transform.scale.fromArray(plants.data, offset + 4);
        transform.updateMatrix();
        mesh.setMatrixAt(i, transform.matrix);
      }
      const bounds = new T.Box3(new T.Vector3(...min), new T.Vector3(...max));
      batches.push({ mesh, bounds, levels, levelAt });
      scene.add(mesh);
    }
  }
  const frustum = new T.Frustum(), viewProjection = new T.Matrix4(), nearest = new T.Vector3();
  return {
    update(camera, foliageRange, sightFar = camera.far) {
      frustum.setFromProjectionMatrix(viewProjection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
      const sightSquared = sightFar * sightFar;
      for (const { mesh, bounds, levels, levelAt } of batches) {
        mesh.visible = frustum.intersectsBox(bounds);
        if (!mesh.visible) continue;
        const distanceSquared = bounds.clampPoint(camera.position, nearest).distanceToSquared(camera.position);
        const level = levelAt ? levelAt(distanceSquared, foliageRange) : 'near';
        const geometry = distanceSquared <= sightSquared && levels[level];
        mesh.visible = !!geometry;
        if (geometry) mesh.geometry = geometry;
      }
    },
    dispose() {
      for (const { mesh } of batches) {
        scene.remove(mesh);
        mesh.dispose();
      }
      batches.length = 0;
    },
  };
}
