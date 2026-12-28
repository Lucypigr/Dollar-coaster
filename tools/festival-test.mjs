import "./motors-test.mjs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { fresh, make, roads, step, conflict, port, types } from "../sim.ts";
import { model } from "../art.ts";
import { isRide, visitIntent } from "../facilities.ts";
import { identity } from "../life.ts";
import { riderDrop, hipLift } from "../grip.ts";
import { Object3D, Vector3, Scene, Matrix4 } from "three";
import { createCrowd } from "../crowd.ts";
const actors = new Scene(),
  crowd = createCrowd(actors);
import { transition } from "../transfer.ts";
function put(s, k, x, z, a = 0) {
  const b = make(k, x, z, a);
  assert.equal(conflict(s, b), "", JSON.stringify([k, x, z]));
  b.id = s.next++;
  s.items.push(b);
  return b;
}
function fixture(k) {
  const s = fresh(false, true),
    d = 2 * types[k][1] + 2;
  for (let z = 44; z >= d; z -= 4) put(s, 0, 0, z);
  if (k === 20 || k === 30) {
    put(s, 0, 0, -d);
    for (let x = 4; x <= d; x += 4) {
      put(s, 0, x, d);
      put(s, 0, x, -d);
    }
    for (let z = d - 4; z > -d; z -= 4) put(s, 0, d, z);
  }
  return s;
}
const output = process.env.FESTIVAL_SCENES;
for (let k = 14; k <= 37; k++)
  test(
    types[k][0] + " · construction, operating cycle, recovery and exit",
    () => {
      let s = fixture(k);
      if (output) writeFileSync(output + "/" + k + ".json", JSON.stringify(s));
      let b = put(s, k, 0, 0),
        net = roads(s);
      assert(net.linked(b));
      if ([20, 30].includes(k)) assert.deepEqual(port(b, true), [0, -20]);
      const view = model(b);
      if (isRide(k)) {
        assert.equal(view.seats.length, types[k][4]);
        const samples = [];
        for (let i = 0; i <= 100; i++) {
          view.tick((i / 100) * b.cycle);
          view.root.updateMatrixWorld(true);
          const positions = view.seats.map((o) =>
            o.getWorldPosition(new Vector3()),
          );
          for (const [j, pos] of positions.entries()) {
            assert(
              pos.y > 0.2 &&
                Math.max(Math.abs(pos.x), Math.abs(pos.z)) < types[k][1] * 2,
              JSON.stringify({ i, j, pos }),
            );
            assert(
              positions.slice(j + 1).every((q) => q.distanceTo(pos) > 0.81),
            );
            if (i % 10 === 0) {
              const anchor = view.seats[j],
                actor = new Object3D();
              actor.position.copy(pos);
              anchor.getWorldQuaternion(actor.quaternion);
              actor.rotateY(Math.PI);
              actor.translateY(-riderDrop(k));
              crowd.reset();
              crowd.draw(actor, j % 5, "ride", i, pos, true, 1, false, true, k);
              crowd.finish();
              const hands = actors.children.filter(
                (m) =>
                  m.visible && ["rider-left", "rider-right"].includes(m.name),
              );
              assert.equal(hands.length, 2);
              for (const hand of hands) {
                const m = new Matrix4();
                hand.getMatrixAt(0, m);
                const fingertip = new Vector3(0, -0.344, 0).applyMatrix4(m);
                const handle = new Vector3(
                  hand.name === "rider-left" ? 0.258 : -0.258,
                  0.4 - 1.04,
                  -0.34,
                ).applyMatrix4(anchor.matrixWorld);
                assert(
                  fingertip.distanceTo(handle) < 0.00001,
                  JSON.stringify({ k, i, j, fingertip, handle }),
                );
              }
            }
            if (i === 0 || i === 100) {
              const actor = new Object3D();
              actor.position.copy(pos);
              actor.quaternion.copy(
                view.seats[j].getWorldQuaternion(actor.quaternion),
              );
              actor.rotateY(Math.PI);
              actor.translateY(-riderDrop(k));
              const target = actor.position.clone();
              transition(
                actor,
                b,
                j,
                { phase: i ? "exit" : "enter", progress: i ? 0 : 1 },
                0,
              );
              assert(target.distanceTo(actor.position) < 1e-6);
              assert(Math.abs(pos.y - target.y - (1.04 - hipLift)) < 0.00001);
            }
          }
          samples.push(positions[0]);
        }
        assert(samples.some((p) => p.distanceTo(samples[0]) > 2));
        if (![20, 30].includes(k))
          assert(samples[100].distanceTo(samples[0]) < 0.0001);
      }
      const prev = Math.random;
      try {
        Math.random = () => 0.99;
        s.open = true;
        let p = {
          x: 0,
          z: port(b)[1],
          outfit: 1,
          money: 80,
          fav: k,
          hunger: 10,
          happy: 75,
          tired: 8,
          visits: 0,
          lane: 0,
          wait: 6,
          state: "queue",
          target: b.id,
          last: 0,
          yaw: Math.PI,
        };
        identity(s, p);
        p.sick = k === 36 ? 48 : 0;
        p.thirst = k === 33 ? 90 : 17;
        p.hunger = 80;
        p.intent = visitIntent(k, p);
        s.people.push(p);
        if (output)
          writeFileSync(output + "/queue" + k + ".json", JSON.stringify(s));
        step(s, net);
        assert.equal(p.state, "ride");
        assert.equal(p.money, isRide(k) ? 80 - b.price : 80);
        s = JSON.parse(JSON.stringify(s));
        net = roads(s);
        b = s.items.at(-1);
        p = s.people[0];
        for (let i = 0; i < 400 && b.clock; i++) step(s, net);
        assert.equal(b.clock, 0);
        assert.equal(p.money, 80 - b.price);
        assert.equal(b.earned, b.price);
        assert(s.cost > 0);
        assert.equal(p.visits, 1);
        if (k === 36) assert(p.sick < 1);
        if (k === 34) assert.equal(p.purchases, 1);
        if (k === 37) assert.equal(p.views, 1);
        if ([20, 30].includes(k)) assert(p.z < -18);
        if ([31, 32, 35].includes(k)) assert(p.hunger < 1);
        if ([33, 35].includes(k)) assert(p.thirst < 1);
        s.items.pop();
        assert.equal(conflict(s, make(k, 0, 0)), "");
      } finally {
        Math.random = prev;
      }
    },
  );
