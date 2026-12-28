import { stepZ, stepLevel, route, type Crossing } from "./aurora.ts";
import { MathUtils, Matrix4, Quaternion, Vector3, type Object3D } from "three";
import { landing, treadHeight, treadRadius } from "./dock.ts";
const { smoothstep, lerp, clamp } = MathUtils;
const origin = treadRadius(1) + landing.run / 2;
export const stepAt = (r: number) => (origin - r) / landing.run;
export const railAngle = (gate: number, turn: number, q: number) =>
  gate + 0.085 * turn * smoothstep(q, 0, 10);
export type Flight = {
  raft?: {
    feet: { x: number; y: number; z: number; angle: number }[];
    blend: number;
  };
  wheelSlope?: number;
  tower?: Crossing;
  towerRest?: number;
  q: number;
  gate: number;
  turn: number;
  x: number;
  z: number;
  base: number;
  up: boolean;
  weight: number;
};

const down = new Vector3(0, -1, 0);
const upper = 0.35,
  lower = 0.275,
  sole = 0.393 - lower,
  pivot = 0.773;
function leg() {
  return {
    ankle: new Vector3(),
    hip: new Vector3(),
    angle: 0,
    thigh: new Matrix4(),
    calf: new Matrix4(),
    shoe: new Matrix4(),
  };
}
const wheelHeight = (n: number) =>
  n <= 0 ? 0.2975 : n <= 4 ? 0.327 + 0.09 * n : 0.68;

// A split exit cuts across the stairs. Keep the sole centred in Z on
// each tread while positioning each foot on its own parallel line.
function wheelTarget(
  f: Flight,
  d: number,
  out: ReturnType<typeof leg>,
  start: number,
  t: number,
) {
  const slope = f.wheelSlope!;
  const direction = f.up ? -1 : 1;
  const n = start + 2 * smoothstep(t, 0.09, 0.91);
  // Shorten the last stride on the level landing at split exits.
  const z = 5.02 - 0.38 * (n - Math.abs(slope) * 0.4 * smoothstep(n, 4, 5));
  const x = (z - 1.8) * slope + 0.108 * d * direction * Math.hypot(1, slope);
  const ca = Math.cos(f.gate),
    sa = Math.sin(f.gate);
  out.angle = f.gate + Math.atan(slope) + (f.up ? Math.PI : 0);
  const a = wheelHeight(start),
    b = wheelHeight(start + 1),
    c = wheelHeight(start + 2);
  const h =
    a +
    (b - a) * smoothstep(t, 0, 0.205) +
    (c - b) * smoothstep(t, 0.2, 0.54) +
    0.065 * Math.sin(Math.PI * t) ** 2;
  out.ankle.set(
    f.x + x * ca + z * sa - 0.052 * Math.sin(out.angle),
    f.base + h + sole + 0.0015,
    f.z + z * ca - x * sa - 0.052 * Math.cos(out.angle),
  );
}
// Ascent and descent use the same tread centres. Raise the toe before
// crossing a riser, delay forward swing until the sole clears its edge.
const from = new Vector3(),
  to = new Vector3();
function towerTarget(
  f: Flight,
  d: number,
  out: ReturnType<typeof leg>,
  start: number,
  t: number,
) {
  const n = start + 2 * smoothstep(t, 0.18, 0.82);
  const a = f.gate;
  const c = f.tower!;
  route(out.ankle, c, n);
  const facing = route(to, c, n + 0.06).sub(route(from, c, n - 0.06));
  const straight = 1 - smoothstep(n, 5, 5.7);
  const heading = Math.atan2(facing.x, facing.z);
  const local =
    heading +
    straight * Math.atan2(Math.sin(heading), -Math.cos(heading)) +
    (f.up ? 0 : Math.PI);
  out.ankle.z = lerp(out.ankle.z, stepZ(n), straight);
  const x = out.ankle.x + d * 0.108 * Math.cos(local) - 0.052 * Math.sin(local);
  const z = out.ankle.z - d * 0.108 * Math.sin(local) - 0.052 * Math.cos(local);
  const h =
    stepLevel(start) +
    (stepLevel(start + 1) - stepLevel(start)) * smoothstep(t, 0, 0.19) +
    (stepLevel(start + 2) - stepLevel(start + 1)) * smoothstep(t, 0.18, 0.4) +
    0.052 * Math.sin(Math.PI * t) ** 2;
  out.angle = a + local;
  out.ankle.set(
    f.x + x * Math.cos(a) + z * Math.sin(a),
    f.base + h + sole + 0.0015,
    f.z + z * Math.cos(a) - x * Math.sin(a),
  );
}
// At integer q the stance foot is centred on that tread. Halfway
// between contacts both feet support the rider. Reverse the same arc
// for descent so the heel clears the brass lip before lowering.
function target(f: Flight, d: number, out: ReturnType<typeof leg>) {
  const odd = d > 0 ? 1 : 0;
  if (f.raft) {
    const foot = f.raft.feet[odd];
    out.angle = foot.angle;
    out.ankle.set(foot.x, foot.y + sole, foot.z);
    return;
  }
  const start = 2 * Math.floor((f.q + 0.5 - odd) / 2) + odd;
  const t = clamp(f.q - start - 0.5, 0, 1);
  if (f.tower !== undefined) return towerTarget(f, d, out, start, t);
  if (f.wheelSlope !== undefined) return wheelTarget(f, d, out, start, t);
  const u = smoothstep(t, 0.15, 0.85);
  const n = start + 2 * u;
  const r = origin - n * landing.run;
  const a = railAngle(f.gate, f.turn, n);
  const dir = f.up ? -1 : 1;
  const h = (i: number) => treadHeight(clamp(i, 0, landing.steps));
  const raise =
    (h(start + 1) - h(start)) * smoothstep(t, 0, 0.19) +
    (h(start + 2) - h(start + 1)) * smoothstep(t, 0.16, 0.37) +
    0.065 * Math.sin(Math.PI * t) ** 2;
  out.angle = a + (f.up ? Math.PI : 0);
  // Shoe sole extends 78 mm behind and 180 mm in front of the ankle.
  const radius = r - dir * 0.052;
  out.ankle.set(
    f.x + radius * Math.sin(a) + 0.108 * d * dir * Math.cos(a),
    f.base + h(start) + raise + sole + 0.0015,
    f.z + radius * Math.cos(a) - 0.108 * d * dir * Math.sin(a),
  );
}

