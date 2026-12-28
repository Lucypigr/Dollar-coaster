import * as T from "three";

const { sin, cos, PI } = Math,
  tau = 2 * PI;
const cream = 0xffedcb,
  gold = 0xffb443,
  ink = 0x16162f,
  rose = 0xee5066,
  aqua = 0x64dad2;
const { smoothstep } = T.MathUtils;
const pulse = (u: number, center: number, width: number) =>
  Math.abs(u - center) > 5 * width
    ? 0
    : Math.exp(-(((u - center) / width) ** 2));

// Cues are absolute fractions of the powered cycle. Scrubbing, a reload and
// multiple ride instances must all produce exactly the same stage state.
export function theatreCue(haunted: boolean, u: number) {
  const rise = smoothstep(u, 0.31, 0.51) - smoothstep(u, 0.68, 0.87);
  const chase = smoothstep(u, 0.32, 0.63) - smoothstep(u, 0.72, 0.95);
  return haunted
    ? {
        light:
          pulse(u, 0.37, 0.026) +
          pulse(u, 0.482, 0.012) +
          pulse(u, 0.52, 0.034) +
          pulse(u, 0.59, 0.025),
        turn: -tau * (smoothstep(u, 0.33, 0.48) - smoothstep(u, 0.77, 0.98)),
        rise,
        chase,
      }
    : {
        light: 0.32 * rise + 0.74 * pulse(u, 0.56, 0.056),
        turn: 0,
        rise,
        chase,
      };
}

