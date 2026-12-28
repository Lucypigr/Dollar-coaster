import * as T from "three";

const { sin, cos, PI } = Math;
const aqua = 0x29c1d1,
  pearl = 0xffedc6,
  ink = 0x153950,
  melon = 0xffb639;
const step = T.MathUtils.smoothstep;
// Signed crossfall in the slide frame. Both ends of the station stay flat.
export function crossfall(t: number) {
  const bank = (a: number, b: number, c: number, d: number) =>
    step(t, a, b) * (1 - step(t, c, d));
  return (
    0.26 * bank(0.12, 0.21, 0.25, 0.34) +
    0.38 * bank(0.37, 0.46, 0.5, 0.59) +
    0.33 * bank(0.6, 0.68, 0.735, 0.82)
  );
}

// The wet bed, raised lips and tunnel panels share section vertices. Each
// strip has a separate normal break and can join the existing static batch.
export function chute(g: T.Group, kit, place, paint: number) {
  const { mesh, bar, drum } = kit;
  const frames: T.Matrix4[] = [];
  const count = 144;
  for (let i = 0; i <= count; i++) {
    const o = new T.Object3D();
    place(o, i / count);
    o.updateMatrix();
    frames.push(o.matrix.clone());
  }
  const point = (i: number, x: number, y: number) =>
    new T.Vector3(x, y, 0).applyMatrix4(frames[i]);
  function ribbon(
    color: number,
    from: number,
    to: number,
    section: number[][],
    reverse = false,
  ) {
    const points: number[] = [],
      indices: number[] = [];
    const w = section.length;
    for (let i = from; i <= to; i++) {
      for (const [x, y] of section) points.push(...point(i, x, y).toArray());
      if (i === to) continue;
      for (let j = 0; j < w - 1; j++) {
        const a = (i - from) * w + j,
          b = a + w;
        if (reverse) indices.push(a, a + 1, b, b, a + 1, b + 1);
        else indices.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(points, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    mesh(g, geo, color);
  }
  ribbon(aqua, 0, count, [
    [-1.44, -0.7],
    [1.44, -0.7],
  ]);
  ribbon(ink, 0, count, [
    [1.45, -0.87],
    [-1.45, -0.87],
  ]);
  for (const d of [-1, 1]) {
    const side = (c: number, p: number[][]) =>
      ribbon(
        c,
        0,
        count,
        p.map(([x, y]) => [x * d, y]),
        d < 0,
      );
    side(pearl, [
      [1.43, -0.7],
      [1.66, -0.62],
      [1.84, -0.43],
      [1.94, -0.1],
      [1.96, 0.19],
    ]);
    side(paint, [
      [1.96, 0.19],
      [2.1, 0.19],
      [2.06, -0.25],
      [1.92, -0.59],
      [1.72, -0.79],
      [1.45, -0.87],
    ]);
    side(melon, [
      [1.95, 0.18],
      [1.95, 0.26],
      [2.12, 0.26],
      [2.12, 0.18],
    ]);
    side(0xafffff, [
      [1.29, -0.69],
      [1.36, -0.69],
    ]);
  }
  // Two curved galleries with skylight slits, bright inner liners and
  // laminated ribs. Radius clears the shared rider and restraint envelope.
  const arch = (r: number) =>
    Array.from({ length: 21 }, (_, j) => [
      r * cos((PI * j) / 20),
      0.23 + r * sin((PI * j) / 20),
    ]);
  for (const [first, last] of [
    [46, 65],
    [85, 105],
  ]) {
    for (let i = first; i < last; i++) {
      if ((i - first) % 5 === 4) continue;
      ribbon((i - first) % 5 === 0 ? pearl : 0x4daac8, i, i + 1, arch(1.97));
      ribbon(
        (i - first) % 5 === 0 ? melon : paint,
        i,
        i + 1,
        arch(2.055),
        true,
      );
    }
    for (let i = first; i <= last; i++) {
      if (![0, 4].includes((i - first) % 5) && i !== last) continue;
      const edge = arch(2.01).map(([x, y]) => point(i, x, y).toArray());
      for (let j = 1; j < edge.length; j++)
        bar(
          g,
          i === first || i === last ? melon : pearl,
          edge[j - 1],
          edge[j],
          0.092,
        );
    }
  }
  // Vertical piers sit on the deck even when the water is banked.
  for (let i = 3; i < count; i += 6) {
    const a = point(i, -1.4, -0.91),
      b = point(i, 1.4, -0.91);
    if (Math.min(a.y, b.y) < 0.63) continue;
    bar(g, ink, a.toArray(), b.toArray(), 0.115);
    for (const p of [a, b]) {
      drum(g, ink, p.x, (p.y + 0.24) / 2, p.z, 0.135, p.y - 0.24);
      drum(g, melon, p.x, 0.42, p.z, 0.25, 0.34, 0.19, 10);
    }
    if (Math.min(a.y, b.y) > 2.5)
      bar(g, ink, [a.x, 0.54, a.z], b.toArray(), 0.076);
  }
}

// Inflated oval coaming, reinforced ends and four grab handles around
// the same two foot wells. Leave the centre open for articulated legs.
export function tandem(car: T.Group, kit, paint: number) {
  const { mesh, bar, box } = kit;
  const curve = new T.CatmullRomCurve3(
    Array.from({ length: 16 }, (_, i) => {
      const a = (i * PI) / 8;
      return new T.Vector3(
        0.89 * cos(a),
        -0.24 + 0.13 * sin(a) ** 6,
        1.69 * sin(a),
      );
    }),
    true,
  );
  mesh(car, new T.TubeGeometry(curve, 56, 0.304, 10, true), paint);
  for (const y of [-0.36, -0.17]) {
    const rope = new T.CatmullRomCurve3(
      curve.points.map(
        (p) => new T.Vector3(p.x * 1.31, p.y + y + 0.24, p.z * 1.164),
      ),
      true,
    );
    mesh(car, new T.TubeGeometry(rope, 56, 0.035, 6, true), pearl);
  }
  for (const d of [-1, 1])
    for (const z of [-0.64, 0.64]) {
      for (const a of [-1, 1])
        box(car, ink, d * 0.88, 0.037, z + a * 0.175, 0.135, 0.13, 0.13);
      bar(
        car,
        melon,
        [d * 0.88, 0.118, z - 0.19],
        [d * 0.88, 0.118, z + 0.19],
        0.053,
      );
    }
}

// Step heights are shared by the dock geometry and the guest transition.
// Broad steps serve both files when the player chooses a side exit.
const start = 13.15,
  tread = 0.24,
  rise = 0.175,
  steps = 8;
const top = 0.35 + rise * steps;
export function landingHeight(z: number) {
  return 0.35 + rise * T.MathUtils.clamp((start - z) / tread + 0.5, 0, steps);
}
export function launchDock(g: T.Group, kit, exit: number) {
  const { box, bar } = kit,
    x = exit / 2,
    w = 3.68 + Math.abs(exit);
  for (let i = 0; i < steps; i++) {
    const y = 0.35 + rise * (i + 1),
      z = start - (i + 0.5) * tread;
    box(g, i % 2 ? 0x9c5e37 : 0xba7845, x, y - 0.11, z, w, 0.22, tread);
    box(g, pearl, x, y - 0.025, z + tread / 2, w, 0.048, 0.022);
  }
  const edge = start - steps * tread;
  for (let i = 0; i < 4; i++)
    box(
      g,
      i % 2 ? 0x9c5e37 : 0xba7845,
      x,
      top - 0.08,
      edge - 0.1 - i * 0.2,
      w,
      0.16,
      0.196,
    );
  box(g, melon, x, top - 0.07, edge - 0.8, w, 0.14, 0.05);
  for (const side of [-1, 1]) {
    const u = x + side * (w / 2 - 0.07);
    for (const z of [start - 0.2, 12.32, edge, edge - 0.76])
      bar(g, ink, [u, 0.29, z], [u, landingHeight(z) + 0.85, z], 0.055);
    bar(
      g,
      melon,
      [u, 0.35 + rise + 0.85, start - 0.2],
      [u, top + 0.85, edge],
      0.052,
    );
    bar(g, melon, [u, top + 0.85, edge], [u, top + 0.85, edge - 0.76], 0.052);
    bar(g, ink, [u, 0.39, start], [u, top - 0.18, edge], 0.109);
  }
}

// Two sliding gangways clear the handles as the raft leaves. The last
// platform panel covers their retracted position.
export const gangwayY = 1.59;
export function gangways(g: T.Group, kit, place) {
  const { box, group, batch } = kit;
  const slide = group(g);
  slide.name = "Slide gangways";
  const origin = new T.Group();
  place(origin, 0);
  for (const side of [-1, 1]) {
    const seat = origin.localToWorld(new T.Vector3(0, 0, side * 0.64));
    const x = seat.x + 0.28,
      edge = seat.z + 0.41,
      depth = 10.45 - edge;
    box(slide, ink, x, gangwayY - 0.044, edge + depth / 2, 0.79, 0.078, depth);
    for (let j = 0; j < 6; j++)
      box(
        slide,
        j === 0 ? melon : pearl,
        x,
        gangwayY - 0.009,
        edge + ((j + 0.5) * depth) / 6,
        0.76,
        0.018,
        depth / 6 - 0.014,
      );
    for (const s of [-1, 1])
      box(
        slide,
        melon,
        x + s * 0.381,
        gangwayY - 0.03,
        edge + depth / 2,
        0.036,
        0.064,
        depth,
      );
  }
  batch(slide, true);
  return (_a: number, u: number) => {
    const retract = step(Math.min(u, 1 - u), 0, 0.026);
    slide.position.z = 1.09 * retract;
    slide.visible = retract < 1;
  };
}
