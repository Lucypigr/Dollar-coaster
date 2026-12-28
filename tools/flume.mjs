// Audit the actual batched deck and both moving seat anchors.
import { test } from "node:test";
import assert from "node:assert/strict";
import { Vector3, Raycaster, Quaternion } from "three";
import { make } from "../sim.ts";
import { model } from "../art.ts";
import { landingHeight, crossfall } from "../flume.ts";
import { driveAngle } from "../ride-motion.ts";

test("both slide seats follow the bank and return level without snapping", () => {
  const b = make(26, 0, 0),
    v = model(b);
  assert.equal(v.seats.length, 2);
  const start = [],
    previous = [];
  let peak = 0,
    tilt = 0;
  for (let i = 0; i <= 720; i++) {
    const u = i / 720;
    v.tick(u * b.cycle);
    v.root.updateMatrixWorld(true);
    const points = v.seats.map((s) => s.getWorldPosition(new Vector3()));
    assert(Math.abs(points[0].distanceTo(points[1]) - 1.28) < 1e-6);
    for (const [j, s] of v.seats.entries()) {
      const q = s.getWorldQuaternion(new Quaternion());
      const right = new Vector3(1, 0, 0).applyQuaternion(q);
      tilt = Math.max(tilt, Math.abs(right.y));
      if (i === 0) start.push(points[j]);
      if (i === 720) assert(points[j].distanceTo(start[j]) < 1e-5);
      if (i) peak = Math.max(peak, q.angleTo(previous[j]));
      previous[j] = q;
      assert(points[j].y > 2);
      if (crossfall(driveAngle(u) / (2 * Math.PI)) > 0.36)
        assert(Math.abs(right.y) > 0.25);
    }
  }
  console.log({ peak, tilt });
  assert(peak < 0.12 && tilt > 0.31 && tilt < 0.43);
});

test("eight treads and level landing cover the shared and offset exits", () => {
  for (const offset of [0, 4, -4]) {
    const b = make(26, 0, 0);
    b.exitOffset = offset;
    const v = model(b);
    v.tick(0);
    v.root.updateMatrixWorld(true);
    for (const x of new Set([0, offset])) {
      for (let j = 0; j < 9; j++) {
        const z = 13.15 - (j + 0.5) * 0.24;
        const ray = new Raycaster(
          new Vector3(x, 2.3, z),
          new Vector3(0, -1, 0),
        );
        const surface = ray.intersectObject(v.root, true)[0].point.y;
        assert(
          Math.abs(surface - (0.35 + 0.175 * Math.min(8, j + 1))) < 0.001,
          JSON.stringify({ x, z, surface }),
        );
        assert(Math.abs(surface - landingHeight(z)) < 0.001);
      }
    }
  }
});
