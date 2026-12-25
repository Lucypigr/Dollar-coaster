import { railAngle, stepAt, type Flight } from "./stair.ts";
import { apronHeight, landing } from "./dock.ts";
import { dwell } from "./station.ts";
import { stile } from "./gate.ts";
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
  const rank = group === 1 ? 0 : Math.floor(index / 2);
  const rows = Math.ceil(group / 2);
  const wide = group > 6;
  const lateral =
    side * (wide && rank % 2 === 0 && rank !== rows - 1 ? 1.11 : 0.37);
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
    : (b.exitOffset || stile.shared) + (group > 1 ? side * stile.lane : 0);
  // Earlier rows reach the mouth first. Keep two files inside the rails
  // and only turn towards the curb once the shoulders have cleared them.
  // Synchronise each file in physical seconds. Different boarding lags
  // must not cause the following row to catch up inside the handrails.
  const duration = dwell(b) - (b.k === 2 ? 0 : Math.min(0.9, index * 0.08));
  const departing = !entering && duration > 0;
  const lastDepth = 2 - (Math.ceil(rows / (wide ? 2 : 1)) - 1) * 0.37;
  const stride = lastDepth + 1.65 + 0.71 * (rows - rank - 1);
  const velocity = 2.85;
  const through = departing ? stride / (velocity * duration) : 0.87 * 0.22;
  const join =
    departing && b.k !== 5 ? through + 1.02 / (duration * velocity) : through;
  const floor = 0.36;
  const gateAngle = Math.atan2(gate, r - 1.65);
  const seatAngle = Math.atan2(seat.x, seat.z);
  const turnAngle = Math.atan2(
    Math.sin(seatAngle - gateAngle),
    Math.cos(seatAngle - gateAngle),
  );
  const approachEnd = 0.54;
  const apron = 4.34;
  function path(p: Vector3, u: number) {
    if (u < through) {
      const ratio = u / through;
      p.copy(road).lerp(platform.set(gate, floor, r - 1.65), ratio);
      if (departing) {
        const z = r - 1.65 + stride * (1 - ratio);
        const mouth = r + 0.22;
        if (z <= mouth) p.z = z;
        else {
          const span = road.z - mouth,
            length = stride - 1.87;
          const a = (z - mouth) / length;
          // Rational easing retains the walking speed through the opening.
          p.z = mouth + (span * a) / (a + ((1 - a) * span) / length);
        }
      }
      if (!entering) {
        const fan = MathUtils.smoothstep(
          p.z,
          r + 0.32,
          Math.max(r + 0.45, road.z),
        );
        p.x = MathUtils.lerp(gate, road.x, fan);
        p.y = MathUtils.lerp(
          floor,
          road.y,
          MathUtils.smoothstep(p.z, r - 0.15, r + 0.55),
        );
      }
      return p;
    }
    const v = MathUtils.clamp((u - join) / (0.87 - join), 0, 1);
    if (u < join)
      return p.set(gate, floor, r - 1.65 - (u - through) * duration * velocity);
    if (b.k === 5) {
      // Travel across the concentric steps, then turn on the flat upper
      // landing. Keep the original gate lanes and service window.
      const across = Math.min(1, v / approachEnd);
      const arc = MathUtils.clamp((v - approachEnd) / (1 - approachEnd), 0, 1);
      const distance = MathUtils.lerp(
        Math.hypot(gate, r - 1.65),
        apron,
        across,
      );
      const angle =
        railAngle(gateAngle, turnAngle, stepAt(distance)) +
        0.915 * turnAngle * arc * arc * (2 - arc);
      const radius = distance - 0.34 * arc;
      return p.set(
        Math.sin(angle) * radius,
        0.35 + 0.01 * (1 - across),
        Math.cos(angle) * radius,
      );
    }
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
    if (departing) {
      // Start turning behind the grille and keep a straight approach
      // for the final metre. Bound side excursions on compact decks.
      const bend = MathUtils.smoothstep(v, 0, 0.25);
      p.x = MathUtils.lerp(gate, MathUtils.clamp(p.x, 1 - r, r - 1), bend);
      const depth = Math.min(p.z, r - 2.68);
      p.z = MathUtils.lerp(r - 2.67 - Math.min(v, 0.1) * 1.3, depth, bend);
    }
    p.y = MathUtils.lerp(floor, p.y, MathUtils.smoothstep(v, 0, 0.16));
    return p;
  }
  // At the end of the approach both samples used to coincide, snapping
  // the rider to world-forward just before the final turn into the seat.
  const u = Math.min(t, 0.858);
  path(ahead, u + 0.012);
  path(walk, u);
  const facing = Math.atan2(ahead.x - walk.x, ahead.z - walk.z);
  if (u !== t) path(walk, t);
  // Follow the stationary steps by radius, including the approach
  // to a side gate. A short ramp smooths each riser between footfalls.
  if (b.k === 3 && (!entering || t > 0.19)) {
    const radius = Math.hypot(walk.x, walk.z);
    const y =
      0.36 +
      0.11 * MathUtils.smoothstep(-radius, -5.59, -5.41) +
      0.135 * MathUtils.smoothstep(-radius, -5.33, -5.15) +
      0.16 * MathUtils.smoothstep(-radius, -5.09, -4.91);
    walk.y = MathUtils.lerp(
      walk.y,
      y,
      MathUtils.smoothstep(r - walk.z, 0.05, 0.52) *
        (entering ? MathUtils.smoothstep(t, 0.19, 0.32) : 1),
    );
  }
  // The approach and return use the same landing, even at split exits.
  let stairs: Flight | undefined;
  if (b.k === 5) {
    const radius = Math.hypot(walk.x, walk.z);
    walk.y += apronHeight(radius) - landing.base;
    const weight =
      MathUtils.smoothstep(radius, 4.35, 4.63) *
      (1 - MathUtils.smoothstep(radius, 7.96, 8.31));
    if (weight > 0 && t >= through && t < 0.85)
      stairs = {
        q: stepAt(radius),
        gate: gateAngle + b.a,
        turn: turnAngle,
        x: b.x,
        z: b.z,
        base: b.h,
        up: entering,
        weight,
      };
  }
  const blend = MathUtils.smoothstep(t, 0.85, 1);
  walk.lerp(seat, blend);
  actor.position.copy(toWorld(walk, b));
  actor.rotation.set(0, b.a + facing + (entering ? 0 : Math.PI), 0);
  actor.quaternion.slerp(turn, blend);
  return { pose: t <= 0 ? "queue" : t >= 1 ? "ride" : "walk", blend, stairs };
}
