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
      check(s, ...[s.people[0], s.people[1]], (n = 1, refresh = false) => {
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
    advance(20);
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
