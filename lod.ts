import { distantLoft } from "./loft.ts";
import * as T from "three";

// Select the tessellation from the original curved profile. No change to
// anchors, bounding dimensions, navigation or the tracks used by the cars.
const smallSphere = new T.SphereGeometry(1, 6, 4);
export function simplify(geo: T.BufferGeometry) {
  if (geo instanceof T.CylinderGeometry) {
    const p = geo.parameters,
      r = Math.max(p.radiusTop, p.radiusBottom);
    if (p.thetaLength < 6.28) return geo;
    const sides = Math.min(
      p.radialSegments,
      r > 0.95 ? 20 : r > 0.3 ? 10 : r > 0.11 ? 7 : 5,
    );
    return new T.CylinderGeometry(
      p.radiusTop,
      p.radiusBottom,
      p.height,
      sides,
      1,
      r < 0.105 || p.openEnded,
    );
  }
  if (geo instanceof T.TorusGeometry) {
    const p = geo.parameters;
    return new T.TorusGeometry(
      p.radius,
      p.tube,
      4,
      p.radius > 4 ? 44 : p.radius > 1 ? 22 : 10,
    );
  }
  if (geo instanceof T.SphereGeometry)
    return geo.parameters.radius === 1 ? smallSphere : geo;
  if (geo instanceof T.LatheGeometry)
    return new T.LatheGeometry(geo.parameters.points, 10);
  if (geo instanceof T.ExtrudeGeometry)
    return new T.ExtrudeGeometry(geo.parameters.shapes, {
      depth: 0.74,
      bevelEnabled: false,
      curveSegments: 2,
    })
      .translate(0, 0, -0.37)
      .rotateY(-Math.PI / 2);
  if (geo instanceof T.TubeGeometry) {
    const p = geo.parameters;
    return new T.TubeGeometry(
      p.path,
      Math.max(5, Math.ceil(p.tubularSegments * 0.6)),
      p.radius,
      5,
      p.closed,
    );
  }
  return distantLoft(geo) ?? geo;
}
export function bindLOD(root: T.Object3D) {
  const list: { m: T.Mesh; near: T.BufferGeometry; far: T.BufferGeometry }[] =
    [];
  root.traverse((m: any) => {
    if (m.isMesh && m.geometry.userData.detail) {
      m.userData.primary = m.geometry;
      list.push({ m, near: m.geometry, far: m.geometry.userData.detail });
    }
  });
  let far = false;
  return (distance: number) => {
    const useFar = distance > (far ? 42 : 49);
    if (far === useFar) return;
    far = useFar;
    for (let item of list) item.m.geometry = far ? item.far : item.near;
  };
}
// A train owns one body shared between several independent transforms.
export function releaseModel(root: T.Object3D) {
  const released = new Set<T.BufferGeometry>();
  root.traverse((m) => {
    if (!(m instanceof T.Mesh)) return;
    if (m instanceof T.InstancedMesh) m.dispose();
    const near = m.userData.primary || m.geometry;
    for (const geo of [near, near.userData.detail]) {
      if (!geo || released.has(geo)) continue;
      released.add(geo);
      geo.dispose();
    }
  });
}

// Partition repeated fixtures by camera distance. Keep an immutable transform
// table: reclassifying an instance must never lose its original placement.
export function fixtureLOD(near: T.InstancedMesh, radius: number) {
  const far = new T.InstancedMesh(
    near.geometry.userData.detail,
    near.material,
    near.count,
  );
  far.castShadow = near.castShadow;
  far.receiveShadow = near.receiveShadow;
  const matrices = near.instanceMatrix.array.slice(),
    n = near.count,
    distant = new Uint8Array(n);
  let fresh = true;
  function refresh(camera: T.Vector3) {
    let dirty = fresh;
    for (let i = 0; i < n; i++) {
      const o = i * 16 + 12,
        dx = camera.x - matrices[o],
        dy = camera.y - matrices[o + 1],
        dz = camera.z - matrices[o + 2];
      const next = Number(
        dx * dx + dy * dy + dz * dz > (radius + (distant[i] ? 0 : 4)) ** 2,
      );
      if (next !== distant[i]) {
        distant[i] = next;
        dirty = true;
      }
    }
    if (!dirty) return;
    fresh = false;
    near.count = far.count = 0;
    for (let i = 0; i < n; i++) {
      const target = distant[i] ? far : near;
      target.instanceMatrix.array.set(
        matrices.subarray(16 * i, 16 * i + 16),
        16 * target.count++,
      );
    }
    for (const mesh of [near, far]) {
      mesh.visible = mesh.count > 0;
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
    }
  }
  return { far, refresh };
}