export function theatre(g: T.Group, kit, haunted: boolean) {
  const { box, bar, group, ball, drum, batch } = kit;
  const light = new T.PointLight(haunted ? 0xc593ff : 0xffd49b, 0, 11);
  g.add(light);
  // Both doors are above the train envelope at rest. A shared fly bar
  // descends only when the entire car is behind the threshold.
  const curtain = group(g, 0, 7.64, 4.63);
  curtain.name = "theatre-curtain";
  for (const d of [-1, 1]) {
    for (let i = 0; i < 24; i++) {
      const x = d * (5.45 + i * 0.29);
      box(
        curtain,
        haunted ? (i % 2 ? 0x542342 : 0x7d3050) : i % 2 ? 0x244677 : 0x295398,
        x,
        -3.61,
        0,
        0.305,
        7.22,
        i % 2 ? 0.18 : 0.29,
      );
      if (i % 4 === 1)
        box(
          curtain,
          gold,
          x,
          -2.32 - 0.65 * cos(i),
          -0.16,
          0.17,
          0.17,
          0.06,
        ).rotation.z = PI / 4;
    }
    box(curtain, gold, 8.79 * d, -7.09, 0, 6.96, 0.1, 0.33);
  }
  batch(curtain, true);
  const advance = (u: number) => {
    curtain.scale.y =
      0.075 +
      0.925 * (smoothstep(u, 0.37, 0.414) - smoothstep(u, 0.555, 0.609));
    return theatreCue(haunted, u);
  };
  const wall = haunted ? 0x30213e : 0x1c356a;
  box(g, wall, 0, 3.83, 2.32, 9.6, 7.5, 0.35);
  // Keep fixed scenery in the pavilion batch.
  for (let j = 0; j < 32; j++) {
    const x = 4.52 * sin(7.13 * j),
      y = 3.9 + 3.24 * sin(3.55 * j);
    box(
      g,
      haunted ? 0xa98ac7 : cream,
      x,
      y,
      2.08,
      0.065,
      0.065,
      0.045,
    ).rotation.z = PI / 4;
  }
  if (haunted) {
    const brass = 0xc88e49,
      stone = 0x625373;
    for (const d of [-1, 1]) {
      for (const x of [2.5, 4.32]) {
        drum(g, stone, d * x, 3.3, 1.65, 0.22, 6.6, 0.22, 8);
        for (const y of [0.52, 0.84, 5.7, 6.1])
          drum(g, brass, d * x, y, 1.65, 0.34, 0.14, 0.32, 8);
      }
      for (let j = 0; j < 3; j++) {
        const x = d * (2.95 + j * 0.45),
          h = j === 1 ? 4.96 : 4.32;
        box(g, 0x885091, x, h / 2 + 0.7, 1.93, 0.36, h, 0.16);
        box(g, 0xce6d86, x, h + 0.65, 1.92, 0.29, 0.29, 0.19).rotation.z =
          PI / 4;
        for (let i = 0; i < 3; i++)
          box(g, gold, x, 2 + i, 1.77, 0.18, 0.18, 0.06).rotation.z = PI / 4;
      }
      for (let i = 0; i < 5; i++) {
        const x = d * (1.7 + i * 0.52),
          y = 1.1 + 0.32 * (i % 3);
        drum(g, cream, x, y / 2, -2.38, 0.087, y, 0.087, 8);
        ball(g, gold, x, y + 0.14, -2.38, 0.074, 0.146, 0.074);
      }
    }
    // Brass clock face, recessed chapter ring and rotating minute hand.
    for (const [r, z, c] of [
      [2.08, 1.7, brass],
      [1.96, 1.52, ink],
      [1.66, 1.39, 0x524069],
      [1.56, 1.26, ink],
    ])
      drum(g, c, 0, 4.61, z, r, 0.22, r, 48).rotation.x = PI / 2;
    for (let j = 0; j < 12; j++) {
      const a = (j * PI) / 6;
      box(
        g,
        cream,
        1.77 * sin(a),
        4.61 + 1.77 * cos(a),
        1.31,
        0.084,
        j % 3 ? 0.21 : 0.36,
        0.08,
      ).rotation.z = -a;
    }
    box(g, brass, 0.37, 5.01, 1.04, 0.14, 1.14, 0.09).rotation.z = -0.75;
    const hand = group(g, 0, 4.61, 0.93);
    hand.name = "midnight-hand";
    box(hand, gold, 0, 0.55, 0, 0.087, 2.13, 0.09);
    box(hand, gold, 0, 1.4, 0, 0.23, 0.23, 0.12).rotation.z = PI / 4;
    ball(hand, rose, 0, 0, 0, 0.195);
    batch(hand, true);
    const ghosts = [1, 0, -1].map((d, i) => {
      const x = d * 4.17,
        z = d ? -1.08 : -2.94;
      drum(g, stone, x, 0.68, z, 1.13, 1.12, 0.98, 8);
      drum(g, ink, x, 1.19, z, 1.04, 0.2, 1.04, 8);
      const a = group(g, x, 0, z);
      a.name = "wraith-" + i;
      drum(a, cream, 0, 0, 0, 0.92, 1.37, 0.76, 16);
      ball(a, cream, 0, 0.61, 0, 0.773, 0.81, 0.773);
      for (let j = 0; j < 9; j++)
        ball(
          a,
          cream,
          0.72 * sin((j * tau) / 9),
          -0.61,
          0.72 * cos((j * tau) / 9),
          0.23,
          0.28,
          0.23,
        );
      for (const side of [-1, 1]) {
        ball(a, ink, side * 0.29, 0.71, 0.71, 0.146, 0.194, 0.081);
        ball(a, rose, side * 0.29, 0.7, 0.781, 0.071, 0.114, 0.035);
        ball(a, cream, side * 0.93, 0.25, 0.28, 0.22, 0.46, 0.22).rotation.z =
          -side * 0.72;
      }
      ball(a, ink, 0, 0.24, 0.79, 0.144, 0.218, 0.07);
      drum(a, 0x552d61, 0, -0.12, 0, 0.86, 0.16, 0.83, 16);
      ball(a, gold, 0, -0.12, 0.852, 0.11);
      if (!d) {
        drum(a, ink, 0, 1.28, 0, 0.78, 0.1);
        drum(a, ink, 0, 1.58, 0, 0.49, 0.61, 0.57);
        drum(a, rose, 0, 1.41, 0, 0.52, 0.12);
      }
      batch(a, true);
      return a;
    });
    return (_a: number, u: number) => {
      const q = advance(u);
      hand.rotation.z = q.turn;
      light.position.set(3.1 - 6.2 * q.chase, 4.3, -4.6);
      light.intensity = 98 * q.light;
      ghosts.forEach((o, i) => {
        const v = pulse(u, [0.37, 0.502, 0.582][i], i === 1 ? 0.046 : 0.036);
        o.position.y = 1.25 + v * (i === 1 ? 1.43 : 1.81);
        o.scale.setScalar(0.004 + 0.996 * v);
        o.rotation.y = PI / 2 + (i * PI) / 2 + 0.18 * sin(tau * 8 * u);
      });
    };
  }
  // A layered paper-cut skyline. Balloon crosses the camera from the first
  // bend to the last, while the moon rises behind the spires.
  for (let i = -6; i <= 6; i++) {
    const x = i * 0.72,
      y = 1.1 + 0.95 * Math.abs(sin(i * 6.9));
    box(g, i % 2 ? 0x4478a1 : 0x38568b, x, y / 2, 1.23, 0.7, y, 0.64);
    drum(
      g,
      i % 2 ? aqua : rose,
      x,
      y + 0.38,
      1.23,
      0.54,
      0.86,
      0.03,
      4,
    ).rotation.y = PI / 4;
    ball(g, gold, x, y + 0.86, 1.23, 0.09);
    for (const d of [-1, 1])
      box(g, cream, x + 0.15 * d, y - 0.4, 0.88, 0.12, 0.3, 0.06);
  }
  for (let i = -3; i <= 3; i++) {
    const x = i * 1.37,
      y = 6.47 + 0.55 * cos(i * 2.6);
    bar(g, cream, [x, 7.64, 1.76], [x, y, 1.76], 0.018);
    for (let j = 0; j < 2; j++)
      box(g, gold, x, y, 1.76, 0.12, 0.62, 0.12).rotation.z = (j * PI) / 2;
  }
  for (const d of [-1, 1]) {
    for (let j = -2; j <= 2; j++) {
      const r = 0.79 - 0.15 * Math.abs(j);
      ball(
        g,
        j % 2 ? 0xb3cfee : cream,
        d * 3.65 + j * 0.57,
        1.14,
        -1.19,
        r,
        r * 0.86,
        r,
      );
      ball(g, 0x83a9d1, d * 3.65 + j * 0.54, 0.64, -1.08, r, 0.54, r);
    }
  }
  const moon = group(g, 0, 0, 1.65);
  moon.name = "luna-moon";
  ball(moon, gold, 0, 0, 0, 1.42, 1.42, 0.24);
  for (const d of [-1, 1]) {
    ball(moon, ink, 0.46 * d, 0.08, -0.23, 0.058, 0.12, 0.04);
    ball(moon, 0xff8263, 0.67 * d, -0.14, -0.217, 0.16, 0.087, 0.036);
    bar(moon, ink, [0, -0.28, -0.26], [d * 0.14, -0.2, -0.26], 0.024);
  }
  batch(moon, true);
  const ship = group(g);
  ship.name = "luna-balloon";
  drum(ship, 0xb86238, 0, 0, 0, 0.63, 0.61, 0.79, 12);
  for (const h of [-0.23, 0, 0.3])
    drum(ship, gold, 0, h, 0, 0.75 + h * 0.26, 0.066, 0.75 + h * 0.26, 12);
  ball(ship, cream, 0, 0.88, 0, 0.59, 0.54, 0.55);
  for (const d of [-1, 1]) {
    ball(ship, cream, d * 0.26, 1.56, 0, 0.153, 0.55, 0.17).rotation.z =
      -d * 0.19;
    ball(ship, 0xff9997, d * 0.26, 1.6, 0.09, 0.085, 0.394, 0.097).rotation.z =
      -d * 0.19;
    ball(ship, ink, d * 0.22, 0.93, 0.51, 0.069, 0.096, 0.055);
    ball(ship, 0xff9b96, d * 0.36, 0.78, 0.43, 0.094, 0.054, 0.055);
    ball(ship, cream, d * 0.38, 0.4, 0.51, 0.126, 0.17, 0.145);
    for (const z of [-0.45, 0.45])
      bar(ship, gold, [d * 0.61, 0.29, z], [d * 0.88, 2.71, z], 0.026);
  }
  ball(ship, rose, 0, 0.8, 0.566, 0.07, 0.047, 0.045);
  drum(ship, aqua, 0, 0.41, 0, 0.465, 0.24);
  ball(ship, rose, 0, 3.22, 0, 1.17, 1.21, 1.17);
  for (let j = 0; j < 8; j++)
    ball(
      ship,
      j % 2 ? gold : cream,
      0.77 * sin((j * PI) / 4),
      3.22,
      0.77 * cos((j * PI) / 4),
      0.446,
      1.18,
      0.446,
    );
  drum(ship, ink, 0, 2.15, 0, 0.45, 0.18);
  batch(ship, true);
  return (_a: number, u: number) => {
    const q = advance(u);
    moon.position.y = 1.3 + 3.31 * q.rise;
    ship.position.set(
      4.4 - 8.8 * q.chase,
      1.67 + 0.84 * q.rise + 0.22 * sin(6 * tau * u),
      -2.37 - 0.69 * q.rise,
    );
    ship.rotation.y = PI / 2 + PI * q.chase;
    ship.rotation.z = 0.09 * sin(tau * 4 * u);
    light.position.set(ship.position.x, 4.4, -4.86);
    light.intensity = 63 * q.light;
  };
}
