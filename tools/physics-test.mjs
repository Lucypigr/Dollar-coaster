import { test } from "node:test";
import assert from "node:assert/strict";
import { roads, step, startTrial, resumeTrack } from "../sim.ts";
import { profile, rating } from "../flight.ts";
import { transform, result } from "../dynamics.ts";

import { cases } from "./trial-fixtures.mjs";
function trial(name) {
  const s = structuredClone(cases[name]),
    b = s.items.at(-1),
    net = roads(s);
  assert.ok(startTrial(b));
  return {
    s,
    b,
    run: (until) => {
      for (let i = 0; i < 800 && b.test && !until?.(); i++) step(s, net);
    },
  };
}
test("A high prediction cannot eject a train, and a zero score penalty cannot prevent a physical release", () => {
  const calm = trial("wave");
  calm.b.hazard = { kind: "脫軌", index: 3, severity: 100, message: "test" };
  calm.run();
  assert.equal(calm.b.lastIncident, null);
  assert.match(calm.b.trialReport, /全程到站/);
  assert.equal(calm.b.peakLoad, profile(calm.b.points).peak);
  const rough = trial("release");
  rough.b.hazard = null;
  rough.run();
  const e = rough.b.lastIncident;
  assert.equal(e.kind, "脫軌");
  assert.ok(e.stopped > e.hit && e.hit > 0);
  assert.ok(e.loads.some((v) => result(v) === "模擬死亡"));
  assert.equal(rough.s.reputation, 100);
  assert.equal(e.loss, 0);
});
test("An unpowered wave stalls and rolls back without impact or injury", () => {
  const { b, run } = trial("stall");
  assert.equal(rating(b.hazard).label, "可能卡坡");
  run();
  assert.ok(b.lastIncident.rollback > 0);
  assert.equal(b.lastIncident.hit, undefined);
  assert.deepEqual(b.lastIncident.loads, Array(8).fill(0));
});
test("Crossing rail contact, independent restrained occupants and trajectory changes under different entry speeds", () => {
  const observations = [];
  for (const name of ["cross", "fast"]) {
    const { b, s, run } = trial(name);
    run(() => b.incident?.elapsed >= 0.6);
    const e = b.incident;
    assert.equal(e.kind, "撞擊");
    assert.ok(e.hit > 0);
    const frame = e.frames.at(-1);
    assert.equal(frame.length, 20);
    for (const pose of frame)
      assert.ok([...pose.q, ...pose.p].every(Number.isFinite));
    const a = transform(e, 0, 0.02),
      z = transform(e, 0, 0.18);
    assert.ok(a.p.distanceTo(z.p) > 0.01);
    assert.ok(transform(e, 2, 0.18).p.distanceTo(z.p) < 2.5);
    observations.push([e.hit, z.p.toArray(), e.speed]);
    const copy = JSON.parse(JSON.stringify(s)),
      other = copy.items.at(-1);
    resumeTrack(copy, other);
    const net = roads(copy);
    for (let i = 0; i < 200 && other.test; i++) step(copy, net);
    run();
    assert.equal(other.trialReport, b.trialReport);
    assert.equal(other.lastIncident.stopped, b.lastIncident.stopped);
    assert.deepEqual(other.lastIncident.loads, b.lastIncident.loads);
    assert.equal(b.lastIncident.loss, 0);
    assert.equal(b.batch, 0);
  }
  assert.notEqual(observations[0][2], observations[1][2]);
  assert.notDeepEqual(observations[0][1], observations[1][1]);
});
