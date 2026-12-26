import { test } from "node:test";
import assert from "node:assert/strict";
import { scene } from "./day-fixture.mjs";
import { roads, step } from "../sim.ts";
import { field } from "../fields.ts";
import { parties, interest, chooseSite } from "../brain.ts";

test("one field per goal, renewed on aged density or road replacement", () => {
  const s = scene("cross"),
    net = roads(s),
    end = [...net.links.keys()].at(-1);
  const use = (n, time) => field(n, end, new Map(), new Map(), time);
  const a = use(net, 0);
  assert.equal(a, use(net, 1));
  assert.notEqual(a, use(net, 5));
  assert.notEqual(a, use(roads(s), 1));
  for (const [tile, next] of a.down)
    assert.ok(a.potential.get(tile) > a.potential.get(next));
});
test("family admissions retain urgent individual plans and reunite after separation", () => {
  const s = scene("cross");
  s.people = s.people.slice(0, 3);
  s.people.forEach((p, i) =>
    Object.assign(p, {
      uid: i + 4,
      x: i - 1,
      z: 48,
      lane: 0,
      entered: s.time,
      thirst: 20,
      hunger: 12,
      bladder: 12,
    }),
  );
  const [a, b, c] = s.people;
  assert.deepEqual(parties(s).get(4), [a, b, c]);
  assert.equal(c.partyKind, "家庭");
  const ride = { k: 3, id: 115, price: 5 };
  b.target = ride.id;
  assert.ok(interest(a, ride, b, 0) > 0);
  a.bladder = 98;
  assert.equal(interest(a, ride, b, 0), 0);
  s.people = [a, b];
  s.time += 5; // The family has left the four-second gate assembly window.
  b.target = 0;
  b.z = 36;
  const net = roads(s);
  step(s, net);
  assert.ok(a.apart);
  b.x = a.x + 1;
  b.z = a.z;
  step(s, net);
  assert.equal(a.reunions, 1);
});
test("watch only a running ride at an unreserved shoulder", () => {
  const s = scene("photo"),
    p = s.people[0],
    site = {
      tile: { id: 17 },
      x: 2,
      z: 36,
      object: { k: 3, id: 100, ready: true, clock: 3 },
    };
  const pick = (busy = new Set()) => chooseSite(p, [site], busy, new Map(), s);
  assert.equal(pick(), site);
  assert.equal(pick(new Set([17])), undefined);
  site.object.clock = 0;
  assert.equal(pick(), undefined);
});
for (const kind of ["photo", "toss", "cancel"])
  test("shoulder reservation, save and completion: " + kind, () => {
    let s = scene(kind === "photo" ? kind : "toss"),
      net = roads(s);
    const original = Math.random;
    try {
      Math.random = () => 0.99;
      for (let i = 0; i < 14; i++) step(s, net);
      assert.equal(s.people[0].action, kind === "photo" ? "photo" : "toss");
      s = JSON.parse(JSON.stringify(s));
      net = roads(s);
      const p = s.people[0],
        bin = s.items.find((o) => o.k === 10);
      if (kind === "cancel") s.open = false;
      for (let i = 0; i < 18; i++) step(s, net);
      if (kind === "photo") assert.equal(p.views, 1);
      else {
        assert.equal(bin.recycled, kind === "cancel" ? 0 : 1);
        assert.equal(p.waste, kind === "cancel" ? 1 : 0);
      }
      assert.equal(p.focusId, undefined);
    } finally {
      Math.random = original;
    }
  });
