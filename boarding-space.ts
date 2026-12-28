import { Object3D, Vector3 } from "three";
import { type Building } from "./sim.ts";
import { chairIndex, transition } from "./transfer.ts";
import { dwell, passenger, span } from "./station.ts";
import { riderDrop } from "./grip.ts";

type Origin = { x: number; z: number };
const rate = 12;

// Use the same lateral clearance for the interpolated queue and the first
// boarding sample. Never change saved positions, pathfinding or dispatch.
export function queueOffsets(queue: Origin[]) {
  let offsets: Vector3[] | undefined;
  for (let i = 1; i < queue.length; i++)
    for (let j = 0; j < i; j++) {
      const x = queue[i].x - queue[j].x,
        z = queue[i].z - queue[j].z;
      const squared = x * x + z * z;
      if (squared >= 0.25 || !squared) continue;
      const d = Math.sqrt(squared);
      const delta = new Vector3(x, 0, z).multiplyScalar((0.5 - d) / (2 * d));
      offsets ??= queue.map(() => new Vector3());
      offsets[i].add(delta);
      offsets[j].sub(delta);
    }
  offsets?.forEach((v) => v.clampLength(0, 0.04));
  return offsets;
}

// Plan once from the stopped vehicle and the actual queue. Work in world
// space, preserving road coordinates, ticket order and each seat transform.
export function boardingSpace(
  b: Building,
  seats: Object3D[],
  queue: Origin[],
  exit = false,
) {
  const width = b.aisle ? 0.56 : 0.64,
    n = b.batch,
    end = b.aisle ? Math.min(4, dwell(b)) : dwell(b),
    steps = Math.ceil(end * rate);
  if (
    !end ||
    b.k < 14 ||
    b.k > 30 ||
    (exit && b.aisle) ||
    n < 2 ||
    queue.length !== n ||
    queue.some((_, i) => !seats[chairIndex(b, i)])
  )
    return;
  const actor = new Object3D();
  const start = { ...b, clock: exit ? dwell(b) : span(b) };
  const tracks = queue.map((guest, i) => {
    const seat = seats[chairIndex(b, i)];
    const pos = seat.getWorldPosition(new Vector3());
    const turn = seat.getWorldQuaternion(actor.quaternion).clone();
    return Array.from({ length: steps + 1 }, (_, f) => {
      actor.position.copy(pos);
      actor.quaternion.copy(turn);
      actor.rotateY(Math.PI);
      actor.translateY(-riderDrop(b.k));
      const c = passenger(start, i, f / rate);
      if (c.phase !== "seated") transition(actor, b, i, c, 0, guest);
      return actor.position.clone();
    });
  });
  const changes = tracks.map((path) => path.map(() => new Vector3()));
  let moved = false;
  // Smooth in time between passes so near head-on encounters start with
  // a sidestep instead of a one-frame correction at closest approach.
  const delta = new Vector3();
  if (!exit) {
    const offsets = queueOffsets(queue);
    offsets?.forEach((v, i) => changes[i][0].copy(v));
    moved = !!offsets;
  }
  // Seed each continuous crossing on a consistent side. Projecting
  // away independently can flip sides at the instant the paths cross.
  if (!b.aisle)
    for (let i = 1; i < n; i++)
      for (let j = 0; j < i; j++) {
        const a = tracks[i],
          bPath = tracks[j];
        const distance = (f: number) =>
          Math.hypot(a[f].x - bPath[f].x, a[f].z - bPath[f].z);
        for (let f = 1; f < steps; f++) {
          if (distance(f) >= width) continue;
          const first = f;
          let closest = f;
          while (f + 1 < steps && distance(f + 1) < width) {
            f++;
            if (distance(f) < distance(closest)) closest = f;
          }
          const v = new Vector3()
            .subVectors(a[f + 1], a[first - 1])
            .sub(bPath[f + 1])
            .add(bPath[first - 1]);
          const normal = new Vector3(-v.z, 0, v.x).normalize();
          if (normal.dot(delta.subVectors(a[closest], bPath[closest])) < 0)
            normal.negate();
          for (let t = first; t <= f; t++) {
            const push = (width - distance(t)) * 0.5;
            changes[i][t].addScaledVector(normal, push);
            changes[j][t].addScaledVector(normal, -push);
          }
          moved = true;
        }
      }
  for (let pass = 0; pass < (b.aisle ? 6 : 8); pass++) {
    for (let f = 1; f < steps; f++)
      for (let i = 1; i < n; i++)
        for (let j = 0; j < i; j++) {
          delta
            .subVectors(tracks[i][f], tracks[j][f])
            .add(changes[i][f])
            .sub(changes[j][f]);
          delta.y = 0;
          const d = delta.length();
          if (d >= width) continue;
          if (!d) delta.set(Math.cos(b.a), 0, -Math.sin(b.a));
          delta.multiplyScalar(((width - d) * 0.5) / (d || 1));
          changes[i][f].add(delta);
          changes[j][f].sub(delta);
          moved = true;
        }
    if (!moved) return;
    for (const path of changes) {
      let x = path[0].x,
        z = path[0].z;
      for (let f = 1; f < steps; f++) {
        const v = path[f],
          next = path[f + 1],
          px = v.x,
          pz = v.z;
        v.x = 0.5 * px + 0.25 * (x + next.x);
        v.z = 0.5 * pz + 0.25 * (z + next.z);
        x = px;
        z = pz;
      }
    }
  }
  return (position: Vector3, i: number, time: number) => {
    const t = Math.max(0, time * rate),
      f = Math.floor(t);
    if (f < steps && changes[i])
      position
        .addScaledVector(changes[i][f], 1 - t + f)
        .addScaledVector(changes[i][f + 1], t - f);
  };
}
