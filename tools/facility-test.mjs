// Run in an isolated Node process. Synthetic IDs must never enter a real save.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  registerFacility,
  facility,
  types,
  queues,
  servicePose,
  edgeAction,
} from "../facilities.ts";
import { make, roads, step, port, conflict } from "../sim.ts";
import { riderDrop } from "../grip.ts";
import { scene } from "./day-fixture.mjs";
import { dwell } from "../station.ts";
import { experience } from "../life.ts";

const base = {
  name: "測試",
  size: 1,
  cost: 100,
  price: 3,
  seconds: 4,
  capacity: 1,
};
test("preserve existing v1 IDs and prevent ambiguous or incomplete registration", () => {
  assert.deepEqual(
    types.slice(0, 14).map((row) => row[0]),
    "花磚步道 星環飛車 晨曦之輪 月桂木馬 極光塔 潮汐飛椅 星河海盜船 冰果屋 洗手間 長椅 回收桶 楓樹 星燈 花圃".split(
      " ",
    ),
  );
  const id = types.length;
  for (const bad of [
    { id: 1 },
    { id: id + 1 },
    { capacity: 0 },
    { size: 2 },
    { price: -1 },
    { seconds: NaN },
    { kind: "ride" },
    { kind: "scenery" },
    { kind: "bad" },
    { name: "長椅" },
  ]) {
    assert.throws(() =>
      registerFacility({ ...base, id, kind: "shop", ...bad }),
    );
    assert.equal(types.length, id);
  }
});
function scenario(kind) {
  const s = scene("food");
  const orig = s.items.find((o) => o.k === 7);
  const id = registerFacility({
    ...base,
    kind,
    id: types.length,
    name: "試用" + types.length,
    ...(kind === "ride" ? { dwell: 2, lens: 1.1, thrill: 25, load: 7 } : {}),
  });
  const b = Object.assign(make(id, orig.x, orig.z), { id: orig.id });
  s.items[s.items.indexOf(orig)] = b;
  assert.equal(conflict(s, b), "");
  const p = s.people[0];
  s.people = [p];
  Object.assign(p, {
    style: 1,
    strolls: 3,
    thirst: 12,
    hunger: kind === "restaurant" ? 96 : 10,
    tired: kind === "rest" ? 97 : 5,
    bladder: kind === "toilet" ? 96 : 10,
    happy: 70,
  });
  return { s, b, p };
}
function replay(run) {
  const random = Math.random;
  try {
    Math.random = () => 0.99;
    run();
  } finally {
    Math.random = random;
  }
}
for (const [kind, pose] of Object.entries({
  ride: undefined,
  shop: "counter",
  restaurant: "eat",
  rest: "sit",
  toilet: "private",
  show: "watch",
})) {
  test(
    kind +
      " uses shared route, queue, payment, animation and recovery after save",
    () =>
      replay(() => {
        let { s, b, p } = scenario(kind),
          net = roads(s);
        assert.ok(queues(b.k) && net.linked(b));
        assert.deepEqual(port(b), [4, 36]);
        assert.equal(servicePose(b.k), pose);
        const seen = new Set();
        for (let i = 0; i < 150 && !p.visits; i++) {
          step(s, net);
          if (p.state === "walk") assert.equal(p.target, b.id);
          if (p.state === "ride" && !seen.has("ride")) {
            assert.equal(p.seat, 0);
            assert.equal(p.money, kind === "ride" ? 77 : 80);
            if (kind === "ride") {
              assert.equal(dwell(b), 2);
              assert.equal(experience(b, p).thrill, 25);
              assert.ok(Number.isFinite(riderDrop(b.k)));
            } else assert.equal(p.order, 3);
            s = JSON.parse(JSON.stringify(s));
            net = roads(s);
            b = s.items.find((o) => o.id === b.id);
            p = s.people[0];
          }
          seen.add(p.state);
        }
        for (const state of ["walk", "queue", "ride"])
          assert.ok(seen.has(state), state);
        assert.equal(p.visits, 1);
        assert.equal(p.money, 77);
        assert.equal(b.earned, 3);
        assert.equal(s.income, 3);
        assert.ok(p.happy > 70);
        assert.ok(p.action);
        if (kind === "shop") assert.equal(p.purchases, 1);
        if (kind === "restaurant") assert.ok(p.hunger < 1 && p.waste === 1);
        if (kind === "rest") assert.ok(p.tired < 1);
        if (kind === "toilet") assert.ok(p.bladder < 1);
        if (kind === "show") assert.equal(p.views, 1);
        s.open = false; // End admission so a legitimate repeat ride cannot start.
        for (let i = 0; i < 5; i++) step(s, net);
        assert.equal(b.earned, 3);
      }),
  );
}
test("shop capacity one and cancellation before delivery", () =>
  replay(() => {
    const { s, b, p } = scenario("shop"),
      net = roads(s);
    s.people.push({ ...structuredClone(p), uid: 800, x: -2 });
    for (let i = 0; i < 50 && !b.clock; i++) step(s, net);
    assert.equal(s.people.filter((q) => q.state === "ride").length, 1);
    s.open = false;
    for (let i = 0; i < 25; i++) step(s, net);
    assert.equal(b.earned, 0);
    assert.equal(s.income, 0);
    assert.ok(s.people.every((q) => !q.purchases && q.order == null));
  }));
test("additional scenery reserves a shoulder, never sells a ticket", () =>
  replay(() => {
    const s = scene("photo"),
      p = s.people[0],
      b = s.items.find((o) => o.k === 13);
    b.k = registerFacility({
      id: types.length,
      name: "新景觀",
      kind: "scenery",
      cost: 15,
      size: 1,
    });
    assert.equal(edgeAction(b.k), "photo");
    assert.ok(!queues(b.k));
    const net = roads(s);
    let shot = false;
    for (let i = 0; i < 32; i++) {
      step(s, net);
      shot ||= p.action === "photo";
    }
    assert.ok(shot);
    assert.equal(p.views, 1);
    assert.equal(s.income, 0);
  }));
