import assert from "node:assert/strict";
import { Matrix4, Object3D, Vector3, Scene, Raycaster } from "three";
import { make } from "../sim.ts";
import { model } from "../art.ts";
import { createCrowd } from "../crowd.ts";
import { riderDrop } from "../grip.ts";
import { transition } from "../transfer.ts";
import { passenger, span, dwell } from "../station.ts";
import { boardingSpace } from "../boarding-space.ts";
const scene = new Scene(),
  crowd = createCrowd(scene),
  actor = new Object3D(),
  m = new Matrix4(),
  ray = new Raycaster();
for (const offset of [0, 4, -4]) {
  const b = make(26, 0, 0);
  b.exitOffset = offset;
  b.batch = 2;
  const v = model(b);
  let maxReach = 0,
    samples = 0,
    unsupported = 0,
    maxGap = 0,
    peak = 0,
    first,
    penetration = 0;
  for (const leaving of [false, true]) {
    b.clock = leaving ? dwell(b) : span(b);
    v.tick(leaving ? b.cycle : 0);
    v.root.updateMatrixWorld(true);
    const queue = [
        { x: -0.4, z: 16 },
        { x: 0.4, z: 16 },
      ],
      plan = boardingSpace(b, v.seats, queue, leaving);
    for (const [i, s] of v.seats.entries()) {
      const prev = [];
      for (let j = 0; j <= dwell(b) * 30; j++) {
        const time = j / 30,
          c = passenger(b, i, time);
        if (c.phase === "seated") continue;
        s.getWorldPosition(actor.position);
        s.getWorldQuaternion(actor.quaternion);
        actor.rotateY(Math.PI);
        actor.translateY(-riderDrop(26));
        const motion = transition(actor, b, i, c, 0, queue[i]);
        plan?.(actor.position, i, time);
        if ((leaving ? 1 - c.progress : c.progress) < 0.65) continue;
        crowd.reset();
        crowd.draw(
          actor,
          i,
          motion.pose,
          time,
          actor.position.clone(),
          true,
          motion.blend,
          false,
          true,
          26,
          undefined,
          0,
          motion.stairs,
          motion.stepScale,
        );
        crowd.finish();
        const shoe = scene.children.find(
          (o) =>
            o.visible &&
            o.count === 2 &&
            ["lower-leg", "stair-shoe"].includes(o.name),
        );
        assert(shoe);
        let gap = Infinity;
        for (let d = 0; d < 2; d++) {
          shoe.getMatrixAt(d, m);
          const p = new Vector3(0, -0.393, 0.05).applyMatrix4(m);
          if (motion.stairs?.weight === 1) {
            const hip = new Vector3(
              (d ? 1 : -1) * 0.108,
              0.773 - 0.78 * motion.blend,
              0,
            )
              .applyQuaternion(actor.quaternion)
              .add(actor.position);
            const reach = hip.distanceTo(
              new Vector3(0, -0.275, 0).applyMatrix4(m),
            );
            maxReach = Math.max(maxReach, reach);
          }
          if (prev[d]) peak = Math.max(peak, prev[d].distanceTo(p));
          prev[d] = p;
          ray.set(new Vector3(p.x, 1.98, p.z), new Vector3(0, -1, 0));
          ray.far = 1.9;
          const y =
            ray
              .intersectObject(v.root, true)
              .find((h) => h.object.visible && h.object.name !== "lap-locks")
              ?.point.y ?? 0;
          gap = Math.min(gap, Math.abs(p.y - y));
          penetration = Math.max(penetration, y - p.y);
        }
        samples++;
        if (gap > 0.045) {
          unsupported++;
          first ??= { i, leaving, time, gap };
        }
        maxGap = Math.max(maxGap, gap);
      }
    }
  }
  console.log({
    offset,
    maxReach,
    samples,
    unsupported,
    maxGap,
    peak,
    penetration,
    first,
  });
  assert.equal(samples, 419);
  assert.equal(unsupported, 0);
  assert.ok(peak < 0.18 && penetration < 0.01 && maxGap < 0.01);
  assert.ok(maxReach > 0.58 && maxReach < 0.625);
  const slide = v.root.getObjectByName("Slide gangways");
  for (const t of [0, 0.01, 0.026, 0.5, 0.974, 0.99, 1, 0]) {
    v.tick(b.cycle * t);
    assert.equal(slide.visible, t < 0.026 || t > 0.974);
    if (t === 1 || !t) assert.equal(slide.position.z, 0);
  }
}
