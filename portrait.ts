import { BufferGeometry, Float32BufferAttribute, MathUtils } from "three";
const { sin, cos, PI } = Math;
type Sample = [number, number, number, number?];
type Row = (a: number) => Sample;

// Rings run from the underside to the crown. A shared vertex at the
// seam avoids a highlight break across the swept locks.
function skin(n: number, rows: Row[]) {
  const xyz: number[] = [],
    indices: number[] = [],
    shade: number[] = [];
  for (const [j, row] of rows.entries())
    for (let i = 0; i < n; i++) {
      const [x, y, z, v = 1] = row((2 * PI * i) / n);
      xyz.push(x, y, z);
      shade.push(v);
      if (!j) continue;
      const p = j * n + i,
        q = j * n + ((i + 1) % n);
      indices.push(p - n, q - n, p, q - n, q, p);
    }
  for (let i = 1; i < n - 1; i++) {
    const top = (rows.length - 1) * n;
    indices.push(0, i + 1, i, top, top + i, top + i + 1);
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(xyz, 3));
  g.setAttribute("tint", new Float32BufferAttribute(shade, 1));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

// The chin is forward of the neck. Wider cheekbones and the flatter
// eye plane preserve the original brow and smile attachment points.
export function face(middle = false) {
  const rows = [
    [1.367, 0.055, 0.072, 0.044],
    [1.396, 0.105, 0.128, 0.029],
    [1.445, 0.145, 0.163, 0.018],
    [1.49, 0.17, 0.181, 0.012],
    [1.535, 0.181, 0.186, 0.011],
    [1.57, 0.182, 0.184, 0.011],
    [1.62, 0.178, 0.182, 0.011],
    [1.678, 0.16, 0.16, 0.009],
    [1.726, 0.107, 0.104, 0.007],
    [1.75, 0.044, 0.043, 0.005],
  ];
  return skin(
    middle ? 10 : 24,
    rows
      .filter((_, i) => !middle || ![1, 3, 5, 7].includes(i))
      .map(([y, w, d, z]) => (a) => {
        const cheek =
          Math.exp(-((y - 1.506) ** 2) / 0.0014) *
          Math.max(0, cos(a)) *
          sin(a) ** 2;
        return [
          w * sin(a),
          y,
          z + d * cos(a) + 0.019 * cheek,
          1 - 0.14 * cheek,
        ];
      }),
  );
}

export function coiffure(style: number, middle = false) {
  const cap = style === 1 || style === 4,
    bun = style === 2;
  const rows: Row[] = [];
  for (const t of middle
    ? [-1, 0, 0.25, 0.55, 0.83, 1]
    : [-1, 0, 0.06, 0.16, 0.29, 0.44, 0.59, 0.72, 0.84, 0.94, 1]) {
    rows.push((a) => {
      const u = Math.max(0, t),
        front = cos(a),
        side = sin(a);
      const temple = MathUtils.smoothstep(front, -0.5, 0.76);
      const fringe =
        style === 3
          ? 0.15 * sin(3 * a + 0.5)
          : style === 0
            ? 0.135 * sin(4 * a - 1)
            : 0.04 * cos(3 * a);
      const edge =
        (style === 3 ? -0.83 : cap ? -0.54 : -0.59) +
        temple * (style === 3 ? 1.33 : cap ? 1.13 : 1.08) +
        0.24 * Math.exp(-front * front * 26) +
        fringe * temple -
        (0.043 * cos(9 * a + 0.7 * sin(5 * a)) + 0.024 * sin(13 * a)) *
          Math.max(0, 1 - u * 8);
      const arc = edge + (1.53 - edge) * u;
      const flow = bun
        ? Math.atan2(
            side * cos(arc),
            0.79 * front * cos(arc) + 0.613 * sin(arc),
          ) +
          0.1 * u
        : a + (style === 3 ? -0.67 : 0.68) * sin(u * 1.68);
      const channel = cos(
        (style === 3 ? 11 : 13) * flow + 0.47 * sin(4 * flow),
      );
      const groove = ((1 + channel) / 2) ** 3;
      const volume = cap
        ? 0.98
        : 1.058 + 0.03 * sin(flow * 3) + 0.018 * cos(flow * 5);
      const scale =
        t < 0 ? 0.72 : volume - (middle ? 0 : 0.033 * groove) * (1 - u);
      const r = cos(arc) * scale;
      return [
        0.197 * side * r + (style === 0 ? 0.026 : style === 3 ? -0.022 : 0) * u,
        1.568 + (cap ? 0.218 : 0.235) * sin(arc) * scale,
        0.004 + 0.213 * front * r - 0.023 * u,
        t < 0 ? 0.65 : middle ? 1 : 1.15 - 0.53 * groove + 0.09 * sin(4 * flow),
      ];
    });
  }
  return skin(middle ? 16 : 64, rows);
}

// A coiled knot wound around a tilted axis with a recessed centre.
export function knot(middle = false) {
  const rows = [
    [0.043, -0.074],
    [0.091, -0.054],
    [0.107, -0.011],
    [0.104, 0.029],
    [0.081, 0.065],
    [0.049, 0.075],
    [0.023, 0.063],
    [0.009, 0.038],
  ];
  return skin(
    middle ? 12 : 42,
    rows.map(([r, h], j) => (a) => {
      const phase = 6 * a - j * 1.09 + 0.35 * sin(3 * a);
      const fold = middle ? 0 : cos(phase);
      const radius = r * (1 + 0.046 * fold);
      const x = sin(a) * radius,
        z = cos(a) * radius;
      return [
        x,
        1.761 + 0.79 * h + 0.613 * z,
        -0.15 - 0.613 * h + 0.79 * z,
        1 + 0.36 * fold,
      ];
    }),
  );
}

export function capCrown(middle = false) {
  return skin(
    middle ? 12 : 36,
    [
      [1.653, 0.203],
      [1.676, 0.213],
      [1.733, 0.208],
      [1.79, 0.179],
      [1.831, 0.107],
      [1.846, 0.023],
    ].map(([y, r]) => (a) => {
      const seam = middle ? 0 : Math.max(0, cos(6 * a)) ** 8;
      const w = r * (1 - 0.022 * seam);
      return [
        sin(a) * w,
        y - 0.014 * cos(a),
        0.007 + 1.05 * w * cos(a),
        1 - 0.23 * seam,
      ];
    }),
  );
}

// The bill has a curved cross-section, a piped perimeter and a dark
// underside. Concentric returns keep both caps inside the hat.
export function bill(middle = false) {
  const rows = middle
    ? [
        [0.35, -0.008, 0.65],
        [1, -0.008, 0.7],
        [1, 0.008, 1],
        [0.35, 0.008, 1],
      ]
    : [
        [0.22, -0.01, 0.53],
        [0.65, -0.01, 0.55],
        [0.98, -0.01, 0.6],
        [1, -0.006, 0.87],
        [1, 0.002, 1.26],
        [0.985, 0.007, 1.28],
        [0.94, 0.009, 0.78],
        [0.9, 0.009, 1],
        [0.6, 0.009, 1],
        [0.22, 0.009, 1],
      ];
  return skin(
    middle ? 12 : 32,
    rows.map(([r, h, v]) => (a) => {
      const x = 0.21 * r * sin(a),
        z = 0.16 * r * cos(a);
      return [x, 1.676 + h - x * x * 0.91 - z * 0.066, 0.181 + z, v];
    }),
  );
}
