import { storefront } from "./storefront.ts";
import { midnight } from "./midnight.ts";
import { dawn } from "./dawn.ts";
import { chute, tandem, crossfall, launchDock, gangways } from "./flume.ts";
import { Arena, Lanterns, midway } from "./midway.ts";
import { theatre } from "./theatre.ts";
import { servicePlace, terraceTables } from "./service-floor.ts";
import { driveAngle, surge, pendulumSpan } from "./ride-motion.ts";
import { bridgeLevel } from "./aisle.ts";
import * as T from "three";
import { festivalInfo, types, seatLens } from "./facilities.ts";
import type { Building } from "./sim.ts";
import { enamel, storyFront } from "./sign.ts";
const pi = Math.PI,
  tau = 2 * pi,
  { sin, cos } = Math,
  navy = 0x153950,
  ivory = 0xffedc6,
  gold = 0xffb639,
  red = 0xe55337,
  mint = 0x18aaa1;
export function festival(b: Building, g: T.Group, kit) {
  const { group, bar, box, ball, drum, seat, batch, eye, mesh, lathe } = kit;
  const k = b.k,
    n = types[k][4],
    r = types[k][1] * 2;
  const paint = [red, mint, 0x7654bb, 0x2073bb, 0xe95c8d][b.livery ?? k % 5];
  const motions: Array<(a: number, u: number, e: number) => void> = [];
  // Retain the promenade palette on fixed fixtures and batch the fine inlay.
  if (k <= 30) {
    for (const d of [-1, 1])
      for (const f of [-1, 1]) {
        const x = d * (r - 1.67),
          z = f * (r - 1.67);
        drum(g, navy, x, 0.51, z, 0.84, 0.38, 0.96, 10);
        drum(g, gold, x, 0.74, z, 0.99, 0.09, 0.99, 10);
        for (let i = 0; i < 6; i++)
          ball(
            g,
            i % 2 ? 0x42935e : 0x72ab3d,
            x + 0.48 * sin((i * pi) / 3),
            0.88,
            z + 0.48 * cos((i * pi) / 3),
            0.44,
            0.46,
            0.44,
          );
        drum(g, ivory, x, 1.86, z, 0.083, 2.55);
        ball(g, gold, x, 3.23, z, 0.27, 0.41, 0.27);
        drum(g, navy, x, 3.65, z, 0.37, 0.31, 0.05, 8);
      }
    if ([14, 15, 16, 17, 20, 30].includes(k)) {
      for (let i = 0; i < 24; i++) {
        const a = (i * pi) / 12;
        const x = r * 0.66 * sin(a),
          z = r * 0.66 * cos(a);
        box(
          g,
          i % 2 ? ivory : gold,
          x,
          0.318,
          z,
          0.27,
          0.02,
          i % 2 ? r * 0.27 : r * 0.35,
        ).rotation.y = a;
      }
      for (let i = 0; i < 8; i++)
        box(g, ivory, 0, 0.324, 0, 0.28, 0.03, r * 0.84).rotation.y =
          (i * pi) / 8;
    }
    if (k === 20 || k === 30) {
      for (const d of [-1, 1])
        for (const s of [-1, 1])
          for (let j = 0; j < 4; j++) {
            const x = d * (5.5 + j * 1.63),
              z = s * (6.7 + sin(j * 3.7) * 2.8);
            drum(g, 0x754934, x, 1.6, z, 0.19, 2.62);
            for (let f = 0; f < 3; f++)
              drum(
                g,
                [0x177457, 0x479246, 0x85b840][f],
                x,
                1.95 + 0.76 * f,
                z,
                1.32 - 0.21 * f,
                1.94,
                0.06,
                8,
              );
          }
    }
  }
  function chair(o, x = 0, y = 0, z = 0, c = paint) {
    seat(o, c, x, y, z, false, true);
    eye(o, x, y + seatLens[k], z);
    box(o, navy, x, y - 0.35, z, 0.25, 0.48, 0.25);
    box(o, navy, x, y - 0.6, z + 0.12, 0.94, 0.09, 1.21);
    // Shoe sole is 393 mm below the seated knee (+183 mm).
    // Cantilever from the seat post, keeping the lower chassis intact.
    box(o, navy, x, y - 0.245, z + 0.32, 0.54, 0.07, 0.55);
    box(o, gold, x, y - 0.245, z + 0.6, 0.55, 0.07, 0.035);
  }
  function crown(o, y, R, N = 16) {
    drum(o, navy, 0, y, 0, R, 0.23);
    drum(o, paint, 0, y + 0.15, 0, R * 0.98, 0.11);
    drum(o, gold, 0, y - 0.15, 0, R * 0.98, 0.07);
    for (let i = 0; i < 8; i++) {
      const angle = (i * pi) / 4;
      box(
        o,
        ivory,
        R * 0.48 * sin(angle),
        y - 0.202,
        R * 0.48 * cos(angle),
        0.12,
        0.055,
        R * 0.89,
      ).rotation.y = angle;
    }
    drum(o, navy, 0, y - 0.24, 0, R * 0.22, 0.14);
    for (let i = 0; i < N; i++)
      ball(
        o,
        ivory,
        R * sin((tau * i) / N),
        y,
        R * cos((tau * i) / N),
        0.075,
      ).userData.nearOnly = true;
  }
  function bearing(o, x, y, z, R) {
    for (const [rad, len, c] of [
      [R, 0.52, navy],
      [R * 0.81, 0.63, gold],
      [R * 0.62, 0.72, paint],
      [R * 0.31, 0.83, ivory],
    ])
      drum(o, c, x, y, z, rad, len).rotation.z = pi / 2;
  }
  function legs(x, h, w) {
    for (const s of [-1, 1]) {
      bar(g, navy, [x, 0.3, s * w], [x, h, 0], 0.27);
      bar(g, paint, [x, 0.32, s * w], [x, h * 0.72, s * w * 0.28], 0.293);
      drum(g, ivory, x, 0.53, s * w, 0.62, 0.57, 0.43);
      drum(g, gold, x, 0.87, s * w, 0.42, 0.15);
    }
    bar(g, gold, [x, h * 0.61, -w * 0.39], [x, h * 0.61, w * 0.39], 0.13);
    bearing(g, x, h, 0, 0.78);
  }
  function ring(o, R, count) {
    crown(o, -0.83, R + 0.39, 32);
    for (let i = 0; i < count; i++) {
      const a = (tau * i) / count,
        p = group(o, R * sin(a), 0, R * cos(a));
      p.rotation.y = a;
      chair(p, 0, 0, 0, i % 2 ? ivory : paint);
      batch(p, true);
    }
  }
  if (k === 14) {
    // Keep the A-frames clear of the outward-facing riders at the low pass.
    const halfAxle = pendulumSpan;
    for (const s of [-1, 1]) legs(halfAxle * s, 10.4, 6);
    const arm = group(g, 0, 10.4, 0),
      disc = group(arm, 0, -9, 0);
    bar(arm, navy, [-halfAxle, 0, 0], [halfAxle, 0, 0], 0.29);
    for (let s of [-1, 1]) {
      bar(arm, paint, [s * 2.9, 0, 0], [s * 0.33, -8.5, 0], 0.21);
      bar(arm, gold, [s * 2.9, 0, 0], [0, -4, 0], 0.105);
    }
    drum(arm, ivory, 0, -4, 0, 0.24, 8, 0.55);
    drum(arm, navy, 0, -8.3, 0, 0.96, 0.86, 0.54);
    drum(disc, paint, 0, -0.28, 0, 1.08, 1.05, 0.67);
    ring(disc, 2.55, n);
    batch(arm, true);
    batch(disc, true);
    motions.push((a, u, e) => {
      arm.rotation.x = 1.69 * sin(10 * pi * u) * e;
      disc.rotation.y = a * 4;
    });
  }
  if (k === 15) {
    const axle = group(g, 0, 6, 0),
      car = group(axle, 0, -4.5, 0);
    for (const d of [-1, 1]) {
      legs(d * 4.32, 6, 3.9);
      bar(axle, navy, [d * 4.35, 0, 0], [d * 3.55, 0, 0], 0.32);
      box(axle, paint, d * 3.55, -1.27, 0, 0.48, 6.5, 0.68);
      box(axle, gold, d * 3.55, 1.65, 0, 0.75, 1.3, 1.14);
      bearing(axle, d * 3.55, -4.5, 0, 0.57);
    }
    box(car, navy, 0, -0.67, 0, 6.65, 0.19, 1.73);
    box(car, paint, 0, 0.12, -0.65, 6.6, 1.5, 0.22);
    for (const s of [-1, 1]) box(car, gold, s * 3.19, 0, 0, 0.19, 1.54, 1.7);
    for (let i = 0; i < n; i++) chair(car, i - 2.5);
    batch(axle, true);
    batch(car, true);
    // Integrate a trapezoidal speed profile. The cabin levels out before
    // returning to the deck, retaining two axle circuits and five flips.
    function turn(t: number) {
      const ramp = 0.16,
        x = T.MathUtils.clamp(t, 0, 1);
      if (x < ramp) return (x * x) / (2 * ramp * (1 - ramp));
      if (x > 1 - ramp) return 1 - (1 - x) ** 2 / (2 * ramp * (1 - ramp));
      return (x - ramp / 2) / (1 - ramp);
    }
    motions.push((a, u) => {
      axle.rotation.x = a * 2;
      const rolls = 2 * turn((u - 0.17) / 0.33) + 3 * turn((u - 0.5) / 0.33);
      car.rotation.x = tau * rolls - axle.rotation.x;
    });
  }
  if (k === 16) {
    const rotor = group(g, 0, 4.25, 0);
    drum(g, navy, 0, 2, 0, 1.66, 3.6, 0.78);
    crown(rotor, 0, 1.3);
    for (const d of [-1, 1]) {
      for (const z of [-0.48, 0.48]) {
        bar(rotor, paint, [0, 0, z], [8 * d, 0, z], 0.22);
        bar(rotor, gold, [0, 1, z], [8 * d, 0, z], 0.11);
      }
      drum(rotor, ivory, 8 * d, -1, 0, 0.41, 2.4);
      const o = group(rotor, 8 * d, -2.65, 0);
      drum(o, paint, 0, 0.45, 0, 0.83, 2.4, 0.57);
      ring(o, 2.22, 6);
      batch(o, true);
      motions.push((a) => (o.rotation.y = d * a * 5));
    }
    batch(rotor, true);
    motions.push((a) => (rotor.rotation.y = a * 2));
  }
  if (k === 17) {
    // Split boarding walks clear the track before the first lateral swing.
    for (const side of [-1, 1]) {
      const deck = group(g);
      deck.name = "disk-access";
      for (const sign of [-1, 1]) {
        for (let j = 0; j < 18; j++) {
          const a = ((j + 0.5) * Math.PI) / 36,
            x = sign * 3.44 * Math.cos(a),
            z = side * 3.44 * Math.sin(a);
          const y = bridgeLevel(z);
          const tread = group(deck, x, y - 0.068, z);
          tread.rotation.y = Math.atan2(x, z);
          box(tread, navy, 0, -0.085, 0, 0.34, 0.19, 0.93);
          box(tread, ivory, 0, 0.038, 0, 0.32, 0.059, 0.91);
          box(tread, gold, 0, 0.073, 0.38, 0.32, 0.018, 0.115);
          for (const part of [...tread.children]) deck.attach(part);
          deck.remove(tread);
        }
      }
      batch(deck, true);
      motions.push((a, u) => {
        deck.position.z =
          side * 5.1 * T.MathUtils.smoothstep(Math.min(u, 1 - u), 0, 0.053);
      });
    }
    const slide = group(g),
      wheel = group(slide, 0, 0.94, 0);
    for (const z of [-1.2, 1.2])
      for (let x = -10; x < 10; x++) {
        const y = 0.55 + x * x * 0.052;
        bar(g, paint, [x, y, z], [x + 1, 0.55 + (x + 1) ** 2 * 0.052, z], 0.14);
        if (x % 2 === 0) {
          bar(g, navy, [x, 0.31, z], [x, y, z], 0.14);
          bar(g, gold, [x, y, 1.25], [x, y, -1.25], 0.08);
        }
      }
    box(slide, navy, 0, 0, 0, 2.12, 0.4, 2.65);
    ring(wheel, 2.32, n);
    crown(wheel, 0, 0.9);
    batch(slide, true);
    batch(wheel, true);
    motions.push((a, u, e) => {
      const x = 9 * sin(6 * pi * u) * e;
      slide.position.set(x, 0.77 + 0.052 * x * x, 0);
      slide.rotation.z = Math.atan(0.104 * x);
      wheel.rotation.y = 6 * a;
    });
  }
  function hoop(o, c, y, R, t) {
    const m = mesh(o, new T.TorusGeometry(R, t, 7, 32), c, 0, y, 0);
    m.rotation.x = pi / 2;
    return m;
  }
  function spray(o, width) {
    const s = group(o, 0, k === 25 ? -0.55 : 0.26, -1.18);
    for (let i = 0; i < 18; i++) {
      const side = i % 2 ? 1 : -1;
      ball(
        s,
        i % 3 ? 0xe1ffff : 0x91edfa,
        side * (width + 0.23 * sin(i)),
        0.09 + (i % 5) * 0.07,
        -0.12 * i,
        0.105,
        0.082,
        0.19,
      );
    }
    batch(s, true);
    motions.push(
      (a, u, e) => (s.scale.y = 0.035 + e * (1.5 + 0.48 * sin(43 * a))),
    );
    return s;
  }
  if (k === 18 || k === 25) {
    const boat = k === 25;
    const arena = new Arena(k, b.cycle, n);
    midway.set(g.parent!, arena);
    motions.push((a, u) => arena.tick(u * b.cycle));
    drum(g, boat ? 0x39bbc7 : 0x537781, 0, 0.39, 0, 8.42, 0.1, 8.42, 64);
    hoop(g, navy, 0.59, 8.38, 0.21);
    for (let i = 0; i < 12; i++) {
      const a = (i * tau) / 12,
        x = 8.47 * sin(a),
        z = 8.47 * cos(a);
      drum(g, paint, x, 1.43, z, 0.113, 2.26);
      ball(g, ivory, x, 2.65, z, 0.196);
    }
    if (boat) {
      for (let i = 0; i < 5; i++) {
        const ripple = group(g, 2.1 * sin(i * 2), 0.455, 2.1 * cos(i * 2));
        hoop(ripple, 0xaffffb, 0, 1, 0.028);
        batch(ripple, true);
        motions.push((a) =>
          ripple.scale.setScalar(0.69 + 0.41 * sin(a * 6 + i)),
        );
      }
    }
    if (!boat) {
      hoop(g, gold, 2.38, 8.46, 0.067);
      hoop(g, ivory, 0.453, 5, 0.035);
    }
    for (let i = 0; i < n; i++) {
      const o = group(g),
        c = [red, mint, gold, 0x417dd3, 0xd461a5, ivory][i];
      chair(o, 0, 0, 0, c);
      hoop(o, navy, -0.42, boat ? 1.08 : 1.11, 0.23).scale.y = boat ? 1 : 1.34;
      if (boat) {
        drum(o, c, 0, -0.405, 0, 1, 0.35, 1.09);
        hoop(o, ivory, -0.12, 1.08, 0.067);
        const wake = spray(o, 0.8);
        // Compress the wake while hulls meet. Reserve the neighbouring
        // cockpit and shoe envelope even if the stern faces it directly.
        motions.push(() => {
          let clearance = 5;
          for (const other of arena.cars) {
            if (other !== p)
              clearance = Math.min(
                clearance,
                Math.hypot(other.x - p.x, other.z - p.z),
              );
          }
          const spread = T.MathUtils.smoothstep(clearance, 2.62, 4.8);
          wake.scale.x = 0.65 + 0.35 * spread;
          wake.scale.z = 0.13 + 0.87 * spread;
        });
      } else {
        ball(o, c, 0, -0.2, 0.98, 0.83, 0.36, 0.36);
        box(o, c, 0, -0.17, -0.71, 1.4, 0.56, 0.52);
        bar(o, navy, [0, 0, -0.81], [0, 2.52, -0.81], 0.031);
        ball(o, gold, 0, 2.52, -0.81, 0.105);
        for (const d of [-1, 1])
          ball(o, ivory, d * 0.43, -0.11, 1.18, 0.145, 0.122, 0.09);
      }
      batch(o, true);
      const p = arena.cars[i];
      motions.push((a, u, e) => {
        const bob = boat ? 0.084 * sin(11 * a + i) * e : 0;
        o.position.set(p.x, 1.11 + bob + 0.046 * p.kick, p.z);
        o.rotation.set(
          -0.046 * p.kick,
          p.yaw,
          boat ? 0.086 * sin(9 * a + i) * e + 0.08 * p.kick : 0,
          "YXZ",
        );
      });
    }
  }
  if (k === 22) {
    crown(g, 0.49, 7.94, 36);
    motions.push(dawn(g, kit, chair, paint));
  }
  if (k === 19 || k === 21) {
    const tea = k === 19,
      plane = k === 21,
      num = plane ? 6 : 5,
      hub = group(g);
    crown(g, 0.49, 7.94, 36);
    drum(g, navy, 0, 3.1, 0, 0.88, 5.21, 0.45);
    crown(g, 5.7, 1.09);
    ball(g, gold, 0, 6.29, 0, 0.42, 0.68, 0.42);
    for (let i = 0; i < num; i++) {
      const arm = group(hub),
        c = [paint, gold, mint, red, 0x6385bb, ivory][i];
      arm.rotation.y = (i * tau) / num;
      const o = group(arm, 0, 1.4, 5.3),
        link = group(arm, 0, 1.01, 0);
      box(link, c, 0, 0, 2.63, 0.41, 0.25, 5.38);
      box(link, gold, 0, 0.14, 2.63, 0.27, 0.055, 5.25);
      if (plane) {
        o.rotation.y = pi / 2;
        chair(o);
        // Keep the belly at -0.88 m and the crown below the seat shell.
        ball(o, c, 0, -0.56, 0, 0.6, 0.32, 1.77);
        for (const h of [-0.31, 0.81])
          ball(o, c, 0, h, 0.87, 1.96, 0.076, 0.52);
        for (const d of [-1, 1])
          bar(o, ivory, [d * 1.4, -0.29, 0.87], [d * 1.4, 0.81, 0.87], 0.05);
        ball(o, ivory, 0, -0.08, -1.41, 0.095, 0.59, 0.37);
        const prop = group(o, 0, -0.36, 1.78);
        ball(prop, navy, 0, 0, 0, 0.089, 0.85, 0.049);
        ball(prop, gold, 0, 0, 0.06, 0.16);
        batch(prop, true);
        motions.push((a) => (prop.rotation.z = 55 * a));
      } else {
        for (const d of [-1, 1]) chair(o, 0.51 * d);

        lathe(o, c, 0, -0.68, 0, [
          [0.83, 0],
          [1.08, 0.21],
          [1.37, 0.86],
          [1.39, 1],
          [1.31, 1],
          [1.06, 0.19],
        ]);
        hoop(o, gold, 0.32, 1.35, 0.06);
        hoop(o, ivory, 0.12, 1.29, 0.065);
        const handle = hoop(o, gold, -0.15, 0.42, 0.081);
        handle.rotation.x = 0;
        handle.position.x = 1.46;
        motions.push((a) => (o.rotation.y = a * (i % 2 ? -3 : 3)));
      }
      batch(o, true);
      batch(link, true);
      if (!tea)
        motions.push((a, u, e) => {
          const dy = e * 2.1 * (1 + 0.43 * sin(3 * a + i));
          link.rotation.x = -Math.atan2(dy, 5.3);
          link.scale.z = Math.hypot(dy, 5.3) / 5.3;
          o.position.y = 1.4 + dy;
          o.rotation.z = 0.16 * e * cos(3 * a + i);
        });
    }
    motions.push((a) => (hub.rotation.y = a * (tea ? 3 : 2)));
  }
  if ([20, 23, 24, 26, 27, 28, 29, 30].includes(k)) {
    const train = k === 20,
      cable = k === 30,
      transit = train || cable,
      water = k >= 23 && k <= 26,
      maze = k === 28,
      haunted = k === 27;
    const points = cable
      ? [
          [0, 1.48, 14],
          [0, 6, 8],
          [0, 8, 3],
          [0, 8, -3],
          [0, 6, -8],
          [0, 1.48, -14],
        ]
      : train
        ? [
            [0, 1.43, 14],
            [8, 1.43, 14],
            [14, 1.43, 9],
            [14, 1.43, -9],
            [8, 1.43, -14],
            [0, 1.43, -14],
            [-8, 1.43, -14],
            [-14, 1.43, -9],
            [-14, 1.43, 9],
            [-8, 1.43, 14],
          ]
        : maze
          ? [
              [0, 1.23, 9],
              [8, 1.23, 9],
              [9, 1.23, 4],
              [-3, 1.23, 3],
              [-3.21, 1.23, -2.7],
              [8, 1.23, -3],
              [8, 1.23, -9],
              [-8, 1.23, -9],
              [-9, 1.23, 7],
            ]
          : [
              [0, 1.32, 9],
              [6, 1.32, 9],
              [9, 1.32, 5],
              [9, k === 26 ? 4 : 1.37, 0],
              [8, k === 24 ? 4 : k === 26 ? 7 : 1.4, -6],
              [4, k === 24 ? 8 : k === 26 ? 8 : 1.39, -9],
              [-3, k === 24 ? 8 : k === 26 ? 6 : 1.28, -9],
              [-8, k === 24 ? 7 : k === 26 ? 4 : 1.47, -6],
              [-9, k === 26 ? 3 : 1.36, 1],
              [-7, 1.32, 7],
            ];
    const path = new T.CatmullRomCurve3(
      points.map(([x, y, z]) => new T.Vector3(x, y, z)),
      !cable,
    );
    const at = (t: number) =>
      path.getPointAt(cable ? Math.max(0, Math.min(1, t)) : (t + 1) % 1);
    const place = (o, t, dx = 0) => {
      const p = at(t),
        v = at(t + 0.001)
          .sub(at(t - 0.001))
          .normalize();
      o.position.copy(p);
      o.position.x += dx;
      o.rotation.set(
        cable ? 0 : -Math.asin(v.y),
        Math.atan2(v.x, v.z),
        k === 26 ? -crossfall(t) : 0,
        "YXZ",
      );
    };
    if (k === 26) {
      chute(g, kit, place, paint);
      launchDock(g, kit, b.exitOffset || 0);
      motions.push(gangways(g, kit, place));
    }
    if (haunted) {
      box(g, 0x403850, 0, 0.302, 0, 23.96, 0.058, 23.96);
      for (const d of [-1, 1]) {
        box(g, gold, 11.68 * d, 0.334, 0, 0.06, 0.006, 23.4);
        box(g, gold, 0, 0.334, 11.68 * d, 23.4, 0.006, 0.06);
      }
      motions.push(midnight(g, kit, chair, paint, place));
    }
    const N = haunted ? 0 : cable ? 32 : k === 26 ? 0 : 96;
    for (let i = 0; i < N; i++) {
      const p = at(i / N),
        q = at((i + 1) / N),
        mid = p.clone().lerp(q, 0.5),
        len = p.distanceTo(q);
      const frame = group(g);
      place(frame, (i + 0.5) / N);
      frame.position.copy(mid);
      if (cable) {
        for (const d of [-1, 1])
          bar(
            g,
            navy,
            [d * 1.75, p.y + 2.61, p.z],
            [d * 1.75, q.y + 2.61, q.z],
            0.058,
          );
      } else {
        const W = k === 23 ? 4.7 : 3.27;
        if (water) {
          box(frame, 0x29c1d1, 0, -0.79, 0, W, 0.18, len + 0.11);
          for (const d of [-1, 1]) {
            box(frame, ivory, d * W * 0.5, -0.7, 0, 0.19, 0.71, len + 0.28);
            box(frame, paint, d * W * 0.5, -0.32, 0, 0.21, 0.08, len + 0.28);
            box(
              frame,
              0xafffff,
              d * (W * 0.46 - 0.07 * sin(i)),
              -0.692,
              0,
              0.12,
              0.025,
              len * 0.82,
            );
          }
        } else {
          box(frame, 0x985735, 0, -0.92, 0, 2.38, 0.14, 0.3);
          for (const d of [-1, 1])
            box(frame, navy, d * 0.74, -0.79, 0, 0.12, 0.16, len + 0.12);
        }
        if (p.y > 1.56 && i % 3 === 0) {
          for (const d of [-1, 1])
            bar(frame, navy, [d, -0.86, 0], [d, -p.y + 0.28, 0], 0.131);
        }
        for (const part of [...frame.children]) g.attach(part);
      }
      g.remove(frame);
    }
    if (transit) {
      for (const d of [-1, 1]) {
        box(g, ivory, 0, 0.45, 16.32 * d, 11, 0.42, 1.9);
        for (const x of [-5, 5]) drum(g, navy, x, 2.5, 16.69 * d, 0.142, 4.56);
        box(g, paint, 0, 4.68, 16.24 * d, 11.4, 0.27, 2.84);
        box(g, gold, 0, 4.49, 16.24 * d, 11.58, 0.1, 2.9);
        if (cable) {
          for (const x of [-4, 4]) legsAt(x, d * 3, 10.7);
          box(g, navy, 0, 10.77, d * 3, 8.54, 0.37, 0.51);
        }
      }
    }
    function legsAt(x, z, H) {
      drum(g, navy, x, H / 2, z, 0.34, H, 0.21);
      drum(g, gold, x, 1, z, 0.47, 1.4, 0.36);
    }
    if (water) {
      // White water follows the very same tangent as the boat, including the lift.
      for (let i = 0; i < 5; i++) {
        const foam = group(g);
        for (let j = 0; j < 8; j++)
          ball(
            foam,
            j % 2 ? ivory : 0x93eafa,
            (j % 2 ? 1 : -1) * (1.03 + 0.15 * sin(j)),
            -0.667,
            0.34 * j,
            0.089,
            0.058,
            0.27,
          );
        batch(foam, true);
        motions.push((a) => place(foam, (a / tau + i / 5) % 1));
      }
      if (k === 24 || k === 26) {
        const wave = group(g);
        place(wave, k === 24 ? 0.802 : 0.81);
        for (let i = 0; i < 36; i++) {
          const x = (i % 2 ? 1 : -1) * (1.1 + 0.65 * sin(1.42 * i));
          ball(
            wave,
            i % 3 ? 0xe3ffff : 0x6fe4ee,
            x,
            0.25 + 0.76 * cos(i),
            sin(2 * i),
            0.08,
            0.19,
            0.1,
          );
        }
        batch(wave, true);
        motions.push((a) => {
          const h = surge(a);
          wave.visible = h > 0.04;
          wave.scale.y = 2.5 * h;
        });
      }
    }
    const cars = haunted ? 0 : train ? 4 : 1;
    for (let side = 0; side < (transit ? 2 : 1); side++)
      for (let j = 0; j < cars; j++) {
        const car = group(g),
          raft = k === 23;
        const count = n / cars;
        if (raft) {
          ringForRaft();
        } else {
          const single = k === 24 || k === 26,
            rows = single ? count : count / 2,
            L = 1.28 * rows + 0.84,
            W = single ? 1.54 : 2.51;
          box(car, navy, 0, -0.65, 0, W, 0.21, L);
          box(car, paint, 0, -0.49, 0, W, 0.16, L + 0.04);
          for (let i = 0; i < count; i++) {
            const z =
                ((rows - 1) / 2 - (single ? i : Math.floor(i / 2))) * 1.28,
              x = single ? 0 : i % 2 ? -0.52 : 0.52;
            if (!side) chair(car, x, 0, z);
            else seat(car, paint, x, 0, z);
          }
          for (const d of [-1, 1]) {
            if (k === 24)
              bar(
                car,
                0x9d5626,
                [d * 0.82, -0.24, -L / 2],
                [d * 0.82, -0.24, L / 2],
                0.27,
              );
            else if (k !== 26) {
              box(car, paint, (d * W) / 2, -0.12, 0, 0.12, 0.74, L);
              box(car, gold, (d * W) / 2, 0.26, 0, 0.14, 0.07, L);
              for (const s of [-1, 1]) {
                if (!cable)
                  bearing(car, d * 0.78, -0.62, s * (L / 2 - 0.41), 0.28);
                if (transit)
                  bar(
                    car,
                    navy,
                    [d * 1.17, 0, s * (L / 2 - 0.11)],
                    [d * 1.17, 1.71, s * (L / 2 - 0.11)],
                    0.049,
                  );
              }
            }
          }
          if (k === 26) tandem(car, kit, paint);
          if (transit) {
            box(car, ivory, 0, 1.71, 0, W + 0.25, 0.14, L + 0.15);
            box(car, paint, 0, 1.83, 0, W + 0.15, 0.14, L + 0.07);
            if (cable) drum(car, navy, 0, 2.24, 0, 0.097, 0.81);
            else if (!j) {
              drum(car, navy, 0, 2.33, 0.39, 0.19, 0.92, 0.39);
              drum(car, gold, 0, 2.79, 0.39, 0.42, 0.09);
              ball(car, gold, 0, 0.2, L / 2, 0.23);
            }
          }
          if (k === 29) {
            for (const d of [-1, 1]) {
              box(car, gold, d * 1.35, 0.04, 0, 0.08, 0.095, L);
              ball(car, gold, d * 0.78, 0.04, L / 2, 0.163);
            }
          }
          if (water) spray(car, 1);
        }
        function ringForRaft() {
          drum(car, navy, 0, -0.59, 0, 1.83, 0.26);
          hoop(car, paint, -0.29, 1.88, 0.21);
          hoop(car, gold, -0.035, 1.82, 0.068);
          for (let i = 0; i < 6; i++) {
            const o = group(car);
            o.rotation.y = (i * pi) / 3;
            chair(o, 0, 0, 1.09);
            batch(o, true);
          }
          spray(car, 1.67);
        }
        batch(car, true);
        motions.push((a, u, e) => {
          const t = a / tau;
          place(
            car,
            cable
              ? side
                ? 1 - t
                : t
              : train
                ? t * 0.5 + side * 0.5 + ((1.5 - j) * 2.32) / pathLength
                : t,
            cable ? (side ? -1.75 : 1.75) * (b.reverseCable ? -1 : 1) : 0,
          );
          if (k === 29) {
            // The carriage turns toward the performers, then aligns for unloading.
            car.rotateY(
              1.28 *
                T.MathUtils.smoothstep(t, 0.06, 0.23) *
                (1 - T.MathUtils.smoothstep(t, 0.66, 0.825)),
            );
          }
          if (water) {
            car.rotation.z += (k === 26 ? 0.042 : 0.1) * e * sin(13 * a);
            car.position.y += 0.068 * e * sin(17 * a);
            if (raft) car.rotateY(2 * a);
          }
        });
      }
    const pathLength = path.getLength();
    if (maze) {
      const hunt = new Lanterns();
      midway.set(g.parent!, hunt);
      motions.push((a, u) => hunt.tick(u));
      hunt.stops.forEach((s, i) => {
        const lamp = group(g),
          p = at(s);
        lamp.name = "garden-light-" + i;
        const color = [red, mint, gold, 0xed7aaa][i];
        drum(lamp, gold, 0, 0, 0, 0.21, 0.53, 0.21, 10);
        for (let j = 0; j < 8; j++) {
          const angle = (j * pi) / 4;
          ball(
            lamp,
            color,
            0.18 * sin(angle),
            0,
            0.18 * cos(angle),
            0.118,
            0.255,
            0.118,
          );
        }
        for (const y of [-0.26, 0.26])
          drum(lamp, navy, 0, y, 0, 0.16, 0.075, 0.16, 10);
        drum(lamp, gold, 0, -0.38, 0, 0.047, 0.2, 0.017, 8);
        ball(lamp, ivory, 0, 0.34, 0, 0.083);
        batch(lamp, true);
        const glow = group(lamp);
        ball(glow, 0xffdc69, 0, 0, 0, 0.32, 0.28, 0.32);
        for (let j = 0; j < 8; j++) {
          const angle = (j * pi) / 4;
          ball(glow, ivory, 0.51 * sin(angle), 0.44 * cos(angle), 0, 0.047);
        }
        batch(glow, true);
        motions.push((a) => {
          const lit = !!(hunt.mask & (1 << i));
          glow.visible = lit;
          lamp.position.set(
            p.x,
            3.28 + 0.085 * sin(9 * a + i) + (lit ? 1.2 : 0),
            p.z,
          );
          lamp.rotation.y = 2 * a;
          lamp.scale.setScalar(lit ? 1 : hunt.target === i ? 1.23 : 1);
        });
      });
      for (const [x, z, w, d] of [
        [0, 6, 11, 0.6],
        [3.6, 0, 11, 0.6],
        [0, -6, 12, 0.6],
        [-6.44, 2, 0.42, 7],

        [0, -12, 24, 0.68],
        [-12, 0, 0.68, 23],
        [12, 0, 0.68, 23],
      ]) {
        box(g, 0x196455, x, 1.74, z, w, 2.9, d);
        box(g, 0x73ac47, x, 3.21, z, w + 0.13, 0.32, d + 0.13);
        for (
          let i = -Math.floor(Math.max(w, d) / 2);
          i <= Math.floor(Math.max(w, d) / 2);
          i++
        )
          ball(
            g,
            i % 2 ? 0x68a647 : 0x94bb51,
            x + (w > d ? i : 0),
            3.38,
            z + (d > w ? i : 0),
            0.52,
            0.31,
            0.52,
          );
      }
    }
    if (haunted || k === 29) {
      const wall = haunted ? 0x382946 : 0x194773;
      box(g, wall, 0, 4, -12.38, 25, 7.7, 0.36);
      box(g, wall, 0, 7.87, -2.9, 25, 0.41, 19.6);
      // Recess the complete facade behind the turning envelope, including
      // the roof spires and lit windows. Keep the doors open at both ends.
      const { towerX, frontZ, windowDepth } = storyFront;
      box(g, wall, 0, 4.1, frontZ, 2 * towerX, 7.6, 0.37);
      for (const d of [-1, 1]) {
        box(g, wall, d * 12.33, 4, -3, 0.35, 7.7, 19);
        for (const z of [-11.5, -8, -4, 0, 4]) {
          box(g, paint, d * 12.55, 4, z, 0.48, 8.33, 0.53);
          box(g, gold, d * 12.55, 8.23, z, 0.54, 0.23, 0.68);
        }
        drum(g, wall, d * towerX, 5, frontZ, 1.7, 9.62, 1.5, 8);
        drum(g, paint, d * towerX, 11.87, frontZ, 1.94, 4.3, 0.06, 8);
        ball(g, gold, d * towerX, 14.09, frontZ, 0.22);
        for (let j = 0; j < 3; j++)
          box(
            g,
            gold,
            d * towerX,
            3 + 2.23 * j,
            frontZ + windowDepth,
            0.49,
            1.09,
            0.14,
          );
      }
      if (haunted) {
        for (let i = -6; i <= 6; i++)
          box(g, wall, i * 1.85, 8.57, frontZ + 0.8, 0.96, 1.17, 0.63);
        for (const x of [-3, 0, 3]) {
          box(g, 0x6c637e, x, 0.98, -0.13, 1.48, 1.4, 0.46);
          ball(g, 0x6c637e, x, 1.64, -0.13, 0.74, 0.71, 0.23);
          box(g, navy, x, 1.47, -0.43, 0.16, 1.16, 0.08);
          box(g, navy, x, 1.67, -0.43, 0.71, 0.16, 0.08);
        }
      } else {
        drum(g, paint, 0, 8.18, -2, 6.22, 0.46);
        ball(g, 0x558ac2, 0, 8.33, -2, 6, 3.9, 6);
        for (let i = 0; i < 12; i++)
          ball(
            g,
            gold,
            5 * sin((i * pi) / 6),
            10.49,
            -2 + 5 * cos((i * pi) / 6),
            0.23,
          );
        drum(g, gold, 0, 12.58, -2, 0.53, 1.58, 0.05);
        for (let i = 0; i < 5; i++)
          box(g, gold, 0, 13.54, -2, 0.23, 2, 0.26).rotation.z = (i * pi) / 5;
      }
      // The sign bridges the two turrets, in front of their curved shells.
      box(g, wall, 0, 5.2, frontZ + 1.45, 6.4, 1.13, 0.22);
      enamel(g, haunted ? "MIDNIGHT" : "LUNA", 0, 5.2, frontZ + 1.59, 6.3);
      motions.push(theatre(g, kit, haunted));
    }
    if (water || train) {
      for (let j = 0; j < 19; j++) {
        const a = j * 2.4,
          R = 2 + (j % 4),
          x = R * sin(a),
          z = R * cos(a);
        ball(
          g,
          j % 2 ? 0x658987 : 0x9c9377,
          x,
          0.58,
          z,
          1.09,
          0.44 + 0.28 * (j % 4),
          0.9,
        );
        if (j % 4 === 1) {
          drum(g, 0x734625, x, 2, z, 0.18, 3);
          for (let d = 0; d < 3; d++)
            drum(
              g,
              d % 2 ? 0x20745a : 0x4a9452,
              x,
              2.6 + 0.8 * d,
              z,
              1.32 - 0.24 * d,
              1.97,
              0.1,
              9,
            );
        }
      }
    }
  }
  if (k >= 31) {
    const stage = k === 37,
      W = r - 0.31,
      terrace = k === 35,
      inset = terrace ? 4.57 : stage ? 1.83 : 0,
      front = r - 0.68 - inset,
      small = !stage && !terrace,
      H = stage ? 5 : small ? 2.94 : 3.32;
    box(g, navy, 0, H / 2, -W + 0.26, 2 * W, H, 0.42);
    box(g, paint, 0, 0.39, 0, 2 * W, 0.34, W * 2);
    for (const d of [-1, 1]) {
      box(
        g,
        ivory,
        d * (W - 0.15),
        H / 2,
        -inset / 2,
        0.24,
        H,
        2 * W - 0.11 - inset,
      );
      box(
        g,
        navy,
        d * (W - 0.15),
        1.87,
        -inset / 2,
        0.26,
        1.44,
        (W - inset / 2) * 1.26,
      );
      for (const z of [-0.57, 0, 0.57])
        box(
          g,
          gold,
          d * (W - 0.15),
          1.87,
          (W - inset / 2) * z - inset / 2,
          0.29,
          1.52,
          0.052,
        );
      drum(g, paint, d * (W - 0.14), H / 2, front, 0.128, H);
      drum(g, gold, d * (W - 0.14), 0.81, front, 0.188, 0.5);
    }
    const roof = small ? storefront(g, kit, k, paint) : H + 0.29;
    if (!small) {
      box(g, paint, 0, H, -inset / 2, 2 * W + 0.32, 0.38, 2 * W + 0.27 - inset);
      box(
        g,
        gold,
        0,
        H - 0.21,
        -inset / 2,
        2 * W + 0.41,
        0.101,
        2 * W + 0.36 - inset,
      );
    }
    const signHeight = small ? 3.05 : H + 0.24;
    box(
      g,
      navy,
      0,
      signHeight,
      front + (small ? 0.52 : 0.41),
      1.9 * W,
      small ? 0.63 : W * 0.25 + 0.54,
      0.22,
    );
    enamel(
      g,
      festivalInfo[k].label,
      0,
      signHeight,
      front + (small ? 0.65 : 0.535),
      W * 1.75,
    );
    if (inset) {
      box(g, ivory, 0, 0.275, 5.82, 2 * W, 0.25, 0.28);
      box(
        g,
        stage ? red : navy,
        0,
        0.568,
        4.36,
        stage ? 7.62 : 10.51,
        0.016,
        2.58,
      );
      for (const d of [-1, 1]) {
        for (const z of [front, 5.43]) {
          drum(g, navy, d * 5.54, 1.01, z, 0.086, 0.93);
          ball(g, gold, d * 5.54, 1.49, z, 0.132);
        }
        for (const h of [1.03, 1.37])
          bar(g, ivory, [d * 5.54, h, front], [d * 5.54, h, 5.43], 0.048);
      }
    }
    if (!stage) {
      if (terrace) {
        const bays = Math.ceil(5 * W);
        for (let j = 0; j < bays; j++) {
          const x = 2 * W * ((j + 0.5) / bays - 0.5),
            C = j % 2 ? ivory : paint;
          box(
            g,
            C,
            x,
            2.71,
            front + 0.11,
            (2 * W) / bays,
            0.11,
            1.02,
          ).rotation.x = 0.31;
          ball(g, C, x, 2.51, front + 0.57, W / bays, 0.148, 0.094);
        }
      }
      box(g, paint, 0, 0.78, front, 2 * W, 0.92, 0.61);
      box(g, ivory, 0, 1.25, front, 2 * W + 0.07, 0.11, 0.75);
      if (terrace)
        for (const h of [1, 1.56, 2.12]) {
          box(g, 0xab6832, 0, h, 0.42 - W, 2 * W, 0.088, 0.42);
          for (let x = 0.55 - W; x < W - 0.32; x += 0.4)
            drum(
              g,
              x > 0 ? gold : mint,
              x,
              h + 0.18,
              0.51 - W,
              0.119,
              0.28,
              0.08,
              9,
            );
        }
      for (let j = 0; j < (k === 35 ? 3 : 1); j++) {
        const x = (j - 1) * (k === 35 ? 3.24 : 0),
          z = front - 0.91;
        drum(g, ivory, x, 1.36, z, 0.34, 1, 0.25);
        ball(g, 0xe19b74, x, 2, z, 0.265, 0.31, 0.26);
        for (const s of [-1, 1])
          ball(g, navy, x + s * 0.092, 2, z + 0.245, 0.032);
        drum(g, paint, x, 2.25, z, 0.32, 0.16, 0.26);
        bar(g, ivory, [x - 0.27, 1.71, z], [x - 0.42, 1.48, z + 0.62], 0.104);
      }
      if (terrace || k === 36) {
        const base = terrace ? 0.56 : 0.11;
        for (let i = 0; i < types[k][4]; i++) {
          const { x, z } = servicePlace(k, i);
          drum(g, navy, x, base + 0.055, z, 0.23, 0.11);
          drum(g, gold, x, base + 0.23, z, 0.075, 0.4);
          drum(g, ivory, x, base + 0.37, z, 0.292, 0.065);
          drum(g, terrace ? mint : red, x, base + 0.427, z, 0.287, 0.1);
        }
      }
      const icon = group(g, 0, roof, k === 36 ? -0.37 : -inset / 2);
      if (small) {
        icon.scale.setScalar(k === 31 ? 0.89 : 0.72);
        drum(g, navy, 0, roof, icon.position.z, 0.53, 0.136);
      }
      if (k === 31) {
        for (const [i, C] of [
          0xd98034,
          0x78452c,
          gold,
          0x67a531,
          0xe44832,
        ].entries())
          drum(icon, C, 0, 0.11 + i * 0.159, 0, 1.05, 0.18);
        ball(icon, 0xf7af4e, 0, 0.86, 0, 1.09, 0.51, 1.09);
        for (let i = 0; i < 16; i++)
          ball(
            icon,
            ivory,
            0.69 * sin(i * 5),
            1.252,
            0.69 * cos(i * 5),
            0.078,
            0.03,
            0.04,
          );
      } else if (k === 32) {
        for (let j = 0; j < 3; j++) {
          drum(icon, ivory, 0, j * 0.45 + 0.21, 0, 1.24 - j * 0.31, 0.45);
          drum(icon, 0xf88596, 0, j * 0.45 + 0.4, 0, 1.26 - j * 0.31, 0.14);
        }
        ball(icon, red, 0, 1.59, 0, 0.29);
      } else if (k === 33) {
        drum(icon, ivory, 0, 0.7, 0, 0.61, 1.32, 0.98);
        drum(icon, 0x724334, 0, 1.38, 0, 0.93, 0.04);
        const h = hoop(icon, ivory, 0.8, 0.45, 0.099);
        h.position.x = 1;
        h.rotation.x = 0;
      } else if (k === 34) {
        box(icon, red, 0, 0.81, 0, 1.91, 1.47, 1.91);
        box(icon, ivory, 0, 1.42, 0, 2, 0.31, 2);
        for (let d = 0; d < 2; d++)
          box(icon, gold, 0, 0.85, 0, 0.31, 1.61, 2.05).rotation.y =
            (d * pi) / 2;
        for (const s of [-1, 1]) {
          const m = hoop(icon, gold, 1.89, 0.31, 0.099);
          m.position.x = s * 0.31;
          m.rotation.x = 0;
        }
      } else if (k === 36) {
        for (const d of [0, 1])
          box(icon, red, 0, 1.21, 0, 0.68, 2.36, 0.5).rotation.z = (d * pi) / 2;
      } else {
        drum(icon, paint, 0, 0.98, 0, 3.42, 2.1, 2.48, 8);
        drum(icon, ivory, 0, 3.21, 0, 1.37, 3, 0.89, 12);
        drum(icon, red, 0, 3.46, 0, 1.17, 0.55, 1.09);
        crown(icon, 4.72, 1.46);
        drum(icon, gold, 0, 5.32, 0, 0.87, 1.2);
        drum(icon, paint, 0, 6.41, 0, 1.52, 1.11, 0.05);
        for (const d of [-1, 1]) {
          const ring = hoop(g, red, 1.44, 0.39, 0.098);
          ring.rotation.x = 0;
          ring.position.set(d * 5.55, 1.44, 4.31);
          ring.rotation.y = Math.PI / 2;
          for (const s of [-1, 1]) {
            box(g, ivory, d * 5.55, 1.44 + s * 0.39, 4.31, 0.21, 0.212, 0.18);
            box(g, ivory, d * 5.55, 1.44, 4.31 + s * 0.39, 0.21, 0.18, 0.212);
          }
        }
        for (const x of terraceTables) {
          box(g, navy, x, 0.93, 3.76, 0.18, 0.76, 0.42);
          box(g, gold, x, 1.29, 3.76, 2.24, 0.095, 0.96);
          box(g, ivory, x, 1.36, 3.76, 2.26, 0.07, 0.98);
          for (const d of [-1, 1]) {
            const at = x + d * 0.53;
            box(g, navy, at, 1.404, 3.88, 0.74, 0.016, 0.52);
            drum(g, ivory, at, 1.427, 3.89, 0.213, 0.032);
            for (const side of [-1, 1])
              box(g, gold, at + 0.28 * side, 1.43, 3.89, 0.032, 0.025, 0.31);
            drum(g, mint, at + 0.22, 1.51, 3.48, 0.077, 0.22);
          }
          drum(g, red, x, 1.53, 3.56, 0.09, 0.27, 0.055);
          ball(g, gold, x, 1.73, 3.56, 0.104);
        }
      }
      batch(icon, true);
      motions.push((a) => (icon.rotation.y = k === 35 ? 0 : 0.24 * sin(a)));
    } else {
      for (let i = -6; i <= 6; i++) {
        drum(g, i % 2 ? red : 0xb43546, i * 0.8, 2.62, -4.72, 0.51, 4.34, 0.53);
        ball(g, ivory, i * 0.84, 4.49, front, 0.145);
      }
      for (const d of [-1, 1]) {
        for (let h = 1; h <= 3; h++) {
          box(g, navy, d * 4.59, h, 3, 1.27, 1, 1);
          ball(g, 0x48697b, d * 4.59, h, 3.49, 0.39, 0.39, 0.08);
        }
        const dancer = group(g, d * 2, 0.57, 2.6);
        for (const s of [-1, 1]) {
          bar(dancer, navy, [s * 0.23, 0, 0], [s * 0.11, 0.84, 0], 0.119);
          bar(dancer, ivory, [s * 0.19, 1.37, 0], [s * 0.75, 1.8, 0], 0.094);
        }
        drum(dancer, d > 0 ? gold : mint, 0, 1.06, 0, 0.48, 0.84, 0.22);
        ball(dancer, 0xf3a073, 0, 1.74, 0, 0.32);
        for (const s of [-1, 1]) ball(dancer, navy, s * 0.12, 1.78, 0.29, 0.04);
        drum(dancer, navy, 0, 2, 0, 0.44, 0.11);
        drum(dancer, navy, 0, 2.2, 0, 0.26, 0.41);
        batch(dancer, true);
        motions.push((a, u) => {
          dancer.position.set(
            d * (2 + sin(4 * a)),
            0.57 + 0.53 * sin(14 * pi * u) ** 2,
            2.6,
          );
          dancer.rotation.y = d * 4 * a;
        });
      }
      // Folded fan above the proscenium with an illuminated gold edge.
      for (let i = -5; i <= 5; i++) {
        const a = i * 0.207,
          h = 3.82 - Math.abs(i) * 0.17;
        const x = Math.sin(a),
          y = Math.cos(a);
        box(
          g,
          i % 2 ? red : paint,
          x * h * 0.5,
          5.14 + y * h * 0.5,
          3.31,
          0.76,
          h,
          0.37,
        ).rotation.z = -a;
        bar(g, gold, [0, 5.14, 3.54], [x * h, 5.14 + y * h, 3.54], 0.054);
        ball(g, ivory, x * h, 5.14 + y * h, 3.54, 0.136);
      }
      const star = group(g, 0, 3.27, -3);
      for (let i = 0; i < 5; i++)
        box(star, gold, 0, 0, 0, 0.21, 2.91, 0.19).rotation.z = (i * pi) / 5;
      batch(star, true);
      motions.push((a) => (star.rotation.z = a * 2));
    }
  }
  return (time: number) => {
    const u = Math.min(1, time / b.cycle),
      a = driveAngle(u),
      e = sin(pi * u) ** 2;
    for (const run of motions) run(a, u, e);
  };
}
