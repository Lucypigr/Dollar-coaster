import { Object3D, Vector3, MathUtils } from "three";
import { type Building, types, port } from "./sim.ts";

const up = new Vector3(0, 1, 0);
function toWorld(p: Vector3, b: Building) {
  p.applyAxisAngle(up, b.a);
  p.x += b.x;
  p.y += b.h;
  p.z += b.z;
  return p;
}
export function queuePosition(p: Vector3, b: Building, j: number) {
  const side = b.exitOffset ? ((j % 4) - 1.5) * 0.65 : -0.98 + (j % 2) * 0.56;
  const z =
    types[b.k][1] * 2 - 1.38 + Math.floor(j / (b.exitOffset ? 4 : 2)) * 0.63;
  return toWorld(p.set(side, z > types[b.k][1] * 2 ? 0.11 - b.h : 0.26, z), b);
}
const seat = new Vector3(),
  road = new Vector3(),
  platform = new Vector3(),
  walk = new Vector3(),
  ahead = new Vector3();
// Follow the deck around the central tower, then approach the selected seat.
// For the wheel the dock stays fixed while other gondolas are in the air.
export function transition(
  actor: Object3D,
  b: Building,
  index: number,
  crossing: { phase: string; progress: number },
  lane: number,
) {
  const entering = crossing.phase === "enter";
  const t = entering ? crossing.progress : 1 - crossing.progress;
  const r = types[b.k][1] * 2;
  const turn = actor.quaternion.clone();
  seat.copy(actor.position);
  seat.x -= b.x;
  seat.z -= b.z;
  seat.y -= b.h;
  seat.applyAxisAngle(up, -b.a);
  // Wheel cabins unload singly. Simultaneous departures fan out in
  // local coordinates, including rotated and left-side station exits.
  const group = entering || b.k === 2 ? 1 : b.batch || 1;
  const side = index % 2 ? 1 : -1;
  const rank = Math.floor(index / 2);
  const rows = Math.ceil(group / 2);
  const wide = group > 6;
  const lateral = side * (wide && rank % 2 === 0 ? 1.11 : 0.37);
  const depth =
    ((Math.ceil(rows / (wide ? 2 : 1)) - 1) / 2 -
      Math.floor(rank / (wide ? 2 : 1))) *
    0.74;
  if (entering) {
    queuePosition(road, b, index);
  } else {
    const [x, z] = port(b, true);
    if (group === 1) road.set(x + 0.7 * (lane ?? 0), 0.11, z);
    else
      road
        .set(lateral, 0, depth)
        .applyAxisAngle(up, b.a)
        .add(platform.set(x, 0.11, z));
  }
  road.x -= b.x;
  road.z -= b.z;
  road.y -= b.h;
  road.applyAxisAngle(up, -b.a);
  const gate = entering
    ? -0.7
    : (b.exitOffset || 0.7) + (group > 1 ? side * 0.335 : 0);
  // Earlier rows reach the mouth first. Keep two files inside the rails
  // and only turn towards the curb once the shoulders have cleared them.
  const through = group > 1 ? 0.16 + 0.046 * (rows - rank - 1) : 0.87 * 0.22;
  function path(p: Vector3, u: number) {
    if (u < through) {
      const ratio = u / through;
      p.copy(road).lerp(platform.set(gate, 0.29, r - 1.65), ratio);
      if (!entering) {
        const fan = MathUtils.smoothstep(
          p.z,
          r + 0.22,
          Math.max(r + 0.35, road.z),
        );
        p.x = MathUtils.lerp(gate, road.x, fan);
        p.y = MathUtils.lerp(
          0.29,
          road.y,
          MathUtils.smoothstep(p.z, r - 0.15, r + 0.55),
        );
      }
      return p;
    }
    const f =
      0.22 + 0.78 * MathUtils.clamp((u - through) / (0.87 - through), 0, 1);
    const v = (f - 0.22) / 0.78;
    if (b.k === 2) {
      p.set(
        gate * (1 - v),
        0.32 + 0.35 * MathUtils.smoothstep(v, 0.52, 0.8),
        r - 1.65 + (1.8 - r + 1.65) * v,
      );
    } else if (b.k === 1 || b.k === 6) {
      const deck = b.k === 1 ? 2 : 4.12;
      const endZ = b.k === 1 ? 18.42 : 2.25;
      p.set(
        MathUtils.lerp(gate, seat.x, Math.min(1, v * 1.4)),
        MathUtils.lerp(0.52, deck, Math.min(1, v * 1.9)),
        MathUtils.lerp(r - 1.65, endZ, Math.min(1, v * 1.42)),
      );
      if (v > 0.71)
        p.lerp(platform.set(seat.x, deck, seat.z), (v - 0.71) / 0.29);
    } else {
      const angle = Math.atan2(seat.x, seat.z);
      const radius = MathUtils.lerp(
        r - 1.65,
        Math.hypot(seat.x, seat.z) + 0.5,
        Math.min(1, v * 3),
      );
      p.set(
        Math.sin(angle * v) * radius + gate * (1 - v),
        b.k === 3 ? 0.77 : b.k === 4 ? 0.7 : 0.35,
        Math.cos(angle * v) * radius,
      );
    }
    if (!entering && b.exitOffset && p.z > r - 2.5) {
      p.x = MathUtils.lerp(
        p.x,
        gate,
        MathUtils.smoothstep(p.z, r - 2.5, r - 1.98) *
          (1 - MathUtils.smoothstep(v, 0.12, 0.3)),
      );
    }
    p.y = MathUtils.lerp(0.29, p.y, MathUtils.smoothstep(v, 0, 0.16));
    return p;
  }
  // At the end of the approach both samples used to coincide, snapping
  // the rider to world-forward just before the final turn into the seat.
  const u = Math.min(t, 0.858);
  path(ahead, u + 0.012);
  path(walk, u);
  const facing = Math.atan2(ahead.x - walk.x, ahead.z - walk.z);
  if (u !== t) path(walk, t);
  const blend = MathUtils.smoothstep(t, 0.85, 1);
  walk.lerp(seat, blend);
  actor.position.copy(toWorld(walk, b));
  actor.rotation.set(0, b.a + facing + (entering ? 0 : Math.PI), 0);
  actor.quaternion.slerp(turn, blend);
  return { pose: t <= 0 ? "queue" : t >= 1 ? "ride" : "walk", blend };
}
