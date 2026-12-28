import { MathUtils, type Group } from "three";
import { theatreCue } from "./theatre.ts";

const { smoothstep } = MathUtils,
  ink = 0x241b37,
  brass = 0xe7a65b,
  jade = 0x79f2c8;

// Floor-guided holonomic chassis. Keep the original tangent at the dock,
// then slide toward each apparition and recoil independently of the yaw ring.
export function midnight(g: Group, kit, chair, paint: number, place) {
  const { group, drum, ball, box, bar, batch } = kit;
  const base = group(g),
    cabin = group(base);
  base.name = "Midnight chassis";
  cabin.name = "Midnight carriage";
  // Circular drive skirt with four ball casters, flush with the ballroom floor.
  drum(base, ink, 0, -0.793, 0, 1.24, 0.16, 1.31, 24);
  drum(base, brass, 0, -0.702, 0, 1.27, 0.052, 1.27, 24);
  drum(base, ink, 0, -0.64, 0, 0.91, 0.13);
  for (const x of [-0.72, 0.72])
    for (const z of [-0.72, 0.72]) ball(base, 0x575168, x, -0.866, z, 0.123);
  batch(base, true);
  box(cabin, ink, 0, -0.524, 0, 2.54, 0.2, 3.4);
  for (let i = 0; i < 4; i++)
    chair(cabin, i % 2 ? -0.52 : 0.52, 0, i < 2 ? 0.64 : -0.64);
  for (const d of [-1, 1]) {
    // Open side steps between the corner lanterns.
    box(cabin, brass, d * 1.26, -0.42, 0, 0.09, 0.05, 3.38);
    for (const s of [-1, 1]) {
      const x = d * 1.13,
        z = s * 1.55;
      drum(cabin, ink, x, -0.084, z, 0.105, 0.7);
      drum(cabin, brass, x, 0.22, z, 0.162, 0.07);
      ball(cabin, jade, x, 0.37, z, 0.12, 0.18, 0.12);
      drum(cabin, ink, x, 0.57, z, 0.17, 0.18, 0.02, 6);
      for (const side of [-1, 1])
        bar(
          cabin,
          brass,
          [x + side * 0.12, 0.23, z],
          [x + side * 0.08, 0.52, z],
          0.016,
        );
    }
    box(cabin, paint, 0, -0.21, 1.63 * d, 2.34, 0.43, 0.12);
    box(cabin, brass, 0, 0.017, 1.63 * d, 2.38, 0.05, 0.14);
    for (let i = 0; i < 5; i++) {
      const x = d * (0.12 + i * 0.187);
      bar(
        cabin,
        ink,
        [x, -0.27, 1.7],
        [x + d * 0.18, 0.105 + 0.055 * i, 1.7],
        0.047,
      );
    }
  }
  ball(cabin, brass, 0, -0.05, 1.7, 0.21, 0.21, 0.078);
  ball(cabin, jade, 0, -0.05, 1.765, 0.137, 0.137, 0.038);
  batch(cabin, true);
  return (a: number, u: number) => {
    const t = a / (2 * Math.PI);
    place(base, t);
    base.position.y = 1.32;
    // Blend out the legacy platform slope only after leaving the station.
    base.rotation.x *= 1 - smoothstep(Math.min(t, 1 - t), 0, 0.03);
    const turn = smoothstep(t, 0.06, 0.23) * (1 - smoothstep(t, 0.66, 0.825));
    const light = theatreCue(true, u).light;
    const approach =
      smoothstep(u, 0.32, 0.361) -
      smoothstep(u, 0.37, 0.405) +
      smoothstep(u, 0.419, 0.47) -
      smoothstep(u, 0.48, 0.518) +
      smoothstep(u, 0.536, 0.573) -
      smoothstep(u, 0.581, 0.612);
    base.translateX(0.9 * approach);
    cabin.rotation.set(
      -0.042 * light,
      1.28 * turn + 0.105 * approach,
      0.034 * light,
      "YXZ",
    );
  };
}