export function stairSolver() {
  const legs = [leg(), leg()],
    axis = new Vector3(),
    pole = new Vector3(),
    knee = new Vector3(),
    dir = new Vector3(),
    rot = new Quaternion(),
    one = new Vector3(1, 1, 1);
  function bone(dst: Matrix4, a: Vector3, b: Vector3) {
    dir.subVectors(b, a).normalize();
    rot.setFromUnitVectors(down, dir);
    dst.compose(a, rot, one);
  }
  return (f: Flight, actor: Object3D) => {
    // Keep the pelvis behind the leading shoe. Lifting it with the shoe
    // would pull the rear leg straight and cause a sharp drop at toe-off.
    const q = f.q - (f.up ? 0.55 : 0.23);
    const i0 = Math.floor(q);
    let y =
      f.base +
      (f.tower !== undefined
        ? stepLevel(q) + 0.686 + 0.057 * (f.towerRest ?? 0)
        : f.wheelSlope === undefined
          ? treadHeight(clamp(f.q, 0, 10)) + 0.694
          : lerp(wheelHeight(i0), wheelHeight(i0 + 1), q - i0) +
            0.666 -
            0.023 * Math.abs(f.wheelSlope) +
            0.009 * Math.cos(Math.PI * 2 * f.q));
    // The sitting animation lowers the hip pivot relative to the actor.
    const shift = f.raft ? 0.78 * f.raft.blend : 0;
    if (f.raft) y = actor.position.y + pivot - shift;
    for (const [i, l] of legs.entries()) {
      const side = 2 * i - 1;
      target(f, side, l);
      l.hip
        .set(0.108 * side, 0, 0)
        .applyQuaternion(actor.quaternion)
        .add(actor.position);
      if (f.tower && f.towerRest) {
        const w = f.towerRest;
        l.ankle.x = lerp(l.ankle.x, l.hip.x, w);
        l.ankle.z = lerp(l.ankle.z, l.hip.z, w);
        l.ankle.y = lerp(l.ankle.y, f.base + stepLevel(5) + sole + 0.0015, w);
        const turn = f.gate + f.tower.seat - l.angle;
        l.angle += w * Math.atan2(Math.sin(turn), Math.cos(turn));
      }
      const span = (l.hip.x - l.ankle.x) ** 2 + (l.hip.z - l.ankle.z) ** 2;
      y = Math.min(
        y,
        l.ankle.y + Math.sqrt(Math.max(0, (upper + lower - 0.004) ** 2 - span)),
      );
    }
    // Bend each knee toward the toe. The hip is shared, and the two
    // fixed-length segments meet at the circle of feasible knee points.
    for (const l of legs) {
      l.hip.y = y;
      axis.subVectors(l.ankle, l.hip);
      const length = axis.length();
      axis.normalize();
      const reach = (upper ** 2 - lower ** 2 + length ** 2) / (2 * length);
      pole.set(Math.sin(l.angle), 0, Math.cos(l.angle));
      pole.addScaledVector(axis, -pole.dot(axis)).normalize();
      knee
        .copy(l.hip)
        .addScaledVector(axis, reach)
        .addScaledVector(pole, Math.sqrt(Math.max(0, upper ** 2 - reach ** 2)));
      bone(l.thigh, l.hip, knee);
      bone(l.calf, knee, l.ankle);
      l.shoe
        .makeRotationY(l.angle)
        .setPosition(l.ankle.x, l.ankle.y + lower, l.ankle.z);
    }
    actor.position.y = lerp(actor.position.y, y - pivot + shift, f.weight);
    return legs;
  };
}
