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

test("Midnight slides into three cues, stays on the floor and returns to original seats", () => {
  const b = make(27, 0, 0),
    car = model(b),
    luna = model(make(29, 0, 0));
  const base = car.root.getObjectByName("Midnight chassis");
  const ring = car.root.getObjectByName("Midnight carriage");
  assert.ok(base && ring && !luna.root.getObjectByName(base.name));
  function tick(u) {
    car.tick(b.cycle * u);
    car.root.updateMatrixWorld(true);
  }
  luna.tick(0);
  luna.root.updateMatrixWorld(true);
  let clearance = Infinity,
    peakStep = 0,
    last;
  for (let i = 0; i <= 960; i++) {
    tick(i / 960);
    if (!i || i === 960) {
      for (const [j, seat] of car.seats.entries()) {
        const old = luna.seats[j];
        assert.ok(
          old.matrixWorld.elements.every(
            (x, l) => Math.abs(x - seat.matrixWorld.elements[l]) < 1e-6,
          ),
        );
      }
    }
    for (const x of [-1.27, 1.27])
      for (const z of [-1.71, 1.71]) {
        const p = ring.localToWorld(new Vector3(x, -0.624, z));
        clearance = Math.min(
          clearance,
          11.98 - Math.max(Math.abs(p.x), Math.abs(p.z)),
          p.y - 0.331,
        );
      }
    const q = car.seats[0].getWorldPosition(new Vector3());
    if (last) peakStep = Math.max(peakStep, q.distanceTo(last));
    last = q;
  }
  console.log({ clearance, peakStep });
  assert.ok(clearance > 0.12 && peakStep < 0.35);
  for (const [t, end] of [
    [0.37, 0.405],
    [0.48, 0.518],
    [0.581, 0.612],
  ]) {
    tick(t);
    assert.ok(ring.rotation.y > 1.36 && ring.rotation.x < -0.02);
    const m = ring.matrixWorld.clone();
    tick(end);
    assert.ok(ring.rotation.y <= 1.28);
    tick(t);
    assert.ok(ring.matrixWorld.equals(m));
  }
});
