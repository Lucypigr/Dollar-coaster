// Probe the rendered seat surface along its own up axis, even when inverted.
import { Object3D, Scene, Vector3, Matrix4, Raycaster } from "three";
import { model } from "../art.ts";
import { make, types } from "../sim.ts";
import { createCrowd } from "../crowd.ts";
import { riderDrop, seatLens } from "../grip.ts";
import assert from "node:assert/strict";

const scene = new Scene(),
  crowd = createCrowd(scene),
  actor = new Object3D();
const ray = new Raycaster(),
  instance = new Matrix4();
for (let k = 14; k <= 30; k++) {
  const b = make(k, 0, 0),
    v = model(b);
  const gaps = [];
  let samples = 0,
    low = Infinity,
    high = -Infinity,
    worst = 0;
  const intervals =
    k === 22 || k === 25 || k === 26 || k === 27 || k === 29 ? 100 : 10;
  for (let i = 0; i <= intervals; i++) {
    v.tick((b.cycle * i) / intervals);
    v.root.updateMatrixWorld(true);
    for (const [j, seat] of v.seats.entries()) {
      const eye = seat.getWorldPosition(new Vector3());
      actor.position.copy(eye);
      seat.getWorldQuaternion(actor.quaternion);
      actor.rotateY(Math.PI);
      actor.translateY(-riderDrop(k));
      crowd.reset();
      crowd.draw(actor, j % 5, "ride", i, eye, true, 1, false, true, k);
      crowd.finish();
      const local = new Matrix4()
        .makeTranslation(0, seatLens[k], 0)
        .multiply(seat.matrixWorld.clone().invert());
      // A single seated guest has one torso mesh taller than one metre.
      const bodies = scene.children.filter((o) => {
        if (!o.visible || o.count !== 1) return false;
        const g = o.geometry;
        if (!g.boundingBox) g.computeBoundingBox();
        return g.boundingBox.max.y - g.boundingBox.min.y > 1;
      });
      assert.equal(bodies.length, 1);
      const body = bodies[0];
      body.getMatrixAt(0, instance);
      const bottom = body.geometry.boundingBox.min.y;
      const hip = new Vector3(0, bottom, 0)
        .applyMatrix4(instance)
        .applyMatrix4(local);
      ray.set(
        seat.localToWorld(new Vector3(0, 0.18 - seatLens[k], 0)),
        new Vector3(0, -1, 0).transformDirection(seat.matrixWorld),
      );
      ray.far = 0.3;
      const hit = ray
        .intersectObject(v.root, true)
        .find((h) => h.object.visible);
      assert(hit, JSON.stringify({ k, i, j }));
      const surface = 0.18 - hit.distance;
      low = Math.min(low, surface);
      high = Math.max(high, surface);
      worst = Math.max(worst, Math.abs(hip.y - surface));
      const legs = scene.children.filter(
        (o) => o.visible && o.name === "lower-leg",
      );
      assert.equal(legs.length, 1);
      assert.equal(legs[0].count, 2);
      const leg = legs[0];
      if (!leg.geometry.boundingBox) leg.geometry.computeBoundingBox();
      const sole = leg.geometry.boundingBox.min.y;
      for (let side = 0; side < 2; side++) {
        leg.getMatrixAt(side, instance);
        // Probe heel, ankle axis and toe in the actual shin frame.
        for (const z of [-0.05, 0, 0.15]) {
          ray.set(
            new Vector3(0, 0, z).applyMatrix4(instance),
            new Vector3(0, -1, 0).transformDirection(instance),
          );
          ray.far = 1.5;
          const floor = ray
            .intersectObject(v.root, true)
            .find((h) => h.object.visible);
          gaps.push(floor ? Math.round(1000 * (floor.distance + sole)) : 9999);
        }
      }
      samples++;
    }
  }
  assert.equal(samples, (intervals + 1) * types[k][4]);
  const row = {
    k,
    samples,
    gap: [Math.min(...gaps), Math.max(...gaps)],
    footProbes: gaps.length,
    low: +low.toFixed(5),
    high: +high.toFixed(5),
    worst: +worst.toFixed(5),
  };
  console.log(JSON.stringify(row));
  // Existing moulded seat top (52 mm profile + 26 mm bevel).
  // Permit up to 20 mm of overlap with padded clothing at the hip.
  if (
    Math.abs(low - 0.078) > 0.001 ||
    Math.abs(high - 0.078) > 0.001 ||
    gaps.length !== 6 * samples ||
    gaps.some((mm) => Math.abs(mm) > 1) ||
    worst > 0.02
  )
    process.exitCode = 1;
}
