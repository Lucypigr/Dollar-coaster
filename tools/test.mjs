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
test("disconnect during operation clears riders, blocks subsequent sales", () => {
  const s = fresh();
  const road = make(0, 0, 44),
    ride = make(3, 0, 36);
  road.id = 2;
  ride.id = 3;
  s.items.push(road, ride);
  s.open = true;
  const n = roads(s);
  for (let i = 0; i < 100 && !ride.clock; i++) step(s, n);
  assert.ok(ride.clock > 0);
  s.items.splice(1, 1);
  const revenue = s.income,
    cut = roads(s);
  for (let i = 0; i < 200; i++) step(s, cut);
  assert.equal(ride.clock, 0);
  assert.equal(s.income, revenue);
  assert.equal(s.people.length, 0);
});
test("coaster runs continuously at the station after edit", () => {
  let p = structuredClone(loop);
  p[2][1] += 1;
  let t = rail(p);
  assert.equal(t.error, "");
  assert.notEqual(t.time, rail(loop).time);
  let prev = t.curve.getPointAt(0);
  for (let ms = 1; ms <= Math.ceil(t.time * 100) + 1; ms++) {
    let next = t.curve.getPointAt(t.at(ms / 100));
    assert.ok(next.distanceTo(prev) < 0.18);
    prev = next;
  }
});
test("budget exemption does not bypass terrain or occupied land", () => {
  let s = fresh(false, true);
  s.cash = -5;
  const b = make(6, 0, 8);
  assert.equal(conflict(s, b), "");
  s.land["0,2"] = 2;
  assert.match(conflict(s, b), /整平/);
  assert.match(conflict(s, make(0, 0, 48)), /重疊/);
});
import { board, port, ridePhase } from "../sim.ts";
test("split exit required and departure follows rotated port", () => {
  for (let a of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) {
    const s = fresh(),
      ride = make(
        3,
        -Math.round(8 * Math.sin(a)),
        44 - Math.round(8 * Math.cos(a)),
        a,
      );
    ride.id = 2;
    ride.exitOffset = a === Math.PI * 1.5 ? -4 : 4;
    s.items.push(ride, make(0, 0, 44));
    assert.equal(roads(s).missing(ride), "出口未通");
    assert.equal(board(s, roads(s), ride), "出口未通");
    assert.equal(ride.clock, 0);
    const [x, z] = port(ride, true);
    s.items.push(make(0, x, z));
    assert.equal(roads(s).missing(ride), "");
  }
});
test("FIFO purchase, camera joins running cycle without restarting or double charge, exit position", () => {
  let s = fresh(true),
    n = roads(s),
    b = s.items.find((o) => o.k === 3);
  s.people = [1, 9].map((wait) => ({
    target: b.id,
    state: "queue",
    wait,
    money: 100,
    lane: 0,
    hunger: 0,
    tired: 0,
    happy: 75,
    visits: 0,
  }));
  assert.equal(board(s, n, b), "");
  assert.equal(s.people[1].seat, 0);
  assert.equal(s.income, b.price * 2);
  step(s, n);
  let t = ridePhase(b);
  assert.ok(t > 0);
  assert.equal(board(s, n, b), "");
  assert.equal(ridePhase(b), t);
  assert.equal(s.income, b.price * 2);
  s.open = false;
  while (b.clock) step(s, n);
  assert.deepEqual([s.people[0].x, s.people[0].z], port(b, true));
  assert.equal(ridePhase(b), 0);
});
import { splitSegment, trackShape } from "../sim.ts";
test("segment authoring keeps station fixed and progress continuous through a stop", () => {
  let b = make(1, 0, 0);
  assert.ok(!splitSegment(b, 1));
  assert.ok(splitSegment(b, 2));
  b.points[3][1] += 1;
  assert.equal(b.points.length, 10);
  let railEdited = rail(b.points);
  assert.equal(railEdited.error, "");
  const d = railEdited.curve.getLength();
  assert.ok(railEdited.at(0.1) * d < 0.03);
  assert.ok((1 - railEdited.at(railEdited.time - 0.1)) * d < 0.03);
  assert.ok(railEdited.maxSpeed <= 16);
  b.points[0][0] += 1;
  assert.ok(!trackShape(b.points, 0.5));
  assert.ok(!trackShape(loop, Number.NaN));
});
test("all six demo rides finish with the same operational clock when viewed", () => {
  let s = fresh(true),
    net = roads(s);
  s.open = false;
  for (let b of s.items.filter((b) => b.k > 0 && b.k <= 6)) {
    assert.equal(board(s, net, b), "");
    step(s, net);
    assert.ok(ridePhase(b) > 0);
    for (let i = 0; i < 220; i++) step(s, net);
    assert.equal(b.clock, 0);
    assert.equal(b.age, b.cycle);
  }
  assert.equal(s.income, 0);
});
