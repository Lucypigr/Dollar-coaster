import { test } from "node:test";
import assert from "node:assert/strict";
import { Vector3, Quaternion } from "three";
import { make, types } from "../sim.ts";
import { model } from "../art.ts";
import { motorProfile } from "../motors.ts";

const world = (o) => o.getWorldPosition(new Vector3());
const turn = (o) => o.getWorldQuaternion(new Quaternion());
const b = make(22, 0, 0),
  v = model(b);
function tick(view, u) {
  view.tick(b.cycle * u);
  view.root.updateMatrixWorld(true);
}
test("eight landing anchors, suspended travel and bearing rotation", () => {
  tick(v, 0);
  const head = v.root.getObjectByName("Dawn crosshead"),
    baskets = [];
  v.root.traverse((o) => {
    if (o.name === "Dawn basket") baskets.push(o);
  });
  assert.equal(baskets.length, 4);
  assert.equal(types[22][4], 8);
  assert.equal(v.seats.length, 8);
  const dock = v.seats.map(world),
    initial = v.seats.map(turn);
  for (const [i, p] of dock.entries()) {
    const a = (Math.floor(i / 2) * Math.PI) / 2;
    const ref = new Vector3(i % 2 ? 0.51 : -0.51, 2.44, 5.3).applyAxisAngle(
      new Vector3(0, 1, 0),
      a,
    );
    assert(p.distanceTo(ref) < 1e-6);
  }
  let peak = 0,
    min = Infinity,
    outer = 0,
    high = 0;
  let prev = initial;
  for (let i = 0; i <= 720; i++) {
    tick(v, i / 720);
    const points = baskets.map(world);
    for (const [j, o] of baskets.entries()) {
      assert(Math.abs(points[j].distanceTo(world(o.parent)) - 6.72) < 1e-6);
      assert(Math.abs(o.rotation.y * 2 + head.rotation.y) < 1e-6);
      const radius = Math.hypot(points[j].x, points[j].z);
      outer = Math.max(outer, radius);
      high = Math.max(high, points[j].y);
      for (let l = 0; l < j; l++)
        min = Math.min(min, points[j].distanceTo(points[l]));
    }
    const q = v.seats.map(turn);
    q.forEach(
      (rotation, j) => (peak = Math.max(peak, rotation.angleTo(prev[j]))),
    );
    prev = q;
  }
  console.log({ peak, min, outer, high });
  assert(outer > 6.6 && outer < 7 && min > 7 && high > 7.5 && peak < 0.04);
  assert(Math.abs(head.rotation.y - 4 * Math.PI) < 1e-6);
  for (const [j, s] of v.seats.entries()) {
    assert(world(s).distanceTo(dock[j]) < 1e-6);
    assert(turn(s).angleTo(initial[j]) < 1e-6);
  }
});
test("restoring and scrubbing a flight does not accumulate swing", () => {
  const copy = model(JSON.parse(JSON.stringify(b)));
  for (const u of [0.14, 0.68, 0.31, 0.92, 0.5, 0.12, 0]) {
    tick(v, u);
    tick(copy, 1 - u);
    tick(copy, u);
    for (const [i, s] of v.seats.entries()) {
      assert(world(s).distanceTo(world(copy.seats[i])) < 1e-6);
      assert(turn(s).angleTo(turn(copy.seats[i])) < 1e-6);
    }
  }
  assert.equal(motorProfile(21, 0.25).type, "prop");
  assert.equal(motorProfile(22, 0.25).type, "wind");
  assert(motorProfile(22, 0.25).level > motorProfile(22, 0.75).level);
});
