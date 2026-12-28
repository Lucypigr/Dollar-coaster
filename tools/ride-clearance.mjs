// Check the stopped and moving seats against fixed structures at a finer
// interval than the camera ray test. No changes to the simulation clock.
import assert from "node:assert/strict";
import { Vector3, Quaternion } from "three";
import { model } from "../art.ts";
import { make } from "../sim.ts";
import { pendulumSpan } from "../ride-motion.ts";
import { storyFront } from "../sign.ts";
const steps = 720;
for (const k of [14, 15, 27, 29]) {
  const b = make(k, 0, 0),
    v = model(b);
  let minEye = Infinity,
    peak = 0,
    minGap = Infinity,
    last = 0,
    rotation = 0;
  const pos = new Vector3(),
    q = new Quaternion();
  for (let i = 0; i <= steps; i++) {
    v.tick((b.cycle * i) / steps);
    v.root.updateMatrixWorld(true);
    for (const seat of v.seats) {
      seat.getWorldPosition(pos);
      minEye = Math.min(minEye, pos.y);
      if (k === 14)
        minGap = Math.min(minGap, pendulumSpan - 0.293 - Math.abs(pos.x));
      if (k === 27 || k === 29) {
        const { towerX, frontZ } = storyFront;
        minGap = Math.min(
          minGap,
          Math.hypot(Math.abs(pos.x) - towerX, pos.z - frontZ) - 1.7,
        );
      }
    }
    if (k === 15) {
      v.seats[0].getWorldQuaternion(q);
      const up = new Vector3(0, 1, 0).applyQuaternion(q);
      const angle = Math.atan2(up.z, up.y);
      const delta = Math.atan2(Math.sin(angle - last), Math.cos(angle - last));
      peak = Math.max(peak, Math.abs(delta));
      assert(Math.abs(delta) < 0.1);
      rotation += delta;
      last = angle;
      if (i === steps / 2) assert(up.y > 0.999);
    }
  }
  console.log(
    JSON.stringify({
      k,
      minEye,
      minGap,
      peak,
      turns: rotation / (Math.PI * 2),
    }),
  );
  if (k === 15) {
    assert(minEye > 1.5);
    assert(Math.abs(rotation / (2 * Math.PI) - 5) < 1e-6);
  } else assert(minGap > 0.5);
}
