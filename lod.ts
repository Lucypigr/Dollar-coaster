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
  if (geo instanceof T.SphereGeometry) return smallSphere;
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
export function release(m: T.Mesh) {
  const near = m.userData.primary || m.geometry;
  near.userData.detail?.dispose();
  near.dispose();
}