test("mixed park · voluntary visits, real queues and revenue", () => {
  const s = fresh(false, true);
  for (let z = 44; z >= -64; z -= 4) put(s, 0, 0, z);
  for (const [k, z, d] of [
    [14, 24, 1],
    [19, 24, -1],
    [33, 4, -1],
    [31, 4, 1],
    [25, -12, 1],
    [37, -12, -1],
    [29, -44, 1],
    [36, -28, -1],
    [34, -40, -1],
    [9, -48, -1],
    [8, -56, -1],
  ])
    put(s, k, d * (types[k][1] * 2 + 2), z, (-d * Math.PI) / 2);
  const net = roads(s);
  s.open = true;
  for (const b of s.items.filter((b) => b.k)) assert(net.linked(b));
  const prev = Math.random;
  let seed = 83,
    peak = 0,
    queue = 0;
  try {
    Math.random = () =>
      (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32;
    for (let i = 0; i < 900; i++) {
      step(s, net);
      peak = Math.max(peak, s.people.length);
      queue = Math.max(
        queue,
        s.people.filter((p) => p.state === "queue").length,
      );
      if (i === 580 && output)
        writeFileSync(output + "/mixed.json", JSON.stringify(s));
    }
    const sales = s.items
      .filter((b) => b.k)
      .map(({ k, earned, age }) => ({ k, earned, age }));
    console.log({ peak, queue, sales });
    assert(peak > 100 && queue > 4);
    assert(sales.filter((o) => o.earned > 0).length >= 6);
  } finally {
    Math.random = prev;
  }
});

test("each installed destination is chosen from the approach without a forced queue or target", () => {
  const random = Math.random;
  try {
    Math.random = () => 0.99;
    for (let k = 14; k <= 37; k++) {
      const s = fixture(k),
        b = put(s, k, 0, 0),
        net = roads(s);
      const p = {
        x: 0,
        z: port(b)[1] + 8,
        outfit: 1,
        money: 80,
        fav: k,
        hunger: 11,
        happy: 78,
        tired: 14,
        visits: 0,
        lane: 0.38,
        wait: 0,
        state: "choose",
        target: 0,
        last: 0,
        yaw: Math.PI,
      };
      identity(s, p);
      Object.assign(p, {
        strolls: 3,
        style: isRide(k) ? 0 : 2,
        sick: k === 36 ? 38 : 0,
        thirst: k === 33 ? 94 : 12,
        hunger: [31, 32, 35].includes(k) ? 91 : 10,
        bladder: 8,
      });
      s.people.push(p);
      s.open = true;
      const seen = new Set();
      for (let i = 0; i < 180 && !b.clock; i++) {
        step(s, net);
        seen.add(p.state);
      }
      assert(
        seen.has("walk") &&
          seen.has("queue") &&
          p.state === "ride" &&
          p.target === b.id,
        JSON.stringify([k, [...seen], p.intent]),
      );
    }
  } finally {
    Math.random = random;
  }
});

test("outer aisles clear the axle across the shared gate and both side exits", async () => {
  const { audit } = await import("./platform-audit.mjs");
  const { chairIndex } = await import("../transfer.ts");
  for (const k of [14, 16, 17, 19, 21, 22]) {
    const b = make(k, 0, 0);
    b.batch = types[k][4];
    const indices = Array.from({ length: b.batch }, (_, i) => i);
    assert.deepEqual(
      indices.map((i) => chairIndex(b, i)).sort((a, b) => a - b),
      indices,
    );
    delete b.aisle;
    assert.deepEqual(
      indices.map((i) => chairIndex(b, i)),
      indices,
      "preserve an occupied 0.6.0 load",
    );
    for (const d of [-4, 0, 4]) {
      const result = audit(k, d);
      assert.equal(result.intrusions, 0, JSON.stringify(result));
      assert.equal(result.overlaps, 0, JSON.stringify(result));
      assert(result.peakStep < 0.18, JSON.stringify(result));
    }
  }
});
test("disk bridge retracts outside the running track and opens at the two landings", () => {
  const b = make(17, 0, 0),
    view = model(b),
    walks = [];
  view.root.traverse((o) => {
    if (o.name === "disk-access") walks.push(o);
  });
  assert.equal(walks.length, 2);
  for (let i = 0; i <= 100; i++) {
    view.tick((i * b.cycle) / 100);
    if (i === 0 || i === 100) assert(walks.every((o) => o.position.z === 0));
    if (i > 5 && i < 95)
      assert(walks[0].position.z < -5 && walks[1].position.z > 5);
  }
});
