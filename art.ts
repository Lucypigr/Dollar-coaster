import {restraints,latch} from "./restraint.ts";
import { festival } from "./festival.ts";
import { festivalInfo } from "./facilities.ts";
import { isRide, queues } from "./facilities.ts";
import { gates } from "./options.ts";
import { profile as trialProfile } from "./flight.ts";
import { transform } from "./dynamics.ts";
import { freeTrack } from "./flight.ts";
import { steps, stepZ, stepLevel, front as towerFront } from "./aurora.ts";
import { painted, strand, blanket, embroidery } from "./laurel.ts";
import { compactRigid } from "./compact.ts";
import { dwell, passenger } from "./station.ts";
import { stopHeight, deck, elevation, liftRadius } from "./mount.ts";
import { landing, treadHeight, treadRadius, trestle } from "./dock.ts";
import { promenade } from "./promenade.ts";
import { maple, mapleHeight } from "./maple.ts";
import {
  stile,
  festivalPier,
  festivalRails,
  opening as fenceOpening,
  remoteStation,
} from "./gate.ts";
import { grip, saddleHeight, seatLens } from "./grip.ts";
import { loft } from "./loft.ts";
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
const tidePaint = surfaces() as T.MeshStandardMaterial & {
  defines: Record<string, string | number>;
};
tidePaint.defines = { ...tidePaint.defines, TIDE_PAINT: 1 };
function chairPaint(geo: T.BufferGeometry, count: number) {
  compactRigid(geo);
  const paint = new Float32Array(3 * count),
    coat = new Uint8Array(3 * count);
  for (let i = 0; i < count; i++) {
    const hex = palette[i % palette.length];
    new T.Color(hex).toArray(paint, 3 * i);
    coat.set(
      finish(hex).map((v) => Math.round(v * 255)),
      3 * i,
    );
  }
  geo.setAttribute("chairColor", new T.InstancedBufferAttribute(paint, 3));
  geo.setAttribute(
    "chairFinish",
    new T.InstancedBufferAttribute(coat, 3, true),
  );
}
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
  const mask = parts.some((m) => m.userData.shell);
  for (const m of parts) {
    if (far ? m.userData.nearOnly : m.userData.farOnly) continue;
    const original = far
      ? (m.userData.distant ?? simplify(m.geometry))
      : m.geometry;
    const a = original.clone();
    if (!a.index)
      a.setIndex(
        Array.from({ length: a.attributes.position.count }, (_, i) => i),
      );
    a.applyMatrix4(m.matrix);
    a.deleteAttribute("uv");
    const n = a.attributes.position.count;
    const tint = a.getAttribute("tint");
    a.deleteAttribute("tint");
    const values =
      m.userData.woven && !far
        ? [0, 0.97, 0]
        : finish(m.material.color.getHex());
    const params = new Uint8Array(n * 3),
      colors = new Float32Array(n * 3);
    for (let i = 0; i < n * 3; i += 3) {
      params[i] = Math.round(values[0] * 255);
      params[i + 1] = Math.round(values[1] * 255);
      params[i + 2] = values[2] * 85;
      (m.userData.paint ?? m.material.color).toArray(colors, i);
      if (tint) {
        const intensity = tint.getX(i / 3);
        for (let j = 0; j < 3; j++) colors[i + j] *= intensity;
      }
    }
    a.setAttribute("finish", new T.BufferAttribute(params, 3, true));
    a.setAttribute("color", new T.BufferAttribute(colors, 3));
    if (mask)
      a.setAttribute(
        "shell",
        new T.BufferAttribute(
          new Uint8Array(n).fill(m.userData.shell ? 1 : 0),
          1,
        ),
      );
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
// Hand-drawn cross sections for the Laurel galloper. +X faces the direction
// of travel. The saddle top and the bridle clear the shared rider anchor.
function galloper(p: T.Group, i: number) {
  const coat = [0xffeac9, 0xc56b40, 0xfff2df, 0x994932, 0xffdb9a][i % 5],
    hair = [0x743b30, 0x422332, 0xb35b35, 0xfad493, 0x60393a][i % 5],
    highlight = [0xa65b33, 0x764436, 0xde8441, 0xffdf91, 0x946249][i % 5],
    tack = 0x573040,
    cloth = [coral, mint, blue, plum, navy][i % 5];
  const carve = (
    color: number,
    rows: Parameters<typeof loft>[0],
    sides = 12,
  ) => {
    if (color !== coat) return mesh(p, loft(rows, sides), color);
    const { near, far } = painted(rows, sides);
    const m = mesh(p, near, color);
    m.userData.distant = far;
    return m;
  };
  // Rounded hindquarters, tucked flank, barrel and chest.
  carve(
    coat,
    [
      [-0.82, 0.08, 0.035, 0.025],
      [-0.78, 0.068, 0.17, 0.154],
      [-0.67, 0.05, 0.278, 0.232],
      [-0.5, 0.03, 0.327, 0.26],
      [-0.32, 0.016, 0.289, 0.219],
      [-0.13, -0.003, 0.295, 0.225],
      [0.11, -0.01, 0.32, 0.239],
      [0.35, 0.03, 0.342, 0.25],
      [0.51, 0.075, 0.33, 0.239],
      [0.64, 0.092, 0.25, 0.193],
      [0.72, 0.12, 0.095, 0.08],
      [0.73, 0.13, 0.023, 0.025],
    ],
    16,
  );
  carve(coat, [
    [0.396, 0.09, 0.28, 0.21, 1.19],
    [0.469, 0.241, 0.292, 0.215, 1.22],
    [0.513, 0.424, 0.234, 0.179, 1.34],
    [0.547, 0.6, 0.18, 0.148, 1.2],
    [0.624, 0.737, 0.159, 0.134, 0.88],
    [0.744, 0.815, 0.118, 0.112, 0.32],
    [0.822, 0.826, 0.048, 0.064, 0],
  ]);
  carve(coat, [
    [0.56, 0.78, 0.035, 0.034],
    [0.64, 0.775, 0.137, 0.121],
    [0.736, 0.764, 0.192, 0.163, -0.25],
    [0.827, 0.735, 0.172, 0.148, -0.46],
    [0.923, 0.67, 0.129, 0.115, -0.57],
    [1.004, 0.608, 0.104, 0.094, -0.59],
    [1.064, 0.566, 0.114, 0.103, -0.59],
    [1.12, 0.53, 0.079, 0.082, -0.59],
    [1.146, 0.51, 0.033, 0.05, -0.59],
  ]);
  carve(hair, [
    [0.17, 0.26, 0.014, 0.055, 1.1],
    [0.251, 0.388, 0.072, 0.088, 1.15],
    [0.323, 0.56, 0.089, 0.084, 1.16],
    [0.398, 0.734, 0.085, 0.076, 0.96],
    [0.516, 0.86, 0.08, 0.075, 0.61],
    [0.67, 0.925, 0.058, 0.063, 0.18],
    [0.79, 0.92, 0.032, 0.025, -0.14],
  ]);
  carve(hair, [
    [-0.64, 0.215, 0.048, 0.062, 3.3],
    [-0.809, 0.216, 0.087, 0.076, 3.41],
    [-0.942, 0.112, 0.103, 0.084, 4.1],
    [-0.99, -0.069, 0.108, 0.109, 4.42],
    [-1.04, -0.219, 0.13, 0.116, 4.04],
    [-1.172, -0.356, 0.092, 0.082, 3.75],
    [-1.29, -0.399, 0.033, 0.052, 3.26],
    [-1.38, -0.38, 0.006, 0.014, 2.8],
  ]);
  // Swept locks flow from the poll down to the withers. The two lengths
  // overlap at the roots, leaving scalloped tips along each cheek.
  for (const s of [-1, 1]) {
    for (let j = 0; j < 6; j++) {
      const u = j / 5;
      const x = 0.305 + 0.337 * u,
        y = 0.511 + 0.393 * u - 0.034 * Math.cos(Math.PI * 2 * u);
      const h = 0.098 + 0.076 * (1 - u);
      mesh(
        p,
        strand(
          [
            [x + 0.042, y + 0.029, 0.019 * s],
            [x - 0.02, y + 0.037, 0.087 * s],
            [x - 0.047, y - 0.054, (h + 0.01) * s],
            [x - 0.054, y - 0.138, (h + 0.029) * s],
            [x - 0.112, y - 0.19, (h + 0.011) * s],
          ],
          [0.02, 0.055, 0.054, 0.036, 0.003],
          8,
        ),
        j % 2 ? hair : highlight,
      ).userData.nearOnly = true;
    }
    for (let j = 0; j < 3; j++) {
      const y = 0.209 - j * 0.059,
        d = (0.047 + 0.038 * j) * s;
      mesh(
        p,
        strand(
          [
            [-0.64, y, 0.021 * s],
            [-0.87, y + 0.011, d],
            [-0.984, y - 0.231, d * 1.14],
            [-1.083, y - 0.48, d * 1.09],
            [-1.217, y - 0.562, d * 0.86],
            [-1.36 + j * 0.074, y - 0.529, d * 0.52],
          ],
          [0.018, 0.045, 0.05, 0.052, 0.03, 0.004],
          11,
        ),
        j % 2 ? hair : highlight,
      ).userData.nearOnly = true;
    }
  }
  mesh(
    p,
    strand(
      [
        [0.681, 0.892, 0],
        [0.756, 0.979, 0.019],
        [0.848, 0.944, 0.031],
        [0.902, 0.866, 0.042],
        [0.93, 0.806, 0.061],
      ],
      [0.031, 0.078, 0.063, 0.037, 0.004],
    ),
    highlight,
  ).userData.nearOnly = true;
  // Noseband wraps the full muzzle. A second narrow enamel inlay shares
  // its rake and sits just proud of the leather.
  for (const [c, w, r] of [
    [tack, 0.033, 0.121],
    [gold, 0.006, 0.124],
  ]) {
    carve(
      c,
      [
        [0.997 - w * 0.83, 0.617 + w * 0.55, r, r - 0.01, -0.59],
        [0.997 + w * 0.83, 0.617 - w * 0.55, r, r - 0.01, -0.59],
      ],
      16,
    ).userData.nearOnly = true;
  }
  // A leather-wrapped brass grip passes through the carved mane.
  const handY = saddleHeight + grip.y;
  bar(p, gold, [grip.z, handY, -0.35], [grip.z, handY, 0.35], 0.028);
  for (const d of [-1, 1]) {
    bar(
      p,
      tack,
      [grip.z, handY, 0.165 * d],
      [grip.z, handY, 0.336 * d],
      grip.radius,
    );
    ball(p, gold, grip.z, handY, 0.348 * d, 0.052, 0.052, 0.029);
  }
  // In the fixed riding pose the boot is turned outward 23 degrees.
  // Place the tread against its inclined sole, then arch the iron over
  // the toe rather than crossing the rider's ankle.
  for (const s of [-1, 1]) {
    const step = box(p, gold, 0.314, -0.164, 0.352 * s, 0.088, 0.03, 0.222);
    step.rotation.set(0.143 * s, -0.403 * s, 0, "YXZ");
    const curve = (nodes: number[][], c: number, r: number, near = false) => {
      const path = new T.CatmullRomCurve3(
        nodes.map(([x, y, z]) => new V(x, y, z * s)),
      );
      mesh(p, new T.TubeGeometry(path, 12, r, 6), c).userData.nearOnly = near;
    };
    curve(
      [
        [0.27, -0.175, 0.454],
        [0.267, -0.109, 0.464],
        [0.277, -0.055, 0.454],
        [0.311, -0.015, 0.387],
        [0.349, -0.031, 0.294],
        [0.362, -0.075, 0.257],
        [0.358, -0.147, 0.245],
      ],
      gold,
      0.013,
    );
    curve(
      [
        [0.314, -0.01, 0.38],
        [0.324, 0.051, 0.35],
        [0.316, 0.14, 0.3],
        [0.237, 0.239, 0.22],
        [0.173, 0.274, 0.17],
      ],
      tack,
      0.016,
    );
    ball(
      p,
      gold,
      0.313,
      -0.009,
      0.381 * s,
      0.023,
      0.024,
      0.02,
    ).userData.nearOnly = true;
  }
  // A dished seat under the rider, rising into the cantle.
  carve(
    tack,
    [
      [-0.405, 0.315, 0.043, 0.119],
      [-0.367, 0.295, 0.099, 0.199],
      [-0.29, 0.268, 0.116, 0.235],
      [-0.19, 0.247, 0.103, 0.234],
      [-0.06, 0.239, 0.104, 0.226],
      [0.092, 0.238, 0.105, 0.221],
      [0.164, 0.25, 0.102, 0.207],
      [0.216, 0.284, 0.111, 0.186],
      [0.263, 0.313, 0.06, 0.107],
    ],
    16,
  );
  for (const s of [-1, 1]) {
    // Brass tack button and a small compass star embroidered at the rear.
    const pin = mesh(
      p,
      new T.SphereGeometry(1, 8, 4),
      gold,
      0.196,
      0.256,
      0.219 * s,
    );
    pin.scale.set(0.031, 0.033, 0.014);
    pin.userData.nearOnly = true;
    for (const [a, b, c] of [
      [0, 0.62, cloth],
      [0.62, 0.67, gold],
      [0.67, 0.91, navy],
      [0.91, 1, gold],
    ]) {
      const fabric = mesh(p, blanket(s, a, b), c);
      fabric.userData.distant = blanket(s, a, b, 10);
      if (!a) mesh(p, embroidery(fabric, s), cream).userData.nearOnly = true;
    }
  }
  for (const side of [-1, 1]) {
    const z = side * 0.172;
    carve(
      coat,
      [
        [0.699, 0.887, 0.056, 0.048, 1.85, side * 0.084],
        [0.668, 0.987, 0.045, 0.034, 1.85, side * 0.101],
        [0.657, 1.088, 0.006, 0.007, 1.63, side * 0.126],
      ],
      8,
    );
    const eyeTint = 0x402235;
    const detail = (g: T.BufferGeometry, color: number) => {
      mesh(p, g, color).userData.nearOnly = true;
    };
    const line = (points: number[][], color: number, w: number) => {
      detail(
        new T.TubeGeometry(
          new T.CatmullRomCurve3(
            points.map(([x, y, z]) => new V(x, y, side * z)),
          ),
          points.length + 2,
          w,
          5,
        ),
        color,
      );
    };
    const spot = (
      c: number,
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
    ) => {
      const m = mesh(p, new T.SphereGeometry(1, 8, 4), c, x, y, z * side);
      m.scale.set(w, h, d);
      m.userData.nearOnly = true;
      return m;
    };
    spot(0xb86853, 0.685, 0.98, 0.121, 0.023, 0.07, 0.012).rotation.z = 0.29;
    spot(0x874634, 0.826, 0.788, 0.147, 0.05, 0.042, 0.019).rotation.z = -0.21;
    ball(p, 0x221728, 0.836, 0.789, 0.16 * side, 0.029, 0.032, 0.012);
    spot(0xfff3dd, 0.849, 0.8, 0.171, 0.008, 0.009, 0.006);
    line(
      [
        [0.79, 0.802, 0.155],
        [0.809, 0.826, 0.155],
        [0.846, 0.823, 0.15],
        [0.867, 0.796, 0.137],
      ],
      eyeTint,
      0.0065,
    );
    line(
      [
        [0.785, 0.828, 0.146],
        [0.813, 0.852, 0.141],
        [0.864, 0.838, 0.127],
      ],
      hair,
      0.007,
    );
    spot(eyeTint, 1.092, 0.597, 0.091, 0.027, 0.014, 0.009).rotation.z = 0.39;
    line(
      [
        [1.044, 0.508, 0.078],
        [1.075, 0.502, 0.08],
        [1.112, 0.494, 0.065],
        [1.132, 0.481, 0.026],
      ],
      eyeTint,
      0.005,
    );
    line(
      [
        [0.691, 0.93, 0.135],
        [0.753, 0.817, 0.172],
        [0.78, 0.694, 0.179],
        [0.831, 0.621, 0.17],
      ],
      tack,
      0.018,
    );
    line(
      [
        [0.697, 0.931, 0.14],
        [0.757, 0.817, 0.189],
        [0.784, 0.694, 0.196],
        [0.831, 0.621, 0.187],
      ],
      gold,
      0.0038,
    );
    line(
      [
        [0.829, 0.625, 0.166],
        [0.895, 0.59, 0.139],
        [0.976, 0.561, 0.117],
      ],
      tack,
      0.018,
    );
    spot(gold, 0.831, 0.625, 0.17, 0.044, 0.044, 0.019);
    spot(cloth, 0.831, 0.625, 0.188, 0.028, 0.028, 0.007);
    spot(gold, 0.831, 0.625, 0.195, 0.011, 0.011, 0.004);
    line(
      [
        [0.831, 0.619, 0.171],
        [0.678, 0.53, 0.205],
        [0.454, 0.461, 0.22],
        [0.251, 0.44, 0.225],
        [0.176, 0.282, 0.194],
      ],
      tack,
      0.013,
    );
    // Opposite pairs extend at different angles in the carved gallop.
    for (const front of [false, true]) {
      const x = front ? 0.465 : -0.51,
        bend = front ? 0.21 : -0.19;
      const dx = side * (front ? 0.095 : -0.09),
        kneeX = x + bend + dx,
        ankleX = kneeX - 0.116 + dx;
      const y = -0.681 + side * (front ? 0.079 : -0.066);
      carve(
        coat,
        [
          [x, 0.1, 0.113, 0.075, -1.57, z],
          [x, -0.06, 0.15, 0.104, -1.57, z],
          [x + bend * 0.42, -0.22, 0.116, 0.086, -1.57, z],
          [kneeX, -0.381, 0.079, 0.071, -1.57, z],
          [kneeX, -0.441, 0.071, 0.066, -1.57, z],
          [ankleX, y + 0.08, 0.049, 0.044, -1.57, z],
          [ankleX, y + 0.03, 0.06, 0.059, -1.57, z],
          [ankleX + 0.02, y - 0.017, 0.054, 0.052, -1.57, z],
        ],
        9,
      );
      carve(
        tack,
        [
          [ankleX + 0.013, y, 0.059, 0.054, -1.57, z],
          [ankleX + 0.037, y - 0.061, 0.085, 0.067, -1.57, z],
          [ankleX + 0.045, y - 0.084, 0.087, 0.068, -1.57, z],
        ],
        9,
      );
    }
  }
}

// At aerial scale a flower spans only a few pixels. Keep the radial
// petal outline and coloured centre, collapsing the hidden undersides.
function floret() {
  const positions = [0, 0, 0],
    indices = [];
  for (let i = 0; i < 10; i++) {
    const angle = (i * tau) / 10,
      r = i % 2 ? 0.097 : 0.185;
    positions.push(
      Math.sin(angle) * r,
      i % 2 ? 0.018 : 0.045,
      Math.cos(angle) * r,
    );
    indices.push(0, i + 1, 1 + ((i + 1) % 10));
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}
// A closed lenticular leaf and a cupped, ruffled corolla with an underside.
// Radii follow the local Z axis. Paired faces allow single-sided park materials.
function blade(rows: number[][]) {
  const pos = [],
    idx = [];
  for (const [z, w, y, fold] of rows) {
    const n = pos.length / 3;
    pos.push(-w, y, z, 0, y + fold, z, w, y, z, 0, y - 0.009, z);
    if (!n) continue;
    for (let j = 0; j < 4; j++) {
      const a = n + j,
        b = n + ((j + 1) % 4);
      idx.push(a - 4, a, b, b, b - 4, a - 4);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}
const petalForm = blade([
  [0.008, 0.011, 0, 0.006],
  [0.093, 0.068, 0.025, 0.011],
  [0.146, 0.064, 0.061, 0.019],
  [0.181, 0.002, 0.076, 0.001],
]);
const leafForm = blade([
  [0, 0.002, 0, 0.001],
  [0.168, 0.084, 0.118, 0.037],
  [0.309, 0.001, 0.122, 0.001],
]);
const bloom = floret();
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

const postSilhouette = new T.LatheGeometry(
  [
    [0.12, 0],
    [0.07, 0.22],
    [0.055, 0.82],
    [0.099, 0.94],
    [0.045, 1],
  ].map(([x, y]) => new T.Vector2(x, y)),
  5,
);
// Sunline station hardware. The grille is a half sun with tapered rays.
// No ornament projects into the walk beyond the cap and foot profiles.
function stationRail(g: T.Group, x: number, r: number, paint: number) {
  const { inner, outer, height, lower, radius, foot, cap } = stile;
  const front = r - outer,
    back = r - inner,
    mid = (front + back) / 2;
  const brass = 0xc99643,
    opal = 0xffedc9;
  for (const z of [back, front]) {
    const post = mesh(
      g,
      new T.LatheGeometry(
        [
          [foot, 0],
          [foot, 0.052],
          [0.061, 0.078],
          [0.057, 0.13],
          [0.039, 0.16],
          [0.039, 0.66],
          [0.055, 0.705],
          [0.055, 0.8],
        ].map(([a, b]) => new T.Vector2(a, b)),
        10,
      ),
      navy,
      x,
      0.24,
      z,
    );
    post.userData.distant = new T.LatheGeometry(
      [
        new T.Vector2(foot, 0),
        new T.Vector2(0.04, 0.15),
        new T.Vector2(0.04, 0.8),
      ],
      6,
    );
    for (const y of [0.342, 0.94])
      drum(g, brass, x, y, z, cap, 0.032, cap, 10).userData.nearOnly = true;
    drum(g, opal, x, 1.05, z, 0.052, 0.13, 0.052, 10);
    drum(g, brass, x, 1.13, z, cap, 0.043, 0.047, 10);
  }
  bar(g, paint, [x, height, back], [x, height, front], radius);
  box(g, navy, x, lower, mid, 0.055, 0.059, front - back);
  const rays = new T.Shape();
  rays.moveTo(-0.22, 0);
  rays.absarc(0, 0, 0.22, Math.PI, 0, true);
  rays.lineTo(-0.22, 0);
  const disc = mesh(g, new T.ShapeGeometry(rays, 10), paint, x, lower, mid);
  disc.rotation.y = Math.PI / 2;
  const reverse = disc.clone();
  reverse.rotation.y = -Math.PI / 2;
  g.add(reverse);
  for (const rad of [0.22, 0.44]) {
    const arc = new T.CatmullRomCurve3(
      Array.from(
        { length: 13 },
        (_, j) =>
          new V(
            x,
            lower + rad * Math.sin((j * Math.PI) / 12),
            mid + rad * Math.cos((j * Math.PI) / 12),
          ),
      ),
    );
    const rim = mesh(g, new T.TubeGeometry(arc, 14, 0.019, 5), brass);
    rim.userData.nearOnly = true;
  }
  for (let j = 1; j < 8; j++) {
    const a = (j * Math.PI) / 8,
      dy = Math.sin(a),
      dz = Math.cos(a);
    const tip = Math.min((height - lower) / dy, 0.58 / Math.abs(dz));
    const ray = bar(
      g,
      j % 2 ? navy : brass,
      [x, lower + 0.2 * dy, mid + 0.2 * dz],
      [x, lower + tip * dy, mid + tip * dz],
      0.016,
    );
    if (j % 2) ray.userData.nearOnly = true;
  }
  const hub = drum(g, brass, x, lower + 0.087, mid, 0.071, 0.05, 0.071, 12);
  hub.rotation.z = Math.PI / 2;
}
// Inlaid chevrons use a single silhouette so their mitres meet at any zoom.
function threshold(
  g: T.Group,
  x: number,
  r: number,
  exit: boolean,
  stepped: boolean,
  transit = false,
) {
  const paint = exit ? blue : mint,
    sign = exit ? 1 : -1;
  box(g, navy, x, 0.295, r - 0.96, 1.27, 0.093, 1.9);
  box(g, paint, x, 0.344, r - 0.96, 1.18, 0.012, 1.84);
  for (const d of [-1, 1]) {
    box(g, gold, x + d * 0.557, 0.354, r - 0.96, 0.023, 0.009, 1.78);
    for (let i = 0; i < 6; i++)
      box(
        g,
        navy,
        x + d * 0.476,
        0.354,
        r - 1.69 + i * 0.292,
        0.1,
        0.011,
        0.027,
      ).userData.nearOnly = true;
  }
  if (transit) {
    // The canopy platform rises to 0.66 m at 0.73 m behind the front.
    // Continue the coloured route across the intermediate tread and deck.
    box(g, navy, x, 0.425, r - 0.62, 1.27, 0.15, 0.26);
    box(g, gold, x, 0.503, r - 0.52, 1.22, 0.012, 0.04);
    box(g, paint, x, 0.664, r - 1.34, 1.18, 0.012, 1.2);
    for (const side of [-1, 1])
      box(g, gold, x + side * 0.557, 0.674, r - 1.34, 0.023, 0.009, 1.16);
  }
  const chevron = new T.Shape();
  chevron.moveTo(-0.36, -0.17);
  chevron.lineTo(0, 0.12);
  chevron.lineTo(0.36, -0.17);
  chevron.lineTo(0.36, 0.006);
  chevron.lineTo(0, 0.31);
  chevron.lineTo(-0.36, 0.006);
  chevron.closePath();
  if (stepped) {
    // Project the colour band onto the actual annular treads. Keep the
    // luminous arrows clear of the joint and the brass nosing.
    for (const [outer, y] of [
      [5.5, 0.47],
      [5.24, 0.605],
    ]) {
      const radius = outer - 0.13;
      const angle = Math.asin(x / radius);
      const start = Math.asin((x - 0.51) / radius);
      const end = Math.asin((x + 0.51) / radius);
      mesh(
        g,
        new T.RingGeometry(
          outer - 0.245,
          outer - 0.015,
          12,
          1,
          start - Math.PI / 2,
          end - start,
        ),
        paint,
        0,
        y + 0.006,
        0,
      ).rotation.x = -Math.PI / 2;
      const arrow = mesh(
        g,
        new T.ShapeGeometry(chevron),
        cream,
        x,
        y + 0.012,
        radius * Math.cos(angle),
      );
      arrow.scale.y = 0.34;
      arrow.rotation.set(-Math.PI / 2, 0, angle + (exit ? Math.PI : 0));
    }
    const tip = mesh(
      g,
      new T.ShapeGeometry(chevron),
      0xffedc9,
      x,
      0.36,
      r - 0.27,
    );
    tip.scale.y = 0.76;
    tip.rotation.set(-Math.PI / 2, 0, exit ? Math.PI : 0);
    return;
  }
  for (let j = -1; j <= 1; j++) {
    const arrow = mesh(
      g,
      new T.ShapeGeometry(chevron),
      j === 1 ? 0xffedc9 : cream,
      x,
      transit && j * sign !== 1 ? 0.68 : 0.36,
      transit
        ? r - [1.62, 1.06, 0.265][j * sign + 1]
        : r - 0.99 + j * 0.5 * sign,
    );
    arrow.rotation.x = -Math.PI / 2;
    if (transit && j * sign === 1) arrow.scale.y = 0.65;
    if (exit) arrow.rotation.z = Math.PI;
  }
}

function railPost(g, x, z) {
  const post = lathe(g, navy, x, 0.2, z, [
    [0.12, 0],
    [0.12, 0.15],
    [0.07, 0.23],
    [0.055, 0.83],
    [0.1, 0.88],
    [0.1, 0.93],
    [0.045, 1],
  ]);
  // At aerial scale the turned coves are subpixel. Keep flared foot and cap.
  post.userData.distant = postSilhouette;
  drum(g, gold, x, 1.16, z, 0.085, 0.06, 0.08, 10).userData.nearOnly = true;
}
// Raised platform with iron spandrels. Keep the central approach open and
// the underside of the truss above the car envelope at the station.
function pavilion(g: T.Group) {
  const bronze = 0xc99643,
    iron = 0x174658,
    cedar = 0x944c24;
  box(g, cream, 0, 1, 18.5, 14, 2, 2.5);
  for (let j = 0; j < 9; j++) {
    const y = 1.98 - j * 0.19,
      z = 19.82 + j * 0.186;
    box(g, cedar, 0, y / 2, z, 11, y, 0.2);
    box(g, j % 2 ? 0xdc9d61 : 0xd19862, 0, y, z, 11.06, 0.042, 0.215);
    box(
      g,
      bronze,
      0,
      y - 0.012,
      z + 0.112,
      10.96,
      0.025,
      0.014,
    ).userData.nearOnly = true;
  }
  for (const side of [-1, 1]) {
    const x = 6.16 * side;
    box(g, iron, x, 1.08, 19.77, 1.18, 1.62, 0.12);
    for (const s of [-1, 1])
      box(g, bronze, x + s * 0.47, 1.1, 19.84, 0.038, 1.39, 0.04);
    for (const y of [0.41, 1.79])
      box(g, bronze, x, y, 19.84, 0.94, 0.047, 0.04);
    const medallion = ring(g, bronze, 0.29, 1.1, 0.034, 19.87);
    medallion.position.x = x;
    box(g, cream, x, 1.1, 19.89, 0.24, 0.24, 0.064).rotation.z = Math.PI / 4;
    lathe(g, iron, x, 1.99, 19.34, [
      [0.34, 0],
      [0.34, 0.17],
      [0.24, 0.24],
      [0.22, 0.62],
      [0.144, 0.79],
      [0.123, 2.32],
      [0.21, 2.55],
      [0.32, 2.65],
      [0.32, 2.76],
    ]);
    for (const [y, r] of [
      [2.2, 0.32],
      [2.64, 0.218],
      [4.43, 0.21],
      [4.65, 0.34],
    ])
      drum(g, bronze, x, y, 19.34, r, 0.065, r, 14);
    for (const z of [19.34, 19.49]) {
      const curve = new T.QuadraticBezierCurve3(
        new V(x, 3.03, z),
        new V(x - side * 0.21, 4.56, z),
        new V(side * 3.54, 4.76, z),
      );
      mesh(g, new T.TubeGeometry(curve, 14, 0.075, 7), iron);
      for (let i = 1; i < 7; i++) {
        const q = curve.getPointAt(i / 8);
        bar(g, bronze, q.toArray(), [q.x, 4.78, z], 0.026);
      }
    }
    bar(g, iron, [x, 3.49, 19.34], [x, 5.53, 16.62], 0.087);
    bar(g, iron, [x, 5.0, 14.06], [x, 5.0, 19.97], 0.1);
    for (let j = 0; j <= 8; j += 2) {
      const y = 1.98 - j * 0.19,
        z = 19.82 + j * 0.186;
      drum(g, iron, side * 5.33, y + 0.456, z, 0.041, 0.94, 0.041, 8);
      drum(g, bronze, side * 5.33, y + 0.87, z, 0.069, 0.09, 0.069, 8);
    }
    bar(
      g,
      bronze,
      [side * 5.33, 2.94, 19.79],
      [side * 5.33, 1.34, 21.35],
      0.055,
    );
    for (const y of [4.75, 5.05])
      box(g, bronze, 0, y, 17 + side * 3, 15.23, 0.052, 0.134);
    box(g, iron, 0, 4.9, 17 + side * 3, 15, 0.27, 0.12);
    box(g, mint, 0, 5.45, 17 + side * 1.45, 15, 0.24, 3.2).rotation.x =
      side * 0.26;
    for (let j = -7; j <= 7; j++) {
      bar(g, bronze, [j, 5.96, 17], [j, 5.19, 17 + side * 3], 0.032);
      if (Math.abs(j) > 2)
        box(
          g,
          cream,
          j,
          4.9,
          17 + side * 3.08,
          0.107,
          0.107,
          0.055,
        ).rotation.z = 0.785;
    }
  }
  // Glazed ridge ventilator with articulated timber louvers.
  box(g, iron, 0, 6.08, 17, 11, 0.42, 1.14);
  for (let x = -5.25; x <= 5.25; x += 0.5)
    box(g, cedar, x, 6.08, 17.58, 0.106, 0.4, 0.132).rotation.y = 0.27;
  box(g, mint, 0, 6.35, 17, 11.45, 0.15, 1.58);
  box(g, bronze, 0, 6.395, 17.82, 11.48, 0.048, 0.05);
  for (let i = -7; i <= 7; i++)
    bar(g, iron, [i, 5.04, 14.08], [i, 5.04, 19.93], 0.062);
  for (let x of [-4.1, 4.1]) {
    drum(g, iron, x, 4.57, 19.54, 0.042, 0.43, 0.042, 8);
    drum(g, bronze, x, 4.36, 19.54, 0.235, 0.135, 0.089, 12);
    ball(g, 0xffdd88, x, 4.272, 19.54, 0.138, 0.18, 0.138);
  }
  box(g, iron, 0, 5.03, 20.15, 5.04, 0.91, 0.13);
  enamel(g, "PLATFORM   •   01", 0, 5.03, 20.226, 5);
}

// A shared timber landing with contrasting brass nosings. Bake the annuli
// into the station batch so every rung keeps the same level at both LODs.
function swingLanding(g: T.Group) {
  // Use identical angular samples across each tread, lip and riser so
  // the lower-cost silhouette stays closed at every shared radius.
  const farSides = 48;
  const band = (inner: number, outer: number, y: number, c: number) => {
    const strip = new T.RingGeometry(inner, outer, 96).rotateX(-Math.PI / 2);
    mesh(g, strip, c, 0, y, 0).userData.distant = new T.RingGeometry(
      inner,
      outer,
      farSides,
    ).rotateX(-Math.PI / 2);
  };
  for (let i = 1; i <= landing.steps; i++) {
    const r = treadRadius(i),
      h = treadHeight(i);
    const wall = new T.CylinderGeometry(r, r, landing.rise, 96, 1, true);
    const front = mesh(g, wall, navy, 0, h - landing.rise / 2, 0);
    front.userData.distant = new T.CylinderGeometry(
      r,
      r,
      landing.rise,
      farSides,
      1,
      true,
    );
    band(
      i < landing.steps ? treadRadius(i + 1) : 1.09,
      r - 0.047,
      h,
      i % 2 ? 0xc58652 : 0xd19862,
    );
    band(r - 0.047, r, h, gold);
  }
  const top = treadHeight(landing.steps);
  for (const r of [1.65, 2.04, 4.32, 4.55])
    band(r, r + 0.035, top + 0.004, cream);
  for (let j = 0; j < 12; j++) {
    const a = (j * tau) / 12;
    const mark = (r: number, w: number, l: number, c: number) => {
      const slat = box(
        g,
        c,
        Math.sin(a) * r,
        top + 0.008,
        Math.cos(a) * r,
        w,
        0.012,
        l,
      );
      slat.rotation.y = a;
    };
    mark(4.13, 0.46, 0.15, navy);
    mark(4.13, 0.26, 0.155, cream);
    mark(2.45, 0.056, 0.59, gold);
  }
  // Split hub housing leaves the moving suspension clear of the fixed deck.
  drum(g, navy, 0, top + 0.1, 0, 1.39, 0.2, 1.32, 48);
  drum(g, gold, 0, top + 0.22, 0, 1.33, 0.05, 1.33, 48);
  drum(g, mint, 0, top + 0.35, 0, 1.29, 0.21, 1.2, 48);
}

function shipBearings(g: T.Group, boat: T.Group) {
  const { base, knee, height, axle, width } = trestle;
  // Fixed bearing blocks and a through shaft. The four rotating stays
  // terminate inboard of the bearings instead of crossing the columns.
  bar(boat, navy, [0, 0, -width - 0.38], [0, 0, width + 0.38], 0.23);
  for (const s of [-1, 1]) {
    const z = s * width;
    for (const d of [-1, 1]) {
      const a = [d * base, 0.37, z],
        b = [d * knee, height, z],
        c = [0, axle, z];
      box(g, navy, a[0], 0.5, z, 1.32, 0.43, 1.26);
      box(g, gold, a[0], 0.76, z, 1.12, 0.09, 1.06);
      bar(g, mint, a, b, 0.29);
      bar(g, mint, b, c, 0.29);
      bar(
        g,
        navy,
        [d * (knee + 0.46), height - 1.48, z],
        [d * (knee - 1.5), height + 1.09, z],
        0.126,
      );
      bar(g, navy, [b[0], height, z - 0.36], [b[0], height, z + 0.36], 0.395);
      bar(
        g,
        gold,
        [b[0], height, z + s * 0.36],
        [b[0], height, z + s * 0.405],
        0.264,
      );
      const shoe = [d * 4.32, -7, s * 1.83],
        end = [0, 0, s * 2.56];
      bar(boat, gold, shoe, end, 0.14);
      for (const t of [0.08, 0.87]) {
        const part = (u: number) => shoe.map((n, i) => n + (end[i] - n) * u);
        bar(boat, navy, part(t), part(t + 0.055), 0.173);
        bar(boat, gold, part(t + 0.052), part(t + 0.064), 0.182);
      }
      box(boat, navy, shoe[0], -6.84, shoe[2], 0.49, 0.44, 0.29);
    }
    const hub = (obj, y, start, stop, r, c) => {
      const m = drum(
        obj,
        c,
        0,
        y,
        s * (start + stop) * 0.5,
        r,
        stop - start,
        r,
        24,
      );
      m.rotation.x = Math.PI / 2;
    };
    hub(boat, 0, 2.33, 2.77, 0.45, gold);
    hub(g, axle, width - 0.42, width + 0.42, 0.61, navy);
    hub(g, axle, width + 0.42, width + 0.51, 0.51, gold);
    hub(boat, 0, width + 0.51, width + 0.59, 0.346, mint);
    for (let i = 0; i < 8; i++) {
      const a = (tau * i) / 8;
      const bolt = drum(
        g,
        0xa9babb,
        0.427 * Math.cos(a),
        axle + 0.427 * Math.sin(a),
        s * (width + 0.54),
        0.047,
        0.08,
        0.047,
        6,
      );
      bolt.rotation.x = Math.PI / 2;
      bolt.userData.nearOnly = true;
    }
  }
}
// Local +X points along the seat. Keep the pivot at the original
// rotor bearing and return both stays behind the backrest above head height.
export const swingStay = { half: 0.185, back: -0.56, radius: 0.048 };
function tideSuspension(p: T.Group) {
  const steel = 0xa9babb;
  const { half, back, radius } = swingStay;
  bar(p, navy, [0, 0, -0.39], [0, 0, 0.39], 0.068);
  for (const side of [-1, 1]) {
    const z = side * half,
      tip = side * 0.38;
    bar(p, steel, [0, 0, tip], [0, -3.34, tip], 0.034);
    const arc = new T.CubicBezierCurve3(
      new V(0, -3.34, tip),
      new V(0, -3.7, tip),
      new V(back, -3.64, z),
      new V(back, -4.02, z),
    );
    const elbow = mesh(p, new T.TubeGeometry(arc, 10, radius, 10), navy);
    elbow.userData.distant = new T.TubeGeometry(arc, 6, radius, 6);
    bar(p, steel, [back, -4.02, z], [back, -5.97, z], radius);
    for (const [x, y, d] of [
      [0, -0.16, tip],
      [0, -3.34, tip],
      [back, -4.02, z],
    ]) {
      drum(p, navy, x, y, d, 0.061, 0.17, 0.061, 10);
      drum(p, gold, x, y + 0.05, d, 0.066, 0.035, 0.066, 10);
    }
    // The two saddles transfer the load to the shell and the pan.
    for (const y of [-5.4, -5.94]) {
      bar(p, navy, [back, y, z], [-0.39, y, z], 0.083);
      drum(p, gold, back, y, z, 0.064, 0.18, 0.064, 10);
      bar(
        p,
        steel,
        [back - 0.095, y, z],
        [back - 0.065, y, z],
        0.034,
      ).userData.nearOnly = true;
    }
    bar(p, gold, [0, 0, tip - 0.087], [0, 0, tip + 0.087], 0.096);
    bar(
      p,
      steel,
      [0, 0, tip + side * 0.085],
      [0, 0, tip + side * 0.112],
      0.055,
    ).userData.nearOnly = true;
  }
  bar(p, navy, [back, -4.13, -half], [back, -4.13, half], 0.043);
  bar(p, gold, [-0.16, 0, 0], [0.16, 0, 0], 0.103);
}
// A cantilever slides through the inboard bearing. The long tail
// parks toward the hub, keeping the outer side clear for boarding.
function tideBar(g: T.Group) {
  const { y, z } = grip;
  bar(g, gold, [-0.42, y, z], [0.59, y, z], grip.radius);
  for (const s of [-1, 1]) {
    const x = s * grip.side;
    bar(g, navy, [x - 0.073, y, z], [x + 0.073, y, z], 0.052);
    for (const d of [-1, 1]) {
      const end = x + d * 0.073;
      bar(
        g,
        steelTint,
        [end - 0.006, y, z],
        [end + 0.006, y, z],
        0.053,
      ).userData.nearOnly = true;
    }
  }
  bar(g, steelTint, [-0.437, y, z], [-0.406, y, z], 0.058);
  bar(g, navy, [0.568, y, z], [0.618, y, z], 0.073);
}
const steelTint = 0xa9babb;
function tideTrim(g: T.Group) {
  const { y, z } = grip;
  // Forged socket, split trim rings and the fixed inboard side panel.
  const x = 0.438;
  box(g, navy, x, 0.16, 0.016, 0.092, 0.327, 0.795);
  bar(g, navy, [x, 0.11, 0.21], [x, y, z], 0.074);
  bar(g, navy, [0.371, y, z], [0.518, y, z], 0.084);
  for (const a of [0.371, 0.507])
    bar(g, gold, [a, y, z], [a + 0.012, y, z], 0.085);
  // Rolled front edge and low outer sill, flush with the seat pan.
  bar(g, navy, [-0.367, -0.012, 0.213], [0.376, -0.012, 0.213], 0.042);
  bar(g, navy, [-0.39, -0.022, -0.41], [-0.39, -0.022, 0.19], 0.061);
  bar(g, gold, [-0.434, -0.023, -0.376], [-0.434, -0.023, 0.146], 0.014);
  for (const u of [-0.32, 0.105])
    bar(
      g,
      steelTint,
      [-0.457, -0.022, u],
      [-0.441, -0.022, u],
      0.025,
    ).userData.nearOnly = true;
  // The welt follows the rolled top of the shell.
  const piping = new T.CatmullRomCurve3([
    new V(-0.38, 0.22, -0.329),
    new V(-0.38, 0.669, -0.378),
    new V(-0.32, 0.77, -0.403),
    new V(0, 0.78, -0.406),
    new V(0.32, 0.77, -0.403),
    new V(0.38, 0.669, -0.378),
    new V(0.38, 0.22, -0.329),
  ]);
  mesh(g, new T.TubeGeometry(piping, 22, 0.018, 6), cream).userData.nearOnly =
    true;
}
// A rolled upholstered crown with a pressed enamel back. The shoulder
// folds taper into the moulding, keeping the original front contact plane.
function seatBack(g: T.Group, x: number, y: number, z: number, ship: boolean) {
  const begin = g.children.length;
  const fabric = ship ? 0x245667 : 0x358394;
  const sections = [
    [-0.392, 0.75, 0.8],
    [-0.378, 0.91, 0.94],
    [-0.342, 1, 1],
    [-0.264, 1.035, 1.02],
    [0, 1.08, 1.03],
    [0.264, 1.035, 1.02],
    [0.342, 1, 1],
    [0.378, 0.91, 0.94],
    [0.392, 0.75, 0.8],
  ];
  // Sweep the same contour between the paired end folds. The internal
  // bottom seam is buried inside the original load-bearing shell.
  const contour = [
    [0.59, -0.35],
    [0.688, -0.309],
    [0.726, -0.303],
    [0.766, -0.319],
    [0.816, -0.353],
    [0.84, -0.418],
    [0.833, -0.474],
    [0.798, -0.518],
    [0.762, -0.536],
    [0.61, -0.525],
    [0.563, -0.501],
    [0.575, -0.409],
  ];
  const vertices: number[] = [],
    indices: number[] = [];
  const n = contour.length;
  for (const [i, [u, h, d]] of sections.entries()) {
    for (const [j, [v, w]] of contour.entries()) {
      vertices.push(u, 0.695 + (v - 0.695) * h, -0.419 + (w + 0.419) * d);
      if (!i) continue;
      const a = (i - 1) * n + j,
        b = (i - 1) * n + ((j + 1) % n);
      indices.push(a, a + n, b, b, a + n, b + n);
    }
  }
  const end = vertices.length / 3 - n;
  for (let j = 1; j < n - 1; j++)
    indices.push(0, j, j + 1, end, end + j + 1, end + j);
  const crown = new T.BufferGeometry();
  crown.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  crown.setIndex(indices);
  crown.computeVertexNormals();
  mesh(g, crown, fabric, x, y, z);

  // Inlay follows the inclined face. Artwork is authored from behind,
  // with the star and paired fins contained inside the brass border.
  function inlay(
    points: number[][],
    color: number,
    depth: number,
    thickness = 0,
  ) {
    const shape = new T.Shape(points.map(([a, b]) => new T.Vector2(a, b)));
    const face = thickness
      ? new T.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false })
      : new T.ShapeGeometry(shape);
    const pos = face.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const v = pos.getY(i);
      pos.setZ(i, pos.getZ(i) - thickness + depth + (v - 0.68) * 0.071);
    }
    face.computeVertexNormals();
    face.rotateY(Math.PI);
    mesh(g, face, color, x, y, z);
  }
  const outline = [
    [-0.32, 0.738],
    [-0.286, 0.755],
    [0, 0.771],
    [0.286, 0.755],
    [0.32, 0.738],
    [0.306, 0.638],
    [0.263, 0.621],
    [0, 0.58],
    [-0.263, 0.621],
    [-0.306, 0.638],
  ];
  inlay(outline, gold, 0.538, 0.035);
  inlay(
    outline.map(([a, b]) => [a * 0.966, 0.68 + (b - 0.68) * 0.9]),
    navy,
    0.54,
  );
  const star = Array.from({ length: 16 }, (_, j) => {
    const theta = (tau * j) / 16,
      r = j % 2 ? 0.021 : j % 4 ? 0.041 : 0.068;
    return [r * Math.sin(theta), 0.68 + r * Math.cos(theta)];
  });
  inlay(star, gold, 0.542);
  for (const d of [-1, 1]) {
    inlay(
      [
        [0.071, 0.697],
        [0.286, 0.722],
        [0.265, 0.693],
        [0.11, 0.681],
      ].map(([a, b]) => [a * d, b]),
      cream,
      0.542,
    );
    inlay(
      [
        [0.06, 0.67],
        [0.232, 0.677],
        [0.209, 0.654],
        [0.089, 0.65],
      ].map(([a, b]) => [a * d, b]),
      mint,
      0.542,
    );
  }
  // Tapered rear stiffeners follow the shell rake from the pedestal
  // to just below the upholstered seam.
  for (const side of [-1, 1]) {
    const rib = [
      [0.09, -0.08],
      [0.172, -0.08],
      [0.255, 0.432],
      [0.249, 0.502],
      [0.225, 0.527],
      [0.191, 0.506],
    ];
    inlay(
      rib.map(([u, v]) => [side * u, v]),
      0xa9babb,
      0.527,
      0.022,
    );
    inlay(
      [
        [0.119, -0.06],
        [0.145, -0.06],
        [0.231, 0.435],
        [0.221, 0.48],
        [0.207, 0.448],
      ].map(([u, v]) => [side * u, v]),
      navy,
      0.529,
    );
  }
  for (const m of g.children.slice(begin)) m.userData.nearOnly = true;
}
function lockLeaf(){
 const g=new T.Group();
 const pipe=(start:number,end:number,r:number,color:number,sides=12)=>{
   drum(g,color,(start+end)/2,0,0,r,end-start,r,sides).rotation.z=Math.PI/2;
 };
 const p=latch.pivot;
 pipe(0,p,grip.radius,gold);
 pipe(p-.345,p-.178,latch.sleeve,0x245667);
 pipe(p-.18,p-.169,.056,0xa9babb);
 pipe(p-.035,p-.002,.058,navy);
 batch(g);
 return g.children[0] as T.Mesh;
}
function seat(g, c, x, y, z, tide = false, folding=false) {
  const shell = new T.Shape();
  shell.moveTo(-0.43, -0.11);
  shell.lineTo(0.173, -0.11);
  shell.quadraticCurveTo(0.255, -0.023, 0.189, 0.052);
  shell.lineTo(-0.17, 0.052);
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
  mesh(g, geo, c, x, y, z).userData.shell = tide;
  if (tide) return tideTrim(g);
  const closeStart = g.children.length;
  // Coachwork profiles are drawn in (forward, up) metres, mirrored by
  // translating the extrusion rather than reversing the winding.
  function flank(side, offset, width, color, outline, bevel = 0) {
    const path = new T.Shape(outline.map(([u, v]) => new T.Vector2(u, v)));
    const panel = new T.ExtrudeGeometry(path, {
      depth: width,
      bevelEnabled: bevel > 0,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 1,
    }).rotateY(-Math.PI / 2);
    mesh(g, panel, color, x + side * offset + width / 2, y, z);
  }
  function axle(a, b, radius, color, up = grip.y, forward = grip.z) {
    const tube = new T.CylinderGeometry(
      radius,
      radius,
      Math.abs(b - a),
      12,
      1,
      a * b < 0,
    );
    // Only the outward face is exposed on nested caps. The bar ends
    // inside its sockets. Keep both faces of collars visible.
    if (Math.abs(a) >= 0.443) {
      const indices = Array.from(tube.index!.array);
      indices.splice(tube.groups[b > 0 ? 1 : 2].start, tube.groups[1].count);
      tube.setIndex(indices);
    }
    mesh(g, tube, color, x + (a + b) / 2, y + up, z + forward).rotation.z =
      Math.PI / 2;
  }
  if(!folding) axle(-0.397, 0.397, grip.radius, gold);
  for (const d of [-1, 1]) {
    flank(
      d,
      0.399,
      0.065,
      navy,
      [
        [-0.425, 0.43],
        [-0.34, 0.402],
        [-0.23, 0.33],
        [-0.09, 0.289],
        [0.12, 0.26],
        [0.22, 0.234],
        [0.26, 0.185],
        [0.248, 0.106],
        [0.18, 0.038],
        [-0.32, 0.006],
        [-0.407, 0.065],
      ],
      0.009,
    );
    flank(d, 0.444, 0.009, mint, [
      [-0.39, 0.378],
      [-0.22, 0.287],
      [-0.076, 0.247],
      [0.128, 0.219],
      [0.2, 0.192],
      [0.219, 0.15],
      [0.175, 0.094],
      [-0.24, 0.079],
      [-0.37, 0.122],
    ]);
    flank(d, 0.45, 0.005, cream, [
      [-0.35, 0.272],
      [-0.16, 0.197],
      [0.16, 0.153],
      [-0.18, 0.16],
      [-0.35, 0.201],
    ]);
    flank(
      d,
      0.399,
      0.066,
      0x245667,
      [
        [-0.246, 0.334],
        [-0.1, 0.306],
        [0.068, 0.294],
        [0.102, 0.278],
        [0.096, 0.258],
        [-0.1, 0.282],
        [-0.24, 0.32],
      ],
      0.007,
    );
    // Brushed yoke connects the pivot shaft to the capped restraint.
    flank(
      d,
      0.399,
      0.044,
      0xa9babb,
      [
        [0.085, 0.169],
        [0.281, 0.423],
        [0.359, 0.372],
        [0.177, 0.107],
      ],
      0.006,
    );
    axle(d * 0.351, d * 0.452, 0.07, gold, 0.15, 0.142);
    axle(d * 0.452, d * 0.456, 0.041, navy, 0.15, 0.142);
    axle(d * 0.456, d * 0.458, 0.019, 0xa9babb, 0.15, 0.142);
    axle(d * 0.351, d * 0.443, 0.067, navy);
    axle(d * 0.443, d * 0.451, 0.046, gold);
    axle(d * 0.451, d * 0.455, 0.027, 0xa9babb);
    if(folding) continue;
    axle(d * 0.178, d * 0.345, grip.radius + 0.002, 0x245667);
    axle(d * 0.169, d * 0.18, 0.056, 0xa9babb);
  }
  for (const part of g.children.slice(closeStart))
    part.userData.nearOnly = true;
  // Match the sweep of the side panel at management distance. Use a
  // plain buffer copy to bypass the full-width chair shell simplifier.
  const farStart = g.children.length;
  for (const d of [-1, 1]) {
    flank(d, 0.4, 0.088, navy, [
      [-0.42, 0.43],
      [-0.18, 0.31],
      [0.22, 0.245],
      [0.26, 0.11],
      [0.18, 0.04],
      [-0.41, 0.02],
    ]);
    const part = g.children.at(-1);
    part.userData.distant = new T.BufferGeometry().copy(part.geometry);
    bar(
      g,
      0xa9babb,
      [x + d * 0.4, y + 0.15, z + 0.142],
      [x + d * 0.4, y + grip.y, z + grip.z],
      0.045,
    );
  }
  if(!folding)bar(
    g,
    gold,
    [x - 0.44, y + grip.y, z + grip.z],
    [x + 0.44, y + grip.y, z + grip.z],
    grip.radius,
  );
  for (const part of g.children.slice(farStart)) part.userData.farOnly = true;
}
// Sunline streamlined coach. Sections run aft to forward along local +Z.
// The underside clears both articulated wheel carriers, seats stay at y=.77.
function coach(car: T.Group) {
  const shell = (c: number, rows: Parameters<typeof loft>[0]) =>
    mesh(car, loft(rows, 20).rotateY(-Math.PI / 2), c);
  // Drop the tub beneath the shoe soles. Keep the original overhang and
  // outside mouldings, and retain every well section at both detail levels.
  const tub: Parameters<typeof loft>[0] = [
    [-1.04, 0.61, 0.04, 0.81],
    [-0.99, 0.605, 0.102, 0.93],
    [-0.79, 0.6, 0.133, 1.01],
    [-0.46, 0.589, 0.12, 1.025],
    [0.055, 0.557, 0.085, 1.024],
    [0.212, 0.509, 0.039, 1.022],
    [0.581, 0.512, 0.038, 1.005],
    [0.67, 0.606, 0.13, 0.98],
    [0.89, 0.64, 0.154, 0.89],
    [1.02, 0.665, 0.148, 0.72],
    [1.1, 0.675, 0.11, 0.47],
    [1.145, 0.67, 0.028, 0.1],
  ];
  const belly = shell(coral, tub);
  belly.userData.distant = loft(tub, 12).rotateY(-Math.PI / 2);
  box(car, navy, 0, 0.59, -0.366, 1.69, 0.139, 1.137);
  box(car, navy, 0, 0.532, 0.392, 1.68, 0.052, 0.382);
  for (const d of [-1, 1]) {
    box(car, navy, d * 0.848, 0.602, 0.38, 0.1, 0.178, 0.52);
    box(car, navy, d * 0.46, 0.588, 0.185, 0.32, 0.17, 0.076);
    for (let j = 0; j < 4; j++)
      box(
        car,
        0xa9babb,
        d * 0.46,
        0.558,
        0.292 + j * 0.07,
        0.475,
        0.004,
        0.016,
      ).userData.nearOnly = true;
  }
  // Raised rear fairing, curved wind deflector and enamel belt mouldings.
  shell(navy, [
    [-1.02, 0.71, 0.085, 0.82],
    [-0.91, 0.804, 0.225, 0.96],
    [-0.77, 0.78, 0.24, 0.97],
    [-0.56, 0.69, 0.096, 0.89],
  ]);
  shell(cream, [
    [0.67, 0.701, 0.035, 0.92],
    [0.726, 0.827, 0.142, 0.95],
    [0.81, 0.815, 0.149, 0.906],
    [0.98, 0.763, 0.102, 0.73],
    [1.095, 0.708, 0.038, 0.32],
  ]);
  for (const s of [-1, 1]) {
    shell(coral, [
      [-1.015, 0.73, 0.055, 0.08, 0, s * 0.81],
      [-0.84, 0.842, 0.216, 0.115, 0, s * 0.899],
      [-0.63, 0.84, 0.228, 0.1, 0, s * 0.931],
      [-0.31, 0.748, 0.128, 0.078, 0, s * 0.948],
      [0.14, 0.688, 0.08, 0.079, 0, s * 0.95],
      [0.5, 0.726, 0.121, 0.083, 0, s * 0.918],
      [0.78, 0.764, 0.165, 0.082, 0, s * 0.866],
      [1.01, 0.714, 0.072, 0.065, 0, s * 0.651],
    ]);
    const piping = new T.CatmullRomCurve3(
      [
        [-0.98, 0.634, 0.924],
        [-0.74, 0.675, 1.005],
        [-0.28, 0.642, 1.014],
        [0.29, 0.635, 1.01],
        [0.75, 0.661, 0.969],
        [1.01, 0.689, 0.749],
        [1.123, 0.68, 0.39],
        [1.15, 0.676, 0],
      ].map(([z, y, x]) => new V(x * s, y, z)),
    );
    mesh(car, new T.TubeGeometry(piping, 26, 0.024, 6, false), gold);
    const lens = group(car, s * 0.557, 0.801, 0.989);
    lens.rotation.set(-0.38, s * 0.39, 0, "YXZ");
    ball(lens, 0xa9babb, 0, 0, 0, 0.164, 0.087, 0.05);
    ball(lens, navy, 0, 0, 0.019, 0.148, 0.072, 0.052);
    ball(lens, 0xfff2c5, 0, 0, 0.046, 0.117, 0.044, 0.042);
    lens.updateMatrix();
    for (const child of [...lens.children]) {
      child.applyMatrix4(lens.matrix);
      car.add(child);
    }
    car.remove(lens);
    ball(car, 0x286075, s * 0.46, 1.441, -0.315, 0.315, 0.15, 0.085);
    // Centre the tapered back plate on the passenger, with a recessed grille.
    const cx = s * 0.46;
    mesh(
      car,
      loft(
        [
          [-0.8, 0.93, 0.035, 0.09],
          [-0.72, 1.06, 0.094, 0.271],
          [-0.61, 1.31, 0.088, 0.317],
          [-0.56, 1.47, 0.08, 0.342],
          [-0.51, 1.534, 0.054, 0.349],
          [-0.44, 1.54, 0.04, 0.323],
        ],
        14,
      ).rotateY(-Math.PI / 2),
      cream,
      cx,
    );
    const inlet = ball(car, navy, cx, 1.244, -0.73, 0.203, 0.178, 0.026);
    inlet.rotation.x = 0.4;
    inlet.userData.nearOnly = true;
    for (let i = -1; i <= 1; i++) {
      const width = i ? 0.116 : 0.15;
      bar(
        car,
        gold,
        [cx - width, 1.245 + i * 0.055, -0.755 + i * 0.022],
        [cx + width, 1.245 + i * 0.055, -0.755 + i * 0.022],
        0.011,
      ).userData.nearOnly = true;
    }
    bar(
      car,
      0xa9babb,
      [cx - 0.267, 1.442, -0.66],
      [cx + 0.267, 1.442, -0.66],
      0.021,
    ).userData.nearOnly = true;
  }
  // Brass wing badge on the prow.
  for (const s of [-1, 1])
    bar(car, gold, [0, 0.766, 1.075], [s * 0.317, 0.858, 0.988], 0.026);
  ball(car, gold, 0, 0.794, 1.077, 0.082, 0.082, 0.03);
}
function carrier(g: T.Group) {
  const rig = new T.Group();
  const steel = 0xa9babb;
  bar(rig, navy, [-0.86, 0.285, 0], [0.86, 0.285, 0], 0.07);
  for (const s of [-1, 1]) {
    const wheel = (
      x: number,
      y: number,
      r: number,
      w: number,
      c: number,
      n = 14,
    ) => {
      const m = drum(rig, c, s * x, y, 0, r, w, r, n);
      m.rotation.z = Math.PI / 2;
      return m;
    };
    wheel(0.65, 0.285, 0.16, 0.159, 0x27323c, 20);
    wheel(0.735, 0.285, 0.118, 0.025, steel).userData.nearOnly = true;
    wheel(0.755, 0.285, 0.083, 0.055, navy);
    wheel(0.792, 0.285, 0.052, 0.065, gold, 8).userData.nearOnly = true;
    bar(rig, steel, [s * 0.821, 0.285, 0], [s * 0.821, 0.52, 0], 0.058);
    bar(rig, navy, [s * 0.82, 0.405, 0], [s * 0.45, 0.507, 0], 0.055);
    // Horizontal guidance rollers touch the outside face of the rail.
    drum(rig, 0x27323c, s * 0.855, 0, 0, 0.08, 0.101, 0.08, 14);
    drum(rig, steel, s * 0.855, 0.163, 0, 0.034, 0.247, 0.034, 8);
    drum(
      rig,
      gold,
      s * 0.855,
      0.066,
      0,
      0.056,
      0.03,
      0.056,
      8,
    ).userData.nearOnly = true;
  }
  batch(rig, true);
  const axle = new T.InstancedMesh(
    (rig.children[0] as T.Mesh).geometry,
    solid,
    8,
  );
  axle.name = "rail-carriers";
  axle.userData.keep = true;
  axle.castShadow = axle.receiveShadow = true;
  axle.instanceMatrix.setUsage(T.DynamicDrawUsage);
  g.add(axle);
  return axle;
}
// Eight pressed panels on a revolving bearing. The exterior and lining
// meet on one rolled perimeter. Each row specifies the strip ending there.
function gondolaRoof(p: T.Group, paint: number) {
  const opal = 0xffedc9;
  function skin(far: boolean) {
    const rows = far
      ? [
          [0, -0.07, navy],
          [0.32, -0.106, paint],
          [0.88, -0.25, paint],
          [1.155, -0.405, paint],
          [1.155, -0.49, navy],
          [0.91, -0.46, cream],
          [0, -0.32, cream],
        ]
      : [
          [0, -0.081, navy],
          [0.234, -0.081, navy],
          [0.29, -0.115, gold],
          [0.57, -0.156, paint, 0.014],
          [0.85, -0.245, paint, 0.024],
          [1.049, -0.335, paint, 0.016],
          [1.136, -0.389, paint],
          [1.158, -0.402, gold],
          [1.161, -0.427, opal],
          [1.15, -0.47, navy],
          [1.132, -0.491, navy],
          [1.085, -0.496, opal],
          [1.018, -0.474, cream],
          [1.01, -0.455, navy],
          [0.9, -0.455, navy],
          [0.881, -0.433, gold],
          [0.736, -0.363, cream, -0.012],
          [0.414, -0.253, cream, -0.015],
          [0.249, -0.244, cream],
          [0.217, -0.264, gold],
          [0.172, -0.265, navy],
          [0.139, -0.283, gold],
          [0, -0.308, opal],
        ];
    const steps = far ? [0, 0.5] : [0, 0.034, 0.333, 0.667, 0.966];
    const sectors = steps.length * 8;
    type Panel = {
      xyz: number[];
      ids: Map<number, number>;
      triangles: number[];
    };
    const parts = new Map<number, Panel>();
    const point = (i: number, j: number) => {
      const [r, h, , lift = 0] = rows[i];
      const u = steps[j % steps.length];
      const a = (tau * (Math.floor(j / steps.length) + u)) / 8;
      return [
        r * Math.cos(a),
        h + lift * Math.sin(Math.PI * u),
        r * Math.sin(a),
      ];
    };
    // Duplicate only material seams and creases, then keep the whole
    // roof in the cabin's existing instanced draw.
    function index(part: Panel, i: number, j: number) {
      j %= sectors;
      const key = i * sectors + j;
      const known = part.ids.get(key);
      if (known !== undefined) return known;
      const k = part.ids.size;
      part.xyz.push(...point(i, j));
      part.ids.set(key, k);
      return k;
    }
    for (let i = 1; i < rows.length; i++)
      for (let j = 0; j < sectors; j++) {
        let color = rows[i][2];
        if (!far) {
          const segment = j % steps.length;
          const seam = segment === 0 || segment === steps.length - 1;
          if (i >= 3 && i <= 6)
            color = seam
              ? gold
              : Math.floor(j / steps.length) % 2
                ? paint
                : cream;
          if (i >= 16 && i <= 18 && seam) color = gold;
          if (i === 17 && !seam && Math.floor(j / steps.length) % 2 === 1)
            color = 0xfff2df;
          if (i === 18 && segment === 2) color = mint;
          if (i === 8 && seam) color = gold;
        }
        if (!parts.has(color))
          parts.set(color, { xyz: [], ids: new Map(), triangles: [] });
        const part = parts.get(color)!;
        const a = index(part, i - 1, j),
          b = index(part, i - 1, j + 1),
          c = index(part, i, j),
          d = index(part, i, j + 1);
        if (rows[i - 1][0] > 0) part.triangles.push(a, b, c);
        if (rows[i][0] > 0) part.triangles.push(b, d, c);
      }
    for (const [color, part] of parts) {
      const geo = new T.BufferGeometry();
      geo.setAttribute("position", new T.Float32BufferAttribute(part.xyz, 3));
      geo.setIndex(part.triangles);
      geo.computeVertexNormals();
      mesh(p, geo, color).userData[far ? "farOnly" : "nearOnly"] = true;
    }
  }
  skin(false);
  skin(true);
  const axle = drum(p, navy, 0, 0, 0, 0.156, 0.406, 0.156, 16);
  axle.rotation.x = Math.PI / 2;
  drum(p, gold, 0, 0, 0.217, 0.128, 0.038, 0.128, 16).rotation.x = Math.PI / 2;
  drum(p, 0xa9babb, 0, 0, 0.246, 0.066, 0.028, 0.066, 8).rotation.x =
    Math.PI / 2;
}
// Keep the deck outside the swept hull. At its lowest point the floor
// extends to z=1.56 and its chamfer reaches z=1.623 at deck height.
function wheelLanding(g: T.Group) {
  box(g, navy, 0, 0.367, 2.49, 5, 0.506, 1.62);
  const detail = (m: T.Mesh) => {
    m.userData.nearOnly = true;
  };
  box(g, 0x9b6036, 0, 0.649, 2.49, 5, 0.06, 1.62).userData.farOnly = true;
  for (let j = 0; j < 9; j++) {
    detail(
      box(
        g,
        [0x874332, 0x9b6036, 0xb45b30, 0x9b6036][j % 4],
        0,
        0.65,
        1.77 + j * 0.18,
        4.966,
        0.06,
        0.175,
      ),
    );
  }
  for (const z of [1.72, 3.26])
    detail(box(g, gold, 0, 0.682, z, 4.97, 0.009, 0.031));
  for (let j = 0; j < 4; j++) {
    const h = 0.68 - 0.09 * j,
      z = 3.5 + 0.38 * j;
    box(g, cream, 0, (h + 0.26) / 2, z, 5, h - 0.26, j === 0 ? 0.4 : 0.38);
    detail(box(g, navy, 0, h + 0.003, z + 0.123, 4.72, 0.008, 0.048));
    detail(box(g, 0xc99643, 0, h - 0.018, z + 0.19, 4.98, 0.033, 0.012));
  }
  for (const d of [-1, 1]) {
    const x = d * 2.39;
    const joints = [
      [2.14, 0.68],
      [3.42, 0.68],
      [4.46, 0.41],
    ];
    for (const [z, h] of joints) {
      drum(g, navy, x, h + 0.426, z, 0.062, 0.86, 0.046, 10);
      detail(drum(g, 0xc99643, x, h + 0.073, z, 0.096, 0.18, 0.075, 10));
      detail(drum(g, gold, x, h + 0.855, z, 0.081, 0.058, 0.081, 10));
      if (z !== 3.42) {
        drum(g, 0xffedc9, x, h + 0.973, z, 0.072, 0.18, 0.089, 10);
        detail(drum(g, navy, x, h + 1.09, z, 0.112, 0.064, 0.045, 10));
        detail(drum(g, gold, x, h + 1.13, z, 0.039, 0.027, 0.019, 8));
      }
    }
    for (let i = 0; i < 2; i++) {
      const [a, h] = joints[i],
        [b, k] = joints[i + 1];
      const point = (u: number, v: number) => [
        x,
        h + (k - h) * u + v,
        a + (b - a) * u,
      ];
      for (const [v, r, color] of [
        [0.853, 0.05, 0x653c31],
        [0.754, 0.024, gold],
        [0.165, 0.033, navy],
      ])
        bar(g, color, point(0, v), point(1, v), r);
      // A sunrise fan follows the pitch of the upper and lower handrails.
      const arc = (t: number) =>
        point(0.5 + 0.34 * Math.cos(t), 0.165 + 0.41 * Math.sin(t));
      for (let j = 0; j < 12; j++)
        detail(
          bar(
            g,
            mint,
            arc((j * Math.PI) / 12),
            arc(((j + 1) * Math.PI) / 12),
            0.022,
          ),
        );
      for (let j = 1; j < 8; j++)
        detail(
          bar(
            g,
            j === 4 ? gold : navy,
            point(0.5, 0.165),
            arc((j * Math.PI) / 8),
            0.015,
          ),
        );
      for (const u of [0.12, 0.88])
        bar(g, navy, point(u, 0.165), point(u, 0.754), 0.021);
      const [cx, cy, cz] = point(0.5, 0.165);
      const boss = drum(g, gold, cx, cy, cz, 0.081, 0.075, 0.081, 12);
      boss.rotation.z = Math.PI / 2;
      detail(boss);
    }
  }
}
// Partition the existing opaque instance matrices before the renderer
// uploads them. Shadows see all cabins. Only the matching colour pass
// draws the visible prefix. Never reorder the transparent glazing.
function cabinVisibility(
  hub: T.Group,
  pods: T.Group[],
  shells: T.InstancedMesh[],
) {
  const clip = new T.Matrix4(),
    frustum = new T.Frustum(),
    bound = new T.Sphere();
  const visible = new Uint8Array(shells.length);
  let active: T.Camera | undefined;
  shells.forEach((shell, i) => {
    const count = shell.count;
    shell.onBeforeRender = (_renderer, _scene, cam) => {
      shell.count = cam === active ? visible[i] : count;
    };
    shell.onAfterRender = () => {
      shell.count = count;
    };
  });
  return (camera: T.Camera) => {
    active = camera;
    hub.updateWorldMatrix(true, false);
    clip
      .multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
      .multiply(hub.matrixWorld);
    frustum.setFromProjectionMatrix(clip);
    for (const [i, shell] of shells.entries()) {
      let front = 0,
        back = shell.count;
      for (let j = i; j < pods.length; j += shells.length) {
        const m = pods[j].matrix;
        bound.center.set(0, -1.1, 0).applyMatrix4(m);
        bound.radius = 1.68;
        const slot = frustum.intersectsSphere(bound) ? front++ : --back;
        shell.setMatrixAt(slot, m);
      }
      visible[i] = front;
      shell.instanceMatrix.needsUpdate = true;
    }
  };
}
// A fixed concourse, separate from the lift. The inner edge follows the
// opening and the outer edge meets the straight stairs without a seam.
function auroraStation(g: T.Group, exit: number) {
  const { deck, run, count } = steps;
  const front = towerFront,
    lip = 2.81,
    half = 4.92;
  const panel = (
    color: number,
    outer: number,
    inner: number,
    top: number,
    bottom: number,
    square = false,
  ) => {
    const geo = new T.BufferGeometry(),
      p: number[] = [],
      indices: number[] = [];
    for (let i = 0; i <= 192; i++) {
      const a = (i * tau) / 192,
        x = Math.sin(a),
        z = Math.cos(a);
      const r = square ? front / Math.max(Math.abs(x), Math.abs(z)) : outer;
      p.push(x * r, top, z * r, x * inner, bottom, z * inner);
      if (i) {
        const n = 2 * i;
        indices.push(n - 2, n, n + 1, n - 2, n + 1, n - 1);
      }
    }
    geo.setAttribute("position", new T.Float32BufferAttribute(p, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    mesh(g, geo, color);
  };
  panel(0x944c24, front, lip + 0.077, deck, deck, true);
  panel(gold, lip + 0.077, lip, deck, deck);
  panel(navy, lip, lip, deck, 0.26);
  box(g, navy, 0, 0.75, -front + 0.04, 2 * front, 1.02, 0.08);
  for (const side of [-1, 1]) {
    const x = (side * (front + half)) / 2;
    box(g, navy, x, 0.728, 0, half - front, 0.97, 2 * front);
    box(g, 0x944c24, x, deck - 0.025, 0, half - front, 0.05, 2 * front);
    for (let i = 0; i <= 6; i++) {
      const z = front - 0.12 - (i * (2 * front - 0.24)) / 6;
      drum(
        g,
        navy,
        side * (half - 0.08),
        deck + 0.46,
        z,
        0.046,
        0.92,
        0.046,
        8,
      );
      drum(
        g,
        gold,
        side * (half - 0.08),
        deck + 0.85,
        z,
        0.061,
        0.071,
        0.061,
        8,
      ).userData.nearOnly = true;
    }
    for (const h of [0.43, 0.94])
      box(
        g,
        h > 0.8 ? gold : mint,
        side * (half - 0.08),
        deck + h,
        0,
        0.076,
        0.076,
        2 * front - 0.12,
      );
  }
  for (let i = -4; i <= 4; i++)
    drum(
      g,
      navy,
      i * 1.208,
      deck + 0.46,
      -front + 0.062,
      0.046,
      0.92,
      0.046,
      8,
    );
  for (const h of [0.43, 0.94])
    box(
      g,
      h > 0.8 ? gold : mint,
      0,
      deck + h,
      -front + 0.062,
      2 * half - 0.08,
      0.076,
      0.076,
    );
  // Offset the copper nosing onto the riser so a planted foot lies flat.
  for (let i = 1; i <= count; i++) {
    const y = stepLevel(i),
      z = stepZ(i);
    const width = i === count ? 0.064 : run;
    const centre = z + (run - width) / 2;
    box(g, navy, 0, (y + 0.2) / 2, centre, half * 2, y - 0.24, width);
    box(
      g,
      i % 2 ? 0xb45b30 : 0x944c24,
      0,
      y - 0.02 - (i === count ? 0.002 : 0),
      centre,
      half * 2,
      0.04,
      width,
    );
    box(g, gold, 0, y - 0.046, z + run / 2 + 0.004, half * 2, 0.026, 0.009);
    if (i === count) continue;
    for (const [x, paint] of [
      [-0.71, mint],
      [exit || 0.71, blue],
    ]) {
      box(g, paint, x, y - 0.105, z + run / 2 + 0.003, 1.12, 0.083, 0.009);
      for (const offset of [-0.43, 0.43])
        box(
          g,
          cream,
          x + offset,
          y - 0.105,
          z + run / 2 + 0.009,
          0.052,
          0.078,
          0.006,
        ).userData.nearOnly = true;
    }
    for (let j = -5; j <= 5; j++)
      box(
        g,
        0x613e27,
        j * 0.83 + (i % 2 ? 0.22 : -0.22),
        y + 0.0005,
        z,
        0.01,
        0.002,
        run - 0.006,
      ).userData.nearOnly = true;
  }
}

// One mounting schedule drives both the lens and its night-time halo.
export const auroraSpan = 0.8;
export function auroraLights(
  place: (x: number, y: number, z: number, amber: boolean) => void,
) {
  for (let i = 1; i <= 31; i++) {
    const radius = i === 31 ? 2.41 : Math.SQRT2 * auroraSpan + 0.235;
    for (const sign of [-1, 1])
      place(
        sign * radius * Math.SQRT1_2,
        i === 31 ? 30.85 : i === 30 ? 29.8 : i,
        radius * Math.SQRT1_2,
        i % 4 === 0,
      );
  }
}

// The carriage runs on replaceable sliding shoes. Its annular box section
// keeps a through bore at both LODs, including the underside and edge rolls.
function auroraCarriage(pad: T.Group) {
  const steel = 0xa9babb,
    brass = 0xc99643,
    rubber = 0x223139;
  function profile(color: number, points: number[][], nearOnly = false) {
    const path = points.map(([r, y]) => new T.Vector2(r, y));
    const shell = mesh(pad, new T.LatheGeometry(path, 72), color);
    if (nearOnly) shell.userData.nearOnly = true;
    else {
      // The far rings share angular divisions and seam positions. Retain
      // the underside bend and inner wall, omit only intermediate bevels.
      const coarse =
        color === steel
          ? path
          : path.length === 4 && color === navy
            ? [path[0], path[1], path[3]]
            : [path[0], path[path.length - 1]];
      shell.userData.distant = new T.LatheGeometry(coarse, 20);
    }
  }
  // Trace the skin from the lower flange up the outside, then inward
  // along the walking surface. Separate strips keep the hard edges crisp.
  profile(navy, [
    [1.47, -0.26],
    [2.42, -0.26],
    [2.58, -0.21],
    [2.655, -0.145],
  ]);
  profile(gold, [
    [2.655, -0.145],
    [2.69, -0.118],
    [2.69, -0.086],
  ]);
  profile(mint, [
    [2.69, -0.086],
    [2.71, -0.055],
    [2.71, 0.14],
    [2.69, 0.166],
  ]);
  profile(cream, [
    [2.69, 0.166],
    [2.72, 0.19],
    [2.72, 0.223],
    [2.69, 0.26],
  ]);
  profile(navy, [
    [2.69, 0.26],
    [2.57, 0.26],
  ]);
  profile(brass, [
    [2.57, 0.26],
    [2.54, 0.26],
  ]);
  profile(0x44757a, [
    [2.54, 0.26],
    [1.52, 0.26],
  ]);
  profile(steel, [
    [1.52, 0.26],
    [1.47, 0.23],
    [1.47, -0.26],
  ]);
  profile(
    steel,
    [
      [1.65, -0.26],
      [1.65, -0.32],
      [1.84, -0.32],
      [1.84, -0.26],
    ],
    true,
  );
  // A curved, tapered wing inlay on each fascia bay. Build the face on
  // the same chord grid as the skin so the tips stay flush.
  for (let i = 0; i < 6; i++) {
    const angle = (i * tau) / 6;
    const radial = (r: number, y: number, offset = 0) =>
      [r * Math.sin(angle + offset), y, r * Math.cos(angle + offset)] as const;
    for (const sign of [-1, 1]) {
      const verts: number[] = [],
        indices: number[] = [];
      for (let j = 0; j <= 5; j++) {
        const h = 0.026 + 0.018 * j;
        const a = (sign * (j + 0.05) * tau) / 72;
        for (const y of [h - 0.086 + 0.008 * j, h + 0.045 - 0.011 * j])
          verts.push(...radial(2.719, y, a));
        const n = j * 2;
        if (j)
          indices.push(
            ...(sign === 1
              ? [n - 2, n, n + 1, n - 2, n + 1, n - 1]
              : [n - 2, n + 1, n, n - 2, n - 1, n + 1]),
          );
      }
      const wing = new T.BufferGeometry();
      wing.setAttribute("position", new T.Float32BufferAttribute(verts, 3));
      wing.setIndex(indices);
      wing.computeVertexNormals();
      mesh(pad, wing, cream).userData.nearOnly = true;
      const fin = box(
        pad,
        navy,
        ...radial(2.11, -0.318, sign * 0.17),
        0.085,
        0.118,
        0.72,
      );
      fin.rotation.y = angle + sign * 0.17;
      fin.userData.nearOnly = true;
      const bolt = drum(
        pad,
        steel,
        ...radial(2.41, -0.396, sign * 0.17),
        0.063,
        0.042,
        0.063,
        6,
      );
      bolt.userData.nearOnly = true;
    }
    const badge = box(pad, gold, ...radial(2.725, 0.037), 0.133, 0.133, 0.029);
    badge.rotation.set(0, angle, Math.PI / 4, "YXZ");
    badge.userData.nearOnly = true;
    const plinth = box(pad, steel, ...radial(2, 0.278), 0.72, 0.036, 0.46);
    plinth.rotation.y = angle;
    plinth.userData.nearOnly = true;
    // Curved access plates between the seat mounts. Closed gasket,
    // paired captive fasteners and inset lifting slot follow the deck.
    const h = angle + tau / 12;
    const cover = (color: number, r: number, half: number, y: number) => {
      const arc = new T.LatheGeometry(
        [new T.Vector2(r, y), new T.Vector2(3.98 - r, y)],
        6,
        h - half,
        2 * half,
      );
      mesh(pad, arc, color).userData.nearOnly = true;
    };
    cover(rubber, 2.337, 0.181, 0.263);
    cover(0x557b81, 2.315, 0.172, 0.266);
    for (const sign of [-1, 1]) {
      const fastener = drum(
        pad,
        steel,
        ...radial(2.216, 0.271, tau / 12 + sign * 0.123),
        0.033,
        0.012,
        0.033,
        6,
      );
      fastener.userData.nearOnly = true;
    }
    for (const [color, r, y, w] of [
      [rubber, 1.793, 0.271, 0.076],
      [steel, 1.797, 0.275, 0.024],
    ]) {
      const pull = box(pad, color, ...radial(r, y, tau / 12), 0.204, 0.01, w);
      pull.rotation.y = h;
      pull.userData.nearOnly = true;
    }
    // Raised tread strips on the foot side of each seat.
    for (let j = 0; j < 4; j++) {
      const strip = box(
        pad,
        rubber,
        ...radial(2.27 + j * 0.066, 0.258),
        0.67,
        0.009,
        0.033,
      );
      strip.rotation.y = angle;
      strip.userData.nearOnly = true;
    }
  }
  for (const s of [-1, 1]) {
    // The track face is at |x|=1.3425. Leave 5 mm running clearance.
    box(pad, rubber, s * 1.38, -0.125, 0, 0.065, 0.63, 0.24);
    box(pad, steel, s * 1.463, -0.125, 0, 0.101, 0.632, 0.34);
    box(pad, navy, s * 1.65, -0.354, 0, 0.365, 0.18, 0.34);
    for (const z of [-0.19, 0.19]) {
      box(
        pad,
        brass,
        s * 1.402,
        -0.125,
        z,
        0.219,
        0.58,
        0.063,
      ).userData.nearOnly = true;
      for (const y of [-0.31, 0.07]) {
        const nut = drum(
          pad,
          steel,
          s * 1.394,
          y,
          z * 1.22,
          0.043,
          0.035,
          0.043,
          6,
        );
        nut.rotation.x = Math.PI / 2;
        nut.userData.nearOnly = true;
      }
    }
  }
}

export type ConstructionSpan = {
  curve: T.Curve<T.Vector3>;
  length: number;
  roll: (u: number) => number;
  segment: (u: number) => number;
};
// Preserve original finish attributes while changing only the diffuse tint.
function tint(
  g: T.Group,
  first: number,
  b: Building,
  index: number,
  primary: number,
  secondary: number,
) {
  if (!b.paint) return;
  for (const child of g.children.slice(first)) {
    if (!(child instanceof T.Mesh) || !child.material.color) continue;
    const hex = child.material.color.getHex();
    if (hex === primary || hex === secondary)
      child.userData.paint = new T.Color(
        b.paint[index + (hex === secondary ? 1 : 0)],
      );
  }
}
class WindowCurve extends T.Curve<T.Vector3> {
  path: T.Curve<T.Vector3>;
  lo: number;
  hi: number;
  constructor(path: T.Curve<T.Vector3>, lo: number, hi: number) {
    super();
    this.path = path;
    this.lo = lo;
    this.hi = hi;
  }
  getPoint(t: number, v = new V()) {
    return this.path.getPointAt(this.lo + (this.hi - this.lo) * t, v);
  }
  getPointAt(t: number, v = new V()) {
    return this.getPoint(t, v);
  }
}
// Shared by the train, the finished ride and bounded construction spans.
export function trackAssembly(
  g: T.Group,
  b: Building,
  track: ReturnType<typeof rail> | ConstructionSpan,
  closed = true,
) {
  const custom = "roll" in track,
    count = custom ? Math.max(3, Math.ceil(track.length * 2.45)) : 260,
    ties = custom ? Math.ceil(track.length / 1.05) : 100;
  const pose = (u) => {
    let p = track.curve.getPointAt(u),
      d = track.curve.getTangentAt(u),
      side = new V(d.z, 0, -d.x).normalize();
    const bank = custom ? track.roll(u) : 0;
    if (bank) side.applyAxisAngle(d, bank);
    return { p, d, side, bank };
  };
  if (custom) {
    const idx = (u: number) =>
      "segment" in track
        ? track.segment(u)
        : Math.floor(track.curve.getUtoTmapping(u, 0) * b.points.length) %
          b.points.length;
    const span = "segment" in track ? b.points[idx(0)]?.[6] : 0;
    const holes =
      "holes" in track
        ? track.holes
        : span < 0 && !(track.curve instanceof WindowCurve)
          ? [{ start: 0, end: Math.min(1, -span / track.length) }]
          : [];
    if (holes.length) {
      let lo = 0;
      for (const cut of [...holes, { start: 1, end: 1 }]) {
        const hi = cut.start;
        if ((hi - lo) * track.length > 0.08) {
          const begin = lo,
            map = (t: number) => begin + (hi - begin) * t;
          const piers = (b.piers ?? [])
            .filter((p) => p.u >= begin && p.u < hi)
            .map((p) => ({ ...p, u: (p.u - begin) / (hi - begin) }));
          trackAssembly(
            g,
            { ...b, piers },
            {
              curve: new WindowCurve(track.curve, begin, hi),
              length: (hi - begin) * track.length,
              roll: (t) => track.roll(map(t)),
              segment: (t) => idx(map(t)),
            },
            false,
          );
        }
        lo = cut.end;
      }
      return { pose, custom };
    }
  }
  const railStart = g.children.length;
  for (let side of [-1, 1]) {
    let pts = Array.from(
      { length: custom ? count + (closed ? 0 : 1) : 180 },
      (_, i) => {
        let q = pose(i / (custom ? count : 180));
        return q.p.addScaledVector(q.side, 0.65 * side);
      },
    );
    mesh(
      g,
      new T.TubeGeometry(
        new T.CatmullRomCurve3(pts, closed),
        count,
        0.125,
        8,
        closed,
      ),
      coral,
    );
  }
  mesh(
    g,
    new T.TubeGeometry(track.curve, count, 0.21, 8, closed),
    navy,
    0,
    -0.34,
  );
  for (let i = 0; i < ties; i++) {
    let { p, d, bank } = pose(i / ties);
    const tie = box(g, cream, p.x, p.y - 0.14, p.z, 1.7, 0.18, 0.22);
    tie.lookAt(
      p
        .clone()
        .add(d)
        .add(new V(0, -0.14, 0)),
    );
    if (bank) tie.rotateZ(bank);
    if (custom) {
      const j =
        "segment" in track
          ? track.segment(i / ties)
          : Math.floor(
              track.curve.getUtoTmapping(i / ties, 0) * b.points.length,
            );
      const drive = b.points[j][4];
      if (drive) {
        const strip = box(
          g,
          drive === 1 ? gold : drive === 2 ? mint : navy,
          p.x,
          p.y - 0.04,
          p.z,
          0.24,
          0.11,
          0.74,
        );
        strip.lookAt(
          p
            .clone()
            .add(d)
            .add(new V(0, -0.04, 0)),
        );
        strip.rotateZ(bank);
      }
    }
  }
  tint(g, railStart, b, 0, coral, navy);
  const postStart = g.children.length;
  const piers = custom
    ? (b.piers ?? [])
    : Array.from({ length: 20 }, (_, i) => ({ u: i / 20, base: 0 }));
  for (const { u, base } of piers) {
    const { p, d, side } = pose(u);
    {
      drum(
        g,
        mint,
        p.x,
        (p.y + base) / 2,
        p.z,
        0.19,
        p.y - base - 0.25,
        0.15,
        10,
      );
      drum(g, cream, p.x, base + 0.39, p.z, 0.45, 0.5);
      drum(g, 0xa9babb, p.x, p.y - 0.52, p.z, 0.245, 0.26);
      drum(g, navy, p.x, base + 0.66, p.z, 0.34, 0.07, 0.34, 12);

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

  tint(g, postStart, b, 2, mint, navy);
  return { pose, custom };
}
export function model(b: Building, platformOnly = false) {
  let root = new T.Group(),
    g = group(root, 0, b.h),
    k = b.k,
    r = types[k][1] * 2,
    c = palette[(k + 2) % 5];
  root.position.set(b.x, 0, b.z);
  root.rotation.y = b.a;
  let prepareCabins: ((camera: T.Camera) => void) | undefined;
  let seats: T.Group[] = [],
    tick = (t: number, acc = 0) => {},
    duration = b.cycle;
  const eye = (o, x, y, z, angle = Math.PI) => {
    let e = group(o, x, y, z);
    e.rotation.y = angle;
    seats.push(e);
  };
  if (queues(k)) {
    if (freeTrack(b)) {
      box(g, navy, 0, -b.h / 2 + 0.06, 18, 17.9, b.h + 0.24, 7.9);
      box(g, 0xe5b58d, 0, 0.19, 18, 17.7, 0.1, 7.7);
    } else {
      box(
        g,
        navy,
        0,
        -b.h / 2 + 0.06,
        0,
        2 * r - 0.25,
        b.h + 0.24,
        2 * r - 0.25,
      );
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
      if (isRide(k)) {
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
          for (let f of k === 4 ? [] : k === 5 ? [0.82] : [0.82, 0.77, 0.44])
            ring(g, gold, r * f, 0.31, 0.05).rotation.x = Math.PI / 2;
        }
        const fences: T.Mesh[] = [];
        for (let i = 0; i < 4; i++) {
          let edge = group(g);
          edge.rotation.y = (i * Math.PI) / 2;
          for (let d of [-1, 1]) {
            const opening = fenceOpening(k, b.exitOffset, i, d);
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
          if (k === 5 || k === 3) {
            // Keep each fence's original static geometry and LOD for
            // inspection, but submit all four sides with one material.
            edge.updateMatrix();
            const fence = edge.children[0] as T.Mesh;
            fence.geometry.applyMatrix4(edge.matrix);
            fence.geometry.userData.detail.applyMatrix4(edge.matrix);
            fences.push(fence);
            g.remove(edge);
          }
        }
        if (fences.length) {
          const runs = fences.map((m) => m.geometry);
          const near = mergeGeometries(runs, true);
          near.userData.detail = mergeGeometries(
            runs.map((m) => m.userData.detail),
            true,
          );
          const rails = new T.Mesh(near, solid);
          rails.name = k === 3 ? "laurel-fences" : "tide-fences";
          rails.castShadow = rails.receiveShadow = rails.userData.keep = true;
          g.add(rails);
        }
      }
    }
    if (k === 1 && b.gates) {
      for (const exit of [false, true]) {
        const o = gates[b.gates[+exit]],
          dir = o.a ? Math.sign(o.x) : 0;
        const gate = group(g, o.x - dir * 3.1, 0, o.a ? o.z : 22);
        gate.rotation.y = o.a;
        threshold(gate, 0, 0, exit, false);
        for (const side of [-1, 1])
          stationRail(gate, side * 1.04, 0, exit ? blue : mint);
        const reach = o.a ? 1.1 : 0.18;
        if (o.a || b.h)
          box(
            gate,
            cream,
            0,
            0.08 - b.h / 2,
            reach / 2,
            2.36,
            0.16,
            Math.hypot(reach, b.h),
          ).rotation.x = Math.atan2(b.h, reach);
        batch(gate, true);
      }
    } else if (isRide(k)) {
      const label =
        ["", "SKYLINE", "AURORA", "LAUREL", "ZENITH", "TIDAL", "CORSAIR"][k] ??
        festivalInfo[k]?.label ??
        types[k][0];
      enamel(g, label, 0, 3.04, r - 0.13, 3.56);
      for (const side of [-1, 1]) {
        const x = side * (festivalInfo[k] ? festivalPier : 1.64);
        drum(g, navy, x, 1.77, r - 0.31, 0.085, 3.1);
        // A fluted pier with a shielded opal lens below the fascia.
        const z = r - 0.31;
        for (const y of [0.49, 2.19, 2.57])
          drum(g, 0xc99643, x, y, z, 0.124, 0.075, 0.116, 12);
        drum(g, 0xffedc9, x, 2.38, z, 0.101, 0.318, 0.101, 12);
        for (let n = 0; n < 6; n++) {
          const angle = (n * Math.PI) / 3;
          drum(
            g,
            navy,
            x + 0.103 * Math.cos(angle),
            2.38,
            z + 0.103 * Math.sin(angle),
            0.012,
            0.34,
            0.012,
            5,
          ).userData.nearOnly = true;
        }
        const cove = lathe(g, navy, x, 0.245, z, [
          [0.145, 0],
          [0.145, 0.11],
          [0.118, 0.18],
          [0.105, 0.25],
          [0.093, 0.3],
        ]);
        cove.userData.nearOnly = true;
        bar(g, gold, [x, 2.21, r - 0.31], [x * 0.61, 2.89, r - 0.31], 0.046);
      }
      box(
        g,
        navy,
        0,
        3.04,
        r - 0.29,
        festivalInfo[k] ? 4.42 : 3.64,
        0.68,
        0.25,
      );
      box(
        g,
        gold,
        0,
        3.41,
        r - 0.29,
        festivalInfo[k] ? 4.61 : 3.83,
        0.065,
        0.49,
      );
      if (festivalInfo[k]) {
        const transit = remoteStation(k);
        const shift = transit ? 0 : b.exitOffset || 0;
        for (const rear of transit ? [false, true] : [false]) {
          // Rotate the entire exit including chevrons and rail details.
          const deck = rear ? group(g) : g;
          if (rear) deck.rotation.y = Math.PI;
          for (const x of festivalRails(shift, rear))
            stationRail(
              deck,
              x,
              r,
              rear || (shift ? Math.abs(x) > 2 : !transit && x > 0)
                ? blue
                : mint,
            );
          for (const lane of [-0.78, 0.78]) {
            threshold(
              deck,
              lane,
              r,
              rear || (!transit && !shift && lane > 0),
              false,
              transit,
            );
            if (shift) threshold(deck, shift + lane, r, true, false);
          }
          if (shift && b.h)
            box(deck, cream, shift, -b.h / 2, r, 3, 0.15, 2).rotation.x =
              Math.atan(b.h / 2);
          if (rear) {
            if (b.h)
              box(deck, cream, 0, -b.h / 2, r, 3, 0.15, 2).rotation.x =
                Math.atan(b.h / 2);
            batch(deck, true);
          }
        }
      } else
        for (const exit of [false, true]) {
          const x = exit ? b.exitOffset || 0.71 : -0.71;
          threshold(g, x, r, exit, k === 3 && Math.abs(x) < 1);
          if (exit && b.exitOffset) {
            for (const side of [-1, 1])
              stationRail(g, x + side * stile.split, r, blue);
            if (b.h)
              box(g, cream, x, -b.h / 2, r, 1.6, 0.15, 2).rotation.x =
                Math.atan(b.h / 2);
          }
        }
    }
    if (
      !(festivalInfo[k] && isRide(k)) &&
      k !== 7 &&
      k !== 8 &&
      !(k === 1 && b.gates)
    )
      for (let i of [-1, 0, 1])
        stationRail(g, i * 2 * stile.shared, r, i === 1 ? blue : mint);
    if (b.h && !b.gates)
      box(g, cream, 0, -b.h / 2, r, 3, 0.15, 2).rotation.x = Math.atan(b.h / 2);
  }
  if (!k) {
    box(g, 0xffd6a2, 0, 0.047, 0, 4, 0.094, 4);
  }
  if (k === 1) {
    if (platformOnly) {
      const start = g.children.length;
      pavilion(g);
      tint(g, start, b, 6, mint, 0xc99643);
      batch(g);
      return {
        root,
        tick,
        seats,
        duration,
        detail: bindLOD(root),
        prepareCabins,
      };
    }
    const track = rail(b.points, b.bend);
    duration = track.time;
    const { pose, custom } = trackAssembly(g, b, track);
    const start = g.children.length;
    pavilion(g);
    tint(g, start, b, 6, mint, 0xc99643);
    const axle = carrier(g),
      frame = new T.Object3D(),
      length = track.curve.getLength();
    // The moulded body is identical on all four cars. Bake its normals
    // once, before sharing either level of detail within this train.
    const mould = new T.Group();
    coach(mould);
    for (const x of [-0.46, 0.46]) seat(mould, navy, x, 0.77, 0);
    tint(mould, 0, b, 4, coral, navy);
    batch(mould, true);
    const body = mould.children[0] as T.Mesh;
    for (const geo of [body.geometry, body.geometry.userData.detail]) {
      const a = geo.attributes.position;
      for (let i = 0; i < a.count; i++) {
        const z = a.getZ(i);
        a.setZ(i, z - Math.sign(z) * Math.max(0, Math.abs(z) - 0.55) * 0.38);
      }
      geo.computeVertexNormals();
    }
    // Create the crash-test occupants only on the first trial. Their harness
    // stays attached to the hip, while the torso and neck share physics pivots.
    function occupant(car: T.Group, x: number, slot: number) {
      const base = group(car, x, 0, 0),
        chest = group(base, 0, 1.29),
        head = group(base, 0, 1.84);
      const amber = 0xffae19,
        black = 0x242738;
      for (const sign of [-1, 1]) {
        ball(base, black, 0.105 * sign, 0.94, 0.14, 0.095, 0.09, 0.25);
        box(base, amber, 0.105 * sign, 0.75, 0.36, 0.14, 0.32, 0.14);
        box(base, black, 0.105 * sign, 0.57, 0.41, 0.16, 0.12, 0.25);
        ball(chest, amber, sign * 0.22, 0.02, 0.025, 0.08, 0.21, 0.09);
        ball(chest, black, sign * 0.21, -0.125, 0.16, 0.078, 0.075, 0.17);
        box(
          chest,
          black,
          0.12 * sign,
          0,
          0.134,
          0.051,
          0.44,
          0.026,
        ).rotation.z = -sign * 0.16;
      }
      ball(chest, amber, 0, 0, 0, 0.212, 0.31, 0.155);
      box(chest, black, 0, 0.28, 0, 0.13, 0.18, 0.12);
      box(chest, cream, 0, 0, 0.158, 0.14, 0.15, 0.018);
      ball(head, amber, 0, 0, 0, 0.178, 0.205, 0.176);
      box(head, black, 0, 0, 0.155, 0.225, 0.062, 0.04);
      for (const sign of [-1, 1])
        for (const z of [-1, 1])
          for (const y of [-1, 1])
            box(
              head,
              z === y ? black : cream,
              0.166 * sign,
              0.044 * y,
              0.044 * z,
              0.026,
              0.087,
              0.087,
            );
      for (const part of [base, chest, head]) batch(part);
      return (e: Building["incident"], acc: number, t: number) => {
        base.visible = !!b.test && root.userData.hideDummy !== slot;
        if (!base.visible) return;
        const carPose = e && transform(e, Math.floor(slot / 2) * 5, acc);
        for (const item of [chest, head]) {
          const upper = item === head;
          if (carPose) {
            const m = transform(
              e,
              Math.floor(slot / 2) * 5 + (slot % 2) * 2 + (upper ? 2 : 1),
              acc,
            );
            const inv = carPose.q.clone().invert();
            item.position.copy(m.p).sub(carPose.p).applyQuaternion(inv);
            item.position.x -= x;
            item.quaternion.copy(inv).multiply(m.q);
          } else {
            const a = freeTrack(b) ? trialProfile(b.points) : null;
            const sample =
              a?.samples[
                Math.floor(a.at(t) * a.samples.length) % a.samples.length
              ];
            item.position.set(0, upper ? 1.84 : 1.29, 0);
            const flex = upper ? 0.085 : 0.045;
            item.rotation.set(
              (-flex * (sample?.longitudinal ?? 0)) / 6,
              0,
              flex * (sample?.lateral ?? 0),
            );
          }
        }
      };
    }
    for (let j = 0; j < 4; j++) {
      const car = group(g);
      for (const x of [-0.46, 0.46]) eye(car, x, 0.77 + seatLens[1], 0);
      car.add(body.clone());
      let occupants: ReturnType<typeof occupant>[];
      let prev = tick;
      const delta = new T.Matrix4(),
        inverse = new T.Matrix4();
      tick = (t, acc = 0) => {
        prev(t, acc);
        const u = (track.at(t) + 1 - (j * 2.48) / length + track.start) % 1;
        const { p, d, bank } = pose(u);
        car.position.copy(p);
        car.quaternion.setFromUnitVectors(new V(0, 0, 1), d);
        car.rotation.set(-Math.asin(d.y), Math.atan2(d.x, d.z), bank, "YXZ");

        const ev =
          b.incident ??
          (!b.clock && !b.test && b.lastIncident?.trial
            ? b.lastIncident
            : null);
        const motion = ev && transform(ev, j * 5, acc);
        if (motion) {
          car.updateMatrix();
          inverse.copy(car.matrix).invert();
          car.position.copy(motion.p);
          car.quaternion.copy(motion.q);
          car.updateMatrix();
          delta.multiplyMatrices(car.matrix, inverse);
        }
        if (b.test && !occupants)
          occupants = [-0.46, 0.46].map((x, k) => occupant(car, x, j * 2 + k));
        occupants?.forEach((update) => update(ev, acc, t));
        for (let i = 0; i < 2; i++) {
          const bogie = pose((u + 1 + (i ? 0.68 : -0.68) / length) % 1);
          frame.position.copy(bogie.p);
          frame.rotation.set(
            -Math.asin(bogie.d.y),
            Math.atan2(bogie.d.x, bogie.d.z),
            bogie.bank,
            "YXZ",
          );
          frame.updateMatrix();
          if (motion) frame.matrix.premultiply(delta);
          axle.setMatrixAt(2 * j + i, frame.matrix);
        }
        if (j === 3) {
          axle.instanceMatrix.needsUpdate = true;
          axle.computeBoundingSphere();
        }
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

    wheelLanding(g);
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
        gondolaRoof(p, palette[i % 5]);
        for (let x of [-0.72, 0.72])
          for (let z of [-0.63, 0.63])
            bar(p, cream, [x, -1.9, z], [x, -0.43, z], 0.052);
        ring(p, gold, 1.04, -1.49).rotation.x = Math.PI / 2;
        seat(p, navy, 0, -1.74, 0);
        seatBack(p, 0, -1.74, 0, false);
        box(p, navy, 0, -2.027, 0, 0.57, 0.386, 0.335);
        box(p, navy, 0, -1.975, 0.36, 0.69, 0.046, 0.46);
        for (const s of [-1, 1])
          bar(
            p,
            0xa9babb,
            [0.28 * s, -1.856, 0.09],
            [0.28 * s, -1.98, 0.46],
            0.024,
          );
        for (let j = 0; j < 4; j++)
          box(
            p,
            0xa9babb,
            0,
            -1.952,
            0.265 + 0.078 * j,
            0.54,
            0.004,
            0.02,
          ).userData.nearOnly = true;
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
      eye(p, 0, -1.74 + seatLens[2], 0);
    }
    batch(hub, true);
    prepareCabins = cabinVisibility(hub, pods, shells);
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
    if (k === 3) {
      // The concentric stationary steps stay outside the moving turntable.
      for (const [radius, h] of [
        [5.5, 0.47],
        [5.24, 0.605],
      ]) {
        const walk = new T.RingGeometry(radius - 0.26, radius, 72);
        mesh(g, walk, cream, 0, h, 0).rotation.x = -Math.PI / 2;
        const face = new T.CylinderGeometry(radius, radius, 0.155, 72, 1, true);
        mesh(g, face, navy, 0, h - 0.081, 0).userData.distant = face;
        mesh(
          g,
          new T.CylinderGeometry(
            radius + 0.004,
            radius + 0.004,
            0.031,
            72,
            1,
            true,
          ),
          0xc99643,
          0,
          h - 0.015,
          0,
        ).userData.nearOnly = true;
      }
    }
    if (k === 5) swingLanding(g);
    if (k === 3) drum(rot, gold, 0, 0.48, 0, 5, 0.42);
    if (k === 3) drum(rot, cream, 0, 0.71, 0, 4.8, 0.09);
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
    }
    // A beam follows the rotor, the suspension swings, and each eye
    // remains a real child of its seat. Share only identical paint and shape.
    const arms: T.Group[] = [],
      instances: {
        mesh: T.InstancedMesh;
        anchors: T.Group[];
        dynamic: boolean;
      }[] = [];
    function copies(
      name: string,
      anchors: T.Group[],
      build: (source: T.Group) => void,
      dynamic: boolean,
    ) {
      const source = new T.Group();
      build(source);
      batch(source, true);
      const original = source.children[0] as T.Mesh;
      const inst = new T.InstancedMesh(
        original.geometry,
        solid,
        anchors.length,
      );
      inst.name = name;
      inst.castShadow = inst.receiveShadow = inst.userData.keep = true;
      if (dynamic) {
        inst.instanceMatrix.setUsage(T.DynamicDrawUsage);
        inst.boundingSphere = new T.Sphere(new V(0, h * 0.5, 0), 12);
      }
      rot.add(inst);
      instances.push({ mesh: inst, anchors, dynamic });
      return inst;
    }
    const frames: T.Group[] = [],
      chairs: T.Group[] = [];
    for (let i = 0; i < n; i++) {
      const frame = group(rot);
      frame.rotation.y = (i * tau) / n;
      frames.push(frame);
      const arm = group(frame, 0, h - 0.83, 3.5);
      arms.push(arm);
      if (k === 3) eye(arm, 0, seatLens[3], 0, -Math.PI / 2);
      else {
        const chair = group(arm, 0, -6);
        chair.rotation.y = Math.PI / 2;
        chairs.push(chair);
        eye(chair, 0, seatLens[5], 0);
      }
    }
    copies(
      "rotor-frame",
      frames,
      (o) => {
        if (k === 3) {
          const pole = -0.476;
          drum(o, gold, pole, 2.46, 3.5, 0.044, 3.46);
          drum(o, navy, pole, 0.827, 3.5, 0.092, 0.153);
          bar(o, navy, [0, h - 0.56, 0], [pole, h - 0.82, 3.5], 0.11);
          drum(o, gold, pole, h - 0.88, 3.5, 0.132, 0.154, 0.14, 12);
          drum(o, navy, pole, h - 1, 3.5, 0.076, 0.1, 0.121, 12);
        } else bar(o, navy, [0, h - 0.56, 0], [0, h - 0.82, 3.89], 0.11);
      },
      false,
    );
    const lifts =
      k === 3 ? frames.map((f) => group(f, 0, deck, liftRadius)) : [];
    const skirts =
      k === 3 ? frames.map((f) => group(f, 0, deck - 0.052, liftRadius)) : [];
    if (k === 3) {
      copies(
        "mount-step",
        lifts,
        (p) => {
          box(p, navy, 0, -0.042, 0, 0.77, 0.06, 0.456);
          box(p, gold, 0, -0.014, 0, 0.772, 0.017, 0.459);
          box(p, 0x814729, 0, -0.005, 0, 0.737, 0.01, 0.432);
          for (let i = -3; i <= 3; i++)
            box(
              p,
              0x653422,
              i * 0.092,
              0,
              0,
              0.009,
              0.003,
              0.424,
            ).userData.nearOnly = true;
          for (const s of [-1, 1]) {
            box(p, cream, s * 0.333, 0.001, 0, 0.012, 0.003, 0.419);
            for (const end of [-1, 1])
              drum(
                p,
                gold,
                s * 0.355,
                0.001,
                end * 0.188,
                0.009,
                0.003,
                0.009,
                6,
              ).userData.nearOnly = true;
          }
        },
        true,
      );
      copies(
        "mount-skirt",
        skirts,
        (p) => {
          box(p, navy, 0, 0.5, 0, 0.692, 1, 0.384);
          for (const s of [-1, 1]) {
            box(p, 0xc99643, s * 0.322, 0.5, 0.194, 0.017, 1, 0.007);
            box(p, 0x345165, s * 0.347, 0.5, 0, 0.012, 1, 0.32);
          }
          for (let j = 1; j < 9; j++)
            box(
              p,
              0x345165,
              0,
              j / 9,
              0.194,
              0.612,
              0.032,
              0.012,
            ).userData.nearOnly = true;
        },
        true,
      );
    }
    const sliders = k === 5 ? chairs.map((c) => group(c)) : [];
    if (k === 5) {
      copies("suspension", arms, tideSuspension, true);
      copies("tide-bar", sliders, tideBar, true);
    }
    if (k === 5) {
      // Only the shell uses the individual chair colour. Keep its trim,
      // handrail socket and piping on the original vertex finishes.
      const bank = copies(
        "tide-chairs",
        chairs,
        (p) => seat(p, coral, 0, 0, 0, true),
        true,
      );
      bank.material = tidePaint;
      chairPaint(bank.geometry, chairs.length);
      chairPaint(bank.geometry.userData.detail, chairs.length);
    } else
      for (let i = 0; i < palette.length; i++) {
        const anchors = arms.filter((_, index) => index % palette.length === i);
        copies("carriage-" + i, anchors, (p) => galloper(p, i), true);
      }
    const relative = new T.Matrix4();
    let initialized = false;
    let lastTime = NaN,
      lastSlide = NaN;
    batch(rot, true);
    tick = (t, acc = 0) => {
      const moving = t !== lastTime;
      let sliding = false;
      if (k === 5) {
        const stop = dwell(b),
          remaining = b.clock - acc;
        const gap = Math.max(remaining - stop - b.cycle, stop - remaining);
        const slide = stop
          ? T.MathUtils.smoothstep(gap, 0, 0.32)
          : b.clock || b.test || t > 0
            ? 0
            : 1;
        sliding = lastSlide !== slide;
        lastSlide = slide;
        if (sliding)
          for (const carrier of sliders) carrier.position.x = 0.82 * slide;
      }
      // Rotor time is frozen at the station while the restraint still
      // travels. Upload only its matrices until the ride starts moving.
      let lifting = false;
      for (let i = 0; i < lifts.length; i++) {
        const state =
          i < (b.batch || 0) && b.clock ? passenger(b, i, acc) : null;
        const y =
          !state || state.phase === "seated"
            ? 0
            : elevation(
                state.phase === "enter" ? state.progress : 1 - state.progress,
              );
        if (lifts[i].position.y !== deck + y) lifting = true;
        lifts[i].position.y = deck + y;
        skirts[i].scale.y = Math.max(0.001, y);
      }
      if (!moving && !sliding && !lifting) return;
      lastTime = t;
      let a = (t * tau) / duration;
      rot.rotation.y = 3 * (a - Math.sin(a));
      arms.forEach((p, i) => {
        if (k === 3) {
          const ramp = T.MathUtils.smoothstep(
            Math.min(t, duration - t),
            0,
            1.36,
          );
          p.position.y =
            stopHeight +
            ramp * (1.92 + 0.28 * Math.sin(6 * a + i) - stopHeight);
        } else p.rotation.x = -0.44 * (1 - Math.cos(a));
      });
      for (const { mesh, anchors, dynamic } of instances) {
        if (
          (!dynamic && initialized) ||
          (!moving &&
            anchors !== sliders &&
            anchors !== lifts &&
            anchors !== skirts)
        )
          continue;
        for (let i = 0; i < anchors.length; i++) {
          relative.identity();
          for (
            let node: T.Object3D = anchors[i];
            node !== rot;
            node = node.parent
          ) {
            node.updateMatrix();
            relative.premultiply(node.matrix);
          }
          mesh.setMatrixAt(i, relative);
        }
        mesh.instanceMatrix.needsUpdate = true;
      }
      initialized = true;
    };
  }
  if (k === 4) {
    auroraStation(g, b.exitOffset);
    const span = auroraSpan;
    auroraLights((x, y, z, amber) => {
      const lamp = drum(
        g,
        amber ? 0xffedc9 : 0xf69774,
        x - Math.sign(x) * 0.04 * Math.SQRT1_2,
        y,
        z - 0.04 * Math.SQRT1_2,
        0.071,
        0.074,
        0,
        6,
      );
      lamp.rotation.set(Math.PI / 2, (Math.sign(x) * Math.PI) / 4, 0, "YXZ");
      lamp.userData.nearOnly = true;
    });
    for (let x of [-span, span])
      for (let z of [-span, span]) {
        bar(g, coral, [x, 0, z], [x, 31, z], 0.168);
        for (let i = 0; i < 30; i += 3)
          bar(g, cream, [x, i, z], [-x, i + 3, z], 0.1);
      }
    for (let side of [-1, 1]) {
      const x = side * span;
      box(g, 0xa9babb, side * 1.28, 15, 0, 0.125, 30, 0.29);
      for (let j = 0; j < 10; j++) {
        bar(g, navy, [x, 3 * j, -span], [x, 3 * j + 3, span], 0.081);
        bar(g, navy, [x, 3 * j, span], [x, 3 * j + 3, -span], 0.081);
        const y = j * 3 + 1.5;
        box(g, navy, side * 1.01, y, 0, 0.46, 0.18, 0.148);
        box(
          g,
          gold,
          side * 1.177,
          y,
          0,
          0.083,
          0.278,
          0.272,
        ).userData.nearOnly = true;
      }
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
    pad.name = "aurora-carriage";
    auroraCarriage(pad);
    for (let i = 0; i < 6; i++) {
      let a = group(pad);
      a.rotation.y = (i * tau) / 6;
      box(a, navy, 0, 0.326, 2, 0.63, 0.138, 0.32);
      seat(a, navy, 0, 0.47, 2);
      seatBack(a, 0, 0.47, 2, false);
      eye(a, 0, 0.47 + seatLens[4], 2);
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
    shipBearings(g, boat);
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
    // The entire bank moves rigidly with the hull. Keep individual eye
    // anchors for boarding, while sharing one unmodified seat mesh.
    const prototype = new T.Group();
    box(prototype, navy, 0, -0.126, 0, 0.59, 0.109, 0.32);
    seat(prototype, coral, 0, 0, 0);
    seatBack(prototype, 0, 0, 0, true);
    batch(prototype, true);
    const bank = new T.InstancedMesh(
      (prototype.children[0] as T.Mesh).geometry,
      solid,
      14,
    );
    bank.name = "ship-seats";
    bank.castShadow = bank.receiveShadow = bank.userData.keep = true;
    boat.add(bank);
    let index = 0;
    for (let i = -3; i <= 3; i++)
      for (let z of [-0.75, 0.75]) {
        const o = group(boat, 1.36 * i, -6.7, z);
        o.rotation.y = i > 0 ? -Math.PI / 2 : Math.PI / 2;
        eye(o, 0, seatLens[6], 0);
        o.updateMatrix();
        bank.setMatrixAt(index++, o.matrix);
      }
    batch(boat, true);
    tick = (t) =>
      (boat.rotation.z =
        1.08 *
        Math.sin((t * tau * 5) / duration) *
        Math.sin((Math.PI * t) / duration));
  }
  if (festivalInfo[k])
    tick = festival(b, g, {
      group,
      bar,
      box,
      ball,
      drum,
      seat,
      batch,
      eye,
      mesh,
      lathe,
    });
  if (festivalInfo[k] && isRide(k)) {
    const move = tick, updateLocks = restraints(g,b,seats,lockLeaf());
    tick = (time,acc=0) => {
      move(time,acc);
      updateLocks(time,acc);
    };
  }
  if (k === 7 || k === 8) promenade(g, k, { mesh, box, ball, drum });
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
    g.position.y = 0;
    g.scale.y = mapleHeight(b.h);
    g.add(maple());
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
    // Enamel crown with a brass drip edge, six cage ribs and opaline shade.
    lathe(g, navy, 0, 3.52, 0, [
      [0.19, 0],
      [0.24, 0.08],
      [0.34, 0.135],
      [0.405, 0.235],
      [0.4, 0.276],
      [0.325, 0.3],
    ]);
    drum(g, gold, 0, 3.78, 0, 0.422, 0.046, 0.421, 20);
    lathe(g, 0xffedc9, 0, 3.78, 0, [
      [0.29, 0],
      [0.326, 0.056],
      [0.346, 0.16],
      [0.412, 0.72],
      [0.421, 0.833],
      [0.392, 0.92],
    ]);
    drum(g, gold, 0, 4.643, 0, 0.49, 0.042, 0.495, 24);
    lathe(g, navy, 0, 4.655, 0, [
      [0.53, 0],
      [0.543, 0.048],
      [0.5, 0.096],
      [0.398, 0.12],
      [0.214, 0.238],
      [0.125, 0.312],
      [0.115, 0.38],
      [0, 0.38],
    ]);
    drum(g, gold, 0, 5.023, 0, 0.13, 0.045, 0.104, 12);
    lathe(g, navy, 0, 5.038, 0, [
      [0.057, 0],
      [0.098, 0.062],
      [0.07, 0.121],
      [0, 0.238],
    ]);
    for (let i = 0; i < 6; i++) {
      const a = (i * tau) / 6,
        x = Math.sin(a),
        z = Math.cos(a);
      bar(
        g,
        navy,
        [x * 0.372, 3.784, z * 0.372],
        [x * 0.46, 4.66, z * 0.46],
        0.024,
      );
      const fin = mesh(
        g,
        new T.TorusGeometry(0.094, 0.014, 4, 12),
        gold,
        x * 0.412,
        4.343,
        z * 0.412,
      );
      fin.rotation.set(-0.1, a, 0, "YXZ");
      fin.scale.y = 1.56;
      fin.userData.nearOnly = true;
      bar(
        g,
        gold,
        [x * 0.43, 4.474, z * 0.43],
        [x * 0.455, 4.655, z * 0.455],
        0.014,
      ).userData.nearOnly = true;
    }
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
      const flowerColor = [cream, coral, plum][i % 3];
      const flower = mesh(g, bloom, flowerColor, x, y, z);
      flower.rotation.y = a;
      flower.userData.farOnly = true;
      const scale = 0.84 + 0.19 * Math.cos(i * 1.47);
      flower.scale.setScalar(scale);
      for (let j = 0; j < 5; j++) {
        const t = (j * tau) / 5 + a;
        if (j < 3) {
          const leaf = mesh(
            g,
            leafForm,
            j % 2 ? 0x538936 : 0x246041,
            x,
            0.47 + j * 0.053,
            z,
          );
          leaf.rotation.set(
            -0.29 + 0.22 * Math.cos(i + j),
            a + j * 2.4,
            0,
            "YXZ",
          );
          leaf.scale.setScalar(1 + 0.14 * Math.cos(i));
          leaf.userData.distant = new T.OctahedronGeometry(1)
            .scale(0.077, 0.047, 0.157)
            .translate(0, 0.075, 0.15);
          leaf.userData.nearOnly = j === 1;
        }
        const petal = mesh(g, petalForm, flowerColor, x, y, z);
        petal.userData.nearOnly = true;
        petal.rotation.set(0.17 * Math.sin(i + j * 0.41), t, 0, "YXZ");
        petal.scale.setScalar(scale);
      }
      drum(
        g,
        0xf6af32,
        x,
        y + 0.021,
        z,
        0.055,
        0.043,
        0.039,
        8,
      ).userData.nearOnly = true;
      drum(
        g,
        0xf6af32,
        x,
        y + 0.016,
        z,
        0.051,
        0.034,
        0.041,
        5,
      ).userData.farOnly = true;
    }
  }
  batch(g, true);
  if (k >= 1 && k < types.length) {
    const packed = new Set<T.BufferGeometry>();
    g.traverse((node) => {
      if (
        !(node instanceof T.Mesh) ||
        node.material !== solid ||
        packed.has(node.geometry)
      )
        return;
      packed.add(node.geometry);
      compactRigid(node.geometry);
      if (node.geometry.userData.detail)
        compactRigid(node.geometry.userData.detail);
    });
  }
  tick(0);
  return { root, tick, seats, duration, detail: bindLOD(root), prepareCabins };
}
