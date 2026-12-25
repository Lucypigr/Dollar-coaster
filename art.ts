import { bindLOD, simplify } from "./lod.ts";
import { enamel } from "./sign.ts";
import { finish, surfaces } from "./finishes.ts";
import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { rail, types, type Building } from "./sim.ts";
const V = T.Vector3,
  tau = 2 * Math.PI,
  cream = 0xffe9ba,
  navy = 0x174658,
  coral = 0xe95239,
  gold = 0xffb232,
  mint = 0x22aa9d,
  blue = 0x295ca8,
  plum = 0x982d58;
const palette = [coral, gold, mint, blue, plum];
export const group = (o, x = 0, y = 0, z = 0) => {
  let g = new T.Group();
  g.position.set(x, y, z);
  o.add(g);
  return g;
};
const glazing = new T.MeshStandardMaterial({
  color: 0x83daed,
  transparent: true,
  opacity: 0.18,
  roughness: 0.15,
  metalness: 0.23,
  side: T.DoubleSide,
  depthWrite: false,
});
const materials = new Map(),
  unit = new T.BoxGeometry(),
  sphere = new T.SphereGeometry(1, 10, 7);
export const solid = surfaces();
export function mesh(g, geo, c, x = 0, y = 0, z = 0) {
  if (!materials.has(c))
    materials.set(c, new T.MeshStandardMaterial({ color: c, roughness: 0.6 }));
  let m = new T.Mesh(geo, materials.get(c));
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  g.add(m);
  return m;
}
export function box(g, c, x, y, z, w, h, d) {
  let m = mesh(g, unit, c, x, y, z);
  m.scale.set(w, h, d);
  return m;
}
export function ball(g, c, x, y, z, w, h = w, d = w) {
  let m = mesh(g, sphere, c, x, y, z);
  m.scale.set(w, h, d);
  return m;
}
export function drum(g, c, x, y, z, r, h, top = r, n = 32) {
  return mesh(g, new T.CylinderGeometry(top, r, h, n), c, x, y, z);
}
function bar(g, c, a, b, r = 0.09) {
  const p = new V(...a),
    q = new V(...b),
    d = q.clone().sub(p),
    m = drum(g, c, 0, 0, 0, r, d.length(), r, 8);
  m.position.lerpVectors(p, q, 0.5);
  m.quaternion.setFromUnitVectors(new V(0, 1, 0), d.normalize());
  return m;
}
function ring(g, c, r, y, w = 0.09, z = 0) {
  return mesh(g, new T.TorusGeometry(r, w, 6, 64), c, 0, y, z);
}
function combine(parts: any[], far: boolean) {
  const meshes = [];
  for (const m of parts) {
    if (far && m.userData.nearOnly) continue;
    const original = far ? simplify(m.geometry) : m.geometry;
    const a = original.clone();
    if (!a.index)
      a.setIndex(
        Array.from({ length: a.attributes.position.count }, (_, i) => i),
      );
    a.applyMatrix4(m.matrix);
    a.deleteAttribute("uv");
    const n = a.attributes.position.count;
    const values = finish(m.material.color.getHex());
    const params = new Uint8Array(n * 3),
      colors = new Float32Array(n * 3);
    for (let i = 0; i < n * 3; i += 3) {
      params[i] = Math.round(values[0] * 255);
      params[i + 1] = Math.round(values[1] * 255);
      params[i + 2] = values[2] * 85;
      m.material.color.toArray(colors, i);
    }
    a.setAttribute("finish", new T.BufferAttribute(params, 3, true));
    a.setAttribute("color", new T.BufferAttribute(colors, 3));
    meshes.push(a);
  }
  return mergeGeometries(meshes);
}
export function batch(g, levels = false) {
  const parts = g.children.filter((m) => m.isMesh && !m.userData.keep);
  if (!parts.length) return;
  for (const m of parts) {
    m.updateMatrix();
    g.remove(m);
  }
  const geo = combine(parts, false);
  if (levels && geo.index.count > 900)
    geo.userData.detail = combine(parts, true);
  const m = new T.Mesh(geo, solid);
  m.castShadow = m.receiveShadow = true;
  m.userData.keep = true;
  g.add(m);
}
// Ring profiles sweep a common axis. Cloth falls in a catenary between ribs.
function canopy(g, y, r, c) {
  const profile = [
    [0.05, 0.23],
    [0.17, 0.186],
    [0.32, 0.087],
    [0.61, -0.095],
    [0.84, -0.169],
    [1, -0.18],
    [0.99, -0.245],
  ];
  for (let i = 0; i < 16; i++) {
    const verts = [],
      indices = [];
    for (let row = 0; row < profile.length; row++) {
      const [rad, h] = profile[row];
      for (let j = 0; j <= 6; j++) {
        const a = (tau * (i + j / 6)) / 16;
        const dip =
          Math.sin((j * Math.PI) / 6) * rad * (row === 6 ? 0.068 : 0.018);
        verts.push(
          r * rad * Math.sin(a),
          y + r * (h - dip),
          r * rad * Math.cos(a),
        );
        if (row && j) {
          let v = verts.length / 3 - 1;
          indices.push(v - 8, v - 7, v, v - 8, v, v - 1);
        }
      }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(verts, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    const back = geo.clone(),
      idx = back.index;
    for (let j = 0; j < idx.count; j += 3) {
      const first = idx.getX(j);
      idx.setX(j, idx.getX(j + 1));
      idx.setX(j + 1, first);
    }
    back.computeVertexNormals();
    for (const side of [geo, back]) mesh(g, side, i % 2 ? cream : c);
    let a = (i * tau) / 16;
    const pt = (rad, h) => [
      r * Math.sin(a) * rad,
      y + r * h,
      r * Math.cos(a) * rad,
    ];
    bar(g, gold, pt(0.12, -0.01), pt(0.96, -0.19), 0.042);
    ball(g, gold, ...(pt(0.99, -0.25) as [number, number, number]), 0.074);
  }
  ring(g, gold, r * 0.98, y - r * 0.192, 0.058).rotation.x = Math.PI / 2;
  drum(g, gold, 0, y + r * 0.25, 0, r * 0.125, r * 0.135, 0.05);
  ball(g, gold, 0, y + r * 0.345, 0, 0.156);
}
function lathe(g, c, x, y, z, points) {
  return mesh(
    g,
    new T.LatheGeometry(
      points.map(([r, h]) => new T.Vector2(r, h)),
      24,
    ),
    c,
    x,
    y,
    z,
  );
}
// Each corner belongs to two fence sections. Only the clockwise section
// builds its mast, so a single ribbon runs out from each finial.
function burgee(edge: T.Group, r: number, color: number) {
  const base = r - 1;
  drum(edge, navy, base, 2.1, base, 0.065, 3.9, 0.045, 9);
  drum(edge, gold, base, 4.08, base, 0.112, 0.17, 0.068, 9);
  mesh(edge, new T.OctahedronGeometry(0.124), gold, base, 4.24, base).scale.y =
    1.32;
  for (const y of [3.27, 3.91])
    drum(edge, gold, base, y, base, 0.076, 0.043, 0.076, 9);
  // Parametric swallowtail. Both faces follow the same eased fold profile.
  const point = (u: number, v: number, bias = 0) => {
    const notch = Math.max(0, 1 - Math.abs(v)) * Math.pow(u, 4);
    const x = 1.39 * u - 0.33 * notch;
    return new V(
      base - x,
      3.59 + 0.324 * v - 0.109 * u + 0.048 * Math.sin(x * 5) * u,
      base + 0.126 * Math.sin(x * 6.6) * Math.min(1, x * 4) + bias,
    );
  };
  function strip(lo: number, hi: number, tint: number) {
    const coordinates = [],
      indices = [];
    for (let j = 0; j < 2; j++) {
      for (let i = 0; i <= 14; i++) {
        const v = coordinates.length / 3;
        for (const y of [lo, hi])
          coordinates.push(...point(i / 14, y, (j ? 1 : -1) * 0.005).toArray());
        if (i)
          indices.push(
            ...(j
              ? [v - 2, v - 1, v, v, v - 1, v + 1]
              : [v, v - 1, v - 2, v + 1, v - 1, v]),
          );
      }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(coordinates, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    mesh(edge, geo, tint);
  }
  strip(-1, -0.905, cream);
  strip(-0.905, -0.84, gold);
  strip(-0.84, 0, color);
  strip(0, 0.84, color);
  strip(0.84, 0.905, gold);
  strip(0.905, 1, cream);
  for (const side of [-1, 1]) {
    const vertices = [];
    for (let j = 0; j < 16; j++) {
      const tip = (n: number) => {
        const a = (n * tau) / 16,
          rad = n % 2 ? 0.077 : n % 4 ? 0.134 : 0.226;
        return point(
          0.33 + (rad * Math.sin(a)) / 1.39,
          (rad * Math.cos(a)) / 0.324,
          side * 0.023,
        );
      };
      const center = point(0.33, 0, side * 0.023);
      for (const p of [center, tip(j), tip(j + side)])
        vertices.push(...p.toArray());
    }
    const emblem = new T.BufferGeometry();
    emblem.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
    emblem.computeVertexNormals();
    mesh(edge, emblem, cream);
  }
}

function railPost(g, x, z) {
  lathe(g, navy, x, 0.2, z, [
    [0.12, 0],
    [0.12, 0.15],
    [0.07, 0.23],
    [0.055, 0.83],
    [0.1, 0.88],
    [0.1, 0.93],
    [0.045, 1],
  ]);
  drum(g, gold, x, 1.16, z, 0.085, 0.06, 0.08, 10);
}
function seat(g, c, x, y, z) {
  const shell = new T.Shape();
  shell.moveTo(-0.43, -0.11);
  shell.lineTo(0.35, -0.11);
  shell.quadraticCurveTo(0.48, -0.04, 0.38, 0.09);
  shell.lineTo(-0.17, 0.09);
  shell.quadraticCurveTo(-0.3, 0.09, -0.3, 0.28);
  shell.lineTo(-0.34, 0.72);
  shell.quadraticCurveTo(-0.37, 0.85, -0.49, 0.75);
  shell.lineTo(-0.43, -0.11);
  const geo = new T.ExtrudeGeometry(shell, {
    depth: 0.7,
    bevelThickness: 0.035,
    bevelSize: 0.026,
    bevelSegments: 1,
    curveSegments: 3,
  })
    .translate(0, 0, -0.35)
    .rotateY(-Math.PI / 2);
  mesh(g, geo, c, x, y, z);
  for (let d of [-1, 1]) {
    bar(
      g,
      0xa9babb,
      [x + d * 0.38, y + 0.14, z - 0.27],
      [x + d * 0.38, y + 0.4, z + 0.34],
      0.037,
    );
  }

  for (let i of [-1, 1])
    box(g, navy, x + i * 0.41, y + 0.2, z, 0.09, 0.35, 0.82);
  bar(
    g,
    gold,
    [x - 0.42, y + 0.4, z + 0.34],
    [x + 0.42, y + 0.4, z + 0.34],
    0.05,
  );
}
export function model(b: Building) {
  let root = new T.Group(),
    g = group(root, 0, b.h),
    k = b.k,
    r = types[k][1] * 2,
    c = palette[(k + 2) % 5];
  root.position.set(b.x, 0, b.z);
  root.rotation.y = b.a;
  let seats: T.Group[] = [],
    tick = (t: number) => {},
    duration = b.cycle;
  const eye = (o, x, y, z, angle = Math.PI) => {
    let e = group(o, x, y, z);
    e.rotation.y = angle;
    seats.push(e);
  };
  if (k > 0 && k < 10) {
    box(g, navy, 0, -b.h / 2 + 0.06, 0, 2 * r - 0.25, b.h + 0.24, 2 * r - 0.25);
    box(
      g,
      k === 1 ? 0x68a853 : 0xe5b58d,
      0,
      0.19,
      0,
      2 * r - 0.4,
      0.1,
      2 * r - 0.4,
    );
    if (k <= 6) {
      if (k === 1) {
        drum(g, cream, 0, 0.27, 0, 12, 0.2, 12, 64);
        drum(g, 0x15a7b0, 0, 0.38, 0, 11.7, 0.1, 11.7, 64);
        for (let i = 0; i < 14; i++) {
          let a = (i * tau) / 14;
          drum(
            g,
            0x6dab5a,
            Math.sin(a) * 7,
            0.56,
            Math.cos(a) * 7,
            1,
            0.25,
            0.94,
            9,
          );
          ball(
            g,
            i % 2 ? plum : cream,
            Math.sin(a) * 7,
            0.84,
            Math.cos(a) * 7,
            0.57,
            0.48,
            0.57,
          );
        }
        for (let i = 0; i < 5; i++)
          drum(
            g,
            i % 2 ? gold : cream,
            0,
            0.76 + i * 0.72,
            0,
            3 - i * 0.54,
            0.7,
            0.83,
          );
        for (let i = 0; i < 12; i++) {
          let a = (i * tau) / 12;
          let water = new T.QuadraticBezierCurve3(
            new V(0, 3.7, 0),
            new V(3 * Math.sin(a), 6, 3 * Math.cos(a)),
            new V(5 * Math.sin(a), 0.5, 5 * Math.cos(a)),
          );
          mesh(g, new T.TubeGeometry(water, 16, 0.09, 5), 0xc6ffff);
        }
      } else {
        drum(g, cream, 0, 0.25, 0, r * 0.95, 0.04, r * 0.95, 64);
        drum(
          g,
          k === 6 ? 0x319799 : 0xca7951,
          0,
          0.28,
          0,
          r * 0.86,
          0.035,
          r * 0.86,
          64,
        );
        for (let f of [0.82, 0.77, 0.44])
          ring(g, gold, r * f, 0.31, 0.05).rotation.x = Math.PI / 2;
      }
      for (let i = 0; i < 4; i++) {
        let edge = group(g);
        edge.rotation.y = (i * Math.PI) / 2;
        for (let d of [-1, 1]) {
          const opening = i === 0 && d * b.exitOffset > 0 ? 5.38 : 2.1;
          let length = r - opening;
          let mid = d * (opening + length / 2 - 0.13);
          box(edge, 0x814729, mid, 0.32, r - 0.45, length, 0.29, 0.26);
          for (let y of [0.53, 1.075])
            box(
              edge,
              y < 1 ? navy : gold,
              mid,
              y,
              r - 0.45,
              length,
              0.065,
              0.085,
            );
          for (let j = 0; j < length; j += 0.36) {
            const x = d * (opening + j);
            box(edge, navy, x, 0.79, r - 0.45, 0.035, 0.6, 0.035);
          }
          for (let j = 0; j < length; j += 2.16)
            railPost(edge, d * (opening + j), r - 0.45);
          if (d === 1) burgee(edge, r, i % 2 ? coral : mint);
        }
        batch(edge, true);
      }
    }
    if (k <= 6) {
      const label = [
        "",
        "SKYLINE",
        "AURORA",
        "LAUREL",
        "ZENITH",
        "TIDAL",
        "CORSAIR",
      ][k];
      enamel(g, label, 0, 3.04, r - 0.13, 3.56);
      for (const side of [-1, 1]) {
        const x = side * 1.64;
        drum(g, navy, x, 1.77, r - 0.31, 0.085, 3.1);
        drum(g, gold, x, 2.55, r - 0.31, 0.136, 0.13);
        bar(g, gold, [x, 2.21, r - 0.31], [x * 0.61, 2.89, r - 0.31], 0.046);
      }
      box(g, navy, 0, 3.04, r - 0.29, 3.64, 0.68, 0.25);
      box(g, gold, 0, 3.41, r - 0.29, 3.83, 0.065, 0.49);
      for (const exit of [false, true]) {
        const x = exit ? b.exitOffset || 0.71 : -0.71;
        const paint = exit ? blue : mint;
        const dir = exit ? 1 : -1;
        box(g, paint, x, 0.323, r - 1, 1.22, 0.03, 1.94);
        box(g, cream, x, 0.35, r - 1, 0.14, 0.022, 1.16);
        for (const side of [-1, 1])
          box(
            g,
            cream,
            x + side * 0.17,
            0.35,
            r - 1 + dir * 0.39,
            0.13,
            0.027,
            0.57,
          ).rotation.y = -dir * side * 0.8;
        if (exit && b.exitOffset) {
          for (const side of [-1, 1]) {
            for (const z of [r - 1.84, r - 0.16]) {
              drum(g, navy, x + side * 0.75, 0.59, z, 0.047, 0.82, 0.047, 8);
              drum(
                g,
                0xa9babb,
                x + side * 0.75,
                0.245,
                z,
                0.105,
                0.075,
                0.105,
                8,
              );
            }
            bar(
              g,
              blue,
              [x + side * 0.75, 1, r - 1.9],
              [x + side * 0.75, 1, r],
              0.06,
            );
          }
          if (b.h)
            box(g, cream, x, -b.h / 2, r, 1.6, 0.15, 2).rotation.x = Math.atan(
              b.h / 2,
            );
        }
      }
    }
    for (let i of [-1, 0, 1]) {
      bar(g, cream, [i * 1.4, 1.07, r - 2], [i * 1.4, 1.07, r], 0.06);
      for (let j = 0; j < 3; j++)
        drum(
          g,
          i === 1 ? mint : gold,
          i * 1.4,
          0.63,
          r - j,
          0.068,
          0.92,
          0.068,
          8,
        );
    }
    if (b.h)
      box(g, cream, 0, -b.h / 2, r, 3, 0.15, 2).rotation.x = Math.atan(b.h / 2);
  }
  if (!k) {
    box(g, 0xffd6a2, 0, 0.047, 0, 4, 0.094, 4);
  }
  if (k === 1) {
    const track = rail(b.points, b.bend);
    duration = track.time;
    const pose = (u) => {
      let p = track.curve.getPointAt(u),
        d = track.curve.getTangentAt(u),
        side = new V(d.z, 0, -d.x).normalize();
      return { p, d, side };
    };
    for (let side of [-1, 1]) {
      let pts = Array.from({ length: 180 }, (_, i) => {
        let q = pose(i / 180);
        return q.p.addScaledVector(q.side, 0.65 * side);
      });
      mesh(
        g,
        new T.TubeGeometry(
          new T.CatmullRomCurve3(pts, true),
          260,
          0.125,
          8,
          true,
        ),
        coral,
      );
    }
    mesh(
      g,
      new T.TubeGeometry(track.curve, 260, 0.21, 8, true),
      navy,
      0,
      -0.34,
    );
    for (let i = 0; i < 100; i++) {
      let { p, d } = pose(i / 100);
      box(g, cream, p.x, p.y - 0.14, p.z, 1.7, 0.18, 0.22).lookAt(
        p.clone().add(d),
      );
      if (i % 5 === 0) {
        drum(g, mint, p.x, p.y / 2, p.z, 0.19, p.y - 0.25, 0.15, 10);
        drum(g, cream, p.x, 0.39, p.z, 0.45, 0.5);
        drum(g, 0xa9babb, p.x, p.y - 0.52, p.z, 0.245, 0.26);
        drum(g, navy, p.x, 0.66, p.z, 0.34, 0.07, 0.34, 12);
        const side = new V(d.z, 0, -d.x).normalize();
        for (const sign of [-1, 1]) {
          const shoulder = p.clone().addScaledVector(side, 0.64 * sign);
          bar(
            g,
            navy,
            [p.x, p.y - 0.98, p.z],
            [shoulder.x, p.y - 0.16, shoulder.z],
            0.069,
          );
        }
      }
    }
    box(g, cream, 0, 1, 18.5, 14, 2, 2.5);
    for (let j = 0; j < 9; j++) {
      const height = 1.98 - j * 0.19;
      box(
        g,
        j % 2 ? 0xc58652 : 0xdc9d61,
        0,
        height / 2,
        19.82 + j * 0.186,
        11,
        height,
        0.2,
      );
    }
    for (let i of [-6, 0, 6]) drum(g, coral, i, 3.5, 19, 0.13, 3.4);
    for (let i of [-1, 1])
      box(g, mint, 0, 5.45, 17 + i * 1.45, 15, 0.24, 3.2).rotation.x = i * 0.26;
    enamel(g, "SKYLINE   •   01", 0, 5.01, 20.08, 5);
    for (let i = -7; i <= 7; i++) {
      bar(g, gold, [i, 5.92, 17], [i, 5.1, 19.99], 0.045);
      bar(g, navy, [i, 5.04, 14.08], [i, 5.04, 19.93], 0.062);
    }
    for (let j = 0; j < 4; j++) {
      let car = group(g);
      box(car, coral, 0, 0.38, 0, 1.98, 0.5, 2.1);
      ball(car, gold, 0, 0.54, 0.92, 0.97, 0.38, 0.32);
      for (let x of [-0.46, 0.46]) {
        seat(car, navy, x, 0.77, 0);
        eye(car, x, 1.84, 0);
      }
      for (let x of [-0.65, 0.65])
        for (let z of [-0.73, 0.73])
          drum(car, navy, x, 0.23, z, 0.22, 0.22).rotation.z = Math.PI / 2;
      batch(car, true);
      let prev = tick;
      tick = (t) => {
        prev(t);
        let { p, d } = pose(
          (track.at(t) +
            1 -
            (j * 2.48) / track.curve.getLength() +
            track.start) %
            1,
        );
        car.position.copy(p);
        car.quaternion.setFromUnitVectors(new V(0, 0, 1), d);
        car.rotation.set(-Math.asin(d.y), Math.atan2(d.x, d.z), 0, "YXZ");
      };
    }
  }
  if (k === 2) {
    let hub = group(g, 0, 13);
    for (let z of [-2, 2]) {
      for (let x of [-6, 6]) bar(g, navy, [x, 0, z * 1.7], [0, 13, z], 0.38);
      // Both truss rings sit behind the cantilevered gondolas.
      const rim = -0.93 + z * 0.16;
      ring(hub, coral, 10, 0, 0.22, rim);
      ring(hub, gold, 9, 0, 0.1, rim);
      for (let j = 0; j < 16; j++) {
        let a = (j * tau) / 16;
        bar(
          hub,
          cream,
          [0, 0, rim],
          [10 * Math.cos(a), 10 * Math.sin(a), rim],
          0.085,
        );
        bar(
          hub,
          cream,
          [9 * Math.cos(a + 0.39), 9 * Math.sin(a + 0.39), rim],
          [10 * Math.cos(a), 10 * Math.sin(a), rim],
          0.07,
        );
      }
    }
    drum(hub, mint, 0, 0, 0, 1.5, 4.8).rotation.x = Math.PI / 2;
    for (const z of [-2.46, 2.46]) {
      ring(hub, gold, 1.34, 0, 0.115, z);
      for (let n = 0; n < 12; n++) {
        const a = (tau * n) / 12;
        bar(
          hub,
          cream,
          [0.46 * Math.cos(a), 0.46 * Math.sin(a), z],
          [1.26 * Math.cos(a + 0.2), 1.26 * Math.sin(a + 0.2), z],
          0.093,
        );
      }
      ball(hub, gold, 0, 0, z, 0.58, 0.58, 0.25);
    }
    for (let x of [-6, 6])
      for (let z of [-3.4, 3.4])
        lathe(g, cream, x, 0.22, z, [
          [0.96, 0],
          [0.96, 0.25],
          [0.73, 0.3],
          [0.63, 0.83],
          [0.48, 0.91],
        ]);

    box(g, navy, 0, 0.39, 2.25, 5, 0.58, 2.1);
    for (let j = 0; j < 4; j++)
      box(g, cream, 0, 0.6 - 0.09 * j, 3.5 + j * 0.38, 5, 0.16, 0.42);
    // The transforms retain seat anchors for the ride camera. Render the
    // repeated opaque cabins by paint colour and share one window mesh.
    const pods: T.Group[] = [];
    const shells: T.InstancedMesh[] = [];
    const windows = new T.InstancedMesh(
      new T.CylinderGeometry(0.97, 0.98, 1.04, 24, 1, true).translate(
        0,
        -0.96,
        0,
      ),
      glazing,
      16,
    );
    function addInstances(m: T.InstancedMesh) {
      m.userData.keep = true;
      m.instanceMatrix.setUsage(T.DynamicDrawUsage);
      m.boundingSphere = new T.Sphere(new V(), 13);
      hub.add(m);
    }
    addInstances(windows);
    for (let i = 0; i < 16; i++) {
      let a = (i * tau) / 16 - Math.PI / 2,
        p = group(hub, 10 * Math.cos(a), 10 * Math.sin(a), 0.84);
      pods.push(p);
      bar(
        hub,
        gold,
        [p.position.x, p.position.y, -1.39],
        [p.position.x, p.position.y, 1.03],
      );
      if (i < palette.length) {
        lathe(p, palette[i % 5], 0, 0, 0, [
          [0, -2.35],
          [0.72, -2.35],
          [0.99, -2.22],
          [1.07, -1.59],
          [1.02, -1.48],
          [0.95, -1.49],
          [0.92, -2.22],
          [0, -2.22],
        ]);
        ring(p, cream, 1.075, -1.71, 0.037).rotation.x = Math.PI / 2;
        ring(p, navy, 1.065, -0.455, 0.051).rotation.x = Math.PI / 2;
        drum(p, palette[i % 5], 0, -0.29, 0, 1.16, 0.38, 0.26);
        for (let x of [-0.72, 0.72])
          for (let z of [-0.63, 0.63])
            bar(p, cream, [x, -1.9, z], [x, -0.39, z], 0.052);
        ring(p, gold, 1.04, -1.49).rotation.x = Math.PI / 2;
        seat(p, navy, 0, -1.74, 0);
        batch(p, true);
        const body = p.children[0] as T.Mesh;
        const shell = new T.InstancedMesh(
          body.geometry,
          solid,
          Math.ceil((16 - i) / palette.length),
        );
        shell.castShadow = shell.receiveShadow = true;
        addInstances(shell);
        shells.push(shell);
        p.remove(body);
      }
      eye(p, 0, -0.83, 0);
    }
    batch(hub, true);
    tick = (t) => {
      const a = (t * tau) / duration;
      // Slow each cabin as it passes the boarding platform.
      hub.rotation.z = a - (0.88 * Math.sin(a * 16)) / 16;
      pods.forEach((p, i) => {
        p.rotation.z = -hub.rotation.z;
        p.updateMatrix();
        windows.setMatrixAt(i, p.matrix);
        shells[i % palette.length].setMatrixAt(
          Math.floor(i / palette.length),
          p.matrix,
        );
      });
      windows.instanceMatrix.needsUpdate = true;
      for (const m of shells) m.instanceMatrix.needsUpdate = true;
    };
  }
  if (k === 3 || k === 5) {
    const h = k === 3 ? 5 : 9,
      n = types[k][4],
      rot = group(g);
    drum(g, coral, 0, h / 2, 0, 1.12, h, 0.75);
    canopy(rot, h, k === 3 ? 5 : 4.3, k === 3 ? coral : mint);
    drum(rot, gold, 0, 0.48, 0, k === 3 ? 5 : 2, 0.42);
    drum(rot, cream, 0, 0.71, 0, k === 3 ? 4.8 : 1.85, 0.09);
    for (const y of [0.84, h - 0.95])
      lathe(g, gold, 0, y, 0, [
        [1.28, 0],
        [1.31, 0.12],
        [1.09, 0.23],
        [1.05, 0.32],
      ]);
    for (let j = 0; j < 12; j++) {
      const a = (j * tau) / 12;
      bar(
        g,
        cream,
        [1.1 * Math.cos(a), 1, 1.1 * Math.sin(a)],
        [0.86 * Math.cos(a), h - 0.68, 0.86 * Math.sin(a)],
        0.094,
      );
      bar(
        rot,
        navy,
        [0, h - 0.56, 0],
        [3.55 * Math.sin(a), h - 0.82, 3.55 * Math.cos(a)],
        0.11,
      );
    }
    let arms = [];
    for (let i = 0; i < n; i++) {
      let a = (i * tau) / n,
        o = group(rot);
      o.rotation.y = a;
      let p = group(o, 0, h - 0.83, 3.5);
      arms.push(p);
      if (k === 3) {
        drum(o, gold, 0, 2.5, 3.5, 0.065, 4);
        ball(p, cream, 0, 0, 0, 0.84, 0.41, 0.32);
        ball(p, coral, 0, 0.29, 0, 0.44, 0.17, 0.33);
        ball(p, cream, 0.61, 0.4, 0, 0.24, 0.58, 0.23).rotation.z = 0.34;
        ball(p, cream, 0.87, 0.79, 0, 0.4, 0.22, 0.21);
        for (const side of [-1, 1]) {
          ball(p, navy, 0.92, 0.87, side * 0.2, 0.045);
          drum(
            p,
            cream,
            0.69,
            1.03,
            side * 0.115,
            0.076,
            0.28,
            0.012,
            8,
          ).rotation.z = 0.29;
          bar(
            p,
            0x814729,
            [0.88, 0.64, side * 0.19],
            [0.38, 0.32, side * 0.28],
            0.033,
          );
          bar(
            p,
            gold,
            [-0.03, 0.31, side * 0.31],
            [-0.03, -0.21, side * 0.32],
            0.025,
          );
        }
        const mane = new T.CatmullRomCurve3([
          new V(0.28, 0.2, 0),
          new V(0.38, 0.65, 0),
          new V(0.51, 0.89, 0),
          new V(0.74, 0.97, 0),
        ]);
        mesh(p, new T.TubeGeometry(mane, 9, 0.148, 7), 0x814729);
        ball(p, coral, -0.86, -0.18, 0, 0.15, 0.45, 0.14).rotation.z = -0.45;
        for (let x of [-0.5, 0.5])
          for (let z of [-0.18, 0.18]) {
            let dx = x > 0 ? 0.28 : -0.19;
            bar(p, cream, [x, -0.14, z], [x + dx, -0.46, z], 0.115);
            bar(p, cream, [x + dx, -0.46, z], [x + dx - 0.11, -0.73, z], 0.071);
            ball(p, navy, x + dx - 0.07, -0.74, z, 0.13, 0.081, 0.089);
          }
        eye(p, 0, 1.39, 0, -Math.PI / 2);
      } else {
        for (let z of [-0.38, 0.38]) bar(p, navy, [0, 0, z], [0, -6, z], 0.036);
        let chair = group(p, 0, -6);
        chair.rotation.y = Math.PI / 2;
        seat(chair, palette[i % 5], 0, 0, 0);
        batch(chair, true);
        eye(chair, 0, 1.04, 0);
      }
      batch(o, true);
      batch(p, true);
    }
    batch(rot, true);
    tick = (t) => {
      let a = (t * tau) / duration;
      rot.rotation.y = 3 * (a - Math.sin(a));
      arms.forEach((p, i) => {
        if (k === 3) p.position.y = 1.92 + 0.28 * Math.sin(6 * a + i);
        else p.rotation.x = -0.44 * (1 - Math.cos(a));
      });
    };
  }
  if (k === 4) {
    for (let x of [-1, 1])
      for (let z of [-1, 1]) {
        bar(g, coral, [x, 0, z], [x, 31, z], 0.21);
        for (let i = 0; i < 30; i += 3)
          bar(g, cream, [x, i, z], [-x, i + 3, z], 0.1);
      }
    for (let j = 0; j < 10; j++)
      for (let side of [-1, 1]) {
        bar(g, navy, [side, 3 * j, -1], [side, 3 * j + 3, 1], 0.081);
        bar(g, navy, [side, 3 * j, 1], [side, 3 * j + 3, -1], 0.081);
        box(g, 0xa9babb, side * 1.28, j * 3 + 1.5, 0, 0.125, 3, 0.29);
      }
    lathe(g, gold, 0, 30, 0, [
      [1.35, 0],
      [2.21, 0.65],
      [2.21, 1],
      [1.92, 1.26],
      [0.43, 1.8],
    ]);
    ring(g, navy, 2.23, 30.85, 0.12).rotation.x = Math.PI / 2;
    ball(g, coral, 0, 32, 0, 0.68);
    let pad = group(g);
    drum(pad, mint, 0, 0, 0, 2.72, 0.52);
    for (let i = 0; i < 6; i++) {
      let a = group(pad);
      a.rotation.y = (i * tau) / 6;
      seat(a, navy, 0, 0.47, 2);
      eye(a, 0, 1.55, 2);
      batch(a, true);
    }
    batch(pad, true);
    tick = (t) => {
      let u = t / duration;
      pad.position.y =
        1 +
        26 *
          (u < 0.64
            ? 0.5 - 0.5 * Math.cos((Math.PI * u) / 0.64)
            : u < 0.75
              ? 1
              : u < 0.95
                ? 0.5 + 0.5 * Math.cos((Math.PI * (u - 0.75)) / 0.2)
                : 0);
    };
  }
  if (k === 6) {
    // Boarding bridge stays outside the swept hull and meets the deck at rest.
    box(g, 0x9b6036, 0, 2.02, 3.28, 10, 4.04, 1.15);
    for (let j = 0; j < 16; j++) {
      const rise = 4.06 - 0.231 * j;
      box(
        g,
        j % 2 ? 0xd19862 : 0xc8824a,
        0,
        rise / 2,
        4 + j * 0.263,
        10,
        rise,
        0.27,
      );
    }

    for (let d of [-1, 1]) {
      for (let j = 0; j < 16; j += 2) {
        const y = 4.06 - 0.231 * j;
        bar(
          g,
          navy,
          [d * 4.86, y, 4 + j * 0.263],
          [d * 4.86, y + 0.93, 4 + j * 0.263],
          0.045,
        );
      }
      bar(g, gold, [d * 4.86, 1.3, 8.2], [d * 4.86, 5, 4], 0.075);
    }
    let boat = group(g, 0, 11);
    for (let z of [-3, 3])
      for (let x of [-6, 6]) {
        bar(g, mint, [x, 0, z], [0, 11, z], 0.29);
        bar(boat, gold, [x * 0.72, -7, z * 0.61], [0, 0, z], 0.14);
      }
    // Loft the hull from keel to gunwale, rising towards the stem and stern.
    for (let side of [-1, 1]) {
      const at = (i, t) => {
        const u = i / 24 - 1;
        return new V(
          7 * u,
          -9.18 + 2.47 * t + 1.84 * u ** 6,
          side * (0.14 + 2.08 * Math.sin(t * 1.56)) * (1 - u ** 6),
        );
      };
      const vertices = [],
        faces = [];
      for (let i = 0; i <= 48; i++)
        for (let j = 0; j <= 6; j++) {
          const v = vertices.length / 3;
          vertices.push(...at(i, j / 6).toArray());
          if (i && j)
            faces.push(
              ...(side === 1
                ? [v - 8, v - 1, v, v - 8, v, v - 7]
                : [v, v - 1, v - 8, v - 7, v, v - 8]),
            );
        }
      const hull = new T.BufferGeometry();
      hull.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
      hull.setIndex(faces);
      hull.computeVertexNormals();
      mesh(boat, hull, 0x874332);
      for (let t of [0.44, 0.79, 1]) {
        const line = new T.CatmullRomCurve3(
          Array.from({ length: 49 }, (_, i) => at(i, t)),
        );
        mesh(
          boat,
          new T.TubeGeometry(line, 48, t === 1 ? 0.11 : 0.063, 6),
          t === 0.44 ? navy : gold,
        );
      }
      for (let i = 4; i <= 44; i += 4) {
        const v = at(i, 0.64);
        ring(boat, gold, 0.174, v.y, 0.043, v.z).position.x = v.x;
        ball(boat, navy, v.x, v.y, v.z, 0.172, 0.172, 0.055);
      }
    }
    box(boat, cream, 0, -7, 0, 11, 0.24, 3.7);
    for (let i = -3; i <= 3; i++)
      for (let z of [-0.75, 0.75]) {
        let o = group(boat, 1.36 * i, -6.7, z);
        o.rotation.y = i > 0 ? -Math.PI / 2 : Math.PI / 2;
        seat(o, coral, 0, 0, 0);
        eye(o, 0, 1, 0);
        batch(o, true);
      }
    batch(boat, true);
    tick = (t) =>
      (boat.rotation.z =
        1.08 *
        Math.sin((t * tau * 5) / duration) *
        Math.sin((Math.PI * t) / duration));
  }
  if (k === 7 || k === 8) {
    box(g, k === 7 ? coral : mint, 0, 1.68, -0.3, 3.35, 3, 2.9);
    box(g, navy, 0, 1.88, 1.17, 2.8, 1.6, 0.07);
    for (let i = -3; i <= 3; i++)
      box(
        g,
        i % 2 ? cream : gold,
        i * 0.52,
        2.9,
        1.36,
        0.52,
        0.16,
        1.1,
      ).rotation.x = 0.3;
    for (const side of [-1, 1]) {
      for (const z of [-1.71, 1.14]) {
        box(g, cream, 1.61 * side, 1.76, z, 0.26, 3.19, 0.27);
        box(g, navy, 1.61 * side, 0.6, z, 0.3, 0.74, 0.31);
      }
      for (let i = 0; i < 10; i++)
        box(g, cream, side * 1.68, 0.98 + i * 0.2, -0.28, 0.035, 0.034, 2.65);
    }
    box(g, navy, 0, 2.91, 1.949, 2.54, 0.466, 0.044);
    for (const x of [-1.12, 1.12])
      bar(g, gold, [x, 2.74, 1.92], [x, 2.51, 1.21], 0.038);
    box(g, cream, 0, 3.19, -0.29, 3.69, 0.22, 3.32);
    box(g, navy, 0, 3.35, -0.29, 3.83, 0.13, 3.45);
    enamel(g, k === 7 ? "G E L A T O" : "W C", 0, 2.91, 1.977, 2.47);
    if (k === 7) {
      box(g, cream, 0, 1, 1.42, 3.2, 0.19, 0.74);
      for (let j = 0; j < 6; j++) {
        drum(g, cream, j * 0.42 - 1.07, 1.25, 1.37, 0.118, 0.31, 0.16, 10);
        ball(g, palette[j % 5], j * 0.42 - 1.07, 1.4, 1.37, 0.156);
      }
    }
    canopy(g, 3.53, 1.86, k === 7 ? plum : blue);
    if (k === 7) {
      drum(g, gold, 0, 4.6, 0, 0.06, 0.98, 0.45);
      ball(g, 0xff86a6, 0, 5.18, 0, 0.55);
    } else
      for (let x of [-0.64, 0.64])
        box(g, cream, x, 1.46, 1.23, 0.96, 2.42, 0.08);
  }
  if (k === 9) {
    for (let x of [-1, 1]) box(g, navy, x, 0.28, 0, 0.15, 0.56, 0.76);
    for (const x of [-1, 1]) {
      bar(g, navy, [x, 0.35, -0.28], [x, 1.3, -0.56], 0.046);
      bar(g, navy, [x, 0.58, 0.25], [x, 0.89, 0.21], 0.039);
      bar(g, navy, [x, 0.89, 0.21], [x, 0.94, -0.43], 0.044);
    }
    for (let i = 0; i < 4; i++) {
      box(g, 0x944c24, 0, 0.59, i * 0.2 - 0.3, 2.65, 0.11, 0.175);
      box(g, 0xb45b30, 0, 0.68 + i * 0.18, -0.4, 2.65, 0.155, 0.1);
    }
  }
  if (k === 10) {
    lathe(g, navy, 0, 0, 0, [
      [0.44, 0],
      [0.49, 0.07],
      [0.42, 0.22],
      [0.42, 1.07],
      [0.48, 1.14],
      [0.47, 1.21],
    ]);
    for (let j = 0; j < 16; j++) {
      const angle = (j * tau) / 16;
      box(
        g,
        0x814729,
        0.438 * Math.sin(angle),
        0.634,
        0.438 * Math.cos(angle),
        0.131,
        0.951,
        0.055,
      ).rotation.y = angle;
    }
    drum(g, mint, 0, 1.22, 0, 0.53, 0.18);
    drum(g, navy, 0, 1.32, 0, 0.28, 0.05);
  }
  if (k === 11) {
    drum(g, 0x653422, 0, 1.85, 0, 0.245, 3.7, 0.11, 11);
    for (let i = 0; i < 10; i++) {
      const a = i * 2.4,
        t = i / 10,
        x = Math.sin(a),
        z = Math.cos(a);
      bar(
        g,
        0x653422,
        [0, 1.5 + t * 1.9, 0],
        [x * (1 - t * 0.6), 2.55 + t * 1.94, z * (1 - t * 0.6)],
        0.095 - t * 0.045,
      );
      if (i < 6)
        bar(g, 0x653422, [0, 0.48, 0], [x * 0.57, 0.05, z * 0.57], 0.104);
    }
  }
  if (k === 12) {
    lathe(g, navy, 0, 0, 0, [
      [0.35, 0],
      [0.35, 0.16],
      [0.29, 0.22],
      [0.23, 0.61],
      [0.17, 0.72],
      [0.13, 0.86],
      [0.083, 3.33],
      [0.22, 3.56],
    ]);
    for (let y of [0.22, 0.82, 3.47])
      drum(g, gold, 0, y, 0, y === 0.22 ? 0.3 : 0.18, 0.064);
    for (let i = 0; i < 6; i++) {
      let a = (i * tau) / 6;
      bar(
        g,
        navy,
        [0.36 * Math.sin(a), 3.74, 0.36 * Math.cos(a)],
        [0.46 * Math.sin(a), 4.69, 0.46 * Math.cos(a)],
        0.029,
      );
    }
    drum(g, gold, 0, 3.7, 0, 0.35, 0.38, 0.49);
    ball(g, cream, 0, 4.2, 0, 0.43, 0.66, 0.43);
    drum(g, navy, 0, 4.86, 0, 0.54, 0.47, 0.04);
  }
  if (k === 13) {
    drum(g, cream, 0, 0.22, 0, 1.61, 0.44);
    drum(g, 0x653422, 0, 0.45, 0, 1.53, 0.06);
    ring(g, 0xc99643, 1.565, 0.45, 0.068).rotation.x = Math.PI / 2;
    for (let i = 0; i < 48; i++) {
      const a = i * 2.4,
        r = Math.sqrt(i) * 0.19,
        x = Math.cos(a) * r,
        z = Math.sin(a) * r,
        y = 1.08 - r * 0.25 + 0.12 * Math.sin(i);
      bar(g, 0x367344, [x, 0.45, z], [x, y, z], 0.017);
      for (let j = 0; j < 5; j++) {
        const t = (j * tau) / 5 + a;
        const leaf = mesh(
          g,
          new T.OctahedronGeometry(1),
          j % 2 ? 0x538936 : 0x246041,
          x + 0.1 * Math.sin(t),
          0.61,
          z + 0.1 * Math.cos(t),
        );
        leaf.userData.nearOnly = j % 2 === 1;
        leaf.rotation.set(-0.56, t, 0, "YXZ");
        leaf.scale.set(0.103, 0.052, 0.266);
        const petal = mesh(
          g,
          new T.OctahedronGeometry(1),
          [cream, coral, plum][i % 3],
          x + 0.081 * Math.sin(t),
          y,
          z + 0.081 * Math.cos(t),
        );
        petal.rotation.set(-0.38, t, 0, "YXZ");
        petal.scale.set(0.079, 0.046, 0.108);
      }
      drum(g, gold, x, y + 0.032, z, 0.061, 0.05, 0.044, 6);
    }
  }
  batch(g, true);
  tick(0);
  return { root, tick, seats, duration, detail: bindLOD(root) };
}
