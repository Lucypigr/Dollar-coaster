import { Camera, Frustum, InstancedMesh, Matrix4, Sphere } from "three";

// Keep all actors for the light and secondary cameras. The main camera
// draws a stable prefix of this same buffer, without a second allocation.
export function crowdView(meshes: InstancedMesh[]) {
  const frustum = new Frustum(),
    projection = new Matrix4(),
    transform = new Matrix4(),
    bound = new Sphere();
  let primary: Camera | undefined;
  const batches = meshes.map((mesh) => {
    const geo = mesh.geometry;
    if (!geo.boundingSphere) geo.computeBoundingSphere();
    const sphere = geo.boundingSphere!;
    let total = 0,
      visible = 0;
    mesh.onBeforeRender = (_renderer, _scene, camera) => {
      mesh.count = camera === primary ? visible : total;
    };
    mesh.onAfterRender = () => {
      mesh.count = total;
    };
    return () => {
      total = mesh.count;
      if (!primary) {
        visible = total;
        return;
      }
      visible = 0;
      const matrices = mesh.instanceMatrix.array,
        colors = mesh.instanceColor?.array;
      for (let i = 0; i < total; i++) {
        mesh.getMatrixAt(i, transform);
        bound.copy(sphere).applyMatrix4(transform);
        if (!frustum.intersectsSphere(bound)) continue;
        if (i !== visible) {
          // The slot at visible holds a rejected instance. Swap its data
          // into the scanned range, keeping per-passenger tint in sync.
          matrices.copyWithin(i * 16, visible * 16, visible * 16 + 16);
          mesh.setMatrixAt(visible, transform);
          if (colors)
            for (let j = 0; j < 3; j++) {
              const tmp = colors[visible * 3 + j];
              colors[visible * 3 + j] = colors[i * 3 + j];
              colors[i * 3 + j] = tmp;
            }
        }
        visible++;
      }
    };
  });
  return (camera?: Camera) => {
    primary = camera;
    if (camera) {
      camera.updateMatrixWorld();
      projection.multiplyMatrices(
        camera.projectionMatrix,
        camera.matrixWorldInverse,
      );
      frustum.setFromProjectionMatrix(projection);
    }
    for (const partition of batches) partition();
  };
}
