import type { Group } from "three";
const cream = 0xffedc6,
  gold = 0xffb639,
  iron = 0x153950,
  cherry = 0xbf3448,
  wood = 0x884932,
  copper = 0xc77b45,
  teal = 0x138982,
  blue = 0x79cbd9;

// One four-metre lot. Keep everything behind the serving ledge below head
// height, and leave the centre open for the attendant and handoff.
export function storefront(g: Group, kit, k: number, paint: number) {
  const { box, drum, ball, bar } = kit;
  const B = (c, x, y, z, w, h, d) => box(g, c, x, y, z, w, h, d);
  const D = (c, x, y, z, r, h, top = r, n = 12) =>
    drum(g, c, x, y, z, r, h, top, n);
  const signs = [3.36, 4.16, 3.81, 4.34, 0, 3.59];
  const colors = [cherry, 0xffadac, wood, 0x31697f, 0, teal];
  const trim = colors[k - 31];
  const roof = signs[k - 31];
  // Stock and working surface.
  B(iron, 0, 1.13, -1.26, 3, 0.34, 0.52);
  B(cream, 0, 1.31, -1.23, 3, 0.07, 0.55);
  for (const d of [-1, 1]) {
    B(trim, d * 1.48, 1.91, 1.38, 0.18, 2.71, 0.24);
    B(gold, d * 1.48, 2.28, 1.38, 0.21, 0.08, 0.28);
    B(cream, d * 1.48, 1.12, 1.38, 0.24, 0.16, 0.3);
    for (let i = 0; i < 3; i++) {
      const x = d * (0.54 + i * 0.32);
      B(trim, x, 0.79, 1.64, 0.29, 0.62, 0.044);
      if (k === 31) {
        B(cream, x, 0.86, 1.67, 0.285, 0.17, 0.04);
        B(iron, x, 0.86, 1.7, 0.14, 0.14, 0.024);
      } else B(gold, x, 0.85, 1.68, 0.055, 0.45, 0.035);
    }
  }
  if (k === 31) {
    // Streamlined diner, chrome fascia, extractor stacks and grille.
    for (const [i, c] of [iron, cream, cherry, cream, paint].entries()) {
      B(c, 0, 2.66 + i * 0.146, 0, 3.55, 0.146, 3.52);
      for (const d of [-1, 1])
        D(c, d * 1.58, 2.66 + i * 0.146, 1.57, 0.305, 0.146);
    }
    B(cream, 0, 3.34, 0, 3.36, 0.1, 3.31);
    for (const d of [-1, 1]) {
      for (const h of [0.54, 1.1]) B(cream, d * 1.71, h, 0, 0.11, 0.101, 3.24);
      D(iron, d * 1.22, 3.74, -1.05, 0.19, 1.01);
      for (const h of [3.63, 4.13]) D(gold, d * 1.22, h, -1.05, 0.236, 0.09);
      D(cherry, d * 1.22, 4.26, -1.05, 0.31, 0.18, 0.11);
      B(iron, d * 0.88, 1.43, 1.11, 0.63, 0.19, 0.39);
      for (let j = 0; j < 2; j++) {
        const x = d * (0.73 + 0.3 * j);
        for (const [i, c] of [copper, wood, 0x89bd31, gold].entries())
          D(c, x, 1.55 + i * 0.05, 1.14, 0.136, 0.055);
        ball(g, 0xf3ab43, x, 1.74, 1.14, 0.139, 0.082, 0.139);
      }
    }
    B(iron, 0, 2.42, -1.16, 2.88, 0.39, 0.52);
    for (let i = -6; i <= 6; i++)
      B(cream, i * 0.208, 2.42, -0.88, 0.074, 0.245, 0.04);
  } else if (k === 32) {
    // Patisserie with pitched tiled roof, scalloped valance and tiered pastries.
    B(cream, 0, 2.99, 0, 3.47, 0.34, 3.39);
    for (const d of [-1, 1]) {
      for (let i = 0; i < 6; i++) {
        const x = 0.16 + 0.302 * i;
        B(
          i % 2 ? paint : trim,
          d * x,
          4.15 - 0.56 * x,
          0,
          0.416,
          0.14,
          3.63,
        ).rotation.z = -d * 0.51;
        B(cream, d * x, 3.59 - 0.28 * x, 1.58, 0.31, 1.08 - 0.56 * x, 0.14);
      }
      bar(g, gold, [0, 4.18, 1.86], [d * 1.85, 3.14, 1.86], 0.062);
      for (let i = 0; i < 3; i++) {
        const x = d * (0.56 + i * 0.315);
        for (const [j, h] of [1.39, 1.73].entries()) {
          B(cream, x, h, 1.12, 0.306, 0.048, 0.39);
          D(j ? wood : trim, x, h + 0.109, 1.12, 0.105, 0.155, 0.14);
          ball(g, cream, x, h + 0.193, 1.12, 0.127, 0.09, 0.127);
          ball(g, cherry, x, h + 0.28, 1.12, 0.045);
        }
      }
    }
    for (let i = -4; i <= 4; i++) {
      const c = i % 2 ? cream : paint;
      B(c, i * 0.393, 2.76, 1.43, 0.392, 0.12, 0.977).rotation.x = 0.35;
      ball(g, c, i * 0.393, 2.57, 1.87, 0.194, 0.145, 0.087);
    }
  } else if (k === 33) {
    // Copper coffee roastery with deep timber fins and a burr grinder.
    for (const d of [-1, 1]) {
      for (let i = -4; i <= 4; i++)
        B(wood, 1.77 * d, 1.72, i * 0.36, 0.12, 2.41, 0.085);
      bar(g, wood, [d * 1.52, 2.08, 1.39], [d * 1.52, 2.79, 1.87], 0.069);
      for (let i = 0; i < 3; i++)
        B(wood, d * (0.6 + i * 0.37), 1.84, -1.13, 0.26, 0.96, 0.34);
    }
    B(wood, 0, 2.92, 0, 3.76, 0.23, 3.78);
    B(gold, 0, 3.06, 0, 3.82, 0.064, 3.82);
    D(paint, 0, 3.42, 0, 1.82, 0.71, 1.09, 8);
    D(copper, 0, 3.8, 0, 1.14, 0.12, 1.14, 8);
    B(iron, -0.92, 1.62, 1.09, 0.64, 0.58, 0.48);
    B(copper, -0.92, 1.83, 1.09, 0.74, 0.24, 0.52);
    for (const x of [-1.09, -0.77]) {
      D(cream, x, 1.436, 1.44, 0.087, 0.24, 0.116);
      D(wood, x, 1.555, 1.44, 0.107, 0.015);
      D(gold, x, 1.65, 1.38, 0.035, 0.14);
    }
    D(iron, 0.91, 1.62, 1.02, 0.19, 0.65);
    D(copper, 0.91, 2.04, 1.02, 0.13, 0.28, 0.279);
    D(wood, 0.91, 2.21, 1.02, 0.28, 0.07);
  } else if (k === 34) {
    // Tent ribs converge on the cap. Alternating split panels form a pinwheel.
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6,
        x = Math.sin(a),
        z = Math.cos(a);
      for (let j = 0; j < 4; j++) {
        const r = 0.34 + j * 0.4;
        const panel = B(
          i % 2 ? cream : paint,
          r * x,
          4.41 - r * 0.825,
          r * z,
          0.543 * r,
          0.125,
          0.574,
        );
        panel.rotation.set(0.69, a, 0, "YXZ");
      }
      bar(g, gold, [0, 4.44, 0], [1.78 * x, 2.98, 1.78 * z], 0.04);
    }
    B(trim, 0, 2.87, 0, 3.6, 0.27, 3.6);
    for (const d of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const x = d * (0.61 + 0.32 * i),
          h = 0.28 + 0.09 * i;
        B(i % 2 ? paint : cherry, x, 1.31 + h / 2, 1.14, 0.28, h, 0.28);
        B(gold, x, 1.31 + h / 2, 1.14, 0.067, h + 0.02, 0.3);
        B(cream, x, 1.31 + h, 1.14, 0.3, 0.063, 0.31);
      }
      for (const h of [1.55, 2.14]) {
        B(gold, d * 0.89, h, -1.06, 1.1, 0.06, 0.39);
        for (const x of [0.57, 0.89, 1.21]) {
          ball(g, copper, d * x, h + 0.214, -1.08, 0.135, 0.171, 0.14);
          for (const s of [-1, 1])
            ball(g, wood, d * x + s * 0.108, h + 0.337, -1.08, 0.063);
        }
      }
    }
  } else {
    // First aid. Recessed steriliser, supply drawers and marked side windows.
    B(cream, 0, 2.83, 0, 3.74, 0.25, 3.78);
    B(teal, 0, 3.01, 0, 3.78, 0.119, 3.8);
    B(paint, 0, 3.21, -0.37, 3.38, 0.31, 2.64);
    B(cream, 0, 3.47, -0.37, 3.17, 0.235, 2.45);
    for (const d of [-1, 1]) {
      B(blue, d * 1.71, 1.82, 0, 0.16, 1.51, 2.55);
      D(teal, d * 1.35, 3.24, 1.35, 0.14, 0.37);
      ball(g, cream, d * 1.35, 3.47, 1.35, 0.144);
      for (const [h, w] of [
        [0.225, 1.09],
        [1.09, 0.225],
      ])
        B(cherry, d * 1.81, 1.82, 0, 0.08, h, w);
      for (let j = 0; j < 3; j++) {
        B(cream, d * 0.87, 1.53 + j * 0.35, -1.03, 0.99, 0.323, 0.46);
        B(teal, d * 0.87, 1.53 + j * 0.35, -0.79, 0.28, 0.058, 0.06);
      }
      B(cream, d * 0.93, 1.536, 1.06, 0.57, 0.46, 0.35);
      for (const [h, w] of [
        [0.086, 0.32],
        [0.32, 0.086],
      ])
        B(cherry, d * 0.93, 1.54, 1.25, w, h, 0.035);
    }
  }
  return roof;
}
