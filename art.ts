import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { rail, types, Building } from "./sim.ts";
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
export const solid = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.62,
  metalness: 0.14,
});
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
export function batch(g) {
  const parts = [];
  for (let m of [...g.children])
    if (m.isMesh && !m.userData.keep) {
      m.updateMatrix();
      let a = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
      a.applyMatrix4(m.matrix);
      a.deleteAttribute("uv");
      const colors = new Float32Array(a.attributes.position.count * 3);
      for (let i = 0; i < colors.length; i += 3)
        m.material.color.toArray(colors, i);
      a.setAttribute("color", new T.BufferAttribute(colors, 3));
      parts.push(a);
      g.remove(m);
    }
  if (parts.length) {
    let m = new T.Mesh(mergeGeometries(parts), solid);
    m.castShadow = m.receiveShadow = true;
    m.userData.keep = true;
    g.add(m);
  }
}
function canopy(g, y, r, c) {
  for (let i = 0; i < 16; i++) {
    let a = (i * tau) / 16;
    mesh(
      g,
      new T.CylinderGeometry(r * 0.14, r, r * 0.41, 4, 1, false, a, tau / 16),
      i % 2 ? cream : c,
      0,
      y,
      0,
    );
    ball(
      g,
      i % 2 ? cream : c,
      Math.sin(a + tau / 32) * r * 0.96,
      y - r * 0.2,
      Math.cos(a + tau / 32) * r * 0.96,
      r * 0.22,
      0.32,
      r * 0.22,
    );
  }
  drum(g, gold, 0, y + r * 0.29, 0, r * 0.16, r * 0.25, 0.04);
  ball(g, gold, 0, y + r * 0.44, 0, 0.19);
}
function seat(g, c, x, y, z) {
  box(g, c, x, y, z, 0.86, 0.22, 0.85);
  box(g, c, x, y + 0.38, z - 0.38, 0.86, 0.9, 0.16);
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
          box(
            edge,
            0x256c45,
            d * (r / 2 + opening / 2 - 0.2),
            0.56,
            r - 0.45,
            length,
            0.74,
            0.68,
          );
          for (let j = 0; j < length; j += 1.35) {
            let x = d * (opening + 0.1 + j);
            ball(edge, j % 2 ? cream : gold, x, 1, r - 0.45, 0.23, 0.21, 0.22);
          }
          drum(edge, navy, d * (r - 1), 2.1, r - 1, 0.065, 3.9, 0.05, 7);
          ball(edge, gold, d * (r - 1), 4.13, r - 1, 0.155);
          box(
            edge,
            i % 2 ? coral : mint,
            d * (r - 1.52),
            3.56,
            r - 1,
            1,
            0.67,
            0.04,
          );
        }
        batch(edge);
      }
    }
    if (k <= 6) {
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
          for (const side of [-1, 1])
            bar(
              g,
              blue,
              [x + side * 0.75, 1, r - 1.9],
              [x + side * 0.75, 1, r],
              0.06,
            );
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
    box(g, 0xd99a78, 0, 0.04, 0, 4, 0.08, 4);
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++)
        box(
          g,
          (i + j) % 2 ? 0xffd6a2 : 0xf3bf8b,
          i - 1.5,
          0.084,
          j - 1.5,
          0.975,
          0.018,
          0.975,
        );
    box(g, 0xbd6951, 0, 0.1, 0, 0.48, 0.012, 0.48).rotation.y = Math.PI / 4;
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
        ball(g, gold, p.x, p.y - 0.36, p.z, 0.26);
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
      batch(car);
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
    ball(hub, gold, 0, 0, 2.45, 1, 0.98, 0.24);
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
        ball(p, palette[i % 5], 0, -1.95, 0, 1.15, 0.64, 1.04);
        drum(p, palette[i % 5], 0, -0.29, 0, 1.16, 0.38, 0.26);
        for (let x of [-0.72, 0.72])
          for (let z of [-0.63, 0.63])
            bar(p, cream, [x, -1.9, z], [x, -0.39, z], 0.052);
        ring(p, gold, 1.04, -1.49).rotation.x = Math.PI / 2;
        seat(p, navy, 0, -1.74, 0);
        batch(p);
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
    batch(hub);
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
        ball(p, navy, 0.92, 0.87, 0.2, 0.045);
        ball(p, coral, -0.86, -0.18, 0, 0.15, 0.45, 0.14).rotation.z = -0.45;
        for (let x of [-0.5, 0.5])
          for (let z of [-0.18, 0.18])
            bar(p, cream, [x, -0.2, z], [x + 0.24, -0.77, z], 0.092);
        eye(p, 0, 1.39, 0, -Math.PI / 2);
      } else {
        for (let z of [-0.38, 0.38]) bar(p, navy, [0, 0, z], [0, -6, z], 0.036);
        let chair = group(p, 0, -6);
        chair.rotation.y = Math.PI / 2;
        seat(chair, palette[i % 5], 0, 0, 0);
        batch(chair);
        eye(chair, 0, 1.04, 0);
      }
      batch(o);
      batch(p);
    }
    batch(rot);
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
    drum(g, gold, 0, 31, 0, 2.3, 1, 0.65);
    ball(g, coral, 0, 32, 0, 0.68);
    let pad = group(g);
    drum(pad, mint, 0, 0, 0, 2.72, 0.52);
    for (let i = 0; i < 6; i++) {
      let a = group(pad);
      a.rotation.y = (i * tau) / 6;
      seat(a, navy, 0, 0.47, 2);
      eye(a, 0, 1.55, 2);
      batch(a);
    }
    batch(pad);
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
    for (let x of [-5, 5]) bar(g, gold, [x, 1.3, 8.2], [x, 5, 4], 0.065);
    let boat = group(g, 0, 11);
    for (let z of [-3, 3])
      for (let x of [-6, 6]) {
        bar(g, mint, [x, 0, z], [0, 11, z], 0.29);
        bar(boat, gold, [x * 0.72, -7, z * 0.61], [0, 0, z], 0.14);
      }
    ball(boat, 0x874332, 0, -8, 0, 7, 1.6, 2.45);
    box(boat, cream, 0, -7, 0, 11, 0.24, 3.7);
    for (let i = -3; i <= 3; i++)
      for (let z of [-0.75, 0.75]) {
        let o = group(boat, 1.36 * i, -6.7, z);
        o.rotation.y = i > 0 ? -Math.PI / 2 : Math.PI / 2;
        seat(o, coral, 0, 0, 0);
        eye(o, 0, 1, 0);
        batch(o);
      }
    batch(boat);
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
    box(g, cream, 0, 1, 1.42, 3.2, 0.19, 0.74);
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
    for (let i = 0; i < 4; i++) {
      box(g, 0x944c24, 0, 0.59, i * 0.2 - 0.3, 2.65, 0.11, 0.175);
      box(g, 0xb45b30, 0, 0.68 + i * 0.18, -0.4, 2.65, 0.155, 0.1);
    }
  }
  if (k === 10) {
    drum(g, navy, 0, 0.61, 0, 0.47, 1.22);
    drum(g, mint, 0, 1.22, 0, 0.53, 0.18);
    drum(g, navy, 0, 1.32, 0, 0.28, 0.05);
  }
  if (k === 11) {
    drum(g, 0x653422, 0, 1.85, 0, 0.26, 3.7, 0.13, 8);
    for (let i = 0; i < 9; i++) {
      let a = i * 2.4;
      ball(
        g,
        [0x227257, 0x438f43, 0x82b640][i % 3],
        Math.cos(a),
        3.15 + i * 0.27,
        Math.sin(a),
        1.35,
        1.68,
        1.32,
      );
    }
  }
  if (k === 12) {
    drum(g, navy, 0, 2, 0, 0.14, 4, 0.075);
    drum(g, gold, 0, 3.7, 0, 0.35, 0.38, 0.49);
    ball(g, cream, 0, 4.2, 0, 0.43, 0.66, 0.43);
    drum(g, navy, 0, 4.86, 0, 0.54, 0.47, 0.04);
  }
  if (k === 13) {
    drum(g, cream, 0, 0.22, 0, 1.61, 0.44);
    ball(g, 0x246041, 0, 0.42, 0, 1.55, 0.55, 1.55);
    for (let i = 0; i < 26; i++)
      ball(
        g,
        [gold, cream, coral, plum][i % 4],
        Math.cos(i * 2.4) * Math.sqrt(i) * 0.27,
        0.97 - i * 0.009,
        Math.sin(i * 2.4) * Math.sqrt(i) * 0.27,
        0.2,
      );
  }
  batch(g);
  tick(0);
  return { root, tick, seats, duration };
}
