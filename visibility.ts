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

// Static background cards have no shadow pass. Keep the same submission order,
// UV patch and tint for every survivor. Unlike the editable maple batches,
// these cards also move down when the camera crosses the mountain ridge.
export function ridgeBatch(mesh: T.InstancedMesh) {
  const matrix = mesh.instanceMatrix,
    color = mesh.instanceColor!,
    patch = mesh.geometry.getAttribute(
      "patchOrigin",
    ) as T.InstancedBufferAttribute;
  const source = matrix.array.slice(),
    tints = color.array.slice(),
    atlas = patch.array.slice();
  const count = mesh.count,
    order = new Int32Array(count);
  // x,z, initial center y, half-height, downward displacement, inverse radius
  const bounds = new Float32Array(count * 6);
  for (let i = 0; i < count; i++) {
    const j = i * 16,
      x = source[j + 12],
      y = source[j + 13],
      z = source[j + 14],
      h = source[j + 5];
    bounds.set(
      [
        x,
        z,
        y + h * 0.5,
        h * 0.5,
        1.1 * h + Math.max(0, y),
        1 / Math.hypot(x, z),
      ],
      6 * i,
    );
    order[i] = i;
  }
  const streams = [matrix, color, patch];
  for (const attr of streams) attr.setUsage(T.DynamicDrawUsage);
  mesh.frustumCulled = false;
  const previous = new T.Matrix4().multiplyScalar(0);
  return (clip: T.Matrix4, frustum: T.Frustum, eye: T.Vector3) => {
    if (clip.equals(previous)) return;
    previous.copy(clip);
    const lift = T.MathUtils.smoothstep(eye.y, 3, 8);
    let dst = 0,
      first = count,
      last = -1;
    outer: for (let i = 0; i < count; i++) {
      const k = 6 * i,
        j = 16 * i,
        x = bounds[k],
        z = bounds[k + 1],
        dx = eye.x - x,
        dz = eye.z - z;
      // The atlas alpha never exceeds 1. Below 0.30, branchCoverage is
      // at most 0.365, safely below the shader's 0.42 alpha cutoff.
      const facing = dx * source[j + 8] + dz * source[j + 10];
      if (facing * facing < 0.09 * (dx * dx + dz * dz)) continue;
      const cut = lift
        ? lift *
          T.MathUtils.smoothstep((dx * x + dz * z) * bounds[k + 5], -10, -1)
        : 0;
      const y = bounds[k + 2] - cut * bounds[k + 4],
        h = bounds[k + 3];
      for (let p = 0; p < 6; p++) {
        const { normal: n, constant } = frustum.planes[p];
        const reach =
          0.5 * Math.abs(n.x * source[j] + n.z * source[j + 2]) +
          h * Math.abs(n.y);
        if (n.x * x + n.y * y + n.z * z + constant + reach < -0.02)
          continue outer;
      }
      if (order[dst] !== i) {
        order[dst] = i;
        first = Math.min(first, dst);
        last = dst;
        for (let a = 0; a < 16; a++) matrix.array[16 * dst + a] = source[j + a];
        for (let a = 0; a < 3; a++) color.array[3 * dst + a] = tints[3 * i + a];
        patch.array[dst * 2] = atlas[i * 2];
        patch.array[dst * 2 + 1] = atlas[i * 2 + 1];
      }
      dst++;
    }
    mesh.count = dst;
    mesh.visible = dst !== 0;
    if (last < first) return;
    for (const attr of streams) {
      attr.clearUpdateRanges();
      attr.addUpdateRange(
        first * attr.itemSize,
        (last - first + 1) * attr.itemSize,
      );
      attr.needsUpdate = true;
    }
  };
}
