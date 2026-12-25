import { test } from "node:test";
import assert from "node:assert/strict";
import { fresh, make, rail, loop, conflict, roads, step } from "../sim.ts";
test("station clearance and unsafe modifications", () => {
  assert.equal(rail(loop).error, "");
  for (const p of [
    [22, 3, 10],
    [0, 2, 16],
    [15, 30, 11],
  ]) {
    let a = structuredClone(loop);
    a[2] = p;
    assert.ok(rail(a).error);
  }
});
test("road removal and funds", () => {
  let s = fresh();
  let b = make(3, 0, 36);
  b.id = 3;
  s.items.push(b);
  assert.ok(!roads(s).linked(b));
  s.items.push(make(0, 0, 44));
  assert.ok(roads(s).linked(b));
  s.items.pop();
  assert.ok(!roads(s).linked(b));
  s.cash = 0;
  assert.match(conflict(s, make(4, 20, 0)), /預算/);
  assert.match(conflict(s, make(2, 0, 36)), /重疊/);
});
test("crowds, purchases, maintenance and closing", () => {
  let s = fresh(true),
    n = roads(s),
    peak = 0;
  for (let b of s.items) {
    assert.equal(conflict(s, b), "");
    if (b.k && b.k < 10) assert.ok(n.linked(b));
  }
  for (let i = 0; i < 1600; i++) {
    step(s, n);
    peak = Math.max(peak, s.people.length);
  }
  assert.ok(peak >= 100);
  assert.ok(s.items.filter((b) => b.k && b.k <= 7).every((b) => b.earned > 0));
  let b = s.items.find((b) => b.age >= 180);
  assert.ok(b);
  b.fix = 8;
  s.open = false;
  for (let i = 0; i < 700; i++) step(s, n);
  assert.equal(b.age, 0);
  assert.equal(s.people.length, 0);
  assert.ok(Math.abs(s.cash - 10000 - s.income + s.cost) < 0.0001);
});
