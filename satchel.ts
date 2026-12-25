import * as T from "three";
import { mesh } from "./art.ts";
import { loft } from "./loft.ts";

// Each horizontal seam specifies height, half-width and the two depth limits.
// Square off the cloth panels while keeping a rounded gusset along each edge.
type Seam = [number, number, number, number];
function panel(rows: Seam[], sides: number, bend = 0) {
  const g = loft(
    rows.map(([y, w, a, b]) => [
      0,
      y,
      w,
      (b - a) / 2,
      Math.PI / 2,
      (a + b) / 2,
    ]),
    sides,
  );
  const p = g.attributes.position;
  const tint = [];
  const curve = (x: number) => Math.sign(x) * Math.sqrt(Math.abs(x));
  for (let j = 0; j < p.count; j++) {
    const [y, w, a, b] = rows[Math.floor(j / sides)];
    const theta = (2 * Math.PI * (j % sides)) / sides;
    const x = -curve(Math.cos(theta)) * w;
    p.setXYZ(
      j,
      x,
      y,
      (a + b) / 2 + (curve(Math.sin(theta)) * (b - a)) / 2 + bend * x * x,
    );
    tint.push(0.98 - 0.12 * Math.abs(Math.cos(theta)) ** 4);
  }
  // Triangulate the curved caps across their thickness. A centre fan can
  // leave the outline of a narrow bent seam.
  const indices = Array.from(
    g.index!.array.slice(0, 6 * sides * (rows.length - 1)),
  );
  for (const first of [0, p.count - sides]) {
    const face = (a: number, b: number, c: number) =>
      indices.push(first + a, first + (first ? b : c), first + (first ? c : b));
    for (let j = 0; j < sides / 2; j++) {
      const opposite = (sides - j) % sides,
        next = sides - j - 1;
      if (j) face(j, next, opposite);
      if (j + 1 < sides / 2) face(j, j + 1, next);
    }
  }
  g.setIndex(indices);
  g.setAttribute("tint", new T.Float32BufferAttribute(tint, 1));
  g.computeVertexNormals();
  return g;
}

const leather = 0x653c31,
  brass = 0xc99643,
  linen = 0xffe6b2;
