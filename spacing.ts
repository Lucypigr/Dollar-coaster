import { key, type Park, type Building } from "./sim.ts";

type Point = { x: number; z: number };
type Foot = Point & { time: number; tile: Building; alongZ?: boolean };
// Visual feet follow the simulated route. Never feed corrections back into
// ticketing, save coordinates or the tile the pathfinder starts from.
export function createSpacing() {
  // Live guests interpolate two confirmed physics ticks. No visual repulsion,
  // projection toward the next waypoint or correction against the camera.
  const previousTick = new WeakMap<object, Point & { time: number }>();
  function remember(park: Park) {
    for (const p of park.people) {
      if (p.state === "ride") {
        previousTick.delete(p);
        continue;
      }
      const from = previousTick.get(p) ?? { x: 0, z: 0, time: 0 };
      from.x = p.x;
      from.z = p.z;
      from.time = park.time;
      previousTick.set(p, from);
    }
  }
  function sample(p: Point, acc: number, time: number): Point {
    const a = previousTick.get(p);
    if (!a || Math.abs(time - a.time - 0.2) > 0.00001 || acc >= 0.2) return p;
    const f = acc / 0.2;
    return { x: a.x + (p.x - a.x) * f, z: a.z + (p.z - a.z) * f };
  }
  // Compatibility for uninitialised legacy snapshots only.
  const last = new WeakMap<object, Foot>();
  const active: Foot[] = [];
  const cells = new Map<number, Foot[]>();
  const pool: Foot[][] = [];
  function leave(person: object, p: Point, time: number) {
    last.set(person, { x: p.x, z: p.z, time, tile: null });
  }
  function update(
    park: Park,
    reach: Map<string, Building[]>,
    acc: number,
    walker?: Point,
  ) {
    active.length = 0;
    const time = park.time + acc;
    let moving = false;
    for (const p of park.people) {
      if (p.uid || p.state !== "walk" || !p.path?.length) {
        last.delete(p);
        continue;
      }
      const [gx, gz] = p.path[0],
        dx = gx - p.x,
        dz = gz - p.z;
      const f = Math.min(1, (acc * 1.95) / Math.max(0.01, Math.hypot(dx, dz)));
      const x = p.x + dx * f,
        z = p.z + dz * f;
      const tile = reach.get(key(x, z))?.at(-1);
      const previous = last.get(p);
      if (previous?.time !== time) moving = true;
      const a: Foot = previous ?? { x, z, time, tile };
      const dt = time - a.time;
      const distance = Math.hypot(x - a.x, z - a.z);
      const t =
        dt < 0 || dt > 1 || distance > 3.4 || distance === 0
          ? 1
          : Math.min(1, (dt * 2.32) / distance);
      a.x += (x - a.x) * t;
      a.z += (z - a.z) * t;
      a.time = time;
      a.tile = tile;
      a.alongZ = Math.abs(dz) >= Math.abs(dx);
      last.set(p, a);
      if (tile) active.push(a);
    }
    // Adjacent buckets include walkers crossing a pavement seam. Clamp only
    // exposed edges so the group can spread through junctions continuously.
    if (!moving) return;
    for (let pass = 0; pass < 6; pass++) {
      cells.clear();
      let used = 0;
      let changed = false;
      for (const a of active) {
        const id = Math.floor(a.x) * 1024 + Math.floor(a.z);
        for (let i = -1024; i <= 1024; i += 1024)
          for (let j = -1; j <= 1; j++) {
            const bucket = cells.get(id + i + j);
            if (!bucket) continue;
            for (const b of bucket) {
              let x = a.x - b.x,
                z = a.z - b.z;
              const d2 = x * x + z * z;
              if (d2 >= 0.68 * 0.68) continue;
              const d = Math.sqrt(d2);
              if (d < 1e-6) {
                x = 0.6;
                z = 0.8;
              } else {
                x /= d;
                z /= d;
              }
              const push = (0.68 - d) * 0.5;
              a.x += x * push;
              a.z += z * push;
              b.x -= x * push;
              b.z -= z * push;
              if (push > 0.001) changed = true;
            }
          }
        const bucket = cells.get(id);
        if (bucket) bucket.push(a);
        else {
          const list = pool[used++] ?? (pool[used - 1] = []);
          list.length = 0;
          list.push(a);
          cells.set(id, list);
        }
      }
      for (const a of active) {
        const { x, z } = a.tile;
        // Open a lane beside the observer, rather than carrying a walker
        // ahead of the camera. Project along the local street cross section.
        if (walker) {
          const across = a.alongZ ? "x" : "z",
            along = a.alongZ ? "z" : "x";
          const lateral = a[across] - walker[across];
          const forward = a[along] - walker[along];
          if (Math.abs(forward) < 1.36 && Math.abs(lateral) < 0.69) {
            const width = 0.69 * (1 - (forward / 1.36) ** 2);
            if (Math.abs(lateral) < width) {
              let sign = lateral < 0 ? -1 : 1;
              const shift = walker[across] + sign * width;
              // At a curb, let pedestrians pass on the inner side.
              const edge = Math.sign(shift - a.tile[across]);
              if (
                Math.abs(shift - a.tile[across]) > 1.63 &&
                !reach.has(
                  key(
                    x + (a.alongZ ? 4 * edge : 0),
                    z + (a.alongZ ? 0 : 4 * edge),
                  ),
                )
              )
                sign = -sign;
              a[across] = walker[across] + sign * width;
              changed = true;
            }
          }
        }
        const sx = Math.sign(a.x - x),
          sz = Math.sign(a.z - z);
        if (Math.abs(a.x - x) > 1.63 && !reach.has(key(x + 4 * sx, z)))
          a.x = x + 1.63 * sx;
        if (Math.abs(a.z - z) > 1.63 && !reach.has(key(x, z + 4 * sz)))
          a.z = z + 1.63 * sz;
      }
      if (!changed) break;
    }
  }
  return { remember, sample, update, leave, at: (p: object) => last.get(p) };
}
