import { test } from "node:test";
import assert from "node:assert/strict";
import {
  fresh,
  make,
  port,
  conflict,
  configure,
  approveRisk,
  roads,
  step,
  startTrial,
} from "../sim.ts";
import { profile, design, marathon, review, validNodes } from "../flight.ts";
import { paints, validOptions } from "../options.ts";
import { model } from "../art.ts";
import { Color } from "three";
function setup(points) {
  const s = fresh(false, true);
  function add(k, x, z) {
    const b = make(k, x, z);
    b.id = s.next++;
    s.items.push(b);
    return b;
  }
  for (const x of [0, 4, 8, 12]) add(0, x, 44);
  add(0, 12, 40);
  const b = add(1, 0, 20);
  b.points = points;
  b.gates = [1, 4];
  b.paint = paints[1];
  b.cycle = profile(points).time;
  configure(s, b);
  assert.equal(conflict(s, b), "");
  const net = roads(s);
  assert.ok(net.linked(b));
  return { b, s, net };
}
function trial({ s, b, net }) {
  assert.ok(startTrial(b));
  for (let i = 0; i < 1400 && b.test; i++) step(s, net);
  assert.ok(!b.test && b.tested);
  return b;
}
test("expansion, long route and directed gate clearances on rotated stations", () => {
  const { s, b } = setup(marathon());
  assert.ok(b.points.length > 80 && profile(b.points).length > 800);
  const edge = make(0, 88, 88);
  s.expanded = false;
  assert.ok(conflict(s, edge) && conflict(s, b));
  s.expanded = true;
  assert.equal(conflict(s, edge), "");
  assert.ok(conflict(s, make(0, 92, 88)));
  assert.ok(conflict(s, make(11, 12, 40)));
  s.items = s.items.filter((o) => o.z !== 40);
  assert.equal(roads(s).missing(b), "出口未通");
  b.a = Math.PI / 2;
  assert.deepEqual(port(b, true), [20, 8]);
  b.gates = [3, 0];
  assert.deepEqual(port(b), [20, 32]);
  assert.ok(
    !validOptions({ ...b, gates: [1, 1] }) &&
      !validOptions({ ...b, paint: [-1] }),
  );
});
test("eight paint channels reach the merged geometry, including train and canopy", () => {
  const { b } = setup(design(0));
  b.paint = Array.from({ length: 8 }, (_, i) => 0xf00010 + i * 256);
  const m = model(b);
  m.tick(0);
  const found = new Set(),
    c = new Color();
  m.root.traverse((o) => {
    const a = o.geometry?.attributes.color;
    if (a)
      for (let i = 0; i < a.count; i++)
        found.add(c.fromBufferAttribute(a, i).getHex());
  });
  for (const v of b.paint) assert.ok(found.has(v), v.toString(16));
});
test("target changes real speed and time, invalid targets rejected", () => {
  const speeds = [];
  for (const target of [10, 28]) {
    const n = marathon();
    n[2][4] = 2;
    n[2][6] = target;
    const b = trial(setup(n));
    assert.ok(b.ready);
    speeds.push([profile(n).maxSpeed, b.cycle]);
    n[2][6] = 33;
    assert.ok(!validNodes(n));
  }
  assert.ok(speeds[0][0] < speeds[1][0] && speeds[0][1] > speeds[1][1]);
  console.log({ speeds });
});
test("short gap catch, failed flight, paid dispatch, collision replay and losses", () => {
  const n = marathon();
  n[3][6] = -1;
  const caught = trial(setup(n));
  assert.equal(caught.landings, 1);
  assert.ok(!caught.ready);
  const wide = marathon();
  wide[3][6] = -8;
  const t = setup(wide),
    { b, s, net } = t;
  trial(t);
  assert.equal(b.lastIncident.reason, "斷軌飛行");
  assert.ok(b.lastIncident.stopped > b.lastIncident.hit && s.income === 0);
  const speed = b.lastIncident.speed;
  assert.ok(approveRisk(b));
  const random = Math.random;
  try {
    let seed = 54;
    Math.random = () =>
      (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 2 ** 32;
    s.open = true;
    for (let i = 0; i < 500 && !b.incident; i++) step(s, net);
    assert.ok(b.batch > 0);
    assert.equal(b.incident.speed, speed);
    const copy = structuredClone(s);
    for (const park of [s, copy]) {
      const ride = park.items.at(-1),
        paths = roads(park);
      for (let i = 0; i < 360 && !ride.lastIncident; i++) step(park, paths);
      assert.ok(
        ride.lastIncident.loss > 0 && park.reputation < 100 && !ride.ready,
      );
    }
    assert.deepEqual(copy.items.at(-1).lastIncident, b.lastIncident);
    console.log(
      "paid gap",
      speed,
      b.lastIncident.stopped,
      b.lastIncident.injured,
      b.lastIncident.loss,
      s.reputation,
    );
  } finally {
    Math.random = random;
  }
});
test("family and thrill preferences, ticket revenue, reviews at same seed and price", () => {
  const random = Math.random,
    results = [];
  try {
    for (const style of [0, 1]) {
      const t = setup(design(style)),
        { s, b, net } = t;
      trial(t);
      assert.ok(b.ready);
      let seed = 54321;
      Math.random = () =>
        (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 2 ** 32;
      s.open = true;
      for (let i = 0; i < 600; i++) step(s, net);
      assert.ok(b.earned > 0 && b.reactions > 0);
      results.push({
        speed: profile(b.points).maxSpeed,
        family: review(b, { fav: 2, lane: -1 }),
        thrill: review(b, { fav: 1 }),
        riders: b.reactions,
        sentiment: b.sentiment,
        sales: b.earned,
      });
    }
    const [a, z] = results;
    assert.ok(a.speed < z.speed && a.family > z.family && a.thrill < z.thrill);
    console.log(results);
  } finally {
    Math.random = random;
  }
});

import { transition, queuePosition } from "../transfer.ts";
import { Vector3, Object3D } from "three";
test("eight passengers cross the chosen entry and leave at the side road in both orientations", () => {
  const { b } = setup(marathon());
  b.batch = 8;
  for (const turn of [0, Math.PI / 2])
    for (const gates of [
      [1, 4],
      [3, 2],
    ]) {
      b.a = turn;
      b.gates = gates;
      for (let j = 0; j < 8; j++) {
        const seat = new Vector3(
          3 - 2.48 * Math.floor(j / 2),
          2.77,
          16 + (j % 2 ? 0.46 : -0.46),
        )
          .applyAxisAngle(new Vector3(0, 1, 0), turn)
          .add(new Vector3(0, 0, 20));
        const actor = new Object3D();
        for (const phase of ["enter", "exit"]) {
          let prev;
          for (let i = 0; i <= 100; i++) {
            actor.position.copy(seat);
            actor.quaternion.identity();
            transition(actor, b, j, { phase, progress: i / 100 }, 0);
            const q = actor.position;
            if (prev) assert.ok(prev.distanceTo(q) < 0.6);
            if (i === 0 && phase === "enter")
              assert.ok(
                q.distanceTo(queuePosition(new Vector3(), b, j)) < 1e-5,
              );
            if (i === 100 && phase === "exit") {
              const [x, z] = port(b, true);
              assert.ok(Math.hypot(q.x - x, q.z - z) < 1.9);
            }
            if (i === (phase === "exit" ? 0 : 100))
              assert.ok(q.distanceTo(seat) < 1e-6);
            prev = q.clone();
          }
        }
      }
    }
});
