import * as T from "three";

// The sun uses the complete set. The main camera draws a stable prefix of
// the same upload, so an offscreen tree can still shade a visible path.
// Use only on world-space opaque or alpha-tested batches, never on sorted glass.
export function screenBatch(mesh: T.InstancedMesh) {
  const matrix = mesh.instanceMatrix;
  const capacity = matrix.count;
  const source = new Float32Array(capacity * 16),
    colors = new Float32Array(capacity * 3);
  const bounds = new Float32Array(capacity * 4),
    flags = new Uint8Array(capacity);
  const transform = new T.Matrix4(),
    sphere = new T.Sphere();
  let version = -1,
    total = 0,
    shown = 0;
  const previous = new T.Matrix4().multiplyScalar(0);
  mesh.onBeforeRender = () => {
    mesh.count = shown;
  };
  mesh.onAfterRender = () => {
    mesh.count = total;
  };
  return (clip: T.Matrix4, frustum: T.Frustum) => {
    if (!mesh.visible || mesh.count === 0) return;
    const fresh = version !== matrix.version || total !== mesh.count;
    if (!fresh && clip.equals(previous)) return;
    previous.copy(clip);
    if (fresh) {
      total = mesh.count;
      source.set(matrix.array.subarray(0, total * 16));
      if (mesh.instanceColor)
        colors.set(mesh.instanceColor.array.subarray(0, total * 3));
      if (!mesh.geometry.boundingSphere) mesh.geometry.computeBoundingSphere();
      for (let i = 0; i < total; i++) {
        transform.fromArray(source, i * 16);
        sphere.copy(mesh.geometry.boundingSphere!).applyMatrix4(transform);
        sphere.center.toArray(bounds, i * 4);
        bounds[i * 4 + 3] = sphere.radius + 0.002;
      }
    }
    let dirty = fresh;
    shown = 0;
    for (let i = 0; i < total; i++) {
      sphere.center.fromArray(bounds, i * 4);
      sphere.radius = bounds[i * 4 + 3];
      const visible = Number(frustum.intersectsSphere(sphere));
      if (visible !== flags[i]) dirty = true;
      flags[i] = visible;
      shown += visible;
    }
    if (!dirty) return;
    // Restore every instance from the source table, never from a prior
    // partition. Copy tint and transform together on every reclassification.
    let front = 0,
      back = shown;
    for (let i = 0; i < total; i++) {
      const dst = flags[i] ? front++ : back++;
      for (let k = 0; k < 16; k++)
        matrix.array[16 * dst + k] = source[16 * i + k];
      if (mesh.instanceColor)
        for (let k = 0; k < 3; k++)
          mesh.instanceColor.array[3 * dst + k] = colors[3 * i + k];
    }
    for (const attr of [matrix, mesh.instanceColor]) {
      if (!attr) continue;
      attr.clearUpdateRanges();
      attr.addUpdateRange(0, total * attr.itemSize);
      attr.needsUpdate = true;
    }
    version = matrix.version;
  };
}

export function screenLists() {
  const updates: ReturnType<typeof screenBatch>[] = [];
  const clip = new T.Matrix4(),
    frustum = new T.Frustum();
  return {
    clear() {
      updates.length = 0;
    },
    add(mesh: T.InstancedMesh) {
      updates.push(screenBatch(mesh));
    },
    update(camera: T.Camera) {
      camera.updateMatrixWorld();
      clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      frustum.setFromProjectionMatrix(clip);
      for (const update of updates) update(clip, frustum);
    },
  };
}