export function satchel(body: T.Group, teal: boolean) {
  const canvas = teal ? 0xc36636 : 0x245667;
  function piece(color: number, rows: Seam[], x = 0, detail = false, bend = 0) {
    const m = mesh(body, panel(rows, x ? 8 : 16, bend), color, x);
    if (detail) m.userData.nearOnly = true;
    else
      m.userData.distant = panel(
        rows.filter((_, j) => !j || j % 2 === 1 || j === rows.length - 1),
        8,
        bend,
      );
  }
  piece(
    canvas,
    [
      [0.875, 0.128, -0.218, -0.154],
      [0.894, 0.16, -0.24, -0.142],
      [0.947, 0.169, -0.25, -0.138],
      [1.11, 0.175, -0.254, -0.132],
      [1.224, 0.166, -0.241, -0.135],
      [1.274, 0.142, -0.217, -0.139],
      [1.292, 0.108, -0.187, -0.15],
    ],
    0,
    false,
    1.03,
  );
  piece(
    leather,
    [
      [0.869, 0.127, -0.219, -0.154],
      [0.888, 0.159, -0.245, -0.142],
      [0.925, 0.169, -0.253, -0.137],
    ],
    0,
    false,
    1.03,
  );
  // Bound flap and storm welt.
  piece(
    0x352f32,
    [
      [1.089, 0.14, -0.265, -0.244],
      [1.106, 0.161, -0.268, -0.238],
      [1.14, 0.163, -0.25, -0.205],
    ],
    0,
    true,
    1.03,
  );
  piece(
    teal ? 0xe6994c : 0x358394,
    [
      [1.099, 0.143, -0.27, -0.24],
      [1.12, 0.174, -0.272, -0.22],
      [1.238, 0.172, -0.256, -0.202],
      [1.282, 0.15, -0.224, -0.16],
      [1.302, 0.111, -0.194, -0.148],
    ],
    0,
    false,
    1.03,
  );
  piece(
    linen,
    [
      [1.11, 0.166, -0.274, -0.268],
      [1.119, 0.173, -0.275, -0.269],
    ],
    0,
    true,
    1.03,
  );
  // Embroidered island sunset. Lay the patch against the pitched flap.
  function patch(g: T.BufferGeometry, color: number) {
    g.rotateY(Math.PI).rotateX(0.135);
    mesh(body, g, color, 0, 1.198, -0.264).userData.nearOnly = true;
  }
  patch(new T.CircleGeometry(0.041, 20), leather);
  patch(new T.RingGeometry(0.032, 0.035, 20).translate(0, 0, 0.001), linen);
  patch(
    new T.CircleGeometry(0.021, 12, 0, Math.PI).translate(0, 0.002, 0.001),
    teal ? linen : 0xffbc4b,
  );
  for (let i = 0; i < 2; i++)
    patch(
      new T.PlaneGeometry(0.046 - 0.012 * i, 0.004).translate(
        0,
        -0.006 - 0.009 * i,
        0.001,
      ),
      linen,
    );
  // Carry loop tucked into the top seam.
  const loop = new T.CatmullRomCurve3(
    [
      [-0.071, 1.28],
      [-0.047, 1.328],
      [0.047, 1.328],
      [0.071, 1.28],
    ].map(([x, y]) => new T.Vector3(x, y, -0.169)),
  );
  mesh(
    body,
    new T.TubeGeometry(loop, 12, 0.009, 6),
    leather,
  ).userData.nearOnly = true;
  for (const side of [-1, 1]) {
    const x = side * 0.098;
    piece(
      leather,
      [
        [0.96, 0.009, -0.255, -0.234],
        [0.975, 0.017, -0.261, -0.233],
        [1.069, 0.017, -0.261, -0.239],
        [1.113, 0.017, -0.274, -0.246],
        [1.175, 0.017, -0.265, -0.234],
        [1.193, 0.009, -0.262, -0.234],
      ],
      x,
      true,
    );
    piece(
      brass,
      [
        [1.035, 0.021, -0.266, -0.258],
        [1.04, 0.023, -0.271, -0.256],
        [1.063, 0.023, -0.271, -0.256],
        [1.067, 0.021, -0.266, -0.258],
      ],
      x,
      true,
    );
    piece(
      leather,
      [
        [1.044, 0.015, -0.273, -0.267],
        [1.058, 0.015, -0.273, -0.267],
      ],
      x,
      true,
    );
    // Flatten a swept tube across the shoulder. Its broad face follows the
    // chest, then rolls across the clavicle to the upper pack anchor.
    const path = new T.CatmullRomCurve3(
      [
        [0.142, 1.219, -0.169],
        [0.146, 1.307, -0.12],
        [0.152, 1.349, -0.069],
        [0.154, 1.364, 0],
        [0.157, 1.347, 0.066],
        [0.162, 1.3, 0.132],
        [0.168, 1.224, 0.143],
        [0.172, 1.122, 0.131],
        [0.191, 1.035, 0.102],
        [0.223, 0.99, 0.056],
        [0.236, 0.972, 0],
        [0.215, 0.953, -0.078],
        [0.149, 0.943, -0.159],
      ].map(([x, y, z]) => new T.Vector3(side * x, y, z)),
    );
    function belt(n: number) {
      const g = new T.TubeGeometry(path, n, 1, 6, false);
      const p = g.attributes.position;
      for (let j = 0; j <= n; j++) {
        const t = j / n,
          center = path.getPointAt(t),
          tangent = path.getTangentAt(t);
        const normal = new T.Vector3()
          .crossVectors(tangent, new T.Vector3(1, 0, 0))
          .normalize();
        const width = new T.Vector3().crossVectors(normal, tangent);
        const w = 0.026 - 0.011 * T.MathUtils.smoothstep(t, 0.52, 0.71);
        for (let k = 0; k <= 6; k++) {
          const a = (k * Math.PI) / 3;
          const q = center
            .clone()
            .addScaledVector(width, -w * Math.cos(a))
            .addScaledVector(normal, 0.01 * Math.sin(a));
          p.setXYZ(j * 7 + k, q.x, q.y, q.z);
        }
      }
      g.computeVertexNormals();
      return g;
    }
    mesh(body, belt(24), leather).userData.distant = belt(12);
  }
}

// Follow the shirt's convex front instead of leaving a straight lip in space.
export function pocket(body: T.Group, color: number) {
  for (const [tint, rows] of [
    [
      color,
      [
        [1.097, 0.015, 0.152, 0.163],
        [1.111, 0.048, 0.154, 0.166],
        [1.211, 0.048, 0.16, 0.171],
      ],
    ],
    [
      linen,
      [
        [1.198, 0.049, 0.162, 0.173],
        [1.212, 0.049, 0.162, 0.174],
      ],
    ],
  ] as [number, Seam[]][]) {
    const m = mesh(body, panel(rows, 12, -1.5), tint, 0.067);
    m.rotation.y = 0.23;
  }
}
