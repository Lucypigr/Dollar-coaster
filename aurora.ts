// Dimensions in tower coordinates, shared by the station, route and shoes.
export const steps = {
  run: 0.32,
  origin: 4.7,
  gate: 0.35,
  deck: 1.26,
  count: 5,
};
export const stepZ = (q: number) => steps.origin - steps.run * q;
export const stepLevel = (q: number) =>
  steps.gate +
  ((steps.deck - steps.gate) * Math.max(0, Math.min(q, steps.count))) /
    steps.count;
export const towerQ = (z: number) => (steps.origin - z) / steps.run;
export const front = stepZ(steps.count - 0.5);

import { MathUtils, Vector3 } from "three";
import { lanes } from "./aurora-lanes.ts";
const cache = new WeakMap<number[], number[]>();
export function crossing(
  index: number,
  group: number,
  exit: number,
  entering: boolean,
  seat: number,
) {
  const path = lanes[entering ? 0 : group + (1 + exit / 4) * 6][index];
  let dist = cache.get(path);
  if (!dist) {
    dist = [];
    for (let i = 1; i < path.length; i += 2) {
      const z = path[i + 1] * 0.001,
        prev = dist.at(-1);
      dist.push(
        prev === undefined || (z > 3.14 && prev < 5)
          ? towerQ(z)
          : prev +
              Math.max(
                0.001,
                (Math.hypot(path[i] - path[i - 2], path[i + 1] - path[i - 1]) *
                  0.001) /
                  steps.run,
              ),
      );
    }
    cache.set(path, dist);
  }
  return { path, dist, seat };
}
export type Crossing = ReturnType<typeof crossing>;
export function distanceAt(c: Crossing, time: number) {
  const f = MathUtils.clamp(time * 20 - c.path[0], 0, c.dist.length - 1);
  const n = Math.floor(f);
  return MathUtils.lerp(c.dist[n], c.dist[n + 1] ?? c.dist[n], f - n);
}
export function route(p: Vector3, c: Crossing, q: number) {
  const { path, dist } = c;
  if (q <= dist[0]) return p.set(path[1] * 0.001, 0, stepZ(q));
  let lo = 0,
    hi = dist.length - 1;
  while (hi - lo > 1) {
    const m = (lo + hi) >> 1;
    if (dist[m] < q) lo = m;
    else hi = m;
  }
  const t = Math.min(1, (q - dist[lo]) / (dist[hi] - dist[lo]));
  const sample = (i: number) => {
    const b = path[i],
      a = i <= 2 ? b : path[i - 2],
      d = path[i + 2],
      e = path[i + 4] ?? d;
    return (
      (b +
        0.5 *
          t *
          (d -
            a +
            t * (2 * a - 5 * b + 4 * d - e + t * (3 * (b - d) + e - a)))) *
      0.001
    );
  };
  return p.set(sample(2 * lo + 1), 0, sample(2 * lo + 2));
}
