import * as T from "three";
const { PI, sin, cos } = Math;
const blue = 0x153950,
  cream = 0xffedc6,
  brass = 0xffb639;
const drop = 6.72,
  reach = 5.3;

// The apex is a real pivot. A single moving sleeve lifts all four bearings;
// the baskets turn on their own coaxial swivels below the balloon skirts.
export function dawn(g: T.Group, kit, chair, paint: number) {
  const { bar, drum, box, ball, batch, mesh, group } = kit;
  const head = group(g, 0, drop + 1.4, 0);
  // Inlaid compass points under the lifted baskets, flush with the deck.
  for (let j = 0; j < 16; j++) {
    const a = (j * PI) / 8;
    const ray = mesh(
      g,
      new T.ConeGeometry(j % 2 ? 0.23 : 0.39, j % 2 ? 2.5 : 4.65, 4),
      j % 2 ? cream : brass,
      3.74 * sin(a),
      0.721,
      3.74 * cos(a),
    );
    ray.rotation.order = "YXZ";
    ray.rotation.y = a;
    ray.rotation.x = PI / 2;
    ray.scale.z = 0.009;
  }
  head.name = "Dawn crosshead";
  drum(g, blue, 0, 4.25, 0, 0.9, 7.3, 0.79);
  for (const y of [1.1, 1.47, 7.41, 7.78]) drum(g, brass, 0, y, 0, 0.97, 0.13);
  for (let j = 0; j < 8; j++) {
    const a = (j * PI) / 4;
    bar(
      g,
      paint,
      [0.94 * sin(a), 1.5, 0.94 * cos(a)],
      [0.85 * sin(a), 7.37, 0.85 * cos(a)],
      0.108,
    );
  }
  drum(head, cream, 0, -3.47, 0, 0.64, 6.94);
  for (let j = 0; j < 8; j++) {
    const a = (j * PI) / 4;
    bar(
      head,
      blue,
      [0.64 * sin(a), -6.8, 0.64 * cos(a)],
      [0.64 * sin(a), 0, 0.64 * cos(a)],
      0.048,
    );
  }
  drum(head, blue, 0, 0.17, 0, 1.17, 0.76, 1.03);
  drum(head, brass, 0, 0.63, 0, 1.12, 0.15);
  drum(head, paint, 0, 1.19, 0, 1.22, 1.03, 0.13);
  ball(head, brass, 0, 1.82, 0, 0.23);
  const cabins: { hinge: T.Group; basket: T.Group }[] = [];
  const colors = [paint, 0xed7543, 0x18aaa1, 0x4575b9];
  // Panel centres bulge between the stitched vertical gores.
  const profile = [
    [0.49, 2.52],
    [0.82, 2.91],
    [1.34, 3.55],
    [1.66, 4.29],
    [1.73, 4.86],
    [1.59, 5.4],
    [1.22, 5.88],
    [0.65, 6.19],
    [0.13, 6.29],
  ];
  const gores = Array.from({ length: 12 }, (_, j) => {
    const xyz: number[] = [],
      idx: number[] = [];
    for (const [r, y] of profile) {
      for (let n = 0; n <= 4; n++) {
        const phi = ((j + n / 4) * PI) / 6,
          radius = r * (1 + 0.038 * sin((n * PI) / 4));
        const a = xyz.length / 3;
        xyz.push(radius * sin(phi), y, radius * cos(phi));
        if (a >= 5 && n) idx.push(a - 6, a - 5, a, a - 6, a, a - 1);
      }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(xyz, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return geo;
  });
  for (let i = 0; i < 4; i++) {
    const c = colors[i],
      a = (i * PI) / 2,
      arm = group(head);
    arm.rotation.y = a;
    for (const side of [-1, 1]) {
      bar(
        arm,
        blue,
        [side * 0.26, 0.13, 0.68],
        [side * 0.26, 0.13, reach],
        0.108,
      );
      for (let j = 0; j < 5; j++) {
        const z = 0.8 + j * 0.9;
        bar(arm, brass, [side * 0.26, 0.14, z], [0, 0.64, z + 0.45], 0.044);
        bar(
          arm,
          brass,
          [0, 0.64, z + 0.45],
          [side * 0.26, 0.14, z + 0.9],
          0.044,
        );
      }
    }
    bar(arm, c, [0, 0.65, 0.73], [0, 0.65, reach], 0.114);
    drum(arm, blue, 0, 0.16, reach, 0.345, 0.47);
    drum(arm, brass, 0, -0.04, reach, 0.37, 0.09);
    for (const part of [...arm.children]) head.attach(part);
    head.remove(arm);
    const pivot = group(head, reach * sin(a), 0, reach * cos(a));
    pivot.rotation.y = a;
    const hinge = group(pivot);
    hinge.name = "Dawn hinge";

    const shell = group(hinge, 0, -drop, 0);
    drum(shell, brass, 0, 6.43, 0, 0.112, 0.58);
    drum(shell, blue, 0, 6.28, 0, 0.28, 0.16, 0.18);
    gores.forEach((geo, j) => mesh(shell, geo, j % 2 ? cream : c));
    drum(shell, c, 0, 2.38, 0, 0.47, 0.4, 0.53);
    drum(shell, brass, 0, 2.19, 0, 0.52, 0.12);
    drum(shell, blue, 0, 2.07, 0, 0.33, 0.16);
    batch(shell, true);
    const basket = group(hinge, 0, -drop, 0);
    basket.name = "Dawn basket";
    cabins.push({ hinge, basket });
    for (const d of [-1, 1]) chair(basket, 0.51 * d);
    // Slatted, hollow basket with a boarding gap facing the outer aisle.
    drum(basket, blue, 0, -0.625, 0, 1.24, 0.11, 1.26, 24);
    for (let j = 3; j <= 21; j++) {
      const angle = (j * PI) / 12;
      const plank = box(
        basket,
        j % 2 ? 0xc37a38 : 0xa55828,
        1.27 * sin(angle),
        -0.235,
        1.27 * cos(angle),
        0.322,
        0.81,
        0.092,
      );
      plank.rotation.y = angle;
    }
    for (const y of [-0.55, -0.24, 0.155]) {
      const trim = mesh(
        basket,
        new T.TorusGeometry(1.32, 0.052, 6, 36, 1.56 * PI),
        brass,
        0,
        y,
        0,
      );
      trim.rotation.set(PI / 2, 0, PI * 0.72);
    }
    for (const d of [-1, 1])
      for (const z of [-0.69, 0.69]) {
        bar(basket, blue, [d * 1.05, 0.1, z], [d * 1.02, 1.42, z], 0.039);
        bar(
          basket,
          blue,
          [d * 1.02, 1.42, z],
          [d * 0.26, 2.04, z * 0.28],
          0.039,
        );
        ball(basket, brass, d * 1.02, 1.42, z, 0.064);
        ball(basket, brass, d * 1.05, 0.17, z, 0.091);
      }
    drum(basket, brass, 0, 2, 0, 0.37, 0.11);
    batch(basket, true);
  }
  batch(head, true);
  return (angle: number, u: number, e: number) => {
    // Lift before the fastest part of the sweep. Angular speed scales with e.
    head.position.y = 1.4 + drop + 6.05 * (2 * e - e * e);
    head.rotation.y = 2 * angle;
    for (const [i, { hinge, basket }] of cabins.entries()) {
      hinge.rotation.x = -Math.atan(0.217 * e * e);
      hinge.rotation.z = 0.031 * e * sin(4 * PI * u + (i * PI) / 2);
      basket.rotation.y = -angle;
    }
  };
}
