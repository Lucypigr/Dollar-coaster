import { test } from "node:test";
import assert from "node:assert/strict";
import { scene } from "./day-fixture.mjs";
import { roads, step, key } from "../sim.ts";

function replay(name, title, check) {
  test(title, () => {
    const random = Math.random;
    try {
      Math.random = () => 0.99;
      const s = scene(name);
      let net = roads(s);
      check(s, s.people[0], s.people[1], (n = 1, refresh = false) => {
        if (refresh) net = roads(s);
        for (let i = 0; i < n; i++) step(s, net);
        return net;
      });
    } finally {
      Math.random = random;
    }
  });
}
replay(
  "food",
  "two different orders settle once on completion",
  (s, p, q, advance) => {
    advance(40);
    assert.equal(p.money, 80);
    assert.equal(q.money, 80);
    assert.notEqual(p.intent, q.intent);
    const income = s.income;
    advance(12);
    assert.ok(p.hunger < 30 && q.thirst < 30);
    assert.equal(s.income - income, 10);
    assert.equal(q.money, 75);
    assert.equal(p.money, 75);
  },
);
replay(
  "food",
  "closing during service cancels without credit or relief",
  (s, p, q, advance) => {
    advance(40);
    assert.equal(p.state, "ride");
    s.open = false;
    advance(12);
    assert.equal(p.money, 80);
    assert.equal(p.visits, 0);
    assert.ok(p.hunger >= 98);
    assert.equal(p.order, undefined);
  },
);
replay(
  "chat",
  "mutual friendship and finite shared pause",
  (s, p, q, advance) => {
    advance(4);
    assert.equal(p.action, "talk");
    assert.equal(p.friend, q.uid);
    assert.equal(q.friend, p.uid);
    advance(40);
    assert.ok(!p.pause && !q.pause && p.x > 0);
  },
);
replay(
  "food",
  "losing the access road cancels the trip",
  (s, p, q, advance) => {
    advance();
    assert.ok(p.target);
    s.items = s.items.filter((b) => b.k || b.x !== 4);
    advance(10, true);
    assert.equal(p.target, 0);
    assert.equal(p.money, 80);
  },
);
replay("ride", "impatient visitor leaves a long line", (s, p, q, advance) => {
  advance(14);
  assert.equal(p.state, "queue");
  const target = p.target;
  s.items.find((b) => b.id === target).clock = 15;
  p.wait = 150;
  advance();
  assert.equal(p.avoid, target);
  assert.equal(p.target, 0);
});
replay(
  "cross",
  "cross traffic uses reachable lanes and opposite destinations",
  (s, p, q, advance) => {
    advance();
    assert.notEqual(p.target, q.target);
    for (let i = 0; i < 65; i++) {
      const net = advance();
      for (const a of s.people)
        if (a.state !== "ride") assert.ok(net.reach.has(key(a.x, a.z)));
    }
    assert.ok(p.x > 0 && q.x < 0);
  },
);
for (const name of ["ride", "sick"])
  replay(
    name,
    name + " matches exposure and recovery without injury",
    (s, p, q, advance) => {
      const actions = new Set();
      let worst = 0;
      for (let i = 0; i < 360; i++) {
        advance();
        actions.add(p.action);
        worst = Math.max(worst, p.sick);
        assert.ok(!p.injured);
      }
      assert.equal(actions.has("retch"), name === "sick");
      assert.equal(worst >= 56, name === "sick");
      assert.equal(p.sick, 0);
      assert.ok(p.visits >= 1);
    },
  );

import { start } from "./flow.mjs";
import { createSpacing } from "../spacing.ts";
import { plan } from "../flow.ts";

replay(
  "cross",
  "a faster walker passes a slower one on the paving",
  (s, p, q, advance) => {
    s.people = s.people.filter((v) => v.hunger > 90).slice(0, 2);
    const [a, b] = s.people;
    Object.assign(a, { x: -9, z: 36, pace: 2.3, lane: 0 });
    Object.assign(b, { x: -7, z: 36, pace: 1.2, lane: 0 });
    for (let i = 0; i < 25; i++) {
      const net = advance();
      assert.ok(net.reach.has(key(a.x, a.z)) && net.reach.has(key(b.x, b.z)));
      assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > 0.6);
    }
    assert.ok(a.x > b.x + 1);
  },
);

replay(
  "chat",
  "a potential pair keeps moving in the centre",
  (s, p, q, advance) => {
    p.z = q.z = 36;
    advance(3);
    assert.ok(!p.pause && !q.pause);
  },
);
replay(
  "walk",
  "render interpolation lies on the two actual ticks and freezes exactly on pause",
  (s, p, q, advance) => {
    const layout = createSpacing();
    advance();
    const { x, z } = p;
    layout.remember(s);
    advance();
    const mid = layout.sample(p, 0.1, s.time);
    assert.ok(Math.abs(mid.x - (x + p.x) / 2) < 1e-6);
    assert.ok(Math.abs(mid.z - (z + p.z) / 2) < 1e-6);
    assert.equal(layout.sample(p, 0.2, s.time), p);
  },
);
test("crowded plaza chooses an alternate connected route", () => {
  const original = Math.random;
  try {
    const [, net] = start(true);
    const actor = { x: 0, z: 44, uid: 2, target: 3, lane: 0 };
    const tile = net.reach.get(key(0, 40)).at(-1);
    const route = plan(net, actor, [0, 32], new Map([[tile, 16]]), new Map());
    assert.ok(route.some(([x, z]) => Math.abs(x) >= 4 && z >= 36));
  } finally {
    Math.random = original;
  }
});
for (const plaza of [false, true])
  test(
    "seed 1 distributes admissions and clears junctions " +
      (plaza ? "with plaza" : "on default roads"),
    () => {
      const original = Math.random;
      try {
        const [s, net] = start(plaza);
        let left = 0,
          right = 0,
          outer = 0,
          maxLine = 0;
        const peaks = new Set();
        const snapshots = new Map();
        let passed = 0;
        for (let i = 0; i < 650; i++) {
          step(s, net);
          peaks.add(s.people.length);
          const queues = new Map();
          let east = 0,
            west = 0;
          for (const p of s.people) {
            if (p.state !== "ride") assert.ok(net.reach.has(key(p.x, p.z)));
            if (p.state === "queue") {
              const n = (queues.get(p.target) || 0) + 1;
              queues.set(p.target, n);
              assert.ok(n <= 8);
            }
            if (p.state !== "walk") {
              snapshots.delete(p);
              continue;
            }
            const prev = snapshots.get(p);
            if (prev) {
              assert.ok(Math.hypot(p.x - prev.x, p.z - prev.z) < 1);
              if (prev.z > 30 && p.z <= 30 && Math.abs(p.x) < 2) passed++;
            }
            snapshots.set(p, { x: p.x, z: p.z });
            if (!p.pause && p.z > 34 && p.z < 46) {
              if (p.x < 0) {
                left++;
                west++;
              } else {
                right++;
                east++;
              }
              if (Math.abs(p.x) > 2) outer++;
            }
          }
          maxLine = Math.max(maxLine, east, west);
        }
        assert.ok(peaks.has(52) && peaks.has(100) && peaks.has(155));
        assert.ok(Math.min(left, right) / (left + right) > 0.3);
        assert.ok(maxLine < 18);
        assert.ok(passed > 95);
        if (plaza) assert.ok(outer / (left + right) > 0.4);
      } finally {
        Math.random = original;
      }
    },
  );
