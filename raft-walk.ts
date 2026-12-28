import { MathUtils, Vector3, type Quaternion } from "three";
import { gangwayY } from "./flume.ts";
import type { Flight } from "./stair.ts";
const { smoothstep, lerp, clamp } = MathUtils;
const up = new Vector3(0, 1, 0);

// Walk the same keyframes backwards when standing up. Each swing starts
// only after the opposite foot is planted. The last two steps land on
// the actual footrest, measured from the stopped seat rather than the dock.
export function raftWalk(
  t: number,
  seat: Vector3,
  turn: Quaternion,
  b: { x: number; h: number; z: number; a: number },
) {
  const q = 5 * clamp((t - 0.682) / 0.292, 0, 1);
  const blend = smoothstep(q, 2.72, 5);
  const forward = new Vector3(0, 0, 1)
    .applyQuaternion(turn)
    .applyAxisAngle(up, -b.a);
  const yaw = Math.atan2(forward.x, forward.z);
  const feet = [-1, 1].map((d) => {
    const s =
      d === 1
        ? Math.max(0, Math.min(4, 2 * Math.floor(q / 2)))
        : Math.max(-1, Math.min(3, 2 * Math.floor((q + 1) / 2) - 1));
    const a = s < 0 ? 0 : clamp(q - s, 0, 1);
    function contact(n: number) {
      if (n >= 3) {
        const p = new Vector3(d * 0.108, -0.4, 0.35)
          .applyQuaternion(turn)
          .applyAxisAngle(up, -b.a)
          .add(seat);
        return { ...p, angle: yaw };
      }
      const z =
        n < 0 ? 10.65 : n === 0 ? 10.27 : n === 1 ? 9.99 : seat.z + 0.68;
      const angle = n < 1 ? Math.PI : n === 1 ? 2.82 : 2.15;
      return {
        x: seat.x + 0.28 + d * 0.108 * Math.cos(angle),
        y: n < 0 ? 1.75 : gangwayY,
        z: z - d * 0.108 * Math.sin(angle),
        angle,
      };
    }
    const from = contact(s - 2),
      to = contact(s);
    const f = s >= 3 ? smoothstep(a, 0, 0.78) : smoothstep(a, 0.08, 0.82);
    const angle = lerp(from.angle, to.angle, f);
    const height =
      s >= 3
        ? lerp(from.y, to.y, smoothstep(a, 0.48, 1)) +
          0.273 * smoothstep(a, 0, 0.235) * (1 - smoothstep(a, 0.44, 0.89))
        : lerp(from.y, to.y, smoothstep(a, 0.67, 1)) +
          0.105 * Math.sin(Math.PI * a) ** 2;
    const p = new Vector3(
      lerp(from.x, to.x, f),
      height,
      lerp(from.z, to.z, f),
    ).applyAxisAngle(up, b.a);
    return { x: b.x + p.x, y: b.h + p.y, z: b.z + p.z, angle: b.a + angle };
  });
  const stairs: Flight = {
    q,
    gate: b.a,
    turn: 0,
    x: b.x,
    z: b.z,
    base: b.h,
    up: true,
    weight: smoothstep(t, 0.62, 0.675) * (1 - smoothstep(t, 0.975, 1)),
    raft: { feet, blend },
  };
  const p = new Vector3(seat.x + 0.28, 1.75, 10.65);
  const f = smoothstep(q, 0, 4.94);
  p.z = lerp(p.z, seat.z, f);
  p.x = lerp(p.x, seat.x, smoothstep(q, 3, 5));
  p.y = lerp(1.75, gangwayY, smoothstep(q, 0, 2));
  p.y = lerp(p.y, seat.y, blend);
  return {
    p,
    stairs,
    blend,
    yaw: lerp(Math.PI, yaw, smoothstep(q, 1.45, 4.46)),
  };
}
