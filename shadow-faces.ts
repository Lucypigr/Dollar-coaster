import * as T from "three";

// Three r180 PCF casts closed opaque surfaces with BackSide. Reserve a
// second range in the same element buffer before its first GPU upload.
// The original order remains intact for colour, picking and full redraws.
type Entry = {
  view?: T.Matrix4;
  cameraOwner?: number;
  cameraVersion?: number;
  cameraCount?: number;
  vw?: number;
  vh?: number;
  front?: number;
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

// For a stationary perspective view, submit only front-facing triangles.
// A camera move always uses the original stream immediately. Reserve the third
// range only for large fixed meshes, leaving the sun's stream independent.
const viewClip = new T.Matrix4(),
  viewport = new T.Vector4();
let screen = new Float64Array(0);
function frontStream(
  batch: T.InstancedMesh,
  g: T.BufferGeometry,
  entry: Entry,
  width: number,
  height: number,
) {
  const pos = g.attributes.position,
    idx = g.index!,
    indices = idx.array;
  const faces = entry.full / 3;
  if (keep.length < faces) keep = new Uint8Array(faces);
  keep.fill(0, 0, faces);
  // A shared index can be skipped only if it faces away in every instance.
  for (let j = 0; j < (batch.isInstancedMesh ? batch.count : 1); j++) {
    if (batch.isInstancedMesh) {
      batch.getMatrixAt(j, instance);
      local.multiplyMatrices(viewClip, instance);
    } else local.copy(viewClip);
    const e = local.elements;
    if (screen.length < pos.count * 3) screen = new Float64Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i),
        y = pos.getY(i),
        z = pos.getZ(i);
      const w = x * e[3] + y * e[7] + z * e[11] + e[15];
      screen[3 * i] =
        ((x * e[0] + y * e[4] + z * e[8] + e[12]) * width * 0.5) / w;
      screen[3 * i + 1] =
        ((x * e[1] + y * e[5] + z * e[9] + e[13]) * height * 0.5) / w;
      screen[3 * i + 2] = w;
    }
    for (let i = 0; i < entry.full; i += 3) {
      if (keep[i / 3]) continue;
      const a = indices[i] * 3,
        b = indices[i + 1] * 3,
        c = indices[i + 2] * 3;
      // Leave clipping to the GPU for triangles crossing the eye or near plane.
      if (screen[a + 2] > 0.1 && screen[b + 2] > 0.1 && screen[c + 2] > 0.1) {
        const x = screen[b] - screen[a],
          y = screen[b + 1] - screen[a + 1],
          u = screen[c] - screen[a],
          v = screen[c + 1] - screen[a + 1];
        if (
          x * v - y * u <
          -0.04 * (Math.abs(x) + Math.abs(y) + Math.abs(u) + Math.abs(v) + 0.08)
        )
          continue;
      }
      keep[i / 3] = 1;
    }
  }
  const start = 2 * entry.full;
  let end = start;
  for (let i = 0; i < entry.full; i += 3) {
    if (!keep[i / 3]) continue;
    indices[end++] = indices[i];
    indices[end++] = indices[i + 1];
    indices[end++] = indices[i + 2];
  }
  entry.front = end - start;
  if (entry.front) {
    idx.addUpdateRange(start, entry.front);
    idx.needsUpdate = true;
  }
}
export function stationaryView(mesh: T.Mesh, camera: T.PerspectiveCamera) {
  const batch = mesh as T.InstancedMesh;
  if (
    mesh.onBeforeRender !== T.Object3D.prototype.onBeforeRender ||
    mesh.onAfterRender !== T.Object3D.prototype.onAfterRender
  )
    return;
  for (const g of [mesh.geometry, mesh.geometry.userData.detail]) {
    const entry = streams.get(g);
    if (
      !entry ||
      entry.full < (batch.isInstancedMesh ? 900 : 3000) ||
      entry.view
    )
      continue;
    const idx = g.index!;
    const data =
      idx.array instanceof Uint32Array
        ? new Uint32Array(3 * entry.full)
        : new Uint16Array(3 * entry.full);
    data.set(idx.array);
    g.setIndex(new T.BufferAttribute(data, 1).setUsage(T.DynamicDrawUsage));
    entry.view = new T.Matrix4();
  }
  mesh.onBeforeRender = (r, _s, c, g, m) => {
    const entry = streams.get(g);
    if (
      !entry?.view ||
      c !== camera ||
      batch.count > 32 ||
      m.side !== T.FrontSide ||
      mesh.matrixWorld.determinant() <= 0 ||
      r.getRenderTarget()
    )
      return;
    viewClip
      .multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)
      .multiply(mesh.matrixWorld);
    r.getCurrentViewport(viewport);
    if (
      entry.cameraOwner !== mesh.id ||
      entry.cameraVersion !== batch.instanceMatrix?.version ||
      entry.cameraCount !== batch.count ||
      entry.vw !== viewport.z ||
      entry.vh !== viewport.w ||
      !entry.view.equals(viewClip)
    ) {
      entry.view.copy(viewClip);
      entry.cameraOwner = mesh.id;
      entry.cameraVersion = batch.instanceMatrix?.version;
      entry.cameraCount = batch.count;
      entry.vw = viewport.z;
      entry.vh = viewport.w;
      entry.front = undefined;
      return;
    }
    if (entry.front === undefined)
      frontStream(batch, g, entry, viewport.z, viewport.w);
    g.setDrawRange(2 * entry.full, entry.front!);
  };
  mesh.onAfterRender = (_r, _s, _c, g) => {
    const entry = streams.get(g);
    if (entry?.view) g.setDrawRange(0, entry.full);
  };
}
