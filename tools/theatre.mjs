import { test } from "node:test";
import assert from "node:assert/strict";
import { Vector3 } from "three";
import { make } from "../sim.ts";
import { model } from "../art.ts";
import { motorProfile } from "../motors.ts";
import { theatreCue } from "../theatre.ts";

for (const k of [27, 29]) {
  const spooky = k === 27;
  test("Story cues stay ahead of all four seats and rewind " + k, () => {
    const b = make(k, 0, 0),
      v = model(b);
    assert.equal(v.seats.length, 4);
    const lights = [];
    v.root.traverse((o) => {
      if (o.isPointLight) lights.push(o);
    });
    assert.equal(lights.length, 1);
    const beats = spooky
      ? [
          [0.37, "wraith-0"],
          [0.502, "wraith-1"],
          [0.582, "wraith-2"],
        ]
      : [
          [0.37, "luna-balloon"],
          [0.5, "luna-moon"],
          [0.58, "luna-balloon"],
        ];
    const sample = (t, name) => {
      v.tick(b.cycle * t);
      v.root.updateMatrixWorld(true);
      const actor = v.root.getObjectByName(name);
      assert.ok(actor?.visible && actor.scale.x > 0.99);
      const point = actor.getWorldPosition(new Vector3());
      for (const seat of v.seats) {
        const { x, y, z } = seat.worldToLocal(point.clone());
        assert.ok(
          z < -3.5 && Math.abs(x / z) < 0.6 && Math.abs(y / z) < 0.32,
          name + " at " + t,
        );
      }
      assert.ok(lights[0].intensity > 3);
      return [...actor.matrixWorld.elements, lights[0].intensity];
    };
    const before = beats.map(([t, id]) => sample(t, id));
    for (const t of [1, 0]) {
      v.tick(t * b.cycle);
      assert.equal(lights[0].intensity, 0);
    }
    for (let i = beats.length - 1; i >= 0; i--)
      assert.deepEqual(sample(...beats[i]), before[i]);
    if (spooky)
      assert.ok(Math.abs(theatreCue(true, 0.48).turn + 2 * Math.PI) < 1e-6);
    else assert.ok(before[0][12] - before[2][12] > 7);
  });
}
test("Clock flash and moon ascent have distinct sound envelopes", () => {
  assert.ok(motorProfile(27, 0.482).level > 3 * motorProfile(27, 0.25).level);
  assert.ok(motorProfile(29, 0.52).pitch > 2 * motorProfile(29, 0.25).pitch);
});
test("Both doorway curtains clear the returning and entering cars", () => {
  for (const k of [27, 29]) {
    const b = make(k, 0, 0),
      v = model(b),
      curtain = v.root.getObjectByName("theatre-curtain");
    for (let i = 0; i <= 720; i++) {
      v.tick((b.cycle * i) / 720);
      v.root.updateMatrixWorld(true);
      if (i === 360) assert.equal(curtain.scale.y, 1);
      const bottom = curtain.position.y - 7.22 * curtain.scale.y;
      for (const seat of v.seats) {
        const p = seat.getWorldPosition(new Vector3());
        if (Math.abs(p.z - curtain.position.z) < 2.1)
          assert.ok(bottom > p.y + 1.25);
      }
    }
  }
});
