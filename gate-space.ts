import { pavement } from "./flow.ts";
import type { roads } from "./sim.ts";

type Point = { x: number; z: number };
type Network = ReturnType<typeof roads>;
type Pedestrian = Point & { origin: Point; guest: object };

// The simulation removes dispatched riders from pavement steering before
// their walk to the platform is complete. Reserve those moving footprints
// for the visual handoff, never feeding positions back into the saved park.
export function gateSpace() {
  const previous = new WeakMap<
    object,
    Point & { time: number; since: number }
  >();
  const blockers: Point[] = [];
  const people: Pedestrian[] = [];
  const offsets = new Map<object, Point>();
  let fading = false;
  function begin() {
    fading = offsets.size > 0;
    blockers.length = people.length = 0;
    offsets.clear();
  }
  function block(p: Point) {
    blockers.push({ x: p.x, z: p.z });
  }
  function include(p: Point, guest: object, time: number) {
    const last = previous.get(guest);
    const warm = last && time >= last.time && time - last.time < 0.3;
    if (
      !warm &&
      !blockers.some(
        (q) => Math.abs(q.x - p.x) < 1.65 && Math.abs(q.z - p.z) < 1.65,
      )
    )
      return;
    people.push({
      x: p.x + (warm ? last.x : 0),
      z: p.z + (warm ? last.z : 0),
      origin: p,
      guest,
    });
  }
  function solve(net: Network, time: number) {
    const shift = (p: Pedestrian, x: number, z: number) => {
      const dx = x - p.origin.x,
        dz = z - p.origin.z;
      const prev = previous.get(p.guest);
      const warm = prev && time >= prev.time && time - prev.time < 0.3;
      const a = warm ? prev.x : 0,
        b = warm ? prev.z : 0;
      // Reserve extra room only after four simulation ticks of sustained
      // yielding. A wide first step can cut across a second boarding lane.
      const limit = warm && time - prev.since >= 0.8 ? 1 : 0.65;
      const scale = Math.min(1, limit / (Math.hypot(dx, dz) || 1));
      x = p.origin.x + dx * scale;
      z = p.origin.z + dz * scale;
      const max = warm ? (time - prev.time) * 2.4 : 0.08;
      const u = x - p.origin.x - a,
        v = z - p.origin.z - b;
      const ratio = Math.min(1, max / (Math.hypot(u, v) || 1));
      x = p.origin.x + a + u * ratio;
      z = p.origin.z + b + v * ratio;
      if (pavement(net, x, z)) {
        p.x = x;
        p.z = z;
      } else if (pavement(net, p.x, z)) p.z = z;
      else if (pavement(net, x, p.z)) p.x = x;
    };
    for (const p of people) {
      const prev = previous.get(p.guest);
      const decay = prev ? Math.exp(-Math.max(0, time - prev.time) * 6) : 0;
      const x = p.x,
        z = p.z;
      p.x = p.origin.x;
      p.z = p.origin.z;
      shift(p, p.x + (x - p.x) * decay, p.z + (z - p.z) * decay);
    }
    for (let pass = 0; pass < 7; pass++) {
      for (let i = 0; i < people.length; i++) {
        const p = people[i];
        for (let j = 0; j < i; j++) {
          const q = people[j];
          if (
            p.x === p.origin.x &&
            p.z === p.origin.z &&
            q.x === q.origin.x &&
            q.z === q.origin.z
          )
            continue;
          const x = p.x - q.x,
            z = p.z - q.z,
            d2 = x * x + z * z;
          if (d2 >= 0.52 * 0.52) continue;
          const d = Math.sqrt(d2),
            a = ((0.52 - d) * 0.5) / (d || 1);
          shift(p, p.x + x * a, p.z + z * a);
          shift(q, q.x - x * a, q.z - z * a);
        }
        if (pass < 4)
          for (const q of blockers) {
            const x = p.x - q.x,
              z = p.z - q.z,
              d2 = x * x + z * z;
            if (d2 >= 0.56 * 0.56) continue;
            const d = Math.sqrt(d2),
              a = (0.56 - d) / (d || 1);
            shift(p, p.x + x * a, p.z + z * a);
          }
      }
    }
    for (const p of people) {
      const last = previous.get(p.guest);
      const since =
        last && time >= last.time && time - last.time < 0.3 ? last.since : time;
      const v = { x: p.x - p.origin.x, z: p.z - p.origin.z, time, since };
      if (
        Math.hypot(v.x, v.z) < 0.001 ||
        !pavement(net, p.origin.x + v.x, p.origin.z + v.z)
      ) {
        previous.delete(p.guest);
        continue;
      }
      previous.set(p.guest, v);
      offsets.set(p.guest, v);
    }
    return offsets;
  }
  return {
    begin,
    block,
    include,
    solve,
    offsets,
    active: () => fading || blockers.length > 0,
  };
}
