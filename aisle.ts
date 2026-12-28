// Local station coordinates only. Road routing, ticket order and the cycle
// clock still belong to the simulation. Pairs fill the outer bays first.
import { Vector3, MathUtils } from "three";
const layouts = new Map<number, number[]>([
  [14, [6, 5, 7, 4, 8, 3, 9, 2, 10, 1, 11, 0]],
  [16, [3, 9, 2, 10, 4, 8, 1, 11, 5, 7, 0, 6]],
  [17, [5, 4, 6, 3, 7, 2, 8, 1, 9, 0]],
  [19, [6, 5, 7, 4, 8, 3, 9, 2, 0, 1]],
  [21, [3, 2, 4, 1, 5, 0]],
  [22, [5, 4, 6, 3, 7, 2, 0, 1]],
]);
export const hasAisle = (k: number) => layouts.has(k);
export const bayFor = (k: number, index: number) =>
  layouts.get(k)?.[index] ?? index;

// Spread people across the gate and release the nearest bays first.
export function landing(index: number, count: number) {
  const rank = Math.floor((count - 1) / 2) - Math.floor(index / 2);
  return {
    x: (index % 2 ? 1 : -1) * (0.36 + 0.72 * (1 - (rank % 2))),
    z: 0.72 * (1 - Math.floor(rank / 2)),
  };
}

// Ease headings, not velocities. Opposing unit vectors can cancel at a
// hairpin and make atan2 jump to the other side in a single frame.
export function steer(from: number, to: number, fraction: number) {
  const delta = to - from;
  return from + fraction * Math.atan2(Math.sin(delta), Math.cos(delta));
}

const polar = (x: number, r: number, a: number, y: number) =>
  new Vector3(x + r * Math.sin(a), y, r * Math.cos(a));
export function approachBay(
  k: number,
  r: number,
  index: number,
  gate: number,
  start: Vector3,
  seat: Vector3,
  t: number,
  entering: boolean,
) {
  const twin = k === 16,
    outer = k === 19 || k === 21 || k === 22;
  const file = index % 2 ? 1 : -1,
    cx = twin ? Math.sign(seat.x) * 8 : 0;
  const radius = outer ? 7.52 : k === 14 ? 3.71 : 3.44;
  const angle = Math.atan2(seat.x - cx, seat.z);
  const end =
    Math.abs(Math.abs(angle) - Math.PI) < 1e-5 ? file * Math.PI : angle;
  const direction = Math.abs(end) < 0.0001 ? file : Math.sign(end);
  const entry = twin
    ? direction * 0.26
    : direction * Math.min(0.19, Math.abs(end) * 0.5);
  const floor = outer ? 0.72 : 0.34;
  const mouth = new Vector3(
    entering ? gate + file * 0.38 : start.x + file * 0.23,
    0.32,
    r - 1.41,
  );
  const bend = polar(cx, radius, entry, floor);
  const lip = polar(cx, radius, end, floor);
  const shared = mouth.distanceTo(start),
    straight = mouth.distanceTo(bend),
    arc = radius * Math.abs(end - entry);

  // Keep the gate, arc and landing distances independent of body rotation.
  const path = (u: number) => {
    const s = MathUtils.clamp(u / 0.87, 0, 1) * (shared + straight + arc);
    if (s < shared) return start.clone().lerp(mouth, s / shared);
    if (s < shared + straight)
      return mouth.clone().lerp(bend, (s - shared) / straight);
    if (u < 0.87 && arc > 0.0001)
      return polar(
        cx,
        radius,
        entry + ((end - entry) * (s - shared - straight)) / arc,
        floor,
      );
    return lip.clone().lerp(seat, MathUtils.smoothstep(u, 0.87, 1));
  };
  const p = path(t);
  if (k === 17)
    p.y += (bridgeLevel(p.z) - 0.34) * (1 - MathUtils.smoothstep(t, 0.87, 1));
  const length = shared + straight + arc;
  const gateTime = (0.87 * shared) / length;
  const bendTime = (0.87 * (shared + straight)) / length;
  const straightYaw = Math.atan2(bend.x - mouth.x, bend.z - mouth.z);
  let finalYaw = straightYaw;
  let yaw = steer(
    Math.atan2(mouth.x - start.x, mouth.z - start.z),
    straightYaw,
    MathUtils.smoothstep(t, gateTime - 0.05, gateTime + 0.05),
  );
  if (arc > 0.0001) {
    const tangent = (Math.sign(end - entry) * Math.PI) / 2;
    yaw +=
      steer(
        straightYaw,
        entry + tangent,
        MathUtils.smoothstep(t, bendTime - 0.05, bendTime + 0.05),
      ) - straightYaw;
    finalYaw = end + tangent;
    yaw +=
      (end - entry) * MathUtils.clamp((t - bendTime) / (0.87 - bendTime), 0, 1);
  }
  // Finish the aisle turn before interpolating to the chair. Keeping a
  // fixed heading during the sit avoids reversing the quaternion arc.
  yaw +=
    steer(finalYaw, end + Math.PI, MathUtils.smoothstep(t, 0.76, 0.87)) -
    finalYaw;
  if (t >= 0.87) yaw = end + Math.PI;
  return {
    p,
    yaw,
    turnWeight: MathUtils.smoothstep(t, 0.87, 1),
    blend: MathUtils.smoothstep(t, 0.865, 1),
  };
}

// The disk rails rise with |x|. At the crossing the outer rail is 1.5 m high.
export function bridgeLevel(z: number) {
  return 0.34 + 1.32 * (1 - MathUtils.smoothstep(Math.abs(z), 1.54, 3.45));
}

// Non-rotor rides release onto the same road tiles as the simulation.
// Use the stored ticket slot, even when only part of the car is occupied.
export function roadLanding(index: number, count: number, k = 0) {
  // Counter visits have batch=0 (no passengers). Space their exits by slot.
  if (k === 37)
    return { x: ((index % 5) - 2) * 0.69, z: index < 5 ? -0.45 : 0.45 };
  if (k === 35)
    return {
      x: (Math.floor(index / 2) - 1.5) * 0.72,
      z: index % 2 ? 0.45 : -0.45,
    };
  if (k >= 31 && k <= 36)
    return {
      x: (index - (k === 36 ? 0.5 : 1)) * 0.72,
      z: 0,
    };
  // The two seats of each train car line up with the same column.
  // At the cable station there are two columns of three passengers.
  if (k === 20)
    return {
      x: (Math.floor(index / 2) - 1.5) * 0.69,
      z: index % 2 ? -0.345 : 0.345,
    };
  if (k === 30)
    return {
      x: index % 2 ? 0.45 : -0.45,
      z: (Math.floor(index / 2) - 1) * 0.69,
    };
  return count <= 2
    ? { x: index ? 0 : -0.72, z: 0 }
    : {
        x: ((index % 4) - 1.5) * 0.69,
        z: (Math.floor(index / 4) - 0.5) * 0.69,
      };
}
