import * as T from "three";

// Three r180 PCF casts closed opaque surfaces with BackSide. Reserve a
// second range in the same element buffer before its first GPU upload.
// The original order remains intact for colour, picking and full redraws.
type Entry = {
  full: number;
  owner?: number;
  width?: number;
  height?: number;
  version?: number;
  count?: number;
  light: T.Matrix4;
  length: number;
};
const streams = new WeakMap<T.BufferGeometry, Entry>();
function reserve(g: T.BufferGeometry) {
  if (streams.has(g)) return;
  const index = g.index;
  if (
    !index ||
    index.count < 900 ||
    g.groups.length ||
    g.drawRange.start !== 0 ||
    g.drawRange.count !== Infinity ||
    g.morphAttributes.position
  )
    return;
  const data =
    index.array instanceof Uint32Array
      ? new Uint32Array(index.count * 2)
      : new Uint16Array(index.count * 2);
  data.set(index.array);
  g.setIndex(new T.BufferAttribute(data, 1).setUsage(T.DynamicDrawUsage));
  g.setDrawRange(0, index.count);
  streams.set(g, { full: index.count, light: new T.Matrix4(), length: 0 });
}

const clip = new T.Matrix4(),
  instance = new T.Matrix4(),
  local = new T.Matrix4();
let xy = new Float64Array(0),
  keep = new Uint8Array(0);
function filter(
  g: T.BufferGeometry,
  m: T.InstancedMesh,
  entry: Entry,
  width: number,
  height: number,
) {
  const pos = g.attributes.position,
    idx = g.index!,
    indices = idx.array;
  const n = entry.full;
  if (xy.length < pos.count * 2) xy = new Float64Array(pos.count * 2);
  if (keep.length < n / 3) keep = new Uint8Array(n / 3);
  keep.fill(0, 0, n / 3);
  for (let j = 0; j < (m.isInstancedMesh ? m.count : 1); j++) {
    if (m.isInstancedMesh) {
      m.getMatrixAt(j, instance);
      local.multiplyMatrices(clip, instance);
    } else local.copy(clip);
    const e = local.elements;
    // Ignore translation when computing signed areas. Orthographic
    // projection guarantees a constant w across all three corners.
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i),
        y = pos.getY(i),
        z = pos.getZ(i);
      xy[2 * i] = (x * e[0] + y * e[4] + z * e[8]) * width * 0.5;
      xy[2 * i + 1] = (x * e[1] + y * e[5] + z * e[9]) * height * 0.5;
    }
    for (let i = 0; i < n; i += 3) {
      if (keep[i / 3]) continue;
      const a = 2 * indices[i],
        b = 2 * indices[i + 1],
        c = 2 * indices[i + 2];
      const x = xy[b] - xy[a],
        y = xy[b + 1] - xy[a + 1],
        u = xy[c] - xy[a],
        v = xy[c + 1] - xy[a + 1];
      // Preserve edge-on faces within a conservative raster rounding band.
      if (
        x * v - y * u <=
        0.04 * (Math.abs(x) + Math.abs(y) + Math.abs(u) + Math.abs(v) + 0.08)
      )
        keep[i / 3] = 1;
    }
  }
  let cursor = n;
  for (let i = 0; i < n; i += 3)
    if (keep[i / 3]) {
      indices[cursor++] = indices[i];
      indices[cursor++] = indices[i + 1];
      indices[cursor++] = indices[i + 2];
    }
  entry.length = cursor - n;
  idx.clearUpdateRanges();
  if (entry.length) idx.addUpdateRange(n, entry.length);
  idx.needsUpdate = true;
}
export function staticCaster(mesh: T.Mesh, sun: T.DirectionalLight) {
  if (
    !mesh.castShadow ||
    mesh.customDepthMaterial ||
    Array.isArray(mesh.material) ||
    mesh.material.transparent ||
    mesh.material.side !== T.FrontSide
  )
    return;
  reserve(mesh.geometry);
  if (mesh.geometry.userData.detail) reserve(mesh.geometry.userData.detail);
  const batch = mesh as T.InstancedMesh;
  mesh.onBeforeShadow = (renderer, _object, _camera, light, g, depth) => {
    const entry = streams.get(g);
    if (
      !entry ||
      light !== sun.shadow.camera ||
      depth.side !== T.BackSide ||
      renderer.shadowMap.type !== T.PCFShadowMap ||
      !renderer.shadowMap.autoUpdate ||
      mesh.matrixWorld.determinant() <= 0 ||
      batch.count > 32
    )
      return;
    clip
      .multiplyMatrices(light.projectionMatrix, light.matrixWorldInverse)
      .multiply(mesh.matrixWorld);
    const version = batch.instanceMatrix?.version;
    if (
      entry.owner !== mesh.id ||
      entry.width !== sun.shadow.mapSize.x ||
      entry.height !== sun.shadow.mapSize.y ||
      !entry.light.equals(clip) ||
      entry.version !== version ||
      entry.count !== batch.count
    ) {
      filter(g, batch, entry, sun.shadow.mapSize.x, sun.shadow.mapSize.y);
      entry.owner = mesh.id;
      entry.width = sun.shadow.mapSize.x;
      entry.height = sun.shadow.mapSize.y;
      entry.light.copy(clip);
      entry.version = version;
      entry.count = batch.count;
    }
    g.setDrawRange(entry.full, entry.length);
  };
  mesh.onAfterShadow = (_r, _o, _c, _s, g) => {
    const entry = streams.get(g);
    if (entry) g.setDrawRange(0, entry.full);
  };
}
