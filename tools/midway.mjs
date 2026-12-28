import { test } from "node:test";
import assert from "node:assert/strict";
import { make, types } from "../sim.ts";
import { model } from "../art.ts";
import { Arena, midway } from "../midway.ts";
import { PerspectiveCamera, Vector3 } from "three";

for (const k of [18, 25]) {
  const b = make(k, 0, 0),
    count = types[k][4],
    create = () => new Arena(k, b.cycle, count);
  test(types[k][0] + " · wall, impulse, turn rate, rewind and station", () => {
    const run = create(),
      initial = structuredClone(run.cars);
    assert.equal(run.act("boost"), false);
    let hits = 0;
    for (let i = 1; i <= 60 * b.cycle; i++) {
      const prev = run.cars.map((p) => p.yaw);
      if (i % 101 === 0 && run.active) {
        run.act(i % 2 ? "inner" : "outer");
        if (run.act("boost")) assert.equal(run.act("boost"), false);
      }
      run.tick(i / 60);
      for (const [j, p] of run.cars.entries()) {
        assert.ok(Math.abs(p.yaw - prev[j]) < 0.034);
        assert.ok(Math.hypot(p.x, p.z) < 6.802);
        for (const q of run.cars.slice(j + 1)) {
          const gap = Math.hypot(p.x - q.x, p.z - q.z);
          assert.ok(gap > (k === 18 ? 2.678 : 2.618));
          if (p.kick === 1 && q.kick === 1 && gap < 2.682) hits++;
        }
      }
    }
    assert.ok(hits && run.score > 0);
    assert.equal(run.act("inner"), false);
    run.cars.forEach((p, i) =>
      assert.ok(Math.hypot(p.x - initial[i].x, p.z - initial[i].z) < 0.0001),
    );
    run.tick(0);
    assert.deepEqual(run.cars, initial);
    assert.equal(run.score, 0);
  });
  test(
    types[k][0] +
      " · player input changes first seat, independent of render cadence",
    () => {
      const a = create(),
        b = create(),
        c = create();
      for (const game of [a, b, c]) game.tick(5);
      a.act("inner");
      b.act("outer");
      c.act("inner");
      for (let i = 301; i <= 360; i++) a.tick(i / 60);
      b.tick(6);
      c.tick(6);
      assert.deepEqual(a.cars, c.cars);
      const radius = (x) => Math.hypot(x.cars[0].x, x.cars[0].z);
      assert.ok(radius(b) > radius(a) + 1);
      assert.ok(c.act("boost"));
      c.tick(6.65);
      a.tick(6.65);
      assert.notDeepEqual(a.cars[0], c.cars[0]);
      c.release();
      assert.ok(c.status.includes("自動"));
    },
  );
}
test("Four lanterns enter first-person view, no duplicate score or save mutations", () => {
  const b = make(28, 0, 0),
    v = model(b),
    start = JSON.stringify(b),
    hunt = midway.get(v.root);
  const cam = new PerspectiveCamera(49, 844 / 390, 0.06, 560);
  assert.equal(hunt.act("collect"), false);
  for (const [j, i] of [9, 19, 25, 31].entries()) {
    v.tick((i * b.cycle) / 48);
    v.root.updateMatrixWorld(true);
    assert.equal(hunt.target, j);
    v.seats[0].getWorldPosition(cam.position);
    v.seats[0].getWorldQuaternion(cam.quaternion);
    cam.rotateX(0.08);
    cam.updateMatrixWorld();
    const p = v.root
      .getObjectByName("garden-light-" + j)
      .getWorldPosition(new Vector3())
      .project(cam);
    assert.ok(
      Math.abs(p.x) < 0.85 && Math.abs(p.y) < 0.75 && Math.abs(p.z) < 1,
    );
    assert.ok(hunt.act("collect"));
    assert.equal(hunt.act("collect"), false);
  }
  assert.equal(hunt.score, 4);
  assert.equal(JSON.stringify(b), start);
  v.tick(0);
  assert.equal(hunt.score, 0);
});
