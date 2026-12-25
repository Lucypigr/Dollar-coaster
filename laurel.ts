import * as T from "three";
import { loft, distantLoft } from "./loft.ts";

type Point = [number, number, number];
// Taper each carved lock along its own centreline. Transport the section
// frame along the bend, then modulate ridges across the grain.
export function strand(knots: Point[], radii: number[], n = 9) {
  const path = new T.CatmullRomCurve3(knots.map((a) => new T.Vector3(...a)));
  const { normals, binormals } = path.computeFrenetFrames(n, false);
  const v: number[] = [],
    idx: number[] = [],
    shades: number[] = [];
  for (let j = 0; j <= n; j++) {
    const t = j / n,
      u = t * (radii.length - 1),
      i = Math.min(radii.length - 2, Math.floor(u)),
      r = T.MathUtils.lerp(radii[i], radii[i + 1], u - i);
    const center = path.getPointAt(t);
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3 + t * 0.55;
      center
        .clone()
        .addScaledVector(normals[j], r * Math.cos(a))
        .addScaledVector(binormals[j], r * Math.sin(a))
        .toArray(v, v.length);
      shades.push(
        (0.86 + 0.24 * Math.sin(a + 0.66)) *
          (0.65 + 0.38 * Math.sin(Math.PI * t)),
      );
      if (!j) continue;
      const l = (j - 1) * 6 + k,
        h = (j - 1) * 6 + ((k + 1) % 6);
      idx.push(l, h, l + 6, h, h + 6, l + 6);
    }
  }
  for (let k = 1; k < 5; k++)
    idx.push(0, k + 1, k, n * 6, n * 6 + k, n * 6 + k + 1);
  return surface(v, idx, shades);
}
function surface(v: number[], idx: number[], shade: number[]) {
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(v, 3));
  g.setAttribute("tint", new T.Float32BufferAttribute(shade, 1));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
// Stain the recessed carving and darken the nose, fetlocks and lower belly.
// The same paint coordinates are used on both silhouettes.
export function painted(rows: Parameters<typeof loft>[0], sides: number) {
  const g = loft(rows, sides);
  function stain(m: T.BufferGeometry) {
    const p = m.attributes.position,
      tint = [];
    for (let j = 0; j < p.count; j++) {
      const x = p.getX(j),
        y = p.getY(j),
        z = p.getZ(j);
      const smooth = T.MathUtils.smoothstep;
      const base = 0.61 + 0.39 * smooth(y, -0.41, 0.38);
      const muzzle = 1 - 0.65 * smooth(x, 0.914, 1.113);
      const dappling =
        0.035 * Math.cos(x * 27 + z * 6) * Math.cos(y * 34 + x * 11);
      tint.push(base * muzzle + dappling);
    }
    m.setAttribute("tint", new T.Float32BufferAttribute(tint, 1));
    return m;
  }
  return { near: stain(g), far: stain(distantLoft(g)!) };
}
// Curved saddlecloth with drop points, piping and a woven border.
// x follows the mount, local z points toward the outside face.
export function blanket(
  side: number,
  start: number,
  end: number,
  segments = 20,
) {
  const v: number[] = [],
    idx: number[] = [],
    shades: number[] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    for (const f of [start, end]) {
      const x = -0.427 + 0.66 * t + 0.024 * f;
      const bottom =
        -0.045 -
        0.057 * Math.sin(Math.PI * t) -
        0.023 * Math.sin(5 * Math.PI * t) ** 2;
      const y = T.MathUtils.lerp(
        0.251 + 0.04 * Math.cos(2 * Math.PI * t),
        bottom,
        f,
      );
      const z =
        0.267 -
        0.02 * t ** 3 -
        0.047 * (2 * t - 1) ** 4 -
        0.054 * (1 - f) ** 4 +
        0.004 * Math.sin(6 * Math.PI * t);
      v.push(x, y, z * side);
      shades.push(0.94 + 0.09 * Math.cos(t * Math.PI * 6) - 0.18 * (1 - f));
    }
    if (i) {
      const a = 2 * i - 2;
      if (side > 0) idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      else idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
  }
  return surface(v, idx, shades);
}

// Fit the star to the actual cloth triangles, including both mirrored faces.
export function embroidery(fabric: T.Mesh, side: number) {
  const v: number[] = [],
    idx: number[] = [],
    shade: number[] = [];
  const ray = new T.Raycaster();
  ray.ray.direction.set(0, 0, -side);
  for (let k = -1; k < 16; k++) {
    const a = (k * Math.PI) / 8,
      r = k < 0 ? 0 : k % 2 ? 0.016 : k % 4 ? 0.032 : 0.052;
    ray.ray.origin.set(-0.273 + r * Math.cos(a), 0.135 + r * Math.sin(a), side);
    const hit = ray.intersectObject(fabric, false)[0].point;
    v.push(hit.x, hit.y, hit.z + side * 0.003);
    shade.push(k < 0 ? 1 : 0.83);
    if (k >= 0) {
      const next = 1 + ((k + 1) % 16);
      if (side > 0) idx.push(0, k + 1, next);
      else idx.push(0, next, k + 1);
    }
  }
  return surface(v, idx, shade);
}
